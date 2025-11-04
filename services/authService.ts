import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    GoogleAuthProvider, 
    signInWithRedirect, 
    OAuthProvider, 
    signOut, 
    sendPasswordResetEmail, 
    onAuthStateChanged,
    User
} from 'firebase/auth';
import { auth } from './firebase';


export const formatAuthError = (errorCode: string): string => {
    switch (errorCode) {
        case 'auth/email-already-in-use':
            return 'Error: This email is already in use. Please sign in or use a different email.';
        case 'auth/invalid-email':
            return 'Error: Please enter a valid email address.';
        case 'auth/weak-password':
            return 'Error: Password is too weak. It should be at least 6 characters long.';
        case 'auth/user-not-found':
            return 'Error: No account found with this email. Please sign up or check for typos.';
        case 'auth/wrong-password':
            return 'Error: Incorrect password. Please try again.';
        case 'auth/invalid-credential': // Catches both wrong-password and user-not-found in newer SDKs
            return 'Error: Invalid email or password. Please check your credentials and try again.';
        case 'auth/too-many-requests':
            return 'Error: Access to this account has been temporarily disabled due to many failed login attempts. You can reset your password or try again later.';
        case 'auth/popup-closed-by-user':
            return 'Sign-in process canceled.';
        case 'auth/account-exists-with-different-credential':
            return 'An account already exists with the same email address but different sign-in credentials. Please sign in using the original method.';
        case 'auth/unauthorized-domain':
            return 'Error: This domain is not authorized for this application. Please contact support.';
        case 'auth/network-request-failed':
            return 'Network error: Please check your internet connection and try again.';
        default:
            console.error(`Unhandled auth error: ${errorCode}`);
            return 'An unexpected error occurred. Please try again.';
    }
};


export const signUpWithEmail = async (email: string, password: string): Promise<{ success: boolean, message: string }> => {
    try {
        await createUserWithEmailAndPassword(auth, email, password);
        // The onAuthStateChanged listener in App.tsx will now handle creating the user document in Firestore.
        return { success: true, message: "Account created successfully!" };
    } catch (error: any) {
        return { success: false, message: formatAuthError(error.code) };
    }
};

export const signInWithEmail = async (email: string, password: string): Promise<{ success: boolean, message: string }> => {
    try {
        await signInWithEmailAndPassword(auth, email, password);
        return { success: true, message: "Signed in successfully." };
    } catch (error: any) {
        return { success: false, message: formatAuthError(error.code) };
    }
};

export const signInWithGoogle = async (): Promise<void> => {
    const provider = new GoogleAuthProvider();
    await signInWithRedirect(auth, provider);
};

export const signInWithApple = async (): Promise<void> => {
    const provider = new OAuthProvider('apple.com');
    await signInWithRedirect(auth, provider);
};


export const signOutUser = async (): Promise<void> => {
    await signOut(auth);
    // The onAuthStateChanged listener in App.tsx handles all state cleanup.
    // Removing window.location.reload() prevents a race condition that was
    // causing the browser tab to crash on sign-out.
};

export const resetPassword = async (email: string): Promise<{ success: boolean, message: string }> => {
    try {
        await sendPasswordResetEmail(auth, email);
        return { success: true, message: "Password reset email sent! Please check your inbox and spam folder." };
    } catch (error: any) {
        return { success: false, message: formatAuthError(error.code) };
    }
};

export const onAuthStateChangedListener = (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, callback);
};