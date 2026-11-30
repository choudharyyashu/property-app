with open('src/components/wll/OwnerPortal.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Wrap portalNavContainer in {isTabletOrDesktop && ( ... )}
old_portal_nav = """      {/* ====================================================================
          1.5 TOP HORIZONTAL NAVIGATION BAR (10 MENUS MATCHING WEB SIDEBAR)
          ==================================================================== */}
      <View style={styles.portalNavContainer}>"""

new_portal_nav = """      {/* ====================================================================
          1.5 TOP HORIZONTAL NAVIGATION BAR (TABLET & DESKTOP ONLY)
          ==================================================================== */}
      {isTabletOrDesktop && (
        <View style={styles.portalNavContainer}>"""

content = content.replace(old_portal_nav, new_portal_nav)

# Close the {isTabletOrDesktop && ( ... )} after </View> of portalNavContainer
old_portal_nav_close = """          })}
        </ScrollView>
      </View>

      {/* ===================================================================="""

new_portal_nav_close = """          })}
        </ScrollView>
      </View>
      )}

      {/* ===================================================================="""

content = content.replace(old_portal_nav_close, new_portal_nav_close)

# 2. Replace renderDashboardPage()
dash_start = content.find('  // ==========================================================================\n  // 1️⃣ DASHBOARD VIEW (INVESTOR COMMAND CENTER & WORKFLOW SPEC)\n  // ==========================================================================\n  function renderDashboardPage() {')
if dash_start == -1:
    dash_start = content.find('function renderDashboardPage() {')

dash_end = content.find('  // ==========================================================================\n  // 2️⃣ PROPERTIES VIEW (MATCHING EXACT SCREENSHOT /owner/properties)\n  // ==========================================================================\n  function renderPropertiesPage()')
if dash_end == -1:
    dash_end = content.find('function renderPropertiesPage()')

print("dash_start:", dash_start, "dash_end:", dash_end)

new_render_dashboard = """  // ==========================================================================
  // 1️⃣ DASHBOARD VIEW (INVESTOR COMMAND CENTER & MOBILE APP DESIGN)
  // ==========================================================================
  function renderDashboardPage() {
    // 1. Calculations for 4 KPI Cards & Hero Metrics
    const totalUnitsCount = propertiesList.reduce((acc, p) => acc + p.units.length, 0) || 2;
    const occupiedUnitsCount = propertiesList.reduce(
      (acc, p) => acc + p.units.filter((u) => u.status === 'Occupied').length,
      0
    ) || 2;
    const occupancyRateCalc = totalUnitsCount > 0 ? Math.round((occupiedUnitsCount / totalUnitsCount) * 100) : 100;

    // Monthly Net Income = Gross Collections ($24,500) - Operating Expenses ($3,200) = $21,300
    const monthlyGrossRent = 24500;
    const monthlyOperatingExpenses = 3200;
    const monthlyNetIncomeCalc = monthlyGrossRent - monthlyOperatingExpenses;
    const activeMaintenanceOrders = 0;

    return (
      <View style={{ gap: 16, paddingBottom: 32 }}>
        {/* 1. Header Card (Owner Portfolio Dashboard) */}
        <View style={styles.ownerDashHeaderCard}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <View style={styles.ownerDashHeaderBadge}>
              <Ionicons name="briefcase" size={12} color="#1765F5" />
              <Text style={styles.ownerDashHeaderBadgeText}>INVESTOR PORTFOLIO</Text>
            </View>
            <Text style={styles.ownerDashHeaderTitle}>Owner Portfolio Dashboard</Text>
            <Text style={styles.ownerDashHeaderSub}>
              Track your monthly revenue, occupancy trends, net income, and property assets.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.ownerDashNotifBtn}
            onPress={() => setShowNotifModal(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="notifications-outline" size={18} color="#142544" />
            {unreadNotifsCount > 0 && (
              <View style={styles.ownerDashNotifBadge}>
                <Text style={styles.ownerDashNotifBadgeText}>{unreadNotifsCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* 2. Quick Actions (Download Statement, My Properties, Contact Manager, Tax Documents) */}
        <View style={styles.ownerQuickActionsCard}>
          <Text style={styles.ownerSectionLabel}>QUICK SHORTCUTS</Text>
          <View style={styles.ownerQuickActionsGrid}>
            {/* Shortcut 1: Download Statement */}
            <TouchableOpacity
              style={styles.ownerQuickActionItem}
              onPress={() => {
                setActiveMenu('statements');
                Alert.alert(
                  'Monthly P&L Statement',
                  'Opening /owner/statements. Verified clearing receipts & portfolio distributions.'
                );
              }}
              activeOpacity={0.7}
            >
              <View style={[styles.ownerQuickActionIconBox, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="document-text" size={20} color="#1765F5" />
              </View>
              <Text style={styles.ownerQuickActionText} numberOfLines={1}>Statement</Text>
            </TouchableOpacity>

            {/* Shortcut 2: My Properties */}
            <TouchableOpacity
              style={styles.ownerQuickActionItem}
              onPress={() => setActiveMenu('properties')}
              activeOpacity={0.7}
            >
              <View style={[styles.ownerQuickActionIconBox, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="business" size={20} color="#059669" />
              </View>
              <Text style={styles.ownerQuickActionText} numberOfLines={1}>My Properties</Text>
            </TouchableOpacity>

            {/* Shortcut 3: Contact Manager */}
            <TouchableOpacity
              style={styles.ownerQuickActionItem}
              onPress={() => {
                setActiveMenu('messages');
                setShowComposeModal(true);
              }}
              activeOpacity={0.7}
            >
              <View style={[styles.ownerQuickActionIconBox, { backgroundColor: '#ECFEFF' }]}>
                <Ionicons name="chatbubbles" size={20} color="#0891B2" />
              </View>
              <Text style={styles.ownerQuickActionText} numberOfLines={1}>Contact Mgr</Text>
            </TouchableOpacity>

            {/* Shortcut 4: Tax Documents */}
            <TouchableOpacity
              style={styles.ownerQuickActionItem}
              onPress={() => {
                setActiveMenu('documents');
                setDocCategory('Tax Forms');
              }}
              activeOpacity={0.7}
            >
              <View style={[styles.ownerQuickActionIconBox, { backgroundColor: '#F5F3FF' }]}>
                <Ionicons name="receipt" size={20} color="#7C3AED" />
              </View>
              <Text style={styles.ownerQuickActionText} numberOfLines={1}>Tax Docs</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 3. Four KPI Cards (2x2 Grid with Blue, Green, Amber highlights) */}
        <View style={styles.kpiCardsGrid}>
          {/* Card 1: MANAGED PROPERTIES */}
          <TouchableOpacity
            style={[styles.kpiGridCard, styles.lightCardShadow]}
            onPress={() => setActiveMenu('properties')}
            activeOpacity={0.8}
          >
            <View style={styles.kpiCardTopRow}>
              <Text style={styles.kpiCardLabel}>{t('managedProperties')}</Text>
              <View style={[styles.kpiIconCircle, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="business" size={15} color="#1765F5" />
              </View>
            </View>
            <Text style={[styles.kpiCardVal, { color: '#1765F5' }]}>{propertiesList.length}</Text>
            <Text style={styles.kpiCardSub}>{t('activeAssets')}</Text>
          </TouchableOpacity>

          {/* Card 2: OCCUPANCY RATE */}
          <View style={[styles.kpiGridCard, styles.lightCardShadow]}>
            <View style={styles.kpiCardTopRow}>
              <Text style={styles.kpiCardLabel}>{t('occupancyRate')}</Text>
              <View style={[styles.kpiIconCircle, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="pie-chart" size={15} color="#10B981" />
              </View>
            </View>
            <Text style={[styles.kpiCardVal, { color: '#10B981' }]}>{occupancyRateCalc}%</Text>
            <Text style={styles.kpiCardSub}>{totalUnitsCount} Units Active</Text>
          </View>

          {/* Card 3: MONTHLY NET INCOME */}
          <TouchableOpacity
            style={[styles.kpiGridCard, styles.lightCardShadow]}
            onPress={() => setActiveMenu('financials')}
            activeOpacity={0.8}
          >
            <View style={styles.kpiCardTopRow}>
              <Text style={styles.kpiCardLabel}>{t('monthlyNetIncome')}</Text>
              <View style={[styles.kpiIconCircle, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="cash" size={15} color="#059669" />
              </View>
            </View>
            <Text style={[styles.kpiCardVal, { color: '#059669' }]}>
              +${monthlyNetIncomeCalc.toLocaleString()}
            </Text>
            <Text style={styles.kpiCardSub}>{t('operatingCashFlows')}</Text>
          </TouchableOpacity>

          {/* Card 4: PENDING MAINTENANCE */}
          <TouchableOpacity
            style={[styles.kpiGridCard, styles.lightCardShadow]}
            onPress={() => setActiveMenu('maintenance')}
            activeOpacity={0.8}
          >
            <View style={styles.kpiCardTopRow}>
              <Text style={styles.kpiCardLabel}>{t('pendingMaintenance')}</Text>
              <View style={[styles.kpiIconCircle, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="construct" size={15} color="#D97706" />
              </View>
            </View>
            <Text style={[styles.kpiCardVal, { color: '#D97706' }]}>
              {activeMaintenanceOrders}
            </Text>
            <Text style={styles.kpiCardSub}>
              {activeMaintenanceOrders > 0 ? `${activeMaintenanceOrders} Work Orders` : 'Zero Active Issues'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 4. Income vs Operating Expenses Chart (Interactive & Responsive) */}
        <View style={[styles.chartContainer, styles.lightCardShadow]}>
          {/* Chart Header Row with Title and Timeframe Switcher */}
          <View style={styles.chartHeaderRow}>
            <View style={{ flex: 1, minWidth: 150 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="stats-chart" size={17} color="#1765F5" />
                <Text style={[styles.chartTitle, { color: '#142544' }]}>
                  {t('incomeVsExpenses')}
                </Text>
              </View>
              <Text style={[styles.chartSubTitle, { color: '#64748B' }]}>
                {chartTimeframe === '6M'
                  ? '6-Month Trend: Income vs Expenses'
                  : chartTimeframe === '1Y'
                    ? '12-Month Performance: Income vs Expenses'
                    : 'YTD 2026 Operations Record'}
              </Text>
            </View>

            {/* Timeframe Pill Toggles: [ 6M | 1Y | YTD ] */}
            <View style={styles.timeframeTabsRow}>
              {(['6M', '1Y', 'YTD'] as const).map((tf) => {
                const isActive = chartTimeframe === tf;
                return (
                  <TouchableOpacity
                    key={tf}
                    style={[
                      styles.timeframeTabBtn,
                      isActive && styles.timeframeTabBtnActive,
                    ]}
                    onPress={() => setChartTimeframe(tf)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.timeframeTabText,
                        isActive && styles.timeframeTabTextActive,
                      ]}
                    >
                      {tf}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Interactive Legend Row */}
          <View style={styles.chartControlsRow}>
            <View style={styles.chartLegendRow}>
              <TouchableOpacity
                style={[
                  styles.legendToggleBtn,
                  !showIncomeSeries && styles.legendToggleBtnOff,
                ]}
                onPress={() => setShowIncomeSeries((prev) => !prev)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.legendSquare,
                    { backgroundColor: showIncomeSeries ? '#10B981' : '#94A3B8' },
                  ]}
                />
                <Text
                  style={[
                    styles.legendText,
                    {
                      color: showIncomeSeries ? '#10B981' : '#94A3B8',
                      textDecorationLine: showIncomeSeries ? 'none' : 'line-through',
                    },
                  ]}
                >
                  {t('income')}
                </Text>
                {showIncomeSeries && (
                  <Ionicons name="checkmark-circle" size={13} color="#10B981" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.legendToggleBtn,
                  !showExpenseSeries && styles.legendToggleBtnOff,
                ]}
                onPress={() => setShowExpenseSeries((prev) => !prev)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.legendSquare,
                    { backgroundColor: showExpenseSeries ? '#EF4444' : '#94A3B8' },
                  ]}
                />
                <Text
                  style={[
                    styles.legendText,
                    {
                      color: showExpenseSeries ? '#EF4444' : '#94A3B8',
                      textDecorationLine: showExpenseSeries ? 'none' : 'line-through',
                    },
                  ]}
                >
                  {t('expenses')}
                </Text>
                {showExpenseSeries && (
                  <Ionicons name="checkmark-circle" size={13} color="#EF4444" />
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.chartHintText}>
              Tap bar to inspect audit
            </Text>
          </View>

          {/* Chart Canvas Area */}
          <View style={styles.chartCanvas}>
            <View style={styles.chartGridLines}>
              <View style={styles.gridLine} />
              <View style={styles.gridLine} />
              <View style={styles.gridLine} />
              <View style={styles.gridLine} />
            </View>

            <View style={styles.yAxisCol}>
              <Text style={styles.axisLabel}>$28k</Text>
              <Text style={styles.axisLabel}>$21k</Text>
              <Text style={styles.axisLabel}>$14k</Text>
              <Text style={styles.axisLabel}>$7k</Text>
              <Text style={styles.axisLabel}>$0</Text>
            </View>

            <View style={styles.barsArea}>
              {currentChartData.map((b) => {
                const isSelected = selectedChartBar?.m === b.m;
                const targetInc = (b.inc / 28000) * 140;
                const targetExp = (b.exp / 28000) * 140;

                const animatedIncHeight = chartAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [6, Math.max(14, targetInc)],
                });

                const animatedExpHeight = chartAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [4, Math.max(8, targetExp)],
                });

                return (
                  <TouchableOpacity
                    key={`${b.year}-${b.m}`}
                    style={styles.barColumn}
                    activeOpacity={0.7}
                    onPress={() => setSelectedChartBar(b)}
                  >
                    <View style={styles.barStackPair}>
                      {showIncomeSeries && (
                        <Animated.View
                          style={[
                            styles.barGreen,
                            { height: animatedIncHeight },
                            isSelected && styles.barHighlight,
                          ]}
                        />
                      )}
                      {showExpenseSeries && (
                        <Animated.View
                          style={[
                            styles.barRed,
                            { height: animatedExpHeight },
                            isSelected && styles.barRedHighlight,
                          ]}
                        />
                      )}
                    </View>
                    <Text
                      style={[
                        styles.barLabel,
                        { color: isSelected ? '#1765F5' : '#64748B' },
                        isSelected && { fontWeight: '800' },
                      ]}
                    >
                      {b.m}
                    </Text>
                    {isSelected && <View style={styles.selectedBarIndicator} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Interactive Month Audit Breakdown */}
          {selectedChartBar && (
            <View style={styles.auditBreakdownCard}>
              <View style={styles.auditBreakdownHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="calendar-outline" size={16} color="#1765F5" />
                  <Text style={styles.auditBreakdownTitle}>
                    {selectedChartBar.fullName || `${selectedChartBar.m} 2026`} Summary
                  </Text>
                </View>
                <View style={styles.auditVerifiedBadge}>
                  <Ionicons name="checkmark-done" size={13} color="#059669" />
                  <Text style={styles.auditVerifiedText}>Reconciled</Text>
                </View>
              </View>

              <View style={styles.auditMetricsRow}>
                <View style={styles.auditMetricBox}>
                  <Text style={styles.auditMetricLabel}>REVENUE</Text>
                  <Text style={styles.auditMetricValueGreen}>
                    ${selectedChartBar.inc.toLocaleString()}
                  </Text>
                  <Text style={styles.auditMetricSub}>100% Collected</Text>
                </View>

                <View style={styles.auditMetricBox}>
                  <Text style={styles.auditMetricLabel}>OPERATING</Text>
                  <Text style={styles.auditMetricValueRed}>
                    -${selectedChartBar.exp.toLocaleString()}
                  </Text>
                  <Text style={styles.auditMetricSub}>Expenses</Text>
                </View>

                <View style={styles.auditMetricBox}>
                  <Text style={styles.auditMetricLabel}>NET FLOW</Text>
                  <Text style={styles.auditMetricValueBlue}>
                    +${(selectedChartBar.inc - selectedChartBar.exp).toLocaleString()}
                  </Text>
                  <Text style={styles.auditMetricSub}>Yield</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* 5. Owned Properties Section (Clean White Cards with View Details) */}
        <View style={styles.ownerPropertiesSection}>
          <View style={styles.ownerSectionHeaderRow}>
            <View>
              <Text style={styles.ownerSectionTitle}>Owned Properties</Text>
              <Text style={styles.ownerSectionSubtitle}>Portfolio assets and occupancy breakdown</Text>
            </View>
            <TouchableOpacity
              style={styles.ownerViewAllPropertiesBtn}
              onPress={() => setActiveMenu('properties')}
              activeOpacity={0.7}
            >
              <Text style={styles.ownerViewAllPropertiesText}>View All ({propertiesList.length})</Text>
              <Ionicons name="chevron-forward" size={14} color="#1765F5" />
            </TouchableOpacity>
          </View>

          <View style={{ gap: 12, marginTop: 4 }}>
            {propertiesList.map((prop) => {
              const totalUnits = prop.units.length;
              const occupiedUnits = prop.units.filter((u) => u.status === 'Occupied').length;
              const monthlyRent = prop.units.reduce((s, u) => s + u.rent, 0);
              const occupancyRate = totalUnits ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

              return (
                <View key={prop.id} style={styles.ownerPropCard}>
                  <View style={styles.ownerPropCardTop}>
                    <View style={styles.ownerPropIconBox}>
                      <Ionicons name="business" size={22} color="#1765F5" />
                    </View>
                    <View style={{ flex: 1, paddingHorizontal: 10 }}>
                      <Text style={styles.ownerPropName}>{prop.name}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <Ionicons name="location-outline" size={12} color="#64748B" />
                        <Text style={styles.ownerPropAddress} numberOfLines={1}>{prop.address}</Text>
                      </View>
                    </View>
                    <View style={styles.ownerPropActiveBadge}>
                      <Text style={styles.ownerPropActiveBadgeText}>Active</Text>
                    </View>
                  </View>

                  <View style={styles.ownerPropDivider} />

                  {/* Metrics Row */}
                  <View style={styles.ownerPropMetricsRow}>
                    <View style={styles.ownerPropMetricItem}>
                      <Text style={styles.ownerPropMetricLabel}>UNITS</Text>
                      <Text style={styles.ownerPropMetricValue}>{totalUnits} Units</Text>
                      <Text style={styles.ownerPropMetricSub}>{occupiedUnits} Occupied</Text>
                    </View>

                    <View style={styles.ownerPropMetricItem}>
                      <Text style={styles.ownerPropMetricLabel}>RENT</Text>
                      <Text style={[styles.ownerPropMetricValue, { color: '#059669' }]}>
                        +${monthlyRent.toLocaleString()}
                      </Text>
                      <Text style={styles.ownerPropMetricSub}>{occupancyRate}% Rate</Text>
                    </View>

                    <View style={styles.ownerPropMetricItem}>
                      <Text style={styles.ownerPropMetricLabel}>VALUATION</Text>
                      <Text style={[styles.ownerPropMetricValue, { color: '#1765F5' }]}>
                        {prop.valuation}
                      </Text>
                      <Text style={styles.ownerPropMetricSub}>Market</Text>
                    </View>
                  </View>

                  <View style={styles.ownerPropDivider} />

                  {/* Action Row */}
                  <View style={styles.ownerPropActionRow}>
                    <TouchableOpacity
                      style={styles.ownerPropViewDetailsBtn}
                      onPress={() => setSelectedProperty(prop)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.ownerPropViewDetailsBtnText}>View Details</Text>
                      <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    );
  }
\n"""

content = content[:dash_start] + new_render_dashboard + content[dash_end:]

# 3. Add styles to StyleSheet.create
new_styles = """
  // Owner Mobile Dashboard Styles
  ownerDashHeaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  ownerDashHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  ownerDashHeaderBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1765F5',
    letterSpacing: 0.4,
  },
  ownerDashHeaderTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#142544',
  },
  ownerDashHeaderSub: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  ownerDashNotifBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ownerDashNotifBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  ownerDashNotifBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  ownerQuickActionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  ownerSectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  ownerQuickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ownerQuickActionItem: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: 4,
  },
  ownerQuickActionIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  ownerQuickActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#142544',
  },
  ownerPropertiesSection: {
    marginTop: 2,
  },
  ownerSectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ownerSectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#142544',
  },
  ownerSectionSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 1,
  },
  ownerViewAllPropertiesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  ownerViewAllPropertiesText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  ownerPropCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  ownerPropCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ownerPropIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ownerPropName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#142544',
  },
  ownerPropAddress: {
    fontSize: 11.5,
    color: '#64748B',
  },
  ownerPropActiveBadge: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  ownerPropActiveBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  ownerPropDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  ownerPropMetricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ownerPropMetricItem: {
    flex: 1,
  },
  ownerPropMetricLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.4,
  },
  ownerPropMetricValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#142544',
    marginTop: 2,
  },
  ownerPropMetricSub: {
    fontSize: 10.5,
    color: '#94A3B8',
    marginTop: 1,
  },
  ownerPropActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  ownerPropViewDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  ownerPropViewDetailsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
"""

# Insert new styles at the beginning of StyleSheet.create
content = content.replace("const styles = StyleSheet.create({", "const styles = StyleSheet.create({" + new_styles)

# Update mainScrollContent to be responsive and centered
content = content.replace(
"""  mainScrollContent: {
    padding: 16,
    paddingBottom: 40,
  },""",
"""  mainScrollContent: {
    padding: 16,
    paddingBottom: 110,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },"""
)

# Update globalHeader to be centered
content = content.replace(
"""  globalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1.2,
  },""",
"""  globalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1.2,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
  },"""
)

with open('src/components/wll/OwnerPortal.tsx', 'w', encoding='utf-8', newline='\n') as f:
    f.write(content)

print("Updated OwnerPortal.tsx successfully!")

