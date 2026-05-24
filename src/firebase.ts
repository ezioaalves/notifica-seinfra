import { FirebaseOptions, getApps, initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { initializeAuth, getAuth } from 'firebase/auth';
import { getReactNativePersistence } from '@firebase/auth';
import { getStorage } from 'firebase/storage';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// Analytics não é suportado em React Native — intencionalmente omitido.
const firebaseConfig: FirebaseOptions = {
  apiKey: 'AIzaSyDJ2ghj9SWPsF39dzoC_cnDvuFWTR2zNsg',
  authDomain: 'notifica-seinfra.firebaseapp.com',
  projectId: 'notifica-seinfra',
  storageBucket: 'notifica-seinfra.firebasestorage.app',
  messagingSenderId: '1036944057950',
  appId: '1:1036944057950:web:60aa3c8fde91de49de36cf',
};

// Verificar ANTES de inicializar para usar a flag corretamente
const jaInicializado = getApps().length > 0;
const app = jaInicializado ? getApps()[0] : initializeApp(firebaseConfig);

export const db      = getFirestore(app);
export const storage = getStorage(app);

// initializeAuth na primeira execução; getAuth nos hot reloads
export const auth = jaInicializado
  ? getAuth(app)
  : initializeAuth(app, {
      persistence: getReactNativePersistence(ReactNativeAsyncStorage),
    });
