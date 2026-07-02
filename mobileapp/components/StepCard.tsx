// components/StepCard.tsx
import {
  View,
  Text,
  StyleSheet,
  Linking,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { StepCardProps } from "@/types/StepCardProps";
import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "expo-router";
import DocumentUploader from "./DocumentUploader";
import { Ionicons, AntDesign } from "@expo/vector-icons";
import { documentNameMap, humanizeDocName } from "@/utils/documentNames";
import { Platform } from "react-native";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useAppTheme } from "@/app/hooks/useAppTheme";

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
  onDropdownSelect,
  applicationId,
  stepIndex,
  dropdownResponse,
  uploadedDocs = [],
}: StepCardProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedDropdown, setSelectedDropdown] = useState<string>(
    dropdownResponse || ""
  );
  const docUploaderRef = useRef<any>(null);
  const router = useRouter();
  const displayUploadName = upload
    ? documentNameMap[upload] || humanizeDocName(upload)
    : "";
  const hasUpload = uploadedDocs.length > 0;

  useEffect(() => {
    if (dropdownResponse !== selectedDropdown) {
      setSelectedDropdown(dropdownResponse || "");
    }
  }, [dropdownResponse]);

  // helper function to open doc viewer if doc exists
  const handleViewPress = () => {
    // If you have multiple docs, you could decide which to view here
    // For now, assume first doc is the relevant one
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
    <View style={styles.content}>
      {/* Header: title */}
      <View style={styles.header}>
        <Text
          style={[styles.title, completed && styles.titleCompleted]}
        >
          {title}
        </Text>
      </View>

      {/* Subtitle */}
      {subtitleComponent ? (
        subtitleComponent
      ) : subtitle ? (
        <Text style={styles.subtitle}>
          {subtitle}
        </Text>
      ) : null}

      {/* Actions */}
      <View style={styles.actions}>
        {/* Download Link (Disabled when completed) */}
        {downloadLink && (
          <TouchableOpacity
            style={[styles.linkButton, completed && styles.linkButtonDisabled]}
            onPress={() => (completed ? null : handleDownload(downloadLink!))}
            disabled={completed}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Download document"
          >
            <Ionicons
              name="download-outline"
              size={17}
              color={completed ? colors.textMuted : colors.primary}
            />
            <Text style={[styles.linkText, completed && styles.linkTextDisabled]}>
              Download
            </Text>
          </TouchableOpacity>
        )}

        {/* Web Link (Disabled when completed) */}
        {visitLink && (
          <TouchableOpacity
            style={[styles.linkButton, completed && styles.linkButtonDisabled]}
            onPress={() => (completed ? null : handleLinkPress(visitLink!))}
            disabled={completed}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Visit site"
          >
            <Ionicons
              name="open-outline"
              size={17}
              color={completed ? colors.textMuted : colors.primary}
            />
            <Text style={[styles.linkText, completed && styles.linkTextDisabled]}>
              Visit Site
            </Text>
          </TouchableOpacity>
        )}

        {/* Dropdown */}
        {dropdown && (
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setIsDropdownOpen(!isDropdownOpen)}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityState={{ expanded: isDropdownOpen }}
          >
            <View style={styles.dropdownButtonContent}>
              <Text
                style={[
                  styles.dropdownButtonText,
                  !selectedDropdown && styles.dropdownPlaceholder,
                ]}
              >
                {selectedDropdown || "Make a Selection"}
              </Text>
              <AntDesign
                name={isDropdownOpen ? "up" : "down"}
                size={15}
                color={colors.textSecondary}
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
                  style={[
                    styles.dropdownItem,
                    index === dropdown!.length - 1 && styles.dropdownItemLast,
                  ]}
                  onPress={() => {
                    setSelectedDropdown(item);
                    setIsDropdownOpen(!isDropdownOpen);
                    if (onDropdownSelect) {
                      onDropdownSelect(item);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.dropdownItemText}>{item}</Text>
                  {selectedDropdown === item && (
                    <Ionicons
                      name="checkmark"
                      size={16}
                      color={colors.primary}
                    />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Upload or View button */}
        {upload &&
          (hasUpload ? (
            // "View" if a document has already been uploaded
            <TouchableOpacity
              style={styles.viewButton}
              onPress={handleViewPress}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="View uploaded document"
            >
              <Ionicons
                name="eye-outline"
                size={18}
                color="#fff"
              />
              <Text style={styles.viewText}>View</Text>
            </TouchableOpacity>
          ) : (
            // "Upload" if no doc yet
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={() => docUploaderRef.current?.selectDocument()}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Upload document"
            >
              <Ionicons
                name="cloud-upload-outline"
                size={18}
                color="#fff"
              />
              <Text style={styles.uploadText}>Upload</Text>
            </TouchableOpacity>
          ))}
      </View>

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
    </View>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    content: {
      width: "100%",
      flexDirection: "column",
      gap: 10,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      width: "100%",
      gap: 10,
    },
    title: {
      fontSize: 19,
      fontWeight: "700",
      letterSpacing: -0.2,
      flex: 1,
      color: colors.text,
    },
    titleCompleted: {
      color: colors.textSecondary,
    },
    subtitle: {
      fontSize: 14.5,
      lineHeight: 20,
      color: colors.textSecondary,
    },

    actions: {
      width: "100%",
      flexDirection: "column",
      gap: 8,
    },

    // Secondary / tonal link buttons (download, visit)
    linkButton: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: 7,
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceHover,
    },
    linkButtonDisabled: {
      backgroundColor: "transparent",
      borderColor: colors.borderLight,
    },
    linkText: {
      color: colors.primary,
      fontSize: 15,
      fontWeight: "600",
    },
    linkTextDisabled: {
      color: colors.textMuted,
    },

    // Dropdown
    dropdownButton: {
      backgroundColor: colors.surfaceHover,
      width: "100%",
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    dropdownButtonContent: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    dropdownButtonText: {
      fontSize: 15,
      fontWeight: "600",
      color: colors.text,
    },
    dropdownPlaceholder: {
      fontWeight: "500",
      color: colors.textTertiary,
    },
    dropdownList: {
      width: "100%",
      backgroundColor: colors.card,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      maxHeight: 160,
      overflow: "hidden",
      zIndex: 1000,
      elevation: 5,
    },
    scrollView: {
      maxHeight: 160,
    },
    dropdownItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },
    dropdownItemLast: {
      borderBottomWidth: 0,
    },
    dropdownItemText: {
      fontSize: 15,
      color: colors.text,
    },

    // Primary upload action
    uploadButton: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: 8,
      backgroundColor: colors.primary,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 10,
      shadowColor: colors.shadow,
      shadowOpacity: 1,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
    },
    uploadText: {
      color: "#fff",
      fontSize: 15,
      fontWeight: "700",
    },

    // Success "View" action (a document exists)
    viewButton: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: 8,
      backgroundColor: colors.success,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 10,
      shadowColor: colors.shadow,
      shadowOpacity: 1,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
    },
    viewText: {
      color: "#fff",
      fontSize: 15,
      fontWeight: "700",
    },
  });
