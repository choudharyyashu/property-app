import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { apiFetch } from '@/config/api';
import { drawerStore } from '@/store/drawerStore';
import { useAppRole } from '@/store/roleStore';
import { AuthRouteGate } from '@/components/wll/AuthRouteGate';
import { ROUTE_ALLOWED_ROLES } from '@/utils/accessControl';

interface OwnerAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: 'Active' | 'Suspended' | 'Revoked';
  propertiesCount?: number;
  assignedManagersCount?: number;
  tenantsCount?: number;
}

function showMessage(title: string, message: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

function extractApiErrorMessage(err: unknown, fallback: string): string {
  const payload = err as { message?: string | string[]; error?: { message?: string | string[] } } | null;
  const raw = payload?.error?.message ?? payload?.message;
  if (Array.isArray(raw)) {
    const joined = raw.filter(Boolean).join(', ');
    if (joined) return joined;
  } else if (typeof raw === 'string' && raw.trim()) {
    return raw;
  }
  return fallback;
}

function OwnersScreenContent() {
  const [role] = useAppRole();
  const [owners, setOwners] = useState<OwnerAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('Owner@123');
  const [showPass, setShowPass] = useState(false);
  const [creating, setCreating] = useState(false);

  const [viewingOwner, setViewingOwner] = useState<OwnerAccount | null>(null);
  const [editingOwner, setEditingOwner] = useState<OwnerAccount | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchOwnersList = useCallback(async (): Promise<OwnerAccount[] | null> => {
    const usersRes = await apiFetch('/api/v1/users?role=OWNER');
    if (!usersRes.ok) {
      return null;
    }
    const rows = await usersRes.json();
    if (!Array.isArray(rows)) {
      return null;
    }
    return rows.map((u: any) => ({
      id: String(u.id),
      name: String(u.name || u.fullName || u.email || 'Owner'),
      email: String(u.email || ''),
      phone: String(u.phone || ''),
      role: String(u.role || 'Owner'),
      status:
        u.status === 'Suspended' || u.status === 'Revoked'
          ? u.status
          : 'Active',
      propertiesCount: Number(u.propertiesCount ?? 0),
      assignedManagersCount: Number(u.assignedManagersCount ?? 0),
      tenantsCount: Number(u.tenantsCount ?? 0),
    }));
  }, []);

  const loadOwners = useCallback(async () => {
    setLoading(true);
    try {
      const nextOwners = await fetchOwnersList();
      if (nextOwners) {
        setOwners(nextOwners);
      }
    } catch {
      // Keep current list on transient network errors
    } finally {
      setLoading(false);
    }
  }, [fetchOwnersList]);

  useEffect(() => {
    if (role !== 'super_admin') return;
    let cancelled = false;
    void (async () => {
      try {
        const nextOwners = await fetchOwnersList();
        if (!cancelled && nextOwners) {
          setOwners(nextOwners);
        }
      } catch {
        // Keep current list on transient network errors
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [role, fetchOwnersList]);

  const filteredOwners = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return owners;
    return owners.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q),
    );
  }, [owners, search]);

  if (role !== 'super_admin') {
    return <Redirect href={'/(tabs)/dashboard' as any} />;
  }

  const handleCreateOwner = async () => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedName || !trimmedEmail) {
      showMessage('Required Fields', 'Please enter owner full name and email address.');
      return;
    }

    setCreating(true);
    try {
      const res = await apiFetch('/api/v1/users', {
        method: 'POST',
        body: JSON.stringify({
          fullName: trimmedName,
          email: trimmedEmail,
          phone: phone.trim() || undefined,
          role: 'OWNER',
          password: password.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showMessage('Create Failed', extractApiErrorMessage(err, 'Could not create owner account.'));
        return;
      }
      const created = await res.json();
      setOwners((prev) => [
        {
          id: String(created.id),
          name: String(created.name || created.fullName || trimmedName),
          email: String(created.email || trimmedEmail),
          phone: String(created.phone || phone.trim() || ''),
          role: String(created.role || 'Owner'),
          status: created.status === 'Suspended' ? 'Suspended' : 'Active',
          propertiesCount: 0,
          assignedManagersCount: 0,
          tenantsCount: 0,
        },
        ...prev,
      ]);
      setFullName('');
      setEmail('');
      setPhone('');
      setShowAddForm(false);
      showMessage('Owner Created', `${trimmedName} added as Owner.`);
    } catch {
      showMessage('Network Error', 'Could not reach server to create owner account.');
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (owner: OwnerAccount) => {
    setEditingOwner(owner);
    setEditName(owner.name);
    setEditEmail(owner.email);
    setEditPhone(owner.phone);
  };

  const handleSaveEdit = async () => {
    if (!editingOwner) return;
    const trimmedName = editName.trim();
    const trimmedEmail = editEmail.trim().toLowerCase();
    if (!trimmedName || !trimmedEmail) {
      showMessage('Required Fields', 'Name and email are required.');
      return;
    }

    setSavingEdit(true);
    try {
      const res = await apiFetch(`/api/v1/users/${editingOwner.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: trimmedName,
          email: trimmedEmail,
          phone: editPhone.trim(),
          role: 'OWNER',
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showMessage('Update Failed', extractApiErrorMessage(err, 'Could not update owner account.'));
        return;
      }
      const updated = await res.json();
      setOwners((prev) =>
        prev.map((x) =>
          x.id === editingOwner.id
            ? {
                ...x,
                name: String(updated.name || trimmedName),
                email: String(updated.email || trimmedEmail),
                phone: String(updated.phone || editPhone.trim()),
              }
            : x,
        ),
      );
      setEditingOwner(null);
      showMessage('Updated', `${trimmedName} updated successfully.`);
    } catch {
      showMessage('Network Error', 'Could not reach server to update owner.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleStatus = async (owner: OwnerAccount) => {
    const nextStatus = owner.status === 'Active' ? 'Suspended' : 'Active';
    try {
      const res = await apiFetch(`/api/v1/users/${owner.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showMessage('Update Failed', extractApiErrorMessage(err, 'Could not update owner status.'));
        return;
      }
      setOwners((prev) =>
        prev.map((x) => (x.id === owner.id ? { ...x, status: nextStatus } : x)),
      );
    } catch {
      showMessage('Network Error', 'Could not update owner status.');
    }
  };

  const handleDeleteOwner = (owner: OwnerAccount) => {
    const performDelete = async () => {
      try {
        const res = await apiFetch(`/api/v1/users/${owner.id}`, { method: 'DELETE' });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          showMessage('Delete Failed', extractApiErrorMessage(err, 'Could not remove owner account.'));
          return;
        }
        setOwners((prev) => prev.filter((x) => x.id !== owner.id));
        if (viewingOwner?.id === owner.id) setViewingOwner(null);
        showMessage('Deleted', `${owner.name} removed.`);
      } catch {
        showMessage('Network Error', 'Could not reach server to delete owner.');
      }
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (window.confirm(`Remove owner account ${owner.name} (${owner.email})?`)) {
        void performDelete();
      }
      return;
    }

    Alert.alert(
      'Delete Owner',
      `Remove owner account ${owner.name} (${owner.email})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => void performDelete() },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => drawerStore.open('Owners')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="menu" size={24} color="#102A5C" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Owners</Text>
            <Text style={styles.headerSubtitle}>Platform Owner Accounts & Portfolios</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.replace('/(tabs)/dashboard' as any)}
          activeOpacity={0.7}
        >
          <Ionicons name="close" size={22} color="#64748B" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 14, paddingBottom: 60, gap: 12 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.toolbar}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={16} color="#64748B" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search owner by name, email, or phone..."
              placeholderTextColor="#64748B"
              style={styles.searchInput}
            />
          </View>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => setShowAddForm((prev) => !prev)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={showAddForm ? 'close-outline' : 'person-add-outline'}
              size={16}
              color="#FFFFFF"
            />
            <Text style={styles.primaryBtnText}>
              {showAddForm ? 'Close' : 'Add Owner'}
            </Text>
          </TouchableOpacity>
        </View>

        {showAddForm && (
          <View style={styles.card}>
            <Text style={styles.cardHeading}>PROVISION NEW OWNER ACCOUNT</Text>
            <View style={styles.divider} />

            <Text style={styles.label}>FULL NAME *</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Alex Morgan"
              placeholderTextColor="#64748B"
              style={styles.input}
            />

            <Text style={styles.label}>EMAIL ADDRESS *</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="owner@company.com"
              placeholderTextColor="#64748B"
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />

            <Text style={styles.label}>PHONE NUMBER</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="+1 555 010 2030"
              placeholderTextColor="#64748B"
              keyboardType="phone-pad"
              style={styles.input}
            />

            <Text style={styles.label}>TEMPORARY PASSWORD</Text>
            <View style={[styles.input, styles.rowBetween]}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
                placeholder="Minimum 6 characters"
                placeholderTextColor="#64748B"
                style={{ flex: 1, color: '#0F172A' }}
              />
              <TouchableOpacity onPress={() => setShowPass((v) => !v)}>
                <Ionicons
                  name={showPass ? 'eye-off-outline' : 'eye-outline'}
                  size={17}
                  color="#64748B"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.primaryBtn, { opacity: creating ? 0.6 : 1 }]}
              onPress={handleCreateOwner}
              disabled={creating}
            >
              <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>
                {creating ? 'Creating...' : 'Create Owner Account'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardHeading}>
              Registered Owners ({loading ? '...' : filteredOwners.length})
            </Text>
            <TouchableOpacity onPress={() => void loadOwners()}>
              <Ionicons name="refresh-outline" size={18} color="#2563EB" />
            </TouchableOpacity>
          </View>
          <View style={styles.divider} />

          {loading ? (
            <View style={{ paddingVertical: 24, alignItems: 'center', gap: 8 }}>
              <ActivityIndicator size="small" color="#2563EB" />
              <Text style={styles.muted}>Loading owner accounts...</Text>
            </View>
          ) : filteredOwners.length === 0 ? (
            <Text style={[styles.muted, { textAlign: 'center', paddingVertical: 18 }]}>
              No owner accounts found.
            </Text>
          ) : (
            filteredOwners.map((owner) => (
              <TouchableOpacity
                key={owner.id}
                style={styles.ownerRow}
                onPress={() => setViewingOwner(owner)}
                activeOpacity={0.8}
              >
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={styles.row}>
                    <Text style={styles.ownerName}>{owner.name}</Text>
                    <View
                      style={[
                        styles.statusPill,
                        {
                          backgroundColor:
                            owner.status === 'Active' ? '#ECFDF5' : '#FEF3C7',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          {
                            color:
                              owner.status === 'Active' ? '#059669' : '#D97706',
                          },
                        ]}
                      >
                        {owner.status}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.ownerMeta}>{owner.email}</Text>
                  <Text style={styles.ownerStats}>
                    {owner.propertiesCount ?? 0} Properties •{' '}
                    {owner.assignedManagersCount ?? 0} Managers •{' '}
                    {owner.tenantsCount ?? 0} Tenants
                  </Text>
                </View>

                <View style={styles.actionGroup}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={(e: any) => {
                      e?.stopPropagation?.();
                      openEdit(owner);
                    }}
                  >
                    <Ionicons name="create-outline" size={15} color="#0F172A" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={(e: any) => {
                      e?.stopPropagation?.();
                      void handleToggleStatus(owner);
                    }}
                  >
                    <Ionicons
                      name={
                        owner.status === 'Active'
                          ? 'pause-circle-outline'
                          : 'play-circle-outline'
                      }
                      size={15}
                      color="#2563EB"
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: '#FEF2F2' }]}
                    onPress={(e: any) => {
                      e?.stopPropagation?.();
                      handleDeleteOwner(owner);
                    }}
                  >
                    <Ionicons name="trash-outline" size={15} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      <Modal
        visible={Boolean(viewingOwner)}
        transparent
        animationType="fade"
        onRequestClose={() => setViewingOwner(null)}
      >
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardHeading}>Owner Account Details</Text>
              <TouchableOpacity onPress={() => setViewingOwner(null)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={styles.divider} />
            {viewingOwner && (
              <View style={{ gap: 8 }}>
                <Text style={styles.label}>FULL NAME</Text>
                <Text style={styles.ownerName}>{viewingOwner.name}</Text>
                <Text style={styles.label}>EMAIL</Text>
                <Text style={styles.ownerMeta}>{viewingOwner.email}</Text>
                <Text style={styles.label}>PHONE</Text>
                <Text style={styles.ownerMeta}>
                  {viewingOwner.phone || 'Not provided'}
                </Text>
                <Text style={styles.label}>PORTFOLIO SUMMARY</Text>
                <Text style={styles.ownerMeta}>
                  {viewingOwner.propertiesCount ?? 0} Properties •{' '}
                  {viewingOwner.assignedManagersCount ?? 0} Managers •{' '}
                  {viewingOwner.tenantsCount ?? 0} Tenants ({viewingOwner.status})
                </Text>
              </View>
            )}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.secondaryBtn, { flex: 1 }]}
                onPress={() => {
                  const target = viewingOwner;
                  setViewingOwner(null);
                  if (target) openEdit(target);
                }}
              >
                <Text style={styles.secondaryBtnText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.primaryBtn, { flex: 1 }]}
                onPress={() => setViewingOwner(null)}
              >
                <Text style={styles.primaryBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={Boolean(editingOwner)}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingOwner(null)}
      >
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardHeading}>Edit Owner Account</Text>
              <TouchableOpacity onPress={() => setEditingOwner(null)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={styles.divider} />
            <Text style={styles.label}>FULL NAME *</Text>
            <TextInput
              value={editName}
              onChangeText={setEditName}
              style={styles.input}
              placeholder="Full name"
              placeholderTextColor="#64748B"
            />
            <Text style={styles.label}>EMAIL *</Text>
            <TextInput
              value={editEmail}
              onChangeText={setEditEmail}
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#64748B"
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Text style={styles.label}>PHONE</Text>
            <TextInput
              value={editPhone}
              onChangeText={setEditPhone}
              style={styles.input}
              placeholder="Phone number"
              placeholderTextColor="#64748B"
              keyboardType="phone-pad"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.secondaryBtn, { flex: 1 }]}
                onPress={() => setEditingOwner(null)}
              >
                <Text style={styles.secondaryBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.primaryBtn, { flex: 1, opacity: savingEdit ? 0.6 : 1 }]}
                onPress={handleSaveEdit}
                disabled={savingEdit}
              >
                <Text style={styles.primaryBtnText}>
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default function OwnersScreen() {
  return (
    <AuthRouteGate allowedRoles={ROUTE_ALLOWED_ROLES['/owners']}>
      <OwnersScreenContent />
    </AuthRouteGate>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  iconBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#1765F5',
    fontWeight: '700',
  },
  backBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  searchBox: {
    flex: 1,
    minWidth: 200,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    color: '#142544',
    fontSize: 13,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  cardHeading: {
    color: '#142544',
    fontSize: 13.5,
    fontWeight: '900',
  },
  divider: {
    height: 1,
    backgroundColor: '#DCE6F5',
  },
  label: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  input: {
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 42,
    color: '#142544',
    fontSize: 13,
    fontWeight: '600',
  },
  primaryBtn: {
    backgroundColor: '#1765F5',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  secondaryBtn: {
    backgroundColor: '#F0F6FF',
    borderWidth: 1,
    borderColor: '#1765F5',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: '#1765F5',
    fontSize: 12.5,
    fontWeight: '800',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  muted: {
    color: '#64748B',
    fontSize: 12.5,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  ownerName: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  ownerMeta: {
    color: '#475569',
    fontSize: 12.5,
  },
  ownerStats: {
    color: '#1765F5',
    fontSize: 11.5,
    fontWeight: '700',
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    gap: 10,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
});
