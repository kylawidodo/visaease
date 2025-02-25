import React, { useState, useEffect, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useNavigation, usePathname } from "expo-router";
import DocumentUploader from "../components/DocumentUploader";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import { getCurrentUser } from "../services/authService";

// List of supported documents
const documents = [
  { name: "Passport", key: "passportImage" },
  { name: "Birth Certificate", key: "birthCertificateImage" },
  { name: "Old Passport", key: "oldPassportImage" },
  { name: "Proof of Residence", key: "residenceProofImage" },
  { name: "I-20", key: "i20Image" },
  { name: "I-94", key: "i94Image" },
];

export default function DocumentsScreen() {
  const [documentImages, setDocumentImages] = useState<{ [key: string]: string | null }>({});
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

  // Load all documents from FIREBASE
  useFocusEffect(
    useCallback(() => {
      const loadImagesFromFirestore = async () => {
        const user = getCurrentUser();
        if (!user) return;

        let storedImages: { [key: string]: string | null } = {};
        for (const docObj of documents) {
          const docRef = doc(db, `users/${user.uid}/documents`, docObj.key);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            storedImages[docObj.key] = docSnap.data().url;
          } else {
            storedImages[docObj.key] = null;
          }
        }
        setDocumentImages(storedImages);
      };
      loadImagesFromFirestore();
    }, [])
  );

  // Updates state when a document is uploaded
  const handleUpload = (docKey: string, uri: string) => {
    setDocumentImages((prev) => ({ ...prev, [docKey]: uri }));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 50 }}>
      {documents.map((doc, index) => {
        const isUploaded = documentImages[doc.key] !== null;
        return (
          <View key={index} style={styles.documentRow}>
            <Text style={styles.documentText}>{doc.name}</Text>

            {!isUploaded ? (
              <DocumentUploader
                documentType={doc.key}
                onUpload={(uri) => handleUpload(doc.key, uri)}
              />
            ) : (
              <TouchableOpacity
                style={styles.viewButton}
                onPress={() =>
                  router.push({
                    pathname: "/document-viewer",
                    params: { imageUri: documentImages[doc.key], documentName: doc.name, docKey: doc.key },
                  })
                }
              >
                <Text style={styles.statusText}>View</Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}
    </ScrollView>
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
  documentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#E0E0E0",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  documentText: {
    fontSize: 16,
    flex: 1,
  },
  viewButton: {
    backgroundColor: "#32CD32",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  statusText: {
    color: "#fff",
    fontSize: 14,
  },
});


