import { auth } from "./firebaseConfig";
import { signInWithEmailAndPassword } from "firebase/auth";

export const testLogin = async () => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, "testuser@visaEase.com", "testuser123");
    console.log("🔥 Signed in as:", userCredential.user.uid);
  } catch (error) {
    console.error("❌ Error signing in:", error.message);
  }
};
