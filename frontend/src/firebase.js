import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBF3trVb7YLfbzr2K67Vn4OuL_z7rS0-jM",
  authDomain: "aichatbot-128ce.firebaseapp.com",
  projectId: "aichatbot-128ce",
  storageBucket: "aichatbot-128ce.firebasestorage.app",
  messagingSenderId: "923685028613",
  appId: "1:923685028613:web:430f17497140b41fb0ed6c"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
