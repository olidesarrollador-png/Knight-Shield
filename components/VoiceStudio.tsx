import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { GoogleGenAI, Modality } from "@google/genai";
import VoiceInput from './VoiceInput';

const VoiceStudio: React.FC = () => {
    const { t, themeColor } = useLanguage();
    const [text, setText] = useState('');
    const [voiceName, setVoiceName] = useState('Puck');
    const [isGenerating, setIsGenerating] = useState(false);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);

    const accentClass = {
        blue: 'bg-blue-600', purple: 'bg-purple-600', green: 'bg-green-600', orange: 'bg-orange-600', pink: 'bg-pink-600', red: 'bg-red-600'
    }[themeColor];

    const generateSpeech = async () => {
        if (!text) return;
        setIsGenerating(true);
        setAudioUrl(null);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-preview-tts",
                contents: [{ parts: [{ text: text }] }],
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: voiceName },
                        },
                    },
                },
            });
            
            const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
                setAudioUrl(`data:audio/mp3;base64,${base64Audio}`);
            } else {
                alert("Failed to generate audio.");
            }

        } catch (e) {
            console.error(e);
            alert("Speech generation failed.");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="h-full bg-slate-900 text-gray-100 p-6 flex flex-col">
            <div className="max-w-4xl mx-auto w-full">
                <h1 className="text-2xl font-google-sans mb-6 flex items-center">
                    <i className="fas fa-podcast mr-3 text-purple-400"></i> Voice Studio
                </h1>

                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg mb-6">
                    <div className="flex justify-between items-center mb-4">
                        <label className="text-sm font-bold text-gray-400">SCRIPT</label>
                        <select 
                            value={voiceName} 
                            onChange={e => setVoiceName(e.target.value)} 
                            className="bg-slate-900 border border-slate-600 rounded text-sm p-1 px-3"
                        >
                            {['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'].map(v => (
                                <option key={v} value={v}>{v}</option>
                            ))}
                        </select>
                    </div>
                    
                    <div className="relative">
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Enter text to speak..."
                            className="w-full h-40 bg-slate-900 border border-slate-600 rounded-lg p-4 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        />
                         <div className="absolute bottom-4 right-4">
                            <VoiceInput onTranscript={(t) => setText(prev => prev + " " + t)} compact />
                        </div>
                    </div>

                    <div className="mt-4 flex justify-end">
                        <button
                            onClick={generateSpeech}
                            disabled={isGenerating || !text}
                            className={`px-6 py-2 rounded-lg font-bold text-white transition-all shadow-lg ${isGenerating ? 'bg-gray-600' : accentClass}`}
                        >
                            {isGenerating ? 'Synthesizing...' : 'Generate Audio'}
                        </button>
                    </div>
                </div>

                {audioUrl && (
                    <div className="bg-gradient-to-r from-gray-800 to-slate-800 p-6 rounded-xl border border-white/10 animate-fade-in flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                                <i className="fas fa-play text-purple-400"></i>
                            </div>
                            <div>
                                <h3 className="font-bold">Generated Speech</h3>
                                <p className="text-xs text-gray-400">Voice: {voiceName}</p>
                            </div>
                        </div>
                        <audio controls src={audioUrl} className="w-64 md:w-96" autoPlay />
                    </div>
                )}
            </div>
        </div>
    );
};

export default VoiceStudio;