import React, { useState, useEffect } from 'react';
import { Plan } from '../../types';
import { Spinner, CheckCircleIcon, XCircleIcon } from '../../constants';

interface PurchaseFlowModalProps {
    isOpen: boolean;
    status: 'redirecting' | 'processing' | 'success' | 'cancelled' | 'delayed' | null;
    plan: Plan | null;
    onClose: () => void;
}

const Confetti: React.FC = () => (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-10" aria-hidden="true">
        {[...Array(15)].map((_, i) => (
            <div 
                key={i} 
                className="confetti-piece" 
                style={{
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 2.5}s`,
                    animationDuration: `${2 + Math.random() * 2}s`,
                    backgroundColor: ['#22c55e', '#3b82f6', '#ec4899', '#f59e0b'][Math.floor(Math.random() * 4)]
                }} 
            />
        ))}
    </div>
);


const getStatusContent = (status: PurchaseFlowModalProps['status'], plan: Plan | null) => {
    switch (status) {
        case 'redirecting':
            return {
                icon: <Spinner className="w-10 h-10 text-blue-500" />,
                title: plan ? 'Redirecting to Checkout...' : 'Opening Stripe Portal...',
                message: plan ? 'You are being redirected to our secure payment provider.' : 'You are being redirected to the secure Stripe billing portal.',
                button: null,
            };
        case 'processing':
            return {
                icon: <Spinner className="w-10 h-10 text-blue-500" />,
                title: 'Processing Your Purchase…',
                message: 'This may take a few seconds. We are activating your new plan!',
                button: null,
            };
        case 'success':
            return {
                icon: <CheckCircleIcon className="w-16 h-16 text-green-500" />,
                title: `Success! Your ${plan ? plan.toLowerCase() : 'new'} plan is active.`,
                message: 'Enjoy your premium features – they’re unlocked right away.',
                button: { text: 'Continue', action: 'close' },
            };
        case 'cancelled':
            return {
                icon: <XCircleIcon className="w-16 h-16 text-red-500" />,
                title: 'Action Canceled or Failed',
                message: 'Something went wrong, or the action was canceled. You can try again anytime.',
                button: { text: 'Return to Dashboard', action: 'close' },
            };
        case 'delayed':
             return {
                icon: <Spinner className="w-10 h-10 text-yellow-500" />,
                title: 'Still Processing...',
                message: 'Stripe is taking a bit longer to confirm. You can close this window; your plan will update once confirmed.',
                button: { text: 'Got It', action: 'close' },
            };
        default:
            return {
                icon: null,
                title: '',
                message: '',
                button: null
            };
    }
};

export const PurchaseFlowModal: React.FC<PurchaseFlowModalProps> = ({ isOpen, status, plan, onClose }) => {
    const [render, setRender] = useState(isOpen);
    const [show, setShow] = useState(false);
    
    useEffect(() => {
        if (isOpen) {
            setRender(true);
            const timer = setTimeout(() => setShow(true), 10);
            return () => clearTimeout(timer);
        } else {
            setShow(false);
            const timer = setTimeout(() => setRender(false), 300); // Animation duration
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    useEffect(() => {
        // Auto-close for the "manage subscription" redirect modal
        if (status === 'redirecting' && plan === null) {
            const timer = setTimeout(() => {
                onClose();
            }, 2500);
            return () => clearTimeout(timer);
        }

        // Auto-close for all final states
        const isFinalState = ['success', 'cancelled', 'delayed'].includes(status || '');
        if (isFinalState) {
            const timer = setTimeout(() => {
                onClose();
            }, 3500);
            return () => clearTimeout(timer);
        }
    }, [status, plan, onClose]);

    if (!render) {
        return null;
    }

    const { icon, title, message, button } = getStatusContent(status, plan);

    return (
        <div 
            className={`fixed inset-0 flex items-center justify-center z-50 transition-opacity duration-300 bg-black/40 backdrop-blur-sm ${show ? 'opacity-100' : 'opacity-0'}`}
        >
            <div 
                className={`relative bg-white dark:bg-[#1E1F29] rounded-2xl shadow-xl w-full max-w-sm border border-black/5 dark:border-white/10 dark:shadow-lg dark:shadow-black/30 transform transition-all duration-300 ease-out flex flex-col p-8 text-center min-h-[250px] justify-center overflow-hidden ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
            >
                {status === 'success' && <Confetti />}
                <div className="transition-all duration-200 ease-in-out z-20">
                    <div className="flex justify-center mb-4">{icon}</div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{title}</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">{message}</p>
                    {button && (
                        <button 
                            onClick={onClose} 
                            className="py-2 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
                        >
                            {button.text}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};