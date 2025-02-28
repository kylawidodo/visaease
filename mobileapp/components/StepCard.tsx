// components/StepCard.tsx
import {
  View,
  Text,
  Image,
  Button,
  StyleSheet,
  Linking,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { StepCardProps } from "@/types/StepCardProps";
import React, { useState, useRef } from "react";
import { useRouter } from "expo-router";
import DocumentUploader from "./DocumentUploader";

export default function StepCard({
  completed,
  title,
  subtitle,
  downloadLink,
  visitLink,
  upload,
  dropdown,
  onContinue,
  onDownload,
  onLink,
  onUpload,
  applicationId,
  stepIndex,
  uploadedDocs = [],
}: StepCardProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedDropdown, setSelectedDropdown] = useState<string>("");
  const docUploaderRef = useRef<any>(null);
  const router = useRouter();

  // helper function to open doc viewer if doc exists
  const handleViewPress = () => {
    // If you have multiple docs, you could decide which to view here
    // For now, assume first doc is the relevant one
    const docUrl = uploadedDocs[0];
    router.push({
      pathname: "/document-viewer",
      params: {
        applicationId,
        stepIndex,
        docKey: upload,
        documentName: upload,
      },
    });
  };

  //console.log({ title, subtitle, download, downloadLink, continueStep });
  return (
    <View
      style={[
        styles.container,
        { minHeight: isDropdownOpen ? "auto" : undefined },
      ]}
    >
      {/* title */}
      <Text style={styles.title}>{title}</Text>

      {/* subtitle */}
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

      {/* download link */}
      {downloadLink && (
        <Button
          title="Download"
          onPress={() =>
            Linking.openURL(downloadLink!).catch((err) =>
              console.error("Failed to open the link:", err)
            )
          }
        />
      )}

      {/* web link */}
      {visitLink && (
        <Button
          title="Link to site"
          onPress={() =>
            Linking.openURL(visitLink!).catch((err) =>
              console.error("Failed to open the link:", err)
            )
          }
        />
      )}

      {/* dropdown button*/}
      {dropdown && (
        <TouchableOpacity
          style={styles.dropdownButton}
          onPress={() => setIsDropdownOpen(!isDropdownOpen)}
        >
          <Text style={styles.dropdownButtonText}>
            {selectedDropdown || "Make a Selection"}
          </Text>
        </TouchableOpacity>
      )}

      {isDropdownOpen && (
        <View style={[styles.dropdownList]}>
          <ScrollView style={styles.scrollView}>
            {dropdown!.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.dropdownItem}
                onPress={() => {
                  setSelectedDropdown(item);
                  setIsDropdownOpen(!isDropdownOpen);
                }}
              >
                <Text>{item}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Upload or View button */}
      {upload && (
        <>
          {uploadedDocs.length > 0 ? (
            // "View" if a document has already been uploaded
            <TouchableOpacity style={styles.viewButton} onPress={handleViewPress}>
              <Text style={styles.statusText}>View {upload}</Text>
            </TouchableOpacity>
          ) : (
            // "Upload" if no doc yet
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={() => docUploaderRef.current?.selectDocument()}
            >
              <Text style={styles.uploadText}>Upload {upload}</Text>
            </TouchableOpacity>
          )}
        </>
      )}

      {/* Render the DocumentUploader but hide its own button */}
      <DocumentUploader
        ref={docUploaderRef}
        applicationId={applicationId}
        stepIndex={stepIndex}
        docName={upload}
        documentType={upload || ""}
        hideDefaultButton
      />

      {/* continue button, if no upload */}
      {onContinue && (
        <Button
          title={completed ? "Mark as Incomplete" : "Mark as Completed"}
          onPress={() => {
            //console.log("Step completed!"); // Additional logic (optional)
            onContinue!(); // Ensure the onContinue function is called
          }}
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "flex-start",
    justifyContent: "flex-start",

    position: "relative",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 14,
  },
  dropdownButton: {
    backgroundColor: "#F0F0F0",
    width: "100%", // Width should occupy the full width
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    marginBottom: 10,
    marginTop: 10,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownList: {
    position: "absolute",
    width: "100%", // Make the dropdown fill the width of the container
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    maxHeight: 100,
    zIndex: 1000,
    elevation: 5, // Add elevation for Android to enhance visibility
    marginTop: 95, // Add some margin to separate the dropdown from the button
  },
  scrollView: {
    maxHeight: 100,
    // Limit the height of the dropdown list to ensure scrolling
  },
  dropdownItem: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  dropdownItemText: {
    fontSize: 17,
    color: "#333",
    padding: 8, // Add some padding for touch targets
    flexDirection: "row",
    alignItems: "center",
  },
  /* "View" button style from documents.tsx => backgroundColor: #32CD32 */
  viewButton: {
    backgroundColor: "#32CD32",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 5,
  },
  statusText: {
    color: "#fff",
    fontSize: 16,
  },

  /* "Upload" button style from DocumentUploader => backgroundColor: #D3D3D3 */
  uploadButton: {
    backgroundColor: "#D3D3D3",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 5,
  },
  uploadText: {
    color: "#000",
    fontSize: 16,
  },
});
