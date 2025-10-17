// Firebase bootstrap for the HealthyStart architecture.
// Reads config from Expo extra or EXPO_PUBLIC_* envs and exposes Auth, Firestore, Storage.
import Constants from 'expo-constants';
import { getApps, initializeApp, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, setDoc, Timestamp } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const extra = (Constants.expoConfig as any)?.extra || {};

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || extra.firebaseApiKey,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || extra.firebaseAuthDomain,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || extra.firebaseProjectId,
  storageBucket:
    process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || extra.firebaseStorageBucket,
  messagingSenderId:
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || extra.firebaseMessagingSenderId,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || extra.firebaseAppId,
};

if (!getApps().length) {
  initializeApp(firebaseConfig as any);
}

export const app = getApp();
// Default in-memory persistence (works in RN). You can add RN persistence later.
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Helper: upsert user profile document under users/{uid}/profile/profile
export async function upsertUserProfile(uid: string, data: Record<string, any>) {
  const ref = doc(db, 'users', uid, 'profile', 'profile');
  await setDoc(ref, data, { merge: true });
}

// Helper: create initial profile with email and createdAt
export async function createInitialProfile(uid: string, email: string) {
  await upsertUserProfile(uid, { email, createdAt: Timestamp.now() });
}
