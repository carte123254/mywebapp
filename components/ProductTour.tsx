import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface TourStep {
    target: string;
    title: string;
    content: string;
    position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
}

interface ProductTourProps {
    steps: readonly TourStep[];
    isOpen: boolean;
    onClose: () => void;
    currentStep: number;
    onNext: () => void;
    onPrev: () => void;
}

export const ProductTour: React.FC<ProductTourProps> = ({ steps, isOpen, onClose, currentStep, onNext, onPrev }) => {
    const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
    const [popoverPosition, setPopoverPosition] = useState({ top: 0, left: 0 });

    useEffect(() => {
        if (!isOpen) return;

        let animationFrameId: number;
        let timeoutId: number;

        const updatePosition = () => {
            if (currentStep >= steps.length) {
                setTargetRect(null);
                return;
            }

            const stepInfo = steps[currentStep];
            const targetElement = document.querySelector(stepInfo.target) as HTMLElement;

            if (targetElement) {
                const measureAndSet = () => {
                    const rect = targetElement.getBoundingClientRect();
                    const popover = document.getElementById('tour-popover');
                    const popoverHeight = popover ? popover.offsetHeight : 200;
                    const popoverWidth = popover ? popover.offsetWidth : 320;
                    const gap = 16;
                    let top = 0;
                    let left = 0;

                    if (stepInfo.position === 'center') {
                        setTargetRect(null);
                        top = window.innerHeight / 2 - popoverHeight / 2;
                        left = window.innerWidth / 2 - popoverWidth / 2;
                    } else {
                        setTargetRect(rect);
                        const position = stepInfo.position || 'bottom';
                        switch (position) {
                            case 'top':
                                top = rect.top - popoverHeight - gap;
                                left = rect.left + rect.width / 2 - popoverWidth / 2;
                                break;
                            case 'bottom':
                                top = rect.bottom + gap;
                                left = rect.left + rect.width / 2 - popoverWidth / 2;
                                break;
                            case 'left':
                                top = rect.top + rect.height / 2 - popoverHeight / 2;
                                left = rect.left - popoverWidth - gap;
                                break;
                            case 'right':
                                top = rect.top + rect.height / 2 - popoverHeight / 2;
                                left = rect.right + gap;
                                break;
                        }
                    }

                    if (top < gap) top = gap;
                    if (left < gap) left = gap;
                    if (left + popoverWidth > window.innerWidth - gap) left = window.innerWidth - popoverWidth - gap;
                    if (top + popoverHeight > window.innerHeight - gap) top = window.innerHeight - popoverHeight - gap;

                    setPopoverPosition({ top, left });
                };
                
                if (stepInfo.position !== 'center') {
                    targetElement.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
                }
                
                animationFrameId = requestAnimationFrame(() => {
                    timeoutId = window.setTimeout(measureAndSet, 50); 
                });

            } else {
                console.warn(`Product tour target not found: "${stepInfo.target}". Skipping.`);
                setTargetRect(null);
                if (currentStep < steps.length - 1) {
                    onNext();
                } else {
                    onClose();
                }
            }
        };

        updatePosition();
        
        window.addEventListener('resize', updatePosition);
        
        return () => {
            window.removeEventListener('resize', updatePosition);
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
            if (timeoutId) clearTimeout(timeoutId);
        };

    }, [currentStep, isOpen, steps, onNext, onClose]);

    const step = steps[currentStep];
    if (!step) return null;

    const isLastStep = currentStep === steps.length - 1;

    const handleNext = () => {
        if (!isLastStep) {
            onNext();
        } else {
            onClose();
        }
    };
    
    return createPortal(
        <>
            <div 
                className={`tour-overlay ${!isOpen ? 'animate-fade-out' : 'animate-fade-in'}`}
                onClick={onClose}
                style={{
                    clipPath: targetRect && isOpen
                        ? `path(evenodd, 'M0 0 H${window.innerWidth} V${window.innerHeight} H0Z M${targetRect.left - 8} ${targetRect.top - 8} H${targetRect.right + 8} V${targetRect.bottom + 8} H${targetRect.left - 8}Z')`
                        : undefined
                }}
            />
             {targetRect && isOpen && (
                <div 
                    className="tour-highlight"
                    style={{
                        top: `${targetRect.top - 8}px`,
                        left: `${targetRect.left - 8}px`,
                        width: `${targetRect.width + 16}px`,
                        height: `${targetRect.height + 16}px`,
                    }}
                />
            )}
            {step && (
                <div
                    id="tour-popover"
                    className={`tour-popover ${!isOpen ? 'animate-popover-out' : 'animate-popover-in'} bg-card-white dark:bg-dark-card rounded-2xl shadow-xl border border-black/5 dark:border-white/10`}
                    style={{ top: `${popoverPosition.top}px`, left: `${popoverPosition.left}px` }}
                >
                    <div className="p-6">
                        <h3 className="text-lg font-bold text-text-primary dark:text-white mb-2">{step.title}</h3>
                        <p className="text-sm text-text-secondary dark:text-text-tertiary">{step.content}</p>
                        <div className="flex justify-between items-center mt-6">
                            <span className="text-xs font-semibold text-text-tertiary">{currentStep + 1} / {steps.length}</span>
                            <div className="flex gap-2 items-center">
                                {currentStep > 0 && (
                                    <button onClick={onPrev} className="text-sm font-semibold text-text-primary dark:text-card-white px-4 py-2 rounded-lg hover:bg-background-light dark:hover:bg-dark-background transition">Back</button>
                                )}
                                <button onClick={onClose} className="text-sm font-semibold text-text-secondary dark:text-text-tertiary px-4 py-2 rounded-lg hover:bg-background-light dark:hover:bg-dark-background transition">Skip</button>
                                <button onClick={handleNext} className="text-sm font-semibold text-white bg-brand-red px-4 py-2 rounded-lg hover:opacity-90 transition shadow-lg shadow-brand-red/20">
                                    {isLastStep ? 'Finish' : 'Next'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>,
        document.body
    );
};