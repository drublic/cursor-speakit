import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCW7DuruF4GGlX_O8dm5XGSwthhBCIZO8Y",
  authDomain: "speakit-replit.firebaseapp.com",
  projectId: "speakit-replit",
  storageBucket: "speakit-replit.firebasestorage.app",
  messagingSenderId: "562882214765",
  appId: "1:562882214765:web:83ab8e049c4c203279f864",
  measurementId: "G-2RXNWLJR20",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
