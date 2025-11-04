import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as authService from '../services/authService';
import {
    Spinner,
    GoogleIcon,
    AppleIcon,
    ArrowRightIcon,
    ArrowLeftIcon,
    SparkleIcon,
    PinIcon,
    ClipboardIcon,
    BrandLogo,
    DevicesSyncIcon,
    SmartOrganizationIcon,
    CameraScanIcon,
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
            if (provider === 'google') await authService.signInWithGoogle();
            else if (provider === 'apple') await authService.signInWithApple();
            else if (provider === 'email') {
                const result = isSignUp
                    ? await authService.signUpWithEmail(email, password)
                    : await authService.signInWithEmail(email, password);
                if (!result.success) setError(result.message);
            }
        } catch (err: any) {
            setError(authService.formatAuthError(err.code || 'unknown'));
        } finally {
            setLoadingMessage(null);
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

    const SocialButton: React.FC<{ provider: 'google' | 'apple', children: React.ReactNode }> = ({ provider, children }) => (
        <button
            type="button"
            onClick={() => handleAuthAction(provider)}
            className="flex-1 flex items-center justify-center gap-3 py-3 bg-white/10 hover:bg-white/20 rounded-lg font-semibold text-white transition"
        >
            {children}
        </button>
    );

    return (
        <div className="p-8 pt-4 flex flex-col justify-center h-full">
            <h2 className="text-2xl font-bold text-white mb-2 text-center">Create Your Account</h2>
            <p className="text-sm text-white/80 mb-6 text-center">Your data stays private — always encrypted.</p>
            
            <div className="flex gap-4 mb-4">
                <SocialButton provider="google"><GoogleIcon /> Google</SocialButton>
                <SocialButton provider="apple"><AppleIcon className="w-5 h-5" /> Apple</SocialButton>
            </div>
            
            <div className="flex items-center my-2">
                <hr className="flex-grow border-t border-white/20" />
                <span className="mx-4 text-xs font-semibold text-white/50">OR</span>
                <hr className="flex-grow border-t border-white/20" />
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-white text-white placeholder-white/60" required />
                <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-white text-white placeholder-white/60" required />
                {error && <p className="text-white bg-red-500/50 p-2 rounded-md text-sm text-center">{error}</p>}
                <button type="submit" disabled={!!loadingMessage} className="w-full py-3 bg-white hover:bg-white/90 text-brand-red font-bold rounded-lg transition disabled:opacity-50 h-12 flex items-center justify-center">
                     {loadingMessage ? <Spinner className="w-5 h-5" /> : (isSignUp ? 'Sign Up with Email' : 'Sign In')}
                </button>
            </form>

            <p className="text-center text-sm text-white/80 mt-4">
                {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                <button onClick={() => { setIsSignUp(!isSignUp); setError(''); }} className="font-semibold text-white hover:underline ml-1">
                    {isSignUp ? 'Sign In' : 'Sign Up'}
                </button>
            </p>
        </div>
    );
};

const OnboardingScreen: React.FC<{
    title: string;
    description: string;
    visual: React.ReactNode;
    isFirst?: boolean;
}> = ({ title, description, visual, isFirst }) => (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
        <div className="flex items-center justify-center w-40 h-40 mb-5 text-white">
            {visual}
        </div>
        <h2 className={`text-3xl font-bold text-white mb-2 ${isFirst ? 'font-brand' : ''}`}>{title}</h2>
        <p className="max-w-xs mx-auto text-white/80">{description}</p>
    </div>
);

const steps = [
    {
        visual: <BrandLogo className="text-white text-6xl" />,
        title: "Clipboard AI",
        description: "Copy once, access everywhere.",
    },
    {
        visual: <DevicesSyncIcon />,
        title: "Your Clipboard, Unified",
        description: "Copy on one device and paste on another — instantly. No more emailing text to yourself.",
    },
    {
        visual: <SmartOrganizationIcon />,
        title: "Smart Organization",
        description: "Clipboard AI automatically detects and organizes everything you copy.",
    },
    {
        visual: <CameraScanIcon />,
        title: "Scan Text Instantly",
        description: "Turn anything you see into digital text. Use your camera to scan and copy.",
    },
    {
        visual: (
             <div className="flex flex-col gap-3 w-full">
                <div className="bg-white/10 p-3 rounded-lg flex items-center gap-3 text-left"><PinIcon className="w-5 h-5 text-brand-red"/><span>Pin items to keep them always accessible.</span></div>
                <div className="bg-white/10 p-3 rounded-lg flex items-center gap-3 text-left"><SparkleIcon className="w-5 h-5 text-brand-red"/><span>Use AI to clean, summarize, or extract data.</span></div>
                <div className="bg-white/10 p-3 rounded-lg flex items-center gap-3 text-left"><ClipboardIcon className="w-5 h-5 text-brand-red"/><span>Access your full clipboard history anytime.</span></div>
            </div>
        ),
        title: "Powerful Features",
        description: "Preview of the advanced tools that will boost your productivity.",
    },
];

export const OnboardingFlow: React.FC = () => {
    const [step, setStep] = useState(0);
    const totalSteps = steps.length;
    const isLastStep = step === totalSteps;

    const handleNext = () => setStep(s => Math.min(s + 1, totalSteps));
    const handleBack = () => setStep(s => Math.max(s - 1, 0));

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

    return (
        <div className="w-full h-full flex items-center justify-center bg-background-light dark:bg-dark-background">
            <div className="relative bg-brand-red rounded-3xl shadow-2xl w-full max-w-sm h-[650px] overflow-hidden flex flex-col">
                <div className="relative flex-grow">
                    <AnimatePresence initial={false} custom={direction}>
                         {isLastStep ? (
                             <motion.div
                                key="auth"
                                custom={direction}
                                variants={variants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{ x: { type: "spring", stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } }}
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
                                transition={{ x: { type: "spring", stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } }}
                                className="absolute inset-0"
                            >
                                <OnboardingScreen {...steps[step]} isFirst={step === 0} />
                            </motion.div>
                         )}
                    </AnimatePresence>
                </div>
                
                <div className="flex-shrink-0 p-8 pt-0">
                    {!isLastStep && (
                        <button onClick={() => paginate(1)} className="w-full py-3 bg-white hover:bg-white/90 text-brand-red font-bold rounded-lg transition">
                            {step === 0 ? 'Get Started' : 'Next'}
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
                     <p className="text-center text-[10px] text-white/50 mt-4">By continuing, you agree to our Terms & Privacy.</p>
                </div>
            </div>
        </div>
    );
};