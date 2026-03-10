import React, { useState, useRef, useEffect } from 'react';
import { ModelType, ChatMessage, PlanId } from '../types';
import { generateChatResponse } from '../services/geminiService';
import { fileToBase64, blobToBase64 } from '../utils/audioUtils';
import { GenerateContentResponse, Part } from '@google/genai';
import { useLanguage } from '../contexts/LanguageContext';
import VoiceInput from './VoiceInput';

interface ChatInterfaceProps {
  userEmail: string;
  projectId: string;
  currentPlan: PlanId; 
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ userEmail, projectId, currentPlan }) => {
  const { t, themeColor } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [interimInput, setInterimInput] = useState(''); // Real-time speech buffer
  
  // Default to Gemini 2.5 Flash as standard model
  const [selectedModel, setSelectedModel] = useState<ModelType>(ModelType.GEMINI_2_5_FLASH);
  
  const [useSearch, setUseSearch] = useState(false);
  const [useThinking, setUseThinking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [attachment, setAttachment] = useState<{ type: 'image' | 'audio', data: string, name: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Theme Colors
  const accentColor = {
      blue: 'blue', purple: 'purple', green: 'green', orange: 'orange', pink: 'pink', red: 'red'
  }[themeColor];

  // Define Model Availability based on Plan
  const isModelLocked = (model: ModelType) => {
      if (currentPlan === 'GO') {
          return ![ModelType.GEMINI_2_5_FLASH].includes(model);
      }
      return false; 
  };

  useEffect(() => {
    if (isModelLocked(selectedModel)) {
        setSelectedModel(ModelType.GEMINI_2_5_FLASH);
    }
  }, [currentPlan]);

  // CLOUD STORAGE
  useEffect(() => {
    const storageKey = `gemini_chat_${userEmail}_${projectId}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
        try { setMessages(JSON.parse(saved)); } catch (e) { console.error("Failed to parse chat"); }
    } else { setMessages([]); }
  }, [userEmail, projectId]);

  useEffect(() => {
    if (messages.length > 0) {
        const storageKey = `gemini_chat_${userEmail}_${projectId}`;
        localStorage.setItem(storageKey, JSON.stringify(messages));
    }
  }, [messages, userEmail, projectId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const base64 = await fileToBase64(file);
      const isImage = file.type.startsWith('image/');
      const isAudio = file.type.startsWith('audio/');
      
      if (isImage) setAttachment({ type: 'image', data: base64, name: file.name });
      else if (isAudio) setAttachment({ type: 'audio', data: base64, name: file.name });
    } catch (err) { console.error("File upload failed", err); }
  };

  const startRecording = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        audioChunksRef.current = [];

        recorder.ondataavailable = (e) => {
            if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };

        recorder.onstop = async () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' }); // Gemini likes mp3/wav
            const base64 = await blobToBase64(audioBlob);
            setAttachment({ type: 'audio', data: base64, name: 'Voice_Record.mp3' });
            stream.getTracks().forEach(track => track.stop());
        };

        recorder.start();
        setIsRecording(true);
    } catch (e) {
        console.error("Mic access denied", e);
        alert("Microphone access denied.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !attachment) || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now(),
      image: attachment?.type === 'image' ? attachment.data : undefined,
      audio: attachment?.type === 'audio' ? attachment.data : undefined,
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    const currentAttachment = attachment;
    setAttachment(null);
    setIsLoading(true);

    try {
      const historyParts = messages.map(m => {
          const parts: Part[] = [];
          if (m.image) parts.push({ inlineData: { mimeType: 'image/jpeg', data: m.image } });
          if (m.audio) parts.push({ inlineData: { mimeType: 'audio/mp3', data: m.audio } });
          parts.push({ text: m.text });
          return { role: m.role, parts };
      });

      const response: GenerateContentResponse = await generateChatResponse(
        selectedModel,
        historyParts,
        userMsg.text,
        currentAttachment?.type === 'image' ? currentAttachment.data : undefined,
        currentAttachment?.type === 'audio' ? currentAttachment.data : undefined,
        useSearch,
        useThinking
      );

      const botText = response.text || "I couldn't generate a response.";
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const groundingUrls = groundingChunks?.map((chunk: any) => ({
         uri: chunk.web?.uri || chunk.maps?.uri,
         title: chunk.web?.title || chunk.maps?.title || "Source"
      })).filter((u: any) => u.uri);

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: botText,
        timestamp: Date.now(),
        groundingUrls: groundingUrls,
        isThinking: false
      };

      setMessages(prev => [...prev, botMsg]);

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "Sorry, I encountered an error processing your request.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderOption = (model: ModelType, label: string) => {
      const locked = isModelLocked(model);
      return (
          <option value={model} disabled={locked}>
              {label} {locked ? `(${t('model_locked')})` : ''}
          </option>
      );
  };

  // Helper to manage final vs interim text display
  const displayInput = input + (interimInput ? (input ? ' ' : '') + interimInput : '');

  return (
    <div className="flex flex-col h-full bg-slate-900 text-gray-200">
      {/* Toolbar */}
      <div className="bg-slate-800 border-b border-slate-700 px-4 py-3 flex items-center justify-between sticky top-0 z-10 shadow-md">
        <div className="flex items-center space-x-4">
          <div className="relative">
              <select 
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value as ModelType)}
                className={`block w-64 pl-3 pr-8 py-2 text-sm border-slate-600 focus:outline-none focus:ring-${accentColor}-500 focus:border-${accentColor}-500 rounded-lg bg-slate-700 text-white appearance-none`}
              >
                <optgroup label="Gemini 3 (Latest)">
                    {renderOption(ModelType.GEMINI_3_PRO, "Gemini 3.0 Pro")}
                </optgroup>
                <optgroup label="Gemini 2 (Advanced)">
                    {renderOption(ModelType.GEMINI_2_5_FLASH, "Gemini 2.5 Flash")}
                    {renderOption(ModelType.GEMINI_2_0_FLASH, "Gemini 2.0 Flash (Exp)")}
                </optgroup>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                  <i className="fas fa-chevron-down text-xs"></i>
              </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <label className="flex items-center space-x-2 cursor-pointer text-sm text-gray-300 select-none hover:text-white transition">
              <input 
                type="checkbox" 
                checked={useSearch} 
                onChange={(e) => setUseSearch(e.target.checked)}
                className={`rounded border-slate-500 text-${accentColor}-600 bg-slate-700 focus:ring-${accentColor}-500`}
              />
              <span className="flex items-center"><i className={`fab fa-google mr-1 text-${accentColor}-400`}></i> Search</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer text-sm text-gray-300 select-none hover:text-white transition">
              <input 
                type="checkbox" 
                checked={useThinking} 
                onChange={(e) => setUseThinking(e.target.checked)}
                className="rounded border-slate-500 text-purple-600 bg-slate-700 focus:ring-purple-500"
              />
              <span className="flex items-center"><i className="fas fa-brain mr-1 text-purple-400"></i> Think</span>
            </label>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-gray-500">
             <div className="bg-slate-800 p-8 rounded-full shadow-2xl mb-6 ring-1 ring-white/10">
                <i className={`fas fa-sparkles text-4xl text-${accentColor}-400 animate-pulse`}></i>
             </div>
             <p className="text-2xl font-google-sans text-white">{t('chat_welcome')}</p>
             <p className="text-sm mt-2 opacity-70">{t('chat_saved')}</p>
          </div>
        )}
        
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-6 py-4 backdrop-blur-sm ${
              msg.role === 'user' 
                ? `bg-${accentColor}-600/90 text-white rounded-br-none shadow-[0_4px_15px_rgba(0,0,0,0.3)]` 
                : 'bg-slate-800/90 border border-slate-700 text-gray-100 rounded-bl-none shadow-lg'
            }`}>
              {msg.image && (
                <img src={`data:image/jpeg;base64,${msg.image}`} alt="Attachment" className="max-h-64 rounded-xl mb-3 border border-white/10" />
              )}
              {msg.audio && (
                <div className="flex items-center space-x-3 bg-black/20 rounded-lg p-3 mb-3 border border-white/5">
                   <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                       <i className="fas fa-music text-purple-300"></i>
                   </div>
                   <div className="flex flex-col">
                       <span className="text-sm font-medium">{t('audio_attached')}</span>
                       <audio controls src={`data:audio/mp3;base64,${msg.audio}`} className="h-8 w-48 mt-1" />
                   </div>
                </div>
              )}
              <div className="whitespace-pre-wrap leading-relaxed">{msg.text}</div>
              
              {msg.groundingUrls && msg.groundingUrls.length > 0 && (
                <div className="mt-4 pt-3 border-t border-white/10 text-xs">
                  <p className="font-semibold text-gray-400 mb-2 flex items-center"><i className="fas fa-link mr-1"></i> {t('source_label')}</p>
                  <div className="flex flex-wrap gap-2">
                    {msg.groundingUrls.map((url, idx) => (
                       <a 
                         key={idx} 
                         href={url.uri} 
                         target="_blank" 
                         rel="noopener noreferrer"
                         className="bg-slate-900/50 hover:bg-slate-900 text-blue-300 border border-blue-500/30 px-3 py-1.5 rounded-full transition-all truncate max-w-[200px]"
                        >
                         {url.title || url.uri}
                       </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-slate-800 border border-slate-700 px-5 py-4 rounded-2xl rounded-bl-none shadow-sm">
                <div className="flex space-x-1.5">
                   <div className={`w-2.5 h-2.5 bg-${accentColor}-500 rounded-full animate-bounce`}></div>
                   <div className={`w-2.5 h-2.5 bg-${accentColor}-400 rounded-full animate-bounce`} style={{ animationDelay: '0.15s'}}></div>
                   <div className={`w-2.5 h-2.5 bg-${accentColor}-300 rounded-full animate-bounce`} style={{ animationDelay: '0.3s'}}></div>
                </div>
                {useThinking && <span className="text-xs text-gray-500 mt-2 block font-medium tracking-wide">{t('model_thinking')}</span>}
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-slate-800 p-4 border-t border-slate-700">
        <div className="max-w-4xl mx-auto flex items-end space-x-3 bg-slate-900 rounded-3xl p-2 border border-slate-700 focus-within:border-blue-500/50 focus-within:ring-1 focus-within:ring-blue-500/20 transition-all shadow-lg">
           <input 
             type="file" 
             ref={fileInputRef}
             className="hidden" 
             accept="image/*,audio/*"
             onChange={handleFileUpload}
           />
           <button 
             onClick={() => fileInputRef.current?.click()}
             className={`w-10 h-10 rounded-full hover:bg-slate-800 flex items-center justify-center transition-colors ${attachment ? 'text-blue-400 bg-blue-900/20' : 'text-gray-400'}`}
             title={t('upload_tooltip')}
           >
             <i className="fas fa-paperclip"></i>
           </button>

           {/* Audio Recorder (Real Blob) */}
           <button 
             onClick={isRecording ? stopRecording : startRecording}
             className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isRecording ? 'bg-red-600 text-white animate-pulse' : 'text-red-400 hover:bg-red-500/10'}`}
             title="Record Audio Message to Gemini"
           >
             <i className={`fas ${isRecording ? 'fa-stop' : 'fa-microphone-lines'}`}></i>
           </button>

           {/* Speech to Text Input */}
           <VoiceInput 
               onTranscript={(text) => {
                   // Append final text to input and clear interim
                   setInput(prev => prev + (prev && !prev.endsWith(' ') ? " " : "") + text);
                   setInterimInput('');
               }}
               onInterim={(text) => setInterimInput(text)}
           />
           
           <textarea
             value={displayInput}
             onChange={(e) => {
               // If user manually types, we take the full value and clear interim to avoid duplication
               setInput(e.target.value);
               setInterimInput('');
             }}
             onKeyDown={(e) => {
               if (e.key === 'Enter' && !e.shiftKey) {
                 e.preventDefault();
                 handleSend();
               }
             }}
             placeholder={attachment ? `Attached: ${attachment.name}` : t('chat_placeholder')}
             className="flex-1 bg-transparent border-none focus:ring-0 resize-none py-2.5 max-h-32 text-gray-100 placeholder-gray-500"
             rows={1}
             style={{ minHeight: '44px' }}
           />
           
           <button 
             onClick={handleSend}
             disabled={(!input.trim() && !attachment) || isLoading}
             className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
               (input.trim() || attachment) && !isLoading 
                 ? `bg-gradient-to-tr from-${accentColor}-600 to-${accentColor}-500 text-white shadow-lg hover:scale-105` 
                 : 'bg-slate-800 text-gray-600 cursor-not-allowed'
             }`}
           >
             <i className="fas fa-arrow-up"></i>
           </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;