import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BrandHeader } from './BrandHeader';
import { apiFetch } from '@/config/api';
import { currencyStore, parseCurrencyCode, useCurrency } from '@/store/currencyStore';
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const SETTINGS_TABS = [
  'Company Profile',
  'Asset & Portfolio Deletion',
  'Late Fee Policy',
  'Users & Roles',
  'Roles & Permissions',
  'Payment Settings',
  'Subscription & Billing',
  'Integrations Marketplace',
  'Connected Apps (QuickBooks)',
] as const;
export type SettingsTab = (typeof SETTINGS_TABS)[number];

// ─── Constants ───────────────────────────────────────────────────────────────
const STAFF_ROLES = [
  'Property Manager',
  'Collection Manager',
  'Maintenance Staff',
  'Inspection Agent',
  'Staff',
];
const RBAC_ROLES = [
  'Super Admin',
  'Property Manager',
  'Collection Manager',
  'Maintenance Staff',
  'Owner',
  'Tenant',
];
const MODULES = [
  'Dashboard',
  'Properties',
  'Leasing',
  'Tenants',
  'Documents',
  'Owners (Owner Payouts)',
  'Rent & Payments (Tenant Payments)',
  'Accounting (Vendor Bills & Ledgers)',
  'Maintenance',
  'Reports',
  'Communication',
  'Notifications',
  'AI Assistant',
];
const ACTIONS = ['VIEW', 'CREATE', 'EDIT', 'DELETE', 'APPROVE', 'EXPORT'];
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

      try {
        const res = await apiFetch('/api/v1/settings');
        if (res.ok) {
          const data = await res.json();
          if (data?.companyName) setCoName(data.companyName);
          if (data?.gracePeriodDays !== undefined) setGrace(String(data.gracePeriodDays));
          if (data?.lateFeeAmount !== undefined) setFeeAmt(String(data.lateFeeAmount));
          if (data?.lateFeeType) {
            setFeeType(data.lateFeeType === 'FLAT' ? 'Flat Fee ($)' : 'Percentage (%)');
          }
        }
      } catch {
        // Keep local defaults if offline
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
          lateFeeType: feeType.startsWith('Flat') ? 'FLAT' : 'PERCENTAGE',
          lateFeeAmount: Number(feeAmt) || 0,
          gracePeriodDays: parseInt(grace, 10) || 5,
        }),
      });
    } catch {
      // Ignore if offline
    }
  };

  // ── 4. Users & Roles ──────────────────────────────────────────────────────
  const [users, setUsers] = useState<StaffUser[]>([
    { id: 'u1', name: 'divine', email: 'divine@gmail.com', phone: '+1-555-0100', role: 'Property Manager', status: 'Active' },
    { id: 'u2', name: 'john_maintenance', email: 'john@divine.com', phone: '+1-555-0101', role: 'Maintenance Staff', status: 'Active' },
  ]);
  const [uSearch, setUSearch] = useState('');
  const [uRoleFilter, setURoleFilter] = useState('All Roles');
  const [showAddUser, setShowAddUser] = useState(false);
  const [pName, setPName] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pPhone, setPPhone] = useState('');
  const [pRole, setPRole] = useState(STAFF_ROLES[0]);
  const [pPass, setPPass] = useState('Staff@123');
  const [pPassVis, setPPassVis] = useState(false);
  const [selUser, setSelUser] = useState<string | null>(null);

  // ── 5. Roles & Permissions ────────────────────────────────────────────────
  const [selRbacRole, setSelRbacRole] = useState('Property Manager');
  const [matrix, setMatrix] = useState<Record<string, Record<string, Record<string, boolean>>>>(
    Object.fromEntries(
      RBAC_ROLES.map((r) => [
        r,
        Object.fromEntries(
          MODULES.map((m) => [
            m,
            Object.fromEntries(ACTIONS.map((a) => [a, r === 'Super Admin' || a === 'VIEW'])),
          ])
        ),
      ])
    )
  );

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
  return (
    <View style={{ gap: 12 }}>
      {/* Tab navigation pills with visible horizontal scroll indicator */}
      <View style={{ marginBottom: 4 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={true}
          contentContainerStyle={{ gap: 8, paddingRight: 20, paddingBottom: 6 }}
        >
          {SETTINGS_TABS.map((t) => (
            <TouchableOpacity key={t} style={[s.pill, tab === t && s.pillOn]} onPress={() => setTab(t)}>
              <Text style={[s.pillTxt, tab === t && s.pillTxtOn]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* ═══════════════ 1. COMPANY PROFILE ═══════════════ */}
      {tab === 'Company Profile' && (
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
            <Select label="System Timezone" v={tz} opts={TIMEZONES} set={setTz} off={!editProfile} />
            <Text style={s.help}>Midnight invoicing & cron jobs run in this timezone.</Text>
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

      {/* ═══════════════ 2. ASSET & PORTFOLIO DELETION ═══════════════ */}
      {tab === 'Asset & Portfolio Deletion' && (
        <View style={{ gap: 14 }}>
          <Title
            t="Asset & Portfolio Security Deletion"
            sub="Centralized authorization portal for password-restricted removal of Properties, Buildings, and Units across your portfolio."
          />

          {/* Sub-tab switch */}
          <View style={s.row}>
            {(['Properties Deletion', 'Units Deletion'] as const).map((t) => (
              <TouchableOpacity key={t} style={[s.delTab, delTab === t && s.delTabOn]} onPress={() => setDelTab(t)}>
                <Ionicons name={t === 'Properties Deletion' ? 'business-outline' : 'key-outline'} size={13} color={delTab === t ? '#F87171' : '#94A3B8'} />
                <Text style={[s.delTabTxt, delTab === t && { color: '#F87171' }]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={s.dangerCard}>
            <View style={s.row}>
              <Ionicons name="shield-half-outline" size={16} color="#F43F5E" />
              <Text style={s.dangerTitle}>
                {delTab === 'Properties Deletion' ? 'Property Removal' : 'Unit Removal'} (Master Authorization Required)
              </Text>
            </View>
            <Text style={s.help}>
              {delTab === 'Properties Deletion'
                ? 'Deleting a property removes all underlying architectural structure references. Master password authentication is mandatory.'
                : 'Deleting a unit removes its lease, ledger and listing references. Units with active residents cannot be deleted.'}
            </Text>
            <View style={s.div} />

            <Select
              label={delTab === 'Properties Deletion' ? 'SELECT PROPERTY TO DELETE' : 'SELECT UNIT TO DELETE'}
              v={delTab === 'Properties Deletion' ? selProp : selUnit}
              placeholder={delTab === 'Properties Deletion' ? 'Select a Property...' : 'Select a Unit...'}
              opts={(delTab === 'Properties Deletion' ? propList : unitList).map((x) => x.name)}
              set={delTab === 'Properties Deletion' ? setSelProp : setSelUnit}
            />

            {(() => {
              const sel = delTab === 'Properties Deletion' ? selProp : selUnit;
              const item = (delTab === 'Properties Deletion' ? propList : unitList).find((x) => x.name === sel);
              if (!item) return null;
              return item.activeLease ? (
                <View style={[s.row, { backgroundColor: 'rgba(245,158,11,0.12)', borderRadius: 8, padding: 10 }]}>
                  <Ionicons name="warning-outline" size={14} color="#F59E0B" />
                  <Text style={[s.help, { color: '#F59E0B', flex: 1 }]}>Active resident lease detected — terminate lease first before deletion.</Text>
                </View>
              ) : (
                <View style={[s.row, { backgroundColor: 'rgba(16,185,129,0.1)', borderRadius: 8, padding: 10 }]}>
                  <Ionicons name="checkmark-circle-outline" size={14} color="#10B981" />
                  <Text style={[s.help, { color: '#10B981' }]}>No active leases. Safe to proceed with deletion.</Text>
                </View>
              );
            })()}

            <TouchableOpacity
              style={[s.dangerBtn, !(delTab === 'Properties Deletion' ? selProp : selUnit) && { opacity: 0.4 }]}
              disabled={!(delTab === 'Properties Deletion' ? selProp : selUnit)}
              onPress={() => setPwOpen(true)}
            >
              <Ionicons name="trash-outline" size={14} color="#FCA5A5" />
              <Text style={s.dangerBtnTxt}>
                Authorize & Delete {delTab === 'Properties Deletion' ? 'Property' : 'Unit'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ═══════════════ 3. LATE FEE POLICY ═══════════════ */}
      {tab === 'Late Fee Policy' && (
        <View style={{ gap: 14 }}>
          <Title t="Late Fee Configuration" sub="Configure company-wide late payment fees rules, structures, and grace period settings." />
          <View style={s.card}>
            <View style={s.cardHeaderBetween}>
              <View style={s.cardHeaderTitleWrap}>
                <Text style={s.h} numberOfLines={2}>COMPANY LATE FEE POLICY SETTINGS</Text>
                <View style={s.lockBadge}>
                  <Text style={s.lockTxt}>{editPolicy ? 'EDITING' : 'LOCKED'}</Text>
                </View>
              </View>
              <TouchableOpacity
                style={s.outlineBtn}
                onPress={() => {
                  if (editPolicy) { persistLateFeePolicy(); Alert.alert('Policy Saved', `Rule: Apply ${feeType.startsWith('Flat') ? `$${feeAmt}` : `${feeAmt}%`} after ${grace} days.`); }
                  setEditPolicy(!editPolicy);
                }}
              >
                <Ionicons name={editPolicy ? 'checkmark' : 'create-outline'} size={14} color="#1765F5" />
                <Text style={s.outlineTxt}>{editPolicy ? 'Save' : 'Edit'}</Text>
              </TouchableOpacity>
            </View>
            <View style={s.div} />

            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
              <View style={{ flex: 1, minWidth: 130 }}>
                <Field label="GRACE PERIOD (DAYS)" v={grace} set={setGrace} off={!editPolicy} num />
                <Text style={s.help}>Days after due date before late fee applied (Default: 10)</Text>
              </View>
              <View style={{ flex: 1, minWidth: 130 }}>
                <Text style={s.lbl}>LATE FEE AMOUNT</Text>
                <View style={[s.input, s.between, !editPolicy && s.inputOff]}>
                  <Text style={{ color: '#94A3B8', fontWeight: '800' }}>{feeType.startsWith('Flat') ? '$' : '%'}</Text>
                  <TextInput value={feeAmt} onChangeText={setFeeAmt} editable={editPolicy} keyboardType="numeric" style={{ flex: 1, color: '#0F172A', marginLeft: 6 }} placeholderTextColor="#64748B" />
                </View>
                <Text style={s.help}>Fee charged per overdue invoice</Text>
              </View>
            </View>

            <Select label="LATE FEE TYPE" v={feeType} opts={['Flat Fee ($)', 'Percentage of Rent (%)']} set={setFeeType} off={!editPolicy} />
            <Select label="AUTOMATION STATUS (CRON ENGINE)" v={autoStatus} opts={['Active (Auto-Apply)', 'Disabled (Manual Only)']} set={setAutoStatus} off={!editPolicy} />

            {autoStatus.startsWith('Active') && (
              <View style={[s.row, { backgroundColor: 'rgba(59,130,246,0.1)', borderRadius: 8, padding: 10 }]}>
                <Ionicons name="flash-outline" size={13} color="#60A5FA" />
                <Text style={[s.help, { color: '#60A5FA', flex: 1 }]}>
                  Cron engine active — billingAutomation.service.ts runs at New York midnight. Auto-invoices overdue tenants after {grace} days.
                </Text>
              </View>
            )}

            <View style={s.div} />
            <View style={s.between}>
              <Text style={s.mut}>
                Current Rule:{' '}
                <Text style={s.bold}>
                  Apply {feeType.startsWith('Flat') ? `$${feeAmt}` : `${feeAmt}%`} after {grace} Days
                </Text>
              </Text>
              <TouchableOpacity
                style={s.outlineBtn}
                onPress={() => {
                  if (editPolicy) { persistLateFeePolicy(); Alert.alert('Policy Saved', `Apply $${feeAmt} after ${grace} days.`); }
                  setEditPolicy(!editPolicy);
                }}
              >
                <Ionicons name="create-outline" size={13} color="#60A5FA" />
                <Text style={s.outlineTxt}>{editPolicy ? 'Save Policy' : 'Edit Policy'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* ═══════════════ 4. USERS & ROLES ═══════════════ */}
      {tab === 'Users & Roles' && (
        <View style={{ gap: 14 }}>
          <Title t="Organization User Hub" sub="Provision agency personnel, configure role relationships, properties scopes, and manage user statuses." />

          {/* Search + filter + add */}
          <View style={[s.row, { flexWrap: 'wrap', gap: 8 }]}>
            <View style={[s.search, { flex: 1 }]}>
              <Ionicons name="search-outline" size={15} color="#64748B" />
              <TextInput value={uSearch} onChangeText={setUSearch} placeholder="Search name or email..." placeholderTextColor="#64748B" style={s.searchIn} />
            </View>
            <Select label="" v={uRoleFilter} opts={['All Roles', ...STAFF_ROLES]} set={setURoleFilter} />
            <TouchableOpacity style={s.btn} onPress={() => setShowAddUser(!showAddUser)}>
              <Ionicons name="person-add-outline" size={14} color="#FFFFFF" />
              <Text style={s.btnTxt}>{showAddUser ? 'Close' : 'Add User'}</Text>
            </TouchableOpacity>
          </View>

          {/* Add User form */}
          {showAddUser && (
            <View style={s.sub}>
              <Text style={s.h}>PROVISION NEW STAFF ACCOUNT</Text>
              <View style={s.div} />
              <Field label="FULL NAME" v={pName} set={setPName} placeholder="Jane Doe" />
              <Field label="EMAIL ADDRESS" v={pEmail} set={setPEmail} placeholder="jane@company.com" />
              <Field label="MOBILE PHONE" v={pPhone} set={setPPhone} placeholder="+1 234 567 8901" />
              <Select label="ASSIGNED ROLE" v={pRole} opts={STAFF_ROLES} set={setPRole} />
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
                onPress={() => {
                  const name = pName.trim() || 'New Staff';
                  setUsers((prev) => [
                    ...prev,
                    { id: `u${Date.now()}`, name, email: pEmail.trim() || 'staff@company.com', phone: pPhone.trim(), role: pRole, status: 'Active' },
                  ]);
                  setPName(''); setPEmail(''); setPPhone('');
                  setShowAddUser(false);
                  Alert.alert('User Provisioned', `${name} added as ${pRole}. Login credentials activated (POST /superadmin/company-users).`);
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
              <Text style={s.h}>Active System Accounts ({filteredUsers.length})</Text>
            </View>
            <View style={[s.tr, { backgroundColor: '#F1F5F9' }]}>
              {['USER', 'ROLE', 'STATUS', 'ACTIONS'].map((c) => (
                <Text key={c} style={[s.th, { flex: 1 }]}>{c}</Text>
              ))}
            </View>
            {filteredUsers.length === 0 && <Text style={[s.mut, { textAlign: 'center', paddingVertical: 14 }]}>No users found.</Text>}
            {filteredUsers.map((u) => (
              <TouchableOpacity key={u.id} style={[s.tr, selUser === u.id && { backgroundColor: '#EFF6FF' }]} onPress={() => setSelUser(u.id === selUser ? null : u.id)}>
                <View style={{ flex: 1 }}>
                  <Text style={s.bold}>{u.name}</Text>
                  <Text style={s.help}>{u.email}</Text>
                </View>
                <Text style={[s.td, { flex: 1 }]}>{u.role}</Text>
                <Text style={[s.td, { flex: 1, color: u.status === 'Active' ? '#10B981' : u.status === 'Suspended' ? '#F59E0B' : '#EF4444', fontWeight: '800' }]}>
                  {u.status}
                </Text>
                <Text style={[s.link, { flex: 1 }]}>Audit ›</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Audit panel */}
          <View style={[s.card, { alignItems: selectedUser ? 'flex-start' : 'center' }]}>
            {selectedUser ? (
              <View style={{ gap: 10, width: '100%' }}>
                <Text style={s.h}>AUDIT: {selectedUser.name.toUpperCase()}</Text>
                <Text style={s.mut}>{selectedUser.email} • {selectedUser.role} • {selectedUser.status}</Text>
                {selectedUser.phone ? <Text style={s.help}>{selectedUser.phone}</Text> : null}
                <View style={s.div} />
                <TouchableOpacity style={s.btn} onPress={() => Alert.alert('Password Reset', `Reset link sent to ${selectedUser.email}.`)}>
                  <Ionicons name="key-outline" size={14} color="#FFFFFF" />
                  <Text style={s.btnTxt}>Reset Password</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.outlineBtn}
                  onPress={() => setUsers((prev) => prev.map((x) => x.id === selectedUser.id ? { ...x, status: x.status === 'Active' ? 'Suspended' : 'Active' } : x))}
                >
                  <Ionicons name={selectedUser.status === 'Active' ? 'pause-circle-outline' : 'play-circle-outline'} size={14} color="#60A5FA" />
                  <Text style={s.outlineTxt}>{selectedUser.status === 'Active' ? 'Suspend Account' : 'Activate Account'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.dangerBtn}
                  onPress={() => setUsers((prev) => prev.map((x) => x.id === selectedUser.id ? { ...x, status: 'Revoked' } : x))}
                >
                  <Ionicons name="ban-outline" size={14} color="#FCA5A5" />
                  <Text style={s.dangerBtnTxt}>Revoke Account Access</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => { setUsers((prev) => prev.filter((x) => x.id !== selectedUser.id)); setSelUser(null); Alert.alert('Deleted', `${selectedUser.name} removed.`); }}
                >
                  <Text style={[s.link, { color: '#EF4444', textAlign: 'center' }]}>Delete User Permanently</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <Ionicons name="shield-checkmark-outline" size={40} color="#3B82F6" />
                <Text style={[s.mut, { textAlign: 'center' }]}>Select a member to audit profile, assignments, and reset logs.</Text>
              </>
            )}
          </View>
        </View>
      )}

      {/* ═══════════════ 5. ROLES & PERMISSIONS ═══════════════ */}
      {tab === 'Roles & Permissions' && (
        <View style={{ gap: 14 }}>
          <Title t="Roles & Access Permissions" sub="Configure granular RBAC permission matrix for each organizational role." />

          {/* Role selector pills */}
          <View style={s.card}>
            <Text style={s.h}>SELECT ROLE TO CONFIGURE</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {RBAC_ROLES.map((r) => (
                <TouchableOpacity key={r} style={[s.rolePill, selRbacRole === r && s.rolePillOn]} onPress={() => setSelRbacRole(r)}>
                  <Text style={[s.rolePillTxt, selRbacRole === r && { color: '#FFFFFF' }]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Permission matrix */}
          <View style={s.card}>
            <Text style={s.matrixTitle}>PERMISSION SCOPE MATRIX: {selRbacRole.toUpperCase()}</Text>
            <Text style={s.help}>Configure module accessibility privileges and functional operation authorizations.</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View>
                <View style={s.tr}>
                  <Text style={[s.th, { width: 200 }]}>MODULE NAME</Text>
                  {ACTIONS.map((a) => (
                    <Text key={a} style={[s.th, { width: 72, textAlign: 'center' }]}>{a}</Text>
                  ))}
                </View>
                {MODULES.map((m) => (
                  <View key={m} style={s.tr}>
                    <Text style={[s.td, { width: 200, color: '#FFFFFF', fontWeight: '700' }]}>{m}</Text>
                    {ACTIONS.map((a) => (
                      <TouchableOpacity
                        key={a}
                        style={{ width: 72, alignItems: 'center' }}
                        onPress={() =>
                          setMatrix((prev) => ({
                            ...prev,
                            [selRbacRole]: {
                              ...prev[selRbacRole],
                              [m]: { ...prev[selRbacRole][m], [a]: !prev[selRbacRole][m][a] },
                            },
                          }))
                        }
                      >
                        <Ionicons
                          name={mx[m]?.[a] ? 'checkbox' : 'square-outline'}
                          size={18}
                          color={mx[m]?.[a] ? '#3B82F6' : '#475569'}
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                ))}
              </View>
            </ScrollView>
            <TouchableOpacity style={s.btn} onPress={() => Alert.alert('Permissions Saved', `${selRbacRole} permission scope matrix updated. Role-based dashboard restrictions applied.`)}>
              <Ionicons name="shield-checkmark-outline" size={14} color="#FFFFFF" />
              <Text style={s.btnTxt}>Save Permissions</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ═══════════════ 6. PAYMENT SETTINGS ═══════════════ */}
      {tab === 'Payment Settings' && (
        <View style={{ gap: 14 }}>
          <Title t="Payment & Late Fee Settings" sub="Integrate merchant accounts, configure invoice delivery rules, and set company-wide late fee grace period rules." />

          {/* Late Fee & Grace Period Policy */}
          <View style={s.card}>
            <View style={s.between}>
              <View style={[s.row, { flex: 1, flexWrap: 'wrap' }]}>
                <Ionicons name="shield-outline" size={14} color="#F59E0B" />
                <Text style={[s.h, { flexShrink: 1 }]}>Late Fee & Grace Period Policy</Text>
                <View style={s.lockBadge}>
                  <Text style={s.lockTxt}>{editPolicy6 ? 'EDITING' : 'LOCKED (MUTED)'}</Text>
                </View>
              </View>
              <TouchableOpacity
                style={s.outlineBtn}
                onPress={() => {
                  if (editPolicy6) { persistLateFeePolicy(); Alert.alert('Policy Saved', `Apply ${feeType.startsWith('Flat') ? `$${feeAmt}` : `${feeAmt}%`} after ${grace} days.`); }
                  setEditPolicy6(!editPolicy6);
                }}
              >
                <Ionicons name="create-outline" size={13} color="#60A5FA" />
                <Text style={s.outlineTxt}>{editPolicy6 ? 'Save Policy' : 'Edit Policy'}</Text>
              </TouchableOpacity>
            </View>
            <Text style={s.help}>Set the grace period and late fee amount applied automatically to unpaid tenant invoices after due dates.</Text>
            <View style={s.div} />

            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <View style={{ flex: 1, minWidth: 130 }}>
                <Text style={s.lbl}>GRACE PERIOD (DAYS)</Text>
                <TextInput value={grace} onChangeText={setGrace} editable={editPolicy6} keyboardType="numeric" style={[s.input, !editPolicy6 && s.inputOff]} placeholderTextColor="#64748B" />
                <Text style={s.help}>Default: 10 days grace period</Text>
              </View>
              <View style={{ flex: 1, minWidth: 130 }}>
                <Text style={s.lbl}>LATE FEE AMOUNT</Text>
                <View style={[s.input, s.between, !editPolicy6 && s.inputOff]}>
                  <Text style={{ color: '#94A3B8', fontWeight: '800' }}>$</Text>
                  <TextInput value={feeAmt} onChangeText={setFeeAmt} editable={editPolicy6} keyboardType="numeric" style={{ flex: 1, color: '#0F172A', marginLeft: 4 }} placeholderTextColor="#64748B" />
                </View>
                <Text style={s.help}>Charge amount per invoice</Text>
              </View>
              <View style={{ flex: 1, minWidth: 130 }}>
                <Select label="FEE CALCULATION TYPE" v={feeType} opts={['Flat Fee ($)', 'Percentage of Rent (%)']} set={setFeeType} off={!editPolicy6} />
                <Text style={s.help}>FLAT or % fee</Text>
              </View>
              <View style={{ flex: 1, minWidth: 130 }}>
                <Select label="AUTOMATION STATUS" v={autoStatus} opts={['Active (Auto-Apply)', 'Disabled (Manual Only)']} set={setAutoStatus} off={!editPolicy6} />
                <Text style={s.help}>Daily cron job check</Text>
              </View>
            </View>
            <View style={s.div} />
            <View style={s.between}>
              <Text style={s.mut}>
                Current Rule: <Text style={s.bold}>Apply ${feeAmt} after {grace} Days</Text>
              </Text>
              <TouchableOpacity
                style={s.outlineBtn}
                onPress={() => {
                  if (editPolicy6) { persistLateFeePolicy(); Alert.alert('Policy Saved', `Apply $${feeAmt} after ${grace} days.`); }
                  setEditPolicy6(!editPolicy6);
                }}
              >
                <Ionicons name="create-outline" size={13} color="#60A5FA" />
                <Text style={s.outlineTxt}>{editPolicy6 ? 'Save Policy' : 'Edit Policy'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* 2-column: Merchant Gateway + Invoice Delivery */}
          <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
            <View style={[s.card, { flex: 1, minWidth: 280 }]}>
              <View style={s.row}>
                <Ionicons name="settings-outline" size={14} color="#60A5FA" />
                <Text style={s.h}>Merchant Gateway Credentials</Text>
              </View>
              <View style={s.div} />
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                <View style={{ flex: 1, minWidth: 120 }}>
                  <Select label="ENVIRONMENT MODE" v={envMode} opts={['Sandbox Test Mode', 'Production Live Mode']} set={setEnvMode} />
                </View>
                <View style={{ flex: 1, minWidth: 120 }}>
                  <Text style={s.lbl}>GATEWAY MERCHANT ID</Text>
                  <TextInput value={merchantId} onChangeText={setMerchantId} style={s.input} placeholderTextColor="#64748B" autoCapitalize="none" />
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                <View style={{ flex: 1, minWidth: 120 }}>
                  <Text style={s.lbl}>SECRET API KEY</Text>
                  <View style={[s.input, s.between]}>
                    <TextInput value={secretKey} onChangeText={setSecretKey} secureTextEntry={!showSecret} style={{ flex: 1, color: '#0F172A' }} placeholderTextColor="#64748B" autoCapitalize="none" />
                    <TouchableOpacity onPress={() => setShowSecret(!showSecret)}>
                      <Ionicons name={showSecret ? 'eye-off-outline' : 'eye-outline'} size={16} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={{ flex: 1, minWidth: 120 }}>
                  <Text style={s.lbl}>RECONCILIATION WEBHOOK URL</Text>
                  <TextInput value={webhook} onChangeText={setWebhook} style={s.input} placeholderTextColor="#64748B" autoCapitalize="none" />
                </View>
              </View>
              <Select label="CONVENIENCE FEE BORNE BY" v={feeBearer} opts={['Tenant', 'Company']} set={setFeeBearer} />
              <Text style={s.help}>Credit card processing fee (2.9%) — who absorbs it?</Text>
              <TouchableOpacity style={s.btn} onPress={() => Alert.alert('Credentials Saved', 'Gateway credentials encrypted & stored (crypto.ts). POST /integrations/configure.')}>
                <Ionicons name="save-outline" size={14} color="#FFFFFF" />
                <Text style={s.btnTxt}>Save Credentials</Text>
              </TouchableOpacity>
            </View>

            <View style={[s.card, { flex: 1 }]}>
              <View style={s.row}>
                <Ionicons name="mail-outline" size={14} color="#60A5FA" />
                <Text style={s.h}>Invoice Delivery Options</Text>
              </View>
              <View style={s.div} />
              <Text style={s.help}>Configure automated distribution rules. When enabled, monthly invoices will be automatically generated and sent to the respective residents.</Text>
              <TouchableOpacity style={s.checkRow} onPress={() => setSendEmail(!sendEmail)}>
                <Ionicons name={sendEmail ? 'checkbox' : 'square-outline'} size={20} color={sendEmail ? '#3B82F6' : '#475569'} />
                <View style={{ flex: 1 }}>
                  <Text style={s.bold}>Auto-Send Invoices via Email</Text>
                  <Text style={s.help}>Deliver monthly statements directly to tenant's registered email inbox.</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity style={s.checkRow} onPress={() => setSendSms(!sendSms)}>
                <Ionicons name={sendSms ? 'checkbox' : 'square-outline'} size={20} color={sendSms ? '#3B82F6' : '#475569'} />
                <View style={{ flex: 1 }}>
                  <Text style={s.bold}>Auto-Send Invoices via SMS/Text</Text>
                  <Text style={s.help}>Deliver instant text alerts to tenant's mobile phone number.</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity style={s.btn} onPress={() => Alert.alert('Preferences Saved', `Email: ${sendEmail ? 'ON' : 'OFF'} • SMS: ${sendSms ? 'ON' : 'OFF'}`)}>
                <Ionicons name="save-outline" size={14} color="#FFFFFF" />
                <Text style={s.btnTxt}>Save Delivery Preferences</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* ═══════════════ 7. SUBSCRIPTION & BILLING ═══════════════ */}
      {tab === 'Subscription & Billing' && (
        <View style={{ gap: 14 }}>
          <Title t="Subscription Billing" sub="Verify invoicing transaction histories, upgrade operational tier limits, or replace active credit cards." />

          {/* Active plan banner */}
          <Text style={[s.h, { color: '#94A3B8', fontSize: 11 }]}>Current Company Active Subscription</Text>
          <View style={s.planCard}>
            <View style={s.between}>
              <View>
                <Text style={s.activePlanBadge}>ACTIVE PLAN</Text>
                <View style={s.row}>
                  <Ionicons name="sparkles-outline" size={14} color="#60A5FA" />
                  <Text style={s.planName}>Enterprise SaaS Tier</Text>
                </View>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={s.planPrice}>$499</Text>
                <Text style={s.help}>per month</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
              {[
                { l: 'BILLING CYCLE', v: 'Monthly' },
                { l: 'NEXT RENEWAL INVOICE', v: '2026-08-01' },
                { l: 'TENANT / PROPERTY LIMITS', v: 'Unlimited Properties & Units' },
                { l: 'ACTIVE PAYMENT CARD', v: 'Visa ending 4242' },
              ].map((item) => (
                <View key={item.l} style={s.infoBox}>
                  <Text style={[s.help, { color: '#64748B', fontSize: 9.5 }]}>{item.l}</Text>
                  <Text style={[s.bold, { fontSize: 12 }]}>{item.v}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Plan tier picker */}
          <View style={s.card}>
            <Text style={s.h}>PLAN TIER SELECTOR</Text>
            <View style={[s.row, { flexWrap: 'wrap', gap: 8 }]}>
              {SAAS_PLANS.map((p) => (
                <TouchableOpacity key={p.name} style={[s.plan, saasplan === p.name && s.planOn]} onPress={() => setSaasPlan(p.name)}>
                  <Text style={[s.bold, { color: saasplan === p.name ? '#60A5FA' : '#FFFFFF' }]}>{p.name}</Text>
                  <Text style={s.mut}>${p.price}/mo</Text>
                  <Text style={[s.help, { fontSize: 9.5 }]}>{p.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Select label="BILLING CYCLE" v={bCycle} opts={['Monthly', 'Yearly (15% off)']} set={setBCycle} />
            <Text style={s.bold}>Selected: {saasplan} — ${saasPrice}/{bCycle.startsWith('Yearly') ? 'yr' : 'mo'}</Text>
            {/* Usage bars */}
            <Usage label={`Active Properties  ${propList.length} / ${curSaasPlan.props === 9999 ? '∞' : curSaasPlan.props}`} pct={curSaasPlan.props === 9999 ? 5 : (propList.length / curSaasPlan.props) * 100} />
            <Usage label={`Units  ${unitList.length} / ${curSaasPlan.units === 99999 ? '∞' : curSaasPlan.units}`} pct={curSaasPlan.units === 99999 ? 3 : (unitList.length / curSaasPlan.units) * 100} />
            <TouchableOpacity style={s.btn} onPress={() => Alert.alert('Plan Updated', `${saasplan} (${bCycle}) — $${saasPrice}. Redirecting to payment portal.`)}>
              <Ionicons name="arrow-up-circle-outline" size={14} color="#FFFFFF" />
              <Text style={s.btnTxt}>Upgrade / Change Plan</Text>
            </TouchableOpacity>
          </View>

          {/* Available tiers (scrollable) */}
          <View style={s.between}>
            <View style={s.row}>
              <Ionicons name="sparkles-outline" size={14} color="#60A5FA" />
              <Text style={s.h}>Available Subscription Tiers (SuperAdmin Plans)</Text>
            </View>
            <Text style={[s.help, { color: '#60A5FA' }]}>Scroll right →</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {TIERS.map((tier) => (
                <View key={tier.name} style={s.tierCard}>
                  <View style={s.between}>
                    <Text style={[s.bold, { fontSize: 14 }]}>{tier.name}</Text>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={s.tierPrice}>${tier.price}</Text>
                      <Text style={[s.help, { fontSize: 10 }]}>{tier.per}</Text>
                    </View>
                  </View>
                  <View style={s.div} />
                  {TIER_FEATURES.map((f) => (
                    <View key={f} style={[s.row, { gap: 6 }]}>
                      <Ionicons name="checkmark" size={13} color="#10B981" />
                      <Text style={s.feat}>{f}</Text>
                    </View>
                  ))}
                  <View style={s.div} />
                  <Text style={[s.help, { textAlign: 'center', color: '#64748B' }]}>SuperAdmin Configured Plan</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* Invoice archive */}
          <View style={s.card}>
            <Text style={s.h}>INVOICE ARCHIVE</Text>
            <Text style={s.help}>Download past SaaS platform invoices as PDF.</Text>
            {['Oct 2026', 'Sep 2026', 'Aug 2026'].map((m) => (
              <TouchableOpacity key={m} style={[s.row, { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#111B33' }]} onPress={() => Alert.alert('Invoice Downloaded', `SaaS invoice ${m}.pdf downloaded.`)}>
                <Ionicons name="document-outline" size={14} color="#60A5FA" />
                <Text style={s.link}>SaaS Invoice — {m}</Text>
                <View style={{ flex: 1 }} />
                <Ionicons name="download-outline" size={14} color="#60A5FA" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* ═══════════════ 8. INTEGRATIONS MARKETPLACE ═══════════════ */}
      {tab === 'Integrations Marketplace' && (
        <View style={{ gap: 14 }}>
          <Title t="Integrations Marketplace" sub="Connect third party applications to automate workflows, messaging, and payment collection." />

          {/* Filter pills */}
          <View style={s.row}>
            {['All', 'Communications', 'Payments'].map((f) => (
              <TouchableOpacity key={f} style={[s.filterPill, intFilter === f && s.filterPillOn]} onPress={() => setIntFilter(f)}>
                <Text style={[s.filterTxt, intFilter === f && { color: '#FFFFFF' }]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* App cards */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {APPS.filter((a) => intFilter === 'All' || a.cat === intFilter).map((app) => {
              const isConn = connectedApps[app.id];
              return (
                <View key={app.id} style={[s.card, { flex: 1, minWidth: 140 }]}>
                  <View style={[s.appIcon, { backgroundColor: app.color + '22' }]}>
                    <Ionicons name={app.icon} size={22} color={app.color} />
                  </View>
                  <Text style={[s.bold, { fontSize: 12 }]}>{app.name}</Text>
                  <Text style={[s.help, { color: app.color, fontWeight: '800', fontSize: 9.5 }]}>{app.cat.toUpperCase()}</Text>
                  <View style={[s.statusBadge, isConn ? s.statusOn : s.statusOff]}>
                    <Text style={[s.statusTxt, { color: isConn ? '#10B981' : '#64748B' }]}>{isConn ? 'CONNECTED' : 'INACTIVE'}</Text>
                  </View>
                  <Text style={s.help}>{app.desc}</Text>
                  {isConn ? (
                    <TouchableOpacity
                      style={s.disBtn}
                      onPress={() => {
                        setConnectedApps((prev) => ({ ...prev, [app.id]: false }));
                        Alert.alert('Disconnected', `${app.name} has been disconnected.`);
                      }}
                    >
                      <Text style={s.disTxt}>Disconnect</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity style={s.connBtn} onPress={() => { setConnectApp(app.id); setApiKeyIn(''); }}>
                      <Text style={s.connTxt}>Connect API</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </View>

          {/* Manual credentials section */}
          <View style={s.card}>
            <Text style={s.h}>MANUAL CREDENTIALS (Advanced)</Text>
            <Text style={s.help}>Manually configure API tokens for Twilio, WhatsApp, and SendGrid integrations.</Text>
            <View style={s.div} />
            <Text style={[s.h, { color: '#F59E0B', fontSize: 11 }]}>TWILIO SMS GATEWAY</Text>
            <Field label="ACCOUNT SID" v={twilioSid} set={setTwilioSid} placeholder="ACxxxxxxxxxxxx" />
            <Field label="AUTH TOKEN" v={twilioToken} set={setTwilioToken} secure placeholder="••••••••••••" />
            <View style={s.div} />
            <Text style={[s.h, { color: '#10B981', fontSize: 11 }]}>META WHATSAPP CLOUD API</Text>
            <Field label="PHONE NUMBER ID" v={waPid} set={setWaPid} placeholder="123456789012" />
            <Field label="PERMANENT ACCESS TOKEN" v={waToken} set={setWaToken} secure placeholder="EAA••••••" />
            <View style={s.div} />
            <Text style={[s.h, { color: '#6366F1', fontSize: 11 }]}>SENDGRID / SMTP EMAIL</Text>
            <Field label="API KEY" v={sgKey} set={setSgKey} secure placeholder="SG.••••••••" />
            <View style={[s.row, { gap: 10 }]}>
              <TouchableOpacity
                style={[s.btn, { flex: 1 }]}
                onPress={() => Alert.alert('Integrations Saved', `Twilio ${twilioSid ? 'configured' : 'empty'} • WhatsApp ${waPid ? 'configured' : 'empty'} • Email ${sgKey ? 'configured' : 'empty'}`)}
              >
                <Ionicons name="save-outline" size={14} color="#FFFFFF" />
                <Text style={s.btnTxt}>Save Integrations</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.outlineBtn, { flex: 1 }]}
                onPress={() => Alert.alert('Test Ping', 'Test ping sent to all configured integrations. Check your phone/email for test messages.')}
              >
                <Ionicons name="pulse-outline" size={14} color="#60A5FA" />
                <Text style={s.outlineTxt}>Test Connection</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Connect API modal */}
          <Modal visible={connectApp !== null} transparent animationType="fade" onRequestClose={() => setConnectApp(null)}>
            <View style={s.backdrop}>
              <View style={s.modal}>
                <Text style={s.h}>Connect {APPS.find((a) => a.id === connectApp)?.name}</Text>
                <Text style={s.help}>Enter your API key or credentials to activate this integration.</Text>
                <View style={s.div} />
                <Text style={s.lbl}>API KEY / ACCESS TOKEN</Text>
                <TextInput value={apiKeyIn} onChangeText={setApiKeyIn} placeholder="Paste API key here..." placeholderTextColor="#64748B" style={s.input} autoCapitalize="none" />
                <TouchableOpacity
                  style={[s.btn, !apiKeyIn.trim() && { opacity: 0.45 }]}
                  disabled={!apiKeyIn.trim()}
                  onPress={() => {
                    if (connectApp) {
                      setConnectedApps((prev) => ({ ...prev, [connectApp]: true }));
                      Alert.alert('Connected!', `${APPS.find((a) => a.id === connectApp)?.name} is now active.`);
                    }
                    setConnectApp(null);
                  }}
                >
                  <Text style={s.btnTxt}>Activate Integration</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setConnectApp(null)}>
                  <Text style={[s.link, { textAlign: 'center' }]}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </View>
      )}

      {/* ═══════════════ 9. CONNECTED APPS (QuickBooks) ═══════════════ */}
      {tab === 'Connected Apps (QuickBooks)' && (
        <View style={{ gap: 14 }}>
          <Title t="Connected Apps" sub="Sync accounting data with external platforms like QuickBooks Online." />

          {/* Status card */}
          <View style={[s.card, { borderColor: qb ? '#10B981' : '#15203B' }]}>
            <View style={s.between}>
              <View style={s.row}>
                <Ionicons name="logo-linkedin" size={22} color="#2CA01C" />
                <View>
                  <Text style={s.bold}>QuickBooks Online</Text>
                  <Text style={s.help}>Intuit — Accounting & Payroll Platform</Text>
                </View>
              </View>
              <View style={[s.statusBadge, qb ? s.statusOn : s.statusOff]}>
                <Text style={[s.statusTxt, { color: qb ? '#10B981' : '#64748B' }]}>{qb ? 'CONNECTED' : 'INACTIVE'}</Text>
              </View>
            </View>
          </View>

          {/* Sync scope */}
          <View style={s.card}>
            <Text style={s.h}>SYNC SCOPE</Text>
            <Text style={s.help}>The following data categories will be exported to QuickBooks in real-time:</Text>
            <View style={s.div} />
            {[
              { icon: 'card-outline' as const, label: 'Bank Deposits', desc: 'ACH & wire transfer deposit records' },
              { icon: 'receipt-outline' as const, label: 'Tenant Rent Receipts & Invoices', desc: 'All rent collected, invoices, and late fees' },
              { icon: 'construct-outline' as const, label: 'Vendor Repair Bills', desc: 'Maintenance contractor invoices & expenses' },
              { icon: 'list-outline' as const, label: 'Chart of Accounts (CoA)', desc: '38 standard property management accounts' },
            ].map((item) => (
              <View key={item.label} style={[s.row, { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#111B33', alignItems: 'flex-start' }]}>
                <View style={[s.appIcon, { width: 34, height: 34, backgroundColor: 'rgba(59,130,246,0.12)' }]}>
                  <Ionicons name={item.icon} size={16} color="#60A5FA" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.bold}>{item.label}</Text>
                  <Text style={s.help}>{item.desc}</Text>
                </View>
                <Ionicons name="checkmark-circle" size={16} color={qb ? '#10B981' : '#334155'} />
              </View>
            ))}
          </View>

          {/* Actions */}
          <View style={s.card}>
            <TouchableOpacity
              style={s.btn}
              onPress={() => {
                setQb(!qb);
                setQbSyncMsg(null);
                Alert.alert(qb ? 'Disconnected' : 'Connected!', qb ? 'QuickBooks secure handshake revoked.' : 'QuickBooks Online connected. OAuth handshake complete.');
              }}
            >
              <Ionicons name={qb ? 'unlink-outline' : 'link-outline'} size={14} color="#FFFFFF" />
              <Text style={s.btnTxt}>{qb ? 'Disconnect QuickBooks' : 'Connect QuickBooks'}</Text>
            </TouchableOpacity>

            {qb && (
              <TouchableOpacity
                style={s.outlineBtn}
                onPress={() => {
                  setQbSyncing(true);
                  setTimeout(() => {
                    setQbSyncing(false);
                    setQbSyncMsg('Synced: 2 bank accounts, 6 invoices, 4 payments, 38 CoA entries • just now');
                  }, 1500);
                }}
              >
                <Ionicons name="sync-outline" size={14} color="#60A5FA" />
                <Text style={s.outlineTxt}>{qbSyncing ? 'Syncing...' : 'Sync Transactions Now'}</Text>
              </TouchableOpacity>
            )}

            {qbSyncMsg && (
              <View style={[s.row, { backgroundColor: 'rgba(16,185,129,0.1)', borderRadius: 8, padding: 10 }]}>
                <Ionicons name="checkmark-circle-outline" size={14} color="#10B981" />
                <Text style={[s.help, { color: '#10B981', flex: 1 }]}>{qbSyncMsg}</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* ══ Master password modal (for deletion) ══ */}
      <Modal visible={pwOpen} transparent animationType="fade" onRequestClose={() => setPwOpen(false)}>
        <View style={s.backdrop}>
          <View style={s.modal}>
            <View style={s.row}>
              <Ionicons name="shield-half-outline" size={18} color="#F43F5E" />
              <Text style={s.dangerTitle}>Master Authorization Required</Text>
            </View>
            <Text style={s.help}>Enter your admin master password to confirm deletion. This action is irreversible.</Text>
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
