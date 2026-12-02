import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { getAuthenticatedRoleSync, roleStore } from '@/store/roleStore';

export default function TenantRoute() {
  useEffect(() => {
    if (!getAuthenticatedRoleSync()) {
      roleStore.setRole('tenant');
    }
  }, []);

  return <Redirect href={'/(tabs)/dashboard' as any} />;
}

