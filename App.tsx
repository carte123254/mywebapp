import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { User, getRedirectResult } from 'firebase/auth';
import { auth } from './services/firebase';
import { ClipboardItem, ItemType, Device, SmartTip as SmartTipType, Plan, CustomCategory } from './types';
import { CATEGORIES, BrandLogo, PlusIcon, SearchIcon, Spinner, SettingsIcon, AiSearchIcon, DevicesIcon } from './constants';
import { ClipboardItemCard } from './components/ClipboardItemCard';
import { AddItemModal } from './components/modals/AddItemModal';
import { CameraCaptureModal } from './components/modals/CameraCaptureModal';
import { TextPreviewModal } from './components/modals/TextPreviewModal';
import { AISearchModal } from './components/modals/AISearchModal';
import { SettingsPage } from './components/SettingsPage';
import { ConfirmationModal } from './components/modals/ConfirmationModal';
import { SmartTip } from './components/SmartTip';
import { ProductTour } from './components/ProductTour';
import { useClipboardListener } from './hooks/useClipboardListener';
import { smartTips } from './data/tips';
import * as deviceUtils from './utils/device';
import * as geminiService from './services/geminiService';
import * as authService from './services/authService';
import * as firestoreService from './services/firestoreService';
import { ImagePreviewModal } from './components/modals/ImagePreviewModal';
import { ClipboardConfirmationToast } from './components/ClipboardConfirmationToast';
import { TextViewerModal } from './components/modals/TextViewerModal';
import { CodeViewerModal } from './components/modals/CodeViewerModal';
import { Toast } from './components/Toast';
import { OnboardingFlow } from './components/OnboardingFlow';
import { DevicesModal } from './components/modals/DevicesModal';
import { FreeTrialModal } from './components/modals/FreeTrialModal';
import { LimitExceededModal } from './components/modals/LimitExceededModal';
import { ManageSubscriptionModal } from './components/modals/ManageSubscriptionModal';
import { UpgradePage } from './components/UpgradePage';
import { PurchaseFlowModal } from './components/modals/PurchaseFlowModal';
import { AddCategoryModal } from './components/modals/AddCategoryModal';
import { PaywallModal } from './components/modals/PaywallModal';

import { motion, AnimatePresence } from 'framer-motion';


const deviceId = deviceUtils.getDeviceId();

const stripHtml = (html: string): string => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || "";
};

const tourSteps = [
    {
        target: 'body',
        title: 'Welcome to Clipboard AI! 👋',
        content: 'Let’s take a quick tour to show you around.',
        position: 'center',
    },
    {
        target: '.tour-step-1-search',
        title: 'Quick Search & AI Search',
        content: 'Use this search bar to quickly filter by keyword, or tap AI Search for more complex queries.',
        position: 'bottom',
    },
    {
        target: '.tour-step-2-categories',
        title: 'Smart Categories',
        content: "We automatically categorize your items. Click these filters to see specific types. You can even create your own!",
        position: 'bottom',
    },
    {
        target: '.tour-step-3-item-actions',
        title: 'Item Actions',
        content: "Each item has quick actions. Pin important items to the top, copy content, or delete them when you're done.",
        position: 'bottom',
    },
    {
        target: '.tour-step-4-add-item',
        title: 'Add Items Manually',
        content: 'Click here to add text, paste content, upload an image, or scan text from your camera using AI.',
        position: 'top',
    },
    {
        target: '.tour-step-5-header-actions',
        title: 'Manage Your Account',
        content: 'Here you can manage your plan, see your connected devices, and adjust app settings.',
        position: 'bottom',
    }
] as const;

// A placeholder item to be displayed during the product tour if the clipboard is empty.
const tourDummyItem: ClipboardItem = {
    id: 'tour-dummy-item',
    content: 'This is where your copied items will be!',
    item_type: ItemType.TEXT,
    copied_at: new Date(),
    source: 'Clipboard AI',
    device_id: 'tour-device',
    pinned_in: [],
};

// A fixed set of categories to display during the product tour.
const tourDummyCategories = [
    CATEGORIES[0], // All Items
    { name: 'Emails', type: ItemType.EMAIL },
    { name: 'Links', type: ItemType.LINK },
    { name: 'Numbers', type: ItemType.PHONE },
];


const App: React.FC = () => {
    // Auth State
    const [authLoading, setAuthLoading] = useState(true);
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [userData, setUserData] = useState<any | null>(null);

    // Data State
    const [items, setItems] = useState<ClipboardItem[]>([]);
    const [localItems, setLocalItems] = useState<ClipboardItem[]>(() => {
        try {
            const localData = localStorage.getItem('clipboardItems');
            return localData ? JSON.parse(localData).map((item: any) => ({ ...item, copied_at: new Date(item.copied_at) })) : [];
        } catch { return []; }
    });

    // UI State
    const [page, setPage] = useState<'dashboard' | 'settings' | 'upgrade'>('dashboard');
    const [activeFilter, setActiveFilter] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [itemToDelete, setItemToDelete] = useState<string | null>(null);
    const [pendingItems, setPendingItems] = useState<{ html: string | null; text: string }[]>([]);
    const [lastIgnoredContent, setLastIgnoredContent] = useState<string | null>(null);
    const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('theme') as 'light' | 'dark') || 'light');
    const [isExpanded, setIsExpanded] = useState(false);
    const [justPinnedItemId, setJustPinnedItemId] = useState<string | null>(null);
    
    // Modal State
    const [isAddItemModalOpen, setAddItemModalOpen] = useState(false);
    const [isAddCategoryModalOpen, setAddCategoryModalOpen] = useState(false);
    const [isCameraModalOpen, setCameraModalOpen] = useState(false);
    const [isTextPreviewModalOpen, setTextPreviewModalOpen] = useState(false);
    const [isAISearchModalOpen, setAISearchModalOpen] = useState(false);
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
    const [ocrText, setOcrText] = useState('');
    const [isOcrLoading, setIsOcrLoading] = useState(false);
    const [viewingContent, setViewingContent] = useState<{ type: 'text' | 'code', content: string } | null>(null);
    const [isDevicesModalOpen, setDevicesModalOpen] = useState(false);
    const [isManageSubModalOpen, setManageSubModalOpen] = useState(false);
    const [isLimitExceededModalOpen, setLimitExceededModalOpen] = useState(false);
    const [purchaseStatus, setPurchaseStatus] = useState<'redirecting' | 'processing' | 'success' | 'cancelled' | 'delayed' | null>(null);
    const [purchasePlan, setPurchasePlan] = useState<Plan | null>(null);
    const [isPaywallModalOpen, setPaywallModalOpen] = useState(false);

    // Tour & Tips State
    const [isProductTourOpen, setProductTourOpen] = useState(false);
    const [isProductTourRendered, setProductTourRendered] = useState(false);
    const [productTourStep, setProductTourStep] = useState(0);
    const [activeTip, setActiveTip] = useState<SmartTipType | null>(null);
    
    // Toast State
    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    // Refs
    const categoryButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const dashboardRef = useRef<HTMLElement>(null);
    
    // --- Handlers ---
    const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
        setToast({ message, type });
    }, []);

    // --- Auth & Data Loading ---
    useEffect(() => {
        // First, check if the page is loading after a redirect-based sign-in.
        // This will process the sign-in and then trigger onAuthStateChanged.
        getRedirectResult(auth)
            .catch((error) => {
                const errorMessage = authService.formatAuthError(error.code);
                showToast(errorMessage, 'error');
            });

        const unsubscribe = authService.onAuthStateChangedListener(async (user) => {
            if (user) {
                const device: Device = { id: deviceId, name: deviceUtils.getDeviceName(), last_seen: new Date().toISOString() };
                const result = await firestoreService.registerDeviceOnLogin(user.uid, device, user.email);

                if (!result.success) {
                    showToast(result.message, 'error');
                    await authService.signOutUser();
                } else {
                    setCurrentUser(user);
                    setAuthLoading(false);
                }
            } else {
                // User is not logged in. Reset user-specific state.
                setCurrentUser(null);
                setUserData(null);
                setAuthLoading(false);
            }
        });
        return () => unsubscribe();
    }, [showToast]);

    useEffect(() => {
        let unsubscribeUser: () => void = () => {};
        let unsubscribeClipboard: () => void = () => {};

        if (currentUser) {
            unsubscribeUser = firestoreService.listenToUserData(currentUser.uid, (data) => {
                setUserData(data);
                if (data && !data.hasCompletedProductTour && !localStorage.getItem('hasCompletedProductTour')) {
                    setProductTourRendered(true);
                    setProductTourOpen(true);
               }
            });
            unsubscribeClipboard = firestoreService.listenToClipboard(currentUser.uid, (cloudItems) => {
                setItems(cloudItems);
            });
        } else {
            setItems(localItems);
        }

        return () => {
            unsubscribeUser();
            unsubscribeClipboard();
        };
    }, [currentUser, localItems]);
    
    useEffect(() => {
        if (!currentUser) {
            try {
                localStorage.setItem('clipboardItems', JSON.stringify(localItems));
            } catch (error) {
                console.error("Failed to save local items to localStorage", error);
            }
        }
    }, [localItems, currentUser]);
    
    // --- UI Effects ---
    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [theme]);
    
    useEffect(() => {
        setIsExpanded(false);
    }, [activeFilter, searchTerm]);

    const displayedItems = useMemo(() => {
        const sourceItems = currentUser ? items : localItems;
        let result = [...sourceItems];
        if (activeFilter) result = result.filter(item => item.item_type === activeFilter);
        if (searchTerm.trim()) {
            const lowercasedSearch = searchTerm.toLowerCase();
            result = result.filter(item => stripHtml(item.content).toLowerCase().includes(lowercasedSearch));
        }
        result.sort((a, b) => {
             const aIsPinned = a.pinned_in?.includes('All Items') ?? false;
             const bIsPinned = b.pinned_in?.includes('All Items') ?? false;
             if (aIsPinned !== bIsPinned) return aIsPinned ? -1 : 1;
             return b.copied_at.getTime() - a.copied_at.getTime()
        });
        return result;
    }, [currentUser, items, localItems, activeFilter, searchTerm]);

    
    const handleAddItem = useCallback(async (content: string, type: 'text' | 'image' | 'file', options?: { generateSummary?: boolean; file?: File }) => {
        if (currentUser && userData?.plan === Plan.FREE && items.length >= 10) {
            setLimitExceededModalOpen(true);
            return;
        }
    
        let finalNewItem: ClipboardItem;
    
        if (type === 'image') {
             finalNewItem = {
                id: crypto.randomUUID(),
                content: content, // content is already the base64 data URL
                item_type: ItemType.IMAGE,
                copied_at: new Date(),
                source: 'Image Upload',
                device_id: deviceId,
             };
        }
        // --- Handle Text Items (Both Online and Offline) ---
        else {
            const plainText = stripHtml(content);
            let categoryName: string = ItemType.TEXT;
            let categoryColor: string | undefined = undefined;

            try {
                categoryName = await geminiService.categorizeTextWithAI(plainText, userData?.customCategories || []);
            } catch (error) {
                console.warn("AI categorization failed", error);
                categoryName = ItemType.TEXT;
            }

            const customCategory = userData?.customCategories?.find((c: CustomCategory) => c.name === categoryName);
            if (customCategory) {
                categoryColor = customCategory.color;
            }
    
            const finalContent = [ItemType.PHONE, ItemType.EMAIL, ItemType.LINK, ItemType.ADDRESS, ItemType.CODE].includes(categoryName as ItemType) 
                ? plainText 
                : content;
    
            const newItemData: Partial<ClipboardItem> = {
                id: crypto.randomUUID(),
                content: finalContent,
                item_type: categoryName,
                copied_at: new Date(),
                source: categoryName,
                device_id: deviceId,
            };

            if (categoryColor) {
                newItemData.categoryColor = categoryColor;
            }
    
            if (options?.generateSummary && (newItemData.item_type === ItemType.TEXT || newItemData.item_type === ItemType.LINK) && plainText.length > 50) {
                try {
                    const { summary } = await geminiService.summarizeText(plainText);
                    newItemData.summary = summary;
                } catch (error) {
                    console.warn("AI summarization failed", error);
                }
            }
            finalNewItem = newItemData as ClipboardItem;
        }
    
        // --- Save the final item ---
        if (currentUser) {
            await firestoreService.addClipboardItem(currentUser.uid, finalNewItem);
        } else {
            setLocalItems(prev => [finalNewItem, ...prev]);
        }
    }, [currentUser, userData, items.length]);

    const requestDeleteItem = (id: string) => setItemToDelete(id);

    const handleDeleteItem = async (id: string) => {
        const uid = currentUser?.uid;

        if (uid) {
            const itemToDelete = items.find(item => item.id === id);
            if (!itemToDelete) return;

            const originalItems = [...items];
            setItems(prevItems => prevItems.filter(item => item.id !== id));
            
            try {
                await firestoreService.deleteClipboardItem(uid, id);
            } catch (error) {
                console.error("Deletion process failed:", error);
                showToast("Couldn't delete item. Restoring.", "error");
                setItems(originalItems);
            }
        } else {
            setLocalItems(prev => prev.filter(item => item.id !== id));
        }
    };

    const handleDeleteConfirmed = async () => {
        if (itemToDelete) {
            await handleDeleteItem(itemToDelete);
        }
        setItemToDelete(null);
    };

    const handleCopy = (item: ClipboardItem) => navigator.clipboard.writeText(stripHtml(item.content));
    
    const handleClearHistory = () => {
        if (currentUser) {
            firestoreService.clearAllItems(currentUser.uid);
        } else {
            setLocalItems([]);
        }
        showToast('Clipboard history cleared.', 'success');
    };
    
    const handleTogglePin = (itemId: string) => {
        const sourceItems = currentUser ? items : localItems;
        const item = sourceItems.find(i => i.id === itemId);
        if (!item) return;
    
        const isCurrentlyPinned = item.pinned_in?.includes('All Items') ?? false;
    
        if (!isCurrentlyPinned) {
            dashboardRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
            setJustPinnedItemId(itemId);
            setTimeout(() => setJustPinnedItemId(null), 1000);
        }
    
        const togglePinStateUpdate = (prevItems: ClipboardItem[]): ClipboardItem[] =>
            prevItems.map(i => {
                if (i.id === itemId) {
                    const newPinnedStatus = isCurrentlyPinned
                        ? i.pinned_in?.filter(cat => cat !== 'All Items')
                        : [...(i.pinned_in || []), 'All Items'];
                    return { ...i, pinned_in: newPinnedStatus };
                }
                return i;
            });
    
        if (currentUser) {
            setItems(togglePinStateUpdate); // Optimistic update
            firestoreService.togglePinInCategory(currentUser.uid, itemId, 'All Items', isCurrentlyPinned)
                .catch((error) => {
                    console.error("Firestore pin update failed:", error);
                    showToast("Failed to sync pin status.", "error");
                });
        } else {
            setLocalItems(togglePinStateUpdate);
        }
    };
    
    const handleSignOut = async () => {
        setIsSigningOut(true);
        try {
            // Clear all local data upon explicit sign-out.
            setLocalItems([]);
            localStorage.clear();
            sessionStorage.clear();
            await authService.signOutUser();
            // The onAuthStateChanged listener will handle resetting the remaining state.
        } catch (error) {
            console.error("Sign out failed:", error);
            showToast("Failed to sign out.", "error");
            setIsSigningOut(false);
        }
    };

    const allCategories = useMemo(() => {
        const customCats = userData?.customCategories?.map((c: CustomCategory) => ({
            name: c.name,
            type: c.name, // Use name as the unique type identifier
        })) || [];
        return [...CATEGORIES, ...customCats];
    }, [userData?.customCategories]);

    const showDummyCategories = isProductTourOpen && displayedItems.length === 0 && productTourStep >= 2 && productTourStep <= 3;
    const showDummyItem = isProductTourOpen && displayedItems.length === 0 && productTourStep === 3;
    const isCategoriesTourStepActive = isProductTourOpen && productTourStep === 2;

    const availableCategories = useMemo(() => {
        if (showDummyCategories) {
            return tourDummyCategories;
        }
    
        const sourceItems = currentUser ? items : localItems;
        if (sourceItems.length === 0) {
             const customCats = userData?.customCategories?.map((c: CustomCategory) => ({ name: c.name, type: c.name })) || [];
             return [CATEGORIES[0], ...customCats];
        }

        const itemTypesInUse = new Set(sourceItems.map(item => item.item_type));
        
        return allCategories.filter(cat => {
            if (cat.type === null) return true; // Always show "All Items"
            const isCustom = !Object.values(ItemType).includes(cat.type as ItemType);
            return itemTypesInUse.has(cat.type) || (isCustom && !items.some(i => i.item_type === cat.type));
        });
    }, [showDummyCategories, currentUser, items, localItems, userData?.customCategories, allCategories]);

    const handleCategoryClick = (categoryType: string | null, index: number) => {
        setActiveFilter(categoryType);
        const buttonElement = categoryButtonRefs.current[index];
        if (buttonElement) {
            buttonElement.scrollIntoView({
                behavior: 'smooth',
                inline: 'center',
                block: 'nearest',
            });
        }
    };

    // --- AI Feature Handlers ---
    const handleAttemptAISearch = () => {
        if (userData?.plan === Plan.FREE) {
            setPaywallModalOpen(true);
        } else {
            setAISearchModalOpen(true);
        }
    };

    const handleAiSearch = async (query: string): Promise<ClipboardItem[]> => {
        const sourceItems = currentUser ? items : localItems;
        if (sourceItems.length === 0) return [];

        try {
            const itemIds = await geminiService.aiSearch(query, sourceItems);
            const foundItems = sourceItems.filter(item => itemIds.includes(item.id));
            const sortedItems = foundItems.sort((a, b) => itemIds.indexOf(a.id) - itemIds.indexOf(b.id));
            return sortedItems;
        } catch (error) {
            showToast(error instanceof Error ? error.message : "AI search failed", "error");
            return [];
        }
    };

    const handleGoToItem = (item: ClipboardItem) => {
        setAISearchModalOpen(false);
        setActiveFilter(null);
        setTimeout(() => {
            const el = document.querySelector(`[data-id="${item.id}"]`);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                const card = el.firstElementChild;
                if (card) {
                    card.classList.add('animate-pulse-glow');
                    setTimeout(() => card.classList.remove('animate-pulse-glow'), 2000);
                }
            }
        }, 100);
    };

    const handleCameraCapture = async (base64Image: string, mimeType: string) => {
        if (userData?.plan === Plan.FREE) {
            setPaywallModalOpen(true);
            return;
        }

        setIsOcrLoading(true);
        try {
            const text = await geminiService.extractTextFromImage(base64Image, mimeType);
            setOcrText(text);
            setTextPreviewModalOpen(true);
        } catch (error) {
            showToast(error instanceof Error ? error.message : "Failed to extract text.", "error");
        } finally {
            setIsOcrLoading(false);
        }
    };

    const handleSaveOcrText = (text: string) => {
        if (text.trim()) {
            handleAddItem(text, 'text', { generateSummary: true });
        }
        setTextPreviewModalOpen(false);
        setOcrText('');
    };

    // --- Custom Category Handlers ---
    const handleAttemptAddCategory = () => {
        if (userData?.plan === Plan.ULTIMATE) {
            setAddCategoryModalOpen(true);
        } else {
            setPaywallModalOpen(true);
        }
    };

    const handleSaveCustomCategory = async (categoryData: Omit<CustomCategory, 'id'>) => {
        if (currentUser) {
            try {
                await firestoreService.addCustomCategory(currentUser.uid, categoryData);
                showToast('Custom category created!', 'success');
                setAddCategoryModalOpen(false);
            } catch (error) {
                console.error("Failed to save custom category", error);
                showToast('Failed to save category.', 'error');
            }
        }
    };

    // --- Subscription Handlers ---
    const handleStartTrial = async () => {
        if (currentUser) {
            await firestoreService.startFreeTrial(currentUser.uid);
            showToast('7-day Pro trial started!', 'success');
        }
    };

    const handleRestorePurchases = async () => {
        if (!currentUser?.email) return;
        showToast('Checking for purchases...');
        try {
            const planInfo = await firestoreService.checkPlanFromSheet(currentUser.email);
            if (planInfo.plan !== Plan.FREE) {
                await firestoreService.updateUserData(currentUser.uid, {
                    plan: planInfo.plan,
                    expires: planInfo.expires ? new Date(planInfo.expires) : null,
                });
                showToast('Purchases restored successfully!', 'success');
            } else {
                showToast('No active purchases found for this account.');
            }
        } catch (error) {
            showToast('Failed to restore purchases.', 'error');
        }
    };

    const handleStartPurchase = (plan: Plan, url: string) => {
        setPurchasePlan(plan);
        setPurchaseStatus('redirecting');
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    const handleToggleExpand = () => {
        if (isExpanded) { 
            dashboardRef.current?.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            setIsExpanded(false);
        } else {
            setIsExpanded(true);
        }
    };

    // --- Product Tour Handlers ---
    const handleTourClose = () => {
        setProductTourOpen(false);
        setTimeout(() => {
            setProductTourRendered(false);
            setProductTourStep(0);
            if (currentUser) {
                firestoreService.updateUserData(currentUser.uid, { hasCompletedProductTour: true });
            }
            localStorage.setItem('hasCompletedProductTour', 'true');
        }, 400); // Corresponds to animation duration
    };
    
    // --- Render Logic ---
    if (authLoading) {
        return <div className="w-screen h-screen flex items-center justify-center bg-background-light dark:bg-dark-background"><Spinner className="w-12 h-12 text-brand-red" /></div>;
    }

    if (isSigningOut) {
        return (
            <div className="w-screen h-screen flex flex-col items-center justify-center bg-background-light dark:bg-dark-background">
                <Spinner className="w-12 h-12 text-brand-red" />
                <p className="mt-4 text-text-secondary dark:text-text-tertiary font-semibold">Signing out...</p>
            </div>
        );
    }

    const planName = {
        [Plan.FREE]: 'Free',
        [Plan.PRO]: 'Pro',
        [Plan.ULTIMATE]: 'Ultimate',
    }[userData?.plan || Plan.FREE];

    const renderDashboard = () => {
        const finalItems = showDummyItem ? [tourDummyItem] : displayedItems;
        const itemsToRender = finalItems.length > 5 && !isExpanded ? finalItems.slice(0, 5) : finalItems;
        
        return (
            <div className="flex flex-col h-full">
                <header className="transform-gpu flex-shrink-0 sticky top-0 bg-background-light/80 dark:bg-dark-background/80 backdrop-blur-sm z-30 px-5 pt-4 pb-4 border-b border-black/5 dark:border-white/10">
                    <div className="flex justify-between items-center h-12 mb-4">
                        <BrandLogo />
                        <div className="flex items-center gap-1 sm:gap-2 tour-step-5-header-actions">
                             <div className="hidden sm:flex items-center gap-2">
                                <span className="font-semibold text-sm text-brand-red">{planName}</span>
                                {userData?.plan !== Plan.ULTIMATE && (
                                    <button onClick={() => setPage('upgrade')} className="py-1 px-3 bg-brand-red/10 text-brand-red font-bold rounded-full transition text-xs hover:bg-brand-red/20">
                                        Upgrade
                                    </button>
                                )}
                            </div>
                            {userData?.plan !== Plan.ULTIMATE && (
                                <button onClick={() => setPage('upgrade')} className="sm:hidden py-1 px-3 bg-brand-red/10 text-brand-red font-bold rounded-full transition text-xs hover:bg-brand-red/20">
                                    Upgrade
                                </button>
                            )}
                            <button onClick={() => setDevicesModalOpen(true)} className="relative p-2 text-text-primary dark:text-white hover:bg-black/5 dark:hover:bg-white/5 rounded-full" aria-label="Manage devices">
                                <DevicesIcon className="w-6 h-6" />
                                {userData?.devices?.length > 0 && (
                                    <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-red text-white text-[10px] font-bold">
                                        {userData.devices.length}
                                    </span>
                                )}
                            </button>
                            <button onClick={() => setPage('settings')} className="p-2 text-text-primary dark:text-white hover:bg-black/5 dark:hover:bg-white/5 rounded-full" aria-label="Open settings">
                                <SettingsIcon className="w-6 h-6" />
                            </button>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 tour-step-1-search">
                        <div className="relative flex-grow">
                            <SearchIcon className="absolute top-1/2 left-3 -translate-y-1/2 w-5 h-5 text-text-tertiary" />
                            <input type="text" placeholder="Filter items by keyword..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full h-11 bg-card-white dark:bg-dark-card rounded-xl pl-10 pr-4 text-sm focus:ring-2 focus:ring-brand-red outline-none transition border border-brand-red/40" />
                        </div>
                        <button onClick={handleAttemptAISearch} className="flex-shrink-0 flex items-center justify-center gap-2 h-11 px-4 bg-card-white dark:bg-dark-card rounded-xl text-sm font-bold text-text-secondary dark:text-text-tertiary hover:bg-gray-100 dark:hover:bg-white/10 transition disabled:opacity-50 disabled:cursor-not-allowed border border-brand-red/40">
                            <AiSearchIcon className="w-5 h-5 text-brand-red" />
                            <span className="hidden sm:inline">AI Search</span>
                        </button>
                    </div>
                </header>

                <main ref={dashboardRef} className="flex-grow overflow-y-auto relative z-10">
                    <div className="px-5">
                        {(availableCategories.length > 1 || showDummyCategories) && (
                             <div className="relative my-4 tour-step-2-categories">
                                <div className={`flex items-center gap-3 overflow-x-auto -mx-5 px-5 ${isCategoriesTourStepActive ? 'py-2' : 'pt-4 pb-6'}`}>
                                    {availableCategories.map((cat, index) => (
                                        <button
                                            key={cat.name}
                                            ref={el => { categoryButtonRefs.current[index] = el; }}
                                            onClick={() => handleCategoryClick(cat.type, index)}
                                            className={`flex-shrink-0 whitespace-nowrap text-sm font-bold py-2 px-4 rounded-xl transition-all duration-300 transform active:scale-95 ${activeFilter === cat.type ? 'bg-brand-red text-white shadow-lg shadow-brand-red/20' : 'bg-card-white dark:bg-dark-card shadow-sm text-text-secondary dark:text-text-tertiary hover:bg-gray-100 dark:hover:bg-white/10'}`}
                                        >{cat.name}</button>
                                    ))}
                                    {currentUser && !isProductTourOpen && (
                                        <button
                                            onClick={handleAttemptAddCategory}
                                            className="flex-shrink-0 flex items-center justify-center w-10 h-10 bg-card-white dark:bg-dark-card rounded-xl shadow-sm hover:bg-gray-100 dark:hover:bg-white/10 transition-transform active:scale-95"
                                            title="Create a new category (Ultimate Feature)"
                                        >
                                            <PlusIcon className="w-5 h-5 text-text-secondary dark:text-text-tertiary" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                        {finalItems.length > 0 ? (
                            <>
                                <motion.div layout className="md:columns-2 lg:columns-3 xl:columns-4 md:gap-4 pb-28">
                                    <AnimatePresence>
                                        {itemsToRender.map((item, index) => (
                                            <motion.div
                                                key={item.id}
                                                layout
                                                transition={{ type: "spring", stiffness: 350, damping: 30 }}
                                                className={`${index === 0 ? 'tour-step-3-item-actions' : ''} break-inside-avoid mb-4`}
                                                data-id={item.id}
                                            >
                                                <ClipboardItemCard
                                                    item={item}
                                                    onDelete={requestDeleteItem}
                                                    onCopy={handleCopy}
                                                    onTogglePin={handleTogglePin}
                                                    isPinned={item.pinned_in?.includes('All Items') ?? false}
                                                    wasJustPinned={item.id === justPinnedItemId}
                                                    onImageClick={setImagePreviewUrl}
                                                    onShowMore={(c, t) => setViewingContent({ content: c, type: t })}
                                                    activeFilter={activeFilter}
                                                    isTourPlaceholder={showDummyItem}
                                                />
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </motion.div>
                                {displayedItems.length > 5 && (
                                    <div className="flex justify-center -mt-20 mb-8 relative z-20">
                                        <button
                                            onClick={handleToggleExpand}
                                            className="py-2 px-6 bg-card-white dark:bg-dark-card shadow-md text-sm font-bold text-text-secondary dark:text-text-tertiary hover:bg-gray-100 dark:hover:bg-white/10 transition-all rounded-full border border-black/5 dark:border-white/10"
                                        >
                                            {isExpanded ? 'See Less' : `See More (${displayedItems.length - 5} hidden)`}
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-center py-20 px-6 flex flex-col items-center">
                                <h3 className="text-xl font-bold text-text-primary dark:text-white">Empty Clipboard</h3>
                                <p className="max-w-md mt-2 text-text-secondary dark:text-text-tertiary">{searchTerm ? `No items found for "${searchTerm}".` : 'Start by copying text, links, or images. They will appear here.'}</p>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        );
    }
    
    return (
        <div className="relative w-screen h-screen bg-background-light dark:bg-dark-background text-text-primary dark:text-white overflow-hidden">
             {/* App / Dashboard View */}
            <div className={`absolute inset-0 transition-opacity duration-500 ${currentUser ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                {currentUser && (
                    <>
                        <div className={`absolute inset-0 transition-opacity duration-300 ${page === 'dashboard' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>{renderDashboard()}</div>
                        <div className={`absolute inset-0 transition-opacity duration-300 ${page === 'settings' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                            <SettingsPage 
                                onBack={() => setPage('dashboard')} 
                                theme={theme} 
                                setTheme={setTheme} 
                                onClearHistory={handleClearHistory} 
                                onShowToast={showToast}
                                currentUser={currentUser}
                                userData={userData}
                                onSignOut={() => handleSignOut()}
                                onManageDevices={() => setDevicesModalOpen(true)}
                                onUpgradePlan={() => setPage('upgrade')}
                                onManageSubscription={() => setManageSubModalOpen(true)}
                            />
                        </div>
                        <div className={`absolute inset-0 transition-opacity duration-300 ${page === 'upgrade' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                           <UpgradePage
                                onBack={() => setPage('dashboard')}
                                currentPlan={userData?.plan || Plan.FREE}
                                currentUser={currentUser}
                                userData={userData}
                                onStartPurchase={handleStartPurchase}
                                onStartTrial={handleStartTrial}
                                onManageSubscription={() => setManageSubModalOpen(true)}
                                onGoToSettings={() => setPage('settings')}
                           />
                        </div>
                    </>
                )}
            </div>

            {/* Onboarding / Landing Page View */}
            <div className={`absolute inset-0 transition-opacity duration-500 ${!currentUser ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                {!currentUser && <OnboardingFlow />}
            </div>
            
            {page === 'dashboard' && currentUser && (
                <button onClick={() => setAddItemModalOpen(true)} className="fixed bottom-6 right-5 w-14 h-14 bg-brand-red rounded-full flex items-center justify-center text-white shadow-[0_4px_12px_rgba(255,92,77,0.3)] transition-transform hover:scale-110 active:scale-95 z-40 tour-step-4-add-item">
                    <PlusIcon className="w-7 h-7" />
                </button>
            )}

            <AddItemModal isOpen={isAddItemModalOpen} onClose={() => setAddItemModalOpen(false)} onAddItem={handleAddItem} onScanWithCamera={() => { setAddItemModalOpen(false); setCameraModalOpen(true); }} />
            <AddCategoryModal isOpen={isAddCategoryModalOpen} onClose={() => setAddCategoryModalOpen(false)} onSave={handleSaveCustomCategory} />
            <CameraCaptureModal isOpen={isCameraModalOpen} onClose={() => setCameraModalOpen(false)} onCapture={handleCameraCapture} />
            <ConfirmationModal isOpen={!!itemToDelete} onClose={() => setItemToDelete(null)} onConfirm={handleDeleteConfirmed} title="Confirm Deletion" message="Are you sure you want to permanently delete this item?" confirmText="Delete" confirmButtonClass="bg-red-600 hover:bg-red-700" />
            <AISearchModal isOpen={isAISearchModalOpen} onClose={() => setAISearchModalOpen(false)} onGoToItem={handleGoToItem} onSearch={handleAiSearch} />
            <TextPreviewModal isOpen={isTextPreviewModalOpen} onClose={() => setTextPreviewModalOpen(false)} initialText={ocrText} onSave={handleSaveOcrText} />
            <ImagePreviewModal isOpen={!!imagePreviewUrl} onClose={() => setImagePreviewUrl(null)} imageUrl={imagePreviewUrl} />
            <TextViewerModal isOpen={viewingContent?.type === 'text'} onClose={() => setViewingContent(null)} content={viewingContent?.content || ''} />
            <CodeViewerModal isOpen={viewingContent?.type === 'code'} onClose={() => setViewingContent(null)} code={viewingContent?.content || ''} />
            <Toast toast={toast} onDismiss={() => setToast(null)} />
            <ManageSubscriptionModal isOpen={isManageSubModalOpen} onClose={() => setManageSubModalOpen(false)} userEmail={currentUser?.email || null} />
            <LimitExceededModal 
                isOpen={isLimitExceededModalOpen} 
                onClose={() => setLimitExceededModalOpen(false)} 
                onUpgrade={() => { setLimitExceededModalOpen(false); setPaywallModalOpen(true); }} 
                limit={10} 
            />
            <DevicesModal
                isOpen={isDevicesModalOpen}
                onClose={() => setDevicesModalOpen(false)}
                devices={userData?.devices || []}
                currentDeviceId={deviceId}
                plan={userData?.plan || Plan.FREE}
                onUpgrade={() => { setDevicesModalOpen(false); setPaywallModalOpen(true); }}
                onRemoveDevice={(id) => firestoreService.removeDevice(currentUser!.uid, id)}
                onRemoveOtherDevices={() => firestoreService.removeOtherDevices(currentUser!.uid, deviceId)}
                onShowToast={showToast}
            />
            <PurchaseFlowModal
                isOpen={!!purchaseStatus}
                status={purchaseStatus}
                plan={purchasePlan}
                onClose={() => setPurchaseStatus(null)}
            />
            <PaywallModal
                isOpen={isPaywallModalOpen}
                onClose={() => setPaywallModalOpen(false)}
                onStartTrial={() => {
                    setPaywallModalOpen(false);
                    handleStartTrial();
                }}
                onRestore={handleRestorePurchases}
            />
            {isProductTourRendered && (
                <ProductTour
                    steps={tourSteps}
                    isOpen={isProductTourOpen}
                    onClose={handleTourClose}
                    currentStep={productTourStep}
                    onNext={() => setProductTourStep(s => s + 1)}
                    onPrev={() => setProductTourStep(s => s - 1)}
                />
            )}
            {isOcrLoading && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex flex-col items-center justify-center">
                    <Spinner className="w-12 h-12 text-brand-red" />
                    <p className="mt-4 text-white font-semibold">Scanning Image...</p>

                </div>
            )}
        </div>
    );
};

export default App;