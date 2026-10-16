import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAkXGKGYmodBrq5JU0k28lKwf7YdRabFeU",
  authDomain: "exactas-map.firebaseapp.com",
  projectId: "exactas-map",
  storageBucket: "exactas-map.firebasestorage.app",
  messagingSenderId: "197564922449",
  appId: "1:197564922449:web:e506899cfbdfde8d4a1670"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
