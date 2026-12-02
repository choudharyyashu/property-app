import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { getAuthenticatedRoleSync, roleStore } from '@/store/roleStore';

export default function OwnerRoute() {
  useEffect(() => {
    if (!getAuthenticatedRoleSync()) {
      roleStore.setRole('owner');
    }
  }, []);

  return <Redirect href={'/(tabs)/dashboard' as any} />;
}

