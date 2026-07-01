// services/firebaseConfig.js
import { Platform } from "react-native";
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";                       // new for persistence
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCUgADGOPR863-wG9YcpZ1O71LvkEr9zIY",
  authDomain: "project-visaease.firebaseapp.com",
  projectId: "project-visaease",
  storageBucket: "project-visaease.firebasestorage.app",
  messagingSenderId: "543850490948",
  appId: "1:543850490948:web:9ead1b98f06200c69da011",
  measurementId: "G-QXBV9SZM8L"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

// ✅ Use persistent auth with AsyncStorage on native; browser persistence on web
// (getReactNativePersistence is not available in the Firebase web SDK).
const auth =
  Platform.OS === "web"
    ? getAuth(app)
    : initializeAuth(app, {
        persistence: getReactNativePersistence(ReactNativeAsyncStorage),
      });

export { auth, db, storage };
