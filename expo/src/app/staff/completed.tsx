import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { roleStore } from '@/store/roleStore';

export default function StaffCompletedRoute() {
  useEffect(() => {
    roleStore.setRole('staff');
    roleStore.setStaffMenu('completed');
  }, []);

  return <Redirect href={'/(tabs)/rent' as any} />;
}

