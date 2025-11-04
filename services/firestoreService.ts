



import { db } from './firebase';
import { Device, Plan, ClipboardItem, CustomCategory } from '../types';
import { 
    doc, 
    getDoc, 
    runTransaction, 
    setDoc, 
    updateDoc, 
    collection, 
    onSnapshot, 
    query, 
    orderBy, 
    limit, 
    serverTimestamp, 
    arrayUnion, 
    arrayRemove, 
    getDocs, 
    writeBatch, 
    addDoc, 
    deleteDoc,
    increment,
    Timestamp,
    WriteBatch,
    DocumentData
} from 'firebase/firestore';

// --- User Management ---

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyKpcFHzoQvZxgYjEznxnJvdVGeHbbGyEvpXHh-5EUSXgCR_n6LE5OxzNKVGiKgPJPT3g/exec';


export const checkPlanFromSheet = async (email: string): Promise<{ plan: Plan; expires: string | null; }> => {
    try {
        // Use the 'check' action
        const response = await fetch(`${APPS_SCRIPT_URL}?action=check&email=${encodeURIComponent(email)}`);
        if (!response.ok) throw new Error(`Apps Script request failed with status ${response.status}`);
        
        const result = await response.json();
        if (result.error) throw new Error(result.error);
        
        const plan = (result.plan || 'free').toUpperCase();
        const expires = result.expires || null;
        
        if (plan === Plan.PRO || plan === Plan.ULTIMATE) {
            return { plan: plan as Plan, expires };
        }
        return { plan: Plan.FREE, expires: null };
    } catch (error) {
        console.error("Could not check plan from Google Apps Script, defaulting to FREE.", error);
        return { plan: Plan.FREE, expires: null };
    }
}

export const getUserData = async (uid: string) => {
    const userDocRef = doc(db, 'users', uid);
    const userDocSnap = await getDoc(userDocRef);
    return userDocSnap.exists() ? userDocSnap.data() : null;
};

export const listenToUserData = (uid: string, callback: (data: any | null) => void) => {
    const userDocRef = doc(db, 'users', uid);
    return onSnapshot(userDocRef, (doc) => {
        callback(doc.exists() ? doc.data() : null);
    });
};

export const updateUserData = (uid: string, data: object) => {
    const userDocRef = doc(db, 'users', uid);
    return updateDoc(userDocRef, data);
};

export const startFreeTrial = async (uid: string) => {
    const userRef = doc(db, 'users', uid);
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 7);
    
    await updateDoc(userRef, {
        plan: Plan.PRO,
        trialStartedAt: serverTimestamp(),
        trialEndsAt: trialEndsAt,
        hasUsedTrial: true,
        // Reset trial usage counters
        trialAISearchesUsed: 0,
        trialOCRScansUsed: 0,
    });
};

export const registerDeviceOnLogin = async (uid: string, device: Device, email: string | null): Promise<{ success: boolean; message: string }> => {
    const userDocRef = doc(db, 'users', uid);

    try {
        await runTransaction(db, async (transaction) => {
            const userDoc = await transaction.get(userDocRef);

            if (!userDoc.exists()) {
                // User is signing up for the first time
                const planInfo = await checkPlanFromSheet(email!);
                transaction.set(userDocRef, {
                    email: email,
                    plan: planInfo.plan,
                    expires: planInfo.expires ? new Date(planInfo.expires) : null,
                    devices: [device], // Add the first device
                    created_at: serverTimestamp(),
                    hasUsedTrial: false,
                    hasCompletedProductTour: false,
                    seen_tips: [],
                    customCategories: [],
                });
            } else {
                // User already exists, update their device list
                const userData = userDoc.data();
                if (!userData) throw new Error("User data is missing during transaction.");

                const devices: Device[] = Array.isArray(userData.devices) ? userData.devices : [];
                const plan: Plan = userData.plan || Plan.FREE;
                const deviceLimit = { [Plan.FREE]: 1, [Plan.PRO]: 2, [Plan.ULTIMATE]: Infinity }[plan];

                const isExistingDeviceById = devices.some(d => d.id === device.id);
                
                if (isExistingDeviceById) {
                    // Device is recognized by ID. Just update its entry to refresh last_seen.
                    const updatedDevices = devices.map(d => d.id === device.id ? device : d);
                    transaction.update(userDocRef, { devices: updatedDevices });
                } else {
                    // New device ID. Check if it's a returning device by name (e.g. cleared local storage).
                    const sameNameDeviceIndex = devices.findIndex(d => d.name === device.name);
                    
                    if (sameNameDeviceIndex > -1) {
                        // It's the same device/browser, but with a new ID.
                        // Replace the old entry with this new one, preserving the device count.
                        devices[sameNameDeviceIndex] = device;
                        transaction.update(userDocRef, { devices: devices });
                    } else {
                        // It's a genuinely new device. Check limit before adding.
                        if (devices.length >= deviceLimit) {
                            throw new Error('Device limit reached for the current plan.');
                        }
                        // Add the new device to the array.
                        const updatedDevices = [...devices, device];
                        transaction.update(userDocRef, { devices: updatedDevices });
                    }
                }
            }
        });
        return { success: true, message: "Device registered." };
    } catch (error: any) {
        console.error("Device registration failed:", error);
        return { success: false, message: error.message };
    }
};

export const markTipAsSeen = async (uid: string, tipId: string) => {
    const userDocRef = doc(db, 'users', uid);
    await updateDoc(userDocRef, {
        seen_tips: arrayUnion(tipId)
    });
};

export const incrementTrialUsage = async (uid: string, field: 'trialAISearchesUsed' | 'trialOCRScansUsed') => {
    const userDocRef = doc(db, 'users', uid);
    await updateDoc(userDocRef, {
        [field]: increment(1)
    });
};

export const removeDevice = async (uid: string, deviceId: string): Promise<void> => {
    const userDocRef = doc(db, 'users', uid);
    await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userDocRef);
        if (!userDoc.exists()) return;

        const userData = userDoc.data();
        const devices: Device[] = userData?.devices || [];
        const updatedDevices = devices.filter(d => d.id !== deviceId);
        
        transaction.update(userDocRef, { devices: updatedDevices });
    });
};

export const removeOtherDevices = async (uid: string, currentDeviceId: string): Promise<void> => {
    const userDocRef = doc(db, 'users', uid);
    await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userDocRef);
        if (!userDoc.exists()) return;

        const userData = userDoc.data();
        const devices: Device[] = userData?.devices || [];
        const updatedDevices = devices.filter(d => d.id === currentDeviceId);
        
        transaction.update(userDocRef, { devices: updatedDevices });
    });
};

// --- Custom Category Management ---

export const addCustomCategory = async (uid: string, category: Omit<CustomCategory, 'id'>): Promise<void> => {
    const userDocRef = doc(db, 'users', uid);
    const newCategory: CustomCategory = {
        id: crypto.randomUUID(),
        ...category
    };
    await updateDoc(userDocRef, {
        customCategories: arrayUnion(newCategory)
    });
};

export const updateCustomCategory = async (uid: string, updatedCategory: CustomCategory): Promise<void> => {
    const userDocRef = doc(db, 'users', uid);
    await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userDocRef);
        if (!userDoc.exists()) throw new Error("User document not found.");

        const data = userDoc.data();
        const categories: CustomCategory[] = data.customCategories || [];
        const updatedCategories = categories.map(cat => cat.id === updatedCategory.id ? updatedCategory : cat);
        
        transaction.update(userDocRef, { customCategories: updatedCategories });
    });
};

export const deleteCustomCategory = async (uid: string, categoryId: string): Promise<void> => {
    const userDocRef = doc(db, 'users', uid);
    await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userDocRef);
        if (!userDoc.exists()) throw new Error("User document not found.");

        const data = userDoc.data();
        const categories: CustomCategory[] = data.customCategories || [];
        const updatedCategories = categories.filter(cat => cat.id !== categoryId);
        
        transaction.update(userDocRef, { customCategories: updatedCategories });
    });
};


// --- Clipboard Management ---

export const listenToClipboard = (uid: string, callback: (items: ClipboardItem[]) => void) => {
    const clipboardCollectionRef = collection(db, 'users', uid, 'clipboard');
    const q = query(clipboardCollectionRef, orderBy('copied_at', 'desc'), limit(100));

    return onSnapshot(q, (querySnapshot) => {
        const items = querySnapshot.docs.map(doc => {
            // FIX: Explicitly type doc.data() to resolve type inference issues within the onSnapshot listener.
            const data = doc.data() as DocumentData;
            return {
                id: doc.id,
                ...data,
                copied_at: (data.copied_at as Timestamp)?.toDate(),
            } as ClipboardItem;
        });
        callback(items);
    });
};

export const getClipboardItems = async (uid: string): Promise<ClipboardItem[]> => {
    const clipboardCollectionRef = collection(db, 'users', uid, 'clipboard');
    const q = query(clipboardCollectionRef, orderBy('copied_at', 'desc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            copied_at: (data.copied_at as Timestamp).toDate(),
        } as ClipboardItem;
    });
};

export const addClipboardItem = async (uid: string, itemData: Omit<ClipboardItem, 'id'>): Promise<string> => {
    const clipboardCollectionRef = collection(db, 'users', uid, 'clipboard');
    const docRef = await addDoc(clipboardCollectionRef, itemData);
    return docRef.id;
};

export const deleteClipboardItem = async (uid: string, itemId: string) => {
    const itemDocRef = doc(db, 'users', uid, 'clipboard', itemId);
    await deleteDoc(itemDocRef);
};

export const clearAllItems = async (uid: string): Promise<void> => {
    const clipboardCollectionRef = collection(db, 'users', uid, 'clipboard');
    // FIX: Use getDocs to fetch all documents in a collection, not getDoc.
    const querySnapshot = await getDocs(clipboardCollectionRef);
    
    const batch: WriteBatch = writeBatch(db);
    querySnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
    });
    
    await batch.commit();
};

export const togglePinInCategory = async (uid: string, itemId: string, categoryName: string, isCurrentlyPinned: boolean): Promise<void> => {
    const itemDocRef = doc(db, 'users', uid, 'clipboard', itemId);
    try {
        await runTransaction(db, async (transaction) => {
            const itemDoc = await transaction.get(itemDocRef);

            // If the document doesn't exist, do nothing. This handles the race condition gracefully.
            if (!itemDoc.exists()) {
                return; 
            }

            // If the document exists, perform the update.
            transaction.update(itemDocRef, {
                pinned_in: isCurrentlyPinned 
                    ? arrayRemove(categoryName) 
                    : arrayUnion(categoryName)
            });
        });
    } catch (error) {
        // Log errors that might occur during the transaction itself (e.g., network issues, contention).
        console.error("Failed to toggle pin status in transaction:", error);
    }
};
