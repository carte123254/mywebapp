import React, { useState, useEffect } from 'react';
import { ClipboardItem, ItemType } from '../../types';
import { XIcon, Spinner, ItemTypeIcon } from '../../constants';

interface AISearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onGoToItem: (item: ClipboardItem) => void;
    onSearch: (query: string) => Promise<ClipboardItem[]>;
}

const Modal: React.FC<{ isOpen: boolean; onClose: () => void; children: React.ReactNode; title: string; }> = ({ isOpen, onClose, children, title }) => {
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
                className={`bg-card-white dark:bg-dark-card rounded-2xl shadow-xl w-full max-w-lg transform transition-all duration-300 ease-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-white/10">
                    <h2 className="text-lg font-bold text-text-primary dark:text-white">{title}</h2>
                    <button onClick={onClose} className="text-text-tertiary hover:text-text-primary dark:hover:text-white">
                        <XIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
};

const SearchResultCard: React.FC<{ item: ClipboardItem, onGoToItem: (item: ClipboardItem) => void }> = ({ item, onGoToItem }) => (
    <div className="flex items-center justify-between p-3 bg-background-light dark:bg-dark-background rounded-lg animate-[fadeIn_0.3s_ease-out]">
        <div className="flex items-center gap-3 overflow-hidden">
            <ItemTypeIcon type={item.item_type} className="w-5 h-5 text-brand-red flex-shrink-0" />
            <p className="font-mono text-sm text-text-secondary dark:text-text-tertiary truncate">
                {item.item_type === ItemType.IMAGE ? '[Image]' : item.content}
            </p>
        </div>
        <button 
            onClick={() => onGoToItem(item)}
            className="py-1.5 px-4 bg-brand-red hover:opacity-90 text-white font-semibold rounded-full text-sm transition flex-shrink-0 ml-4"
        >
            View
        </button>
    </div>
);

export const AISearchModal: React.FC<AISearchModalProps> = ({ isOpen, onClose, onGoToItem, onSearch }) => {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [results, setResults] = useState<ClipboardItem[] | null>(null);

    useEffect(() => {
        if (!isOpen) {
            // Reset state on close to ensure it's fresh next time
            const timer = setTimeout(() => {
                setQuery('');
                setIsLoading(false);
                setError('');
                setResults(null);
            }, 300); // After animation
            return () => clearTimeout(timer);
        }
    }, [isOpen]);
    
    const handleSearch = async () => {
        if (!query.trim() || isLoading) return;
        
        setIsLoading(true);
        setError('');
        setResults(null);
        try {
            const foundItems = await onSearch(query);
            setResults(foundItems);
        } catch (err) {
            console.error("AI Search failed in modal", err);
            setError(err instanceof Error ? err.message : "Search failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex flex-col items-center justify-center h-48">
                    <Spinner className="w-10 h-10 text-brand-red" />
                    <p className="mt-4 text-text-secondary dark:text-text-tertiary">Searching with AI...</p>
                </div>
            );
        }

        if (results !== null) {
            return (
                <div>
                    <h3 className="text-md font-semibold mb-4 text-text-primary dark:text-white">
                        {results.length > 0 ? `Found ${results.length} relevant item(s):` : 'No relevant items found.'}
                    </h3>
                    <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-2">
                        {results.map(item => (
                            <SearchResultCard key={item.id} item={item} onGoToItem={onGoToItem} />
                        ))}
                    </div>
                     <div className="flex justify-between items-center mt-6">
                        <button onClick={() => setResults(null)} className="text-sm font-semibold text-brand-red hover:underline">New Search</button>
                        <button onClick={onClose} className="py-2 px-5 bg-transparent text-text-secondary dark:text-text-tertiary hover:text-text-primary dark:hover:text-white rounded-full transition text-sm font-bold">Close</button>
                    </div>
                </div>
            );
        }

        return (
            <div className="flex flex-col gap-4">
                <p className="text-sm text-text-secondary dark:text-text-tertiary">
                    Use natural language to find anything. Try "the recipe I copied last week" or "that blue link about javascript".
                </p>
                <textarea
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="What are you looking for?"
                    className="w-full h-24 p-3 bg-background-light dark:bg-dark-background border border-brand-red/40 rounded-lg text-text-primary dark:text-white focus:ring-2 focus:ring-brand-red outline-none transition"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSearch();
                        }
                    }}
                />
                {error && <p className="text-red-500 text-sm">{error}</p>}
                
                <div className="flex justify-between items-center mt-4">
                    <div />
                    <div className="flex justify-end gap-3">
                        <button onClick={onClose} className="py-2 px-5 bg-transparent text-text-secondary dark:text-text-tertiary hover:text-text-primary dark:hover:text-white rounded-full transition text-sm font-bold">Cancel</button>
                        <button 
                            onClick={handleSearch} 
                            disabled={!query.trim()} 
                            className="py-2 px-5 bg-brand-red hover:opacity-90 text-white font-bold rounded-full transition flex items-center justify-center w-36 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                        >
                            AI Search
                        </button>
                    </div>
                </div>
            </div>
        );
    }
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="AI Powered Search">
            {renderContent()}
        </Modal>
    );
};