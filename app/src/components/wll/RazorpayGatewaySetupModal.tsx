import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch } from '@/config/api';

interface GatewayConfigRow {
  id: string;
  ownerId: string | null;
  ownerName: string;
  provider: string;
  keyId: string;
  hasKeySecret: boolean;
  hasWebhookSecret: boolean;
  currency: string;
  isEnabled: boolean;
}

interface OwnerOption {
  id: string;
  fullName: string;
  email: string;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  role: 'owner' | 'property_manager';
}

export function RazorpayGatewaySetupModal({ visible, onClose, role }: Props) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [configs, setConfigs] = useState<GatewayConfigRow[]>([]);
  const [owners, setOwners] = useState<OwnerOption[]>([]);
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>('');
  const [keyId, setKeyId] = useState('');
  const [keySecret, setKeySecret] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [isEnabled, setIsEnabled] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const syncFormFromConfig = (ownerIdVal: string, list: GatewayConfigRow[]) => {
    const match = list.find((c) => (ownerIdVal ? c.ownerId === ownerIdVal : !c.ownerId));
    if (match) {
      setKeyId(match.keyId || '');
      setKeySecret('');
      setWebhookSecret('');
      setCurrency(match.currency || 'INR');
      setIsEnabled(Boolean(match.isEnabled));
    } else {
      setKeyId('');
      setKeySecret('');
      setWebhookSecret('');
      setCurrency('INR');
      setIsEnabled(true);
    }
  };

  useEffect(() => {
    if (!visible) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    apiFetch('/api/v1/payments/gateway-config')
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.error?.message || err?.message || 'Failed to load gateway config.');
        }
        const data = await res.json();
        const loadedConfigs: GatewayConfigRow[] = Array.isArray(data?.configs) ? data.configs : [];
        const loadedOwners: OwnerOption[] = Array.isArray(data?.owners) ? data.owners : [];
        setConfigs(loadedConfigs);
        setOwners(loadedOwners);
        const initialOwner = role === 'owner' ? loadedConfigs[0]?.ownerId || '' : '';
        setSelectedOwnerId(initialOwner);
        if (role === 'owner' && loadedConfigs[0]) {
          setKeyId(loadedConfigs[0].keyId || '');
          setCurrency(loadedConfigs[0].currency || 'INR');
          setIsEnabled(Boolean(loadedConfigs[0].isEnabled));
        } else {
          syncFormFromConfig(initialOwner, loadedConfigs);
        }
      })
      .catch((err: unknown) => {
        setErrorMsg((err as Error)?.message || 'Unable to load payment gateway settings.');
      })
      .finally(() => setLoading(false));
  }, [visible, role]);

  const activeConfig =
    role === 'owner'
      ? configs[0]
      : configs.find((c) => (selectedOwnerId ? c.ownerId === selectedOwnerId : !c.ownerId));

  const handleSave = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!keyId.trim()) {
      setErrorMsg('Razorpay Key ID is required (e.g. rzp_test_...).');
      return;
    }
    if (!activeConfig && !keySecret.trim()) {
      setErrorMsg('Razorpay Key Secret is required for first-time setup.');
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch('/api/v1/payments/gateway-config', {
        method: 'PUT',
        body: JSON.stringify({
          ...(role === 'property_manager' && selectedOwnerId ? { ownerId: selectedOwnerId } : {}),
          keyId: keyId.trim(),
          ...(keySecret.trim() ? { keySecret: keySecret.trim() } : {}),
          ...(webhookSecret.trim() ? { webhookSecret: webhookSecret.trim() } : {}),
          currency,
          isEnabled,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const raw = err?.error?.message ?? err?.message;
        const msg = Array.isArray(raw) ? raw.join(', ') : raw || 'Could not save gateway config.';
        setErrorMsg(msg);
        return;
      }
      const saved: GatewayConfigRow = await res.json();
      setConfigs((prev) => {
        const filtered = prev.filter((c) => c.id !== saved.id);
        return [saved, ...filtered];
      });
      setKeySecret('');
      setWebhookSecret('');
      setSuccessMsg(
        `Razorpay gateway saved (${saved.ownerName}) — Online tenant payments ${saved.isEnabled ? 'enabled' : 'disabled'}.`,
      );
    } catch {
      setErrorMsg('Network error while saving Razorpay keys.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Razorpay Payment Gateway</Text>
              <Text style={styles.subtitle}>
                {role === 'owner'
                  ? 'Connect your own Razorpay account so tenant rent payments settle directly to you.'
                  : 'Configure Razorpay keys per Property Owner or as Company Default.'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={{ paddingVertical: 30, alignItems: 'center' }}>
              <ActivityIndicator size="small" color="#1765F5" />
            </View>
          ) : (
            <ScrollView contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusPill,
                    { backgroundColor: activeConfig?.isEnabled ? '#DCFCE7' : '#F1F5F9' },
                  ]}
                >
                  <Ionicons
                    name={activeConfig?.isEnabled ? 'checkmark-circle' : 'ellipse-outline'}
                    size={14}
                    color={activeConfig?.isEnabled ? '#15803D' : '#64748B'}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      { color: activeConfig?.isEnabled ? '#15803D' : '#475569' },
                    ]}
                  >
                    {activeConfig
                      ? activeConfig.isEnabled
                        ? 'Razorpay Connected & Active'
                        : 'Saved (Disabled)'
                      : 'Not Configured'}
                  </Text>
                </View>
                <Text style={styles.cashNote}>Cash option stays available</Text>
              </View>

              {role === 'property_manager' && (
                <View>
                  <Text style={styles.label}>CONFIGURE FOR</Text>
                  <View style={styles.pillWrap}>
                    <TouchableOpacity
                      style={[styles.pill, selectedOwnerId === '' && styles.pillActive]}
                      onPress={() => {
                        setSelectedOwnerId('');
                        syncFormFromConfig('', configs);
                      }}
                    >
                      <Text style={[styles.pillText, selectedOwnerId === '' && styles.pillTextActive]}>
                        Company Default
                      </Text>
                    </TouchableOpacity>
                    {owners.map((o) => (
                      <TouchableOpacity
                        key={o.id}
                        style={[styles.pill, selectedOwnerId === o.id && styles.pillActive]}
                        onPress={() => {
                          setSelectedOwnerId(o.id);
                          syncFormFromConfig(o.id, configs);
                        }}
                      >
                        <Text
                          style={[
                            styles.pillText,
                            selectedOwnerId === o.id && styles.pillTextActive,
                          ]}
                        >
                          {o.fullName}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              <View>
                <Text style={styles.label}>RAZORPAY KEY ID *</Text>
                <TextInput
                  style={styles.input}
                  value={keyId}
                  onChangeText={setKeyId}
                  placeholder="rzp_test_xxxxxxxxxxxx"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="none"
                />
              </View>

              <View>
                <Text style={styles.label}>
                  RAZORPAY KEY SECRET {activeConfig?.hasKeySecret ? '(Saved — enter to replace)' : '*'}
                </Text>
                <TextInput
                  style={styles.input}
                  value={keySecret}
                  onChangeText={setKeySecret}
                  placeholder={activeConfig?.hasKeySecret ? '••••••••••••••••' : 'Enter Key Secret'}
                  placeholderTextColor="#94A3B8"
                  secureTextEntry
                  autoCapitalize="none"
                />
              </View>

              <View>
                <Text style={styles.label}>
                  WEBHOOK SECRET {activeConfig?.hasWebhookSecret ? '(Saved — optional)' : '(Optional)'}
                </Text>
                <TextInput
                  style={styles.input}
                  value={webhookSecret}
                  onChangeText={setWebhookSecret}
                  placeholder={
                    activeConfig?.hasWebhookSecret ? '••••••••••••••••' : 'Optional Razorpay Webhook Secret'
                  }
                  placeholderTextColor="#94A3B8"
                  secureTextEntry
                  autoCapitalize="none"
                />
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <Text style={styles.label}>CURRENCY</Text>
                  <View style={styles.pillWrap}>
                    {(['INR', 'USD'] as const).map((cur) => (
                      <TouchableOpacity
                        key={cur}
                        style={[styles.pill, currency === cur && styles.pillActive]}
                        onPress={() => setCurrency(cur)}
                      >
                        <Text style={[styles.pillText, currency === cur && styles.pillTextActive]}>
                          {cur}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.label}>ONLINE CHECKOUT</Text>
                  <Switch
                    value={isEnabled}
                    onValueChange={setIsEnabled}
                    trackColor={{ false: '#CBD5E1', true: '#1765F5' }}
                  />
                </View>
              </View>

              {!!errorMsg && (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={16} color="#DC2626" />
                  <Text style={styles.errorText}>{errorMsg}</Text>
                </View>
              )}

              {!!successMsg && (
                <View style={styles.successBox}>
                  <Ionicons name="checkmark-circle" size={16} color="#15803D" />
                  <Text style={styles.successText}>{successMsg}</Text>
                </View>
              )}
            </ScrollView>
          )}

          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose} disabled={saving}>
              <Text style={styles.cancelBtnText}>Close</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, saving && { opacity: 0.7 }]}
              onPress={() => void handleSave()}
              disabled={saving || loading}
            >
              <Ionicons name="shield-checkmark" size={15} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Gateway Keys'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 18,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 10,
  },
  title: { fontSize: 16, fontWeight: '900', color: '#142544' },
  subtitle: { fontSize: 12, color: '#64748B', marginTop: 2 },
  closeBtn: { padding: 4 },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusText: { fontSize: 11.5, fontWeight: '700' },
  cashNote: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  label: { fontSize: 11, fontWeight: '800', color: '#334155', marginBottom: 5 },
  input: {
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 12.5,
    color: '#142544',
  },
  pillWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    backgroundColor: '#F8FAFF',
  },
  pillActive: { borderColor: '#1765F5', backgroundColor: '#EFF6FF' },
  pillText: { fontSize: 11.5, fontWeight: '700', color: '#475569' },
  pillTextActive: { color: '#1765F5' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 10,
  },
  errorText: { flex: 1, fontSize: 12, color: '#B91C1C', fontWeight: '600' },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 8,
    padding: 10,
  },
  successText: { flex: 1, fontSize: 12, color: '#15803D', fontWeight: '600' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 12,
  },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    backgroundColor: '#F8FAFF',
  },
  cancelBtnText: { fontSize: 12, fontWeight: '700', color: '#142544' },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: '#1765F5',
  },
  saveBtnText: { fontSize: 12, fontWeight: '800', color: '#FFFFFF' },
});
