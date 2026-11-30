import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { CollectionPortalContent } from '@/components/wll/CollectionPortal';
import { roleStore } from '@/store/roleStore';

export default function CollectionDashboardRoute() {
  useEffect(() => {
    roleStore.setRole('collection');
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      <CollectionPortalContent />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },
});
