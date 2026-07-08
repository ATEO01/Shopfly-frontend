//ce fichier est comme la carte d'identité de mon application aupres de firebase

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
//import { getAnalytics } from "firebase/analytics";
import {getAuth} from "firebase/auth";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCDxXOXX3ttTXxlv9YfilmJIW1AVaXmhsM",
  authDomain: "e-commerce-f9c51.firebaseapp.com",
  projectId: "e-commerce-f9c51",
  storageBucket: "e-commerce-f9c51.firebasestorage.app",
  messagingSenderId: "954822087168",
  appId: "1:954822087168:web:0a49ff9add0828a0937ee5",
  measurementId: "G-C3GS3RQ6QH"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);
//const analytics = getAnalytics(app);
export const authFirebase = getAuth(app);
export const apiKey = firebaseConfig.apiKey