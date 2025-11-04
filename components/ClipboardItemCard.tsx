import React, { useState } from 'react';
import { ClipboardItem, ItemType } from '../types';
import { ItemTypeIcon, CopyIcon, CheckIcon, PinIcon, TrashIcon, DownloadIcon, ExternalLinkIcon, PhoneIcon, MailIcon, MapIcon, SparkleIcon, getCategoryColor } from '../constants';
import { motion } from 'framer-motion';

const stripHtml = (html: string): string => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || "";
};

interface ClipboardItemCardProps {
  item: ClipboardItem;
  onDelete: (id: string) => void;
  onCopy: (item: ClipboardItem) => void;
  onTogglePin: (id: string) => void;
  onImageClick: (url: string) => void;
  onShowMore: (content: string, type: 'text' | 'code') => void;
  activeFilter: string | null;
  isPinned: boolean;
  wasJustPinned: boolean;
  isTourPlaceholder?: boolean;
}

const timeAgo = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 5) return "just now";
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m ago";
    return Math.floor(seconds) + "s ago";
}

const ActionButton: React.FC<{ onClick: (e: React.MouseEvent) => void; title: string; children: React.ReactNode; className?: string; }> = ({ onClick, title, children, className }) => (
    <button
        onClick={onClick}
        title={title}
        className={`p-2 rounded-full text-text-secondary dark:text-text-tertiary hover:bg-background-light dark:hover:bg-dark-background transition-colors active:scale-95 flex items-center justify-center ${className}`}
    >
        {children}
    </button>
);


export const ClipboardItemCard: React.FC<ClipboardItemCardProps> = ({ item, onDelete, onCopy, onTogglePin, onImageClick, onShowMore, isPinned, wasJustPinned, isTourPlaceholder = false }) => {
    const [justCopied, setJustCopied] = useState(false);

    const handleCopyClick = (e: React.MouseEvent) => {
        if (isTourPlaceholder) return;
        e.stopPropagation();
        onCopy(item);
        setJustCopied(true);
        setTimeout(() => setJustCopied(false), 2000);
    };

    const handleCardDeleteClick = (e: React.MouseEvent) => {
        if (isTourPlaceholder) return;
        e.stopPropagation();
        onDelete(item.id);
    };

    const handleTogglePinClick = (e: React.MouseEvent) => {
        if (isTourPlaceholder) return;
        e.stopPropagation();
        onTogglePin(item.id);
    };
    
    const handleContextualAction = (e: React.MouseEvent) => {
        if (isTourPlaceholder) return;
        e.stopPropagation();
        switch (item.item_type) {
            case ItemType.LINK:
                let url = item.content;
                if (!url.startsWith('http://') && !url.startsWith('https://')) {
                    url = 'https://' + url;
                }
                window.open(url, '_blank', 'noopener,noreferrer');
                break;
            case ItemType.PHONE:
                window.location.href = 'tel:' + item.content.replace(/\s/g, '');
                break;
            case ItemType.EMAIL:
                window.location.href = 'mailto:' + item.content;
                break;
            case ItemType.ADDRESS:
                window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(item.content), '_blank', 'noopener,noreferrer');
                break;
            case ItemType.FILE:
                if (item.fileInfo?.url) {
                    window.open(item.fileInfo.url, '_blank', 'noopener,noreferrer');
                }
                break;
            default:
                break;
        }
    };
    
    const textButtonClass = "flex items-center gap-1.5 py-1 px-2 rounded-md text-xs font-semibold text-text-secondary dark:text-text-tertiary hover:bg-background-light dark:hover:bg-dark-background transition-colors active:scale-95";
    const iconClass = "w-4 h-4";

    const renderContextualAction = () => {
        switch (item.item_type) {
            case ItemType.LINK:
                return <button onClick={handleContextualAction} title="Open Link" className={textButtonClass}><ExternalLinkIcon className={iconClass} /><span>Open</span></button>;
            case ItemType.PHONE:
                return <button onClick={handleContextualAction} title="Call Number" className={textButtonClass}><PhoneIcon className={iconClass} /><span>Call</span></button>;
            case ItemType.EMAIL:
                return <button onClick={handleContextualAction} title="Send Email" className={textButtonClass}><MailIcon className={iconClass} /><span>Email</span></button>;
            case ItemType.ADDRESS:
                return <button onClick={handleContextualAction} title="View on Map" className={textButtonClass}><MapIcon className={iconClass} /><span>Map</span></button>;
            case ItemType.FILE:
                return item.fileInfo?.url ? <button onClick={handleContextualAction} title="Download File" className={textButtonClass}><DownloadIcon className={iconClass} /><span>Download</span></button> : null;
            default:
                return null;
        }
    };

    const renderContent = () => {
        const baseClass = "text-sm text-text-primary dark:text-card-white";
        const content = item.content;
        const plainTextLength = stripHtml(content).length;
        const isLongContent = plainTextLength > 300;
        const isCode = item.item_type === ItemType.CODE;
        const isText = item.item_type === ItemType.TEXT;

        const renderFullContent = () => {
            if (isCode) {
                return <pre className={`${baseClass} font-mono bg-background-light dark:bg-dark-background p-2 rounded-md whitespace-pre-wrap break-words`}><code>{content}</code></pre>;
            }
            const isHtml = /<[a-z][\s\S]*>/i.test(content);
            if (isHtml) {
                return <div className="richtext-content text-sm text-text-primary dark:text-card-white break-words" dangerouslySetInnerHTML={{ __html: content }} />;
            }
            return <p className={`${baseClass} whitespace-pre-wrap break-words`}>{content}</p>;
        };

        if ((isText || isCode) && isLongContent) {
            return (
                <div className="relative max-h-32 overflow-hidden">
                    {renderFullContent()}
                    <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-card-white dark:from-dark-card pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-full flex justify-center pb-2">
                        <button
                            onClick={(e) => { e.stopPropagation(); onShowMore(content, isCode ? 'code' : 'text'); }}
                            className="bg-background-light dark:bg-dark-background px-3 py-1 rounded-full text-xs font-semibold text-text-secondary dark:text-text-tertiary hover:bg-gray-200 dark:hover:bg-dark-card transition"
                        >
                            See More
                        </button>
                    </div>
                </div>
            );
        }
        
        // Default rendering for other types or short content
        switch (item.item_type) {
            case ItemType.IMAGE:
                return (
                    <div className="mt-2 rounded-lg overflow-hidden cursor-pointer group/image" onClick={() => onImageClick(item.content)}>
                        <img src={item.content} alt="Clipboard content" className="max-h-64 w-full object-cover transition-transform duration-300 group-hover/image:scale-105" />
                    </div>
                );
            case ItemType.LINK:
                 return <a href={!content.startsWith('http') ? `//${content}` : content} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className={`${baseClass} text-blue-500 dark:text-blue-400 underline hover:opacity-80 break-all`}>{content}</a>;
            case ItemType.PHONE:
            case ItemType.EMAIL:
            case ItemType.ADDRESS:
                return <p className={`${baseClass} font-semibold whitespace-pre-wrap break-words`}>{content}</p>;
            case ItemType.CODE:
            case ItemType.TEXT:
                return renderFullContent();
            default:
                 // For FILE type, etc.
                 const isHtml = /<[a-z][\s\S]*>/i.test(content);
                 if (isHtml) {
                     return <div className="richtext-content text-sm text-text-primary dark:text-card-white break-words" dangerouslySetInnerHTML={{ __html: content }} />;
                 }
                return <p className={`${baseClass} whitespace-pre-wrap break-words`}>{content}</p>;
        }
    }


    return (
        <motion.div
            animate={{
                scale: wasJustPinned ? 1.05 : 1,
                zIndex: isPinned ? 10 : 1,
                boxShadow: wasJustPinned
                    ? '0 0 15px hsl(var(--accent-color-glow))'
                    : '0 2px 8px rgba(0,0,0,0.08)',
            }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className={`relative bg-card-white dark:bg-dark-card rounded-xl overflow-hidden ${isTourPlaceholder ? 'pointer-events-none opacity-90 h-40' : ''}`}
        >
            <div className={`py-4 pl-4 pr-6 flex flex-col`}>
                {/* Top content wrapper */}
                <div className="flex flex-col gap-3">
                    {/* Header */}
                    <div className="flex justify-between items-center gap-2">
                        <div className="flex items-center gap-3 flex-grow min-w-0">
                            <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-background-light dark:bg-dark-background rounded-lg">
                                <ItemTypeIcon type={item.item_type} className="w-5 h-5 text-text-secondary dark:text-text-tertiary" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs text-text-secondary dark:text-text-tertiary truncate">
                                    {item.item_type === ItemType.FILE ? item.fileInfo?.name : (item.item_type === ItemType.IMAGE ? "Image" : item.source)}
                                </p>
                                <p className="text-xs text-text-tertiary">{timeAgo(item.copied_at)}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                            <motion.div whileTap={isTourPlaceholder ? undefined : { scale: 1.25, rotate: 10 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }}>
                                <ActionButton onClick={handleTogglePinClick} title={isPinned ? "Unpin Item" : "Pin Item"}>
                                    <PinIcon filled={isPinned} className={`w-5 h-5 transition-colors ${isPinned ? 'text-brand-red' : ''}`} />
                                </ActionButton>
                            </motion.div>
                            <ActionButton onClick={handleCardDeleteClick} title="Delete Item">
                                <TrashIcon className="w-5 h-5" />
                            </ActionButton>
                        </div>
                    </div>

                    {/* Summary */}
                    {item.summary && (
                        <div className="text-xs text-text-secondary dark:text-text-tertiary bg-background-light dark:bg-dark-background/50 p-2.5 rounded-lg flex items-start gap-2">
                            <SparkleIcon className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                            <span>{item.summary}</span>
                        </div>
                    )}
                    
                    {/* Content */}
                    <div>{renderContent()}</div>
                </div>
                
                {/* Footer Actions */}
                <div className="flex justify-start items-center gap-2 -ml-1 mt-3">
                    <button onClick={handleCopyClick} title="Copy Content" className={textButtonClass}>
                        {justCopied ? <CheckIcon className={iconClass} /> : <CopyIcon className={iconClass} />}
                        <span>{justCopied ? 'Copied!' : 'Copy'}</span>
                    </button>
                    {renderContextualAction()}
                </div>
            </div>

            {/* Color Strip */}
            <div className={`absolute top-0 right-0 bottom-0 w-1.5 ${item.categoryColor ? item.categoryColor : getCategoryColor(item.item_type as ItemType)}`}></div>
        </motion.div>
    );
};