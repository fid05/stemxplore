// src/lib/firebase.ts
import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"

const firebaseConfig = {
  apiKey: "AIzaSyBQ53BTQyyKikrM7w0hPwr99Q7bfyRP7L0",
  authDomain: "stemhub-dev.firebaseapp.com",
  projectId: "stemhub-dev",
  storageBucket: "stemhub-dev.firebasestorage.app",
  messagingSenderId: "287265721502",
  appId: "1:287265721502:web:06f6b9f638dcac45acbf8f"
};
const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const firestore = getFirestore(app)
export const storage = getStorage(app)