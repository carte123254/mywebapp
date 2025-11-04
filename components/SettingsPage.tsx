import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { ArrowLeftIcon, MoonIcon, SunIcon, CreditCardIcon, SignOutIcon, PencilIcon, TrashIcon, PlusIcon } from '../constants';
import { ConfirmationModal } from './modals/ConfirmationModal';
import { AddCategoryModal } from './modals/AddCategoryModal';
import { Plan, CustomCategory } from '../types';
import * as firestoreService from '../services/firestoreService';

interface SettingsPageProps {
    onBack: () => void;
    theme: 'light' | 'dark';
    setTheme: (theme: 'light' | 'dark') => void;
    onClearHistory: () => void;
    onShowToast: (message: string, type?: 'success' | 'error') => void;
    currentUser: User | null;
    userData: any | null;
    onSignOut: () => void;
    onManageDevices: () => void;
    onUpgradePlan: () => void;
    onManageSubscription: () => void;
}

const SettingsSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-6">
        <h2 className="text-xs font-bold text-text-tertiary uppercase tracking-wider mb-2 px-4">{title}</h2>
        <div className="bg-card-white dark:bg-dark-card rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            {children}
        </div>
    </div>
);

const SettingsRow: React.FC<{ label: string; children: React.ReactNode; isLast?: boolean; }> = ({ label, children, isLast = false }) => (
    <div className={`flex justify-between items-center p-4 ${!isLast ? 'border-b border-background-light dark:border-dark-background' : ''}`}>
        <p className="font-semibold text-text-primary dark:text-card-white">{label}</p>
        <div>{children}</div>
    </div>
);

const ThemeToggle: React.FC<{ theme: 'light' | 'dark'; onChange: (theme: 'light' | 'dark') => void }> = ({ theme, onChange }) => (
    <div className="flex items-center gap-1 bg-background-light dark:bg-dark-background p-1 rounded-full">
        <button
            onClick={() => onChange('light')}
            className={`p-1.5 rounded-full transition-colors ${theme === 'light' ? 'bg-white shadow' : 'text-text-tertiary'}`}
            aria-label="Switch to light mode"
        >
            <SunIcon className="w-5 h-5" />
        </button>
        <button
            onClick={() => onChange('dark')}
            className={`p-1.5 rounded-full transition-colors ${theme === 'dark' ? 'bg-dark-background shadow' : 'text-text-tertiary'}`}
            aria-label="Switch to dark mode"
        >
            <MoonIcon className="w-5 h-5" />
        </button>
    </div>
);


export const SettingsPage: React.FC<SettingsPageProps> = ({ onBack, theme, setTheme, onClearHistory, onShowToast, currentUser, userData, onSignOut, onManageDevices, onUpgradePlan, onManageSubscription }) => {
    const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
    const [isSignOutConfirmOpen, setIsSignOutConfirmOpen] = useState(false);
    const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<CustomCategory | null>(null);
    const [deletingCategory, setDeletingCategory] = useState<CustomCategory | null>(null);

    const handleClear = () => {
        onClearHistory();
        setIsClearConfirmOpen(false);
    }
    
    const handleSignOut = () => {
        onSignOut();
        setIsSignOutConfirmOpen(false);
    };

    const handleAddNewCategory = () => {
        if (userData?.plan !== Plan.ULTIMATE) {
            onUpgradePlan();
            return;
        }
        setEditingCategory(null);
        setIsAddCategoryModalOpen(true);
    };

    const handleEditCategory = (category: CustomCategory) => {
        setEditingCategory(category);
        setIsAddCategoryModalOpen(true);
    };

    const handleSaveCategory = async (categoryData: Omit<CustomCategory, 'id'>, id?: string) => {
        if (!currentUser) return;
        try {
            if (id) {
                await firestoreService.updateCustomCategory(currentUser.uid, { ...categoryData, id });
                onShowToast('Category updated!');
            } else {
                await firestoreService.addCustomCategory(currentUser.uid, categoryData);
                onShowToast('Category created!');
            }
            setIsAddCategoryModalOpen(false);
            setEditingCategory(null);
        } catch (error) {
            console.error("Failed to save category", error);
            onShowToast('Failed to save category.', 'error');
        }
    };

    const confirmDeleteCategory = async () => {
        if (!deletingCategory || !currentUser) return;
        try {
            await firestoreService.deleteCustomCategory(currentUser.uid, deletingCategory.id);
            onShowToast('Category deleted.');
        } catch (error) {
            console.error("Failed to delete category", error);
            onShowToast('Failed to delete category.', 'error');
        } finally {
            setDeletingCategory(null);
        }
    };

    const planName = {
        [Plan.FREE]: 'Free',
        [Plan.PRO]: 'Pro',
        [Plan.ULTIMATE]: 'Ultimate',
    }[userData?.plan || Plan.FREE];

    return (
        <>
            <div className="flex flex-col h-full">
                <header className="flex-shrink-0 sticky top-0 bg-background-light/80 dark:bg-dark-background/80 backdrop-blur-sm z-30 px-5 pt-4 pb-4 border-b border-black/5 dark:border-white/10">
                    <div className="flex justify-between items-center h-12">
                         <button onClick={onBack} className="p-2 -ml-2"><ArrowLeftIcon className="w-6 h-6 text-text-primary dark:text-white" /></button>
                        <h1 className="text-lg font-bold text-text-primary dark:text-white">Settings</h1>
                        <div className="w-6"></div>
                    </div>
                </header>

                <main className="flex-grow overflow-y-auto p-5">
                    <SettingsSection title="Account">
                        <SettingsRow label="Email">
                            <span className="text-sm text-text-secondary dark:text-text-tertiary">{currentUser?.email}</span>
                        </SettingsRow>
                        <SettingsRow label="Current Plan" isLast={userData?.plan === Plan.FREE}>
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-sm text-brand-red">{planName}</span>
                                {userData?.plan !== Plan.ULTIMATE && (
                                    <button onClick={onUpgradePlan} className="py-1 px-3 bg-brand-red/10 text-brand-red font-bold rounded-full transition text-xs hover:bg-brand-red/20">
                                        Upgrade
                                    </button>
                                )}
                            </div>
                        </SettingsRow>
                        {userData?.plan !== Plan.FREE && (
                            <SettingsRow label="Subscription" isLast>
                                <button onClick={onManageSubscription} className="flex items-center gap-1.5 text-sm font-semibold text-text-primary dark:text-card-white hover:text-brand-red dark:hover:text-brand-red transition">
                                    <CreditCardIcon className="w-4 h-4" /> Manage
                                </button>
                            </SettingsRow>
                        )}
                    </SettingsSection>

                    <SettingsSection title="Appearance">
                        <SettingsRow label="Theme" isLast>
                            <ThemeToggle theme={theme} onChange={setTheme} />
                        </SettingsRow>
                    </SettingsSection>
                    
                    <SettingsSection title="Custom Categories">
                        <div className="divide-y divide-background-light dark:divide-dark-background">
                            {userData?.customCategories?.length > 0 ? (
                                (userData.customCategories as CustomCategory[]).map((cat: CustomCategory) => (
                                    <div key={cat.id} className="p-4 flex justify-between items-center group">
                                        <div className="flex items-center gap-3">
                                            <span className={`w-4 h-4 rounded-full ${cat.color}`} />
                                            <span className="font-semibold text-text-primary dark:text-card-white">{cat.name}</span>
                                        </div>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => handleEditCategory(cat)} className="p-2 text-text-tertiary hover:text-blue-500 rounded-full transition-colors" aria-label={`Edit ${cat.name} category`}><PencilIcon className="w-4 h-4" /></button>
                                            <button onClick={() => setDeletingCategory(cat)} className="p-2 text-text-tertiary hover:text-red-500 rounded-full transition-colors" aria-label={`Delete ${cat.name} category`}><TrashIcon className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="p-4 text-sm text-text-tertiary">No custom categories created yet.</p>
                            )}
                        </div>
                        <div className="p-4 border-t border-background-light dark:border-dark-background">
                            <button
                                onClick={handleAddNewCategory}
                                className="w-full flex items-center justify-center gap-2 py-2 px-5 bg-brand-red/10 text-brand-red font-bold rounded-lg transition text-sm hover:bg-brand-red/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={userData?.plan !== Plan.ULTIMATE}
                            >
                                <PlusIcon className="w-5 h-5" />
                                <span>Create New Category</span>
                            </button>
                            {userData?.plan !== Plan.ULTIMATE && <p className="text-xs text-text-tertiary text-center mt-2">Creating custom categories is an Ultimate feature.</p>}
                        </div>
                    </SettingsSection>

                     <SettingsSection title="Danger Zone">
                        <SettingsRow label="Clear History" isLast>
                            <button onClick={() => setIsClearConfirmOpen(true)} className="py-2 px-5 bg-brand-red/10 text-brand-red font-bold rounded-full transition text-sm hover:bg-brand-red/20">
                                Clear All Items
                            </button>
                        </SettingsRow>
                    </SettingsSection>

                    <div className="mt-8">
                         <button 
                            onClick={() => setIsSignOutConfirmOpen(true)} 
                            className="w-full flex items-center justify-center gap-2 py-3 px-5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition text-sm shadow-lg shadow-red-500/20"
                        >
                            <SignOutIcon className="w-5 h-5" />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </main>
            </div>

            <AddCategoryModal 
                isOpen={isAddCategoryModalOpen}
                onClose={() => setIsAddCategoryModalOpen(false)}
                onSave={handleSaveCategory}
                categoryToEdit={editingCategory}
            />

            <ConfirmationModal
                isOpen={!!deletingCategory}
                onClose={() => setDeletingCategory(null)}
                onConfirm={confirmDeleteCategory}
                title="Delete Category?"
                message={`Are you sure you want to delete the "${deletingCategory?.name}" category? This cannot be undone.`}
                confirmText="Delete"
                confirmButtonClass="bg-red-600 hover:bg-red-700"
            />
            <ConfirmationModal
                isOpen={isClearConfirmOpen}
                onClose={() => setIsClearConfirmOpen(false)}
                onConfirm={handleClear}
                title="Are you sure?"
                message="This will permanently delete all clipboard items from your account. This action cannot be undone."
                confirmText="Delete All"
                confirmButtonClass="bg-red-600 hover:bg-red-700"
            />
            <ConfirmationModal
                isOpen={isSignOutConfirmOpen}
                onClose={() => setIsSignOutConfirmOpen(false)}
                onConfirm={handleSignOut}
                title="Sign Out?"
                message="Are you sure you want to sign out? Your clipboard will no longer sync with your other devices."
                confirmText="Sign Out"
                confirmButtonClass="bg-brand-red hover:opacity-90"
                icon={
                    <div className="w-12 h-12 rounded-full bg-brand-red/10 flex items-center justify-center">
                        <SignOutIcon className="w-6 h-6 text-brand-red" />
                    </div>
                }
            />
        </>
    );
};