import { GoogleGenAI, GenerateContentResponse, Part } from "@google/genai";

// We create instances on demand to ensure we use the latest env key if updated (though mostly static in this env)
export const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateChatResponse = async (
  model: string,
  history: { role: string; parts: Part[] }[],
  message: string,
  image?: string, // base64
  audio?: string, // base64
  useSearch: boolean = false,
  useThinking: boolean = false
): Promise<GenerateContentResponse> => {
  const ai = getAI();

  // Construct current message parts
  const currentParts: Part[] = [];
  
  if (image) {
    currentParts.push({ inlineData: { mimeType: 'image/jpeg', data: image } });
  }
  if (audio) {
     currentParts.push({ inlineData: { mimeType: 'audio/mp3', data: audio } });
  }
  currentParts.push({ text: message });

  // Add history to the chat
  // Note: The SDK's chat.sendMessage maintains history, but for simplicity in this stateless service wrapper
  // we might just use generateContent with full context if we were managing it manually, 
  // but let's use the Chat API properly.
  
  // Transform simplified history to SDK format if needed, but here we will just instantiate a chat
  // with the provided history.
  
  const chat = ai.chats.create({
    model: model,
    history: history.map(h => ({ role: h.role, parts: h.parts })),
    config: {
      tools: useSearch ? [{ googleSearch: {} }] : undefined,
      thinkingConfig: useThinking ? { thinkingBudget: 1024 } : undefined, // Example budget
    }
  });

  // Sending the message
  const response = await chat.sendMessage({
    message: currentParts
  });

  return response;
};

export const generatePostContent = async (
  topic: string,
  platform: string,
  tone: string
): Promise<string> => {
  const ai = getAI();
  const prompt = `Create a social media post for ${platform} about "${topic}". The tone should be ${tone}. Include hashtags if appropriate for the platform.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
        thinkingConfig: { thinkingBudget: 0 } // No thinking needed for simple posts
    }
  });

  return response.text || "Failed to generate post.";
};


// VEO Video Generation
export const generateVideo = async (
  prompt: string,
  resolution: '720p' | '1080p' = '720p',
  aspectRatio: '16:9' | '9:16' = '16:9',
  quality: 'fast' | 'high' = 'fast'
): Promise<string | null> => {
  // Check/Request Key for Veo
  if (window.aistudio) {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await window.aistudio.openSelectKey();
    }
  }

  const ai = getAI();
  const modelName = quality === 'high' 
    ? 'veo-3.1-generate-preview' 
    : 'veo-3.1-fast-generate-preview';

  try {
    let operation = await ai.models.generateVideos({
      model: modelName,
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: resolution,
        aspectRatio: aspectRatio,
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (downloadLink) {
        // Fetch the video with the API key in the header
        const apiKey = process.env.API_KEY || "";
        const response = await fetch(downloadLink, {
          method: 'GET',
          headers: {
            'x-goog-api-key': apiKey,
          },
        });
        
        if (!response.ok) throw new Error("Failed to fetch video file");
        
        const blob = await response.blob();
        return URL.createObjectURL(blob);
    }
    return null;

  } catch (error) {
    console.error("Video generation failed:", error);
    throw error;
  }
};

// Image Generation
export const generateImage = async (
  prompt: string,
  aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9" = "1:1"
): Promise<string | null> => {
  const ai = getAI();
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio,
        },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Image generation failed:", error);
    throw error;
  }
};