import React, { useState, useEffect, useRef } from 'react';
import { XIcon } from '../../constants';

// --- Local Icons for self-containment ---
const CalendarIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const ArrowLeftIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
    </svg>
);

const CheckIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);


const ChevronRightIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
);

const PriceIcon = ({ className = "w-3 h-3" }: { className?: string }) => (
     <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 16 16" fill="currentColor"><path d="M11.03 4.97a.75.75 0 010 1.06L8.06 9l2.97 2.97a.75.75 0 11-1.06 1.06l-3.5-3.5a.75.75 0 010-1.06l3.5-3.5a.75.75 0 011.06 0zM4.53 4.97a.75.75 0 011.06 0l3.5 3.5a.75.75 0 010 1.06l-3.5 3.5a.75.75 0 11-1.06-1.06L8.06 9 4.97 6.03a.75.75 0 010-1.06z"/></svg>
);


// --- Carousel Data & Components ---
const carouselItems = [
    { type: 'link', color: 'bg-blue-500', title: 'Article', timestamp: 'yesterday', content: 'Architectural Sketches', image: 'https://images.pexels.com/photos/4195342/pexels-photo-4195342.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { type: 'text', color: 'bg-yellow-500', title: 'Note', timestamp: 'just now', content: 'Brainstorming session: Q3 goals, new feature ideas, and marketing strategy.' },
    { type: 'special', title: 'Seven Days Free' },
    { type: 'file', color: 'bg-indigo-500', title: 'PDF', timestamp: '2 days ago', content: 'Project_Brief_v3.pdf', image: 'https://images.unsplash.com/photo-1583521214690-73421a1829a9?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600' },
    { type: 'image', color: 'bg-pink-500', title: 'Inspiration', timestamp: '3 days ago', content: '', image: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?ixlib=rb-4.0.3&q=85&fm=jpg&crop=entropy&cs=srgb&w=600' },
];

const oneTimeFeatures = [
    'Unlimited device sync',
    'AI text actions — summarize, extract, clean up',
    'Unlimited clipboard history',
    'Priority feature access & support',
    'All future updates included'
];

const Feature: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <li className="flex items-start gap-3">
        <div className="w-5 h-5 flex-shrink-0 bg-green-500/20 rounded-full flex items-center justify-center mt-0.5">
            <CheckIcon className="w-3 h-3 text-green-400" />
        </div>
        <span className="text-sm text-gray-300">{children}</span>
    </li>
);

const CarouselItem: React.FC<{ item: typeof carouselItems[0] }> = ({ item }) => {
    if (item.type === 'special') {
        return (
            <div className="flex-shrink-0 w-48 h-40 p-4 rounded-2xl flex flex-col items-center justify-center text-center snap-center transition-all duration-300 transform-gpu bg-black/40 backdrop-blur-md border border-white/10">
                <div className="flex items-center justify-center w-12 h-12 rounded-full mb-2 bg-green-500/20">
                    <CalendarIcon className="w-7 h-7 text-green-400" />
                </div>
                <h3 className="text-lg font-bold text-white">Seven Days Free</h3>
            </div>
        );
    }

    return (
        <div className="flex-shrink-0 w-48 h-40 rounded-2xl flex flex-col snap-center transition-all duration-300 transform-gpu bg-[#2C2C2E] overflow-hidden">
            <div className={`flex justify-between items-center px-3 py-1 text-white text-xs font-semibold ${item.color}`}>
                <span>{item.title}</span>
                <span>{item.timestamp}</span>
            </div>
            {item.image ? (
                <div className="flex-grow min-h-0">
                    <img src={item.image} className="w-full h-full object-cover" alt={item.content || item.title} />
                </div>
            ) : (
                <div className="flex-grow p-3 text-left text-sm text-gray-300 overflow-hidden">
                    <p className="line-clamp-4">{item.content}</p>
                </div>
            )}
        </div>
    );
};

// --- Main Paywall Component ---
interface PaywallModalProps {
    isOpen: boolean;
    onClose: () => void;
    onStartTrial: () => void;
    onRestore: () => void;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({ isOpen, onClose, onStartTrial, onRestore }) => {
    const [render, setRender] = useState(isOpen);
    const [show, setShow] = useState(false);
    const [view, setView] = useState<'trial' | 'onetime'>('trial');
    const [isInteractive, setIsInteractive] = useState(false);
    const carouselRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            document.body.classList.add('overflow-hidden');
            setRender(true);
            const timer = setTimeout(() => setShow(true), 10);
            return () => clearTimeout(timer);
        } else {
            setShow(false);
            const timer = setTimeout(() => {
                setRender(false);
                document.body.classList.remove('overflow-hidden');
                 // Reset view state on close to be ready for next open
                setTimeout(() => {
                    setView('trial');
                    setIsInteractive(false);
                }, 300);
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    useEffect(() => {
        return () => { document.body.classList.remove('overflow-hidden'); };
    }, []);

    const handleGoBack = () => {
        setView('trial');
        // If the user interacted with the carousel, resume the animation when they go back.
        if (isInteractive) {
            setIsInteractive(false);
            if (carouselRef.current) {
                // Smoothly scroll back to the beginning before resuming animation
                carouselRef.current.scrollTo({ left: 0, behavior: 'smooth' });
            }
        }
    }

    if (!render) return null;

    const renderTrialView = () => (
        <div className="animate-fadeInUp">
            <div className="pt-12 px-8 pb-2 text-center z-10">
                <h1 className="text-3xl font-bold">Start Free</h1>
                <p className="mt-2 text-gray-400 text-base leading-relaxed">
                    Try Clipboard AI for free on your devices. Pay only if you choose to continue, or cancel at any time.
                </p>
            </div>
            
            <div 
                ref={carouselRef}
                className={`relative h-48 w-full my-8 perspective-[800px] ${isInteractive ? 'overflow-x-auto scroll-snap-x-mandatory paywall-carousel-scroll cursor-grab active:cursor-grabbing' : 'overflow-hidden'}`}
                style={{ maskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)' }}
                onPointerDown={() => !isInteractive && setIsInteractive(true)}
            >
                <div 
                    className={`flex gap-4 transform-gpu w-max ${!isInteractive ? 'animate-carousel' : ''}`}
                    style={{ transformStyle: 'preserve-3d', transform: 'rotateX(8deg)' }}
                >
                    {[...carouselItems, ...carouselItems].map((item, index) => (
                        <CarouselItem key={`${item.title}-${index}`} item={item} />
                    ))}
                </div>
            </div>

            <div className="px-8 pb-8 text-center z-10">
                <button 
                    onClick={onStartTrial}
                    className="w-full py-3 bg-[#007AFF] hover:opacity-95 rounded-xl font-semibold text-lg"
                >
                    Start Your Free Trial
                </button>
                <p className="text-xs text-gray-500 mt-2 flex items-center justify-center">
                    7 days free, then $4.99 a month
                    <PriceIcon className="inline-block w-4 h-4 ml-1 opacity-80" />
                </p>

                <div className="mt-8 text-sm text-gray-400 flex flex-col items-center gap-4">
                    <button onClick={() => setView('onetime')} className="hover:text-white flex items-center gap-1 transition">I Don’t Like Subscriptions <ChevronRightIcon className="w-4 h-4" /></button>
                    <div className="flex gap-4 text-xs text-gray-500">
                        <button onClick={onRestore} className="hover:text-gray-300 transition">Restore Purchases</button>
                        <a href="https://example.com/terms" target="_blank" rel="noopener noreferrer" className="hover:text-gray-300 transition">Terms</a>
                        <a href="https://example.com/privacy" target="_blank" rel="noopener noreferrer" className="hover:text-gray-300 transition">Privacy</a>
                    </div>
                </div>
            </div>
        </div>
    );
    
    const renderOneTimeView = () => (
         <div className="p-8 text-center z-10 flex flex-col animate-fadeInUp">
            <h1 className="text-2xl font-bold">Unlock Everything Forever</h1>
            <p className="mt-2 text-gray-400 text-base leading-relaxed">
                One payment, lifetime access.
            </p>
            <div className="my-6">
                <span className="text-5xl font-extrabold text-white">$39.99</span>
                <p className="text-lg font-medium text-gray-400">one-time payment</p>
            </div>
            <ul className="space-y-3 mb-8 text-left">
                {oneTimeFeatures.map((feature, i) => <Feature key={i}>{feature}</Feature>)}
            </ul>
             <button 
                onClick={() => { window.open('https://buy.stripe.com/test_dRm28s2eM0C38dxbxH0RG08', '_blank', 'noopener,noreferrer'); onClose(); }}
                className="w-full py-3 bg-[#007AFF] hover:opacity-95 rounded-xl font-semibold text-lg"
            >
                Purchase Lifetime Access
            </button>
             <button onClick={handleGoBack} className="mt-4 text-sm font-semibold text-gray-400 hover:text-white transition flex items-center justify-center gap-1">
                <ArrowLeftIcon className="w-4 h-4" /> Go Back
            </button>
        </div>
    );

    return (
        <div 
            className={`fixed inset-0 z-50 transition-opacity duration-500 flex items-center justify-center p-4 ${show ? 'opacity-100' : 'opacity-0'}`}
        >
            <div className={`absolute inset-0 bg-black/75`} onClick={onClose}></div>

            <div 
                className={`relative bg-[#1C1C1E] rounded-2xl w-full max-w-[400px] text-white shadow-2xl transition-all duration-300 ease-in-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                onClick={e => e.stopPropagation()}
            >
                <button onClick={onClose} className="absolute top-4 right-4 z-20 bg-gray-600/50 hover:bg-gray-500/50 rounded-full p-1.5 transition">
                    <XIcon className="w-4 h-4" />
                </button>
                
                <div className="flex flex-col transition-all duration-300">
                     {view === 'trial' ? renderTrialView() : renderOneTimeView()}
                </div>
            </div>

            <style>{`
                @keyframes fadeInUp {
                  from { opacity: 0; transform: translateY(10px); }
                  to { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeInUp { animation: fadeInUp 0.4s ease-out both; }

                @keyframes carousel {
                    from { transform: translateX(0); }
                    to { transform: translateX(-${carouselItems.length * (192 + 16)}px); }
                }
                .animate-carousel {
                    animation: carousel 25s linear infinite;
                }
                .perspective-\\[800px\\] {
                    perspective: 800px;
                }
                .line-clamp-4 {
                    display: -webkit-box;
                    -webkit-line-clamp: 4;
                    -webkit-box-orient: vertical;  
                    overflow: hidden;
                }
                .paywall-carousel-scroll::-webkit-scrollbar { display: none; }
                .paywall-carousel-scroll { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </div>
    );
};