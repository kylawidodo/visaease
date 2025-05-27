import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from "../../context/ThemeContext";
import { lightTheme, darkTheme } from "../../theme/theme";

export default function PrivacyPolicy() {
  const { isDarkMode } = useTheme();
  const currentTheme = isDarkMode ? darkTheme : lightTheme;

  const sections = [
    {
      title: "Information We Collect",
      content: "We collect information that you provide directly to us, including your name, email address, passport details, and visa application information. We also collect information about your device and usage of our services."
    },
    {
      title: "How We Use Your Information",
      content: "We use your information to process your visa applications, communicate with you about your applications, improve our services, and comply with legal obligations. We may also use your information to send you updates about our services."
    },
    {
      title: "Information Sharing",
      content: "We share your information with relevant government authorities and service providers necessary for processing your visa applications. We do not sell your personal information to third parties."
    },
    {
      title: "Data Security",
      content: "We implement appropriate security measures to protect your personal information. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security."
    },
    {
      title: "Your Rights",
      content: "You have the right to access, correct, or delete your personal information. You can also opt-out of marketing communications. Contact us to exercise these rights."
    },
    {
      title: "Cookies and Tracking",
      content: "We use cookies and similar tracking technologies to improve your experience on our app. You can control cookie settings through your device preferences."
    },
    {
      title: "Changes to Privacy Policy",
      content: "We may update this privacy policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the effective date."
    }
  ];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: currentTheme.background,
    },
    scrollView: {
      flex: 1,
      padding: 20,
    },
    header: {
      fontSize: 24,
      fontWeight: 'bold',
      color: currentTheme.text,
      marginBottom: 20,
    },
    section: {
      marginBottom: 25,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: currentTheme.text,
      marginBottom: 10,
    },
    content: {
      fontSize: 14,
      color: currentTheme.text,
      lineHeight: 20,
    },
    lastUpdated: {
      fontSize: 12,
      color: currentTheme.placeholder,
      marginTop: 20,
      marginBottom: 10,
    }
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Text style={styles.header}>Privacy Policy</Text>
        <Text style={styles.lastUpdated}>Last Updated: March 15, 2024</Text>

        {sections.map((section, index) => (
          <View key={index} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.content}>{section.content}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
} 