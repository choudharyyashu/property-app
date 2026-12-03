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
import { useCurrency } from '@/store/currencyStore';
import { drawerStore } from '@/store/drawerStore';
import { useAppRole } from '@/store/roleStore';
import { AuthRouteGate } from '@/components/wll/AuthRouteGate';
import { ROUTE_ALLOWED_ROLES } from '@/utils/accessControl';

const CATEGORIES = [
  'MAINTENANCE',
  'ELECTRICITY',
  'WATER',
  'GAS',
  'INTERNET',
  'CLEANING',
  'SECURITY',
  'MANAGEMENT',
  'INSURANCE',
  'TAX',
  'VENDOR',
  'OTHER',
] as const;

interface PropertyOption {
  id: string;
  name: string;
}

interface ExpenseItem {
  id: string;
  propertyId: string;
  propertyName: string;
  category: string;
  vendorName: string;
  description: string;
  amount: number;
  paidAmount: number;
  expenseDate: string;
  paymentStatus: 'PAID' | 'UNPAID' | 'PARTIAL' | 'CANCELLED' | string;
  paymentMethod?: string | null;
}

function showMsg(title: string, message: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

function ExpensesScreenContent() {
  const [role] = useAppRole();
  const { formatCurrency } = useCurrency();
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [properties, setProperties] = useState<PropertyOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const [showAddModal, setShowAddModal] = useState(false);
  const [propertyId, setPropertyId] = useState('');
  const [category, setCategory] = useState<string>('MAINTENANCE');
  const [vendorName, setVendorName] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidAmount, setPaidAmount] = useState('0');
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [saving, setSaving] = useState(false);

  const [payingItem, setPayingItem] = useState<ExpenseItem | null>(null);
  const [payInput, setPayInput] = useState('');
  const [paySaving, setPaySaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [expRes, propRes] = await Promise.all([
        apiFetch('/api/v1/expenses'),
        apiFetch('/api/v1/properties'),
      ]);

      if (propRes.ok) {
        const propRows = await propRes.json();
        if (Array.isArray(propRows)) {
          const opts = propRows.map((p: any) => ({
            id: String(p.id),
            name: String(p.name || 'Property'),
          }));
          setProperties(opts);
          setPropertyId((prev) => prev || opts[0]?.id || '');
        }
      }

      if (expRes.ok) {
        const payload = await expRes.json();
        const rows = Array.isArray(payload?.items)
          ? payload.items
          : Array.isArray(payload)
            ? payload
            : [];
        setExpenses(
          rows.map((e: any) => ({
            id: String(e.id),
            propertyId: String(e.propertyId || ''),
            propertyName: String(e.property?.name || 'Property'),
            category: String(e.category || 'OTHER'),
            vendorName: String(e.vendorName || 'Vendor'),
            description: String(e.description || ''),
            amount: Number(e.amount || 0),
            paidAmount: Number(e.paidAmount || 0),
            expenseDate: String(e.expenseDate || '').split('T')[0],
            paymentStatus: String(e.paymentStatus || 'UNPAID'),
            paymentMethod: e.paymentMethod || null,
          })),
        );
      }
    } catch {
      // Retain existing state if network unavailable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (role === 'property_manager') {
      void loadData();
    }
  }, [role, loadData]);

  const filteredExpenses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((e) => {
      if (selectedCategory !== 'ALL' && e.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        e.vendorName.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.propertyName.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
      );
    });
  }, [expenses, search, selectedCategory]);

  const summary = useMemo(() => {
    const totalAmount = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const totalPaid = expenses.reduce((s, e) => s + (Number(e.paidAmount) || 0), 0);
    return {
      totalAmount,
      totalPaid,
      outstanding: Math.max(0, totalAmount - totalPaid),
    };
  }, [expenses]);

  if (role !== 'property_manager') {
    return <Redirect href={'/(tabs)/dashboard' as any} />;
  }

  const handleCreateExpense = async () => {
    const parsedAmount = Number(amount);
    const parsedPaid = Number(paidAmount || 0);
    if (!propertyId) {
      showMsg('Property Required', 'Please select an assigned property.');
      return;
    }
    if (!vendorName.trim() || !description.trim()) {
      showMsg('Required Fields', 'Please enter vendor name and description.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      showMsg('Invalid Amount', 'Expense amount must be greater than 0.');
      return;
    }
    if (!Number.isFinite(parsedPaid) || parsedPaid < 0 || parsedPaid > parsedAmount) {
      showMsg('Invalid Paid Amount', 'Paid amount must be between 0 and total amount.');
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch('/api/v1/expenses', {
        method: 'POST',
        body: JSON.stringify({
          propertyId,
          category,
          vendorName: vendorName.trim(),
          description: description.trim(),
          amount: parsedAmount,
          paidAmount: parsedPaid,
          expenseDate,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showMsg('Create Failed', err?.message || 'Could not record expense.');
        return;
      }
      setShowAddModal(false);
      setVendorName('');
      setDescription('');
      setAmount('');
      setPaidAmount('0');
      await loadData();
      showMsg('Expense Recorded', 'Property expense added successfully.');
    } catch {
      showMsg('Network Error', 'Could not reach server to create expense.');
    } finally {
      setSaving(false);
    }
  };

  const handleRecordPayment = async () => {
    if (!payingItem) return;
    const amt = Number(payInput);
    const remaining = Math.max(0, payingItem.amount - payingItem.paidAmount);
    if (!Number.isFinite(amt) || amt <= 0 || amt > remaining) {
      showMsg('Invalid Payment', `Enter an amount between 0.01 and ${formatCurrency(remaining)}.`);
      return;
    }
    setPaySaving(true);
    try {
      const res = await apiFetch(`/api/v1/expenses/${payingItem.id}/payments`, {
        method: 'POST',
        body: JSON.stringify({ amount: amt, paymentMethod: 'BANK_TRANSFER' }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showMsg('Payment Failed', err?.message || 'Could not record payment.');
        return;
      }
      setPayingItem(null);
      setPayInput('');
      await loadData();
      showMsg('Payment Recorded', 'Expense payment updated successfully.');
    } catch {
      showMsg('Network Error', 'Could not reach server to record payment.');
    } finally {
      setPaySaving(false);
    }
  };

  const handleDelete = (item: ExpenseItem) => {
    const runDelete = async () => {
      try {
        const res = await apiFetch(`/api/v1/expenses/${item.id}`, { method: 'DELETE' });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          showMsg('Delete Failed', err?.message || 'Could not delete expense.');
          return;
        }
        setExpenses((prev) => prev.filter((x) => x.id !== item.id));
      } catch {
        showMsg('Network Error', 'Could not reach server to delete expense.');
      }
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (window.confirm(`Delete expense "${item.vendorName}" (${formatCurrency(item.amount)})?`)) {
        void runDelete();
      }
      return;
    }

    Alert.alert(
      'Delete Expense',
      `Delete expense "${item.vendorName}" (${formatCurrency(item.amount)})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => void runDelete() },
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
            onPress={() => drawerStore.open('Accounting')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="menu" size={24} color="#102A5C" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Expenses & Bills</Text>
            <Text style={styles.headerSubtitle}>Property Operating Costs & Vendor Bills</Text>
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
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>TOTAL INCURRED</Text>
            <Text style={styles.kpiVal}>{formatCurrency(summary.totalAmount)}</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>PAID</Text>
            <Text style={[styles.kpiVal, { color: '#059669' }]}>
              {formatCurrency(summary.totalPaid)}
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>UNPAID</Text>
            <Text style={[styles.kpiVal, { color: '#DC2626' }]}>
              {formatCurrency(summary.outstanding)}
            </Text>
          </View>
        </View>

        <View style={styles.toolbar}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={16} color="#64748B" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search vendor, property, or description..."
              placeholderTextColor="#64748B"
              style={styles.searchInput}
            />
          </View>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => setShowAddModal(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add-circle-outline" size={16} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>Add Expense</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {(['ALL', ...CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardHeading}>
              Recorded Expenses ({loading ? '...' : filteredExpenses.length})
            </Text>
            <TouchableOpacity onPress={() => void loadData()}>
              <Ionicons name="refresh-outline" size={18} color="#2563EB" />
            </TouchableOpacity>
          </View>
          <View style={styles.divider} />

          {loading ? (
            <View style={{ paddingVertical: 24, alignItems: 'center', gap: 8 }}>
              <ActivityIndicator size="small" color="#2563EB" />
              <Text style={styles.muted}>Loading expenses...</Text>
            </View>
          ) : filteredExpenses.length === 0 ? (
            <Text style={[styles.muted, { textAlign: 'center', paddingVertical: 18 }]}>
              No expenses recorded yet.
            </Text>
          ) : (
            filteredExpenses.map((item) => {
              const remaining = Math.max(0, item.amount - item.paidAmount);
              return (
                <View key={item.id} style={styles.expenseRow}>
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={styles.row}>
                      <Text style={styles.vendorTitle}>{item.vendorName}</Text>
                      <View
                        style={[
                          styles.statusPill,
                          {
                            backgroundColor:
                              item.paymentStatus === 'PAID'
                                ? '#ECFDF5'
                                : item.paymentStatus === 'PARTIAL'
                                  ? '#FEF3C7'
                                  : '#FEF2F2',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            {
                              color:
                                item.paymentStatus === 'PAID'
                                  ? '#059669'
                                  : item.paymentStatus === 'PARTIAL'
                                    ? '#D97706'
                                    : '#DC2626',
                            },
                          ]}
                        >
                          {item.paymentStatus}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.metaText}>{item.description}</Text>
                    <Text style={styles.subMetaText}>
                      {item.propertyName} • {item.category} • {item.expenseDate}
                    </Text>
                    <Text style={styles.amountLine}>
                      Total: {formatCurrency(item.amount)} • Paid: {formatCurrency(item.paidAmount)}
                    </Text>
                  </View>

                  <View style={styles.actionGroup}>
                    {remaining > 0 && item.paymentStatus !== 'CANCELLED' && (
                      <TouchableOpacity
                        style={styles.payBtn}
                        onPress={() => {
                          setPayingItem(item);
                          setPayInput(String(remaining));
                        }}
                      >
                        <Text style={styles.payBtnText}>Pay</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      style={[styles.iconAction, { backgroundColor: '#FEF2F2' }]}
                      onPress={() => handleDelete(item)}
                    >
                      <Ionicons name="trash-outline" size={15} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <Modal
        visible={showAddModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.backdrop}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20 }}>
            <View style={styles.modalCard}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardHeading}>Record Property Expense</Text>
                <TouchableOpacity onPress={() => setShowAddModal(false)}>
                  <Ionicons name="close" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>
              <View style={styles.divider} />

              <Text style={styles.label}>PROPERTY *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                {properties.map((p) => {
                  const selected = p.id === propertyId;
                  return (
                    <TouchableOpacity
                      key={p.id}
                      style={[styles.filterChip, selected && styles.filterChipActive]}
                      onPress={() => setPropertyId(p.id)}
                    >
                      <Text style={[styles.filterText, selected && styles.filterTextActive]}>
                        {p.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text style={styles.label}>CATEGORY *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                {CATEGORIES.map((c) => {
                  const selected = c === category;
                  return (
                    <TouchableOpacity
                      key={c}
                      style={[styles.filterChip, selected && styles.filterChipActive]}
                      onPress={() => setCategory(c)}
                    >
                      <Text style={[styles.filterText, selected && styles.filterTextActive]}>
                        {c}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text style={styles.label}>VENDOR NAME *</Text>
              <TextInput
                value={vendorName}
                onChangeText={setVendorName}
                placeholder="e.g. City Power / ABC Plumbing"
                placeholderTextColor="#64748B"
                style={styles.input}
              />

              <Text style={styles.label}>DESCRIPTION *</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Monthly electric bill or repair invoice"
                placeholderTextColor="#64748B"
                style={styles.input}
              />

              <Text style={styles.label}>AMOUNT *</Text>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                placeholder="250"
                placeholderTextColor="#64748B"
                keyboardType="numeric"
                style={styles.input}
              />

              <Text style={styles.label}>PAID AMOUNT</Text>
              <TextInput
                value={paidAmount}
                onChangeText={setPaidAmount}
                placeholder="0"
                placeholderTextColor="#64748B"
                keyboardType="numeric"
                style={styles.input}
              />

              <Text style={styles.label}>EXPENSE DATE (YYYY-MM-DD) *</Text>
              <TextInput
                value={expenseDate}
                onChangeText={setExpenseDate}
                placeholder="2026-12-03"
                placeholderTextColor="#64748B"
                style={styles.input}
              />

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.secondaryBtn, { flex: 1 }]}
                  onPress={() => setShowAddModal(false)}
                >
                  <Text style={styles.secondaryBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.primaryBtn, { flex: 1, opacity: saving ? 0.6 : 1 }]}
                  onPress={handleCreateExpense}
                  disabled={saving}
                >
                  <Text style={styles.primaryBtnText}>
                    {saving ? 'Saving...' : 'Save Expense'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={Boolean(payingItem)}
        transparent
        animationType="fade"
        onRequestClose={() => setPayingItem(null)}
      >
        <View style={styles.backdrop}>
          <View style={[styles.modalCard, { margin: 20 }]}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardHeading}>Record Expense Payment</Text>
              <TouchableOpacity onPress={() => setPayingItem(null)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={styles.divider} />
            {payingItem && (
              <Text style={styles.metaText}>
                {payingItem.vendorName} — Remaining:{' '}
                {formatCurrency(Math.max(0, payingItem.amount - payingItem.paidAmount))}
              </Text>
            )}
            <Text style={styles.label}>PAYMENT AMOUNT *</Text>
            <TextInput
              value={payInput}
              onChangeText={setPayInput}
              keyboardType="numeric"
              style={styles.input}
              placeholder="Amount"
              placeholderTextColor="#64748B"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.secondaryBtn, { flex: 1 }]}
                onPress={() => setPayingItem(null)}
              >
                <Text style={styles.secondaryBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.primaryBtn, { flex: 1, opacity: paySaving ? 0.6 : 1 }]}
                onPress={handleRecordPayment}
                disabled={paySaving}
              >
                <Text style={styles.primaryBtnText}>
                  {paySaving ? 'Saving...' : 'Confirm Payment'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default function ExpensesScreen() {
  return (
    <AuthRouteGate allowedRoles={ROUTE_ALLOWED_ROLES['/expenses']}>
      <ExpensesScreenContent />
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
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    padding: 12,
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
  },
  kpiVal: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 4,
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
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  filterChipActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  filterText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  filterTextActive: {
    color: '#FFFFFF',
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
  expenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  vendorTitle: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  metaText: {
    color: '#334155',
    fontSize: 12.5,
  },
  subMetaText: {
    color: '#64748B',
    fontSize: 11.5,
  },
  amountLine: {
    color: '#1765F5',
    fontSize: 12,
    fontWeight: '700',
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  payBtn: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  payBtnText: {
    color: '#1D4ED8',
    fontSize: 11.5,
    fontWeight: '800',
  },
  iconAction: {
    padding: 8,
    borderRadius: 8,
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
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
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
