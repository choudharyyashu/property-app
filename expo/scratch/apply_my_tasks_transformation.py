# Update StaffPortal.tsx for My Tasks Menu (/staff/tasks)
import re

file_path = r'src/components/wll/StaffPortal.tsx'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add sample tasks WO-1045, WO-1046, WO-1048 to INITIAL_STAFF_TASKS if not present
if 'WO-1045' not in content:
    my_tasks_samples = '''  {
    id: 'wo-1045',
    woNumber: 'WO-1045',
    title: 'Water Pipe Burst Under Kitchen Sink',
    category: 'Plumbing',
    priority: 'Urgent',
    status: 'In Progress',
    property: 'Stark 007',
    unit: 'Unit Room2',
    tenantName: 'Sarah Jenkins',
    tenantPhone: '(555) 601-3829',
    tenantEmail: 'sarah.j@gmail.com',
    preferredTime: 'Tomorrow Morning',
    scheduledDate: 'Today, 2:00 PM',
    estimatedBudget: 120,
    description: 'Continuous water leaking from main pipe under the sink.',
    createdAt: 'Today, 01:15 PM',
    startedAt: 'Today, 01:45 PM',
    canEnterWithoutTenant: true,
    partsUsed: ['Copper Slip Gasket', 'Compression Angle Stop Valve'],
    photos: [
      'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=400&q=80',
    ],
  },
  {
    id: 'wo-1046',
    woNumber: 'WO-1046',
    title: 'Kitchen Faucet Cartridge Replacement',
    category: 'Plumbing',
    priority: 'Medium',
    status: 'Assigned',
    property: 'Sunset Gardens Luxury Living',
    unit: 'Unit 104 • 1st Floor',
    tenantName: 'Marcus Vance',
    tenantPhone: '(555) 714-2209',
    tenantEmail: 'marcus.v@skylineapartments.com',
    preferredTime: 'Today Afternoon (2 PM - 5 PM)',
    scheduledDate: 'Today, 4:00 PM',
    estimatedBudget: 85,
    description: 'Dripping hot water faucet in kitchen basin. Tenant reports worn cartridge.',
    createdAt: 'Today, 11:30 AM',
    canEnterWithoutTenant: false,
  },
  {
    id: 'wo-1048',
    woNumber: 'WO-1048',
    title: 'Main Circuit Breaker Tripping Repeatedly',
    category: 'Electrical',
    priority: 'High',
    status: 'New',
    property: 'Stark 007',
    unit: 'Unit Room1',
    tenantName: 'Elena Rostova',
    tenantPhone: '(555) 829-4401',
    tenantEmail: 'elena.rostova@oakridgemgmt.com',
    preferredTime: 'Morning 10 AM',
    scheduledDate: 'Tomorrow, 10:00 AM',
    estimatedBudget: 95,
    description: 'Kitchen GFI circuit trips whenever heavy appliances run.',
    createdAt: 'Today, 12:45 PM',
    canEnterWithoutTenant: true,
  },
'''
    content = content.replace(
        'const INITIAL_STAFF_TASKS: StaffTask[] = [\n',
        'const INITIAL_STAFF_TASKS: StaffTask[] = [\n' + my_tasks_samples
    )

# 2. Overhaul renderMyTasksView()
old_mytasks_regex = r'  function renderMyTasksView\(\) \{[\s\S]*?\n  \}'

new_mytasks_view = '''  function renderMyTasksView() {
    return (
      <View style={styles.viewContent}>
        {/* Top Header Title & Subtitle matching reference screenshot */}
        <View style={styles.myTasksHeaderBox}>
          <Text style={styles.myTasksMainTitle}>
            {language === 'ES' ? 'Mis Órdenes de Trabajo' : 'My Work Orders'}
          </Text>
          <Text style={styles.myTasksMainSub}>
            {language === 'ES'
              ? 'Acepte asignaciones, ejecute operaciones de campo y actualice estados.'
              : 'Accept assignments, execute field operations, and update task statuses.'}
          </Text>
        </View>

        {/* Search Input Bar matching reference screenshot */}
        <View style={[styles.myTasksSearchCard, styles.cardShadow]}>
          <Ionicons name="search-outline" size={19} color="#94A3B8" />
          <TextInput
            style={styles.myTasksSearchInput}
            placeholder={
              language === 'ES'
                ? 'Buscar por ID, propiedad o problema...'
                : 'Search tasks by ID, property, or issue...'
            }
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* Quick Filter Chips (All Active, New, Assigned, In Progress) */}
        <View style={styles.myTasksChipsRow}>
          {(['All Active', 'New', 'Assigned', 'In Progress'] as const).map((tab) => {
            const isSelected = taskFilter === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.myTasksFilterChip, isSelected && styles.myTasksFilterChipActive]}
                onPress={() => setTaskFilter(tab)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.myTasksFilterChipText,
                    isSelected && styles.myTasksFilterChipTextActive,
                  ]}
                >
                  {language === 'ES'
                    ? tab === 'All Active'
                      ? 'Todos Activos'
                      : tab === 'New'
                      ? 'Nuevos'
                      : tab === 'Assigned'
                      ? 'Asignados'
                      : 'En Curso'
                    : tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Live Counter Header: ACTIVE TASKS (X) in blue */}
        <View style={styles.myTasksCounterRow}>
          <Text style={styles.myTasksCounterTitle}>
            {language === 'ES'
              ? `TAREAS ACTIVAS (${activeTasksList.length})`
              : `ACTIVE TASKS (${activeTasksList.length})`}
          </Text>
        </View>

        {/* Tasks List or Empty State (matching reference screenshot media_1793610365432_dfc33885.jpg) */}
        {activeTasksList.length === 0 ? (
          <View style={[styles.myTasksEmptyCard, styles.cardShadow]}>
            <View style={styles.myTasksEmptyIconCircle}>
              <Ionicons name="clipboard-outline" size={32} color="#2563EB" />
            </View>
            <Text style={styles.myTasksEmptyTitle}>
              {language === 'ES'
                ? 'No hay órdenes de trabajo que coincidan con sus filtros en este momento.'
                : 'No work orders matching your filters at this time.'}
            </Text>
            <Text style={styles.myTasksEmptySub}>
              {language === 'ES'
                ? 'Intente ajustar su búsqueda o filtros.'
                : 'Try adjusting your search or filters.'}
            </Text>
          </View>
        ) : (
          activeTasksList.map((item) => renderTaskCard(item))
        )}
      </View>
    );
  }'''

content = re.sub(old_mytasks_regex, new_mytasks_view, content, count=1)

# 3. Overhaul renderTaskCard(item: StaffTask)
old_taskcard_regex = r'  function renderTaskCard\(item: StaffTask\) \{[\s\S]*?\n  \}'

new_taskcard_view = '''  function renderTaskCard(item: StaffTask) {
    const priorityColor = getPriorityColor(item.priority);
    const isNew = item.status === 'New';
    const isAssigned = item.status === 'Assigned';
    const isInProgress = item.status === 'In Progress';

    return (
      <View
        key={item.id}
        style={[
          styles.activeTaskCard,
          styles.cardShadow,
          { borderLeftColor: priorityColor },
        ]}
      >
        {/* Header: Priority & Work Order # */}
        <View style={styles.activeTaskHeader}>
          <View style={styles.activeTaskBadgesRow}>
            {/* Work Order ID Pill */}
            <View style={styles.taskWoPill}>
              <Text style={styles.taskWoPillText}>{item.woNumber}</Text>
            </View>

            {/* Status Badge */}
            <View
              style={[
                styles.taskStatusBadge,
                isNew
                  ? styles.taskStatusBadgeNew
                  : isAssigned
                  ? styles.taskStatusBadgeAssigned
                  : styles.taskStatusBadgeProgress,
              ]}
            >
              <Text
                style={[
                  styles.taskStatusBadgeText,
                  isNew
                    ? styles.taskStatusBadgeTextNew
                    : isAssigned
                    ? styles.taskStatusBadgeTextAssigned
                    : styles.taskStatusBadgeTextProgress,
                ]}
              >
                {item.status.toUpperCase()}
              </Text>
            </View>

            {/* Priority Pill */}
            <View
              style={[
                styles.taskPriorityPill,
                {
                  backgroundColor: `${priorityColor}15`,
                  borderColor: `${priorityColor}40`,
                },
              ]}
            >
              <Text
                style={[
                  styles.taskPriorityPillText,
                  { color: priorityColor },
                ]}
              >
                {item.priority.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        {/* Body Grid: Left Info & Right Schedule/Budget */}
        <View style={styles.activeTaskBodyRow}>
          {/* Left Column */}
          <View style={styles.activeTaskLeftCol}>
            <Text style={styles.activeTaskTitle}>{item.title}</Text>
            
            {item.preferredTime ? (
              <View style={styles.activeTaskPrefRow}>
                <Ionicons name="time" size={13} color="#2563EB" />
                <Text style={styles.activeTaskPrefText}>
                  Preferred: <Text style={{ fontWeight: '700' }}>{item.preferredTime}</Text>
                </Text>
              </View>
            ) : null}

            <View style={styles.activeTaskLocationRow}>
              <Ionicons name="location" size={13} color="#EF4444" />
              <Text style={styles.activeTaskLocationText}>
                {item.property} • <Text style={{ fontWeight: '700' }}>{item.unit}</Text>
              </Text>
            </View>

            {item.description ? (
              <Text style={styles.activeTaskNoteText} numberOfLines={2}>
                Tenant Note: "{item.description}"
              </Text>
            ) : null}
          </View>

          {/* Right Column: Scheduled Date & Budget */}
          <View style={styles.activeTaskRightCol}>
            <View style={styles.activeTaskMetaBox}>
              <Text style={styles.activeTaskMetaLabel}>Scheduled Date:</Text>
              <Text style={styles.activeTaskMetaDate}>{item.scheduledDate}</Text>
            </View>

            <View style={styles.activeTaskMetaBox}>
              <Text style={styles.activeTaskBudgetLabel}>ESTIMATED BUDGET:</Text>
              <Text style={styles.activeTaskBudgetValue}>${item.estimatedBudget}</Text>
            </View>
          </View>
        </View>

        {/* Divider Line */}
        <View style={styles.activeTaskDivider} />

        {/* Action Footer Buttons based on Status */}
        <View style={styles.activeTaskActionsRow}>
          {/* A. If Status is New -> Accept & Reject */}
          {isNew && (
            <View style={styles.flexRowGap}>
              <TouchableOpacity
                style={styles.actionBtnAccept}
                onPress={() => handleAcceptTask(item)}
                activeOpacity={0.8}
              >
                <Ionicons name="checkmark-circle" size={15} color="#FFFFFF" />
                <Text style={styles.actionBtnAcceptText}>Accept</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionBtnReject}
                onPress={() => handleOpenRejectDialog(item)}
                activeOpacity={0.8}
              >
                <Ionicons name="close-circle-outline" size={15} color="#EF4444" />
                <Text style={styles.actionBtnRejectText}>Reject</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* B. If Status is Assigned -> Start Work (Amber Play) */}
          {isAssigned && (
            <TouchableOpacity
              style={styles.actionBtnStartWork}
              onPress={() => handleStartWork(item)}
              activeOpacity={0.8}
            >
              <Ionicons name="play" size={15} color="#FFFFFF" />
              <Text style={styles.actionBtnStartWorkText}>Start Work (▶️)</Text>
            </TouchableOpacity>
          )}

          {/* C. If Status is In Progress -> Complete Job (Green Check) */}
          {isInProgress && (
            <TouchableOpacity
              style={styles.actionBtnComplete}
              onPress={() => handleOpenCompleteModal(item)}
              activeOpacity={0.8}
            >
              <Ionicons name="checkmark-done" size={16} color="#FFFFFF" />
              <Text style={styles.actionBtnCompleteText}>✔️ Complete Job</Text>
            </TouchableOpacity>
          )}

          {/* Details (Eye Icon) -> Always present on right */}
          <TouchableOpacity
            style={styles.activeTaskDetailsBtn}
            onPress={() => setSelectedTask(item)}
            activeOpacity={0.7}
          >
            <Ionicons name="eye-outline" size={15} color="#2163EB" />
            <Text style={styles.activeTaskDetailsBtnText}>Details</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }'''

content = re.sub(old_taskcard_regex, new_taskcard_view, content, count=1)

# 4. Overhaul Modal 1: COMPLETE TASK & COSTING MODAL
old_modal1_regex = r'<Modal visible=\{showCompleteModal\}[\s\S]*?<\/Modal>'

new_modal1_view = '''<Modal visible={showCompleteModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, styles.cardShadow]}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>✔️ Record Job Resolution</Text>
                <Text style={styles.modalSub}>{taskToComplete?.woNumber} • {taskToComplete?.title}</Text>
              </View>
              <TouchableOpacity onPress={() => setShowCompleteModal(false)}>
                <Ionicons name="close-circle" size={24} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
              <View style={styles.costRow2Col}>
                <View style={styles.costColHalf}>
                  <Text style={styles.modalFieldLabel}>Labor / Base Cost ($)</Text>
                  <TextInput
                    style={styles.modalInput}
                    keyboardType="numeric"
                    value={actualLaborCost}
                    onChangeText={setActualLaborCost}
                    placeholder="85.00"
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                <View style={styles.costColHalf}>
                  <Text style={styles.modalFieldLabel}>Extra Expenses ($)</Text>
                  <TextInput
                    style={styles.modalInput}
                    keyboardType="numeric"
                    value={extraExpensesInput}
                    onChangeText={setExtraExpensesInput}
                    placeholder="15.00"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>

              <View style={styles.totalCalcRow}>
                <Text style={styles.totalCalcLabel}>Total Reconciled Bill:</Text>
                <Text style={styles.totalCalcVal}>
                  $
                  {(
                    (parseFloat(actualLaborCost) || 0) +
                    (parseFloat(extraExpensesInput) || 0)
                  ).toFixed(2)}
                </Text>
              </View>

              <Text style={styles.modalFieldLabel}>Materials Used & Resolution Notes</Text>
              <TextInput
                style={[styles.modalInput, { height: 75, textAlignVertical: 'top' }]}
                multiline
                numberOfLines={3}
                value={resolutionNotesInput}
                onChangeText={setResolutionNotesInput}
                placeholder="e.g. Replaced rubber gasket and tightened copper valve. Tested water pressure, no leaks found."
                placeholderTextColor="#94A3B8"
              />
            </ScrollView>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowCompleteModal(false)}
              >
                <Text style={styles.modalCancelBtnText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmitBtn, { backgroundColor: '#16A36A' }]}
                onPress={handleSubmitCompletion}
              >
                <Text style={styles.modalSubmitBtnText}>Submit & Finish Job</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>'''

content = re.sub(old_modal1_regex, new_modal1_view, content, count=1)

# 5. Overhaul Modal 2: REJECT TASK DIALOG
old_modal2_regex = r'<Modal visible=\{showRejectModal\}[\s\S]*?<\/Modal>'

new_modal2_view = '''<Modal visible={showRejectModal} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, styles.cardShadow]}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>✕ Decline Work Order Assignment</Text>
                <Text style={styles.modalSub}>{taskToReject?.woNumber} • {taskToReject?.title}</Text>
              </View>
              <TouchableOpacity onPress={() => setShowRejectModal(false)}>
                <Ionicons name="close-circle" size={24} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalFieldLabel}>
              Please provide a mandatory reason for declining this work order:
            </Text>
            <TextInput
              style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
              multiline
              numberOfLines={3}
              value={rejectionReasonInput}
              onChangeText={setRejectionReasonInput}
              placeholder="e.g. Currently on emergency HVAC repair, cannot attend before 5 PM"
              placeholderTextColor="#94A3B8"
            />

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowRejectModal(false)}
              >
                <Text style={styles.modalCancelBtnText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmitBtn, { backgroundColor: '#EF4444' }]}
                onPress={handleConfirmReject}
              >
                <Text style={styles.modalSubmitBtnText}>Confirm Rejection</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>'''

content = re.sub(old_modal2_regex, new_modal2_view, content, count=1)

# 6. Add My Tasks Styles
new_mytasks_styles = '''
  /* ------------------------------------------------------------------------- */
  /* MY TASKS MENU STYLES (MATCHING MOBILE REFERENCE SCREENSHOT)               */
  /* ------------------------------------------------------------------------- */
  myTasksHeaderBox: {
    marginBottom: 6,
  },
  myTasksMainTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  myTasksMainSub: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
    lineHeight: 18,
  },
  myTasksSearchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 14,
    gap: 10,
  },
  myTasksSearchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    padding: 0,
  },
  myTasksChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  myTasksFilterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  myTasksFilterChipActive: {
    backgroundColor: '#2163EB',
    borderColor: '#2163EB',
  },
  myTasksFilterChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#64748B',
  },
  myTasksFilterChipTextActive: {
    color: '#FFFFFF',
  },
  myTasksCounterRow: {
    marginTop: 18,
    marginBottom: 10,
  },
  myTasksCounterTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#2563EB',
    letterSpacing: 0.5,
  },
  myTasksEmptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 56,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 4,
  },
  myTasksEmptyIconCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  myTasksEmptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 270,
  },
  myTasksEmptySub: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
  },
  activeTaskCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderLeftWidth: 4,
    marginBottom: 14,
  },
  activeTaskHeader: {
    marginBottom: 10,
  },
  activeTaskBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  taskStatusBadgeNew: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  taskStatusBadgeAssigned: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  taskStatusBadgeProgress: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  taskStatusBadgeTextNew: {
    color: '#166534',
  },
  taskStatusBadgeTextAssigned: {
    color: '#B45309',
  },
  taskStatusBadgeTextProgress: {
    color: '#2163EB',
  },
  activeTaskBodyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  activeTaskLeftCol: {
    flex: 1,
  },
  activeTaskTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 21,
  },
  activeTaskPrefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  activeTaskPrefText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#2563EB',
  },
  activeTaskLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  activeTaskLocationText: {
    fontSize: 12.5,
    color: '#64748B',
    fontWeight: '500',
  },
  activeTaskNoteText: {
    fontSize: 12,
    fontStyle: 'italic',
    color: '#475569',
    marginTop: 5,
    lineHeight: 17,
  },
  activeTaskRightCol: {
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    minWidth: 125,
  },
  activeTaskMetaBox: {
    alignItems: 'flex-end',
    marginBottom: 4,
  },
  activeTaskMetaLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  activeTaskMetaDate: {
    fontSize: 12.5,
    color: '#1E293B',
    fontWeight: '700',
    marginTop: 1,
  },
  activeTaskBudgetLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 4,
  },
  activeTaskBudgetValue: {
    fontSize: 16,
    color: '#2163EB',
    fontWeight: '800',
    marginTop: 1,
  },
  activeTaskDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  activeTaskActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  activeTaskDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginLeft: 'auto',
  },
  activeTaskDetailsBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#2163EB',
  },
  costRow2Col: {
    flexDirection: 'row',
    gap: 12,
  },
  costColHalf: {
    flex: 1,
  },
'''

if 'myTasksSearchCard:' not in content:
    last_brace_idx = content.rfind('});')
    if last_brace_idx != -1:
        content = content[:last_brace_idx] + new_mytasks_styles + '\n});'

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Update successfully applied for My Tasks in StaffPortal.tsx!')

