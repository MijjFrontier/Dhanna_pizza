import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { 
  getAuth, 
  Auth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  User 
} from 'firebase/auth';

// Credenciales directas de Firebase para PIZZAS Y PASTAS DHANNA
const firebaseConfig = {
  apiKey: "AIzaSyC25YZaPKvSMSPvzbyz1ES5m8rDNLh1mqI",
  authDomain: "dannapizza.firebaseapp.com",
  projectId: "dannapizza",
  storageBucket: "dannapizza.firebasestorage.app",
  messagingSenderId: "884348089416",
  appId: "1:884348089416:web:8b5602f91fd2c650b8147d"
};

export const isFirebaseConfigured = true;

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;
let googleProvider: GoogleAuthProvider | null = null;

try {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
} catch (error) {
  console.warn('Error inicializando Firebase:', error);
}

export async function loginWithGoogle(): Promise<User | null> {
  if (!auth || !googleProvider) {
    throw new Error('Firebase Auth no está inicializado.');
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function logoutClient(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export { app, db, auth, googleProvider };
