import { FirebaseOptions, getApps, initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Analytics não é suportado em React Native — intencionalmente omitido.
const firebaseConfig: FirebaseOptions = {
  apiKey: 'AIzaSyDJ2ghj9SWPsF39dzoC_cnDvuFWTR2zNsg',
  authDomain: 'notifica-seinfra.firebaseapp.com',
  projectId: 'notifica-seinfra',
  storageBucket: 'notifica-seinfra.firebasestorage.app',
  messagingSenderId: '1036944057950',
  appId: '1:1036944057950:web:60aa3c8fde91de49de36cf',
};

// Proteção contra re-inicialização em hot reload do Expo
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);
export const auth = getAuth(app);
