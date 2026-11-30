import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { FontFamilies } from '@/constants/theme';

const FONT_REGULAR = FontFamilies?.regular || 'Nohemi-Regular';
const FONT_MEDIUM = FontFamilies?.medium || 'Nohemi-Medium';
const FONT_SEMIBOLD = FontFamilies?.semiBold || 'Nohemi-SemiBold';
const FONT_BOLD = FontFamilies?.bold || 'Nohemi-Bold';

export default function BrandSplashScreen() {
  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/(auth)/login' as any);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.centerBlock}>
        <View style={styles.logoCard}>
          <Ionicons name="business" size={44} color="#1765F5" />
        </View>

        <Text style={styles.brandTitle}>
          Whats<Text style={{ color: '#1765F5' }}>Landlord</Text>
        </Text>
        <Text style={styles.brandSub}>ENTERPRISE PROPERTY SUITE</Text>

        <View style={styles.aiPill}>
          <Ionicons name="sparkles" size={13} color="#1765F5" />
          <Text style={styles.aiPillText}>
            Powered by Human-Assisted AI Agents
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.skipBtn}
        onPress={() => router.replace('/(auth)/login' as any)}
      >
        <Text style={styles.skipText}>Continue to Access Gate →</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 40,
  },
  centerBlock: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoCard: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#D5E3FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    shadowColor: '#142B55',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  brandTitle: {
    fontSize: 32,
    fontFamily: FONT_BOLD,
    color: '#142B55',
  },
  brandSub: {
    fontSize: 10.5,
    fontFamily: FONT_SEMIBOLD,
    color: '#1765F5',
    letterSpacing: 2,
    marginTop: 6,
  },
  aiPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D5E3FF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 20,
  },
  aiPillText: {
    color: '#1765F5',
    fontFamily: FONT_MEDIUM,
    fontSize: 12,
  },
  skipBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#D5E3FF',
    shadowColor: '#142B55',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  skipText: {
    color: '#1765F5',
    fontFamily: FONT_SEMIBOLD,
    fontSize: 13,
  },
});
