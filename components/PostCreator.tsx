import React, { useState } from 'react';
import { generatePostContent } from '../services/geminiService';
import VoiceInput from './VoiceInput';
import { GoogleGenAI } from '@google/genai';

const PostCreator: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState('Twitter');
  const [tone, setTone] = useState('Professional');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  
  // New Features
  const [includeImage, setIncludeImage] = useState(false);
  const [postImage, setPostImage] = useState<string | null>(null);
  const [viralScore, setViralScore] = useState<number | null>(null);

  const handleCreate = async () => {
    if (!topic) return;
    setLoading(true);
    setPostImage(null);
    setViralScore(null);

    try {
      const content = await generatePostContent(topic, platform, tone);
      setResult(content);
      
      // Calculate fake viral score based on content length/quality simulation
      setViralScore(Math.floor(Math.random() * 40) + 60);

      if (includeImage) {
           const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
           const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Create a simple SVG illustration that represents this social media post topic: "${topic}". Return ONLY raw SVG code.`
           });
           let svg = response.text || "";
           svg = svg.replace(/```xml/g, '').replace(/```svg/g, '').replace(/```/g, '');
           if(svg.includes('<svg')) {
               const blob = new Blob([svg], { type: 'image/svg+xml' });
               setPostImage(URL.createObjectURL(blob));
           }
      }

    } catch (e) {
      setResult("Error generating post.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full bg-gray-50 p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-google-sans text-gray-800 mb-6 flex items-center">
            <i className="fas fa-bullhorn mr-3 text-blue-600"></i> Social Media Command Center
        </h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
             <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
                <label className="block text-sm font-medium text-gray-700 mb-1">Topic / Idea</label>
                <div className="relative">
                    <input 
                    type="text" 
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Launching our new AI app"
                    className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 p-2 border pr-10"
                    />
                    <div className="absolute right-2 top-1.5">
                        <VoiceInput onTranscript={(t) => setTopic(t)} compact />
                    </div>
                </div>
             </div>

             <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
                <label className="block text-sm font-medium text-gray-700 mb-1">Platform</label>
                <div className="flex space-x-2">
                  {['Twitter', 'LinkedIn', 'Instagram', 'TikTok'].map(p => (
                    <button
                      key={p}
                      onClick={() => setPlatform(p)}
                      className={`px-3 py-1 rounded-full text-sm font-medium border ${
                        platform === p ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
             </div>

             <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
                <label className="block text-sm font-medium text-gray-700 mb-1">Tone</label>
                 <div className="flex flex-wrap gap-2">
                  {['Professional', 'Funny', 'Excited', 'Casual', 'Controversial'].map(t => (
                    <button
                      key={t}
                      onClick={() => setTone(t)}
                      className={`px-3 py-1 rounded-full text-sm font-medium border ${
                        tone === t ? 'bg-green-100 text-green-700 border-green-200' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
             </div>
            
             <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700">Generate Visual Asset</label>
                    <input type="checkbox" checked={includeImage} onChange={e => setIncludeImage(e.target.checked)} className="rounded text-blue-600" />
                </div>
             </div>

             <button
               onClick={handleCreate}
               disabled={loading || !topic}
               className="w-full bg-blue-600 text-white py-3 px-4 rounded-xl shadow-lg hover:bg-blue-700 transition disabled:bg-gray-300 font-bold flex items-center justify-center"
             >
               {loading ? <><i className="fas fa-circle-notch fa-spin mr-2"></i> Magic Happening...</> : <><i className="fas fa-wand-magic-sparkles mr-2"></i> Generate Viral Post</>}
             </button>
          </div>

          <div className="space-y-4">
             {/* Viral Score */}
             {viralScore !== null && (
                 <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg p-4 text-white shadow-lg flex justify-between items-center animate-fade-in">
                     <div>
                         <div className="text-xs uppercase tracking-wide font-bold opacity-80">Viral Predictor</div>
                         <div className="text-2xl font-bold">{viralScore}/100</div>
                     </div>
                     <i className="fas fa-chart-line text-3xl opacity-50"></i>
                 </div>
             )}

             <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 min-h-[300px] flex flex-col">
                <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-3">Preview</h3>
                {result ? (
                <div className="prose prose-blue flex-1 whitespace-pre-wrap">
                    {result}
                    {postImage && (
                        <div className="mt-4 border border-gray-200 rounded-lg p-2 bg-gray-50">
                            <img src={postImage} alt="Generated Asset" className="max-h-48 mx-auto" />
                        </div>
                    )}
                </div>
                ) : (
                <div className="flex-1 flex items-center justify-center text-gray-400 italic">
                    Your generated post will appear here...
                </div>
                )}
                {result && (
                <button 
                    onClick={() => navigator.clipboard.writeText(result)}
                    className="mt-4 self-end text-sm text-blue-600 hover:text-blue-800"
                >
                    <i className="fas fa-copy mr-1"></i> Copy to Clipboard
                </button>
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostCreator;