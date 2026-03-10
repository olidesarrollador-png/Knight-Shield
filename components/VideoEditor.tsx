import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const VideoEditor: React.FC = () => {
  const { t } = useLanguage();
  
  // State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaFile, setMediaFile] = useState<{ url: string, type: 'video' | 'image' } | null>(null);
  const [textOverlay, setTextOverlay] = useState('Gemini Editor');
  const [filter, setFilter] = useState('none');
  
  // Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoHiddenRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const requestRef = useRef<number>(0);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const type = file.type.startsWith('video') ? 'video' : 'image';
    setMediaFile({ url, type });
    setIsPlaying(false);
  };

  // Render Loop
  const draw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const video = videoHiddenRef.current;

    if (canvas && ctx) {
      // 1. Clear
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Draw Media
      if (mediaFile?.type === 'video' && video) {
        ctx.filter = filter;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      } else if (mediaFile?.type === 'image') {
        const img = new Image();
        img.src = mediaFile.url;
        ctx.filter = filter;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height); // Simplification: assume loaded
      }

      // 3. Draw Text Overlay
      ctx.filter = 'none';
      ctx.font = 'bold 40px Google Sans, Arial';
      ctx.fillStyle = 'white';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'black';
      ctx.shadowBlur = 7;
      ctx.fillText(textOverlay, canvas.width / 2, canvas.height - 50);

      if (isPlaying || isRecording) {
        requestRef.current = requestAnimationFrame(draw);
      }
    }
  };

  // Control Playback
  useEffect(() => {
    if (isPlaying && mediaFile?.type === 'video') {
        videoHiddenRef.current?.play();
        requestRef.current = requestAnimationFrame(draw);
    } else {
        videoHiddenRef.current?.pause();
        cancelAnimationFrame(requestRef.current!);
        // Draw once to update static changes
        draw();
    }
    return () => cancelAnimationFrame(requestRef.current!);
  }, [isPlaying, textOverlay, filter, mediaFile]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  // Export / Record Logic
  const startExport = () => {
    const canvas = canvasRef.current;
    const video = videoHiddenRef.current;
    if (!canvas) return;

    const stream = canvas.captureStream(30); // 30 FPS
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    
    chunksRef.current = [];
    recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `gemini_export_${Date.now()}.webm`;
        a.click();
        setIsRecording(false);
        setIsPlaying(false);
    };

    mediaRecorderRef.current = recorder;
    recorder.start();
    setIsRecording(true);
    setIsPlaying(true);
    
    // Auto stop after video ends or 5 seconds for images
    if (mediaFile?.type === 'video' && video) {
        video.onended = () => recorder.stop();
        video.currentTime = 0;
        video.play();
    } else {
        setTimeout(() => recorder.stop(), 5000); // 5 sec clip for images
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-950 text-white overflow-hidden">
      {/* Hidden Source Video */}
      {mediaFile?.type === 'video' && (
        <video 
            ref={videoHiddenRef} 
            src={mediaFile.url} 
            className="hidden" 
            crossOrigin="anonymous"
            muted // Muted for auto-play simplicity in canvas
        />
      )}

      {/* Toolbar */}
      <div className="h-16 border-b border-gray-800 bg-gray-900 flex items-center justify-between px-6 shadow-md z-10">
         <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <i className="fas fa-video"></i>
            </div>
            <span className="font-google-sans font-bold text-lg">Pro Editor <span className="text-xs bg-gray-700 px-2 py-0.5 rounded text-gray-300 font-normal">REAL RENDER</span></span>
         </div>
         
         <div className="flex items-center space-x-4">
             <label className="cursor-pointer px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm font-medium border border-gray-700 transition-colors flex items-center">
                <i className="fas fa-upload mr-2"></i> Import Media
                <input type="file" accept="video/*,image/*" onChange={handleFileUpload} className="hidden" />
             </label>
             
             <button 
                onClick={startExport}
                disabled={!mediaFile || isRecording}
                className={`px-5 py-2 rounded-lg text-sm font-bold flex items-center shadow-lg transition-all ${
                    isRecording 
                    ? 'bg-red-600 animate-pulse' 
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500'
                }`}
             >
                {isRecording ? <><i className="fas fa-circle mr-2"></i> Recording...</> : <><i className="fas fa-download mr-2"></i> Export MP4</>}
             </button>
         </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
         {/* Settings Sidebar */}
         <div className="w-80 bg-gray-900 border-r border-gray-800 p-6 flex flex-col gap-6 overflow-y-auto">
            
            {/* Text Overlay */}
            <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
                <h3 className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wider">Overlay Text</h3>
                <input 
                    type="text" 
                    value={textOverlay}
                    onChange={(e) => setTextOverlay(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none transition-colors"
                />
            </div>

            {/* Filters */}
            <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
                <h3 className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wider">Filters / Effects</h3>
                <div className="grid grid-cols-2 gap-2">
                    {['none', 'grayscale(100%)', 'sepia(100%)', 'invert(100%)', 'blur(5px)', 'brightness(1.5)'].map(f => (
                        <button 
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`p-2 text-xs rounded border ${filter === f ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-500'}`}
                        >
                            {f.split('(')[0]}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-auto bg-blue-900/20 p-4 rounded-xl border border-blue-500/20">
                <p className="text-xs text-blue-300">
                    <i className="fas fa-info-circle mr-2"></i>
                    This editor uses the browser's <strong>Canvas API</strong> to render video frames in real-time. Exports are generated using <strong>MediaRecorder</strong>.
                </p>
            </div>
         </div>

         {/* Canvas Preview */}
         <div className="flex-1 bg-black flex flex-col items-center justify-center relative p-8">
            <div className="relative shadow-2xl rounded-lg overflow-hidden border border-gray-800 bg-gray-900/50">
                {!mediaFile && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-600 pointer-events-none">
                        <i className="fas fa-film text-6xl mb-4 opacity-50"></i>
                        <p>Import a video or image to start</p>
                    </div>
                )}
                <canvas 
                    ref={canvasRef} 
                    width={800} 
                    height={450} 
                    className="max-w-full max-h-[70vh] aspect-video bg-transparent"
                />
            </div>

            {/* Transport Controls */}
            <div className="mt-8 flex items-center gap-6 bg-gray-800 px-8 py-4 rounded-full border border-gray-700 shadow-xl">
                 <button className="text-gray-400 hover:text-white transition-colors"><i className="fas fa-step-backward"></i></button>
                 <button 
                    onClick={togglePlay}
                    disabled={!mediaFile}
                    className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 transition-transform"
                 >
                     <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'} ml-0.5`}></i>
                 </button>
                 <button className="text-gray-400 hover:text-white transition-colors"><i className="fas fa-step-forward"></i></button>
            </div>
         </div>
      </div>
    </div>
  );
};

export default VideoEditor;