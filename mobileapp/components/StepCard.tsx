import {
  View,
  Text,
  StyleSheet,
  Linking,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { StepCardProps } from "@/types/StepCardProps";
import { useState } from "react";

export default function StepCard({
  completed,
  title,
  subtitle,
  downloadLink,
  visitLink,
  upload,
  dropdown,
  onContinue,
}: StepCardProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedDropdown, setSelectedDropdown] = useState<string>("");

  return (
    <View style={[styles.container, completed && styles.containerCompleted]}>
      <View style={styles.header}>
        {/* Title */}
        <Text style={[styles.title, completed && styles.textCompleted]}>
          {title}
        </Text>

        {/* Checkmark Button */}
        <TouchableOpacity onPress={onContinue} style={styles.checkmarkContainer}>
          <Text
            style={[
              styles.checkmark,
              completed ? styles.checkmarkCompleted : styles.checkmarkIncomplete,
            ]}
          >
            {completed ? "✔️" : "○"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Subtitle */}
      {subtitle && (
        <Text style={[styles.subtitle, completed && styles.textCompleted]}>
          {subtitle}
        </Text>
      )}

      {/* Download Link (Disabled when completed) */}
      {downloadLink && (
        <TouchableOpacity
          style={[styles.linkButton, completed && styles.disabledButton]}
          onPress={() =>
            completed
              ? null
              : Linking.openURL(downloadLink!).catch((err) =>
                  console.error("Failed to open the link:", err)
                )
          }
          disabled={completed}
        >
          <Text style={[styles.linkText, completed && styles.disabledText]}>
            Download
          </Text>
        </TouchableOpacity>
      )}

      {/* Web Link (Disabled when completed) */}
      {visitLink && (
        <TouchableOpacity
          style={[styles.linkButton, completed && styles.disabledButton]}
          onPress={() =>
            completed
              ? null
              : Linking.openURL(visitLink!).catch((err) =>
                  console.error("Failed to open the link:", err)
                )
          }
          disabled={completed}
        >
          <Text style={[styles.linkText, completed && styles.disabledText]}>
            Visit Site
          </Text>
        </TouchableOpacity>
      )}

      {/* Dropdown */}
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
        <View style={styles.dropdownList}>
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

      {/* Upload Link (Disabled when completed) */}
      {upload && (
        <TouchableOpacity
          style={[styles.uploadButton, completed && styles.disabledButton]}
          onPress={() => (completed ? null : console.log("Upload completed form to server"))}
          disabled={completed}
        >
          <Text style={[styles.uploadText, completed && styles.disabledText]}>
            Upload {upload}
          </Text>
        </TouchableOpacity>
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
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    flex: 1, // Ensures title takes available space
    color: "#000",
  },
  textCompleted: {
    color: "#888", // Gray out text when completed
  },
  subtitle: {
    fontSize: 14,
    marginTop: 5,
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
    marginTop: 10,
    padding: 10,
    backgroundColor: "#007BFF",
    borderRadius: 5,
  },
  linkText: {
    color: "#fff",
    textAlign: "center",
  },
  dropdownButton: {
    backgroundColor: "#F0F0F0",
    width: "100%",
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
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    maxHeight: 100,
    zIndex: 1000,
    elevation: 5,
    marginTop: 95,
  },
  scrollView: {
    maxHeight: 100,
  },
  dropdownItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  uploadButton: {
    marginTop: 10,
    padding: 10,
    backgroundColor: "#28A745",
    borderRadius: 5,
  },
  uploadText: {
    color: "#fff",
    textAlign: "center",
  },
  disabledButton: {
    backgroundColor: "#BDBDBD", // Gray out buttons when completed
  },
  disabledText: {
    color: "#888", // Reduce contrast for completed steps
  },
});

