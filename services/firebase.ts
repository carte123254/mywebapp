import { initializeApp, getApps, getApp } from "firebase/app";

// Add side-effect imports to ensure Firebase components are registered
// within this module's scope before their respective services are initialized.
import 'firebase/auth';
import 'firebase/firestore';
import 'firebase/storage';

import { getAuth, setPersistence, browserSessionPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAU0YxdKpLb94iT06fBlUzMq4YqTFg0QUE",
  authDomain: "clipboard-ai-9b267.firebaseapp.com",
  projectId: "clipboard-ai-9b267",
  storageBucket: "clipboard-ai-9b267.appspot.com",
  messagingSenderId: "971926718095",
  appId: "1:971926718095:web:957ca32189a914fdeb92fa",
  measurementId: "G-2JGQXN3Y00"
};

// Initialize Firebase App if it hasn't been already, and get the app instance.
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize services by explicitly passing the app instance.
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// In sandboxed environments like AI Studio, the default persistence (localStorage)
// can be restricted, preventing authentication from completing. Switching to
// session persistence can resolve this by using sessionStorage, which is often
// less restricted in iframes.
setPersistence(auth, browserSessionPersistence)
  .catch((error) => {
    console.error("Firebase Auth: Could not set session persistence.", error.message);
  });
