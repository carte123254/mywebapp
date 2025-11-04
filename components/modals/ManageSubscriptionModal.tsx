import React, { useState, useEffect } from 'react';
import { XIcon, Spinner } from '../../constants';

// IMPORTANT: This URL needs to be updated with the deployed Google Apps Script URL.
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyKpcFHzoQvZxgYjEznxnJvdVGeHbbGyEvpXHh-5EUSXgCR_n6LE5OxzNKVGiKgPJPT3g/exec';

interface ManageSubscriptionModalProps {
    isOpen: boolean;
    onClose: () => void;
    userEmail: string | null;
}

export const ManageSubscriptionModal: React.FC<ManageSubscriptionModalProps> = ({ isOpen, onClose, userEmail }) => {
    const [status, setStatus] = useState<'loading' | 'error' | 'success'>('loading');
    const [errorMessage, setErrorMessage] = useState('');
    
    const [render, setRender] = useState(isOpen);
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setRender(true);
            const timer = setTimeout(() => setShow(true), 10);
            return () => clearTimeout(timer);
        } else {
            setShow(false);
            const timer = setTimeout(() => {
                setRender(false);
                setStatus('loading'); // Reset status on close
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    useEffect(() => {
        if (isOpen && userEmail) {
            const fetchPortalUrl = async () => {
                setStatus('loading');
                if (APPS_SCRIPT_URL.includes('macros/s/')) { // Basic check if it's a real URL
                    try {
                        const response = await fetch(`${APPS_SCRIPT_URL}?action=portal&email=${encodeURIComponent(userEmail)}`);
                        if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
                        
                        const result = await response.json();
                        if (result.error) throw new Error(result.error);

                        if (result.url) {
                            setStatus('success');
                            window.open(result.url, '_blank', 'noopener,noreferrer');
                            onClose();
                        } else {
                            throw new Error('Portal URL not found in response.');
                        }
                    } catch (error: any) {
                        setErrorMessage(error.message || 'Could not load subscription details. Please try again later.');
                        setStatus('error');
                    }
                } else {
                    setErrorMessage('The subscription management service is not configured.');
                    setStatus('error');
                }
            };
            fetchPortalUrl();
        }
    }, [isOpen, userEmail, onClose]);

    if (!render) return null;

    const renderContent = () => {
        switch (status) {
            case 'loading':
                return (
                    <>
                        <Spinner className="w-10 h-10 text-brand-red" />
                        <p className="mt-4 text-text-secondary dark:text-text-tertiary">Connecting to Stripe...</p>
                    </>
                );
            case 'error':
                 return (
                    <>
                        <h3 className="text-lg font-bold text-text-primary dark:text-white">Error</h3>
                        <p className="mt-2 text-sm text-text-secondary dark:text-text-tertiary">{errorMessage}</p>
                        <button onClick={onClose} className="mt-6 py-2 px-6 bg-brand-red hover:opacity-90 text-white font-semibold rounded-lg transition">
                            Close
                        </button>
                    </>
                );
            case 'success':
                 return (
                    <>
                        <Spinner className="w-10 h-10 text-brand-red" />
                        <p className="mt-4 text-text-secondary dark:text-text-tertiary">Opening billing portal...</p>
                    </>
                );
        }
    };
    
    return (
        <div 
            className={`fixed inset-0 flex items-center justify-center z-50 transition-opacity duration-300 bg-black/40 backdrop-blur-sm ${show ? 'opacity-100' : 'opacity-0'}`}
        >
            <div 
                className={`bg-card-white dark:bg-dark-card rounded-2xl shadow-xl w-full max-w-sm transform transition-all duration-300 ease-out p-8 flex flex-col items-center justify-center text-center ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
            >
                {status === 'error' && (
                    <button onClick={onClose} className="absolute top-4 right-4 text-text-tertiary hover:text-text-primary dark:hover:text-white">
                        <XIcon className="w-6 h-6" />
                    </button>
                )}
                {renderContent()}
            </div>
        </div>
    );
};