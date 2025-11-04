import React, { useEffect, useState } from 'react';
import { SmartTip as SmartTipType } from '../types';

interface SmartTipProps {
  tip: SmartTipType;
  onDismiss: (tipId: string) => void;
}

export const SmartTip: React.FC<SmartTipProps> = ({ tip, onDismiss }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Animate in
        const showTimer = setTimeout(() => setIsVisible(true), 100);

        // Auto-dismiss
        const dismissTimer = setTimeout(() => {
            handleDismiss();
        }, 7000); // 7 seconds

        return () => {
            clearTimeout(showTimer);
            clearTimeout(dismissTimer);
        };
    }, [tip.id]);

    const handleDismiss = () => {
        setIsVisible(false);
        setTimeout(() => {
            onDismiss(tip.id);
        }, 300); // Wait for animation out
    };

    return (
        <div 
            className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[60] w-full max-w-md px-4 transition-all duration-300 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
        >
            <div className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 py-3 px-4 rounded-xl shadow-lg flex items-center gap-4">
                <p className="flex-grow text-sm font-medium">{tip.text}</p>
                <button
                    onClick={handleDismiss}
                    className="flex-shrink-0 text-sm font-bold py-1 px-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 transition"
                >
                    Got it
                </button>
            </div>
        </div>
    );
};