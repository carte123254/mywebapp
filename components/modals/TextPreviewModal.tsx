

import React, { useState, useEffect } from 'react';
import { XIcon } from '../../constants';

interface TextPreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (text: string) => void;
    initialText: string;
}

export const TextPreviewModal: React.FC<TextPreviewModalProps> = ({ isOpen, onClose, onSave, initialText }) => {
    const [text, setText] = useState(initialText);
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
        setText(initialText);
    }, [initialText]);
    
    const handleSaveAndClose = () => {
        onSave(text);
        onClose();
    };

    if (!render) return null;

    return (
        <div className={`fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300 ${show ? 'opacity-100' : 'opacity-0'}`} onClick={onClose}>
            <div className={`bg-white dark:bg-[#1E1F29] rounded-2xl shadow-xl w-full max-w-2xl border border-black/5 dark:border-white/10 dark:shadow-lg dark:shadow-black/30 flex flex-col max-h-[80vh] transform transition-all duration-300 ease-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center p-4 border-b border-black/10 dark:border-white/10">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">Edit Extracted Text</h2>
                    <button onClick={onClose} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                        <XIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6 flex flex-col gap-4">
                    <div className="relative w-full">
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            className="w-full h-96 p-3 bg-gray-100 dark:bg-[#14151B] border border-gray-300 dark:border-gray-600 rounded-lg text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500 transition"
                        />
                    </div>
                </div>
                <div className="flex justify-end gap-3 p-4 border-t border-black/10 dark:border-white/10">
                    <button onClick={onClose} className="py-2 px-4 bg-transparent text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white rounded-lg transition">Cancel</button>
                    <button 
                        onClick={handleSaveAndClose} 
                        className="py-2 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
                    >
                        Save to Clipboard
                    </button>
                </div>
            </div>
        </div>
    );
};