import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { roleStore } from '@/store/roleStore';

export default function StaffTasksRoute() {
  useEffect(() => {
    roleStore.setRole('staff');
    roleStore.setStaffMenu('tasks');
  }, []);

  return <Redirect href={'/(tabs)/properties' as any} />;
}

