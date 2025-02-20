import React from "react";
import { TouchableOpacity, Text, Linking, Alert, StyleSheet } from "react-native";

interface ExternalLinkButtonProps {
  url: string;
  children: string;
}

const ExternalLinkButton: React.FC<ExternalLinkButtonProps> = ({ url, children }) => {
  const handlePress = async () => {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert("Error", "Unable to open URL");
    }
  };

  return (
    <TouchableOpacity style={styles.button} onPress={handlePress}>
      <Text style={styles.text}>{children}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#007bff",
    padding: 10,
    borderRadius: 5,
    alignItems: "center",
  },
  text: {
    color: "#fff",
    fontSize: 16,
  },
});

export default ExternalLinkButton;
