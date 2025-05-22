// services/authService.js
import { auth, db } from "./firebaseConfig";
import { signInWithEmailAndPassword } from "firebase/auth";
import { getDoc, doc } from "firebase/firestore"; // Import Firestore methods

const MY_TEST_USER_EMAIL = process.env.EXPO_PUBLIC_MY_TEST_USER_EMAIL;
const MY_TEST_USER_PASSWORD = process.env.EXPO_PUBLIC_MY_TEST_USER_PASSWORD;

export const testLogin = async () => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      MY_TEST_USER_EMAIL,
      MY_TEST_USER_PASSWORD
    );
    console.log("🔥 Signed in as:", userCredential.user.uid);
  } catch (error) {
    console.error("❌ Error signing in:", error.message);
  }
};

export function getCurrentUser() {
  return auth.currentUser; // Should return the current user after login
}

// check if user is onboarded
export async function isUserOnboarded() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    console.log("❌ Not logged in");
    // Not logged in
    return false;
  }

  const userDocRef = doc(db, "users", currentUser.uid);
  const userDocSnap = await getDoc(userDocRef);

  if (!userDocSnap.exists()) {
    // No doc => definitely not onboarded
    return false;
  }

  const data = userDocSnap.data();
  // Check if user has completed onboarding by entering firstname, lastname, passportCountry
  if (data.firstname && data.lastname && data.passportCountry) {
    return true;
  }
  return false;
}
