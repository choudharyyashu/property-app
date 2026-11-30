import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { RentLedgerModule } from '@/components/wll/RentLedgerModule';
import { roleStore } from '@/store/roleStore';

export default function RentLedgerRoute() {
  useEffect(() => {
    roleStore.setRole('collection');
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      <RentLedgerModule />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EAF5FF',
  },
});

