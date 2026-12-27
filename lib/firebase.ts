import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { addDoc, collection, getFirestore, serverTimestamp, type Firestore } from 'firebase/firestore';
import type { OrderPayload } from '@/types';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let cachedDb: Firestore | null = null;

function getDb(): Firestore {
  if (cachedDb) return cachedDb;

  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    throw new Error('Firebase configuration is missing. Check NEXT_PUBLIC_FIREBASE_* env vars.');
  }

  const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  cachedDb = getFirestore(app);
  return cachedDb;
}

export async function submitOrder(payload: OrderPayload): Promise<string> {
  const db = getDb();
  const docRef = await addDoc(collection(db, 'orders'), {
    firstName: payload.firstName.trim(),
    lastName: payload.lastName.trim(),
    phone: payload.phone.trim(),
    address: payload.address.trim(),
    items: payload.items,
    order: JSON.stringify(payload.items),
    total: payload.total,
    paymentMethod: payload.paymentMethod,
    status: payload.status,
    date: serverTimestamp(),
  });
  return docRef.id;
}

export async function subscribeToNewsletter(email: string): Promise<string> {
  const db = getDb();
  const docRef = await addDoc(collection(db, 'newsletter'), {
    email: email.trim().toLowerCase(),
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}
