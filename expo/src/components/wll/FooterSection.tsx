import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { WLLColors } from '@/constants/theme';
import { COMPANY_CONTACT } from '@/data/mockData';

export function FooterSection() {
  return (
    <View style={styles.footer}>
      {/* Brand Summary */}
      <View style={styles.brandSection}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="business" size={18} color={WLLColors.orange} />
          </View>
          <View>
            <Text style={styles.brandTitle}>
              Whats<Text style={{ color: WLLColors.orange }}>Landlord</Text>
            </Text>
            <Text style={styles.brandSub}>PROPERTY MANAGEMENT SOFTWARE</Text>
          </View>
        </View>
        <Text style={styles.brandDescription}>
          A smarter property management platform that helps owners, property managers, tenants, and
          property teams manage operations from one centralized system.
        </Text>
      </View>

      {/* Links Grid */}
      <View style={styles.columnsRow}>
        <View style={styles.col}>
          <Text style={styles.colHeading}>Our Company</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/dashboard' as any)}>
            <Text style={styles.colLink}>About Us</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(tabs)/properties' as any)}>
            <Text style={styles.colLink}>Properties</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(tabs)/dashboard' as any)}>
            <Text style={styles.colLink}>Dashboard</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/profile' as any)}>
            <Text style={styles.colLink}>Contact</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.col}>
          <Text style={styles.colHeading}>Get in Touch</Text>
          <View style={styles.socialRow}>
            <Ionicons name="logo-linkedin" size={14} color="#94A3B8" />
            <Text style={styles.colLink}>LinkedIn</Text>
          </View>
          <View style={styles.socialRow}>
            <Ionicons name="logo-facebook" size={14} color="#94A3B8" />
            <Text style={styles.colLink}>Facebook</Text>
          </View>
          <View style={styles.socialRow}>
            <Ionicons name="logo-twitter" size={14} color="#94A3B8" />
            <Text style={styles.colLink}>X / Twitter</Text>
          </View>
          <View style={styles.socialRow}>
            <Ionicons name="mail-outline" size={14} color="#94A3B8" />
            <Text style={styles.colLink}>Email</Text>
          </View>
        </View>
      </View>

      {/* Contact Info */}
      <View style={styles.contactBox}>
        <Text style={styles.colHeading}>Contact Info</Text>
        <View style={styles.contactItem}>
          <Ionicons name="location-outline" size={16} color={WLLColors.orange} />
          <Text style={styles.contactText}>{COMPANY_CONTACT.address}</Text>
        </View>
        <View style={styles.contactItem}>
          <Ionicons name="call-outline" size={16} color={WLLColors.orange} />
          <Text style={styles.contactText}>{COMPANY_CONTACT.phone}</Text>
        </View>
        <View style={styles.contactItem}>
          <Ionicons name="mail-outline" size={16} color={WLLColors.orange} />
          <Text style={styles.contactText}>{COMPANY_CONTACT.email}</Text>
        </View>
      </View>

      <View style={styles.bottomBar}>
        <Text style={styles.copyright}>
          © {new Date().getFullYear()} WhatsLandlord. All Rights Reserved.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    backgroundColor: '#090E1A',
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 32,
  },
  brandSection: {
    marginBottom: 22,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: '#162238',
    borderWidth: 1,
    borderColor: WLLColors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: WLLColors.white,
  },
  brandSub: {
    fontSize: 8.5,
    fontWeight: '700',
    color: WLLColors.skyBanner,
    letterSpacing: 0.8,
  },
  brandDescription: {
    fontSize: 12.5,
    lineHeight: 19,
    color: '#94A3B8',
  },
  columnsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  col: {
    flex: 1,
    gap: 8,
  },
  colHeading: {
    fontSize: 13.5,
    fontWeight: '700',
    color: WLLColors.white,
    marginBottom: 4,
  },
  colLink: {
    fontSize: 12.5,
    color: '#94A3B8',
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  contactBox: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    gap: 8,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contactText: {
    fontSize: 12.5,
    color: '#CBD5E1',
    flex: 1,
  },
  bottomBar: {
    marginTop: 22,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    alignItems: 'center',
  },
  copyright: {
    fontSize: 11,
    color: '#64748B',
  },
});

