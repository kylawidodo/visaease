// components/StepCard.tsx
import {
  View,
  Text,
  StyleSheet,
  Linking,
  ScrollView,
  Button,
  TouchableOpacity,
  Alert,
} from "react-native";
import { StepCardProps } from "@/types/StepCardProps";
import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "expo-router";
import DocumentUploader from "./DocumentUploader";
import { Ionicons, AntDesign } from "@expo/vector-icons";
import { documentNameMap } from "../utils/documentNames";
import { Platform } from "react-native";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";

export default function StepCard({
  completed,
  title,
  subtitle,
  subtitleComponent,
  downloadLink,
  visitLink,
  upload,
  dropdown,
  onContinue,
  onDownload,
  onLink,
  onUpload,
  onDropdownSelect,
  applicationId,
  stepIndex,
  visible,
  childSteps,
  dropdownResponse,
  uploadedDocs = [],
}: StepCardProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedDropdown, setSelectedDropdown] = useState<string>(
    dropdownResponse || ""
  );
  const docUploaderRef = useRef<any>(null);
  const router = useRouter();
  const displayUploadName = upload ? documentNameMap[upload] || upload : "";

  useEffect(() => {
    if (dropdownResponse !== selectedDropdown) {
      setSelectedDropdown(dropdownResponse || "");
    }
  }, [dropdownResponse]);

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
        documentName: displayUploadName,
      },
    });
  };

  const handleLinkPress = (url: string) => {
    Linking.openURL(url).catch((err) =>
      console.error("Failed to open the link:", err)
    );
    onContinue!(); // Call onContinue after attempting to open the link
  };

  const handleUploadComplete = () => {
    if (onContinue) onContinue(true);
  };

  const handleDownload = async (url: string) => {
    if (Platform.OS === "ios") {
      console.log("Downloading on iOS...");
      const fileName = url.split("/").pop() || "downloadedFile.pdf";

      const targetUri = FileSystem.documentDirectory + fileName;

      try {
        await FileSystem.downloadAsync(url, targetUri);

        console.log("File downloaded to:", targetUri);

        const imageFileExts = ["jpg", "png", "gif", "heic", "webp", "bmp"];

        if (imageFileExts.every((x) => !targetUri.endsWith(x))) {
          const UTI = "public.item";
          const shareResult = await Sharing.shareAsync(targetUri, { UTI });
        }
        onContinue!();
      } catch (error) {
        console.error("Error storing file on device", error);
        Alert.alert(
          "Download Error",
          "There was an error storing the file on your device."
        );
      }
    } else {
      handleLinkPress(url);
    }
  };

  return (
    <>
      <View style={styles.header}>
        {/* Title */}
        <Text style={[styles.title, completed && styles.textCompleted]}>
          {title}
        </Text>

        {/* Checkmark Button */}
        {/* <TouchableOpacity
          onPress={onContinue}
          style={styles.checkmarkContainer}
        >
          <Text
            style={[
              styles.checkmark,
              completed
                ? styles.checkmarkCompleted
                : styles.checkmarkIncomplete,
            ]}
          >
            {completed ? "✓" : "○"}
          </Text>
        </TouchableOpacity> */}
      </View>

      {/* Subtitle */}
      {subtitleComponent ? (
        subtitleComponent
      ) : subtitle && (
        <Text style={[styles.subtitle, completed && styles.textCompleted]}>
          {subtitle}
        </Text>
      )}

      {/* Download Link (Disabled when completed) */}
      {downloadLink && (
        <TouchableOpacity
          style={[styles.linkButton, completed && styles.disabledButton]}
          onPress={() => (completed ? null : handleDownload(downloadLink!))}
          disabled={completed}
        >
          <Text style={[styles.linkText, completed && styles.disabledText]}>
            Download ↓
          </Text>
        </TouchableOpacity>
      )}

      {/* Web Link (Disabled when completed) */}
      {visitLink && (
        <TouchableOpacity
          style={[styles.linkButton, completed && styles.disabledButton]}
          onPress={() => (completed ? null : handleLinkPress(visitLink!))}
          disabled={completed}
          
        >
          <Text style={[styles.linkText, completed && styles.disabledText]}>
            Visit Site ↗
          </Text>
        </TouchableOpacity>
      )}

      {/* Dropdown */}
      {dropdown && (
        <TouchableOpacity
          style={styles.dropdownButton}
          onPress={() => setIsDropdownOpen(!isDropdownOpen)}
        >
          <View style={styles.dropdownButtonContent}>
            <Text style={styles.dropdownButtonText}>
              {selectedDropdown || "Make a Selection"}
            </Text>
            <AntDesign
              name={isDropdownOpen ? "up" : "down"}
              size={16}
              color="#333"
            />
          </View>
        </TouchableOpacity>
      )}

      {isDropdownOpen && (
        <View style={styles.dropdownList}>
          <ScrollView nestedScrollEnabled={true} style={styles.scrollView}>
            {dropdown!.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.dropdownItem}
                onPress={() => {
                  setSelectedDropdown(item);
                  setIsDropdownOpen(!isDropdownOpen);
                  if (onDropdownSelect) {
                    onDropdownSelect(item);
                  }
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
            <TouchableOpacity
              style={styles.viewButton}
              onPress={handleViewPress}
            >
              <Text style={styles.statusText}>View {displayUploadName}</Text>
            </TouchableOpacity>
          ) : (
            // "Upload" if no doc yet
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={() => docUploaderRef.current?.selectDocument()}
            >
              <Text style={styles.uploadText}>Upload {displayUploadName}</Text>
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
        onUploadComplete={handleUploadComplete}
        hideDefaultButton
      />

      {/* continue button, if no upload */}
      {/* {onContinue && (
        <Button
          title={completed ? "Mark as Incomplete" : "Mark as Completed"}
          onPress={() => {
            //console.log("Step completed!"); // Additional logic (optional)
            onContinue!(); // Ensure the onContinue function is called
          }}
        />
      )} */}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "flex-start",
    justifyContent: "flex-start",
    position: "relative",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    borderWidth: 1,
    borderColor: "#ddd",
  },
  containerCompleted: {
    backgroundColor: "#E0E0E0", // Light gray when completed
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    flex: 1, // Ensures title takes available space
    color: "#000",
  },
  textCompleted: {
    color: "#888", // Gray out text when completed
  },
  subtitle: {
    fontSize: 15,
    marginBottom: 10,
    //marginTop: 5,
    color: "#444",
  },
  checkmarkContainer: {
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  checkmark: {
    fontSize: 24,
  },
  checkmarkIncomplete: {
    color: "#ccc",
  },
  checkmarkCompleted: {
    color: "#555", // Dark gray checkmark for completed state
  },
  linkButton: {
    marginTop: 0,
    paddingVertical: 2,
    paddingHorizontal: 3,
    // backgroundColor: "#007BFF",
    borderRadius: 5,
    marginBottom: 5,
  },
  linkText: {
    color: "#007BFF", // standard blue for links
    textDecorationLine: "underline",
    fontSize: 18,
    textAlign: "center",
  },
  dropdownButton: {
    backgroundColor: "#F0F0F0",
    width: "100%",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    marginBottom: 10,
    // marginTop: 10,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownList: {
    // position: "absolute",
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    maxHeight: 100,
    zIndex: 1000,
    elevation: 5,
    //marginTop: 95,
    marginBottom: 10,
  },
  scrollView: {
    maxHeight: 100,
  },
  dropdownItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  dropdownButtonContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  disabledButton: {
    // backgroundColor: "#BDBDBD", // Gray out buttons when completed
  },
  disabledText: {
    color: "#6D9EEB", // Reduce contrast for completed steps
  },
  /* "View" button style from documents.tsx => backgroundColor: #32CD32 */
  viewButton: {
    backgroundColor: "#00a86b",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginBottom: 5,
  },
  statusText: {
    color: "#fff",
    fontSize: 18,
  },
  /* "Upload" button style from DocumentUploader => backgroundColor: #D3D3D3 */
  uploadButton: {
    backgroundColor: "#3498db",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginBottom: 5,
  },
  uploadText: {
    color: "#fff",
    fontSize: 18,
  },
});
