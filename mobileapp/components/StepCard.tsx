import { View, Text, Image, Button, StyleSheet, Linking } from "react-native";
import { StepCardProps } from "@/types/StepCardProps";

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
  title,
  subtitle,
  download,
  downloadLink,
  link,
  linkSite,
  upload,
  continueStep,
  onContinue,
  onDownload,
  onLink,
  onUpload,
}: StepCardProps) {
  //console.log({ title, subtitle, download, downloadLink, continueStep });
  return (
    <View style={styles.container}>
      {/* title */}
      <Text style={styles.title}>{title}</Text>

      {/* subtitle */}
      <Text style={styles.subtitle}>{subtitle}</Text>

      {/* download link */}
      {download && downloadLink && (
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
      {link && (
        <Button
          title="Link to site"
          onPress={() => console.log("Navigated to web site")}
        />
      )}

      {/* upload link */}
      {upload && (
        <Button
          title="Upload form"
          onPress={() => console.log("Upload completed form to server")}
        />
      )}

      {/* continue button, if no upload */}
      {continueStep && onContinue && (
        <Button
          title="I have finished this step"
          onPress={() => {
            console.log("Step completed!"); // Additional logic (optional)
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
    padding: 5,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 12,
  },
});
