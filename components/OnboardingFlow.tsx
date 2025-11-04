import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, Transition } from 'framer-motion';
import * as authService from '../services/authService';
import {
    Spinner,
    GoogleIcon,
    AppleIcon,
    ArrowLeftIcon,
    BrandLogo,
    MailIcon,
    LockIcon,
    SparkleIcon
} from '../constants';

const AuthStep: React.FC = () => {
    const [isSignUp, setIsSignUp] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loadingMessage, setLoadingMessage] = useState<string | null>(null);

    const handleAuthAction = async (provider: 'google' | 'apple' | 'email') => {
        setError('');
        setLoadingMessage('Connecting...');
        try {
            if (provider === 'google') {
                await authService.signInWithGoogle();
                // On success, loading persists until unmount
            } else if (provider === 'apple') {
                await authService.signInWithApple();
                // On success, loading persists until unmount
            } else if (provider === 'email') {
                const result = isSignUp
                    ? await authService.signUpWithEmail(email, password)
                    : await authService.signInWithEmail(email, password);
                if (!result.success) {
                    setError(result.message);
                    setLoadingMessage(null); // On failure, stop loading
                }
                // On success, loading persists until unmount
            }
        } catch (err: any) {
            setError(authService.formatAuthError(err.code || 'unknown'));
            setLoadingMessage(null); // On failure, stop loading
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleAuthAction('email');
    };
    
    useEffect(() => {
        const handleLoginProgress = (event: Event) => {
            const customEvent = event as CustomEvent;
            const { message, error: hasError } = customEvent.detail;
            if (hasError) {
                setError(message);
                setLoadingMessage(null);
            } else if (message) {
                setLoadingMessage(message);
                setError('');
            }
        };
        window.addEventListener('login-progress', handleLoginProgress);
        return () => window.removeEventListener('login-progress', handleLoginProgress);
    }, []);

    const SocialButton: React.FC<{ provider: 'google' | 'apple', children: React.ReactNode }> = ({ provider, children }) => {
        const baseClasses = "flex-1 flex items-center justify-center gap-3 py-3 rounded-full font-bold transition-transform active:scale-95";
        const providerClasses = provider === 'google'
            ? "bg-white text-gray-800 hover:bg-gray-200"
            : "bg-black text-white hover:bg-gray-800";

        return (
            <button
                type="button"
                onClick={() => handleAuthAction(provider)}
                className={`${baseClasses} ${providerClasses}`}
            >
                {children}
            </button>
        );
    };

    return (
        <div className="p-4 flex flex-col justify-center h-full">
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 shadow-2xl">
                <div className="text-center mb-6">
                    <BrandLogo className="text-white text-3xl inline-block" />
                    <h2 className="text-2xl font-bold text-white mt-4">Create Your Account</h2>
                    <p className="text-sm text-white/70 mt-2 flex items-center justify-center gap-1.5">
                        Your ideas, instantly accessible. <SparkleIcon className="w-4 h-4 text-amber-300" />
                    </p>
                </div>

                <div className="flex flex-col gap-3">
                    <SocialButton provider="google"><GoogleIcon /> Google</SocialButton>
                    <SocialButton provider="apple"><AppleIcon className="w-5 h-5" /> Apple</SocialButton>
                </div>

                <div className="flex items-center my-4">
                    <hr className="flex-grow border-t border-white/20" />
                    <span className="mx-4 text-xs font-semibold text-white/50">OR</span>
                    <hr className="flex-grow border-t border-white/20" />
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="relative">
                        <MailIcon className="absolute top-1/2 left-4 -translate-y-1/2 w-5 h-5 text-white/40 pointer-events-none" />
                        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-12 p-3 pl-12 bg-white/10 border border-white/20 rounded-full focus:ring-2 focus:ring-white outline-none text-white placeholder-white/60 transition" required />
                    </div>
                    <div className="relative">
                        <LockIcon className="absolute top-1/2 left-4 -translate-y-1/2 w-5 h-5 text-white/40 pointer-events-none" />
                        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full h-12 p-3 pl-12 bg-white/10 border border-white/20 rounded-full focus:ring-2 focus:ring-white outline-none text-white placeholder-white/60 transition" required />
                    </div>
                    {error && <p className="text-white bg-red-500/50 p-2 rounded-md text-sm text-center">{error}</p>}
                    <button type="submit" disabled={!!loadingMessage} className="w-full h-12 bg-white hover:bg-gray-100 text-brand-red font-bold rounded-full transition disabled:opacity-50 flex items-center justify-center shadow-lg bg-gradient-to-b from-white to-gray-200 active:scale-95">
                         {loadingMessage ? <Spinner className="w-5 h-5" /> : (isSignUp ? 'Sign Up with Email' : 'Sign In')}
                    </button>
                </form>

                <p className="text-center text-sm text-white/80 mt-6">
                    {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                    <button onClick={() => { setIsSignUp(!isSignUp); setError(''); }} className="font-bold text-white hover:underline ml-1.5">
                        {isSignUp ? 'Sign In' : 'Sign Up'}
                    </button>
                </p>
            </div>
        </div>
    );
};

const OnboardingScreen: React.FC<{
    title: string;
    description: string;
    visual: React.ReactNode;
}> = ({ title, description, visual }) => (
    <div className="absolute inset-0 flex flex-col text-center">
        {/* Visual Content Area */}
        <div className="flex-grow-[3] flex items-center justify-center p-4 min-h-0">
            <div className="w-full h-full flex items-center justify-center text-white drop-shadow-xl">
                {visual}
            </div>
        </div>

        {/* Text Content Area */}
        <div className="flex-grow-[2] flex-shrink-0 flex flex-col justify-center p-8 pt-0">
            <h2 className="text-4xl font-bold text-white mb-4 font-brand">{title}</h2>
            {description && <p className="max-w-xs mx-auto text-white/70">{description}</p>}
        </div>
    </div>
);

const steps = [
    {
        visual: <img src="https://i.ibb.co/HTt1pJWk/phonepng23.png" alt="Clipboard AI App Preview" className="max-h-full max-w-full object-contain" />,
        title: "Welcome to Clipboard AI",
        description: "Copy once, access anywhere.",
    },
    {
        visual: (
            <img 
                src="https://i.ibb.co/jZxJbn28/finalphone.png" 
                alt="Phone scanning a document" 
                className="max-h-full max-w-full object-contain"
            />
        ),
        title: "Capture Instantly",
        description: "Turn anything you see into digital text with a single tap.",
    },
     {
        visual: <img src="https://i.ibb.co/Kx5xQxpc/finalfeature55.png" alt="Organize Automatically Feature" className="max-h-full max-w-full object-contain" />,
        title: "Organize Automatically",
        description: "Clipboard AI intelligently sorts everything you copy, from links to code.",
    },
    {
        visual: <img src="https://i.ibb.co/jPYZj65Y/macandphone.png" alt="Sync across Mac and phone" className="max-h-full max-w-full object-contain" />,
        title: "Access Everywhere",
        description: "All your items, synced and instantly searchable.",
    },
];

const imageUrlsToPreload = [
    'https://i.ibb.co/HTt1pJWk/phonepng23.png',
    'https://i.ibb.co/jZxJbn28/finalphone.png',
    'https://i.ibb.co/Kx5xQxpc/finalfeature55.png',
    'https://i.ibb.co/jPYZj65Y/macandphone.png',
];

export const OnboardingFlow: React.FC = () => {
    const [step, setStep] = useState(0);
    const [imagesLoaded, setImagesLoaded] = useState(false);
    const totalSteps = steps.length;
    const isLastStep = step === totalSteps;

    useEffect(() => {
        const preloadImages = (urls: string[]) => {
            const promises = urls.map(url => {
                return new Promise((resolve, reject) => {
                    const img = new Image();
                    img.src = url;
                    img.onload = resolve;
                    img.onerror = reject; 
                });
            });
            return Promise.all(promises);
        };

        preloadImages(imageUrlsToPreload)
            .catch(err => {
                console.error("Failed to preload some images, proceeding anyway:", err);
            })
            .finally(() => {
                setImagesLoaded(true);
            });
    }, []);

    const handleNext = () => setStep(s => Math.min(s + 1, totalSteps));
    const handleBack = () => setStep(s => Math.max(s - 1, 0));
    const handleSkip = () => setStep(totalSteps);

    const variants = {
        enter: (direction: number) => ({
            x: direction > 0 ? '100%' : '-100%',
            opacity: 0,
        }),
        center: {
            zIndex: 1,
            x: 0,
            opacity: 1,
        },
        exit: (direction: number) => ({
            zIndex: 0,
            x: direction < 0 ? '100%' : '-100%',
            opacity: 0,
        }),
    };

    const [direction, setDirection] = useState(0);
    const paginate = (newDirection: number) => {
        setDirection(newDirection);
        if(newDirection > 0) handleNext();
        else handleBack();
    }
    
    const getButtonText = () => {
        if (step === 0) return 'Get Started';
        if (step === totalSteps - 1) return "Let's Go!";
        return 'Next';
    }

    // FIX: Explicitly type the transition object to prevent TypeScript from widening string literal types (e.g., 'tween') to 'string', which caused a type mismatch with framer-motion's expected types.
    const transition: Transition = { x: { type: "tween", ease: "easeInOut", duration: 0.4 }, opacity: { duration: 0.2 } };

    return (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-brand-red to-[#E54B3C]">
            <div className="relative w-full max-w-sm h-[650px] overflow-hidden flex flex-col">
                <AnimatePresence>
                    {!imagesLoaded ? (
                         <motion.div
                            key="loader"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="absolute inset-0 flex items-center justify-center"
                        >
                            <Spinner className="w-10 h-10 text-white" />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="content"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.4 }}
                            className="w-full h-full flex flex-col"
                        >
                             {!isLastStep && (
                                <button onClick={handleSkip} className="absolute top-4 right-4 z-20 text-sm font-semibold text-white/70 hover:text-white transition">
                                    Skip
                                </button>
                            )}

                            <div className="relative flex-grow min-h-0">
                                <AnimatePresence initial={false} custom={direction} mode="wait">
                                     {isLastStep ? (
                                         <motion.div
                                            key="auth"
                                            custom={direction}
                                            variants={variants}
                                            initial="enter"
                                            animate="center"
                                            exit="exit"
                                            transition={transition}
                                            className="absolute inset-0"
                                        >
                                            <AuthStep />
                                        </motion.div>
                                     ) : (
                                         <motion.div
                                            key={step}
                                            custom={direction}
                                            variants={variants}
                                            initial="enter"
                                            animate="center"
                                            exit="exit"
                                            transition={transition}
                                            className="absolute inset-0"
                                        >
                                            <OnboardingScreen {...steps[step]} />
                                        </motion.div>
                                     )}
                                </AnimatePresence>
                            </div>
                            
                            <div className="flex-shrink-0 p-8 pt-0">
                                {!isLastStep && (
                                    <button onClick={() => paginate(1)} className="w-full py-3 bg-gradient-to-b from-white to-gray-200 text-brand-red font-bold rounded-lg transition shadow-lg hover:to-gray-100">
                                        {getButtonText()}
                                    </button>
                                )}
                                 <div className="flex justify-between items-center mt-4 h-8">
                                     <button 
                                        onClick={() => paginate(-1)} 
                                        className={`p-2 rounded-full transition-all duration-300 text-white ${step > 0 ? 'opacity-100 hover:bg-white/20' : 'opacity-0 pointer-events-none'}`}
                                        aria-label="Go back"
                                    >
                                        <ArrowLeftIcon className="w-6 h-6" />
                                    </button>
                                     <div className="flex gap-2">
                                        {[...Array(totalSteps + 1)].map((_, i) => (
                                            <div key={i} className={`h-2 rounded-full transition-all duration-300 ${step === i ? 'w-5 bg-white' : 'w-2 bg-white/40'}`} />
                                        ))}
                                    </div>
                                     <div className="w-10 h-10"></div>
                                </div>
                                <div className="w-1/2 mx-auto border-t border-white/20 my-3"></div>
                                <p className="text-center text-[10px] text-white/70">By continuing, you agree to our Terms & Privacy.</p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};