import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const ServicesHub: React.FC = () => {
  const { t } = useLanguage();

  const SERVICES = [
    { name: 'Gmail', icon: 'fa-envelope', color: 'text-red-500', desc: 'Secure, smart, and easy to use email.' },
    { name: 'Drive', icon: 'fa-google-drive', color: 'text-green-500', desc: 'Store, share, and collaborate on files and folders.' },
    { name: 'Gemini', icon: 'fa-star', color: 'text-blue-400', desc: 'Supercharge your creativity and productivity.' },
    { name: 'Calendar', icon: 'fa-calendar-alt', color: 'text-blue-500', desc: 'Spend less time planning and more time doing.' },
    { name: 'Meet', icon: 'fa-video', color: 'text-purple-500', desc: 'Secure video meetings for teams and businesses.' },
    { name: 'Docs', icon: 'fa-file-alt', color: 'text-blue-600', desc: 'Word processing for teams.' },
    { name: 'Sheets', icon: 'fa-file-excel', color: 'text-green-600', desc: 'Spreadsheets for analyzing, visualizing, and sharing.' },
    { name: 'Slides', icon: 'fa-file-powerpoint', color: 'text-yellow-500', desc: 'Beautiful presentations created together.' },
    { name: 'Photos', icon: 'fa-images', color: 'text-red-400', desc: 'The home for all your photos and videos.' },
    { name: 'Maps', icon: 'fa-map-marked-alt', color: 'text-green-400', desc: 'Navigate your world faster and easier.' },
    { name: 'Cloud', icon: 'fa-cloud', color: 'text-blue-700', desc: 'Computing, storage, networking, and data analytics.' },
    { name: 'Earth', icon: 'fa-globe-americas', color: 'text-blue-300', desc: 'The world\'s most detailed globe.' },
    { name: 'Keep', icon: 'fa-sticky-note', color: 'text-yellow-400', desc: 'Capture what\'s on your mind.' },
    { name: 'Translate', icon: 'fa-language', color: 'text-blue-500', desc: 'The world is closer than ever.' },
    { name: 'Forms', icon: 'fa-list-alt', color: 'text-purple-600', desc: 'Get answers fast.' },
    { name: 'Contacts', icon: 'fa-address-book', color: 'text-blue-400', desc: 'Keep your contacts organized.' },
  ];

  return (
    <div className="h-full bg-slate-900 text-gray-100 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
                <h1 className="text-3xl font-google-sans font-bold mb-4">Google Services</h1>
                <p className="text-gray-400 text-lg">Integrated seamlessly into your Night Workspace.</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {SERVICES.map(s => (
                    <button 
                        key={s.name}
                        className="bg-slate-800 p-6 rounded-2xl border border-slate-700 hover:border-blue-500/50 hover:bg-slate-750 transition-all group text-left shadow-lg flex flex-col h-full"
                        onClick={() => alert(`Launching ${s.name} simulation...`)}
                    >
                        <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center mb-4 shadow-inner group-hover:scale-110 transition-transform">
                            <i className={`fab ${s.icon} ${s.icon.includes('google') ? 'fab' : 'fas'} text-2xl ${s.color}`}></i>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">{s.name}</h3>
                        <p className="text-sm text-gray-400 leading-relaxed flex-1">{s.desc}</p>
                    </button>
                ))}
            </div>

            <div className="mt-16 bg-gradient-to-r from-blue-900/40 to-purple-900/40 rounded-3xl p-8 border border-white/5 text-center">
                 <h2 className="text-2xl font-bold mb-4">More from Google</h2>
                 <p className="text-gray-300 mb-6 max-w-2xl mx-auto">Explore the full range of products from hardware to enterprise solutions.</p>
                 <a href="https://about.google/products/" target="_blank" rel="noreferrer" className="inline-block px-8 py-3 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-colors">
                     Browse All Products
                 </a>
            </div>
        </div>
    </div>
  );
};

export default ServicesHub;