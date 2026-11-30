import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { roleStore } from '@/store/roleStore';

export default function StaffDashboardRoute() {
  useEffect(() => {
    roleStore.setRole('staff');
    roleStore.setStaffMenu('dashboard');
  }, []);

  return <Redirect href={'/(tabs)/dashboard?role=staff' as any} />;
}

