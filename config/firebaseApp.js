import { getApp, getApps, initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'KENDI_API_KEY_DEGERINIZ',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'KENDI_AUTH_DOMAIN_DEGERINIZ',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'KENDI_PROJECT_ID_DEGERINIZ',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'KENDI_STORAGE_BUCKET_DEGERINIZ',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || 'KENDI_SENDER_ID_DEGERINIZ',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || 'KENDI_APP_ID_DEGERINIZ',
};

export const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);
