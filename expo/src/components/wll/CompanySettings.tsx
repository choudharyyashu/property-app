import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BrandHeader } from './BrandHeader';
import { apiFetch } from '@/config/api';
import { currencyStore, parseCurrencyCode, useCurrency } from '@/store/currencyStore';
import { useAppRole } from '@/store/roleStore';
import { router } from 'expo-router';
import {
  usePermissions,
  RBAC_ROLES,
  RBAC_MODULES as MODULES,
  RBAC_ACTIONS as ACTIONS,
} from '@/store/permissionsStore';
import { SafeAreaView } from 'react-native';

const COMPANY_PROFILE_STORAGE_KEY = '@whatslandlord_company_profile_v1';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const SETTINGS_TABS = [
  'Company Profile',
  'Users & Roles',
  'Profile',
  'Notifications',
] as const;
export type SettingsTab = (typeof SETTINGS_TABS)[number];

// ─── Constants ───────────────────────────────────────────────────────────────
const STAFF_ROLES = [
  'Property Manager',
  'Owner',
  'Tenant',
  'Staff',
];
const TIMEZONES = [
  'EST (Eastern Standard Time)',
  'PST (Pacific Standard Time)',
  'GMT (Greenwich Mean Time)',
  'UTC (Coordinated Universal Time)',
];
const CURRENCIES = ['USD ($)', 'EUR (\u20AC)', 'GBP (\u00A3)', 'INR (\u20B9)'];
const SAAS_PLANS = [
  { name: 'Starter', price: 49, props: 10, units: 100, desc: 'Up to 10 properties & 100 units' },
  { name: 'Pro', price: 149, props: 50, units: 500, desc: 'Up to 50 properties & 500 units' },
  { name: 'Enterprise', price: 299, props: 9999, units: 99999, desc: 'Unlimited properties, custom API access' },
];
const TIER_FEATURES = [
  'PROPERTY MANAGEMENT',
  'TENANT MANAGEMENT',
  'RENT & PAYMENTS',
  'MAINTENANCE MANAGEMENT',
  'VENDOR MANAGEMENT',
  'COMMUNICATION',
  'PAYMENTS MADE EASY',
];
const TIERS = [
  { name: 'Monthly Plan', price: 15, per: '/ month' },
  { name: 'Yearly Plan', price: 120, per: '/ year ($10/mo)' },
  { name: 'Pro Plan', price: 49, per: '/ month' },
];
const APPS = [
  { id: 'twilio', name: 'Twilio SMS', cat: 'Communications', icon: 'chatbubble-outline' as const, color: '#F59E0B', desc: 'Configure Twilio to send tenant notices, announcements, and booking alerts via SMS.' },
  { id: 'whatsapp', name: 'WhatsApp Business (Meta API)', cat: 'Communications', icon: 'logo-whatsapp' as const, color: '#10B981', desc: 'Configure Meta Cloud API to broadcast automated messages directly to tenant WhatsApp accounts.' },
  { id: 'stripe', name: 'Stripe Payments', cat: 'Payments', icon: 'card-outline' as const, color: '#6366F1', desc: 'Connect Stripe to accept credit cards, debit cards, and Apple Pay from tenants directly.' },
  { id: 'authnet', name: 'Authorize.Net Merchant', cat: 'Payments', icon: 'lock-closed-outline' as const, color: '#3B82F6', desc: 'Configure Authorize.Net to process credit cards and electronic checks (eChecks) safely.' },
  { id: 'razorpay', name: 'Razorpay Gateway', cat: 'Payments', icon: 'flash-outline' as const, color: '#F43F5E', desc: 'Integrate Razorpay to accept UPI, netbanking, credit cards, and wallets from tenants.' },
];

// ─── Interfaces ──────────────────────────────────────────────────────────────
interface StaffUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: 'Active' | 'Suspended' | 'Revoked';
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function CompanySettingsContent({ initialTab }: { initialTab?: SettingsTab }) {
  const [role] = useAppRole();
  const isAdminOrPm = role === 'property_manager' || role === 'super_admin' || role === 'owner';
  const creatableRoles: string[] =
    role === 'super_admin'
      ? ['Owner']
      : role === 'owner'
        ? ['Property Manager']
        : role === 'property_manager'
          ? ['Tenant', 'Staff']
          : [];
  const [tab, setTab] = useState<SettingsTab>(initialTab || 'Company Profile');

  // ── 1. Company Profile ─────────────────────────────────────────────────────
  const [editProfile, setEditProfile] = useState(false);
  const [coName, setCoName] = useState('Divine');
  const [coLegal, setCoLegal] = useState('Divine Property Management LLC');
  const [hq, setHq] = useState('100 Pine Street, San Francisco, CA');
  const [suppEmail, setSuppEmail] = useState('support@divine.com');
  const [helpPhone, setHelpPhone] = useState('+1 (800) 555-0199');
  const [tz, setTz] = useState(TIMEZONES[0]);
  const [cur, setCur] = useState(CURRENCIES[0]);

  // ── 2. Asset & Portfolio Deletion ─────────────────────────────────────────
  const [delTab, setDelTab] = useState<'Properties Deletion' | 'Units Deletion'>('Properties Deletion');
  const [propList, setPropList] = useState([
    { name: 'Property 1', activeLease: true },
    { name: 'Skyline Heights', activeLease: false },
  ]);
  const [unitList, setUnitList] = useState([
    { name: 'Property 1 — Room1', activeLease: true },
    { name: 'Property 1 — R2', activeLease: false },
  ]);
  const [selProp, setSelProp] = useState('');
  const [selUnit, setSelUnit] = useState('');
  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState('');
  const [pwVisible, setPwVisible] = useState(false);

  // ── 3. Late Fee Policy ────────────────────────────────────────────────────
  const [editPolicy, setEditPolicy] = useState(false);
  const [grace, setGrace] = useState('10');
  const [feeAmt, setFeeAmt] = useState('50');
  const [feeType, setFeeType] = useState('Flat Fee ($)');
  const [autoStatus, setAutoStatus] = useState('Active (Auto-Apply)');

  useEffect(() => {
    (async () => {
      try {
        const storedProfile = await AsyncStorage.getItem(COMPANY_PROFILE_STORAGE_KEY);
        if (storedProfile) {
          const parsed = JSON.parse(storedProfile);
          if (parsed.coName) setCoName(parsed.coName);
          if (parsed.coLegal) setCoLegal(parsed.coLegal);
          if (parsed.hq) setHq(parsed.hq);
          if (parsed.suppEmail) setSuppEmail(parsed.suppEmail);
          if (parsed.helpPhone) setHelpPhone(parsed.helpPhone);
          if (parsed.tz) setTz(parsed.tz);
          if (parsed.cur) setCur(parsed.cur);
        }
      } catch {
        // Ignore storage read errors
      }

      if (!isAdminOrPm) {
        setLoadingUsers(false);
        return;
      }

      try {
        const [res, usersRes] = await Promise.all([
          role === 'super_admin' ? Promise.resolve(null) : apiFetch('/api/v1/settings'),
          apiFetch('/api/v1/users'),
        ]);
        if (res && res.ok) {
          const data = await res.json();
          if (data?.companyName) setCoName(data.companyName);
          if (data?.gracePeriodDays !== undefined) setGrace(String(data.gracePeriodDays));
          if (data?.lateFeeAmount !== undefined) setFeeAmt(String(data.lateFeeAmount));
          if (data?.lateFeeType) {
            const feeTypeUpper = String(data.lateFeeType).toUpperCase();
            setFeeType(
              feeTypeUpper === 'FLAT' || feeTypeUpper === 'FIXED'
                ? 'Flat Fee ($)'
                : 'Percentage (%)',
            );
          }
        }
        if (usersRes.ok) {
          const usersData = await usersRes.json();
          if (Array.isArray(usersData)) {
            setUsers(usersData);
          }
        }
      } catch {
        // Keep local defaults if offline
      } finally {
        setLoadingUsers(false);
      }
    })();
  }, []);

  const { code: activeCurrencyCode, rate: activeCurrencyRate } = useCurrency();

  const persistCompanyProfile = async () => {
    const profilePayload = {
      coName: coName.trim(),
      coLegal: coLegal.trim(),
      hq: hq.trim(),
      suppEmail: suppEmail.trim(),
      helpPhone: helpPhone.trim(),
      tz,
      cur,
    };

    try {
      await AsyncStorage.setItem(COMPANY_PROFILE_STORAGE_KEY, JSON.stringify(profilePayload));
      await currencyStore.setCurrency(cur);
      const res = await apiFetch('/api/v1/settings', {
        method: 'PUT',
        body: JSON.stringify({
          companyName: profilePayload.coName || undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        Alert.alert('Save Warning', err?.message || 'Saved locally, but server sync failed.');
      } else {
        Alert.alert('Profile Saved', 'Company profile updated and persisted.');
      }
      setEditProfile(false);
    } catch {
      Alert.alert('Save Warning', 'Saved locally, but could not reach the server.');
      setEditProfile(false);
    }
  };

  const persistLateFeePolicy = async () => {
    try {
      await apiFetch('/api/v1/settings', {
        method: 'PUT',
        body: JSON.stringify({
          lateFeeType: feeType.startsWith('Flat') ? 'FIXED' : 'PERCENTAGE',
          lateFeeAmount: Number(feeAmt) || 0,
          gracePeriodDays: parseInt(grace, 10) || 5,
        }),
      });
    } catch {
      // Ignore if offline
    }
  };

  // ── 4. Users & Roles ──────────────────────────────────────────────────────
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [uSearch, setUSearch] = useState('');
  const [uRoleFilter, setURoleFilter] = useState('All Roles');
  const [showAddUser, setShowAddUser] = useState(false);
  const [pName, setPName] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pPhone, setPPhone] = useState('');
  const [pRole, setPRole] = useState(STAFF_ROLES[0]);
  const [pPass, setPPass] = useState('Staff@123');

  useEffect(() => {
    if (creatableRoles.length > 0 && !creatableRoles.includes(pRole)) {
      setPRole(creatableRoles[0]);
    }
  }, [role]);
  const [pPassVis, setPPassVis] = useState(false);
  const [selUser, setSelUser] = useState<string | null>(null);
  const [viewingUser, setViewingUser] = useState<StaffUser | null>(null);
  const [editingUser, setEditingUser] = useState<StaffUser | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState('Property Manager');
  const [editSaving, setEditSaving] = useState(false);

  const openEditUser = (u: StaffUser) => {
    setEditingUser(u);
    setEditName(u.name || '');
    setEditEmail(u.email || '');
    setEditPhone(u.phone || '');
    setEditRole(u.role || 'Property Manager');
  };

  const saveEditedUser = async () => {
    if (!editingUser) return;
    const trimmedName = editName.trim();
    const trimmedEmail = editEmail.trim().toLowerCase();
    if (!trimmedName || !trimmedEmail) {
      Alert.alert('Required', 'Name and email are required.');
      return;
    }
    setEditSaving(true);
    try {
      const res = await apiFetch(`/api/v1/users/${editingUser.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: trimmedName,
          email: trimmedEmail,
          phone: editPhone.trim(),
          role: editRole,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        Alert.alert('Update Failed', err?.message || 'Could not update user.');
        setEditSaving(false);
        return;
      }
      const updated = await res.json();
      setUsers((prev) => prev.map((x) => (x.id === editingUser.id ? updated : x)));
      setEditingUser(null);
      Alert.alert('Updated', `${updated.name} updated successfully.`);
    } catch {
      Alert.alert('Network Error', 'Could not reach server to update user.');
    } finally {
      setEditSaving(false);
    }
  };

  // ── 5. Roles & Permissions ────────────────────────────────────────────────
  const [selRbacRole, setSelRbacRole] = useState('Property Manager');
  const { matrix: storedMatrix, setMatrix: saveStoredMatrix } = usePermissions();
  const [draftMatrix, setDraftMatrix] = useState(storedMatrix);

  useEffect(() => {
    setDraftMatrix(storedMatrix);
  }, [storedMatrix]);

  const matrix = draftMatrix;
  const setMatrix = setDraftMatrix;

  // ── 6. Payment Settings ───────────────────────────────────────────────────
  const [editPolicy6, setEditPolicy6] = useState(false);
  const [envMode, setEnvMode] = useState('Sandbox Test Mode');
  const [merchantId, setMerchantId] = useState('merch_19A019X88b');
  const [secretKey, setSecretKey] = useState('\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022');
  const [showSecret, setShowSecret] = useState(false);
  const [webhook, setWebhook] = useState('https://app.whatslandlord.com/api/v');
  const [sendEmail, setSendEmail] = useState(true);
  const [sendSms, setSendSms] = useState(true);
  const [feeBearer, setFeeBearer] = useState('Tenant');

  // ── 7. Subscription & Billing ─────────────────────────────────────────────
  const [saasplan, setSaasPlan] = useState('Pro');
  const [bCycle, setBCycle] = useState('Monthly');
  const curSaasPlan = SAAS_PLANS.find((p) => p.name === saasplan) ?? SAAS_PLANS[1];
  const saasPrice = bCycle === 'Yearly' ? Math.round(curSaasPlan.price * 12 * 0.85) : curSaasPlan.price;

  // ── 8. Integrations ───────────────────────────────────────────────────────
  const [intFilter, setIntFilter] = useState('All');
  const [connectedApps, setConnectedApps] = useState<Record<string, boolean>>({ twilio: true, stripe: true });
  const [connectApp, setConnectApp] = useState<string | null>(null);
  const [apiKeyIn, setApiKeyIn] = useState('');
  // Per-app credentials
  const [twilioSid, setTwilioSid] = useState('');
  const [twilioToken, setTwilioToken] = useState('');
  const [waPid, setWaPid] = useState('');
  const [waToken, setWaToken] = useState('');
  const [sgKey, setSgKey] = useState('');

  // ── 9. QuickBooks ─────────────────────────────────────────────────────────
  const [qb, setQb] = useState(false);
  const [qbSyncing, setQbSyncing] = useState(false);
  const [qbSyncMsg, setQbSyncMsg] = useState<string | null>(null);

  // ── Derived ───────────────────────────────────────────────────────────────
  const mx = matrix[selRbacRole] || {};
  const filteredUsers = users.filter(
    (u) =>
      (uRoleFilter === 'All Roles' || u.role === uRoleFilter) &&
      (u.name + u.email).toLowerCase().includes(uSearch.toLowerCase())
  );
  const selectedUser = users.find((u) => u.id === selUser);

  // ── Deletion handler ──────────────────────────────────────────────────────
  const authorizeDelete = () => {
    const isProp = delTab === 'Properties Deletion';
    const name = isProp ? selProp : selUnit;
    const list = isProp ? propList : unitList;
    const item = list.find((x) => x.name === name);
    if (!item) return;
    if (item.activeLease) {
      Alert.alert('Active Lease Detected', `${name} still has an active resident lease. Terminate the lease before deleting.`);
      return;
    }
    if (pw.length < 4) {
      Alert.alert('Master Password Required', 'Enter your master admin password to authorize this deletion.');
      return;
    }
    if (isProp) {
      setPropList((p) => p.filter((x) => x.name !== name));
      setSelProp('');
    } else {
      setUnitList((p) => p.filter((x) => x.name !== name));
      setSelUnit('');
    }
    setPw('');
    setPwOpen(false);
    Alert.alert('Deleted', `${name} removed after master authorization. Cascading cleanup performed.`);
  };

  // ── Inner layout helpers ──────────────────────────────────────────────────
  const Title = ({ t, sub }: { t: string; sub: string }) => (
    <View style={s.titleWrap}>
      <Text style={s.pageTitle}>{t}</Text>
      <Text style={s.pageSub}>{sub}</Text>
      <View style={s.titleDiv} />
    </View>
  );

  // ─────────────────────────────────────────────────────────────────────────
  const visibleTabs = isAdminOrPm
    ? SETTINGS_TABS
    : (['Profile', 'Notifications'] as const);
  const activeTab: SettingsTab =
    !isAdminOrPm && tab !== 'Profile' && tab !== 'Notifications' ? 'Profile' : tab;

  return (
    <View style={{ gap: 12 }}>
      {/* Tab navigation pills with visible horizontal scroll indicator */}
      <View style={{ marginBottom: 4 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={true}
          contentContainerStyle={{ gap: 8, paddingRight: 20, paddingBottom: 6 }}
        >
          {visibleTabs.map((t) => (
            <TouchableOpacity key={t} style={[s.pill, activeTab === t && s.pillOn]} onPress={() => setTab(t)}>
              <Text style={[s.pillTxt, activeTab === t && s.pillTxtOn]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {activeTab === 'Profile' && (
        <View style={[s.card, { gap: 12 }]}>
          <Title t="My Profile & Security" sub="View or update your name, email, phone number, and account password." />
          <TouchableOpacity style={s.btn} onPress={() => router.push('/profile' as any)}>
            <Ionicons name="person-outline" size={16} color="#FFFFFF" />
            <Text style={s.btnTxt}>Open Profile & Password Settings</Text>
          </TouchableOpacity>
        </View>
      )}

      {activeTab === 'Notifications' && (
        <View style={[s.card, { gap: 12 }]}>
          <Title t="Notifications Center" sub="View system alerts, unread updates, and activity feed." />
          <TouchableOpacity style={s.btn} onPress={() => router.push('/notifications' as any)}>
            <Ionicons name="notifications-outline" size={16} color="#FFFFFF" />
            <Text style={s.btnTxt}>Open Notifications</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ═══════════════ 1. COMPANY PROFILE ═══════════════ */}
      {isAdminOrPm && activeTab === 'Company Profile' && (
        <View style={{ gap: 14 }}>
          <Title
            t="Company Profile & Settings"
            sub="Configure default branding profile, regional timezones, base currency, and automated late fee grace period rules."
          />

          {/* View-mode banner */}
          {!editProfile && (
            <View style={s.bannerCard}>
              <View style={s.row}>
                <Ionicons name="business-outline" size={18} color="#3B82F6" />
                <Text style={s.bannerName}>{coName}</Text>
                <View style={s.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={12} color="#10B981" />
                  <Text style={s.verifiedTxt}>Verified</Text>
                </View>
              </View>
              <View style={[s.row, { flexWrap: 'wrap', gap: 8, marginTop: 6 }]}>
                <View style={s.statChip}>
                  <Ionicons name="cash-outline" size={13} color="#1765F5" />
                  <Text style={s.statChipTxt}>{cur}</Text>
                </View>
                <View style={s.statChip}>
                  <Ionicons name="time-outline" size={13} color="#1765F5" />
                  <Text style={s.statChipTxt}>{tz.split(' ')[0]}</Text>
                </View>
                <View style={s.statChip}>
                  <Ionicons name="mail-outline" size={13} color="#1765F5" />
                  <Text style={s.statChipTxt}>{suppEmail}</Text>
                </View>
              </View>
            </View>
          )}

          <View style={s.card}>
            <View style={s.cardHeaderBetween}>
              <View style={s.cardHeaderTitleWrap}>
                <Ionicons name="sparkles-outline" size={15} color="#1765F5" />
                <Text style={s.h} numberOfLines={2}>Corporate Profile & Preferences</Text>
              </View>
              <TouchableOpacity
                style={s.outlineBtn}
                onPress={() => {
                  if (editProfile) {
                    void persistCompanyProfile();
                  } else {
                    setEditProfile(true);
                  }
                }}
              >
                <Ionicons name={editProfile ? 'checkmark' : 'create-outline'} size={14} color="#1765F5" />
                <Text style={s.outlineTxt}>{editProfile ? 'Save' : 'Edit'}</Text>
              </TouchableOpacity>
            </View>
            <View style={s.div} />

            <Field label="Company Name" v={coName} set={setCoName} off={!editProfile} placeholder="e.g. Apex Property Mgmt" />
            <Field label="Company Legal Name" v={coLegal} set={setCoLegal} off={!editProfile} placeholder="e.g. Apex Property Management LLC" />
            <Field label="Corporate Headquarters Address" v={hq} set={setHq} off={!editProfile} placeholder="100 Pine Street, San Francisco, CA" />
            <Field label="Support Email" v={suppEmail} set={setSuppEmail} off={!editProfile} placeholder="support@company.com" />
            <Field label="Helpline Phone" v={helpPhone} set={setHelpPhone} off={!editProfile} placeholder="+1 (800) 555-0199" />
            <Select
              label="Base Currency"
              v={cur}
              opts={CURRENCIES}
              set={(nextCur: string) => {
                setCur(nextCur);
                void currencyStore.setCurrency(nextCur);
              }}
              off={!editProfile}
            />
            <Text style={s.help}>
              Live FX rate ({activeCurrencyCode}): 1 USD = {activeCurrencyRate.toFixed(4)} {parseCurrencyCode(cur)}
            </Text>

            {editProfile && (
              <TouchableOpacity
                style={s.btn}
                onPress={() => {
                  void persistCompanyProfile();
                }}
              >
                <Ionicons name="checkmark-circle-outline" size={14} color="#FFFFFF" />
                <Text style={s.btnTxt}>Save Changes</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* ═══════════════ 4. USERS & ROLES ═══════════════ */}
      {isAdminOrPm && activeTab === 'Users & Roles' && (
        <View style={{ gap: 14 }}>
          <Title t="Organization User Hub" sub="Provision agency personnel, configure role relationships, properties scopes, and manage user statuses." />

          {/* Search + filter + add */}
          <View style={[s.row, { flexWrap: 'wrap', gap: 8 }]}>
            <View style={[s.search, { flex: 1 }]}>
              <Ionicons name="search-outline" size={15} color="#64748B" />
              <TextInput value={uSearch} onChangeText={setUSearch} placeholder="Search name or email..." placeholderTextColor="#64748B" style={s.searchIn} />
            </View>
            <Select label="" v={uRoleFilter} opts={['All Roles', ...STAFF_ROLES]} set={setURoleFilter} />
            {creatableRoles.length > 0 && (
              <TouchableOpacity style={s.btn} onPress={() => setShowAddUser(!showAddUser)}>
                <Ionicons name="person-add-outline" size={14} color="#FFFFFF" />
                <Text style={s.btnTxt}>{showAddUser ? 'Close' : 'Add User'}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Add User form */}
          {showAddUser && creatableRoles.length > 0 && (
            <View style={s.sub}>
              <Text style={s.h}>PROVISION NEW USER ACCOUNT</Text>
              <View style={s.div} />
              <Field label="FULL NAME" v={pName} set={setPName} placeholder="Jane Doe" />
              <Field label="EMAIL ADDRESS" v={pEmail} set={setPEmail} placeholder="jane@company.com" />
              <Field label="MOBILE PHONE" v={pPhone} set={setPPhone} placeholder="+1 234 567 8901" />
              <Select label="ASSIGNED ROLE" v={pRole} opts={creatableRoles} set={setPRole} />
              <View>
                <Text style={s.lbl}>TEMPORARY PASSWORD</Text>
                <View style={[s.input, s.between]}>
                  <TextInput value={pPass} onChangeText={setPPass} secureTextEntry={!pPassVis} style={{ flex: 1, color: '#0F172A' }} placeholderTextColor="#64748B" />
                  <TouchableOpacity onPress={() => setPPassVis(!pPassVis)}>
                    <Ionicons name={pPassVis ? 'eye-off-outline' : 'eye-outline'} size={16} color="#94A3B8" />
                  </TouchableOpacity>
                </View>
              </View>
              <TouchableOpacity
                style={s.btn}
                onPress={async () => {
                  const name = pName.trim();
                  const email = pEmail.trim().toLowerCase();
                  if (!name || !email) {
                    Alert.alert('Required Fields', 'Please enter full name and email address.');
                    return;
                  }
                  try {
                    const res = await apiFetch('/api/v1/users', {
                      method: 'POST',
                      body: JSON.stringify({
                        fullName: name,
                        email,
                        phone: pPhone.trim() || undefined,
                        role: pRole,
                        password: pPass.trim() || undefined,
                      }),
                    });
                    if (!res.ok) {
                      const err = await res.json().catch(() => ({}));
                      Alert.alert('Create Failed', err?.message || 'Could not create user.');
                      return;
                    }
                    const created: StaffUser = await res.json();
                    setUsers((prev) => [created, ...prev]);
                    setPName(''); setPEmail(''); setPPhone('');
                    setShowAddUser(false);
                    Alert.alert('User Provisioned', `${created.name} added as ${created.role}.`);
                  } catch {
                    Alert.alert('Network Error', 'Could not reach server to create user.');
                  }
                }}
              >
                <Ionicons name="checkmark-circle-outline" size={14} color="#FFFFFF" />
                <Text style={s.btnTxt}>Create User Account</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Staff table */}
          <View style={s.card}>
            <View style={s.row}>
              <Ionicons name="sparkles-outline" size={14} color="#60A5FA" />
              <Text style={s.h}>Active System Accounts ({loadingUsers ? '...' : filteredUsers.length})</Text>
            </View>
            <View style={[s.tr, { backgroundColor: '#F1F5F9' }]}>
              {['USER', 'ROLE', 'STATUS', 'ACTIONS'].map((c) => (
                <Text key={c} style={[s.th, { flex: 1 }]}>{c}</Text>
              ))}
            </View>
            {loadingUsers ? (
              <View style={{ paddingVertical: 18, alignItems: 'center', gap: 8 }}>
                <ActivityIndicator size="small" color="#2563EB" />
                <Text style={s.mut}>Loading system accounts...</Text>
              </View>
            ) : filteredUsers.length === 0 ? (
              <Text style={[s.mut, { textAlign: 'center', paddingVertical: 14 }]}>No users found.</Text>
            ) : null}
            {!loadingUsers && filteredUsers.map((u) => (
              <TouchableOpacity key={u.id} style={s.tr} onPress={() => setViewingUser(u)}>
                <View style={{ flex: 1 }}>
                  <Text style={s.bold}>{u.name}</Text>
                  <Text style={s.help}>{u.email}</Text>
                </View>
                <Text style={[s.td, { flex: 1 }]}>{u.role}</Text>
                <Text style={[s.td, { flex: 1, color: u.status === 'Active' ? '#10B981' : u.status === 'Suspended' ? '#F59E0B' : '#EF4444', fontWeight: '800' }]}>
                  {u.status}
                </Text>
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <TouchableOpacity
                    onPress={(e: any) => {
                      e?.stopPropagation?.();
                      setSelUser(u.id);
                      setViewingUser(u);
                    }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                      backgroundColor: '#EFF6FF',
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderRadius: 6,
                    }}
                    hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                  >
                    <Ionicons name="eye-outline" size={14} color="#2563EB" />
                    <Text style={{ fontSize: 11.5, color: '#2563EB', fontFamily: 'Nohemi-SemiBold' }}>View</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={(e: any) => {
                      e?.stopPropagation?.();
                      openEditUser(u);
                    }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                      backgroundColor: '#F1F5F9',
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderRadius: 6,
                    }}
                    hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                  >
                    <Ionicons name="create-outline" size={14} color="#0F172A" />
                    <Text style={{ fontSize: 11.5, color: '#0F172A', fontFamily: 'Nohemi-SemiBold' }}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={async (e: any) => {
                      e?.stopPropagation?.();
                      try {
                        const res = await apiFetch(`/api/v1/users/${u.id}`, { method: 'DELETE' });
                        if (!res.ok) {
                          const err = await res.json().catch(() => ({}));
                          Alert.alert('Delete Failed', err?.message || 'Could not delete user.');
                          return;
                        }
                        setUsers((prev) => prev.filter((x) => x.id !== u.id));
                        if (selUser === u.id) setSelUser(null);
                        Alert.alert('Deleted', `${u.name} removed permanently.`);
                      } catch {
                        Alert.alert('Network Error', 'Could not reach server to delete user.');
                      }
                    }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                      backgroundColor: '#FEF2F2',
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderRadius: 6,
                    }}
                    hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                  >
                    <Ionicons name="trash-outline" size={14} color="#EF4444" />
                    <Text style={{ fontSize: 11.5, color: '#EF4444', fontFamily: 'Nohemi-SemiBold' }}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}


      {/* ══ View User Modal ══ */}
      <Modal visible={Boolean(viewingUser)} transparent animationType="fade" onRequestClose={() => setViewingUser(null)}>
        <View style={s.backdrop}>
          <View style={s.modal}>
            <View style={s.between}>
              <Text style={s.h}>User Account Details</Text>
              <TouchableOpacity onPress={() => setViewingUser(null)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={s.div} />
            {viewingUser && (
              <View style={{ gap: 8 }}>
                <Text style={s.lbl}>FULL NAME</Text>
                <Text style={s.bold}>{viewingUser.name}</Text>
                <Text style={s.lbl}>EMAIL</Text>
                <Text style={s.td}>{viewingUser.email}</Text>
                <Text style={s.lbl}>PHONE</Text>
                <Text style={s.td}>{viewingUser.phone || 'Not provided'}</Text>
                <Text style={s.lbl}>ROLE & STATUS</Text>
                <Text style={s.td}>{viewingUser.role} • {viewingUser.status}</Text>
              </View>
            )}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <TouchableOpacity
                style={[s.outlineBtn, { flex: 1 }]}
                onPress={() => {
                  const target = viewingUser;
                  setViewingUser(null);
                  if (target) openEditUser(target);
                }}
              >
                <Ionicons name="create-outline" size={14} color="#2563EB" />
                <Text style={s.outlineTxt}>Edit User</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.btn, { flex: 1 }]} onPress={() => setViewingUser(null)}>
                <Text style={s.btnTxt}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ══ Edit User Modal ══ */}
      <Modal visible={Boolean(editingUser)} transparent animationType="fade" onRequestClose={() => setEditingUser(null)}>
        <View style={s.backdrop}>
          <View style={s.modal}>
            <View style={s.between}>
              <Text style={s.h}>Edit User Account</Text>
              <TouchableOpacity onPress={() => setEditingUser(null)}>
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={s.div} />
            <Text style={s.lbl}>FULL NAME *</Text>
            <TextInput value={editName} onChangeText={setEditName} style={s.input} placeholder="Full name" placeholderTextColor="#64748B" />
            <Text style={s.lbl}>EMAIL *</Text>
            <TextInput value={editEmail} onChangeText={setEditEmail} style={s.input} placeholder="Email" placeholderTextColor="#64748B" autoCapitalize="none" keyboardType="email-address" />
            <Text style={s.lbl}>PHONE</Text>
            <TextInput value={editPhone} onChangeText={setEditPhone} style={s.input} placeholder="Phone number" placeholderTextColor="#64748B" keyboardType="phone-pad" />
            <Select
              label="ROLE"
              v={editRole}
              opts={
                creatableRoles.length > 0
                  ? Array.from(new Set([editRole, ...creatableRoles]))
                  : [editRole]
              }
              set={setEditRole}
            />
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <TouchableOpacity style={[s.outlineBtn, { flex: 1 }]} onPress={() => setEditingUser(null)}>
                <Text style={s.outlineTxt}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.btn, { flex: 1, opacity: editSaving ? 0.6 : 1 }]} onPress={saveEditedUser} disabled={editSaving}>
                <Text style={s.btnTxt}>{editSaving ? 'Saving...' : 'Save Changes'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ══ Master password modal (for deletion) ══ */}
      <Modal visible={pwOpen} transparent animationType="fade" onRequestClose={() => setPwOpen(false)}>
        <View style={s.backdrop}>
          <View style={s.modal}>
            <View style={s.row}>
              <Ionicons name="shield-half-outline" size={18} color="#F43F5E" />
              <Text style={s.dangerTitle}>Master Authorization Required</Text>
            </View>
            <Text style={s.help}>Enter your account password to confirm deletion. This action is irreversible.</Text>
            <View style={s.div} />
            <Text style={s.lbl}>MASTER PASSWORD</Text>
            <View style={[s.input, s.between]}>
              <TextInput value={pw} onChangeText={setPw} secureTextEntry={!pwVisible} placeholder="Master password" placeholderTextColor="#64748B" style={{ flex: 1, color: '#0F172A' }} />
              <TouchableOpacity onPress={() => setPwVisible(!pwVisible)}>
                <Ionicons name={pwVisible ? 'eye-off-outline' : 'eye-outline'} size={16} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={s.dangerBtn} onPress={authorizeDelete}>
              <Ionicons name="trash-outline" size={14} color="#FCA5A5" />
              <Text style={s.dangerBtnTxt}>Verify & Delete</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setPwOpen(false); setPw(''); }}>
              <Text style={[s.link, { textAlign: 'center' }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Helper Components ────────────────────────────────────────────────────────
interface FieldProps {
  label: string;
  v: string;
  set: (v: string) => void;
  off?: boolean;
  num?: boolean;
  secure?: boolean;
  placeholder?: string;
}

function Field({ label, v, set, off, num, secure, placeholder }: FieldProps) {
  return (
    <View>
      {label ? <Text style={s.lbl}>{label}</Text> : null}
      <TextInput
        value={v}
        onChangeText={set}
        editable={!off}
        keyboardType={num ? 'numeric' : 'default'}
        secureTextEntry={secure}
        placeholder={placeholder}
        placeholderTextColor="#64748B"
        autoCapitalize="none"
        style={[s.input, off && s.inputOff]}
      />
    </View>
  );
}

function Select({ label, v, opts, set, off, placeholder }: {
  label: string; v: string; opts: string[]; set: (v: string) => void; off?: boolean; placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View>
      {label ? <Text style={s.lbl}>{label}</Text> : null}
      <TouchableOpacity
        style={[s.input, s.between, off && s.inputOff, open && { borderColor: '#3B82F6' }]}
        disabled={off}
        onPress={() => setOpen(!open)}
      >
        <Text style={{ color: v ? (off ? '#64748B' : '#0F172A') : '#94A3B8', fontSize: 13, fontWeight: '600', flex: 1 }} numberOfLines={1}>
          {v || placeholder}
        </Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={15} color="#94A3B8" />
      </TouchableOpacity>
      {open && (
        <View style={s.menu}>
          {opts.map((o) => (
            <TouchableOpacity key={o} style={[s.opt, v === o && { backgroundColor: '#2563EB' }]} onPress={() => { set(o); setOpen(false); }}>
              <Text style={{ color: v === o ? '#FFFFFF' : '#0F172A', fontSize: 13, fontWeight: v === o ? '800' : '600' }}>{o}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

function Usage({ label, pct }: { label: string; pct: number }) {
  return (
    <View>
      <Text style={s.mut}>{label}</Text>
      <View style={s.track}>
        <View style={[s.fill, { width: `${Math.max(3, Math.min(100, pct))}%` }]} />
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  // Nav pills
  pill: { backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', paddingHorizontal: 13, paddingVertical: 8, borderRadius: 10 },
  pillOn: { backgroundColor: '#1765F5', borderColor: '#1765F5' },
  pillTxt: { color: '#64748B', fontSize: 12, fontWeight: '700' },
  pillTxtOn: { color: '#FFFFFF', fontWeight: '900' },
  // Page header
  titleWrap: { gap: 4 },
  pageTitle: { color: '#142544', fontSize: 26, fontWeight: '900', letterSpacing: -0.5 },
  pageSub: { color: '#64748B', fontSize: 12, lineHeight: 17 },
  titleDiv: { height: 1, backgroundColor: '#DCE6F5', marginTop: 10 },
  // Cards
  card: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 14, padding: 14, gap: 10, shadowColor: '#142544', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  sub: { backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 12, padding: 12, gap: 10 },
  // Typography
  h: { color: '#142544', fontSize: 13, fontWeight: '900', letterSpacing: 0.2, flexShrink: 1 },
  matrixTitle: { color: '#1765F5', fontSize: 12.5, fontWeight: '900', letterSpacing: 0.3 },
  lbl: { color: '#64748B', fontSize: 10, fontWeight: '800', letterSpacing: 0.4, marginBottom: 6 },
  help: { color: '#64748B', fontSize: 10.5, lineHeight: 15 },
  mut: { color: '#64748B', fontSize: 12, fontWeight: '600', flexShrink: 1 },
  bold: { color: '#142544', fontSize: 13, fontWeight: '800' },
  link: { color: '#1765F5', fontSize: 12, fontWeight: '800' },
  // Layout
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  cardHeaderBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardHeaderTitleWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: 4 },
  div: { height: 1, backgroundColor: '#DCE6F5' },
  // Inputs
  input: { backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 9, paddingHorizontal: 12, height: 42, color: '#142544', fontSize: 13, fontWeight: '600', justifyContent: 'center' },
  inputOff: { backgroundColor: '#F1F5F9', opacity: 0.75 },
  menu: { marginTop: 4, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 8, overflow: 'hidden' },
  opt: { paddingVertical: 11, paddingHorizontal: 12 },
  // Buttons
  btn: { backgroundColor: '#1765F5', paddingVertical: 11, borderRadius: 9, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6, shadowColor: '#1765F5', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 3 },
  btnTxt: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '900' },
  outlineBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: 1, borderColor: '#1765F5', borderRadius: 8, paddingVertical: 7, paddingHorizontal: 11, backgroundColor: '#F0F6FF' },
  outlineTxt: { color: '#1765F5', fontSize: 12, fontWeight: '800' },
  dangerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', paddingVertical: 11, borderRadius: 9 },
  dangerBtnTxt: { color: '#DC2626', fontSize: 12.5, fontWeight: '900' },
  // Badges & labels
  lockBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  lockTxt: { color: '#64748B', fontSize: 9.5, fontWeight: '800' },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  verifiedTxt: { color: '#059669', fontSize: 9.5, fontWeight: '900' },
  activeBadge: { backgroundColor: '#EFF6FF', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  activeTxt: { color: '#1765F5', fontSize: 9.5, fontWeight: '900' },
  // Banner
  bannerCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 14, padding: 16, gap: 6, shadowColor: '#142544', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  bannerName: { color: '#142544', fontSize: 18, fontWeight: '900' },
  statChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#EFF6FF', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  statChipTxt: { color: '#1765F5', fontSize: 11, fontWeight: '700' },
  // Deletion
  delTab: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 9, borderWidth: 1, borderColor: '#DCE6F5', backgroundColor: '#F8FAFF' },
  delTabOn: { borderColor: '#FECACA', backgroundColor: '#FEF2F2' },
  delTabTxt: { color: '#64748B', fontSize: 12, fontWeight: '800' },
  dangerCard: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', borderRadius: 14, padding: 14, gap: 10 },
  dangerTitle: { color: '#DC2626', fontSize: 13.5, fontWeight: '900', flexShrink: 1 },
  // Search
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 9, paddingHorizontal: 12, height: 42 },
  searchIn: { color: '#142544', fontSize: 13, flex: 1 },
  // Table
  tr: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: '#DCE6F5' },
  th: { color: '#64748B', fontSize: 10, fontWeight: '900', letterSpacing: 0.4 },
  td: { color: '#142544', fontSize: 12, fontWeight: '600' },
  // Role pills (permissions)
  rolePill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 9, borderWidth: 1, borderColor: '#DCE6F5', backgroundColor: '#F8FAFF' },
  rolePillOn: { backgroundColor: '#1765F5', borderColor: '#1765F5' },
  rolePillTxt: { color: '#64748B', fontSize: 12, fontWeight: '700' },
  // Payment / billing
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 4 },
  planCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 14, padding: 16, gap: 12, shadowColor: '#142544', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  activePlanBadge: { color: '#059669', fontSize: 9.5, fontWeight: '900', letterSpacing: 0.5, marginBottom: 4 },
  planName: { color: '#142544', fontSize: 16, fontWeight: '900' },
  planPrice: { color: '#142544', fontSize: 28, fontWeight: '900' },
  infoBox: { flex: 1, minWidth: 130, backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 8, padding: 10, gap: 4 },
  plan: { flex: 1, backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 10, padding: 12, alignItems: 'center', gap: 4 },
  planOn: { borderColor: '#1765F5', backgroundColor: '#EFF6FF' },
  track: { height: 8, backgroundColor: '#E2E8F0', borderRadius: 4, marginTop: 4, overflow: 'hidden' },
  fill: { height: 8, backgroundColor: '#1765F5' },
  // Tiers
  tierCard: { width: 200, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 14, padding: 14, gap: 8, shadowColor: '#142544', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  tierPrice: { color: '#142544', fontSize: 22, fontWeight: '900' },
  feat: { color: '#64748B', fontSize: 11, fontWeight: '700' },
  // Integrations
  filterPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8, borderWidth: 1, borderColor: '#DCE6F5', backgroundColor: '#F8FAFF' },
  filterPillOn: { backgroundColor: '#1765F5', borderColor: '#1765F5' },
  filterTxt: { color: '#64748B', fontSize: 12, fontWeight: '800' },
  appIcon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusOn: { backgroundColor: '#ECFDF5' },
  statusOff: { backgroundColor: '#F1F5F9' },
  statusTxt: { fontSize: 9.5, fontWeight: '900' },
  connBtn: { backgroundColor: '#1765F5', paddingVertical: 9, borderRadius: 8, alignItems: 'center' },
  connTxt: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '900' },
  disBtn: { borderWidth: 1, borderColor: '#DCE6F5', paddingVertical: 9, borderRadius: 8, alignItems: 'center', backgroundColor: '#F8FAFF' },
  disTxt: { color: '#64748B', fontSize: 11.5, fontWeight: '800' },
  // Modal
  backdrop: { flex: 1, backgroundColor: 'rgba(20, 37, 68, 0.45)', justifyContent: 'center', padding: 20 },
  modal: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 16, padding: 18, gap: 12, shadowColor: '#142544', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 16, elevation: 6 },
});
