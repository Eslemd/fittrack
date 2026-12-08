import {
  initializeAuth,
  getAuth,
  // @ts-expect-error Metro, tarayıcı tiplerinde tanımlanmayan yerel Firebase Auth dışa aktarımını kullanır.
  getReactNativePersistence,
} from 'firebase/auth';

import { getFirestore } from 'firebase/firestore';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { app } from './firebaseApp';

let auth;

try {
  auth = initializeAuth(app, {
    persistence:
      getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  if (error.code === 'auth/already-initialized') {
    auth = getAuth(app);
  } else {
    throw error;
  }
}

const db = getFirestore(app);

export { auth, db };
