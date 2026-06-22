// firebaseConfig.js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyAPbhfPNvo59vR9-iDCLM_uv6juMhCKl8s",
  authDomain: "autobid-875e0.firebaseapp.com",
  projectId: "autobid-875e0",
  storageBucket: "autobid-875e0.firebasestorage.app",
  messagingSenderId: "522479605603",
  appId: "1:522479605603:web:fb563f0b107ca5692d6556",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (e) {
  auth = getAuth(app);
}

const db = getFirestore(app);

export { app, auth, db };