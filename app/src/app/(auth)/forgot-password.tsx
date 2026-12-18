import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Image,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { FontFamilies } from '@/constants/theme';
import { showAlert } from '@/utils/crossAlert';

const BG_HERO_IMAGE = require('@/../assets/images/skyscraper-bg-full.jpg');

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');

  const handleReset = () => {
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      showAlert('Valid Email Required', 'Please enter a valid account email address.');
      return;
    }
    showAlert(
      'Administrator Assistance Required',
      'Automated email reset is not configured in this environment. Please contact your Property Manager or Platform Administrator to update your password.',
      () => router.back(),
    );
  };

  return (
    <View style={styles.rootContainer}>
      <StatusBar style="dark" />

      {/* Skyscraper background matching Access Gate */}
      <Image
        source={BG_HERO_IMAGE}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Header */}
          <View style={styles.brandContainer}>
            <View style={styles.brandRow}>
              <View style={styles.brandIconWrap}>
                <Ionicons name="business" size={32} color="#1765F5" />
              </View>
              <View style={styles.brandTextWrap}>
                <Text style={styles.brandTitleText}>WhatsLandlord</Text>
                <Text style={styles.brandTaglineText}>ENTERPRISE PROPERTY SUITE</Text>
              </View>
            </View>
          </View>

          {/* Floating Luxury White Card */}
          <View style={styles.card}>
            {/* Back Button */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={16} color="#1765F5" />
              <Text style={styles.backButtonText}>Back to Sign In</Text>
            </TouchableOpacity>

            <View style={styles.cardHeaderBox}>
              <Text style={styles.cardTitle}>Reset Password</Text>
              <Text style={styles.cardSubtitle}>
                Enter your account email to receive a secure password reset link
              </Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
              <View style={styles.inputBox}>
                <Ionicons name="mail-outline" size={17} color="#64748B" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="name@example.com"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={handleReset} activeOpacity={0.8}>
              <Text style={styles.primaryButtonText}>Send Recovery Link →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.bottomFooter}>
            <Text style={styles.footerText}>
              © 2026 WhatsLandlord Inc. • Privacy Policy • Terms of Service
            </Text>
          </View>
        </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  brandContainer: {
    width: '92%',
    maxWidth: 400,
    marginBottom: 20,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandIconWrap: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTextWrap: {
    marginLeft: 8,
  },
  brandTitleText: {
    color: '#142544',
    fontFamily: FontFamilies.bold,
    fontSize: 21,
    letterSpacing: -0.4,
  },
  brandTaglineText: {
    color: '#64748B',
    fontFamily: FontFamilies.medium,
    fontSize: 9.5,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  card: {
    width: '92%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    ...Platform.select({
      ios: {
        shadowColor: '#142544',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.1,
        shadowRadius: 24,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  backButtonText: {
    color: '#1765F5',
    fontFamily: FontFamilies.semiBold,
    fontSize: 13.5,
  },
  cardHeaderBox: {
    marginBottom: 18,
  },
  cardTitle: {
    color: '#142544',
    fontFamily: FontFamilies.bold,
    fontSize: 24,
    letterSpacing: -0.4,
  },
  cardSubtitle: {
    color: '#64748B',
    fontFamily: FontFamilies.regular,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  inputGroup: {
    marginBottom: 18,
  },
  inputLabel: {
    color: '#142544',
    fontFamily: FontFamilies.medium,
    fontSize: 10.5,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    color: '#142544',
    fontFamily: FontFamilies.regular,
    fontSize: 13.5,
    paddingVertical: 0,
  },
  primaryButton: {
    backgroundColor: '#1765F5',
    borderRadius: 12,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontFamily: FontFamilies.semiBold,
    fontSize: 15,
  },
  bottomFooter: {
    marginTop: 22,
    alignItems: 'center',
  },
  footerText: {
    color: '#64748B',
    fontFamily: FontFamilies.regular,
    fontSize: 11,
    textAlign: 'center',
  },
});
