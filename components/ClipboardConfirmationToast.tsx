import React, { useEffect, useState, useCallback } from 'react';
import { ClipboardIcon, CheckIcon, XIcon } from '../constants';

interface ClipboardConfirmationToastProps {
    items: { html: string | null; text: string }[];
    onConfirm: () => void;
    onIgnore: () => void;
}

const stripHtml = (html: string): string => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || "";
};

export const ClipboardConfirmationToast: React.FC<ClipboardConfirmationToastProps> = ({ items, onConfirm, onIgnore }) => {
    const [dismissingContent, setDismissingContent] = useState<string | null>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [showContainer, setShowContainer] = useState(false);

    // Manages mounting/unmounting and fade-in/out of the entire toast container.
    useEffect(() => {
        if (items.length > 0) {
            setIsVisible(true);
            const timer = setTimeout(() => setShowContainer(true), 10); // Animate in
            return () => clearTimeout(timer);
        } else {
            setShowContainer(false); // Animate out
            const timer = setTimeout(() => setIsVisible(false), 300); // Unmount after animation
            return () => clearTimeout(timer);
        }
    }, [items.length > 0]);

    // Resets the dismissing state once the item has been removed from the props,
    // ensuring the next card doesn't briefly appear in a "dismissing" state.
    useEffect(() => {
        if (dismissingContent && (!items[0] || stripHtml(items[0].html || items[0].text) !== dismissingContent)) {
            setDismissingContent(null);
        }
    }, [items, dismissingContent]);

    const handleAction = useCallback((action: 'confirm' | 'ignore') => {
        if (dismissingContent || items.length === 0) return;
        
        const topItemContent = stripHtml(items[0].html || items[0].text);
        setDismissingContent(topItemContent);
        
        // After the card's dismissal animation, trigger the parent action.
        setTimeout(() => {
            if (action === 'confirm') {
                onConfirm();
            } else {
                onIgnore();
            }
        }, 300); 
    }, [dismissingContent, items, onConfirm, onIgnore]);
    
    const getCardStyle = (item: { html: string | null; text: string }, index: number): React.CSSProperties => {
        const itemContent = stripHtml(item.html || item.text);
        const isDismissingThisCard = dismissingContent === itemContent;
    
        return {
            transform: isDismissingThisCard
                ? 'scale(0.95)'
                : `scale(${1 - (index * 0.05)}) translateY(${index * 12}px)`,
            zIndex: 100 - index,
            opacity: isDismissingThisCard ? 0 : (index > 1 ? 0 : 1),
        };
    };

    if (!isVisible) {
        return null;
    }

    const topItem = items[0];
    const contentPreview = topItem ? stripHtml(topItem.html || topItem.text) : '';
    
    return (
        <div 
            aria-live="polite"
            className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[60] w-full max-w-sm px-4 transition-all duration-300 ease-out ${showContainer ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
        >
            <div className="relative h-56"> 
                {items.slice(0, 3).map((item, index) => {
                    const isTopCard = index === 0;
                    const key = stripHtml(item.html || item.text) + index;

                    return (
                        <div
                            key={key}
                            className="absolute inset-0 bg-black/30 dark:bg-black/40 text-white backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ease-in-out"
                            style={getCardStyle(item, index)}
                        >
                            {isTopCard && topItem && (
                                <>
                                    <div className="p-4 flex flex-col h-full">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-white/20 rounded-lg text-white">
                                               <ClipboardIcon className="w-5 h-5" />
                                            </div>
                                            <div>
                                               <p className="font-semibold text-white">Content Detected ({items.length})</p>
                                               <p className="text-xs text-white/70">Add to your clipboard history?</p>
                                            </div>
                                        </div>

                                        <div className="flex-grow text-sm text-gray-200 bg-black/20 p-3 rounded-lg max-h-20 overflow-hidden">
                                            <p className="whitespace-pre-wrap" style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 3, overflow: 'hidden' }}>{contentPreview}</p>
                                        </div>

                                        <div className="flex items-center gap-3 mt-4">
                                            <button onClick={() => handleAction('ignore')} className="flex-1 flex items-center justify-center gap-2 text-sm font-semibold py-2.5 px-3 bg-black/30 text-white rounded-lg hover:bg-black/40 transition">
                                                <XIcon className="w-4 h-4"/> Ignore
                                            </button>
                                            <button onClick={() => handleAction('confirm')} className="flex-1 flex items-center justify-center gap-2 text-sm font-bold py-2.5 px-3 bg-white text-black rounded-lg hover:bg-gray-200 transition">
                                                <CheckIcon className="w-4 h-4"/> Add
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};