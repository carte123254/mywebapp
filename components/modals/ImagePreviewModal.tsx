import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { XIcon } from '../../constants';

interface ImagePreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    imageUrl: string | null;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({ isOpen, onClose, imageUrl }) => {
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

    if (!render || !imageUrl) return null;

    return createPortal(
        <div 
            className={`fixed inset-0 z-50 transition-opacity duration-300 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 ${show ? 'opacity-100' : 'opacity-0'}`}
            onClick={onClose}
        >
            <div 
                className={`relative max-w-4xl max-h-[90vh] transform transition-[transform,opacity] duration-300 ease-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                onClick={e => e.stopPropagation()}
            >
                <img src={imageUrl} alt="Full-size preview" className="block max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl" />
                <button 
                    onClick={onClose} 
                    className="absolute -top-4 -right-4 bg-white dark:bg-gray-800 p-2 rounded-full text-gray-700 dark:text-gray-200 shadow-lg hover:scale-110 transition-transform"
                    aria-label="Close image preview"
                >
                    <XIcon className="w-6 h-6" />
                </button>
            </div>
        </div>,
        document.body
    );
};