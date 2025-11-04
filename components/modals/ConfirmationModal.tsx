import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string | null;
    confirmButtonClass?: string;
    icon?: React.ReactNode;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    confirmButtonClass = 'bg-blue-600 hover:bg-blue-700',
    icon,
}) => {
    const [render, setRender] = useState(isOpen);
    const [show, setShow] = useState(false);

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
            }, 300); // Animation duration
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    useEffect(() => {
        // Cleanup on unmount
        return () => {
            document.body.classList.remove('overflow-hidden');
        };
    }, []);

    if (!render) {
        return null;
    }

    const handleConfirm = () => {
        onConfirm();
    };

    return createPortal(
        <div 
            className={`fixed inset-0 flex items-center justify-center z-50 transition-opacity duration-300 bg-black/40 backdrop-blur-sm ${show ? 'opacity-100' : 'opacity-0'}`}
            onClick={onClose}
        >
            <div 
                className={`bg-card-white dark:bg-dark-card rounded-2xl shadow-xl w-full max-w-sm border border-black/5 dark:border-white/10 dark:shadow-lg dark:shadow-black/30 transform transition-all duration-300 ease-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                onClick={e => e.stopPropagation()}
            >
                <div className="p-6 text-center">
                    {icon && <div className="flex justify-center mb-4">{icon}</div>}
                    <h2 className="text-lg font-bold text-text-primary dark:text-card-white mb-2">{title}</h2>
                    <p className="text-sm text-text-secondary dark:text-text-tertiary mb-6">{message}</p>
                    <div className="flex justify-center gap-4">
                        {cancelText && (
                            <button 
                                onClick={onClose} 
                                className="py-2 px-6 bg-background-light dark:bg-dark-background text-text-secondary dark:text-text-tertiary hover:brightness-95 dark:hover:brightness-125 font-semibold rounded-lg transition"
                            >
                                {cancelText}
                            </button>
                        )}
                        <button 
                            onClick={handleConfirm} 
                            className={`py-2 px-6 text-white font-semibold rounded-lg transition ${confirmButtonClass}`}
                        >
                            {confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};