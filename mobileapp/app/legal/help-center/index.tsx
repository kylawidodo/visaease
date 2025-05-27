import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { useTheme } from "../../context/ThemeContext";
import { lightTheme, darkTheme } from "../../theme/theme";
import { Ionicons } from '@expo/vector-icons';

export default function HelpCenter() {
  const { isDarkMode } = useTheme();
  const currentTheme = isDarkMode ? darkTheme : lightTheme;

  const faqs = [
    {
      question: "How do I apply for a visa?",
      answer: "To apply for a visa, navigate to the 'Apply' section in the app, select your destination country, and follow the step-by-step application process. Make sure to have all required documents ready before starting."
    },
    {
      question: "What documents do I need?",
      answer: "Required documents typically include a valid passport, recent photographs, proof of accommodation, travel itinerary, and financial statements. Specific requirements vary by country and visa type."
    },
    {
      question: "How long does the application process take?",
      answer: "Processing times vary by country and visa type. Generally, it can take anywhere from 5-15 business days. You can track your application status in the 'My Applications' section."
    },
    {
      question: "Can I cancel my application?",
      answer: "Yes, you can cancel your application before it's processed. Go to 'My Applications', select the application you wish to cancel, and follow the cancellation process. Note that application fees may not be refundable."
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
      marginBottom: 30,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: currentTheme.text,
      marginBottom: 15,
    },
    faqItem: {
      backgroundColor: currentTheme.card,
      padding: 15,
      borderRadius: 10,
      marginBottom: 10,
    },
    question: {
      fontSize: 16,
      fontWeight: '600',
      color: '#000000',
      marginBottom: 8,
    },
    answer: {
      fontSize: 14,
      color: '#000000',
      lineHeight: 20,
    },
    contactSection: {
      backgroundColor: currentTheme.card,
      padding: 20,
      borderRadius: 10,
      marginTop: 20,
    },
    contactTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: '#000000',
      marginBottom: 10,
    },
    contactText: {
      fontSize: 14,
      color: '#000000',
      marginBottom: 5,
    },
    contactButton: {
      backgroundColor: currentTheme.primary,
      padding: 15,
      borderRadius: 8,
      alignItems: 'center',
      marginTop: 10,
    },
    contactButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '600',
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Text style={styles.header}>Help Center</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          {faqs.map((faq, index) => (
            <View key={index} style={styles.faqItem}>
              <Text style={styles.question}>{faq.question}</Text>
              <Text style={styles.answer}>{faq.answer}</Text>
            </View>
          ))}
        </View>

        <View style={styles.contactSection}>
          <Text style={styles.contactTitle}>Need More Help?</Text>
          <Text style={styles.contactText}>
            Our support team is available 24/7 to assist you with any questions or concerns.
          </Text>
          <TouchableOpacity 
            style={styles.contactButton}
            onPress={() => Linking.openURL('mailto:support@visaease.com')}
          >
            <Text style={styles.contactButtonText}>Contact Support</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
} 