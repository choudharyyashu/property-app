import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { roleStore } from '@/store/roleStore';

export default function AdminRoute() {
  useEffect(() => {
    roleStore.setRole('super_admin');
  }, []);

  return <Redirect href={'/(tabs)/dashboard?role=super_admin' as any} />;
}

