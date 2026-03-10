import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface VoiceInputProps {
    onTranscript: (text: string) => void;
    onInterim?: (text: string) => void;
    className?: string;
    compact?: boolean;
}

const VoiceInput: React.FC<VoiceInputProps> = ({ onTranscript, onInterim, className = "", compact = false }) => {
    const { t, themeColor } = useLanguage();
    const [isListening, setIsListening] = useState(false);
    const [recognition, setRecognition] = useState<any>(null);

    useEffect(() => {
        if ('webkitSpeechRecognition' in window) {
            const recognition = new window.webkitSpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = true; // Enable real-time results
            recognition.lang = 'en-US'; // Could map this to context language

            recognition.onstart = () => setIsListening(true);
            recognition.onend = () => {
                setIsListening(false);
                if (onInterim) onInterim(''); // Clear interim on stop
            };
            
            recognition.onresult = (event: any) => {
                let finalTranscript = '';
                let interimTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }

                if (finalTranscript) {
                    onTranscript(finalTranscript);
                    if (onInterim) onInterim(''); // Clear interim when final received
                } else if (onInterim) {
                    onInterim(interimTranscript);
                }
            };

            setRecognition(recognition);
        }
    }, [onTranscript, onInterim]);

    const toggleListening = () => {
        if (!recognition) {
            alert("Speech recognition not supported in this browser.");
            return;
        }
        if (isListening) {
            recognition.stop();
        } else {
            recognition.start();
        }
    };

    const colorClass = {
        blue: 'text-blue-500 hover:bg-blue-500/10',
        purple: 'text-purple-500 hover:bg-purple-500/10',
        green: 'text-green-500 hover:bg-green-500/10',
        orange: 'text-orange-500 hover:bg-orange-500/10',
        pink: 'text-pink-500 hover:bg-pink-500/10',
        red: 'text-red-500 hover:bg-red-500/10',
    }[themeColor];

    const activeClass = {
        blue: 'bg-blue-500 text-white animate-pulse',
        purple: 'bg-purple-500 text-white animate-pulse',
        green: 'bg-green-500 text-white animate-pulse',
        orange: 'bg-orange-500 text-white animate-pulse',
        pink: 'bg-pink-500 text-white animate-pulse',
        red: 'bg-red-500 text-white animate-pulse',
    }[themeColor];

    return (
        <button
            type="button"
            onClick={toggleListening}
            className={`transition-all rounded-full flex items-center justify-center ${className} ${
                isListening ? activeClass : colorClass
            } ${compact ? 'w-8 h-8' : 'w-10 h-10'}`}
            title={isListening ? "Stop Listening" : "Voice to Text"}
        >
            <i className={`fas ${isListening ? 'fa-microphone-slash' : 'fa-microphone'}`}></i>
        </button>
    );
};

export default VoiceInput;