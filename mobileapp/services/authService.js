import { auth } from "./firebaseConfig";
import { signInWithEmailAndPassword } from "firebase/auth";

const MY_TEST_USER_EMAIL = process.env.EXPO_PUBLIC_MY_TEST_USER_EMAIL;
const MY_TEST_USER_PASSWORD = process.env.EXPO_PUBLIC_MY_TEST_USER_PASSWORD;

export const testLogin = async () => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, MY_TEST_USER_EMAIL, MY_TEST_USER_PASSWORD);
    console.log("🔥 Signed in as:", userCredential.user.uid);
  } catch (error) {
    console.error("❌ Error signing in:", error.message);
  }
};

export function getCurrentUser() {
  return auth.currentUser; // Should return the current user after login
}