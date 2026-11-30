import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { roleStore } from '@/store/roleStore';

export default function StaffRoute() {
  useEffect(() => {
    roleStore.setRole('staff');
  }, []);

  return <Redirect href={'/(tabs)/dashboard?role=staff' as any} />;
}

