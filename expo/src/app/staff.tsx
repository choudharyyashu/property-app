import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { getAuthenticatedRoleSync, roleStore } from '@/store/roleStore';

export default function StaffRoute() {
  useEffect(() => {
    if (!getAuthenticatedRoleSync()) {
      roleStore.setRole('staff');
    }
  }, []);

  return <Redirect href={'/(tabs)/dashboard' as any} />;
}

