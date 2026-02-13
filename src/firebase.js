// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB3NG1oX3x6J1LFx8SW7QBRM9Y8WawZZSQ",
  authDomain: "mentorship-program-mvp.firebaseapp.com",
  projectId: "mentorship-program-mvp",
  storageBucket: "mentorship-program-mvp.firebasestorage.app",
  messagingSenderId: "510994550044",
  appId: "1:510994550044:web:d4de2e675f7e6b6643fed9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);