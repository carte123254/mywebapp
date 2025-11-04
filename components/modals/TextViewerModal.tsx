import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { XIcon } from '../../constants';

interface TextViewerModalProps {
    isOpen: boolean;
    onClose: () => void;
    content: string;
}

export const TextViewerModal: React.FC<TextViewerModalProps> = ({ isOpen, onClose, content }) => {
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

    const isHtml = /<[a-z][\s\S]*>/i.test(content);

    if (!render) return null;

    return createPortal(
        <div 
            className={`fixed inset-0 flex items-center justify-center z-50 transition-opacity duration-300 bg-black/40 backdrop-blur-sm ${show ? 'opacity-100' : 'opacity-0'}`}
            onClick={onClose}
        >
            <div 
                className={`bg-card-white dark:bg-dark-card rounded-2xl shadow-xl w-full max-w-3xl transform transition-all duration-300 ease-out flex flex-col h-[80vh] ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-white/10 flex-shrink-0">
                    <h2 className="text-lg font-bold text-text-primary dark:text-white">Full Content</h2>
                    <button onClick={onClose} className="text-text-tertiary hover:text-text-primary dark:hover:text-white">
                        <XIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6 flex-grow min-h-0 overflow-y-auto">
                    <div className="h-full w-full bg-background-light dark:bg-dark-background p-4 rounded-lg text-sm overflow-auto overscroll-contain">
                        {isHtml ? (
                             <div
                                className="richtext-content text-text-secondary dark:text-text-tertiary break-words"
                                dangerouslySetInnerHTML={{ __html: content }}
                            />
                        ) : (
                            <div className="whitespace-pre-wrap break-words text-text-secondary dark:text-text-tertiary">
                                {content}
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex justify-end p-4 border-t border-gray-200 dark:border-white/10 flex-shrink-0">
                    <button onClick={onClose} className="py-2 px-6 bg-brand-red hover:opacity-90 text-white font-semibold rounded-lg transition">
                        Close
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};