import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { TenantInvoicesModule } from '@/components/wll/TenantInvoicesModule';
import { roleStore } from '@/store/roleStore';

export default function TenantInvoicesRoute() {
  useEffect(() => {
    roleStore.setRole('collection');
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      <TenantInvoicesModule />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EAF5FF',
  },
});

