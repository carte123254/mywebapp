import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircleIcon, XCircleIcon } from '../constants';

interface ToastProps {
  toast: { message: string; type: 'success' | 'error' } | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (toast) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onDismiss, 300); // Wait for animation
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast, onDismiss]);

  if (!toast) {
    return null;
  }
  
  const { message, type } = toast;
  const Icon = type === 'success' ? CheckCircleIcon : XCircleIcon;
  const colors = type === 'success' 
    ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 border-green-200 dark:border-green-700'
    : 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 border-red-200 dark:border-red-700';

  return createPortal(
    <div 
        className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-[70] transition-all duration-300 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
    >
        <div className={`flex items-center gap-4 py-3 px-5 rounded-xl shadow-lg border ${colors}`}>
            <Icon className="w-6 h-6" />
            <p className="font-semibold text-sm">{message}</p>
        </div>
    </div>,
    document.body
  );
};
