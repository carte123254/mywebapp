import React, { useState, useEffect } from 'react';
import { XIcon, Spinner, SparkleIcon } from '../../constants';
import { CUSTOM_CATEGORY_COLORS } from '../../constants';
import { CustomCategory } from '../../types';

interface AddCategoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (category: Omit<CustomCategory, 'id'>, id?: string) => void;
    categoryToEdit?: CustomCategory | null;
}

export const AddCategoryModal: React.FC<AddCategoryModalProps> = ({ isOpen, onClose, onSave, categoryToEdit }) => {
    const [name, setName] = useState('');
    const [prompt, setPrompt] = useState('');
    const [selectedColor, setSelectedColor] = useState(CUSTOM_CATEGORY_COLORS[0]);
    const [isSaving, setIsSaving] = useState(false);
    const [render, setRender] = useState(isOpen);
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (isOpen) {
            if (categoryToEdit) {
                setName(categoryToEdit.name);
                setPrompt(categoryToEdit.prompt);
                setSelectedColor(categoryToEdit.color);
            }
            setRender(true);
            const timer = setTimeout(() => setShow(true), 10);
            return () => clearTimeout(timer);
        } else {
            setShow(false);
            const timer = setTimeout(() => {
                setRender(false);
                // Reset state on close
                setName('');
                setPrompt('');
                setSelectedColor(CUSTOM_CATEGORY_COLORS[0]);
                setIsSaving(false);
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [isOpen, categoryToEdit]);

    const handleSave = () => {
        if (!name.trim() || !prompt.trim()) {
            alert('Please fill out all fields.');
            return;
        }
        setIsSaving(true);
        onSave({ name, color: selectedColor, prompt }, categoryToEdit?.id);
    };

    if (!render) return null;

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
                    <h2 className="text-lg font-bold text-text-primary dark:text-white">{categoryToEdit ? 'Edit Custom Category' : 'Create Custom Category'}</h2>
                    <button onClick={onClose} className="text-text-tertiary hover:text-text-primary dark:hover:text-white">
                        <XIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-text-secondary dark:text-text-tertiary mb-2">Category Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., Receipts, Project Ideas"
                            className="w-full h-11 bg-background-light dark:bg-dark-background rounded-lg px-4 text-sm focus:ring-2 focus:ring-brand-red outline-none transition"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-text-secondary dark:text-text-tertiary mb-2">Color</label>
                        <div className="flex flex-wrap gap-3">
                            {CUSTOM_CATEGORY_COLORS.map(color => (
                                <button
                                    key={color}
                                    onClick={() => setSelectedColor(color)}
                                    className={`w-8 h-8 rounded-full transition-transform transform hover:scale-110 ${color} ${selectedColor === color ? 'ring-2 ring-offset-2 ring-brand-red dark:ring-offset-dark-card' : ''}`}
                                    aria-label={`Select color ${color}`}
                                />
                            ))}
                        </div>
                    </div>

                     <div>
                        <label className="flex items-center gap-2 text-sm font-bold text-text-secondary dark:text-text-tertiary mb-2">
                            <SparkleIcon className="w-5 h-5 text-blue-500"/>
                            AI Classification Prompt
                        </label>
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Describe what kind of text should belong to this category. e.g., 'any text that contains a dollar amount and the word receipt'"
                            rows={4}
                            className="w-full p-3 bg-background-light dark:bg-dark-background rounded-lg text-sm focus:ring-2 focus:ring-brand-red outline-none transition"
                        />
                        <p className="text-xs text-text-tertiary mt-1">This tells the AI how to automatically categorize new items for you.</p>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <button onClick={onClose} className="py-2 px-5 bg-transparent text-text-secondary dark:text-text-tertiary hover:text-text-primary dark:hover:text-white rounded-full transition text-sm font-bold">Cancel</button>
                        <button 
                            onClick={handleSave}
                            disabled={isSaving || !name.trim() || !prompt.trim()}
                            className="py-2 px-5 bg-brand-red hover:opacity-90 text-white font-bold rounded-full transition flex items-center justify-center w-36 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                        >
                            {isSaving ? <Spinner className="w-5 h-5" /> : (categoryToEdit ? 'Save Changes' : 'Create')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};