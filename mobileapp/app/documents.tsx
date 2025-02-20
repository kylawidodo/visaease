import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter, useNavigation } from "expo-router";

const documents = [
  { name: "Passport" },
  { name: "Birth Certificate" },
  { name: "Old Passport" },
  { name: "Proof of Residence" },
  { name: "I-20" },
  { name: "I-94" },
];

export default function DocumentsScreen() {
  const router = useRouter();
  const navigation = useNavigation();

  // Override default back button behavior
  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <TouchableOpacity onPress={() => router.push("/profile")}>
          <Text style={styles.backButtonText}>◀ Back</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  return (
    <View style={styles.container}>
      {documents.map((doc, index) => (
        <TouchableOpacity key={index} style={styles.documentItem}>
          <Text style={styles.documentText}>{doc.name}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#25292e",
    padding: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: "blue",
  },
  documentItem: {
    backgroundColor: "#E0E0E0",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  documentText: {
    fontSize: 16,
  },
});
