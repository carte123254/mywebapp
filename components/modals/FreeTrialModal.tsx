import React, { useState, useEffect } from 'react';
import { SparkleIcon, CheckIcon } from '../../constants';

interface FreeTrialModalProps {
    isOpen: boolean;
    onClose: () => void;
    onStartTrial: () => void;
}

const Feature: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <li className="flex items-start gap-3">
        <div className="w-5 h-5 flex-shrink-0 bg-green-500/20 rounded-full flex items-center justify-center mt-0.5">
            <CheckIcon className="w-3 h-3 text-green-500" />
        </div>
        <span className="text-sm text-gray-700 dark:text-gray-300">{children}</span>
    </li>
);

export const FreeTrialModal: React.FC<FreeTrialModalProps> = ({ isOpen, onClose, onStartTrial }) => {
    const [render, setRender] = useState(isOpen);
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setRender(true);
            const timer = setTimeout(() => setShow(true), 10);
            return () => clearTimeout(timer);
        } else {
            setShow(false);
            const timer = setTimeout(() => setRender(false), 300);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    if (!render) return null;

    const handleStart = () => {
        onStartTrial();
        onClose();
    };

    return (
        <div 
            className={`fixed inset-0 flex items-center justify-center z-50 transition-opacity duration-300 bg-black/40 backdrop-blur-sm ${show ? 'opacity-100' : 'opacity-0'}`}
            onClick={onClose}
        >
            <div 
                className={`bg-white dark:bg-[#1E1F29] rounded-2xl shadow-xl w-full max-w-md border border-black/5 dark:border-white/10 dark:shadow-lg dark:shadow-black/30 transform transition-all duration-300 ease-out p-8 text-center ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-center items-center mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-500 mb-4 shadow-lg shadow-blue-500/20">
                    <SparkleIcon className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Unlock Your 7-Day Pro Trial</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                    Experience the full power of Clipboard AI for free. No credit card required.
                </p>

                <ul className="space-y-3 mb-8 text-left">
                    <Feature>Cross-device sync (up to 2 devices)</Feature>
                    <Feature>Camera text scanning (OCR)</Feature>
                    <Feature>AI-powered search &amp; summaries</Feature>
                    <Feature>Expanded history — up to 100 items</Feature>
                </ul>

                <div className="flex flex-col gap-3">
                    <button 
                        onClick={handleStart} 
                        className="py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-transform hover:scale-105"
                    >
                        Start My Free Trial
                    </button>
                    <button 
                        onClick={onClose} 
                        className="py-2 px-6 bg-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white font-semibold rounded-lg transition text-sm"
                    >
                        Maybe Later
                    </button>
                </div>
            </div>
        </div>
    );
};