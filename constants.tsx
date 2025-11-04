import React from 'react';
import { ItemType } from './types';

export const CATEGORIES = [
  { name: 'All Items', type: null },
  { name: 'Emails', type: ItemType.EMAIL },
  { name: 'Numbers', type: ItemType.PHONE },
  { name: 'Links', type: ItemType.LINK },
  { name: 'Addresses', type: ItemType.ADDRESS },
  { name: 'Text Blocks', type: ItemType.TEXT },
  { name: 'Images', type: ItemType.IMAGE },
  { name: 'Files', type: ItemType.FILE },
  { name: 'Code', type: ItemType.CODE },
];

export const CUSTOM_CATEGORY_COLORS = [
  'bg-slate-500', 'bg-red-500', 'bg-orange-500', 'bg-amber-500',
  'bg-yellow-500', 'bg-lime-500', 'bg-green-500', 'bg-emerald-500',
  'bg-teal-500', 'bg-cyan-500', 'bg-sky-500', 'bg-blue-500',
  'bg-indigo-500', 'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500',
  'bg-pink-500', 'bg-rose-500',
];

export const getCategoryColor = (type: ItemType): string => {
    switch (type) {
        case ItemType.LINK:
            return 'bg-blue-500';
        case ItemType.EMAIL:
            return 'bg-teal-500';
        case ItemType.PHONE:
            return 'bg-green-500';
        case ItemType.CODE:
            return 'bg-indigo-600';
        case ItemType.IMAGE:
            return 'bg-purple-500';
        case ItemType.FILE:
            return 'bg-amber-500';
        case ItemType.ADDRESS:
            return 'bg-cyan-500';
        case ItemType.TEXT:
        default:
            return 'bg-slate-400';
    }
};


export const IconWrapper: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => (
    <div className={`flex items-center justify-center ${className}`}>
        {children}
    </div>
);

export const Spinner = ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={`animate-spin ${className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

export const BrandLogo = ({ className = "" }: { className?: string }) => (
    <h1 className={`font-brand text-xl font-normal text-brand-red ${className}`}>
        Clipboard<span className="font-bold">AI</span>
    </h1>
);

export const PaperclipIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
    </svg>
);

export const PlusIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
);

export const DotsVerticalIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
    </svg>
);


export const SearchIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

export const XIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

export const SettingsIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
);

export const ArrowLeftIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
    </svg>
);

export const ArrowRightIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
    </svg>
);

export const CheckIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

export const CopyIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

// FIX: Added missing ClipboardIcon component.
export const ClipboardIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
);

export const TrashIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

export const PinIcon = ({ className = "w-5 h-5", filled = false }: { className?: string; filled?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className={className}>
        <g transform="rotate(45 12 12)">
            <path
                d="M16 9V4h1V2H7v2h1v5l-2 2v2h5.2v7h1.6v-7H18v-2l-2-2z"
                fill={filled ? "currentColor" : "none"}
                stroke={filled ? "none" : "currentColor"}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </g>
    </svg>
);

export const SparkleIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.562L16.25 21.75l-.648-1.188a2.25 2.25 0 01-1.423-1.423L13.25 18l1.188-.648a2.25 2.25 0 011.423-1.423L16.25 15l.648 1.188a2.25 2.25 0 011.423 1.423L19.25 18l-1.188.648a2.25 2.25 0 01-1.423 1.423z" />
    </svg>
);

export const AiSearchIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" fill="currentColor" className={className}>
        <rect width="48" height="48" fill="none"></rect>
        <path d="M45.6,18.7,41,14.9V7.5a1,1,0,0,0-.6-.9L30.5,2.1h-.4l-.6.2L24,5.9,18.5,2.2,17.9,2h-.4L7.6,6.6a1,1,0,0,0-.6.9v7.4L2.4,18.7a.8.8,0,0,0-.4.8v9H2a.8.8,0,0,0,.4.8L7,33.1v7.4a1,1,0,0,0,.6.9l9.9,4.5h.4l.6-.2L24,42.1l5.5,3.7.6.2h.4l9.9-4.5a1,1,0,0,0,.6-.9V33.1l4.6-3.8a.8.8,0,0,0,.4-.7V19.4h0A.8.8,0,0,0,45.6,18.7Zm-5.1,6.8H42v1.6l-3.5,2.8-.4.3-.4-.2a1.4,1.4,0,0,0-2,.7,1.5,1.5,0,0,0,.6,2l.7.3h0v5.4l-6.6,3.1-4.2-2.8-.7-.5V25.5H27a1.5,1.5,0,0,0,0-3H25.5V9.7l.7-.5,4.2-2.8L37,9.5v5.4h0l-.7.3a1.5,1.5,0,0,0-.6,2,1.4,1.4,0,0,0,1.3.9l.7-.2.4-.2.4.3L42,20.9v1.6H40.5a1.5,1.5,0,0,0,0,3ZM21,25.5h1.5V38.3l-.7.5-4.2,2.8L11,38.5V33.1h0l.7-.3a1.5,1.5,0,0,0,.6-2,1.4,1.4,0,0,0-2-.7l-.4.2-.4-.3L6,27.1V25.5H7.5a1.5,1.5,0,0,0,0-3H6V20.9l3.5-2.8.4-.3.4.2.7.2a1.4,1.4,0,0,0,1.3-.9,1.5,1.5,0,0,0-.6-2L11,15h0V9.5l6.6-3.1,4.2,2.8.7.5V22.5H21a1.5,1.5,0,0,0,0,3Z"></path>
        <path d="M13.9,9.9a1.8,1.8,0,0,0,0,2.2l2.6,2.5v2.8l-4,4v5.2l4,4v2.8l-2.6,2.5a1.8,1.8,0,0,0,0,2.2,1.5,1.5,0,0,0,1.1.4,1.5,1.5,0,0,0,1.1-.4l3.4-3.5V29.4l-4-4V22.6l4-4V13.4L16.1,9.9A1.8,1.8,0,0,0,13.9,9.9Z"></path>
        <path d="M31.5,14.6l2.6-2.5a1.8,1.8,0,0,0,0-2.2,1.8,1.8,0,0,0-2.2,0l-3.4,3.5v5.2l4,4v2.8l-4,4v5.2l3.4,3.5a1.7,1.7,0,0,0,2.2,0,1.8,1.8,0,0,0,0-2.2l-2.6-2.5V30.6l4-4V21.4l-4-4Z"></path>
    </svg>
);

export const CheckCircleIcon = ({ className = "w-16 h-16" }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

export const XCircleIcon = ({ className = "w-16 h-16" }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

export const PencilIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
    </svg>
);

export const LockIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
);

// --- Action Icons ---
export const PhoneIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
);
export const MailIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
);
export const ExternalLinkIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
);
export const MapIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg viewBox="0 0 1024 1024" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
        <path d="M512 1012.8c-253.6 0-511.2-54.4-511.2-158.4 0-92.8 198.4-131.2 283.2-143.2h3.2c12 0 22.4 8.8 24 20.8 0.8 6.4-0.8 12.8-4.8 17.6-4 4.8-9.6 8.8-16 9.6-176.8 25.6-242.4 72-242.4 96 0 44.8 180.8 110.4 463.2 110.4s463.2-65.6 463.2-110.4c0-24-66.4-70.4-244.8-96-6.4-0.8-12-4-16-9.6-4-4.8-5.6-11.2-4.8-17.6 1.6-12 12-20.8 24-20.8h3.2c85.6 12 285.6 50.4 285.6 143.2 0.8 103.2-256 158.4-509.6 158.4z m-16.8-169.6c-12-11.2-288.8-272.8-288.8-529.6 0-168 136.8-304.8 304.8-304.8S816 145.6 816 313.6c0 249.6-276.8 517.6-288.8 528.8l-16 16-16-15.2zM512 56.8c-141.6 0-256.8 115.2-256.8 256.8 0 200.8 196 416 256.8 477.6 61.6-63.2 257.6-282.4 257.6-477.6C768.8 172.8 653.6 56.8 512 56.8z m0 392.8c-80 0-144.8-64.8-144.8-144.8S432 160 512 160c80 0 144.8 64.8 144.8 144.8 0 80-64.8 144.8-144.8 144.8zM512 208c-53.6 0-96.8 43.2-96.8 96.8S458.4 401.6 512 401.6c53.6 0 96.8-43.2 96.8-96.8S564.8 208 512 208z"></path>
    </svg>
);
export const DownloadIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

export const ShareIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12s-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
    </svg>
);

// --- Theme Icons ---
export const SunIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
    </svg>
);
export const MoonIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
    </svg>
);

export const ToggleSwitch = ({ checked, onChange, disabled = false }: { checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean; }) => (
    <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red ${disabled ? 'cursor-not-allowed opacity-50' : ''} ${checked ? 'bg-brand-red' : 'bg-gray-200 dark:bg-gray-600'}`}
    >
        <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-200 ease-in-out ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
);

export const TagIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg viewBox="-6.72 -6.72 61.44 61.44" xmlns="http://www.w3.org/2000/svg" fill="currentColor" className={className}>
        <path d="M45,43H3a2,2,0,0,1,0-4H45A2,2,0,0,1,45,43Z"></path>
        <rect x="8" y="35" width="14" height="12" rx="2" ry="2"></rect>
        <path d="M45,26H3a2,2,0,0,1,0-4H45A2,2,0,0,1,45,26Z"></path>
        <path d="M45,9H3A2,2,0,0,1,3,5H45A2,2,0,0,1,45,9Z"></path>
        <rect x="8" y="1" width="14" height="12" rx="2" ry="2"></rect>
        <rect x="26" y="18" width="14" height="12" rx="2" ry="2"></rect>
    </svg>
);

export const ItemTypeIcon = ({ type, className = "w-5 h-5" }: { type: string, className?: string }) => {
    switch (type) {
        case ItemType.PHONE:
            return <PhoneIcon className={className} />;
        case ItemType.LINK:
            return <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>;
        case ItemType.EMAIL:
            return <MailIcon className={className} />;
        case ItemType.CODE:
            return <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>;
        case ItemType.IMAGE:
            return (
                <svg className={className} viewBox="0 0 24.00 24.00" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14.2639 15.9375L12.5958 14.2834C11.7909 13.4851 11.3884 13.086 10.9266 12.9401C10.5204 12.8118 10.0838 12.8165 9.68048 12.9536C9.22188 13.1095 8.82814 13.5172 8.04068 14.3326L4.04409 18.2801M14.2639 15.9375L14.6053 15.599C15.4112 14.7998 15.8141 14.4002 16.2765 14.2543C16.6831 14.126 17.12 14.1311 17.5236 14.2687C17.9824 14.4251 18.3761 14.8339 19.1634 15.6514L20 16.4934M14.2639 15.9375L18.275 19.9565M18.275 19.9565C17.9176 20 17.4543 20 16.8 20H7.2C6.07989 20 5.51984 20 5.09202 19.782C4.71569 19.5903 4.40973 19.2843 4.21799 18.908C4.12796 18.7313 4.07512 18.5321 4.04409 18.2801M18.275 19.9565C18.5293 19.9256 18.7301 19.8727 18.908 19.782C19.2843 19.5903 19.5903 19.2843 19.782 18.908C20 18.4802 20 17.9201 20 16.8V16.4934M4.04409 18.2801C4 17.9221 4 17.4575 4 16.8V7.2C4 6.0799 4 5.51984 4.21799 5.09202C4.40973 4.71569 4.71569 4.40973 5.09202 4.21799C5.51984 4 6.07989 4 7.2 4H16.8C17.9201 4 18.4802 4 18.908 4.21799C19.2843 4.40973 19.5903 4.71569 19.782 5.09202C20 5.51984 20 6.0799 20 7.2V16.4934M17 8.99989C17 10.1045 16.1046 10.9999 15 10.9999C13.8954 10.9999 13 10.1045 13 8.99989C13 7.89532 13.8954 6.99989 15 6.99989C16.1046 6.99989 17 7.89532 17 8.99989Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
            );
        case ItemType.FILE:
            return <PaperclipIcon className={className} />;
        case ItemType.ADDRESS:
            return <MapIcon className={className} />;
        case ItemType.TEXT:
            return <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" /></svg>;
        default:
            return <TagIcon className={className} />;
    }
};

export const CameraIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 7V5a2 2 0 0 1 2 -2h2"></path>
        <path d="M17 3h2a2 2 0 0 1 2 2v2"></path>
        <path d="M21 17v2a2 2 0 0 1 -2 2h-2"></path>
        <path d="M7 21H5a2 2 0 0 1 -2 -2v-2"></path>
        <path d="M7 8h8"></path>
        <path d="M7 12h10"></path>
        <path d="M7 16h6"></path>
    </svg>
);

export const DevicesIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
);

export const CreditCardIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H4a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
);

export const SignOutIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
);

// --- Onboarding Icons ---
export const DevicesSyncIcon = ({ className = "w-20 h-20" }: { className?: string }) => (
    <svg className={className} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M49.43,26.54,44.29,32.7a2.26,2.26,0,0,1-3.66-1.12L35.1,12.45a2.26,2.26,0,0,1,1.83-2.93l16.1-3.41a2.26,2.26,0,0,1,2.93,1.83l3.41,16.1A2.26,2.26,0,0,1,49.43,26.54Z" fill="#fff" opacity="0.1"/>
        <path d="M21,39.58,7.4,45.3a2.26,2.26,0,0,1-3-2.1L1.13,26.15A2.26,2.26,0,0,1,4,23.33l13-4.59a2.26,2.26,0,0,1,2.82,1.38L25.3,34.84A2.26,2.26,0,0,1,21,39.58Z" fill="#fff" opacity="0.1"/>
        <path d="M40.23,59.5,23.1,55.1a2.26,2.26,0,0,1-1.83-2.93l8.89-18.78a2.26,2.26,0,0,1,3.66,1.12l5.14,19.13A2.26,2.26,0,0,1,40.23,59.5Z" fill="#fff" opacity="0.1"/>
        <path d="M22.75 34.69L34.12 21.31" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4 6"/>
        <path d="M35.61 41.34L43.72 34.1" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4 6"/>
    </svg>
);

export const SmartOrganizationIcon = ({ className = "w-20 h-20" }: { className?: string }) => (
     <svg className={className} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="8" y="10" width="48" height="12" rx="6" fill="#fff" fill-opacity="0.2"/>
        <circle cx="18" cy="16" r="4" fill="#FF5C4D"/>
        <rect x="26" y="14" width="20" height="4" rx="2" fill="#fff" fill-opacity="0.5"/>
        <rect x="8" y="26" width="48" height="12" rx="6" fill="#fff" fill-opacity="0.2"/>
        <circle cx="18" cy="32" r="4" fill="#3B82F6"/>
        <rect x="26" y="30" width="26" height="4" rx="2" fill="#fff" fill-opacity="0.5"/>
        <rect x="8" y="42" width="48" height="12" rx="6" fill="#fff" fill-opacity="0.2"/>
        <circle cx="18" cy="48" r="4" fill="#10B981"/>
        <rect x="26" y="46" width="18" height="4" rx="2" fill="#fff" fill-opacity="0.5"/>
    </svg>
);

export const CameraScanIcon = ({ className = "w-20 h-20" }: { className?: string }) => (
    <svg className={className} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 21.33V16a4 4 0 0 1 4-4h5.33" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M42.67 12H48a4 4 0 0 1 4 4v5.33" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M52 42.67V48a4 4 0 0 1-4 4h-5.33" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M21.33 52H16a4 4 0 0 1-4-4v-5.33" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M21.33 26.67h16" stroke="#FF5C4D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M21.33 37.33h21.34" stroke="#FF5C4D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
);


// --- Device Icons ---
export const AppleIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.71 19.5C17.88 20.74 17 21.95 15.66 21.97C14.32 22 13.89 21.18 12.37 21.18C10.84 21.18 10.37 21.95 9.09997 22C7.78997 22.05 6.79997 20.68 5.95997 19.47C4.24997 17 2.93997 12.45 4.69997 9.39C5.56997 7.87 7.12997 6.91 8.81997 6.88C10.1 6.86 11.32 7.75 12.11 7.75C12.89 7.75 14.37 6.68 15.92 6.84C16.57 6.87 18.39 7.1 19.56 8.82C19.47 8.88 17.39 10.1 17.41 12.63C17.44 15.65 20.06 16.66 20.09 16.67C20.06 16.74 19.67 18.11 18.71 19.5ZM13 3.5C13.73 2.67 14.94 2.04 15.94 2C16.07 3.17 15.6 4.35 14.9 5.19C14.21 6.04 13.07 6.7 11.95 6.61C11.8 5.46 12.36 4.26 13 3.5Z"/>
    </svg>
);
export const WindowsIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 3h8.25v8.25H3V3zm0 9.75h8.25V21H3v-8.25zM12.75 3H21v8.25h-8.25V3zm0 9.75H21V21h-8.25v-8.25z"/>
    </svg>
);
export const LinuxIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M6,13.5a1.5,1.5,0,1,1-1.5-1.5A1.5,1.5,0,0,1,6,13.5Zm12,0a1.5,1.5,0,1,1-1.5-1.5A1.5,1.5,0,0,1,18,13.5Zm-6,0a1,1,0,0,1,1-1h1.17a2,2,0,0,1,1.6,3.16l-1.1,1.84a.5.5,0,0,1-.86-.49V15a1,1,0,0,0-1-1H13a1,1,0,0,1,0-2Zm-2,0a1,1,0,0,0,0,2h.17a1,1,0,0,0,1-1v-.17a.5.5,0,0,1,.86-.49l1.1,1.84a2,2,0,0,1-1.6,3.16H9a1,1,0,0,1,0-2h1V13a1,1,0,0,0-1-1H8a1,1,0,0,1,0-2ZM20,13.5v.2a4.3,4.3,0,0,0-8,0v-.2a1.5,1.5,0,1,0-3,0A10.6,10.6,0,0,0,12,22a10.6,10.6,0,0,0,3-5.3v.2a1.5,1.5,0,1,0,3,0v-.2A4.3,4.3,0,0,0,20,13.5Z"/>
    </svg>
);
export const AndroidIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.7,14.3a1,1,0,0,0,1-1V6.1a1,1,0,0,0-1-1H16V3a1,1,0,0,0-1-1H9A1,1,0,0,0,8,3V5.1H5.3a1,1,0,0,0-1,1V13.3a1,1,0,0,0,1,1,3.4,3.4,0,0,0,1.5.3H7V18l-2.4,2.4A1.1,1.1,0,0,0,5,22h.4a.9.9,0,0,0,.7-.3L9,18.9h6l2.9,2.8a.9.9,0,0,0,.7.3h.4a1.1,1.1,0,0,0,.4-1.9L17,18V14.6h.2A3.4,3.4,0,0,0,18.7,14.3ZM6.3,12.3V7.1h11.4v5.2H6.3Zm2.2-8.8a.5.5,0,1,1-.5.5A.5.5,0,0,1,8.5,3.5Zm7,0a.5.5,0,1,1-.5.5A.5.5,0,0,1,15.5,3.5Z"/>
    </svg>
);
export const ChromeIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12,2C6.477,2,2,6.477,2,12s4.477,10,10,10s10-4.477,10-10S17.523,2,12,2z M12,18c-3.309,0-6-2.691-6-6s2.691-6,6-6s6,2.691,6,6S15.309,18,12,18z"/>
        <path d="M12,8c-2.206,0-4,1.794-4,4h8C16,9.794,14.206,8,12,8z"/>
    </svg>
);
export const SafariIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12,2A10,10,0,1,0,22,12,10,10,0,0,0,12,2Zm0,18a8,8,0,1,1,8-8A8,8,0,0,1,12,20Z"/>
        <path d="M12,5.2a1.2,1.2,0,0,0-1.2,1.2L12,17.6l1.2-11.2A1.2,1.2,0,0,0,12,5.2Z"/>
        <path d="M17.6,12,6.4,10.8a1.2,1.2,0,0,0-1.2,1.2h0a1.2,1.2,0,0,0,1.2,1.2L16.4,14.4a1.2,1.2,0,0,0,1.2-1.2h0A1.2,1.2,0,0,0,17.6,12Z"/>
    </svg>
);
export const FirefoxIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12,2A10,10,0,1,0,22,12,10,10,0,0,0,12,2ZM8.3,18.9a1.1,1.1,0,0,1-1.3-.4,1,1,0,0,1,.1-1.3,7.7,7.7,0,0,1,3-2.1,1,1,0,0,1,1,.1,1.1,1.1,0,0,1,.4,1.3,1.3,1.3,0,0,1-.2.4A7.4,7.4,0,0,0,8.3,18.9ZM9.4,5.4A1.6,1.6,0,0,1,11,4.5a1,1,0,0,1,1,1,1.3,1.3,0,0,1-.2.8,1.2,1.2,0,0,0-.6.9,1.1,1.1,0,0,1-1.1,1.1,1.1,1.1,0,0,1-1.1-1.1,1.4,1.4,0,0,1,.4-1A1.5,1.5,0,0,1,9.4,5.4Zm10.1,6.5a6.4,6.4,0,0,1-1.9,4.5,1,1,0,0,1-1.4.1,1,1,0,0,1,0-1.4A4.3,4.3,0,0,0,17.8,12a1,1,0,0,1,1.7-.7A1.1,1.1,0,0,1,19.5,11.9Zm-3.8,3.2a1,1,0,0,1-1.4.1,1.1,1.1,0,0,1-.1-1.4A3.4,3.4,0,0,0,15,9.6a1,1,0,0,1,1.9-.6,1,1,0,0,1,0,1,5.3,5.3,0,0,1-1.2,5.1Z"/>
    </svg>
);
export const EdgeIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12,2A10,10,0,0,0,4.4,17.3a.8.8,0,0,0,.7.7,8.2,8.2,0,0,1,6.2-4.9,4.4,4.4,0,0,1-1.2-3.1,4.1,4.1,0,0,1,.9-2.6.8.8,0,0,0-.2-1.1A10,10,0,0,0,12,2Zm1.8,7.9a.8.8,0,0,0,1.1.2A10,10,0,0,0,12,2.3a.8.8,0,0,0,0,1.5,8.5,8.5,0,0,1,1.8,6.1Zm-4.9,2a6.9,6.9,0,0,0-5,6.5.8.8,0,0,0,.7.8A10,10,0,0,0,20.9,9.5a.8.8,0,0,0-1-.6,8.5,8.5,0,0,1-10,3.3Z"/>
    </svg>
);
export const GlobeIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12,2A10,10,0,1,0,22,12,10,10,0,0,0,12,2Zm0,18a8,8,0,1,1,8-8A8,8,0,0,1,12,20Z"/>
        <path d="M12,4a8,8,0,0,1,8,8,1,1,0,0,0,2,0,10,10,0,0,0-2.2-6.3l-.1-.2a1,1,0,0,0-1.4.1,1,1,0,0,0,.1,1.4l.1.2A8.1,8.1,0,0,1,12,4Zm0,16a8,8,0,0,1-8-8,1,1,0,0,0-2,0,10,10,0,0,0,2.2,6.3l.1.2a1,1,0,0,0,1.4-.1,1,1,0,0,0-.1-1.4l-.1-.2A8.1,8.1,0,0,1,12,20Z"/>
        <path d="M4,12a8.1,8.1,0,0,1,6.9-8l-.1-.2a1,1,0,0,1,1-1.7,1,1,0,0,1,.7.7l.1.2a10,10,0,0,0,0,14,1,1,0,0,1-.7.7,1,1,0,0,1-1-1.7l.1-.2A8.1,8.1,0,0,1,4,12Zm16,0a8.1,8.1,0,0,1-6.9,8l.1.2a1,1,0,1,1-1.7,1,1,1,0,0,1,.7-.7l-.1-.2a10,10,0,0,0,0-14,1,1,0,1,1,1.7-1l-.1.2A8.1,8.1,0,0,1,20,12Z"/>
    </svg>
);
export const DesktopComputerIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M20,15H4a1,1,0,0,0-1,1v3a1,1,0,0,0,1,1H20a1,1,0,0,0,1-1V16A1,1,0,0,0,20,15Zm-6,2H10V17h4Z"/>
        <path d="M21,3H3A3,3,0,0,0,0,6v6a3,3,0,0,0,3,3H21a3,3,0,0,0,3-3V6A3,3,0,0,0,21,3Zm1,9a1,1,0,0,1-1,1H3a1,1,0,0,1-1-1V6A1,1,0,0,1,3,5H21a1,1,0,0,1,1,1Z"/>
    </svg>
);
// --- Misc Icons ---
export const GoogleIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg className={className} version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" >
        <g>
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            <path fill="none" d="M0 0h48v48H0z"></path>
        </g>
    </svg>
);