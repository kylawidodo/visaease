import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from "../../context/ThemeContext";
import { lightTheme, darkTheme } from "../../theme/theme";

export default function TermsOfService() {
  const { isDarkMode } = useTheme();
  const currentTheme = isDarkMode ? darkTheme : lightTheme;

  const sections = [
    {
      title: "Acceptance of Terms",
      content: "By accessing and using VisaEase, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using this service."
    },
    {
      title: "Use License",
      content: "Permission is granted to temporarily use VisaEase for personal, non-commercial purposes. This license does not include modifying or copying the materials, using the materials for commercial purposes, or attempting to reverse engineer any software contained in the application."
    },
    {
      title: "User Responsibilities",
      content: "You are responsible for maintaining the confidentiality of your account information and for all activities that occur under your account. You must provide accurate and complete information when using our services."
    },
    {
      title: "Service Limitations",
      content: "VisaEase provides visa application assistance services. We do not guarantee visa approval, as final decisions rest with the respective government authorities. Processing times and requirements may vary."
    },
    {
      title: "Payment Terms",
      content: "Fees for our services are clearly stated before purchase. All payments are non-refundable unless otherwise specified. We reserve the right to modify our fees with notice to users."
    },
    {
      title: "Intellectual Property",
      content: "All content, features, and functionality of VisaEase are owned by us and are protected by international copyright, trademark, and other intellectual property laws."
    },
    {
      title: "Limitation of Liability",
      content: "VisaEase shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of or inability to use the service."
    },
    {
      title: "Governing Law",
      content: "These terms shall be governed by and construed in accordance with the laws of the jurisdiction in which VisaEase operates, without regard to its conflict of law provisions."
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
        <Text style={styles.header}>Terms of Service</Text>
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