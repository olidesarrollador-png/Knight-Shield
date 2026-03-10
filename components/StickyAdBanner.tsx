import React, { useState, useEffect } from 'react';

const BANNER_ADS = [
    {
        brand: 'AliExpress',
        title: 'Choice Days',
        text: 'Envío gratis en millones de artículos. Ofertas relámpago.',
        image: 'https://images.unsplash.com/photo-1526304640152-d4619684e484?auto=format&fit=crop&w=200&q=80',
        bg: 'bg-red-950',
        btn: 'bg-red-600 text-white',
        link: 'https://www.aliexpress.com'
    },
    {
        brand: 'Prime Video',
        title: 'Fallout',
        text: 'Stream the new hit series now. Included with Prime.',
        image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=200&q=80', // Movie aesthetic
        bg: 'bg-blue-950',
        btn: 'bg-blue-500 text-white',
        link: 'https://www.amazon.com/primevideo'
    },
    {
        brand: 'Tesla',
        title: 'Cybertruck',
        text: 'Better utility than a truck with more performance than a sports car.',
        image: 'https://images.unsplash.com/photo-1699313277717-38435d799059?auto=format&fit=crop&w=200&q=80',
        bg: 'bg-zinc-900',
        btn: 'bg-white text-black',
        link: 'https://www.tesla.com/cybertruck'
    },
    {
        brand: 'El Corte Inglés',
        title: 'Tecnoprecios',
        text: 'Lo último en tecnología al mejor precio garantizado.',
        image: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=200&q=80',
        bg: 'bg-emerald-950',
        btn: 'bg-white text-emerald-900',
        link: 'https://www.elcorteingles.es'
    },
    {
        brand: 'PlayStation',
        title: 'PS Plus',
        text: 'Hundreds of games. One subscription.',
        image: 'https://images.unsplash.com/photo-1605901309584-818e25960b8f?auto=format&fit=crop&w=200&q=80',
        bg: 'bg-blue-900',
        btn: 'bg-yellow-500 text-black',
        link: 'https://www.playstation.com/ps-plus'
    },
    {
        brand: 'Coca-Cola',
        title: 'Taste the Feeling',
        text: 'Real Magic. Enjoy a cold Coke today.',
        image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=200&q=80',
        bg: 'bg-red-900',
        btn: 'bg-white text-red-600',
        link: 'https://www.coca-cola.com'
    },
    {
        brand: 'Nike',
        title: 'Just Do It',
        text: 'New Air Max collection dropping now.',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80',
        bg: 'bg-orange-950',
        btn: 'bg-orange-500 text-white',
        link: 'https://www.nike.com'
    },
    {
        brand: 'Apple',
        title: 'iPad Pro',
        text: 'Thinpossible. The M4 chip is here.',
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=200&q=80',
        bg: 'bg-gray-900',
        btn: 'bg-white text-black',
        link: 'https://www.apple.com/ipad'
    }
];

interface StickyAdBannerProps {
    onRemoveAds: () => void;
}

const StickyAdBanner: React.FC<StickyAdBannerProps> = ({ onRemoveAds }) => {
    const [index, setIndex] = useState(0);
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        const interval = setInterval(() => {
            setIndex((prev) => (prev + 1) % BANNER_ADS.length);
        }, 9000); // 9 seconds per slide
        return () => clearInterval(interval);
    }, []);

    if (!visible) return null;

    const ad = BANNER_ADS[index];

    return (
        <div className={`fixed bottom-0 left-0 right-0 z-[100] ${ad.bg} border-t border-white/10 shadow-[0_-5px_30px_rgba(0,0,0,0.6)] transition-colors duration-1000`}>
            <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between h-16 md:h-20">
                
                <div className="flex items-center space-x-4 flex-1 overflow-hidden">
                    {/* Product Thumbnail */}
                    <div className="w-12 h-12 md:w-16 md:h-16 flex-shrink-0 rounded-lg overflow-hidden border border-white/10 shadow-lg bg-white relative group">
                         <img src={ad.image} alt={ad.brand} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500" />
                    </div>
                    
                    <div className="flex-1 min-w-0 text-white pr-2">
                        <div className="flex items-center space-x-2">
                            <span className="font-bold font-google-sans text-sm md:text-lg truncate">{ad.title}</span>
                            <span className="hidden sm:inline-block text-[10px] uppercase tracking-widest opacity-60 bg-white/10 px-1.5 py-0.5 rounded border border-white/5">{ad.brand}</span>
                        </div>
                        <p className="text-xs md:text-sm opacity-80 truncate">{ad.text}</p>
                    </div>
                </div>

                <div className="flex items-center space-x-3 ml-2 flex-shrink-0">
                    <a 
                        href={ad.link} 
                        target="_blank" 
                        rel="noreferrer"
                        className={`${ad.btn} px-4 py-2 rounded-full text-xs md:text-sm font-bold shadow-lg hover:scale-105 transition-all whitespace-nowrap active:scale-95`}
                    >
                        Ver Más
                    </a>
                    <button 
                        onClick={() => setVisible(false)}
                        className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/5"
                        title="Close Ad"
                    >
                        <i className="fas fa-times text-xs"></i>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StickyAdBanner;