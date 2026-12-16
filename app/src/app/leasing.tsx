import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { drawerStore } from '@/store/drawerStore';
import { AuthRouteGate } from '@/components/wll/AuthRouteGate';
import { LeasingModuleContent, LeasingTab } from '@/components/wll/LeasingModule';
import { ROUTE_ALLOWED_ROLES } from '@/utils/accessControl';

export default function LeasingScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  return (
    <AuthRouteGate allowedRoles={ROUTE_ALLOWED_ROLES['/leasing']}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style="dark" />

        {/* Top Header */}
        <View style={styles.topHeader}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => drawerStore.open('Leasing')}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="menu" size={24} color="#102A5C" />
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Leasing Suite</Text>
              <Text style={styles.headerSubtitle}>Leads Pipeline & Lease Agreements</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.replace('/(tabs)/dashboard' as any)}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={22} color="#64748B" />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 14, paddingBottom: 60 }}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
          keyboardShouldPersistTaps="handled"
        >
          <LeasingModuleContent initialTab={params.tab as LeasingTab} />
        </ScrollView>
      </SafeAreaView>
    </AuthRouteGate>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  iconBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#1765F5',
    fontWeight: '700',
  },
  backBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
});

