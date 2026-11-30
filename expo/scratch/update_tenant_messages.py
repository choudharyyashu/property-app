import sys

file_path = 'src/components/wll/TenantPortal.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update State around line 728
state_target = """  // In-App Communications & Messages State
  const [selectedDepartment, setSelectedDepartment] = useState<MessageDepartment>('Property Manager Office');
  const [departmentThreads, setDepartmentThreads] = useState<Record<MessageDepartment, DepartmentChatItem[]>>({
    'Property Manager Office': [
      { id: 'pmo-1', sender: 'office', senderName: 'Alex Rivera (Property Manager)', text: 'Hi Divyansh, welcome to Unit 202! Let us know if you need any assistance getting settled in.', time: 'Oct 20 10:00 AM' },
      { id: 'pmo-2', sender: 'tenant', senderName: 'Divyansh Pal (Tenant)', text: 'Thanks Alex! Everything is great so far. Quick question: where can I pick up my parking permit sticker?', time: 'Oct 20 11:15 AM' },
      { id: 'pmo-3', sender: 'office', senderName: 'Alex Rivera (Property Manager)', text: 'Parking permit #P-12 is ready at the front leasing desk. You can grab it anytime between 9 AM and 6 PM.', time: 'Oct 20 11:30 AM' },
    ],
    'Leasing Office': [
      { id: 'lso-1', sender: 'office', senderName: 'Elena Rostova (Leasing Lead)', text: 'Hi Divyansh, we noticed your current lease term is active. Lock-in rates for next year are ready under your Lease menu.', time: 'Oct 22 02:15 PM' },
      { id: 'lso-2', sender: 'tenant', senderName: 'Divyansh Pal (Tenant)', text: 'Hi Elena! We would love to review the 12-month lock-in rate. Is the tandem parking slot renewable as well?', time: 'Oct 22 03:00 PM' },
      { id: 'lso-3', sender: 'office', senderName: 'Elena Rostova (Leasing Lead)', text: 'Yes! Both Unit 202 and tandem parking spot #P-12 will remain at current rates with zero annual increase.', time: 'Oct 22 03:45 PM' },
    ],
    'Maintenance Team': [
      { id: 'mnt-1', sender: 'office', senderName: 'Marcus Vance (Senior Maintenance Specialist)', text: 'Hello Divyansh, regarding ticket #REQ-4402 (kitchen sink leak): spare P-trap has arrived and I will be at your apartment around 2:15 PM today.', time: 'Today 10:15 AM' },
      { id: 'mnt-2', sender: 'tenant', senderName: 'Divyansh Pal (Tenant)', text: 'Sounds great Marcus! I have placed a bucket underneath. Please knock firmly as I work from home.', time: 'Today 10:30 AM' },
    ],
    'Accounting Office': [
      { id: 'acc-1', sender: 'office', senderName: 'Sarah Jenkins (Accounts Manager)', text: 'October rent payment of $1,850.00 via ACH has cleared successfully. Account balance is $0.00 (Paid in Full). Receipt #RCP-847291-ZTR is archived in Documents.', time: 'Oct 01 09:00 AM' },
      { id: 'acc-2', sender: 'tenant', senderName: 'Divyansh Pal (Tenant)', text: 'Thank you Sarah, received the official receipt PDF!', time: 'Oct 01 09:20 AM' },
    ],
  });"""

state_replacement = """  // In-App Communications & Messages State
  const [selectedDepartment, setSelectedDepartment] = useState<MessageDepartment>('Property Manager Office');
  const [mobileChatViewActive, setMobileChatViewActive] = useState(false);
  const [departmentThreads, setDepartmentThreads] = useState<Record<MessageDepartment, DepartmentChatItem[]>>({
    'Property Manager Office': [
      { id: 'pmo-1', sender: 'office', senderName: 'Property Manager', text: 'Hello! How can we help you today?', time: '11:15 AM' },
      { id: 'pmo-2', sender: 'tenant', senderName: 'You', text: 'I would like to inquire about extending my parking slot.', time: '11:18 AM' },
      { id: 'pmo-3', sender: 'office', senderName: 'Property Manager', text: 'Sure, we will check and get back to you shortly.', time: '11:20 AM' },
    ],
    'Leasing Office': [
      { id: 'lso-1', sender: 'office', senderName: 'Leasing Lead', text: 'Hi Tenant, your 12-month lock-in rate is ready under the Lease menu.', time: 'Oct 28 02:15 PM' },
      { id: 'lso-2', sender: 'tenant', senderName: 'You', text: 'Thank you! Does this include renewal of my tandem parking spot?', time: 'Oct 28 02:40 PM' },
      { id: 'lso-3', sender: 'office', senderName: 'Leasing Lead', text: 'Yes, all terms and addendums remain locked at existing rate with 0% increase.', time: 'Oct 28 03:00 PM' },
    ],
    'Maintenance Team': [
      { id: 'mnt-1', sender: 'office', senderName: 'Maintenance Specialist', text: 'Hi! Regarding request #REQ-4402, our technician will arrive today between 2:00 PM - 4:00 PM.', time: 'Today 10:15 AM' },
      { id: 'mnt-2', sender: 'tenant', senderName: 'You', text: 'Thank you Marcus, I will be home to give access to the technician.', time: 'Today 10:30 AM' },
    ],
    'Accounting Office': [
      { id: 'acc-1', sender: 'office', senderName: 'Accounting Manager', text: 'November rent invoice for $1,850.00 is posted. Account balance is currently $0.00.', time: 'Nov 01 09:00 AM' },
      { id: 'acc-2', sender: 'tenant', senderName: 'You', text: 'Payment submitted via Auto-Debit ACH. Thanks Sarah!', time: 'Nov 01 09:20 AM' },
    ],
  });"""

if state_target in content:
    content = content.replace(state_target, state_replacement)
    print("State updated successfully!")
else:
    print("WARNING: state_target not found!")

# 2. Update handlers: handleSendDepartmentMessage & handleComposeSubmit
handlers_target = """  const handleSendDepartmentMessage = () => {
    if (!tenantReplyText.trim()) return;

    const newMsg: DepartmentChatItem = {
      id: `msg-${Date.now()}`,
      sender: 'tenant',
      senderName: `${tenantName} (Tenant)`,
      text: tenantReplyText.trim(),
      time: 'Just now',
    };
    setDepartmentThreads((prev) => ({
      ...prev,
      [selectedDepartment]: [...(prev[selectedDepartment] || []), newMsg],
    }));
    setTenantReplyText('');
  };

  const handleComposeSubmit = () => {
    if (!composeSubject.trim()) {
      Alert.alert('Subject Required', 'Please enter an inquiry subject title.');
      return;
    }
    if (!composeContent.trim()) {
      Alert.alert('Message Required', 'Please enter your message inquiry.');
      return;
    }

    setIsSendingMessage(true);
    setTimeout(() => {
      const newMsg: DepartmentChatItem = {
        id: `msg-${Date.now()}`,
        sender: 'tenant',
        senderName: `${tenantName} (Tenant)`,
        subject: composeSubject.trim(),
        text: composeContent.trim(),
        time: 'Just now',
      };
      setDepartmentThreads((prev) => ({
        ...prev,
        [composeRecipient]: [...(prev[composeRecipient] || []), newMsg],
      }));
      setSelectedDepartment(composeRecipient);
      setIsSendingMessage(false);
      setShowComposeModal(false);
      setComposeSubject('');
      setComposeContent('');
      Alert.alert(
        'Message Sent! ✉️',
        `Your inquiry has been dispatched to ${composeRecipient}. A notification has been triggered for the on-duty management desk.`
      );
    }, 700);
  };"""

handlers_replacement = """  const handleSendDepartmentMessage = () => {
    if (!tenantReplyText.trim()) return;

    const now = new Date();
    const hours = now.getHours();
    const mins = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const timeStr = `${formattedHours}:${mins} ${ampm}`;

    const newMsg: DepartmentChatItem = {
      id: `reply-${Date.now()}`,
      sender: 'tenant',
      senderName: 'You',
      text: tenantReplyText.trim(),
      time: timeStr,
    };

    setDepartmentThreads((prev) => ({
      ...prev,
      [selectedDepartment]: [...(prev[selectedDepartment] || []), newMsg],
    }));
    setTenantReplyText('');
  };

  const handleComposeSubmit = () => {
    if (!composeSubject.trim()) {
      Alert.alert('Subject Required', 'Please enter an inquiry subject title.');
      return;
    }
    if (!composeContent.trim()) {
      Alert.alert('Message Required', 'Please enter your message inquiry.');
      return;
    }

    setIsSendingMessage(true);
    setTimeout(() => {
      const now = new Date();
      const hours = now.getHours();
      const mins = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const formattedHours = hours % 12 || 12;
      const timeStr = `${formattedHours}:${mins} ${ampm}`;

      const newMsg: DepartmentChatItem = {
        id: `msg-${Date.now()}`,
        sender: 'tenant',
        senderName: 'You',
        subject: composeSubject.trim(),
        text: composeContent.trim(),
        time: timeStr,
      };

      setDepartmentThreads((prev) => ({
        ...prev,
        [composeRecipient]: [...(prev[composeRecipient] || []), newMsg],
      }));
      setSelectedDepartment(composeRecipient);
      setMobileChatViewActive(true);
      setIsSendingMessage(false);
      setShowComposeModal(false);
      setComposeSubject('');
      setComposeContent('');
      setShowRecipientDropdown(false);
      Alert.alert(
        'Message Sent! ✉️',
        `Your inquiry has been dispatched to ${composeRecipient}. A notification has been triggered for the on-duty management desk.`
      );
    }, 600);
  };"""

if handlers_target in content:
    content = content.replace(handlers_target, handlers_replacement)
    print("Handlers updated successfully!")
else:
    print("WARNING: handlers_target not found!")

# 3. Update WhatsApp handler message
wa_target = "const text = encodeURIComponent('Hello Apex Property Management, this is Divyansh from Unit 202.');"
wa_replacement = "const text = encodeURIComponent('Hi Property Manager, contacting you from Tenant Portal.');"
if wa_target in content:
    content = content.replace(wa_target, wa_replacement)
    print("WhatsApp handler updated successfully!")

# 4. Update Compose Modal (lines 2963 to 3099)
compose_modal_target = """      {/* ====================================================================
          MODAL 2D: COMPOSE MESSAGE MODAL (MATCHING SCREENSHOTS 2 & 3)
          ==================================================================== */}
      <Modal
        visible={showComposeModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isSendingMessage) setShowComposeModal(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogCard, { maxHeight: '92%' }]}>
            {/* Modal Header */}
            <View style={styles.dialogHeader}>
              <View>
                <Text style={styles.dialogTitle}>Compose Message</Text>
                <Text style={styles.dialogSub}>Direct in-app dispatch to building management</Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  if (!isSendingMessage) setShowComposeModal(false);
                }}
              >
                <Ionicons name="close-circle" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
              {/* Step 1: RECIPIENT GROUP (DROPDOWN PICKER) */}
              <Text style={styles.inputFieldLabel}>RECIPIENT GROUP *</Text>
              <TouchableOpacity
                style={styles.dropdownSelectorBox}
                activeOpacity={0.8}
                onPress={() => setShowRecipientDropdown(!showRecipientDropdown)}
              >
                <Text style={styles.dropdownSelectorText}>{composeRecipient}</Text>
                <Ionicons
                  name={showRecipientDropdown ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color="#1765F5"
                />
              </TouchableOpacity>

              {/* Dropdown Options List */}
              {showRecipientDropdown && (
                <View style={styles.dropdownMenuCard}>
                  {(
                    [
                      'Property Manager Office',
                      'Leasing Office',
                      'Maintenance Team',
                      'Accounting Office',
                    ] as const
                  ).map((option) => {
                    const isSelected = composeRecipient === option;
                    return (
                      <TouchableOpacity
                        key={option}
                        style={[
                          styles.dropdownMenuItem,
                          isSelected && styles.dropdownMenuItemActive,
                        ]}
                        onPress={() => {
                          setComposeRecipient(option);
                          setShowRecipientDropdown(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownMenuItemText,
                            isSelected && styles.dropdownMenuItemTextActive,
                          ]}
                        >
                          {option}
                        </Text>
                        {isSelected && (
                          <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {/* Step 2: SUBJECT TITLE */}
              <Text style={[styles.inputFieldLabel, { marginTop: 14 }]}>SUBJECT TITLE *</Text>
              <TextInput
                style={styles.textInputBox}
                placeholder="E.g., Query regarding parking slot assignment"
                placeholderTextColor="#94A3B8"
                value={composeSubject}
                onChangeText={setComposeSubject}
              />

              {/* Step 3: MESSAGE CONTENT */}
              <Text style={[styles.inputFieldLabel, { marginTop: 14 }]}>MESSAGE CONTENT *</Text>
              <TextInput
                style={[
                  styles.textInputBox,
                  { minHeight: 95, textAlignVertical: 'top' },
                ]}
                placeholder="Describe your inquiry..."
                placeholderTextColor="#94A3B8"
                multiline
                value={composeContent}
                onChangeText={setComposeContent}
              />

              {/* Step 4: ACTION BUTTONS (Cancel and Send Message) */}
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
                <TouchableOpacity
                  style={styles.dialogCancelBtn}
                  disabled={isSendingMessage}
                  onPress={() => setShowComposeModal(false)}
                >
                  <Text style={styles.dialogCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.primaryActionBtn, { flex: 2, paddingVertical: 12 }]}
                  activeOpacity={0.8}
                  disabled={isSendingMessage}
                  onPress={handleComposeSubmit}
                >
                  {isSendingMessage ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="send" size={15} color="#FFFFFF" />
                      <Text style={styles.primaryActionBtnText}>Send Message</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>"""

compose_modal_replacement = """      {/* ====================================================================
          MODAL 2D: COMPOSE MESSAGE MODAL (PANEL 2 - MATCHING SCREENSHOT)
          ==================================================================== */}
      <Modal
        visible={showComposeModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isSendingMessage) setShowComposeModal(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogCard, { maxHeight: '92%' }]}>
            {/* Modal Header */}
            <View style={styles.dialogHeader}>
              <Text style={styles.dialogTitle}>Compose Message</Text>
              <TouchableOpacity
                onPress={() => {
                  if (!isSendingMessage) setShowComposeModal(false);
                }}
              >
                <Ionicons name="close" size={22} color="#142544" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
              {/* Step 1: RECIPIENT GROUP * */}
              <Text style={styles.formSectionLabel}>RECIPIENT GROUP *</Text>
              <TouchableOpacity
                style={styles.composeRecipientSelector}
                activeOpacity={0.8}
                onPress={() => setShowRecipientDropdown(!showRecipientDropdown)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={styles.composeRecipientIconBox}>
                    <Ionicons name="business" size={16} color="#1765F5" />
                  </View>
                  <Text style={styles.composeRecipientText}>{composeRecipient}</Text>
                </View>
                <Ionicons
                  name={showRecipientDropdown ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color="#142544"
                />
              </TouchableOpacity>

              {/* Dropdown Options List */}
              {showRecipientDropdown && (
                <View style={styles.uploadCatPickerMenu}>
                  {(
                    [
                      'Property Manager Office',
                      'Leasing Office',
                      'Maintenance Team',
                      'Accounting Office',
                    ] as const
                  ).map((option) => {
                    const isSelected = composeRecipient === option;
                    return (
                      <TouchableOpacity
                        key={option}
                        style={[
                          styles.uploadCatPickerItem,
                          isSelected && styles.uploadCatPickerItemActive,
                        ]}
                        onPress={() => {
                          setComposeRecipient(option);
                          setShowRecipientDropdown(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.uploadCatPickerText,
                            isSelected && styles.uploadCatPickerTextActive,
                          ]}
                        >
                          {option}
                        </Text>
                        {isSelected && (
                          <Ionicons name="checkmark" size={16} color="#1765F5" />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {/* Step 2: SUBJECT TITLE * */}
              <Text style={styles.formSectionLabel}>SUBJECT TITLE *</Text>
              <TextInput
                style={styles.mobileFormInput}
                placeholder="E.g., Query regarding parking spot renewal"
                placeholderTextColor="#94A3B8"
                value={composeSubject}
                onChangeText={setComposeSubject}
              />

              {/* Step 3: MESSAGE CONTENT * */}
              <Text style={styles.formSectionLabel}>MESSAGE CONTENT *</Text>
              <TextInput
                style={[
                  styles.mobileFormInput,
                  { minHeight: 115, textAlignVertical: 'top' },
                ]}
                placeholder="Type your detailed message or inquiry here..."
                placeholderTextColor="#94A3B8"
                multiline
                value={composeContent}
                onChangeText={setComposeContent}
              />

              {/* Step 4: ACTION BUTTONS (Cancel and Send) */}
              <View style={styles.uploadModalActionsRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtnMobile}
                  disabled={isSendingMessage}
                  onPress={() => setShowComposeModal(false)}
                >
                  <Text style={styles.modalCancelBtnMobileText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.modalUploadBtnMobile,
                    (!composeSubject.trim() || !composeContent.trim()) && { opacity: 0.65 },
                  ]}
                  activeOpacity={0.85}
                  disabled={isSendingMessage || !composeSubject.trim() || !composeContent.trim()}
                  onPress={handleComposeSubmit}
                >
                  {isSendingMessage ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons name="send" size={14} color="#FFFFFF" />
                      <Text style={styles.modalUploadBtnMobileText}>Send</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>"""

if compose_modal_target in content:
    content = content.replace(compose_modal_target, compose_modal_replacement)
    print("Compose modal updated successfully!")
else:
    print("WARNING: compose_modal_target not found!")

# 5. Update renderMessagesPage()
render_messages_target = """  function renderMessagesPage() {
    const currentMessages = departmentThreads[selectedDepartment] || [];

    const departmentInfo: Record<
      MessageDepartment,
      { icon: keyof typeof Ionicons.glyphMap; lead: string; role: string; desc: string }
    > = {
      'Property Manager Office': {
        icon: 'business',
        lead: 'Alex Rivera',
        role: 'Senior Property Manager • Online',
        desc: 'Society rules, permissions, complaints & general inquiries',
      },
      'Leasing Office': {
        icon: 'document-text',
        lead: 'Elena Rostova',
        role: 'Leasing Lead • Available',
        desc: 'Lease renewals, move-out notice & parking slot booking',
      },
      'Maintenance Team': {
        icon: 'construct',
        lead: 'Marcus Vance',
        role: 'Senior Maintenance Specialist • On Duty',
        desc: 'Technician dispatches, repair updates & parts coordination',
      },
      'Accounting Office': {
        icon: 'cash',
        lead: 'Sarah Jenkins',
        role: 'Accounts & Billing Lead • Online',
        desc: 'Rent bills, ledger balance, payment receipts & deposits',
      },
    };

    const currentDeptInfo = departmentInfo[selectedDepartment];

    return (
      <View style={{ gap: 14 }}>
        {/* Top Header & Compose Button */}
        <View style={styles.paymentsHeaderRow}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.pageHeading}>Messages & Inbox</Text>
            <Text style={styles.pageSubHeading}>
              Verify manager discussions, direct maintenance alerts, or leasing office notifications.
            </Text>
          </View>
          <TouchableOpacity
            style={styles.submitPaymentHeaderBtn}
            activeOpacity={0.8}
            onPress={() => {
              setComposeRecipient(selectedDepartment);
              setShowComposeModal(true);
            }}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" />
            <Text style={styles.submitPaymentHeaderBtnText}>+ Compose Message</Text>
          </TouchableOpacity>
        </View>

        {/* Dual Section Layout: Left Contacts / Right Chat */}
        <View
          style={[
            styles.messagesLayoutRow,
            { flexDirection: isTabletOrDesktop ? 'row' : 'column' },
          ]}
        >
          {/* ================================================================
              LEFT SECTION: DEPARTMENT CONTACTS & DIRECT CHANNELS
              ================================================================ */}
          <View
            style={[
              styles.contactsSidebarCard,
              { width: isTabletOrDesktop ? 290 : '100%' },
            ]}
          >
            {/* Title: CONTACTS */}
            <Text style={styles.contactsSectionHeader}>CONTACTS</Text>

            {/* 4 Ready Department Channels */}
            <View style={{ gap: 6 }}>
              {(
                [
                  'Property Manager Office',
                  'Leasing Office',
                  'Maintenance Team',
                  'Accounting Office',
                ] as const
              ).map((dept) => {
                const isSelected = selectedDepartment === dept;
                const info = departmentInfo[dept];
                return (
                  <TouchableOpacity
                    key={dept}
                    style={[
                      styles.deptChannelBtn,
                      isSelected && styles.deptChannelBtnActive,
                    ]}
                    activeOpacity={0.8}
                    onPress={() => setSelectedDepartment(dept)}
                  >
                    <View style={styles.deptIconBox}>
                      <Ionicons
                        name="chatbubble-ellipses-outline"
                        size={17}
                        color={isSelected ? '#1765F5' : '#64748B'}
                      />
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text
                        style={[
                          styles.deptChannelTitle,
                          isSelected && styles.deptChannelTitleActive,
                        ]}
                        numberOfLines={1}
                      >
                        {dept}
                      </Text>
                      <Text style={styles.deptChannelSub} numberOfLines={1}>
                        {info.desc}
                      </Text>
                    </View>
                    {isSelected && (
                      <Ionicons name="chevron-forward" size={15} color="#1765F5" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* DIRECT CHANNELS (Emergency Shortcuts) */}
            <Text style={[styles.contactsSectionHeader, { marginTop: 16 }]}>
              DIRECT CHANNELS
            </Text>
            <View style={{ gap: 6 }}>
              {/* 1. SMS Manager */}
              <TouchableOpacity
                style={styles.directChannelRow}
                activeOpacity={0.7}
                onPress={() => handleOpenDirectSMS('5550199')}
              >
                <View style={[styles.directIconPill, { backgroundColor: '#EFF6FF' }]}>
                  <Ionicons name="chatbox-ellipses-outline" size={15} color="#1765F5" />
                </View>
                <Text style={styles.directChannelLabel}>SMS Manager</Text>
                <Text style={styles.directChannelValue}>555-0199</Text>
              </TouchableOpacity>

              {/* 2. Email Manager */}
              <TouchableOpacity
                style={styles.directChannelRow}
                activeOpacity={0.7}
                onPress={() => handleOpenDirectEmail('manager@apexpm.com')}
              >
                <View style={[styles.directIconPill, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="mail-outline" size={15} color="#D97706" />
                </View>
                <Text style={styles.directChannelLabel}>Email Manager</Text>
                <Text style={styles.directChannelValue}>manager@apexpm.com</Text>
              </TouchableOpacity>

              {/* 3. WhatsApp */}
              <TouchableOpacity
                style={[styles.directChannelRow, { backgroundColor: '#F0FDF4' }]}
                activeOpacity={0.7}
                onPress={() => handleOpenDirectWhatsApp('15555550199')}
              >
                <View style={[styles.directIconPill, { backgroundColor: '#DCFCE7' }]}>
                  <Ionicons name="logo-whatsapp" size={15} color="#16A34A" />
                </View>
                <Text style={[styles.directChannelLabel, { color: '#166534' }]}>WhatsApp</Text>
                <Text style={[styles.directChannelValue, { color: '#16A34A', fontWeight: '800' }]}>
                  WhatsApp
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ================================================================
              RIGHT SECTION: ACTIVE CHAT THREAD & QUICK REPLY BOX
              ================================================================ */}
          <View style={[styles.chatMainAreaCard, { flex: 1 }]}>
            {/* Active Channel Header */}
            <View style={styles.chatHeaderRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <View style={styles.chatHeaderAvatarCircle}>
                  <Ionicons name={currentDeptInfo.icon} size={18} color="#1765F5" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.chatStaffName}>{selectedDepartment}</Text>
                  <Text style={styles.chatStaffRole}>{currentDeptInfo.role}</Text>
                </View>
              </View>
              <View style={styles.verifiedOfficeBadge}>
                <Ionicons name="shield-checkmark" size={12} color="#059669" />
                <Text style={styles.verifiedOfficeBadgeText}>Direct Desk</Text>
              </View>
            </View>

            <View style={styles.cardDivider} />

            {/* Scrollable Message Thread */}
            <ScrollView
              style={styles.chatMessagesScrollView}
              contentContainerStyle={{ paddingVertical: 10, gap: 10 }}
              showsVerticalScrollIndicator={false}
            >
              {currentMessages.length === 0 ? (
                <View style={{ padding: 30, alignItems: 'center' }}>
                  <Ionicons name="chatbubbles-outline" size={36} color="#CBD5E1" />
                  <Text style={{ fontSize: 13, color: '#94A3B8', marginTop: 8 }}>
                    No messages yet in {selectedDepartment}.
                  </Text>
                  <Text style={{ fontSize: 11, color: '#CBD5E1', marginTop: 2 }}>
                    Type your question below or click + Compose Message.
                  </Text>
                </View>
              ) : (
                currentMessages.map((msg) => {
                  const isTenant = msg.sender === 'tenant';
                  return (
                    <View
                      key={msg.id}
                      style={[
                        styles.chatBubbleRow,
                        isTenant ? { justifyContent: 'flex-end' } : { justifyContent: 'flex-start' },
                      ]}
                    >
                      <View
                        style={[
                          styles.chatMsgBox,
                          isTenant ? styles.chatMsgTenantPremium : styles.chatMsgStaffPremium,
                        ]}
                      >
                        {/* Sender Label */}
                        <Text
                          style={[
                            styles.chatSenderLabel,
                            isTenant ? styles.chatSenderLabelTenant : styles.chatSenderLabelStaff,
                          ]}
                        >
                          {msg.senderName}
                        </Text>

                        {/* Subject if present */}
                        {msg.subject && (
                          <Text
                            style={[
                              styles.chatMsgSubject,
                              isTenant && { color: '#DBEAFE' },
                            ]}
                          >
                            Subject: {msg.subject}
                          </Text>
                        )}

                        {/* Message Text */}
                        <Text
                          style={[
                            styles.chatMsgBody,
                            isTenant ? styles.chatMsgBodyTenant : styles.chatMsgBodyStaff,
                          ]}
                        >
                          {msg.text}
                        </Text>

                        {/* Timestamp */}
                        <Text
                          style={[
                            styles.chatMsgTime,
                            isTenant ? styles.chatMsgTimeTenant : styles.chatMsgTimeStaff,
                          ]}
                        >
                          {msg.time}
                        </Text>
                      </View>
                    </View>
                  );
                })
              )}
            </ScrollView>

            <View style={styles.cardDivider} />

            {/* Bottom Quick Reply Input Bar */}
            <View style={styles.replyBarRow}>
              <TextInput
                style={styles.replyTextInput}
                placeholder="Type message to management team..."
                placeholderTextColor="#94A3B8"
                value={tenantReplyText}
                onChangeText={setTenantReplyText}
                onSubmitEditing={handleSendDepartmentMessage}
              />
              <TouchableOpacity
                style={styles.replySendBtn}
                activeOpacity={0.8}
                onPress={handleSendDepartmentMessage}
              >
                <Ionicons name="send" size={15} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  }"""

render_messages_replacement = """  function renderMessagesPage() {
    const currentMessages = departmentThreads[selectedDepartment] || [];

    // Screen 3: Dedicated Department Chat Screen (when in chat view)
    if (mobileChatViewActive) {
      return (
        <View style={{ gap: 12, paddingBottom: 16 }}>
          {/* Top Chat Header Row: Back, Icon, Title, Dots */}
          <View style={styles.chatDetailHeaderRow}>
            <TouchableOpacity
              style={styles.chatBackBtn}
              activeOpacity={0.7}
              onPress={() => setMobileChatViewActive(false)}
            >
              <Ionicons name="arrow-back" size={20} color="#142544" />
            </TouchableOpacity>

            <View style={styles.chatHeaderAvatarCircle}>
              <Ionicons name="business" size={18} color="#1765F5" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.chatDetailTitle} numberOfLines={1}>
                {selectedDepartment}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.chatOptionsBtn}
              activeOpacity={0.7}
              onPress={() =>
                Alert.alert(
                  selectedDepartment,
                  'Direct in-app messaging desk. Office hours: 9:00 AM - 6:00 PM.',
                  [
                    { text: 'Call Office', onPress: () => Linking.openURL('tel:5550199') },
                    { text: 'Close', style: 'cancel' },
                  ]
                )
              }
            >
              <Ionicons name="ellipsis-vertical" size={20} color="#142544" />
            </TouchableOpacity>
          </View>

          {/* Date Separator Pill */}
          <View style={{ alignItems: 'center', marginVertical: 4 }}>
            <View style={styles.chatDatePill}>
              <Text style={styles.chatDatePillText}>Oct 31, 2026</Text>
            </View>
          </View>

          {/* Message Thread Bubbles */}
          <View style={{ gap: 12, paddingHorizontal: 2 }}>
            {currentMessages.map((msg) => {
              const isTenant = msg.sender === 'tenant';
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.chatMessageBubbleRow,
                    isTenant ? { justifyContent: 'flex-end' } : { justifyContent: 'flex-start' },
                  ]}
                >
                  {!isTenant && (
                    <View style={styles.chatBubbleAvatar}>
                      <Ionicons name="business" size={16} color="#1765F5" />
                    </View>
                  )}

                  <View
                    style={[
                      styles.chatBubbleCard,
                      isTenant ? styles.chatBubbleCardTenant : styles.chatBubbleCardStaff,
                    ]}
                  >
                    <View style={styles.chatBubbleHeaderRow}>
                      <Text
                        style={[
                          styles.chatBubbleSenderName,
                          isTenant ? styles.chatBubbleSenderNameTenant : styles.chatBubbleSenderNameStaff,
                        ]}
                      >
                        {msg.senderName}
                      </Text>
                      <Text
                        style={[
                          styles.chatBubbleTime,
                          isTenant ? styles.chatBubbleTimeTenant : styles.chatBubbleTimeStaff,
                        ]}
                      >
                        {msg.time}
                      </Text>
                    </View>

                    {msg.subject && (
                      <Text
                        style={[
                          styles.chatBubbleSubject,
                          isTenant ? { color: '#DBEAFE' } : { color: '#1765F5' },
                        ]}
                      >
                        Subject: {msg.subject}
                      </Text>
                    )}

                    <Text
                      style={[
                        styles.chatBubbleText,
                        isTenant ? styles.chatBubbleTextTenant : styles.chatBubbleTextStaff,
                      ]}
                    >
                      {msg.text}
                    </Text>

                    {isTenant && (
                      <View style={{ alignSelf: 'flex-end', marginTop: 2 }}>
                        <Ionicons name="checkmark" size={14} color="rgba(255,255,255,0.85)" />
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </View>

          {/* Bottom Quick Reply Bar (Panel 3) */}
          <View style={styles.chatQuickReplyBar}>
            <TextInput
              style={styles.chatQuickReplyInput}
              placeholder="Type your message here..."
              placeholderTextColor="#94A3B8"
              value={tenantReplyText}
              onChangeText={setTenantReplyText}
              onSubmitEditing={handleSendDepartmentMessage}
            />
            <TouchableOpacity
              style={styles.chatQuickReplySendBtn}
              activeOpacity={0.85}
              onPress={handleSendDepartmentMessage}
            >
              <Ionicons name="send" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    // Screen 1: Messages Hub (Contacts & Direct Channels)
    return (
      <View style={{ gap: 14 }}>
        {/* Welcome Back Card */}
        <View style={styles.welcomeGlassCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={styles.welcomeHomeIconWrap}>
              <Ionicons name="chatbubble" size={20} color="#1765F5" />
            </View>
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={styles.welcomeSub}>Welcome Back,</Text>
              <Text style={styles.welcomeName}>Tenant</Text>
              <Text style={styles.welcomeNote} numberOfLines={1}>
                Stay connected with your property team.
              </Text>
            </View>
          </View>
        </View>

        {/* Page Title & + Compose Button */}
        <View style={styles.messagesHeaderCard}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.messagesMainTitle}>Messages & Inbox</Text>
            <Text style={styles.messagesMainSub}>
              Directly communicate with your property management team.
            </Text>
          </View>
          <TouchableOpacity
            style={styles.messagesComposeBtn}
            activeOpacity={0.85}
            onPress={() => {
              setComposeRecipient(selectedDepartment);
              setShowComposeModal(true);
            }}
          >
            <Text style={styles.messagesComposeBtnText}>+ Compose</Text>
          </TouchableOpacity>
        </View>

        {/* Section: CONTACTS */}
        <View style={{ gap: 8 }}>
          <Text style={styles.messagesSectionHeading}>CONTACTS</Text>
          {(
            [
              'Property Manager Office',
              'Leasing Office',
              'Maintenance Team',
              'Accounting Office',
            ] as const
          ).map((dept) => {
            const isSelected = selectedDepartment === dept;
            return (
              <TouchableOpacity
                key={dept}
                style={[
                  styles.mobileContactCard,
                  isSelected && styles.mobileContactCardActive,
                ]}
                activeOpacity={0.8}
                onPress={() => {
                  setSelectedDepartment(dept);
                  setMobileChatViewActive(true);
                }}
              >
                <Ionicons
                  name="chatbubble-outline"
                  size={19}
                  color={isSelected ? '#1765F5' : '#142544'}
                />
                <Text
                  style={[
                    styles.mobileContactTitle,
                    isSelected && styles.mobileContactTitleActive,
                  ]}
                >
                  {dept}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Section: DIRECT CHANNELS */}
        <View style={{ gap: 8 }}>
          <Text style={styles.messagesSectionHeading}>DIRECT CHANNELS</Text>
          <View style={styles.directChannelsCard}>
            {/* 1. SMS Manager */}
            <TouchableOpacity
              style={styles.directChannelItemRow}
              activeOpacity={0.7}
              onPress={() => handleOpenDirectSMS('5550199')}
            >
              <View style={[styles.directChannelIconCircle, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="chatbubble" size={14} color="#1765F5" />
              </View>
              <Text style={styles.directChannelTitleText}>SMS Manager</Text>
              <Text style={styles.directChannelValueText}>555-0199</Text>
            </TouchableOpacity>

            <View style={styles.directChannelItemDivider} />

            {/* 2. Email Manager */}
            <TouchableOpacity
              style={styles.directChannelItemRow}
              activeOpacity={0.7}
              onPress={() => handleOpenDirectEmail('manager@apexpm.com')}
            >
              <View style={[styles.directChannelIconCircle, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="mail" size={14} color="#1765F5" />
              </View>
              <Text style={styles.directChannelTitleText}>Email Manager</Text>
              <Text style={styles.directChannelValueText}>manager@apexpm.com</Text>
            </TouchableOpacity>

            <View style={styles.directChannelItemDivider} />

            {/* 3. WhatsApp */}
            <TouchableOpacity
              style={styles.directChannelItemRow}
              activeOpacity={0.7}
              onPress={() => handleOpenDirectWhatsApp('15555550199')}
            >
              <View style={[styles.directChannelIconCircle, { backgroundColor: '#DCFCE7' }]}>
                <Ionicons name="logo-whatsapp" size={14} color="#16A34A" />
              </View>
              <Text style={styles.directChannelTitleText}>WhatsApp</Text>
              <Text style={styles.directChannelWhatsAppAction}>Chat Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }"""

if render_messages_target in content:
    content = content.replace(render_messages_target, render_messages_replacement)
    print("renderMessagesPage() updated successfully!")
else:
    print("WARNING: render_messages_target not found!")

# 6. Add Styles
styles_to_add = """  // Messages & Inbox Mobile Styles
  messagesHeaderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  messagesMainTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#142544',
  },
  messagesMainSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  messagesComposeBtn: {
    backgroundColor: '#1765F5',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  messagesComposeBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  messagesSectionHeading: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#142544',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 4,
  },
  mobileContactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  mobileContactCardActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  mobileContactTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#142544',
  },
  mobileContactTitleActive: {
    color: '#1765F5',
    fontWeight: '800',
  },
  directChannelsCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  directChannelItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  directChannelIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  directChannelTitleText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#142544',
  },
  directChannelValueText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#142544',
  },
  directChannelWhatsAppAction: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#16A34A',
  },
  directChannelItemDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },

  // Compose Modal Recipient Styles
  composeRecipientSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 6,
  },
  composeRecipientIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  composeRecipientText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#142544',
  },

  // Chat Screen (Panel 3) Styles
  chatDetailHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 4,
  },
  chatBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatDetailTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#142544',
  },
  chatOptionsBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatDatePill: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  chatDatePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  chatMessageBubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  chatBubbleAvatar: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  chatBubbleCard: {
    padding: 12,
    borderRadius: 16,
    maxWidth: '82%',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  chatBubbleCardTenant: {
    backgroundColor: '#1765F5',
    borderTopRightRadius: 4,
  },
  chatBubbleCardStaff: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderTopLeftRadius: 4,
  },
  chatBubbleHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  chatBubbleSenderName: {
    fontSize: 12,
    fontWeight: '700',
  },
  chatBubbleSenderNameTenant: {
    color: '#FFFFFF',
  },
  chatBubbleSenderNameStaff: {
    color: '#142544',
  },
  chatBubbleTime: {
    fontSize: 10.5,
    fontWeight: '500',
  },
  chatBubbleTimeTenant: {
    color: 'rgba(255,255,255,0.75)',
  },
  chatBubbleTimeStaff: {
    color: '#94A3B8',
  },
  chatBubbleSubject: {
    fontSize: 11.5,
    fontWeight: '700',
    marginBottom: 4,
  },
  chatBubbleText: {
    fontSize: 13,
    lineHeight: 18,
  },
  chatBubbleTextTenant: {
    color: '#FFFFFF',
  },
  chatBubbleTextStaff: {
    color: '#334155',
  },
  chatQuickReplyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    paddingTop: 6,
  },
  chatQuickReplyInput: {
    flex: 1,
    height: 44,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 24,
    paddingHorizontal: 16,
    fontSize: 13,
    color: '#142544',
  },
  chatQuickReplySendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
"""

# Insert styles before the closing brace of StyleSheet.create
last_brace_idx = content.rfind('});')
if last_brace_idx != -1:
    content = content[:last_brace_idx] + styles_to_add + content[last_brace_idx:]
    print("Styles added successfully!")
else:
    print("WARNING: closing brace not found for StyleSheet!")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("TenantPortal.tsx updated with all Messages workflows!")

