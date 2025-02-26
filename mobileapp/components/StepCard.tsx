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
import { useState } from "react";

// const step = {
//   title_text: "Take a deep breath",
//   subtitle_text:
//     "This step doesn't require you to do anything, unless in fact you have some kind of reservation against taking a deep breath",
//   download: false,
//   download_link: "@/README.md",
//   link: true,
//   link_site: "https://docs.expo.dev/",
//   upload: false,
//   continue: true,
// };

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
}: StepCardProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedDropdown, setSelectedDropdown] = useState<string>("");

  //console.log({ title, subtitle, download, downloadLink, continueStep });
  return (
    <View
      style={[
        styles.container,
        { height: isDropdownOpen ? Math.max(200) : undefined },
      ]}
    >
      {/* title */}
      <Text style={styles.title}>{title}</Text>

      {/* subtitle */}
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

      {/* download link */}
      {downloadLink && (
        <Button
          title="Download form"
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

      {/* upload link */}
      {upload && (
        <Button
          title={"Upload " + upload}
          onPress={() => console.log("Upload completed form to server")}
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
});
