import { auth } from "./firebaseConfig";
import { signInWithEmailAndPassword } from "firebase/auth";
import { MY_TEST_USER_EMAIL, MY_TEST_USER_PASSWORD } from "@env";

export const testLogin = async () => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, MY_TEST_USER_EMAIL, MY_TEST_USER_PASSWORD);
    console.log("🔥 Signed in as:", userCredential.user.uid);
  } catch (error) {
    console.error("❌ Error signing in:", error.message);
    console.error("❌ Error signing in as:", userCredential.user.uid);
  }
};

export function getCurrentUser() {
  return auth.currentUser; // Should return the current user after login
}