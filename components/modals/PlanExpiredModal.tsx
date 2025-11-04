import React, { useState, useEffect } from 'react';

interface PlanExpiredModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUpgrade: () => void;
}

export const PlanExpiredModal: React.FC<PlanExpiredModalProps> = ({
    isOpen,
    onClose,
    onUpgrade,
}) => {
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

    if (!render) {
        return null;
    }

    return (
        <div 
            className={`fixed inset-0 flex items-center justify-center z-50 transition-opacity duration-300 bg-black/40 backdrop-blur-sm ${show ? 'opacity-100' : 'opacity-0'}`}
            onClick={onClose}
        >
            <div 
                className={`bg-white dark:bg-[#1E1F29] rounded-2xl shadow-xl w-full max-w-sm border border-black/5 dark:border-white/10 dark:shadow-lg dark:shadow-black/30 transform transition-all duration-300 ease-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                onClick={e => e.stopPropagation()}
            >
                <div className="p-6 text-center">
                    <div className="text-4xl mb-4">🚫</div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Your Subscription Has Expired</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                       Your premium features have been disabled. Please upgrade to restore access and continue enjoying an enhanced clipboard experience.
                    </p>
                    <div className="flex justify-center gap-4">
                        <button 
                            onClick={onClose} 
                            className="py-2 px-6 bg-gray-200 dark:bg-gray-600/50 hover:bg-gray-300 dark:hover:bg-gray-500/50 text-gray-800 dark:text-white font-semibold rounded-lg transition"
                        >
                            Close
                        </button>
                        <button 
                            onClick={onUpgrade} 
                            className="py-2 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
                        >
                            Upgrade Plan
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};