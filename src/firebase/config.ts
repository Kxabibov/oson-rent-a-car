import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// Check if we have env variables, otherwise fallback to local/dummy storage
// (allows the app to boot up even before the user puts in their firebase keys)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyD6Q99CZtUbO5DmWzKVwttPXplh-zz6G6E",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "oson-rent-a-car-74829.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "oson-rent-a-car-74829",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "oson-rent-a-car-74829.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1093689210239",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1093689210239:web:4d54044712544df8c3164a",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-S4N9E79PPY"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
