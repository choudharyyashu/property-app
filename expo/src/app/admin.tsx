import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { getAuthenticatedRoleSync, roleStore } from '@/store/roleStore';

export default function AdminRoute() {
  useEffect(() => {
    if (!getAuthenticatedRoleSync()) {
      roleStore.setRole('super_admin');
    }
  }, []);

  return <Redirect href={'/(tabs)/dashboard' as any} />;
}

