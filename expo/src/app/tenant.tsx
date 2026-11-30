import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { roleStore } from '@/store/roleStore';

export default function TenantRoute() {
  useEffect(() => {
    roleStore.setRole('tenant');
  }, []);

  return <Redirect href={'/(tabs)/dashboard?role=tenant' as any} />;
}

