import React, { useState, useCallback, useRef, useEffect } from 'react';
import { XIcon, Spinner, SparkleIcon, CameraIcon, PaperclipIcon } from '../../constants';
import { resizeImage } from '../../utils/image';
import { sanitizeRichText } from '../../hooks/useClipboardListener';
import { Toolbar, EditorState } from '../ui/toolbar';
import { Switch } from '../ui/switch';

interface AddItemModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddItem: (content: string, type: 'text' | 'image' | 'file', options?: { generateSummary?: boolean; file?: File }) => Promise<void>;
    onScanWithCamera: () => void;
}

const MAX_BASE64_SIZE_BYTES = 1000000; // Firestore document limit is ~1MB, this provides a safe buffer.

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
            className={`fixed inset-0 flex items-end sm:items-center justify-center z-50 transition-opacity duration-300 bg-black/40 backdrop-blur-sm ${show ? 'opacity-100' : 'opacity-0'}`}
            onClick={onClose}
        >
            <div 
                className={`bg-card-white dark:bg-dark-card rounded-t-2xl sm:rounded-xl shadow-xl w-full max-w-lg transform transition-all duration-300 ease-out ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-white/10">
                    <h2 className="text-lg font-bold text-text-primary dark:text-white">{title}</h2>
                    <button onClick={onClose} className="text-text-tertiary hover:text-text-primary dark:hover:text-white">
                        <XIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-4 sm:p-6">
                    {children}
                </div>
            </div>
        </div>
    );
};

export const AddItemModal: React.FC<AddItemModalProps> = ({ isOpen, onClose, onAddItem, onScanWithCamera }) => {
    const [content, setContent] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [generateSummary, setGenerateSummary] = useState(true);
    const editorRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [editorState, setEditorState] = useState<EditorState>({
        bold: false, italic: false, underline: false, strikethrough: false, textAlign: 'left',
    });
    
    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== content) {
            editorRef.current.innerHTML = content;
        }
    }, [content]);

    const updateEditorState = useCallback(() => {
        if (!editorRef.current) return;
        
        setEditorState({
            bold: document.queryCommandState('bold'),
            italic: document.queryCommandState('italic'),
            underline: document.queryCommandState('underline'),
            strikethrough: document.queryCommandState('strikeThrough'),
            textAlign: document.queryCommandState('justifyLeft') ? 'left' : document.queryCommandState('justifyCenter') ? 'center' : document.queryCommandState('justifyRight') ? 'right' : 'left',
        });
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        const handler = () => {
            if (document.activeElement === editorRef.current) {
                updateEditorState();
            }
        };
        document.addEventListener('selectionchange', handler);
        return () => document.removeEventListener('selectionchange', handler);
    }, [isOpen, updateEditorState]);

    const handleCommand = (command: string, value?: string) => {
        document.execCommand(command, false, value);
        editorRef.current?.focus();
        setTimeout(updateEditorState, 50);
    };

    const handleContentChange = (e: React.FormEvent<HTMLDivElement>) => {
        const newHtml = e.currentTarget.innerHTML;
        if (content !== newHtml) {
            setContent(newHtml);
        }
    };

    const handleClose = useCallback(() => {
        setContent('');
        setIsSaving(false);
        setGenerateSummary(true);
        onClose();
    }, [onClose]);

    const handleSave = async () => {
        if (!content.trim()) return;

        setIsSaving(true);
        try {
            await onAddItem(content, 'text', { generateSummary });
            handleClose();
        } catch (error) {
            console.error("Failed to add item:", error);
            alert("There was an error saving your item. Please try again.");
            setIsSaving(false);
        }
    };
    
    const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
        e.preventDefault();
        
        const items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf("image") !== -1) {
                const file = items[i].getAsFile();
                if (file) {
                    setIsSaving(true);
                    resizeImage(file, 800, 800).then(async base64 => {
                        if (base64.length > MAX_BASE64_SIZE_BYTES) {
                            alert('Pasted image is too large to save, even after compression. Please try a smaller image.');
                            setIsSaving(false);
                            return;
                        }
                        try {
                            await onAddItem(base64, 'image');
                            handleClose();
                        } catch (error) {
                            console.error("Image processing failed during add:", error);
                            alert("Could not save the pasted image.");
                            setIsSaving(false);
                        }
                    }).catch(err => {
                        console.error("Image processing failed:", err);
                        alert("Could not process the pasted image.");
                        setIsSaving(false);
                    });
                    return;
                }
            }
        }
        
        const pastedHtml = e.clipboardData.getData('text/html');
        if (pastedHtml) {
            const sanitizedHtml = sanitizeRichText(pastedHtml);
            document.execCommand('insertHTML', false, sanitizedHtml);
        } else {
            const pastedText = e.clipboardData.getData('text/plain');
            document.execCommand('insertText', false, pastedText);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };
    
    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
    
        setIsSaving(true);
        try {
            if (file.type.startsWith('image/')) {
                const base64 = await resizeImage(file, 800, 800);
                if (base64.length > MAX_BASE64_SIZE_BYTES) {
                    alert('The selected image is too large to save, even after compression. Please choose a smaller image.');
                    setIsSaving(false);
                    if (e.target) e.target.value = ''; // Clear the file input
                    return;
                }
                await onAddItem(base64, 'image');
            } else {
                alert("File uploads require a premium plan. Please upgrade to upload files other than images.");
                setIsSaving(false);
                return;
            }
            handleClose();
        } catch (error) {
            console.error("Failed to handle file upload:", error);
            alert("There was an error processing your file. Please try again.");
            setIsSaving(false);
        }
        
        if (e.target) {
            e.target.value = '';
        }
    };
    
    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Add New Item">
            <div className="flex flex-col gap-4">
                 <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept="image/*" />
                <div className="relative group">
                     <Toolbar editorState={editorState} onCommand={handleCommand} />
                     <div
                        ref={editorRef}
                        contentEditable
                        onInput={handleContentChange}
                        onPaste={handlePaste}
                        onFocus={updateEditorState}
                        onClick={updateEditorState}
                        onKeyUp={updateEditorState}
                        data-placeholder="Type or paste content..."
                        className={`w-full h-48 p-3 bg-background-light dark:bg-dark-background rounded-xl outline-none text-text-primary dark:text-white
                                  focus:ring-2 focus:ring-brand-red ring-offset-2 ring-offset-card-white dark:ring-offset-dark-card transition border border-brand-red/40
                                  overflow-y-auto`}
                    />
                </div>

                <div className="bg-background-light dark:bg-dark-background p-3 rounded-lg flex items-center justify-between transition-all duration-300 animate-fadeInUp">
                    <Switch isSelected={generateSummary} onChange={setGenerateSummary} className="w-full justify-between flex-row-reverse gap-4">
                        <div className="flex items-start gap-2.5 text-left cursor-pointer">
                            <SparkleIcon className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                            <div>
                                <span className="font-bold text-sm text-text-primary dark:text-white">Generate AI Summary</span>
                                <p className="text-xs text-text-tertiary">Automatically create a concise summary of your text.</p>
                            </div>
                        </div>
                    </Switch>
                </div>
               
                <div className="flex justify-between items-center mt-2">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={onScanWithCamera}
                            className="p-3 text-brand-red hover:bg-brand-red/10 rounded-full transition-colors active:scale-95"
                            title="Scan text with camera"
                        >
                            <CameraIcon className="w-6 h-6" />
                        </button>
                        <button 
                            onClick={handleUploadClick}
                            className="flex items-center gap-2 py-2 px-4 text-brand-red hover:bg-brand-red/10 rounded-full transition-colors active:scale-95 font-semibold text-sm"
                            title="Upload Image"
                        >
                            <PaperclipIcon className="w-5 h-5" />
                            <span>Upload Image</span>
                        </button>
                    </div>

                    <div className="flex items-center gap-2">
                         <button onClick={handleClose} className="py-2 px-5 bg-transparent text-text-secondary dark:text-text-tertiary hover:text-text-primary dark:hover:text-white rounded-full transition text-sm font-bold">Cancel</button>
                        <button onClick={handleSave} className="py-2 px-5 bg-brand-red hover:opacity-90 text-white font-bold rounded-full transition flex items-center justify-center w-24 disabled:opacity-50 disabled:cursor-not-allowed text-sm" disabled={(!content.trim() && !isSaving) || isSaving}>
                            {isSaving ? <Spinner className="w-5 h-5" /> : 'Save'}
                        </button>
                    </div>
                </div>
            </div>
        </Modal>
    );
};