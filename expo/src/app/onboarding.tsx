import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { WLLColors } from '@/constants/theme';

const SLIDES = [
  {
    title: 'Property Management\nMade Simple & Smart',
    subtitle:
      'Centralize properties, units, tenants, and leases in one modern cloud workspace.',
    image:
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80',
    badge: 'ALL-IN-ONE PLATFORM',
  },
  {
    title: 'Automated Rent &\nFinancial Visibility',
    subtitle:
      'Collect ACH & card rent automatically with real-time ledger tracking and owner reports.',
    image:
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80',
    badge: 'PAYMENTS MADE EASY',
  },
  {
    title: 'AI-Assisted Operations &\nMaintenance Dispatch',
    subtitle:
      'Coordinate tenants, vendors, and work orders effortlessly from anywhere.',
    image:
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80',
    badge: 'HUMAN-ASSISTED AI',
  },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const current = SLIDES[step];

  const handleNext = () => {
    if (step < SLIDES.length - 1) {
      setStep(step + 1);
    } else {
      router.replace('/(auth)/login' as any);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topRow}>
        <Text style={styles.brandText}>
          Whats<Text style={{ color: WLLColors.orange }}>Landlord</Text>
        </Text>
        <TouchableOpacity onPress={() => router.replace('/(auth)/login' as any)}>
          <Text style={styles.skipText}>Sign In</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Image source={{ uri: current.image }} style={styles.heroImage} />

        <View style={styles.badge}>
          <Text style={styles.badgeText}>{current.badge}</Text>
        </View>

        <Text style={styles.title}>{current.title}</Text>
        <Text style={styles.subtitle}>{current.subtitle}</Text>

        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, step === i && styles.dotActive]}
            />
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.primaryBtn} onPress={handleNext}>
          <Text style={styles.primaryBtnText}>
            {step === SLIDES.length - 1 ? 'Enter Access Gate' : 'Next'}
          </Text>
          <Ionicons name="arrow-forward" size={18} color={WLLColors.white} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.exploreHomeBtn}
          onPress={() => router.replace('/(auth)/login' as any)}
        >
          <Text style={styles.exploreHomeText}>Skip to Access Gate Login</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: WLLColors.white,
    paddingHorizontal: 20,
    paddingVertical: 14,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandText: {
    fontSize: 20,
    fontWeight: '900',
    color: WLLColors.navy,
  },
  skipText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: WLLColors.orange,
  },
  content: {
    alignItems: 'center',
  },
  heroImage: {
    width: '100%',
    height: 250,
    borderRadius: 24,
    marginBottom: 22,
  },
  badge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 12,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#0369A1',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: WLLColors.navy,
    textAlign: 'center',
    lineHeight: 33,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 13.5,
    color: WLLColors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#CBD5E1',
  },
  dotActive: {
    width: 24,
    backgroundColor: WLLColors.orange,
  },
  footer: {
    gap: 10,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: WLLColors.orange,
    paddingVertical: 15,
    borderRadius: 16,
  },
  primaryBtnText: {
    color: WLLColors.white,
    fontSize: 15,
    fontWeight: '800',
  },
  exploreHomeBtn: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  exploreHomeText: {
    fontSize: 13,
    fontWeight: '700',
    color: WLLColors.navy,
  },
});

