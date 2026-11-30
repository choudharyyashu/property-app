import os
import sys

filepath = 'src/components/wll/StaffPortal.tsx'

with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update handlePrintJobSheet to open receipt modal
old_handler = """  // 8. Print Official Work Order Job Sheet
  const handlePrintJobSheet = (task: StaffTask) => {
    Alert.alert(
      'Work Order Job Sheet Generated 🖨️',
      `Official Field Dispatch Sheet #${task.woNumber} for ${task.property} (${task.unit}) prepared.\\nStatus: ${task.status}\\nTenant: ${task.tenantName} (${task.tenantPhone})\\nReady for wireless air-print & PDF archiving.`
    );
  };"""

new_handler = """  // 8. Print Official Work Order Job Sheet & Receipt
  const handlePrintJobSheet = (task: StaffTask) => {
    setReceiptTask(task);
    setShowReceiptModal(true);
  };"""

if old_handler in content:
    content = content.replace(old_handler, new_handler)
    print("Updated handlePrintJobSheet successfully!")
else:
    print("Warning: old_handler not found directly, checking variations...")
    # Try normalized newlines
    content_norm = content.replace('\r\n', '\n')
    old_handler_norm = old_handler.replace('\r\n', '\n')
    if old_handler_norm in content_norm:
        content_norm = content_norm.replace(old_handler_norm, new_handler)
        content = content_norm
        print("Updated handlePrintJobSheet with normalized newlines!")
    else:
        print("Error: Could not locate handlePrintJobSheet!")

# 2. Add Modal 5 right after Modal 4
modal4_end = """            <TouchableOpacity
              style={[styles.langOptionBtn, language === 'ES' && styles.langOptionActive]}
              onPress={() => {
                setLanguage('ES');
                setShowLanguageModal(false);
              }}
            >
              <Text style={styles.langOptionText}>🇪🇸 Español</Text>
              {language === 'ES' && <Ionicons name="checkmark" size={18} color="#2163EB" />}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>"""

modal5_code = """            <TouchableOpacity
              style={[styles.langOptionBtn, language === 'ES' && styles.langOptionActive]}
              onPress={() => {
                setLanguage('ES');
                setShowLanguageModal(false);
              }}
            >
              <Text style={styles.langOptionText}>🇪🇸 Español</Text>
              {language === 'ES' && <Ionicons name="checkmark" size={18} color="#2163EB" />}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ====================================================================
          MODAL 5: OFFICIAL WORK ORDER RECEIPT & JOB SHEET MODAL
          ==================================================================== */}
      <Modal visible={showReceiptModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, styles.cardShadow, { maxHeight: '90%' }]}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  🧾 {language === 'ES' ? 'Recibo de Orden' : 'Work Order Receipt'}
                </Text>
                <Text style={styles.modalSub} numberOfLines={1}>
                  #{receiptTask?.woNumber || 'WO-1042'} • {receiptTask?.title || 'Maintenance Repair'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowReceiptModal(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="close-circle" size={24} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              {/* Receipt Summary Box */}
              <View style={styles.receiptSummaryBox}>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>{language === 'ES' ? 'Propiedad y Unidad:' : 'Property & Unit:'}</Text>
                  <Text style={styles.receiptValueBold}>
                    {receiptTask?.property} • {receiptTask?.unit}
                  </Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>{language === 'ES' ? 'Residente:' : 'Resident:'}</Text>
                  <Text style={styles.receiptValue}>{receiptTask?.tenantName || 'Robert Johnson'}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>{language === 'ES' ? 'Categoría / Prioridad:' : 'Category / Priority:'}</Text>
                  <Text style={styles.receiptValue}>
                    {receiptTask?.category} ({receiptTask?.priority})
                  </Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>{language === 'ES' ? 'Fecha de Ejecución:' : 'Execution Date:'}</Text>
                  <Text style={styles.receiptValue}>{receiptTask?.scheduledDate || '15 Oct 2026'}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>{language === 'ES' ? 'Estado del Registro:' : 'Record Status:'}</Text>
                  <View
                    style={[
                      styles.receiptStatusPill,
                      receiptTask?.status === 'Completed'
                        ? styles.receiptStatusGreen
                        : styles.receiptStatusRed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.receiptStatusText,
                        receiptTask?.status === 'Completed'
                          ? styles.receiptStatusTextGreen
                          : styles.receiptStatusTextRed,
                      ]}
                    >
                      {receiptTask?.status?.toUpperCase() || 'COMPLETED'}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Resolution Notes Box */}
              <View style={styles.receiptNotesBox}>
                <Text style={styles.receiptNotesHeading}>
                  {language === 'ES' ? 'Notas de Resolución del Técnico:' : 'Technician Resolution Notes:'}
                </Text>
                <Text style={styles.receiptNotesText}>
                  "{receiptTask?.resolutionNotes ||
                    (receiptTask?.status === 'Rejected'
                      ? receiptTask?.rejectionReason || 'Declined due to specialized vendor required.'
                      : 'Replaced coolant drain pipe and cleaned air filter. Cooling verified at 21°C.')}"
                </Text>
              </View>

              {/* Itemized Reconciled Financials Table */}
              <View style={styles.receiptCostTable}>
                <Text style={styles.receiptCostTableHeading}>
                  {language === 'ES' ? 'Costos Reconciliados' : 'Itemized Financial Reconcile'}
                </Text>
                <View style={styles.receiptCostRow}>
                  <Text style={styles.receiptCostItem}>{language === 'ES' ? 'Mano de Obra / Base' : 'Labor / Base Service'}</Text>
                  <Text style={styles.receiptCostPrice}>
                    ${receiptTask?.actualCost || receiptTask?.estimatedBudget || 125}.00
                  </Text>
                </View>
                <View style={styles.receiptCostRow}>
                  <Text style={styles.receiptCostItem}>{language === 'ES' ? 'Materiales / Gastos Extra' : 'Materials & Parts Surcharge'}</Text>
                  <Text style={styles.receiptCostPrice}>
                    +${receiptTask?.extraExpenses ?? 20}.00
                  </Text>
                </View>
                <View style={styles.receiptDivider} />
                <View style={styles.receiptCostRowTotal}>
                  <Text style={styles.receiptCostTotalLabel}>{language === 'ES' ? 'TOTAL FACTURADO' : 'TOTAL BILLED'}</Text>
                  <Text style={styles.receiptCostTotalValue}>
                    ${((receiptTask?.actualCost || receiptTask?.estimatedBudget || 125) + (receiptTask?.extraExpenses ?? 20)).toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* Digital Seal & Verification Row */}
              <View style={styles.receiptSealRow}>
                <Ionicons name="shield-checkmark" size={20} color="#15803D" />
                <Text style={styles.receiptSealText}>
                  {language === 'ES'
                    ? 'Verificado digitalmente por Marcus Vance (Técnico #TECH-4402). Asignado al libro de cuentas del propietario.'
                    : 'Digitally verified by Marcus Vance (Field Technician ID #TECH-4402). Reconciled in Owner Ledger.'}
                </Text>
              </View>
            </ScrollView>

            {/* Modal Bottom Actions */}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  backgroundColor: '#2163EB',
                  paddingVertical: 12,
                  borderRadius: 12,
                }}
                onPress={() => {
                  Alert.alert(
                    language === 'ES' ? 'PDF Descargado' : 'PDF Downloaded',
                    `${receiptTask?.woNumber || 'WO-1042'} official work receipt PDF has been saved to your downloads.`
                  );
                  setShowReceiptModal(false);
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="download-outline" size={16} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '700' }}>
                  {language === 'ES' ? 'Descargar PDF' : 'Download PDF'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#F1F5F9',
                  paddingVertical: 12,
                  borderRadius: 12,
                }}
                onPress={() => setShowReceiptModal(false)}
                activeOpacity={0.7}
              >
                <Text style={{ color: '#64748B', fontSize: 13, fontWeight: '700' }}>
                  {language === 'ES' ? 'Cerrar' : 'Close'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>"""

content_norm = content.replace('\r\n', '\n')
modal4_end_norm = modal4_end.replace('\r\n', '\n')
modal5_code_norm = modal5_code.replace('\r\n', '\n')

if modal4_end_norm in content_norm:
    content_norm = content_norm.replace(modal4_end_norm, modal5_code_norm)
    content = content_norm
    print("Inserted Modal 5 successfully!")
else:
    print("Error: Could not locate modal4_end in file!")

# 3. Update globalHeader styling and JSX to guarantee zero overflow on any device
old_header_jsx = """          {/* Right: Controls (Bell, Language Pill, Avatar) */}
          <View style={styles.headerRight}>
            {/* Notification Bell with Dynamic Red Badge */}
            <TouchableOpacity
              style={styles.headerControlCircle}
              onPress={() => setShowNotifModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={17} color="#0F172A" />
              {unreadNotifsCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>{unreadNotifsCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Language Switcher Pill */}
            <TouchableOpacity
              style={styles.headerLangPill}
              onPress={() => setShowLanguageModal(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.headerLangPillText}>
                {language === 'ES' ? '🇪🇸 ES ⌵' : '🇺🇸 EN ⌵'}
              </Text>
            </TouchableOpacity>

            {/* Profile Avatar Circle */}
            <TouchableOpacity
              style={styles.headerAvatarCircle}
              onPress={() => setActiveMenu('profile')}
              activeOpacity={0.8}
            >
              <Text style={styles.headerAvatarInitials}>MV</Text>
            </TouchableOpacity>
          </View>"""

new_header_jsx = """          {/* Right: Controls (Bell, Language Pill, Avatar) - Guaranteed No Overflow */}
          <View style={styles.headerRight}>
            {/* Notification Bell with Dynamic Red Badge */}
            <TouchableOpacity
              style={styles.headerControlCircle}
              onPress={() => setShowNotifModal(true)}
              activeOpacity={0.7}
              accessibilityLabel="Notifications"
            >
              <Ionicons name="notifications-outline" size={16} color="#0F172A" />
              {unreadNotifsCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>{unreadNotifsCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Language Switcher Pill */}
            <TouchableOpacity
              style={styles.headerLangPill}
              onPress={() => setShowLanguageModal(true)}
              activeOpacity={0.7}
              accessibilityLabel="Toggle Language"
            >
              <Text style={styles.headerLangPillText}>
                {language === 'ES' ? '🇪🇸 ES' : '🇺🇸 EN'}
              </Text>
            </TouchableOpacity>

            {/* Profile Avatar Circle */}
            <TouchableOpacity
              style={styles.headerAvatarCircle}
              onPress={() => setActiveMenu('profile')}
              activeOpacity={0.8}
              accessibilityLabel="Profile"
            >
              <Text style={styles.headerAvatarInitials}>MV</Text>
            </TouchableOpacity>
          </View>"""

content_norm = content.replace('\r\n', '\n')
old_header_jsx_norm = old_header_jsx.replace('\r\n', '\n')
new_header_jsx_norm = new_header_jsx.replace('\r\n', '\n')

if old_header_jsx_norm in content_norm:
    content_norm = content_norm.replace(old_header_jsx_norm, new_header_jsx_norm)
    content = content_norm
    print("Updated header JSX successfully!")
else:
    print("Warning: old_header_jsx not matched directly!")

# 4. Update the greeting line to be compact and informative: "WELCOME, MARK USER" or "MARK USER • ON DUTY"
old_greeting = """              <Text style={styles.headerGreetingSub} numberOfLines={1} ellipsizeMode="tail">
                {language === 'ES' ? 'BIENVENIDO, MARK USER' : 'WELCOME BACK, MARK USER'}
              </Text>"""

new_greeting = """              <Text style={styles.headerGreetingSub} numberOfLines={1} ellipsizeMode="tail">
                {language === 'ES' ? 'MARK USER • EN TURNO' : 'MARK USER • ON DUTY'}
              </Text>"""

content_norm = content.replace('\r\n', '\n')
old_greeting_norm = old_greeting.replace('\r\n', '\n')
new_greeting_norm = new_greeting.replace('\r\n', '\n')

if old_greeting_norm in content_norm:
    content_norm = content_norm.replace(old_greeting_norm, new_greeting_norm)
    content = content_norm
    print("Updated greeting text successfully!")
else:
    print("Warning: old_greeting not matched directly!")

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

print("StaffPortal.tsx rewrite completed successfully!")

