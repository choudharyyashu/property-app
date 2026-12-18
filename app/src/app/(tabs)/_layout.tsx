import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppRole, useAppLanguage, roleStore } from '@/store/roleStore';
import { drawerStore } from '@/store/drawerStore';
import { FontFamilies } from '@/constants/theme';

export default function TabsLayout() {
  const [role] = useAppRole();
  const [lang] = useAppLanguage();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'ios' ? 20 : 10);
  const isSuperAdmin = role === 'super_admin';
  const isOwner = role === 'owner';
  const isStaff = role === 'staff';
  const isTenant = role === 'tenant';
  const isES = lang === 'ES';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2163EB',
        tabBarInactiveTintColor: '#475569',
        tabBarStyle: {
              backgroundColor: '#FFFFFF',
              borderTopWidth: 1,
              borderTopColor: '#DCE6F5',
              height: 56 + bottomInset,
              paddingTop: 6,
              paddingBottom: bottomInset,
              shadowColor: '#142544',
              shadowOffset: { width: 0, height: -2 },
              shadowOpacity: 0.04,
              shadowRadius: 8,
              elevation: 4,
            },
        tabBarLabelStyle: {
          fontFamily: FontFamilies.medium,
          fontSize: 10.5,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        listeners={{
          tabPress: () => {
            if (isTenant) {
              roleStore.setTenantMenu('dashboard');
            }
            if (isOwner) {
              roleStore.setOwnerMenu('dashboard');
            }
            if (isStaff) {
              roleStore.setStaffMenu('dashboard');
            }
          },
        }}
        options={{
          title: isTenant ? (isES ? 'Inicio' : 'Home') : isStaff ? (isES ? 'Panel' : 'Dashboard') : isOwner ? 'Home' : 'Dashboard',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={
                isStaff
                  ? focused
                    ? 'grid'
                    : 'grid-outline'
                  : focused
                  ? 'home'
                  : 'home-outline'
              }
              size={22}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="properties"
        listeners={{
          tabPress: () => {
            if (isTenant) {
              roleStore.setTenantMenu('lease');
            }
            if (isOwner) {
              roleStore.setOwnerMenu('properties');
            }
            if (isStaff) {
              roleStore.setStaffMenu('tasks');
            }
          },
        }}
        options={{
          href: isSuperAdmin ? null : undefined,
          title: isTenant ? (isES ? 'Contrato' : 'Lease') : isStaff ? (isES ? 'Mis Tareas' : 'My Tasks') : isOwner ? 'Properties' : 'Properties',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={
                focused
                  ? isTenant
                    ? 'book'
                    : isStaff
                    ? 'clipboard'
                    : 'business'
                  : isTenant
                  ? 'book-outline'
                  : isStaff
                  ? 'clipboard-outline'
                  : 'business-outline'
              }
              size={21}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="rent"
        listeners={{
          tabPress: () => {
            if (isTenant) {
              roleStore.setTenantMenu('payments');
            }
            if (isOwner) {
              roleStore.setOwnerMenu('financials');
            }
            if (isStaff) {
              roleStore.setStaffMenu('completed');
            }
          },
        }}
        options={{
          href: isSuperAdmin ? null : undefined,
          title: isTenant ? (isES ? 'Pagos' : 'Payments') : isStaff ? (isES ? 'Historial' : 'History') : isOwner ? 'Financials' : 'Rent',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={
                focused
                  ? isTenant
                    ? 'card'
                    : isStaff
                    ? 'time'
                    : 'card'
                  : isTenant
                  ? 'card-outline'
                  : isStaff
                  ? 'time-outline'
                  : 'card-outline'
              }
              size={21}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="tenants"
        listeners={{
          tabPress: () => {
            if (isTenant) {
              roleStore.setTenantMenu('maintenance');
            }
            if (isOwner) {
              roleStore.setOwnerMenu('statements');
            }
            if (isStaff) {
              roleStore.setStaffMenu('profile');
            }
          },
        }}
        options={{
          href: isOwner || isSuperAdmin ? null : undefined,
          title: isTenant ? (isES ? 'Reparaciones' : 'Repairs') : isStaff ? (isES ? 'Perfil' : 'Profile') : 'Tenants',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={
                focused
                  ? isTenant
                    ? 'construct'
                    : isStaff
                    ? 'person'
                    : 'people'
                  : isTenant
                  ? 'construct-outline'
                  : isStaff
                  ? 'person-outline'
                  : 'people-outline'
              }
              size={21}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
