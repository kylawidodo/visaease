"use client";
import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
  Image,
} from "react-native";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../services/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { isUserOnboarded, getCurrentUser } from "../services/authService";
import { Ionicons } from '@expo/vector-icons';

export default function Index() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [passwordValidation, setPasswordValidation] = useState({
    minLength: false,
    hasNumber: false,
    hasCapital: false,
    isValid: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const router = useRouter();

  // Check if user is already logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // User is signed in
        const onboarded = await isUserOnboarded();
        if (onboarded) {
          router.replace("/(tabs)/applications");
        } else {
          router.replace("/onboarding");
        }
      }
      // If user is null, they're not logged in
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [router]);


  // Clear errors when switching between login and signup
  useEffect(() => {
    setEmailError("");
    setPasswordError("");
    setConfirmPasswordError("");
    setPassword("");
    setConfirmPassword("");
    // Reset password validation status when switching forms
    setPasswordValidation({
      minLength: false,
      hasNumber: false,
      hasCapital: false,
      isValid: false,
    });
  }, [isSignUp]);

  // Email validation
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      setEmailError("Email is required");
      return false;
    } else if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address");
      return false;
    } else {
      setEmailError("");
      return true;
    }
  };

  // Password validation
  const validatePassword = (password: string) => {
    const errors: string[] = [];
    const validationStatus = {
      minLength: false,
      hasNumber: false,
      hasCapital: false,
      isValid: false,
    };

    if (!password) {
      // No password entered, return default status and set required error
      setPasswordError("Password is required");
      return validationStatus;
    }

    if (isSignUp) {
      // Check minimum length
      if (password.length >= 8) {
        validationStatus.minLength = true;
      }

      // Check for a number
      if (/\d/.test(password)) {
        validationStatus.hasNumber = true;
      }

      // Check for a capital letter
      if (/[A-Z]/.test(password)) {
        validationStatus.hasCapital = true;
      }

      // Determine overall validity for signup
      validationStatus.isValid = validationStatus.minLength && validationStatus.hasNumber && validationStatus.hasCapital;

      // Clear password error during signup as requirements are shown below
      setPasswordError("");

      return validationStatus;
    } else {
      // For login, only check if a password is provided
      if (password) {
        validationStatus.isValid = true;
        setPasswordError("");
      } else {
         setPasswordError("Password is required");
      }
      return validationStatus;
    }
  };

  // Confirm password validation
  const validateConfirmPassword = (password: string, confirmPassword: string) => {
    if (isSignUp && !confirmPassword) {
      setConfirmPasswordError("Please confirm your password");
      return false;
    } else if (isSignUp && password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match");
      return false;
    } else {
      setConfirmPasswordError("");
      return true;
    }
  };

  // Input field focus/blur handlers to validate on change
  const handleEmailBlur = () => {
    validateEmail(email);
  };

  const handlePasswordBlur = () => {
    validatePassword(password);
  };

  const handleConfirmPasswordBlur = () => {
    validateConfirmPassword(password, confirmPassword);
  };

  const handleForgotPassword = async () => {
    if (!validateEmail(email)) {
      Alert.alert("Email Required", "Please enter a valid email address to reset your password.");
      return;
    }

    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      Alert.alert(
        "Password Reset Email Sent",
        "Please check your inbox and follow the instructions to reset your password."
      );
    } catch (err) {
      Alert.alert(
        "Reset Error",
        "There was a problem sending the password reset email. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);
    const isConfirmPasswordValid = validateConfirmPassword(password, confirmPassword);

    return isEmailValid && isPasswordValid && (isSignUp ? isConfirmPasswordValid : true);
  };

  const handleAuthAction = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      
      // Save login state persistently
      await AsyncStorage.setItem("isLoggedIn", "true");
      
      // Check if user is onboarded
      const onboarded = await isUserOnboarded();
      if (!onboarded) {
        router.replace("/onboarding");
      } else {
        router.replace("/(tabs)/applications");
      }
    } catch (err: any) {
      // Provide user-friendly error messages
      let errorMessage = err.message;
      
      if (errorMessage.includes("auth/invalid-email")) {
        setEmailError("Please enter a valid email address");
      } else if (errorMessage.includes("auth/user-not-found")) {
        setEmailError("No account found with this email");
      } else if (errorMessage.includes("auth/wrong-password")) {
        setPasswordError("Incorrect password");
      } else if (errorMessage.includes("auth/email-already-in-use")) {
        setEmailError("This email is already registered");
      } else if (errorMessage.includes("auth/weak-password")) {
        setPasswordError("Password is too weak");
      } else if (errorMessage.includes("auth/network-request-failed")) {
        Alert.alert("Connection Error", "Please check your internet connection and try again.");
      } else {
        Alert.alert("Authentication Error", errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollView}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            <Image
              source={require("../assets/images/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
            <View style={styles.formContainer}>
              <Text style={styles.header}>
                {isSignUp ? "Create Account" : "Login"}
              </Text>

              <View style={styles.inputWrapper}>
                <Text style={styles.inputLabel}>Email Address</Text>
                <TextInput
                  style={[styles.input, emailError ? styles.inputError : null]}
                  placeholder="Enter your email"
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={setEmail}
                  onBlur={handleEmailBlur}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
                {isSignUp && !emailError && (
                  <Text style={styles.helperText}>
                    Enter a valid email address you can access
                  </Text>
                )}
              </View>

              <View style={styles.inputWrapper}>
                <Text style={styles.inputLabel}>Password</Text>
                <View style={styles.passwordInputContainer}>
                  <TextInput
                    style={[styles.input, passwordError ? styles.inputError : null, styles.passwordTextInput]}
                    placeholder="Enter your password"
                    placeholderTextColor="#999"
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      setPasswordValidation(validatePassword(text));
                    }}
                    onBlur={() => {
                      handlePasswordBlur();
                      setIsPasswordFocused(false);
                    }}
                    onFocus={() => setIsPasswordFocused(true)}
                    secureTextEntry={!showPassword}
                  />
                  {isSignUp && (
                    <TouchableOpacity
                      style={styles.passwordToggle}
                      onPress={() => setShowPassword(!showPassword)}
                    >
                      <Ionicons
                        name={showPassword ? "eye-off" : "eye"}
                        size={20}
                        color="#666"
                      />
                    </TouchableOpacity>
                  )}
                </View>
                {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}

                {isSignUp && isPasswordFocused && !passwordValidation.isValid && (
                  <View style={styles.passwordRequirements}>
                    <Text style={styles.requirementItem}>
                      <Ionicons name={passwordValidation.minLength ? "checkmark-circle" : "checkmark-circle-outline"} size={16} color={passwordValidation.minLength ? "green" : "red"} /> At least 8 characters
                    </Text>
                    <Text style={styles.requirementItem}>
                      <Ionicons name={passwordValidation.hasNumber ? "checkmark-circle" : "checkmark-circle-outline"} size={16} color={passwordValidation.hasNumber ? "green" : "red"} /> Include a number
                    </Text>
                    <Text style={styles.requirementItem}>
                      <Ionicons name={passwordValidation.hasCapital ? "checkmark-circle" : "checkmark-circle-outline"} size={16} color={passwordValidation.hasCapital ? "green" : "red"} /> Include a capital letter
                    </Text>
                  </View>
                )}
              </View>

              {isSignUp && (
                <View style={styles.inputWrapper}>
                  <Text style={styles.inputLabel}>Confirm Password</Text>
                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      style={[styles.input, confirmPasswordError ? styles.inputError : null, styles.passwordTextInput]}
                      placeholder="Confirm your password"
                      placeholderTextColor="#999"
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      onBlur={handleConfirmPasswordBlur}
                      secureTextEntry={!showConfirmPassword}
                    />
                    {isSignUp && (
                      <TouchableOpacity
                        style={styles.passwordToggle}
                        onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        <Ionicons
                          name={showConfirmPassword ? "eye-off" : "eye"}
                          size={20}
                          color="#666"
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                  {confirmPasswordError ? (
                    <Text style={styles.errorText}>{confirmPasswordError}</Text>
                  ) : null}
                </View>
              )}

              {!isSignUp && (
                <TouchableOpacity 
                  style={styles.forgotPasswordContainer}
                  onPress={handleForgotPassword}
                >
                  <Text style={styles.forgotPasswordText}>Forgot password?</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[
                  styles.button,
                  isLoading ? styles.buttonDisabled : null
                ]}
                onPress={handleAuthAction}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.buttonText}>
                    {isSignUp ? "Sign Up" : "Login"}
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={() => setIsSignUp(!isSignUp)}
                style={styles.switchContainer}
              >
                <Text style={styles.linkText}>
                  {isSignUp
                    ? "Already have an account? Log In"
                    : "Need an account? Sign Up"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fffff0",
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollView: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 50,
    color: "#333",
  },

  formContainer: {
    width: "100%",
    backgroundColor: "#F9F9F9",
    padding: 24,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 20,
    textAlign: "center",
    color: "#333",
  },
  inputWrapper: {
    width: "100%",
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 6,
    color: "#333",
  },
  input: {
    width: "100%",
    backgroundColor: "#F0F0F0",
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    fontSize: 16,
  },
  inputError: {
    borderColor: "#FF3B30",
    backgroundColor: "#FFEEEE",
  },
  errorText: {
    color: "#FF3B30",
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  helperText: {
    color: "#666",
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  forgotPasswordContainer: {
    alignSelf: "flex-end",
    marginBottom: 20,
    marginTop: -10,
  },
  forgotPasswordText: {
    color: "#4285F4",
    fontSize: 14,
  },
  button: {
    backgroundColor: "#4285F4",
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
    elevation: 2,
  },
  buttonDisabled: {
    backgroundColor: "#A0A0A0",
    opacity: 0.7,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },
  switchContainer: {
    marginTop: 24,
    alignItems: "center",
  },
  linkText: {
    color: "#4285F4",
    fontSize: 16,
  },
  logo: {
    width: 250,
    height: 150,
    marginBottom: 20,
    marginRight: 20,
  },
  passwordRequirements: {
    marginTop: 10,
    paddingLeft: 5,
  },
  requirementItem: {
    fontSize: 12,
    color: "#666",
    marginBottom: 3,
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: "#F0F0F0",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    position: 'relative',
  },
  passwordTextInput: {
    flex: 1,
    padding: 14,
    paddingRight: 40,
    fontSize: 16,
  },
  passwordToggle: {
    padding: 10,
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
});
