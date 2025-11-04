import { useState, useEffect, useCallback } from 'react';
import { isIOS } from '../utils/device';

type PermissionState = 'prompt' | 'granted' | 'denied';

// This function intelligently cleans HTML content to preserve structural formatting 
// (bold, italic, lists, alignment) while removing disruptive styles (colors, fonts).
export const sanitizeRichText = (html: string): string => {
    // Start by removing common browser-specific comments.
    const rawHtml = html.replace(/<!--StartFragment-->/g, '').replace(/<!--EndFragment-->/g, '');
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = rawHtml;

    // Sanitize every element in the pasted content.
    tempDiv.querySelectorAll('*').forEach(el => {
        const element = el as HTMLElement;

        // 1. Remove non-essential attributes like class and id.
        element.removeAttribute('class');
        element.removeAttribute('id');

        // 2. Clean up the 'style' attribute. Instead of removing it completely,
        // we selectively keep styles that are important for structure and alignment.
        if (element.hasAttribute('style')) {
            const textAlign = element.style.textAlign;
            const fontWeight = element.style.fontWeight;
            const fontStyle = element.style.fontStyle;
            const textDecoration = element.style.textDecorationLine || element.style.textDecoration; // For compatibility

            // Clear all inline styles.
            element.removeAttribute('style');

            // Re-apply only the allowed styles.
            if (textAlign && ['left', 'center', 'right', 'justify'].includes(textAlign)) {
                element.style.textAlign = textAlign;
            }
            // Preserve bold/italic/underline if they were applied via styles.
            if (fontWeight === 'bold' || Number(fontWeight) >= 700) {
                element.style.fontWeight = 'bold';
            }
            if (fontStyle === 'italic') {
                element.style.fontStyle = 'italic';
            }
            if (textDecoration && textDecoration.includes('underline')) {
                element.style.textDecoration = 'underline';
            }
        }
    });
    
    // If the pasted content includes a `<body>` tag (common when copying from web pages),
    // we only want the content inside it to avoid pasting a nested body.
    return (tempDiv.querySelector('body') || tempDiv).innerHTML;
};

export const useClipboardListener = (onPaste: (pasteData: { html: string | null; text: string }) => void) => {
    const [permissionStatus, setPermissionStatus] = useState<PermissionState>('prompt');

    const requestPermission = useCallback(async (): Promise<PermissionState> => {
        try {
            // The act of reading is the most reliable way to trigger the prompt
            await navigator.clipboard.read();
            const newState = 'granted';
            setPermissionStatus(newState);
            return newState;
        } catch (err) {
            console.error('Clipboard permission request failed:', err);
            const newState = 'denied';
            setPermissionStatus(newState);
            return newState;
        }
    }, []);

    // Effect to check initial permission status and listen for changes
    useEffect(() => {
        if (navigator.permissions?.query) {
             const checkPermission = async () => {
                try {
                    const permission = await navigator.permissions.query({ name: 'clipboard-read' as PermissionName });
                    setPermissionStatus(permission.state as PermissionState);
                    permission.onchange = () => {
                        setPermissionStatus(permission.state as PermissionState);
                    };
                } catch (e) {
                    console.warn('Permissions API for clipboard-read not fully supported. Falling back to manual prompt.');
                }
            };
            checkPermission();
        }
    }, []);

    // Effect for polling the clipboard when permission is granted
    useEffect(() => {
        if (isIOS() || permissionStatus !== 'granted') {
            return;
        }

        let lastPastedText = '';
        const poller = setInterval(async () => {
            if (document.hasFocus()) {
                try {
                    const clipboardItems = await navigator.clipboard.read();
                    let pastedHtml: string | null = null;
                    let pastedText = '';

                    for (const item of clipboardItems) {
                        if (item.types.includes('text/html')) {
                            const blob = await item.getType('text/html');
                            const rawHtml = await blob.text();
                            pastedHtml = sanitizeRichText(rawHtml);
                        }
                        if (item.types.includes('text/plain')) {
                            const blob = await item.getType('text/plain');
                            pastedText = await blob.text();
                        }
                    }

                    if (pastedText && pastedText.trim() && pastedText !== lastPastedText) {
                        lastPastedText = pastedText;
                        onPaste({ html: pastedHtml, text: pastedText });
                    }
                } catch (error) {
                    if ((error as DOMException).name === 'NotAllowedError') {
                         console.error('Clipboard permission was revoked during polling.');
                         setPermissionStatus('denied');
                    }
                }
            }
        }, 1500); // Check every 1.5 seconds

        return () => clearInterval(poller);
    }, [permissionStatus, onPaste]);

    return { permissionStatus, requestPermission };
};