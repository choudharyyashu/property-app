import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useRequireAuthRole } from '@/hooks/useRequireAuthRole';
import type { AppUserRole } from '@/store/roleStore';

export function AuthRouteGate({
  allowedRoles,
  children,
}: {
  allowedRoles: readonly AppUserRole[];
  children: React.ReactNode;
}) {
  const { status } = useRequireAuthRole(allowedRoles);

  if (status === 'checking') {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#EFF6FF',
        }}
      >
        <ActivityIndicator size="large" color="#1765F5" />
      </View>
    );
  }

  if (status === 'unauthenticated') {
    return <Redirect href={'/(auth)/login' as any} />;
  }

  if (status === 'forbidden') {
    return <Redirect href={'/(tabs)/dashboard' as any} />;
  }

  return <>{children}</>;
}
