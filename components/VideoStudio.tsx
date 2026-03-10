import React, { useState } from 'react';
import { generateVideo, generateImage, getAI } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';
import { GoogleGenAI } from "@google/genai";
import VoiceInput from './VoiceInput';

const VideoStudio: React.FC = () => {
  const { t, themeColor } = useLanguage();
  const [activeTab, setActiveTab] = useState<'VIDEO' | 'IMAGE' | 'DOWNLOADER'>('VIDEO');

  // Video State
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [resolution, setResolution] = useState<'720p' | '1080p'>('720p');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [quality, setQuality] = useState<'fast' | 'high'>('fast');

  // Image State
  const [imagePrompt, setImagePrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenImage, setIsGenImage] = useState(false);

  // Downloader State
  const [ytUrl, setYtUrl] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState('');
  const [readyDownloadUrl, setReadyDownloadUrl] = useState<string | null>(null);
  const [dlFormat, setDlFormat] = useState<'video' | 'audio'>('video');
  const [dlQuality, setDlQuality] = useState('1080');
  const [transferProgress, setTransferProgress] = useState(0);

  const accentClass = {
      blue: 'bg-blue-600', purple: 'bg-purple-600', green: 'bg-green-600', orange: 'bg-orange-600', pink: 'bg-pink-600', red: 'bg-red-600'
  }[themeColor];

  // VIDEO GENERATION
  const handleGenerateVideo = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    setVideoUrl(null);
    try {
      const uri = await generateVideo(prompt, resolution, aspectRatio, quality);
      setVideoUrl(uri);
    } catch (e) {
      console.error(e);
      alert("Failed to generate video. Please check API key.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateImage = async () => {
      if(!imagePrompt) return;
      setIsGenImage(true);
      setGeneratedImage(null);

      try {
        const imageUrl = await generateImage(imagePrompt, '1:1');
        if (imageUrl) {
          setGeneratedImage(imageUrl);
        } else {
          alert("Failed to generate image.");
        }
      } catch (e) {
          console.error(e);
          alert("Generation failed.");
      } finally {
          setIsGenImage(false);
      }
  };

  const handleYoutubeDownload = async () => {
      if (!ytUrl) return;
      setIsDownloading(true);
      setDownloadStatus(t('dl_processing'));
      setReadyDownloadUrl(null);
      setTransferProgress(0);

      try {
          // Using Cobalt Tools API (Open Source, Privacy Friendly)
          const response = await fetch('https://api.cobalt.tools/api/json', {
              method: 'POST',
              headers: {
                  'Accept': 'application/json',
                  'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                  url: ytUrl,
                  vCodec: 'h264',
                  vQuality: dlQuality,
                  aFormat: 'mp3',
                  filenamePattern: 'basic',
                  isAudioOnly: dlFormat === 'audio'
              })
          });

          const data = await response.json();
          let finalUrl = null;

          if (data.url) {
              finalUrl = data.url;
          } else if (data.picker && data.picker.length > 0) {
              finalUrl = data.picker[0].url;
          }

          if (finalUrl) {
              setDownloadStatus("Downloading content...");
              
              // Try stream first for progress bar, but have robust fallback
              try {
                  const fileResp = await fetch(finalUrl);
                  if (!fileResp.ok) throw new Error("Stream unreachable (CORS)");

                  const contentLength = fileResp.headers.get('content-length');
                  const total = contentLength ? parseInt(contentLength, 10) : 0;
                  let loaded = 0;

                  const reader = fileResp.body?.getReader();
                  const chunks = [];

                  if (reader) {
                      while (true) {
                          const { done, value } = await reader.read();
                          if (done) break;
                          chunks.push(value);
                          loaded += value.length;
                          if (total) {
                              setTransferProgress(Math.round((loaded / total) * 100));
                          } else {
                              setTransferProgress(prev => Math.min(prev + 5, 90));
                          }
                      }
                      
                      setTransferProgress(100);
                      const blob = new Blob(chunks);
                      const blobUrl = URL.createObjectURL(blob);
                      setReadyDownloadUrl(blobUrl);
                      setDownloadStatus(t('dl_success'));

                      // Trigger download of the Blob
                      const a = document.createElement('a');
                      a.href = blobUrl;
                      a.download = `gemini_download_${Date.now()}.${dlFormat === 'audio' ? 'mp3' : 'mp4'}`;
                      document.body.appendChild(a);
                      a.click();
                      setTimeout(() => document.body.removeChild(a), 1000);
                  } 
              } catch (err) {
                  // Fallback: Direct Link Trigger via invisible anchor with target=_blank
                  console.warn("Direct stream failed, falling back to direct link", err);
                  setTransferProgress(100);
                  setReadyDownloadUrl(finalUrl);
                  setDownloadStatus("Starting Direct Download...");
                  
                  const a = document.createElement('a');
                  a.href = finalUrl;
                  a.target = '_blank';
                  a.setAttribute('download', '');
                  document.body.appendChild(a);
                  a.click();
                  setTimeout(() => document.body.removeChild(a), 1000);
              }
          } else if (data.status === 'error') {
              throw new Error(data.text || "Unknown error");
          } else {
              throw new Error("Could not retrieve stream.");
          }
      } catch (e) {
          console.error(e);
          setDownloadStatus("Error: Could not process. Check URL.");
      } finally {
          setIsDownloading(false);
      }
  };

  return (
    <div className="h-full flex flex-col bg-gray-50 p-6 overflow-y-auto">
       <div className="max-w-4xl mx-auto w-full space-y-6">
          
          <div className="flex justify-center mb-8">
              <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-200 inline-flex">
                  <button 
                    onClick={() => setActiveTab('VIDEO')}
                    className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'VIDEO' ? `${accentClass} text-white shadow` : 'text-gray-500 hover:bg-gray-50'}`}
                  >
                      <i className="fas fa-video mr-2"></i> Veo Video
                  </button>
                  <button 
                    onClick={() => setActiveTab('IMAGE')}
                    className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'IMAGE' ? `${accentClass} text-white shadow` : 'text-gray-500 hover:bg-gray-50'}`}
                  >
                      <i className="fas fa-image mr-2"></i> Image Gen
                  </button>
                  <button 
                    onClick={() => setActiveTab('DOWNLOADER')}
                    className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'DOWNLOADER' ? `bg-red-600 text-white shadow` : 'text-gray-500 hover:bg-gray-50'}`}
                  >
                      <i className="fab fa-youtube mr-2"></i> Downloader
                  </button>
              </div>
          </div>

          {activeTab === 'VIDEO' && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-google-sans text-gray-800">Veo Video Studio</h2>
                    <p className="text-gray-500 text-sm">Generate real videos using Google's Veo model.</p>
                </div>

                <div className="relative mb-4">
                    <textarea
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
                        rows={3}
                        placeholder={t('video_prompt_placeholder')}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                    ></textarea>
                    <div className="absolute bottom-3 right-3">
                         <VoiceInput onTranscript={(t) => setPrompt(prev => prev + " " + t)} compact />
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                    <select value={quality} onChange={(e) => setQuality(e.target.value as any)} className="p-2 border rounded text-sm bg-gray-50">
                        <option value="fast">Fast Preview</option>
                        <option value="high">High Quality</option>
                    </select>
                    <select value={resolution} onChange={(e) => setResolution(e.target.value as any)} className="p-2 border rounded text-sm bg-gray-50">
                        <option value="720p">720p</option>
                        <option value="1080p">1080p</option>
                    </select>
                    <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as any)} className="p-2 border rounded text-sm bg-gray-50">
                        <option value="16:9">16:9</option>
                        <option value="9:16">9:16</option>
                    </select>
                </div>

                <button
                onClick={handleGenerateVideo}
                disabled={isGenerating || !prompt}
                className={`w-full py-3 rounded-lg font-bold text-white transition-all shadow-md ${isGenerating ? 'bg-gray-400' : `${accentClass} hover:opacity-90`}`}
                >
                {isGenerating ? 'Generating Video...' : 'Generate Video'}
                </button>

                {videoUrl && (
                    <div className="mt-6">
                        <video controls src={videoUrl} className="w-full rounded-lg shadow-lg bg-black" />
                        <a href={videoUrl} download className="block text-center mt-2 text-blue-600 text-sm font-medium hover:underline">Download MP4</a>
                    </div>
                )}
            </div>
          )}
          
          {activeTab === 'IMAGE' && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in">
                 <div className="text-center mb-6">
                    <h2 className="text-2xl font-google-sans text-gray-800">AI Photo Generator</h2>
                    <p className="text-gray-500 text-sm">Generate high-fidelity realistic photos and art instantly.</p>
                </div>

                <div className="relative mb-4">
                    <textarea
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent pr-12"
                        rows={3}
                        placeholder="A cinematic shot of a futuristic city with flying cars and neon lights..."
                        value={imagePrompt}
                        onChange={(e) => setImagePrompt(e.target.value)}
                    ></textarea>
                    <div className="absolute bottom-3 right-3">
                         <VoiceInput onTranscript={(t) => setImagePrompt(prev => prev + " " + t)} compact />
                    </div>
                </div>

                <button
                    onClick={handleGenerateImage}
                    disabled={isGenImage || !imagePrompt}
                    className={`w-full py-3 rounded-lg font-bold text-white transition-all shadow-md ${isGenImage ? 'bg-gray-400' : `${accentClass} hover:opacity-90`}`}
                >
                    {isGenImage ? 'Generating Image...' : 'Generate Photo'}
                </button>

                 {generatedImage && (
                    <div className="mt-6 flex flex-col items-center">
                        <img src={generatedImage} alt="Generated" className="w-full max-w-md rounded-lg shadow-xl border border-gray-200 bg-white" />
                        <a href={generatedImage} download="gemini_photo.png" className="mt-3 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-200">
                            <i className="fas fa-download mr-2"></i> Download Image
                        </a>
                    </div>
                )}
            </div>
          )}

          {activeTab === 'DOWNLOADER' && (
             <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in relative overflow-hidden">
                 <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-red-600 to-red-500"></div>
                 <div className="text-center mb-8">
                     <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                         <i className="fab fa-youtube text-3xl text-red-600"></i>
                     </div>
                     <h2 className="text-2xl font-google-sans text-gray-900">{t('dl_title')}</h2>
                     <p className="text-gray-500 text-sm">{t('dl_desc')}</p>
                 </div>

                 <div className="max-w-xl mx-auto space-y-4">
                     <div>
                         <label className="block text-xs font-bold text-gray-500 uppercase mb-1">YouTube URL</label>
                         <div className="relative">
                             <input 
                                 type="text" 
                                 value={ytUrl}
                                 onChange={(e) => setYtUrl(e.target.value)}
                                 placeholder="https://www.youtube.com/watch?v=..."
                                 className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all text-gray-800"
                             />
                             <div className="absolute left-3 top-3.5 text-gray-400">
                                 <i className="fas fa-link"></i>
                             </div>
                         </div>
                     </div>

                     {/* Options: Format & Quality */}
                     <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Format</label>
                            <div className="flex bg-gray-100 p-1 rounded-lg">
                                <button 
                                    onClick={() => setDlFormat('video')}
                                    className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${dlFormat === 'video' ? 'bg-white shadow text-red-600' : 'text-gray-500'}`}
                                >
                                    Video
                                </button>
                                <button 
                                    onClick={() => setDlFormat('audio')}
                                    className={`flex-1 py-2 rounded-md text-sm font-bold transition-all ${dlFormat === 'audio' ? 'bg-white shadow text-red-600' : 'text-gray-500'}`}
                                >
                                    Audio
                                </button>
                            </div>
                         </div>
                         <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Quality</label>
                            <select 
                                value={dlQuality}
                                onChange={(e) => setDlQuality(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-red-500 focus:border-red-500 block p-2.5"
                            >
                                {dlFormat === 'video' ? (
                                    <>
                                        <option value="max">Max (Original)</option>
                                        <option value="2160">2160p (4K)</option>
                                        <option value="1440">1440p (2K)</option>
                                        <option value="1080">1080p (HD)</option>
                                        <option value="720">720p (HD)</option>
                                        <option value="480">480p</option>
                                        <option value="360">360p</option>
                                    </>
                                ) : (
                                    <option value="best">Best Available (MP3)</option>
                                )}
                            </select>
                         </div>
                     </div>

                     {/* Progress Bar */}
                     {isDownloading && transferProgress > 0 && (
                         <div className="mt-4">
                             <div className="flex justify-between mb-1">
                                 <span className="text-xs font-medium text-red-600">Downloading...</span>
                                 <span className="text-xs font-medium text-red-600">{transferProgress}%</span>
                             </div>
                             <div className="w-full bg-gray-200 rounded-full h-2.5">
                                 <div className="bg-red-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${transferProgress}%` }}></div>
                             </div>
                         </div>
                     )}

                     {isDownloading ? (
                         <div className="text-center py-4 bg-gray-50 rounded-lg border border-gray-200">
                             {transferProgress === 0 ? (
                                 <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-red-500 border-t-transparent mb-2"></div>
                             ) : null}
                             <p className="text-red-600 font-bold text-sm animate-pulse">{downloadStatus}</p>
                         </div>
                     ) : (
                         <div className="space-y-4">
                             <button 
                                 onClick={handleYoutubeDownload}
                                 disabled={!ytUrl}
                                 className="w-full py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-red-500/30 group flex items-center justify-center"
                             >
                                 <i className="fas fa-download mr-2"></i>
                                 {dlFormat === 'video' ? 'Download Video' : 'Download Audio'}
                             </button>

                             {readyDownloadUrl && (
                                 <div className="mt-4 animate-fade-in p-4 bg-green-50 border border-green-200 rounded-xl text-center">
                                     <div className="flex items-center justify-center mb-2">
                                         <i className="fas fa-check-circle text-green-500 text-xl mr-2"></i>
                                         <span className="font-bold text-green-800">Ready! Check your browser downloads.</span>
                                     </div>
                                     <a 
                                        href={readyDownloadUrl} 
                                        download
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="inline-block px-6 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg font-bold shadow-md transition-all text-sm"
                                     >
                                        <i className="fas fa-download mr-2"></i> Click here if download didn't start
                                     </a>
                                 </div>
                             )}
                         </div>
                     )}

                     <div className="text-center mt-6">
                         <p className="text-xs text-gray-400 flex items-center justify-center">
                             <i className="fas fa-shield-alt mr-1"></i> {t('dl_secure')}
                         </p>
                     </div>
                 </div>
             </div>
          )}
       </div>
    </div>
  );
};

export default VideoStudio;