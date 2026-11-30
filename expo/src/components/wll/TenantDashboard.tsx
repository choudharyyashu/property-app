import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  StyleSheet,
  Switch,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function TenantDashboardView() {
  const [paid, setPaid] = useState(false);
  const [autopayEnabled, setAutopayEnabled] = useState(true);
  const [showPayModal, setShowPayModal] = useState(false);
  const [payMethod, setPayMethod] = useState<'card' | 'ach' | 'apple'>('card');
  const [payProcessing, setPayProcessing] = useState(false);

  // Maintenance Request Modal State
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketTitle, setTicketTitle] = useState('');
  const [ticketCategory, setTicketCategory] = useState<
    'Plumbing' | 'Electrical' | 'HVAC' | 'Appliance' | 'Other'
  >('Plumbing');
  const [ticketUrgency, setTicketUrgency] = useState<
    'Standard' | 'Urgent' | 'Emergency'
  >('Standard');
  const [ticketDesc, setTicketDesc] = useState('');

  // Visitor Pass Modal State
  const [showVisitorModal, setShowVisitorModal] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [visitorPlate, setVisitorPlate] = useState('');
  const [visitorPassCreated, setVisitorPassCreated] = useState<string | null>(
    null
  );

  // Digital Gate Unlock Simulator State
  const [gateUnlocking, setGateUnlocking] = useState(false);
  const [gateUnlocked, setGateUnlocked] = useState(false);

  // Maintenance Tickets List
  const [tickets, setTickets] = useState([
    {
      id: 'SR-4402',
      title: 'Kitchen Sink Garbage Disposal Jammed',
      category: 'Plumbing',
      stage: 'in_progress' as 'submitted' | 'in_progress' | 'resolved',
      techName: 'Marcus Vance (Senior Maintenance Specialist)',
      eta: 'Today, 2:00 PM – 4:00 PM',
      date: '2026-10-28',
    },
    {
      id: 'SR-3910',
      title: 'Living Room Smoke Alarm Periodic Chirp',
      category: 'Electrical',
      stage: 'resolved' as 'submitted' | 'in_progress' | 'resolved',
      techName: 'Alex Morgan',
      eta: 'Completed Oct 14',
      date: '2026-10-14',
    },
  ]);

  const handlePayRent = () => {
    setPayProcessing(true);
    setTimeout(() => {
      setPayProcessing(false);
      setShowPayModal(false);
      setPaid(true);
      Alert.alert(
        'Payment Successful! 🎉',
        'Amount: $1,500.00\nMethod: ' +
          (payMethod === 'card'
            ? 'Visa ending in 4242'
            : payMethod === 'ach'
            ? 'Chase Checking (...9182)'
            : 'Apple Pay') +
          '\nReference: #WLL-PAY-8891\n\nYour rent receipt has been delivered to your email and saved in Documents.'
      );
    }, 900);
  };

  const handleCreateTicket = () => {
    if (!ticketTitle.trim()) {
      Alert.alert('Required Field', 'Please enter a brief issue title.');
      return;
    }
    const newId = `SR-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTicket = {
      id: newId,
      title: ticketTitle.trim(),
      category: ticketCategory,
      stage: 'submitted' as const,
      techName: 'Assigned to On-Duty Crew',
      eta: 'SLA: Within 24 Hours',
      date: new Date().toISOString().split('T')[0],
    };
    setTickets((prev) => [newTicket, ...prev]);
    setTicketTitle('');
    setTicketDesc('');
    setShowTicketModal(false);
    Alert.alert(
      'Service Request Logged',
      `Ticket #${newId} has been created and assigned to the maintenance team.`
    );
  };

  const handleGenerateVisitorPass = () => {
    if (!visitorName.trim()) {
      Alert.alert('Required Field', 'Please enter the visitor name.');
      return;
    }
    const code = `${Math.floor(1000 + Math.random() * 9000)}`;
    setVisitorPassCreated(code);
  };

  const handleTriggerGate = () => {
    if (gateUnlocking || gateUnlocked) return;
    setGateUnlocking(true);
    setTimeout(() => {
      setGateUnlocking(false);
      setGateUnlocked(true);
      setTimeout(() => {
        setGateUnlocked(false);
      }, 5000);
    }, 1200);
  };

  return (
    <ScrollView
      style={styles.tenantScroll}
      contentContainerStyle={styles.tenantContent}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. TOP RESIDENT PROFILE HERO */}
      <View style={styles.residentHeroCard}>
        <View style={styles.residentHeroLeft}>
          <View style={styles.residentAvatar}>
            <Text style={styles.residentAvatarText}>DP</Text>
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.residentNameRow}>
              <Text style={styles.residentName}>Divyansh Pal</Text>
              <View style={styles.activeLeaseBadge}>
                <Ionicons name="shield-checkmark" size={11} color="#059669" />
                <Text style={styles.activeLeaseText}>Active Resident</Text>
              </View>
            </View>
            <Text style={styles.residentUnitText}>
              Sunset Gardens • Unit 304 (2 Bed, 1 Bath)
            </Text>
            <Text style={styles.residentLeaseDates}>
              Lease: Jan 01, 2026 – Dec 31, 2026
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.contactManagerBtn}
          activeOpacity={0.8}
          onPress={() => {
            Alert.alert(
              'Property Manager Contact',
              'Manager: Divine Real Estate\nOffice: (512) 555-0192\nEmail: manager@divinerealestate.com\nEmergency: (512) 555-HELP'
            );
          }}
        >
          <Ionicons name="chatbubble-ellipses-outline" size={16} color="#2563EB" />
          <Text style={styles.contactManagerText}>Contact Office</Text>
        </TouchableOpacity>
      </View>

      {/* 2. RENT PAYMENT HERO CARD */}
      <View style={[styles.rentHeroCard, paid && styles.rentHeroCardPaid]}>
        <View style={styles.rentHeroTop}>
          <View>
            <Text style={styles.rentHeroLabel}>
              {paid ? 'CURRENT RENT STATUS' : 'UPCOMING RENT PAYMENT'}
            </Text>
            <Text
              style={[
                styles.rentHeroAmount,
                paid && { color: '#059669' },
              ]}
            >
              {paid ? '$0.00 DUE' : '$1,500.00'}
            </Text>
          </View>
          <View
            style={[
              styles.rentStatusBadge,
              paid && { backgroundColor: '#ECFDF5', borderColor: '#10B981' },
            ]}
          >
            <Ionicons
              name={paid ? 'checkmark-circle' : 'time-outline'}
              size={13}
              color={paid ? '#059669' : '#DC2626'}
            />
            <Text
              style={[
                styles.rentStatusBadgeText,
                paid && { color: '#059669' },
              ]}
            >
              {paid ? 'Paid in Full ✓' : 'Due in 3 Days'}
            </Text>
          </View>
        </View>

        <View style={styles.rentMetaRow}>
          <View style={styles.rentMetaItem}>
            <Text style={styles.rentMetaLabel}>Due Date</Text>
            <Text style={styles.rentMetaVal}>Nov 1st, 2026</Text>
          </View>
          <View style={styles.rentMetaDivider} />
          <View style={styles.rentMetaItem}>
            <Text style={styles.rentMetaLabel}>Grace Period</Text>
            <Text style={styles.rentMetaVal}>Until Nov 5th</Text>
          </View>
          <View style={styles.rentMetaDivider} />
          <View style={styles.rentMetaItem}>
            <Text style={styles.rentMetaLabel}>Late Fee</Text>
            <Text style={styles.rentMetaVal}>$50 after Grace</Text>
          </View>
        </View>

        {/* Action Button */}
        {paid ? (
          <TouchableOpacity
            style={styles.paidReceiptBtn}
            activeOpacity={0.85}
            onPress={() => {
              Alert.alert(
                'Payment Receipt #WLL-PAY-8891',
                'Status: Cleared ✓\nDate: Oct 29, 2026\nAmount: $1,500.00\nUnit: Apt 304, Sunset Gardens\nPayment Method: Visa •••• 4242'
              );
            }}
          >
            <Ionicons name="document-text-outline" size={17} color="#059669" />
            <Text style={styles.paidReceiptBtnText}>View Paid Receipt (#8891)</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.payNowMainBtn}
            activeOpacity={0.85}
            onPress={() => setShowPayModal(true)}
          >
            <Ionicons name="card" size={17} color="#FFFFFF" />
            <Text style={styles.payNowMainBtnText}>Quick Pay Rent ($1,500)</Text>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        )}

        {/* Autopay Switch Row */}
        <View style={styles.autopayRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.autopayTitle}>Automatic Monthly Rent Payment</Text>
            <Text style={styles.autopaySub}>
              Auto-debits $1,500 on 1st of each month via ACH / Card
            </Text>
          </View>
          <Switch
            value={autopayEnabled}
            onValueChange={(val) => {
              setAutopayEnabled(val);
              Alert.alert(
                val ? 'Autopay Activated' : 'Autopay Paused',
                val
                  ? 'Your rent will be auto-debited on the 1st of every month.'
                  : 'Autopay is paused. Please remember to pay rent manually.'
              );
            }}
            trackColor={{ false: '#E2E8F0', true: '#93C5FD' }}
            thumbColor={autopayEnabled ? '#2563EB' : '#FFFFFF'}
          />
        </View>
      </View>

      {/* 3. QUICK ACTIONS GRID (4 ICONS) */}
      <View style={styles.quickGrid}>
        <TouchableOpacity
          style={styles.quickGridItem}
          activeOpacity={0.8}
          onPress={() => {
            if (paid) {
              Alert.alert('Rent Up to Date', 'Your November rent has already been paid.');
            } else {
              setShowPayModal(true);
            }
          }}
        >
          <View style={[styles.quickIconCircle, { backgroundColor: '#EFF6FF' }]}>
            <Ionicons name="cash-outline" size={20} color="#2563EB" />
          </View>
          <Text style={styles.quickGridLabel}>Pay Rent</Text>
          <Text style={styles.quickGridSub}>{paid ? 'Paid ✓' : 'Due Soon'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickGridItem}
          activeOpacity={0.8}
          onPress={() => setShowTicketModal(true)}
        >
          <View style={[styles.quickIconCircle, { backgroundColor: '#FEF3C7' }]}>
            <Ionicons name="construct-outline" size={20} color="#D97706" />
          </View>
          <Text style={styles.quickGridLabel}>Repairs</Text>
          <Text style={styles.quickGridSub}>+ Request</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickGridItem}
          activeOpacity={0.8}
          onPress={handleTriggerGate}
        >
          <View
            style={[
              styles.quickIconCircle,
              { backgroundColor: gateUnlocked ? '#DCFCE7' : '#F3E8FF' },
            ]}
          >
            <Ionicons
              name={
                gateUnlocked
                  ? 'lock-open'
                  : gateUnlocking
                  ? 'sync'
                  : 'key-outline'
              }
              size={20}
              color={gateUnlocked ? '#16A34A' : '#7C3AED'}
            />
          </View>
          <Text style={styles.quickGridLabel}>
            {gateUnlocked ? 'Unlocked!' : 'Gate Key'}
          </Text>
          <Text style={styles.quickGridSub}>
            {gateUnlocked ? 'Door Open' : '1-Tap Entry'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickGridItem}
          activeOpacity={0.8}
          onPress={() => {
            setVisitorPassCreated(null);
            setShowVisitorModal(true);
          }}
        >
          <View style={[styles.quickIconCircle, { backgroundColor: '#ECFDF5' }]}>
            <Ionicons name="qr-code-outline" size={20} color="#059669" />
          </View>
          <Text style={styles.quickGridLabel}>Guest Pass</Text>
          <Text style={styles.quickGridSub}>PIN / QR</Text>
        </TouchableOpacity>
      </View>

      {/* 4. LIVE 3-STAGE MAINTENANCE TRACKER */}
      <View style={styles.sectionHeaderRow}>
        <View>
          <Text style={styles.sectionMainTitle}>Maintenance & Work Orders</Text>
          <Text style={styles.sectionSubtitle}>
            Track repair progress from dispatch to completion
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addTicketHeaderBtn}
          activeOpacity={0.8}
          onPress={() => setShowTicketModal(true)}
        >
          <Ionicons name="add" size={15} color="#2563EB" />
          <Text style={styles.addTicketHeaderText}>+ New Issue</Text>
        </TouchableOpacity>
      </View>

      {tickets.map((t) => {
        const isResolved = t.stage === 'resolved';
        const isInProgress = t.stage === 'in_progress';

        return (
          <View key={t.id} style={styles.ticketCard}>
            <View style={styles.ticketCardTop}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.ticketNumText}>#{t.id}</Text>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryBadgeText}>{t.category}</Text>
                  </View>
                </View>
                <Text style={styles.ticketTitleText}>{t.title}</Text>
              </View>

              <View
                style={[
                  styles.ticketStageBadge,
                  isResolved
                    ? { backgroundColor: '#ECFDF5', borderColor: '#10B981' }
                    : isInProgress
                    ? { backgroundColor: '#EFF6FF', borderColor: '#3B82F6' }
                    : { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' },
                ]}
              >
                <Text
                  style={[
                    styles.ticketStageBadgeText,
                    isResolved
                      ? { color: '#059669' }
                      : isInProgress
                      ? { color: '#2563EB' }
                      : { color: '#D97706' },
                  ]}
                >
                  {isResolved
                    ? 'Resolved ✓'
                    : isInProgress
                    ? 'In Progress'
                    : 'Dispatched'}
                </Text>
              </View>
            </View>

            {/* 3-Stage Progress Bar */}
            <View style={styles.stageTrackerWrap}>
              {/* Stage 1: Submitted */}
              <View style={styles.stageItemCol}>
                <View style={[styles.stageIconBox, styles.stageIconCompleted]}>
                  <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                </View>
                <Text style={styles.stageItemLabel}>Submitted</Text>
              </View>

              <View
                style={[
                  styles.stageConnectorLine,
                  (isInProgress || isResolved) && styles.stageConnectorLineActive,
                ]}
              />

              {/* Stage 2: In Progress */}
              <View style={styles.stageItemCol}>
                <View
                  style={[
                    styles.stageIconBox,
                    isResolved
                      ? styles.stageIconCompleted
                      : isInProgress
                      ? styles.stageIconActive
                      : styles.stageIconPending,
                  ]}
                >
                  <Ionicons
                    name={
                      isResolved
                        ? 'checkmark'
                        : isInProgress
                        ? 'construct'
                        : 'ellipsis-horizontal'
                    }
                    size={13}
                    color={isResolved || isInProgress ? '#FFFFFF' : '#94A3B8'}
                  />
                </View>
                <Text
                  style={[
                    styles.stageItemLabel,
                    isInProgress && styles.stageItemLabelActive,
                  ]}
                >
                  In Progress
                </Text>
              </View>

              <View
                style={[
                  styles.stageConnectorLine,
                  isResolved && styles.stageConnectorLineActive,
                ]}
              />

              {/* Stage 3: Resolved */}
              <View style={styles.stageItemCol}>
                <View
                  style={[
                    styles.stageIconBox,
                    isResolved
                      ? styles.stageIconCompleted
                      : styles.stageIconPending,
                  ]}
                >
                  <Ionicons
                    name={isResolved ? 'checkmark' : 'checkmark-done'}
                    size={13}
                    color={isResolved ? '#FFFFFF' : '#94A3B8'}
                  />
                </View>
                <Text
                  style={[
                    styles.stageItemLabel,
                    isResolved && styles.stageItemLabelActive,
                  ]}
                >
                  Resolved
                </Text>
              </View>
            </View>

            {/* Technician Info Bar */}
            <View style={styles.ticketFooterRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                <Ionicons name="person-circle-outline" size={17} color="#64748B" />
                <Text style={styles.ticketTechText} numberOfLines={1}>
                  {t.techName}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ionicons name="time-outline" size={13} color="#2563EB" />
                <Text style={styles.ticketEtaText}>{t.eta}</Text>
              </View>
            </View>
          </View>
        );
      })}

      {/* 5. DIGITAL KEYCARD & GATE PASS */}
      <View style={styles.keycardCard}>
        <View style={styles.keycardHeader}>
          <View>
            <Text style={styles.keycardPre}>DIGITAL RESIDENT ACCESS</Text>
            <Text style={styles.keycardTitle}>Main Entry & Amenities Gate</Text>
          </View>
          <View style={styles.activeKeyPill}>
            <View style={styles.greenKeyDot} />
            <Text style={styles.activeKeyPillText}>Key Active</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.unlockGateActionBtn,
            gateUnlocked && styles.unlockGateActionBtnOpen,
          ]}
          activeOpacity={0.85}
          onPress={handleTriggerGate}
        >
          {gateUnlocking ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Ionicons
              name={gateUnlocked ? 'lock-open' : 'key'}
              size={18}
              color="#FFFFFF"
            />
          )}
          <Text style={styles.unlockGateActionText}>
            {gateUnlocking
              ? 'Transmitting Secure Signal...'
              : gateUnlocked
              ? 'Gate Unlocked (Closing in 5s) ✓'
              : 'Tap to Unlock Front Gate'}
          </Text>
        </TouchableOpacity>

        <View style={styles.guestCodeStrip}>
          <View>
            <Text style={styles.guestCodeLabel}>TODAY'S GUEST PIN CODE</Text>
            <Text style={styles.guestCodeVal}>8842</Text>
          </View>
          <Text style={styles.guestCodeHint}>
            Valid for visitors at pedestrian gate keypad until midnight.
          </Text>
        </View>
      </View>

      {/* 6. BUILDING NOTICES & BULLETIN */}
      <View style={styles.sectionHeaderRow}>
        <View>
          <Text style={styles.sectionMainTitle}>Building Notices</Text>
          <Text style={styles.sectionSubtitle}>
            Important updates from property management
          </Text>
        </View>
      </View>

      <View style={styles.noticeBox}>
        <View style={styles.noticeIconBox}>
          <Ionicons name="megaphone" size={17} color="#D97706" />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.noticeTitleRow}>
            <Text style={styles.noticeItemTitle}>Elevator Modernization</Text>
            <Text style={styles.noticeDate}>Oct 29</Text>
          </View>
          <Text style={styles.noticeItemBody}>
            Freight elevator preventative maintenance scheduled for this
            Thursday, 10:00 AM – 2:00 PM. Passenger elevator remains fully
            operational.
          </Text>
        </View>
      </View>

      <View style={styles.noticeBox}>
        <View
          style={[
            styles.noticeIconBox,
            { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
          ]}
        >
          <Ionicons name="water-outline" size={17} color="#2563EB" />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.noticeTitleRow}>
            <Text style={styles.noticeItemTitle}>Winter Water Line Check</Text>
            <Text style={styles.noticeDate}>Oct 25</Text>
          </View>
          <Text style={styles.noticeItemBody}>
            Seasonal plumbing inspection for common areas will occur Friday. No
            water interruption expected for residential units.
          </Text>
        </View>
      </View>

      {/* ============================================================== */}
      {/* MODAL 1: PAY RENT MODAL */}
      {/* ============================================================== */}
      <Modal
        visible={showPayModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPayModal(false)}
      >
        <View style={styles.tenantModalOverlay}>
          <View style={styles.tenantModalSheet}>
            <View style={styles.tenantModalTopBar}>
              <View>
                <Text style={styles.tenantModalHeading}>Pay Rent Online</Text>
                <Text style={styles.tenantModalSub}>
                  Sunset Gardens • Unit 304 (November Rent)
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowPayModal(false)}
                style={styles.tenantModalClose}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalPayAmountBox}>
              <Text style={styles.modalPayAmountLabel}>Total Due</Text>
              <Text style={styles.modalPayAmountValue}>$1,500.00</Text>
              <Text style={styles.modalPayAmountHint}>No processing fees on ACH / Debit</Text>
            </View>

            <Text style={styles.modalInputLabel}>SELECT PAYMENT METHOD</Text>
            <TouchableOpacity
              style={[
                styles.payMethodOption,
                payMethod === 'card' && styles.payMethodOptionActive,
              ]}
              onPress={() => setPayMethod('card')}
            >
              <Ionicons name="card-outline" size={20} color="#2563EB" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.payMethodTitle}>Visa ending in 4242</Text>
                <Text style={styles.payMethodSub}>Expires 08/28 • Default Payment</Text>
              </View>
              {payMethod === 'card' && (
                <Ionicons name="checkmark-circle" size={20} color="#2563EB" />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.payMethodOption,
                payMethod === 'ach' && styles.payMethodOptionActive,
              ]}
              onPress={() => setPayMethod('ach')}
            >
              <Ionicons name="business-outline" size={20} color="#059669" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.payMethodTitle}>Chase Checking (...9182)</Text>
                <Text style={styles.payMethodSub}>Bank ACH • 0% Transaction Fee</Text>
              </View>
              {payMethod === 'ach' && (
                <Ionicons name="checkmark-circle" size={20} color="#2563EB" />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.payMethodOption,
                payMethod === 'apple' && styles.payMethodOptionActive,
              ]}
              onPress={() => setPayMethod('apple')}
            >
              <Ionicons name="logo-apple" size={20} color="#172033" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.payMethodTitle}>Apple Pay / Google Pay</Text>
                <Text style={styles.payMethodSub}>Instant 1-Tap Biometric Pay</Text>
              </View>
              {payMethod === 'apple' && (
                <Ionicons name="checkmark-circle" size={20} color="#2563EB" />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalConfirmPayBtn, payProcessing && { opacity: 0.7 }]}
              onPress={handlePayRent}
              disabled={payProcessing}
            >
              {payProcessing ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Ionicons name="lock-closed" size={17} color="#FFFFFF" />
              )}
              <Text style={styles.modalConfirmPayBtnText}>
                {payProcessing
                  ? 'Authorizing Payment...'
                  : 'Confirm & Pay $1,500.00'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ============================================================== */}
      {/* MODAL 2: REPORT MAINTENANCE REPAIR MODAL */}
      {/* ============================================================== */}
      <Modal
        visible={showTicketModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTicketModal(false)}
      >
        <View style={styles.tenantModalOverlay}>
          <View style={styles.tenantModalSheet}>
            <View style={styles.tenantModalTopBar}>
              <View>
                <Text style={styles.tenantModalHeading}>Report Maintenance Issue</Text>
                <Text style={styles.tenantModalSub}>
                  Unit 304 • Dispatches directly to on-duty staff
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowTicketModal(false)}
                style={styles.tenantModalClose}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalInputLabel}>ISSUE CATEGORY</Text>
            <View style={styles.categoryPillsRow}>
              {(['Plumbing', 'Electrical', 'HVAC', 'Appliance', 'Other'] as const).map(
                (cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.catSelectPill,
                      ticketCategory === cat && styles.catSelectPillActive,
                    ]}
                    onPress={() => setTicketCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.catSelectPillText,
                        ticketCategory === cat && styles.catSelectPillTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>

            <Text style={styles.modalInputLabel}>PROBLEM SUMMARY</Text>
            <TextInput
              style={styles.tenantTextInput}
              placeholder="e.g. Bathroom sink water faucet leaking slowly"
              placeholderTextColor="#94A3B8"
              value={ticketTitle}
              onChangeText={setTicketTitle}
            />

            <Text style={styles.modalInputLabel}>URGENCY LEVEL</Text>
            <View style={styles.categoryPillsRow}>
              {(['Standard', 'Urgent', 'Emergency'] as const).map((urg) => (
                <TouchableOpacity
                  key={urg}
                  style={[
                    styles.catSelectPill,
                    ticketUrgency === urg && styles.catSelectPillActive,
                    ticketUrgency === urg &&
                      urg === 'Emergency' && {
                        backgroundColor: '#FEE2E2',
                        borderColor: '#EF4444',
                      },
                  ]}
                  onPress={() => setTicketUrgency(urg)}
                >
                  <Text
                    style={[
                      styles.catSelectPillText,
                      ticketUrgency === urg && styles.catSelectPillTextActive,
                      ticketUrgency === urg &&
                        urg === 'Emergency' && { color: '#DC2626' },
                    ]}
                  >
                    {urg}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.modalInputLabel}>DETAILED DESCRIPTION (OPTIONAL)</Text>
            <TextInput
              style={[styles.tenantTextInput, { height: 75, textAlignVertical: 'top' }]}
              placeholder="Provide any additional access notes or times you will be home..."
              placeholderTextColor="#94A3B8"
              multiline
              value={ticketDesc}
              onChangeText={setTicketDesc}
            />

            <TouchableOpacity
              style={styles.modalConfirmPayBtn}
              onPress={handleCreateTicket}
            >
              <Ionicons name="paper-plane" size={17} color="#FFFFFF" />
              <Text style={styles.modalConfirmPayBtnText}>Submit Service Request</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ============================================================== */}
      {/* MODAL 3: VISITOR PASS GENERATOR */}
      {/* ============================================================== */}
      <Modal
        visible={showVisitorModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowVisitorModal(false)}
      >
        <View style={styles.tenantModalOverlay}>
          <View style={styles.tenantModalSheet}>
            <View style={styles.tenantModalTopBar}>
              <View>
                <Text style={styles.tenantModalHeading}>Generate Guest Pass</Text>
                <Text style={styles.tenantModalSub}>
                  Create temporary entry code for visitors & deliveries
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowVisitorModal(false)}
                style={styles.tenantModalClose}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {visitorPassCreated ? (
              <View style={styles.passResultBox}>
                <Ionicons name="checkmark-circle" size={44} color="#059669" />
                <Text style={styles.passResultTitle}>Guest Pass Generated!</Text>
                <Text style={styles.passResultSub}>
                  Share this 4-digit code with {visitorName || 'your guest'}
                </Text>
                <View style={styles.bigCodeBadge}>
                  <Text style={styles.bigCodeText}>{visitorPassCreated}</Text>
                </View>
                <Text style={styles.passExpiryNote}>
                  Valid for 24 hours at all property gates & parking barriers.
                </Text>
                <TouchableOpacity
                  style={styles.modalConfirmPayBtn}
                  onPress={() => setShowVisitorModal(false)}
                >
                  <Text style={styles.modalConfirmPayBtnText}>Done</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <Text style={styles.modalInputLabel}>GUEST FULL NAME</Text>
                <TextInput
                  style={styles.tenantTextInput}
                  placeholder="e.g. Emily Watson"
                  placeholderTextColor="#94A3B8"
                  value={visitorName}
                  onChangeText={setVisitorName}
                />

                <Text style={styles.modalInputLabel}>VEHICLE PLATE (OPTIONAL)</Text>
                <TextInput
                  style={styles.tenantTextInput}
                  placeholder="e.g. 7XYZ-892 (For parking gate)"
                  placeholderTextColor="#94A3B8"
                  value={visitorPlate}
                  onChangeText={setVisitorPlate}
                />

                <TouchableOpacity
                  style={styles.modalConfirmPayBtn}
                  onPress={handleGenerateVisitorPass}
                >
                  <Ionicons name="key" size={17} color="#FFFFFF" />
                  <Text style={styles.modalConfirmPayBtnText}>
                    Generate Digital Access Pass
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tenantScroll: {
    flex: 1,
    backgroundColor: '#F8F9FC',
  },
  tenantContent: {
    padding: 16,
    paddingBottom: 40,
  },
  residentHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E8EBF2',
    shadowColor: '#172033',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    flexDirection: 'column',
    gap: 12,
  },
  residentHeroLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  residentAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EEF2FF',
    borderWidth: 1.5,
    borderColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  residentAvatarText: {
    color: '#2563EB',
    fontSize: 16,
    fontWeight: '800',
  },
  residentNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  residentName: {
    color: '#172033',
    fontSize: 16,
    fontWeight: '800',
  },
  activeLeaseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  activeLeaseText: {
    color: '#059669',
    fontSize: 10,
    fontWeight: '700',
  },
  residentUnitText: {
    color: '#64748B',
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 2,
  },
  residentLeaseDates: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  contactManagerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    paddingVertical: 9,
    gap: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  contactManagerText: {
    color: '#2563EB',
    fontSize: 12.5,
    fontWeight: '700',
  },
  rentHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#E8EBF2',
    shadowColor: '#172033',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  rentHeroCardPaid: {
    borderColor: '#A7F3D0',
    backgroundColor: '#F0FDF4',
  },
  rentHeroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  rentHeroLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  rentHeroAmount: {
    color: '#172033',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 2,
    letterSpacing: -0.5,
  },
  rentStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  rentStatusBadgeText: {
    color: '#DC2626',
    fontSize: 11,
    fontWeight: '800',
  },
  rentMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  rentMetaItem: {
    flex: 1,
    alignItems: 'center',
  },
  rentMetaDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
  },
  rentMetaLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '600',
  },
  rentMetaVal: {
    color: '#172033',
    fontSize: 11.5,
    fontWeight: '700',
    marginTop: 2,
  },
  payNowMainBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 13,
    gap: 8,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  payNowMainBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  paidReceiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    paddingVertical: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#6EE7B7',
  },
  paidReceiptBtnText: {
    color: '#059669',
    fontSize: 13.5,
    fontWeight: '800',
  },
  autopayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  autopayTitle: {
    color: '#172033',
    fontSize: 12.5,
    fontWeight: '700',
  },
  autopaySub: {
    color: '#94A3B8',
    fontSize: 10.5,
    marginTop: 2,
  },
  quickGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  quickGridItem: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8EBF2',
    shadowColor: '#172033',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  quickIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickGridLabel: {
    color: '#172033',
    fontSize: 11.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  quickGridSub: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 10,
  },
  sectionMainTitle: {
    color: '#172033',
    fontSize: 15.5,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  addTicketHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
    gap: 4,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  addTicketHeaderText: {
    color: '#2563EB',
    fontSize: 11.5,
    fontWeight: '700',
  },
  ticketCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8EBF2',
    shadowColor: '#172033',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  ticketCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  ticketNumText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
  },
  categoryBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  categoryBadgeText: {
    color: '#475569',
    fontSize: 9.5,
    fontWeight: '700',
  },
  ticketTitleText: {
    color: '#172033',
    fontSize: 13.5,
    fontWeight: '800',
    marginTop: 3,
  },
  ticketStageBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  ticketStageBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  stageTrackerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginBottom: 10,
  },
  stageItemCol: {
    alignItems: 'center',
  },
  stageIconBox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  stageIconCompleted: {
    backgroundColor: '#059669',
  },
  stageIconActive: {
    backgroundColor: '#2563EB',
  },
  stageIconPending: {
    backgroundColor: '#E2E8F0',
  },
  stageItemLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
  },
  stageItemLabelActive: {
    color: '#172033',
    fontWeight: '800',
  },
  stageConnectorLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 8,
    marginBottom: 14,
  },
  stageConnectorLineActive: {
    backgroundColor: '#059669',
  },
  ticketFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  ticketTechText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  ticketEtaText: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '700',
  },
  keycardCard: {
    backgroundColor: '#1E293B',
    borderRadius: 18,
    padding: 16,
    marginTop: 8,
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  keycardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  keycardPre: {
    color: '#94A3B8',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  keycardTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  activeKeyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  greenKeyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  activeKeyPillText: {
    color: '#34D399',
    fontSize: 10,
    fontWeight: '700',
  },
  unlockGateActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 12,
    gap: 8,
    marginBottom: 12,
  },
  unlockGateActionBtnOpen: {
    backgroundColor: '#059669',
  },
  unlockGateActionText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  guestCodeStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 10,
    padding: 10,
    gap: 10,
  },
  guestCodeLabel: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '800',
  },
  guestCodeVal: {
    color: '#38BDF8',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2,
  },
  guestCodeHint: {
    color: '#94A3B8',
    fontSize: 10,
    flex: 1,
    textAlign: 'right',
  },
  noticeBox: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E8EBF2',
    gap: 12,
  },
  noticeIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  noticeItemTitle: {
    color: '#172033',
    fontSize: 13,
    fontWeight: '800',
  },
  noticeDate: {
    color: '#94A3B8',
    fontSize: 10.5,
    fontWeight: '600',
  },
  noticeItemBody: {
    color: '#64748B',
    fontSize: 11.5,
    lineHeight: 16,
  },

  // Modals
  tenantModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  tenantModalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    borderWidth: 1,
    borderColor: '#E8EBF2',
  },
  tenantModalTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tenantModalHeading: {
    color: '#172033',
    fontSize: 18,
    fontWeight: '800',
  },
  tenantModalSub: {
    color: '#64748B',
    fontSize: 11.5,
    marginTop: 2,
  },
  tenantModalClose: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
  },
  modalPayAmountBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  modalPayAmountLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700',
  },
  modalPayAmountValue: {
    color: '#2563EB',
    fontSize: 32,
    fontWeight: '900',
    marginVertical: 4,
  },
  modalPayAmountHint: {
    color: '#059669',
    fontSize: 11,
    fontWeight: '600',
  },
  modalInputLabel: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 6,
    marginTop: 10,
  },
  payMethodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E8EBF2',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  payMethodOptionActive: {
    borderColor: '#2563EB',
    backgroundColor: '#F8FAFF',
  },
  payMethodTitle: {
    color: '#172033',
    fontSize: 13,
    fontWeight: '700',
  },
  payMethodSub: {
    color: '#64748B',
    fontSize: 10.5,
    marginTop: 1,
  },
  modalConfirmPayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 14,
    gap: 8,
    marginTop: 16,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  modalConfirmPayBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  categoryPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  catSelectPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  catSelectPillActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2563EB',
  },
  catSelectPillText: {
    color: '#64748B',
    fontSize: 11.5,
    fontWeight: '700',
  },
  catSelectPillTextActive: {
    color: '#2563EB',
  },
  tenantTextInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#172033',
    fontSize: 13,
  },
  passResultBox: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  passResultTitle: {
    color: '#172033',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 8,
  },
  passResultSub: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 3,
  },
  bigCodeBadge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    borderRadius: 14,
    paddingHorizontal: 28,
    paddingVertical: 12,
    marginVertical: 16,
  },
  bigCodeText: {
    color: '#2563EB',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 4,
  },
  passExpiryNote: {
    color: '#94A3B8',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 10,
  },
});

