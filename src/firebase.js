// Connects the app to its Firebase project (the Firebase lab pattern).
// This config is not a secret: it only says which project to talk to.
// The Firestore rules (firestore.rules) are what protect the data.

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCscdNWMCtaBlxcBUpXWGBvE39S2xQkl0E",
  authDomain: "fountain-finder-4170.firebaseapp.com",
  projectId: "fountain-finder-4170",
  storageBucket: "fountain-finder-4170.firebasestorage.app",
  messagingSenderId: "211481215279",
  appId: "1:211481215279:web:5574e775facbe61524e1da",
};

const app = initializeApp(firebaseConfig);

// db is the handle every read and write uses.
export const db = getFirestore(app);
