import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAppLanguage, roleStore } from '@/store/roleStore';

export type CollectionDrawerMenu = 'dashboard' | 'invoices' | 'payments' | 'ledger' | 'profile';

export interface CollectionMoreDrawerProps {
  visible: boolean;
  onClose: () => void;
  activeMenu: CollectionDrawerMenu;
  onSelectMenu: (menu: CollectionDrawerMenu) => void;
}

export function CollectionMoreDrawer({
  visible,
  onClose,
  activeMenu,
  onSelectMenu,
}: CollectionMoreDrawerProps) {
  const [language, setLanguage] = useAppLanguage();
  const isES = language === 'ES';

  const menuItems: {
    id: CollectionDrawerMenu;
    label: string;
    sub: string;
    icon: keyof typeof Ionicons.glyphMap;
  }[] = [
    {
      id: 'dashboard',
      label: isES ? 'Tablero Principal' : 'Financial Dashboard',
      sub: isES ? 'Cobranzas, saldos vencidos y flujo de caja' : 'Overdue balances, cashflow & metrics',
      icon: 'grid-outline',
    },
    {
      id: 'invoices',
      label: isES ? 'Facturas de Inquilinos' : 'Tenant Invoices',
      sub: isES ? 'Crear facturas, pendientes y vencidas' : 'Create invoices, overdue & paid bills',
      icon: 'document-text-outline',
    },
    {
      id: 'payments',
      label: isES ? 'Historial de Pagos' : 'Payment History',
      sub: isES ? 'Transacciones ACH, tarjetas y recibos' : 'Audit ledger, ACH, cards & receipts',
      icon: 'card-outline',
    },
    {
      id: 'ledger',
      label: isES ? 'Libro de Rentas' : 'Tenant Ledger',
      sub: isES ? 'Balance de cuenta corriente por inquilino' : 'Running resident accounting balances',
      icon: 'book-outline',
    },
    {
      id: 'profile',
      label: isES ? 'Perfil y Seguridad' : 'Profile & Security',
      sub: isES ? 'Credenciales de acceso y preferencias' : 'Account settings & security credentials',
      icon: 'person-outline',
    },
  ];

  const handleSignOut = () => {
    const doLogout = () => {
      onClose();
      roleStore.setRole('property_manager');
      router.replace('/(auth)/login' as any);
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to sign out?')) {
        doLogout();
      }
    } else {
      Alert.alert(
        isES ? 'Cerrar Sesión' : 'Sign Out',
        isES ? '¿Desea salir del portal de cobranzas?' : 'Are you sure you want to sign out of Collection Manager?',
        [
          { text: isES ? 'Cancelar' : 'Cancel', style: 'cancel' },
          { text: isES ? 'Cerrar Sesión' : 'Sign Out', style: 'destructive', onPress: doLogout },
        ]
      );
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        {/* Backdrop tap area */}
        <TouchableOpacity
          style={styles.backdropDismiss}
          activeOpacity={1}
          onPress={onClose}
        />

        {/* Bottom Sheet Card (Footer More Menu - NOT A SIDEBAR) */}
        <View style={styles.bottomSheetCard}>
          {/* Top Drag Handle Indicator */}
          <View style={styles.handleIndicator} />

          {/* Header Row */}
          <View style={styles.headerRow}>
            <View style={styles.brandRow}>
              <View style={styles.brandIconBox}>
                <Ionicons name="shield-checkmark" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.brandTextCol}>
                <Text style={styles.brandTitle}>WhatsLandlord</Text>
                <Text style={styles.brandSubtitle}>
                  {isES ? 'Menú de Cobranzas (Más Opciones)' : 'Collection Manager (More Options)'}
                </Text>
              </View>
            </View>

            {/* Close Button */}
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Ionicons name="close" size={22} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Navigation Menus List */}
          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
            <View style={styles.menuList}>
              {menuItems.map((item) => {
                const isActive = activeMenu === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.menuItem, isActive && styles.menuItemActive]}
                    onPress={() => {
                      onSelectMenu(item.id);
                      onClose();
                    }}
                    activeOpacity={0.75}
                  >
                    <View
                      style={[
                        styles.menuIconBox,
                        isActive && styles.menuIconBoxActive,
                      ]}
                    >
                      <Ionicons
                        name={item.icon}
                        size={20}
                        color={isActive ? '#1677F9' : '#1E293B'}
                      />
                    </View>

                    <View style={styles.menuTextCol}>
                      <Text
                        style={[
                          styles.menuItemText,
                          isActive && styles.menuItemTextActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                      <Text style={styles.menuItemSubText}>{item.sub}</Text>
                    </View>

                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={isActive ? '#1677F9' : '#94A3B8'}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Language Switcher */}
            <TouchableOpacity
              style={styles.bottomActionRow}
              onPress={() => setLanguage(isES ? 'EN' : 'ES')}
              activeOpacity={0.7}
            >
              <View style={[styles.bottomActionIconBox, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="globe-outline" size={18} color="#1677F9" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.actionTitle}>
                  {isES ? 'Idioma del Sistema' : 'System Language'}
                </Text>
                <Text style={styles.actionSub}>
                  {isES ? '🇪🇸 Español (ES) • Toca para cambiar' : '🇺🇸 English (US) • Tap to switch'}
                </Text>
              </View>
              <View style={styles.langPill}>
                <Text style={styles.langPillText}>{isES ? 'ES' : 'EN'}</Text>
              </View>
            </TouchableOpacity>

            {/* Sign Out Button */}
            <TouchableOpacity
              style={styles.bottomActionRow}
              onPress={handleSignOut}
              activeOpacity={0.7}
            >
              <View style={[styles.bottomActionIconBox, { backgroundColor: '#FEF2F2' }]}>
                <Ionicons name="log-out-outline" size={18} color="#DC2626" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionTitle, { color: '#DC2626' }]}>
                  {isES ? 'Cerrar Sesión' : 'Sign Out'}
                </Text>
                <Text style={styles.actionSub}>
                  {isES ? 'Salir del portal de cobranzas' : 'Exit collection manager session'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#FCA5A5" />
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end', // Displays as a bottom sheet, NOT a sidebar
  },
  backdropDismiss: {
    flex: 1,
  },
  bottomSheetCard: {
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    paddingHorizontal: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 20,
  },
  handleIndicator: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#1677F9',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1677F9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  brandTextCol: {
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#102A5C',
    letterSpacing: -0.3,
  },
  brandSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuList: {
    gap: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  menuItemActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  menuIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIconBoxActive: {
    backgroundColor: '#DBEAFE',
    borderColor: '#93C5FD',
  },
  menuTextCol: {
    flex: 1,
  },
  menuItemText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#1E293B',
  },
  menuItemTextActive: {
    color: '#1677F9',
    fontWeight: '800',
  },
  menuItemSubText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 14,
  },
  bottomActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginBottom: 8,
  },
  bottomActionIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
  },
  actionSub: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 1,
  },
  langPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  langPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1677F9',
  },
});
