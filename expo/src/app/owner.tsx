import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { roleStore } from '@/store/roleStore';

export default function OwnerRoute() {
  useEffect(() => {
    roleStore.setRole('owner');
  }, []);

  return <Redirect href={'/(tabs)/dashboard?role=owner' as any} />;
}

