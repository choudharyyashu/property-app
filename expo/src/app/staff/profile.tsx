import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { roleStore } from '@/store/roleStore';

export default function StaffProfileRoute() {
  useEffect(() => {
    roleStore.setRole('staff');
    roleStore.setStaffMenu('profile');
  }, []);

  return <Redirect href={'/(tabs)/tenants' as any} />;
}

