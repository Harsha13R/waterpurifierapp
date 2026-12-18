
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD6Ms5-WKPe34773xtNBKHyH6Q_mDaHOlg",
  authDomain: "aquapure-ecommerce.firebaseapp.com",
  projectId: "aquapure-ecommerce",
  storageBucket: "aquapure-ecommerce.firebasestorage.app",
  messagingSenderId: "777181700199",
  appId: "1:777181700199:web:ceb7609dc213d4560c74c2",
};

const app = initializeApp(firebaseConfig);

// Firebase Authentication
export const auth = getAuth(app);

// Cloud Firestore
export const db = getFirestore(app);
