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
import { AuthRouteGate } from '@/components/wll/AuthRouteGate';
import { ROUTE_ALLOWED_ROLES } from '@/utils/accessControl';
import { drawerStore } from '@/store/drawerStore';
import { useAppRole } from '@/store/roleStore';

interface PropertyManagerAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: 'Active' | 'Suspended' | 'Revoked';
}

interface OwnerPropertySummary {
  id: string;
  name: string;
  managerId?: string | null;
  manager?: string | null;
}

function showMessage(title: string, message: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

function extractErrorMessage(err: any, fallback: string): string {
  const raw = err?.error?.message ?? err?.message;
  if (Array.isArray(raw) && raw.length > 0) return String(raw[0]);
  if (typeof raw === 'string' && raw.trim()) return raw;
  return fallback;
}

function PropertyManagersContent() {
  const [role] = useAppRole();
  const [managers, setManagers] = useState<PropertyManagerAccount[]>([]);
  const [ownerProperties, setOwnerProperties] = useState<OwnerPropertySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [assignPropId, setAssignPropId] = useState<string>('');
  const [showPass, setShowPass] = useState(false);
  const [creating, setCreating] = useState(false);

  const [editingManager, setEditingManager] = useState<PropertyManagerAccount | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [assignModalManager, setAssignModalManager] = useState<PropertyManagerAccount | null>(null);
  const [assigningProp, setAssigningProp] = useState(false);

  const fetchManagersAndProperties = useCallback(async () => {
    const [usersRes, propsRes] = await Promise.all([
      apiFetch('/api/v1/users?role=PROPERTY_MANAGER'),
      apiFetch('/api/v1/properties'),
    ]);

    let nextManagers: PropertyManagerAccount[] | null = null;
    let nextError: string | null = null;
    if (!usersRes.ok) {
      const err = await usersRes.json().catch(() => ({}));
      nextError = extractErrorMessage(err, 'Could not load property managers.');
    } else {
      const rows = await usersRes.json();
      if (Array.isArray(rows)) {
        nextManagers = rows.map((u: any) => ({
          id: String(u.id),
          name: String(u.name || u.fullName || u.email || 'Property Manager'),
          email: String(u.email || ''),
          phone: String(u.phone || ''),
          role: String(u.role || 'Property Manager'),
          status:
            u.status === 'Suspended' || u.status === 'Revoked'
              ? u.status
              : 'Active',
        }));
      }
    }

    let nextProperties: OwnerPropertySummary[] | null = null;
    if (propsRes.ok) {
      const propRows = await propsRes.json();
      if (Array.isArray(propRows)) {
        nextProperties = propRows.map((p: any) => ({
          id: String(p.id),
          name: String(p.name || 'Property'),
          managerId: p.managerId ? String(p.managerId) : null,
          manager: p.manager ? String(p.manager) : null,
        }));
      }
    }

    return { nextManagers, nextProperties, nextError };
  }, []);

  const loadManagersAndProperties = useCallback(async () => {
    setLoading(true);
    setErrorBanner(null);
    try {
      const { nextManagers, nextProperties, nextError } =
        await fetchManagersAndProperties();
      if (nextError) setErrorBanner(nextError);
      if (nextManagers) setManagers(nextManagers);
      if (nextProperties) setOwnerProperties(nextProperties);
    } catch {
      setErrorBanner('Network error while loading property managers.');
    } finally {
      setLoading(false);
    }
  }, [fetchManagersAndProperties]);

  useEffect(() => {
    if (role !== 'owner') return;
    let cancelled = false;
    void (async () => {
      try {
        const { nextManagers, nextProperties, nextError } =
          await fetchManagersAndProperties();
        if (cancelled) return;
        setErrorBanner(nextError);
        if (nextManagers) setManagers(nextManagers);
        if (nextProperties) setOwnerProperties(nextProperties);
      } catch {
        if (!cancelled) {
          setErrorBanner('Network error while loading property managers.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [role, fetchManagersAndProperties]);

  const filteredManagers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return managers;
    return managers.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q),
    );
  }, [managers, search]);

  if (role !== 'owner') {
    return <Redirect href={'/(tabs)/dashboard' as any} />;
  }

  const assignedPropertiesForManager = (managerId: string) =>
    ownerProperties.filter((p) => p.managerId === managerId);

  const handleCreateManager = async () => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();
    if (!trimmedName || !trimmedEmail) {
      showMessage('Required Fields', 'Please enter full name and email address.');
      return;
    }
    if (trimmedPassword.length < 6) {
      showMessage('Password Required', 'Please set an initial password of at least 6 characters.');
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
          role: 'PROPERTY_MANAGER',
          password: trimmedPassword,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showMessage('Create Failed', extractErrorMessage(err, 'Could not create property manager account.'));
        return;
      }
      const created = await res.json();
      const createdAccount: PropertyManagerAccount = {
        id: String(created.id),
        name: String(created.name || created.fullName || trimmedName),
        email: String(created.email || trimmedEmail),
        phone: String(created.phone || phone.trim() || ''),
        role: String(created.role || 'Property Manager'),
        status: created.status === 'Suspended' ? 'Suspended' : 'Active',
      };

      if (assignPropId) {
        const assignRes = await apiFetch(`/api/v1/properties/${assignPropId}/assign-manager`, {
          method: 'PATCH',
          body: JSON.stringify({ managerId: createdAccount.id }),
        });
        if (!assignRes.ok) {
          const assignErr = await assignRes.json().catch(() => ({}));
          showMessage(
            'Created With Assignment Warning',
            `${trimmedName} was created, but assigning the selected property failed: ${extractErrorMessage(assignErr, 'Assignment failed')}`,
          );
        }
      }

      setManagers((prev) => [createdAccount, ...prev.filter((x) => x.id !== createdAccount.id)]);
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setAssignPropId('');
      setShowAddForm(false);
      await loadManagersAndProperties();
      setManagers((prev) =>
        prev.some((x) => x.id === createdAccount.id) ? prev : [createdAccount, ...prev],
      );
      showMessage('Property Manager Added', `${trimmedName} created successfully.`);
    } catch {
      showMessage('Network Error', 'Could not reach server to create property manager.');
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (mgr: PropertyManagerAccount) => {
    setEditingManager(mgr);
    setEditName(mgr.name);
    setEditEmail(mgr.email);
    setEditPhone(mgr.phone);
  };

  const handleSaveEdit = async () => {
    if (!editingManager) return;
    const trimmedName = editName.trim();
    const trimmedEmail = editEmail.trim().toLowerCase();
    if (!trimmedName || !trimmedEmail) {
      showMessage('Required Fields', 'Name and email are required.');
      return;
    }

    setSavingEdit(true);
    try {
      const res = await apiFetch(`/api/v1/users/${editingManager.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: trimmedName,
          email: trimmedEmail,
          phone: editPhone.trim(),
          role: 'PROPERTY_MANAGER',
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showMessage('Update Failed', extractErrorMessage(err, 'Could not update property manager.'));
        return;
      }
      const updated = await res.json();
      setManagers((prev) =>
        prev.map((x) =>
          x.id === editingManager.id
            ? {
                ...x,
                name: String(updated.name || trimmedName),
                email: String(updated.email || trimmedEmail),
                phone: String(updated.phone || editPhone.trim()),
              }
            : x,
        ),
      );
      setEditingManager(null);
      showMessage('Updated', `${trimmedName} updated successfully.`);
    } catch {
      showMessage('Network Error', 'Could not reach server to update property manager.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleStatus = async (mgr: PropertyManagerAccount) => {
    const nextStatus = mgr.status === 'Active' ? 'Suspended' : 'Active';
    try {
      const res = await apiFetch(`/api/v1/users/${mgr.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showMessage('Update Failed', extractErrorMessage(err, 'Could not update manager status.'));
        return;
      }
      setManagers((prev) =>
        prev.map((x) => (x.id === mgr.id ? { ...x, status: nextStatus } : x)),
      );
    } catch {
      showMessage('Network Error', 'Could not update manager status.');
    }
  };

  const handleDeleteManager = (mgr: PropertyManagerAccount) => {
    const performDelete = async () => {
      try {
        const res = await apiFetch(`/api/v1/users/${mgr.id}`, { method: 'DELETE' });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          showMessage('Delete Failed', extractErrorMessage(err, 'Could not remove property manager.'));
          return;
        }
        setManagers((prev) => prev.filter((x) => x.id !== mgr.id));
        await loadManagersAndProperties();
        showMessage('Removed', `${mgr.name} removed.`);
      } catch {
        showMessage('Network Error', 'Could not reach server to remove property manager.');
      }
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (window.confirm(`Remove Property Manager ${mgr.name} (${mgr.email})?`)) {
        void performDelete();
      }
      return;
    }

    Alert.alert(
      'Remove Property Manager',
      `Remove Property Manager ${mgr.name} (${mgr.email})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => void performDelete() },
      ],
    );
  };

  const handleTogglePropertyAssignment = async (
    mgr: PropertyManagerAccount,
    prop: OwnerPropertySummary,
  ) => {
    setAssigningProp(true);
    const isCurrentlyAssigned = prop.managerId === mgr.id;
    try {
      const res = await apiFetch(`/api/v1/properties/${prop.id}/assign-manager`, {
        method: 'PATCH',
        body: JSON.stringify({ managerId: isCurrentlyAssigned ? null : mgr.id }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showMessage('Assignment Failed', extractErrorMessage(err, 'Could not update property assignment.'));
        return;
      }
      await loadManagersAndProperties();
    } catch {
      showMessage('Network Error', 'Could not update property assignment.');
    } finally {
      setAssigningProp(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => drawerStore.open('Property Managers')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="menu" size={24} color="#102A5C" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Property Managers</Text>
            <Text style={styles.headerSubtitle}>Add & Assign Managers to Your Properties</Text>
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
        {errorBanner && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle-outline" size={16} color="#B91C1C" />
            <Text style={styles.errorBannerText}>{errorBanner}</Text>
          </View>
        )}

        <View style={styles.toolbar}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={16} color="#64748B" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search manager by name, email, or phone..."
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
              {showAddForm ? 'Close' : 'Add Manager'}
            </Text>
          </TouchableOpacity>
        </View>

        {showAddForm && (
          <View style={styles.card}>
            <Text style={styles.cardHeading}>ADD NEW PROPERTY MANAGER</Text>
            <View style={styles.divider} />

            <Text style={styles.label}>FULL NAME *</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Full name"
              placeholderTextColor="#64748B"
              style={styles.input}
            />

            <Text style={styles.label}>EMAIL ADDRESS *</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="manager@company.com"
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

            <Text style={styles.label}>INITIAL PASSWORD *</Text>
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

            {ownerProperties.length > 0 && (
              <>
                <Text style={styles.label}>ASSIGN PROPERTY ON CREATE (OPTIONAL)</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
                >
                  <TouchableOpacity
                    style={[
                      styles.chipBtn,
                      !assignPropId && styles.chipBtnActive,
                    ]}
                    onPress={() => setAssignPropId('')}
                  >
                    <Text style={[styles.chipText, !assignPropId && styles.chipTextActive]}>
                      Assign Later
                    </Text>
                  </TouchableOpacity>
                  {ownerProperties.map((p) => {
                    const selected = assignPropId === p.id;
                    return (
                      <TouchableOpacity
                        key={p.id}
                        style={[styles.chipBtn, selected && styles.chipBtnActive]}
                        onPress={() => setAssignPropId(p.id)}
                      >
                        <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                          {p.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </>
            )}

            <TouchableOpacity
              style={[styles.primaryBtn, { opacity: creating ? 0.6 : 1, marginTop: 4 }]}
              onPress={handleCreateManager}
              disabled={creating}
            >
              <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>
                {creating ? 'Creating...' : 'Create Property Manager'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardHeading}>
              PROPERTY MANAGERS ({loading ? '...' : filteredManagers.length})
            </Text>
            <TouchableOpacity onPress={() => void loadManagersAndProperties()}>
              <Ionicons name="refresh-outline" size={18} color="#2563EB" />
            </TouchableOpacity>
          </View>
          <View style={styles.divider} />

          {loading ? (
            <View style={{ paddingVertical: 24, alignItems: 'center', gap: 8 }}>
              <ActivityIndicator size="small" color="#2563EB" />
              <Text style={styles.muted}>Loading property managers...</Text>
            </View>
          ) : filteredManagers.length === 0 ? (
            <Text style={[styles.muted, { textAlign: 'center', paddingVertical: 18 }]}>
              No property managers found. Tap &ldquo;Add Manager&rdquo; above to create one.
            </Text>
          ) : (
            filteredManagers.map((mgr) => {
              const assignedProps = assignedPropertiesForManager(mgr.id);
              return (
                <View key={mgr.id} style={styles.rowCard}>
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={styles.row}>
                      <Text style={styles.mgrName}>{mgr.name}</Text>
                      <View
                        style={[
                          styles.statusPill,
                          {
                            backgroundColor:
                              mgr.status === 'Active' ? '#ECFDF5' : '#FEF3C7',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            {
                              color:
                                mgr.status === 'Active' ? '#059669' : '#D97706',
                            },
                          ]}
                        >
                          {mgr.status}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.mgrMeta}>
                      {mgr.email}{mgr.phone ? ` • ${mgr.phone}` : ''}
                    </Text>
                    <Text style={styles.mgrStats}>
                      {assignedProps.length > 0
                        ? `Managing: ${assignedProps.map((p) => p.name).join(', ')}`
                        : 'No properties assigned yet'}
                    </Text>
                  </View>

                  <View style={styles.actionGroup}>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => setAssignModalManager(mgr)}
                    >
                      <Ionicons name="business-outline" size={15} color="#1765F5" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => openEdit(mgr)}
                    >
                      <Ionicons name="create-outline" size={15} color="#0F172A" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => void handleToggleStatus(mgr)}
                    >
                      <Ionicons
                        name={
                          mgr.status === 'Active'
                            ? 'pause-circle-outline'
                            : 'play-circle-outline'
                        }
                        size={15}
                        color={mgr.status === 'Active' ? '#D97706' : '#059669'}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => handleDeleteManager(mgr)}
                    >
                      <Ionicons name="trash-outline" size={15} color="#DC2626" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Edit Manager Modal */}
      <Modal
        visible={!!editingManager}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingManager(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.modalTitle}>Edit Property Manager</Text>
              <TouchableOpacity onPress={() => setEditingManager(null)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={styles.divider} />

            <Text style={styles.label}>FULL NAME *</Text>
            <TextInput
              value={editName}
              onChangeText={setEditName}
              style={styles.input}
            />

            <Text style={styles.label}>EMAIL ADDRESS *</Text>
            <TextInput
              value={editEmail}
              onChangeText={setEditEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />

            <Text style={styles.label}>PHONE</Text>
            <TextInput
              value={editPhone}
              onChangeText={setEditPhone}
              keyboardType="phone-pad"
              style={styles.input}
            />

            <TouchableOpacity
              style={[styles.primaryBtn, { opacity: savingEdit ? 0.6 : 1 }]}
              onPress={handleSaveEdit}
              disabled={savingEdit}
            >
              <Text style={styles.primaryBtnText}>
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Assign Properties to Manager Modal */}
      <Modal
        visible={!!assignModalManager}
        transparent
        animationType="fade"
        onRequestClose={() => setAssignModalManager(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.modalTitle}>Assign Properties</Text>
                <Text style={styles.mgrMeta}>
                  {assignModalManager?.name} ({assignModalManager?.email})
                </Text>
              </View>
              <TouchableOpacity onPress={() => setAssignModalManager(null)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={styles.divider} />

            {ownerProperties.length === 0 ? (
              <Text style={[styles.muted, { paddingVertical: 14, textAlign: 'center' }]}>
                You do not have any properties yet. Create a property first to assign a manager.
              </Text>
            ) : (
              <ScrollView style={{ maxHeight: 280 }} contentContainerStyle={{ gap: 8 }}>
                {ownerProperties.map((prop) => {
                  const isAssigned = assignModalManager && prop.managerId === assignModalManager.id;
                  return (
                    <TouchableOpacity
                      key={prop.id}
                      disabled={assigningProp}
                      style={[
                        styles.assignPropRow,
                        isAssigned && styles.assignPropRowActive,
                      ]}
                      onPress={() =>
                        assignModalManager &&
                        void handleTogglePropertyAssignment(assignModalManager, prop)
                      }
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.mgrName}>{prop.name}</Text>
                        <Text style={styles.mgrMeta}>
                          {isAssigned
                            ? 'Assigned to this manager'
                            : prop.manager
                            ? `Currently: ${prop.manager}`
                            : 'Unassigned'}
                        </Text>
                      </View>
                      <Ionicons
                        name={isAssigned ? 'checkmark-circle' : 'add-circle-outline'}
                        size={20}
                        color={isAssigned ? '#059669' : '#2563EB'}
                      />
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            <TouchableOpacity
              style={[styles.primaryBtn, { marginTop: 6 }]}
              onPress={() => setAssignModalManager(null)}
            >
              <Text style={styles.primaryBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default function ManagersScreen() {
  return (
    <AuthRouteGate allowedRoles={ROUTE_ALLOWED_ROLES['/managers']}>
      <PropertyManagersContent />
    </AuthRouteGate>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#EFF6FF' },
  topHeader: {
    height: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: { padding: 4 },
  backBtn: { padding: 6 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#102A5C' },
  headerSubtitle: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorBannerText: { flex: 1, fontSize: 12, color: '#991B1B', fontWeight: '600' },
  toolbar: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  searchBox: {
    flex: 1,
    height: 42,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13, color: '#0F172A' },
  primaryBtn: {
    height: 42,
    paddingHorizontal: 14,
    backgroundColor: '#1765F5',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    gap: 10,
  },
  cardHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: '#102A5C',
    letterSpacing: 0.4,
  },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 2 },
  label: { fontSize: 11, fontWeight: '700', color: '#475569', marginTop: 4 },
  input: {
    height: 42,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 13,
    color: '#0F172A',
    backgroundColor: '#F8FAFC',
  },
  chipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  chipBtnActive: {
    borderColor: '#1765F5',
    backgroundColor: '#EFF6FF',
  },
  chipText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  chipTextActive: { color: '#1765F5' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowCard: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mgrName: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  mgrMeta: { fontSize: 12, color: '#64748B' },
  mgrStats: { fontSize: 11, color: '#1765F5', fontWeight: '600' },
  statusPill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  statusText: { fontSize: 10, fontWeight: '700' },
  actionGroup: { flexDirection: 'row', gap: 6 },
  actionBtn: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  muted: { fontSize: 13, color: '#64748B' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  modalTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  assignPropRow: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  assignPropRowActive: {
    borderColor: '#A7F3D0',
    backgroundColor: '#ECFDF5',
  },
});
