import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  onAuthStateChanged,
  User,
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously
} from "firebase/auth";
import { 
  getFirestore, 
  initializeFirestore,
  doc, 
  setDoc, 
  getDoc, 
  updateDoc 
} from "firebase/firestore";

// Config parsed from firebase-applet-config.json (statically embedded for easy loading)
const firebaseConfig = {
  projectId: "gen-lang-client-0666406877",
  appId: "1:1032307344537:web:3c6f1079d06f29eb0fa408",
  apiKey: "AIzaSyDbh5NSDENZT7ru8qM1hpK-657IhE66Rdo",
  authDomain: "gen-lang-client-0666406877.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-e535aa55-bcbe-426b-a944-c8e96a07c94e",
  storageBucket: "gen-lang-client-0666406877.firebasestorage.app",
  messagingSenderId: "1032307344537",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Use initializeFirestore with experimentalForceLongPolling to prevent iframe connection blockages
let tempDb;
try {
  tempDb = initializeFirestore(app, {
    experimentalForceLongPolling: true,
  }, firebaseConfig.firestoreDatabaseId);
} catch (e) {
  console.warn("initializeFirestore failed, using default getFirestore configuration:", e);
  tempDb = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}
export const db = tempDb;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  onAuthStateChanged,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously
};
export type { User };
