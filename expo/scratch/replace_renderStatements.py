import re

new_render_statements = """  function renderStatementsPage() {
    // 1. Column 3-State Sorting Handler (asc -> desc -> null)
    const handleStmtSort = (
      col: 'period' | 'property' | 'grossIncome' | 'operatingExpenses' | 'netPayout' | 'status'
    ) => {
      if (stmtSortField !== col) {
        setStmtSortField(col);
        setStmtSortOrder('asc');
      } else if (stmtSortOrder === 'asc') {
        setStmtSortOrder('desc');
      } else {
        setStmtSortField(null);
        setStmtSortOrder(null);
      }
      setStmtPage(1);
    };

    // Reset all filters, sort, and pagination
    const handleUnfilter = () => {
      setStmtSearch('');
      setStmtSortField(null);
      setStmtSortOrder(null);
      setStmtPage(1);
    };

    // 2. Filter & 3-State Sort Logic
    const filteredStatements = statementsList
      .filter((item) => {
        if (!stmtSearch.trim()) return true;
        const q = stmtSearch.toLowerCase();
        return (
          item.property.toLowerCase().includes(q) ||
          item.period.toLowerCase().includes(q) ||
          item.status.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (!stmtSortField || !stmtSortOrder) return 0;
        const aVal: any = a[stmtSortField];
        const bVal: any = b[stmtSortField];
        if (typeof aVal === 'string') {
          return stmtSortOrder === 'asc'
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }
        return stmtSortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      });

    // 3. Pagination Math
    const totalPages = Math.max(1, Math.ceil(filteredStatements.length / stmtPageSize));
    const safePage = Math.min(stmtPage, totalPages);
    const displayedRows = filteredStatements.slice(
      (safePage - 1) * stmtPageSize,
      safePage * stmtPageSize
    );

    // Format currency without unwanted decimals matching screenshot ($0, $200, $20, $180)
    const fmtCurrency = (val: number) => {
      return `$${val.toLocaleString()}`;
    };

    return (
      <View style={styles.pageContainer}>
        {/* Page Header with Branding and Title */}
        <View style={styles.stmtHeaderSection}>
          <Text style={[styles.pageHeading, { color: theme.textPrimary }]}>
            {t('statementsTitle')}
          </Text>
          <Text style={[styles.pageSubHeading, { color: theme.textSecondary }]}>
            {t('statementsSub')}
          </Text>
        </View>

        {/* Live Statements Count Meta Bar */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: '800',
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              color: '#1765F5',
            }}
          >
            {language === 'ES'
              ? `MOSTRANDO ${filteredStatements.length} ESTADOS FINANCIEROS`
              : `SHOWING ${filteredStatements.length} FINANCIAL STATEMENTS`}
          </Text>
          {stmtSortField && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                backgroundColor: '#EFF6FF',
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: '#BFDBFE',
              }}
            >
              <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#1765F5' }}>
                {stmtSortField.toUpperCase()} ({stmtSortOrder?.toUpperCase()})
              </Text>
            </View>
          )}
        </View>

        {/* 1. Search & Unfilter Bar */}
        <View style={styles.stmtControlsRow}>
          <View
            style={[
              styles.stmtSearchBox,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.inputBorder,
              },
            ]}
          >
            <Ionicons name="search-outline" size={17} color="#1765F5" />
            <TextInput
              style={[styles.stmtSearchInput, { color: theme.textPrimary }]}
              placeholder={t('searchStatementsPlaceholder')}
              placeholderTextColor="#94A3B8"
              value={stmtSearch}
              onChangeText={(text) => {
                setStmtSearch(text);
                setStmtPage(1);
              }}
            />
            {stmtSearch.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  setStmtSearch('');
                  setStmtPage(1);
                }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close-circle" size={17} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          {/* Unfilter Button */}
          <TouchableOpacity
            style={[
              styles.unfilterBtn,
              {
                backgroundColor: theme.btnBg,
                borderColor: theme.btnBorder,
              },
            ]}
            onPress={handleUnfilter}
            activeOpacity={0.75}
          >
            <Ionicons name="refresh-outline" size={15} color="#1765F5" />
            <Text style={styles.unfilterText}>{t('unfilter')}</Text>
          </TouchableOpacity>
        </View>

        {/* 2. Secondary Control Row (View Mode & Columns Button) */}
        <View style={styles.stmtSecondaryControlsRow}>
          {/* Segmented View Switcher: Table / Cards */}
          <View
            style={[
              styles.stmtViewSwitcher,
              { backgroundColor: theme.btnBg, borderColor: theme.btnBorder },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.stmtViewSwitchBtn,
                stmtViewMode === 'cards' && styles.stmtViewSwitchBtnActive,
              ]}
              onPress={() => setStmtViewMode('cards')}
              activeOpacity={0.75}
            >
              <Ionicons
                name="grid-outline"
                size={13}
                color={stmtViewMode === 'cards' ? '#FFFFFF' : theme.textSecondary}
              />
              <Text
                style={[
                  styles.stmtViewSwitchText,
                  stmtViewMode === 'cards' && { color: '#FFFFFF', fontWeight: '700' },
                ]}
              >
                {t('cardsView')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.stmtViewSwitchBtn,
                stmtViewMode === 'table' && styles.stmtViewSwitchBtnActive,
              ]}
              onPress={() => setStmtViewMode('table')}
              activeOpacity={0.75}
            >
              <Ionicons
                name="list-outline"
                size={13}
                color={stmtViewMode === 'table' ? '#FFFFFF' : theme.textSecondary}
              />
              <Text
                style={[
                  styles.stmtViewSwitchText,
                  stmtViewMode === 'table' && { color: '#FFFFFF', fontWeight: '700' },
                ]}
              >
                {t('tableView')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Columns Button */}
          <TouchableOpacity
            style={[
              styles.columnsBtn,
              {
                backgroundColor: theme.btnBg,
                borderColor: theme.btnBorder,
              },
            ]}
            onPress={() => setShowStmtColsModal(true)}
            activeOpacity={0.75}
          >
            <Ionicons name="options-outline" size={14} color="#1765F5" />
            <Text style={styles.columnsBtnText}>{t('columns')}</Text>
          </TouchableOpacity>
        </View>

        {/* 3. 3-State Sorting Chips Bar */}
        <View style={{ marginBottom: 14 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '700',
              color: '#64748B',
              marginBottom: 6,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            {language === 'ES'
              ? 'ORDENAR (TOCAR 3 ESTADOS: ASC / DESC / ORIGINAL):'
              : 'SORT BY (TAP 3-STATE: ASC / DESC / DEFAULT):'}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ flexDirection: 'row', gap: 8, paddingBottom: 2 }}
          >
            {[
              { key: 'period', label: t('statementPeriod') },
              { key: 'property', label: t('propertyLocation') },
              { key: 'grossIncome', label: t('grossIncome') },
              { key: 'operatingExpenses', label: t('totalExpenses') },
              { key: 'netPayout', label: t('netDistribution') },
              { key: 'status', label: t('statusLabel') },
            ].map((chip) => {
              const isActive = stmtSortField === chip.key;
              const icon = !isActive
                ? 'swap-vertical-outline'
                : stmtSortOrder === 'asc'
                ? 'arrow-up-circle'
                : 'arrow-down-circle';
              const stateSymbol = !isActive ? '⇅' : stmtSortOrder === 'asc' ? '▲' : '▼';
              return (
                <TouchableOpacity
                  key={chip.key}
                  style={[
                    styles.sortChip,
                    isActive && styles.sortChipActive,
                  ]}
                  onPress={() => handleStmtSort(chip.key as any)}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name={icon as any}
                    size={13}
                    color={isActive ? '#FFFFFF' : '#1765F5'}
                  />
                  <Text
                    style={[
                      styles.sortChipText,
                      isActive && styles.sortChipTextActive,
                    ]}
                  >
                    {chip.label} {stateSymbol}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 4. DATA CONTENT: NATIVE MOBILE CARDS OR TanStack SPREADSHEET TABLE */}
        {filteredStatements.length === 0 ? (
          /* Empty State */
          <View
            style={[
              styles.emptyStateBox,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
              },
              !isDarkMode && styles.lightCardShadow,
            ]}
          >
            <View
              style={[
                styles.emptyIconCircle,
                { backgroundColor: '#EFF6FF' },
              ]}
            >
              <Ionicons name="document-text-outline" size={32} color="#1765F5" />
            </View>
            <Text style={[styles.emptyStateTitle, { color: theme.textPrimary }]}>
              {language === 'ES' ? 'No se encontraron estados' : 'No statements found'}
            </Text>
            <Text style={[styles.emptyStateSub, { color: theme.textSecondary }]}>
              {language === 'ES'
                ? `Ningún estado financiero coincide con el filtro "${stmtSearch}".`
                : `No financial statements matched your filter "${stmtSearch}".`}
            </Text>
            <TouchableOpacity
              style={styles.emptyResetBtn}
              onPress={handleUnfilter}
              activeOpacity={0.8}
            >
              <Ionicons name="refresh" size={14} color="#FFFFFF" />
              <Text style={styles.emptyResetText}>{t('resetFilters')}</Text>
            </TouchableOpacity>
          </View>
        ) : stmtViewMode === 'cards' ? (
          /* Native Mobile 3D Cards View */
          <View style={{ gap: 12, marginBottom: 14 }}>
            {displayedRows.map((row) => (
              <View
                key={row.id}
                style={[
                  styles.statementCard,
                  {
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                  },
                  !isDarkMode && styles.lightCardShadow,
                ]}
              >
                {/* Statement Card Header */}
                <View style={styles.statementCardHeader}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    {stmtVisibleCols.period && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Ionicons name="calendar" size={15} color="#1765F5" />
                        <Text style={[styles.stmtPeriod, { color: theme.textPrimary }]}>
                          {row.period}
                        </Text>
                      </View>
                    )}
                    {stmtVisibleCols.property && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 }}>
                        <Ionicons name="business-outline" size={14} color="#64748B" />
                        <Text style={[styles.stmtProp, { color: theme.textSecondary }]}>
                          {row.property}
                        </Text>
                      </View>
                    )}
                  </View>
                  {stmtVisibleCols.status && (
                    <View style={styles.stmtPublishedBadge}>
                      <Ionicons name="checkmark-circle" size={12} color="#059669" />
                      <Text style={styles.stmtPublishedBadgeText}>
                        {row.status === 'Published' && language === 'ES' ? 'Publicado' : row.status}
                      </Text>
                    </View>
                  )}
                </View>

                {/* 3-Box Financial Breakdown Strip */}
                <View
                  style={[
                    styles.stmtMetricRow,
                    {
                      backgroundColor: '#F8FAFC',
                      borderColor: '#E2E8F0',
                      borderWidth: 1,
                    },
                  ]}
                >
                  {stmtVisibleCols.grossIncome && (
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.stmtMetaLabel, { color: theme.textSecondary }]}>
                        {t('grossIncome')}
                      </Text>
                      <Text style={[styles.stmtMetaVal, { color: '#059669' }]}>
                        +{fmtCurrency(row.grossIncome)}
                      </Text>
                    </View>
                  )}
                  {stmtVisibleCols.totalExpenses && (
                    <View style={{ flex: 1, alignItems: 'center' }}>
                      <Text style={[styles.stmtMetaLabel, { color: theme.textSecondary }]}>
                        {t('totalExpenses')}
                      </Text>
                      <Text style={[styles.stmtMetaVal, { color: '#DC2626' }]}>
                        -{fmtCurrency(row.operatingExpenses)}
                      </Text>
                    </View>
                  )}
                  {stmtVisibleCols.netDistribution && (
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                      <Text style={[styles.stmtMetaLabel, { color: theme.textSecondary }]}>
                        {t('netDistribution')}
                      </Text>
                      <Text style={[styles.stmtMetaVal, { color: '#059669', fontWeight: '900' }]}>
                        +{fmtCurrency(row.netPayout)}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Independent Dual Actions: View Details (Eye) & Download PDF (Download Icon) */}
                <View style={styles.stmtActionRow}>
                  {/* Eye Button: View Details Modal */}
                  <TouchableOpacity
                    style={[
                      styles.stmtActionBtn,
                      {
                        backgroundColor: '#EFF6FF',
                        borderColor: '#BFDBFE',
                      },
                    ]}
                    onPress={() => setSelectedStatement(row)}
                    activeOpacity={0.75}
                  >
                    <Ionicons name="eye-outline" size={15} color="#1765F5" />
                    <Text style={[styles.stmtActionText, { color: '#1765F5' }]}>
                      {t('viewDetail')}
                    </Text>
                  </TouchableOpacity>

                  {/* Download Button: Direct PDF Download without opening modal */}
                  <TouchableOpacity
                    style={[
                      styles.stmtActionBtn,
                      {
                        backgroundColor: '#1765F5',
                        borderColor: '#1765F5',
                      },
                    ]}
                    onPress={async () => {
                      try {
                        await downloadOwnerStatementPdf(row, language, 'Divine Holdings Real Estate LLC');
                        Alert.alert(
                          language === 'ES' ? 'PDF Guardado' : 'PDF Saved',
                          language === 'ES'
                            ? `statement_${row.property.replace(/[^a-zA-Z0-9]/g, '_')}_${row.period.replace(/[^a-zA-Z0-9]/g, '_')}.pdf guardado en descargas.`
                            : `statement_${row.property.replace(/[^a-zA-Z0-9]/g, '_')}_${row.period.replace(/[^a-zA-Z0-9]/g, '_')}.pdf saved to your downloads.`
                        );
                      } catch (e) {
                        console.warn('PDF export error:', e);
                      }
                    }}
                    activeOpacity={0.75}
                  >
                    <Ionicons name="download-outline" size={15} color="#FFFFFF" />
                    <Text style={[styles.stmtActionText, { color: '#FFFFFF' }]}>
                      {t('downloadPdf')}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : (
          /* TanStack-Style 7-Column Data Table */
          <View
            style={[
              styles.stmtTableCard,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
              },
              !isDarkMode && styles.lightCardShadow,
            ]}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={true}>
              <View>
                {/* Table Header Row with 7 Columns & 3-State Sorting */}
                <View
                  style={[
                    styles.stmtTableHeaderRow,
                    {
                      backgroundColor: '#F8FAFC',
                      borderBottomColor: '#E2E8F0',
                    },
                  ]}
                >
                  {stmtVisibleCols.period && (
                    <TouchableOpacity
                      style={[styles.stmtThCol, { width: 150 }]}
                      onPress={() => handleStmtSort('period')}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('statementPeriod')} {stmtSortField === 'period' ? (stmtSortOrder === 'asc' ? '▲' : '▼') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {stmtVisibleCols.property && (
                    <TouchableOpacity
                      style={[styles.stmtThCol, { width: 180 }]}
                      onPress={() => handleStmtSort('property')}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('propertyLocation')} {stmtSortField === 'property' ? (stmtSortOrder === 'asc' ? '▲' : '▼') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {stmtVisibleCols.grossIncome && (
                    <TouchableOpacity
                      style={[styles.stmtThCol, { width: 130 }]}
                      onPress={() => handleStmtSort('grossIncome')}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('grossIncome')} {stmtSortField === 'grossIncome' ? (stmtSortOrder === 'asc' ? '▲' : '▼') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {stmtVisibleCols.totalExpenses && (
                    <TouchableOpacity
                      style={[styles.stmtThCol, { width: 140 }]}
                      onPress={() => handleStmtSort('operatingExpenses')}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('totalExpenses')} {stmtSortField === 'operatingExpenses' ? (stmtSortOrder === 'asc' ? '▲' : '▼') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {stmtVisibleCols.netDistribution && (
                    <TouchableOpacity
                      style={[styles.stmtThCol, { width: 150 }]}
                      onPress={() => handleStmtSort('netPayout')}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('netDistribution')} {stmtSortField === 'netPayout' ? (stmtSortOrder === 'asc' ? '▲' : '▼') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {stmtVisibleCols.status && (
                    <TouchableOpacity
                      style={[styles.stmtThCol, { width: 120 }]}
                      onPress={() => handleStmtSort('status')}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('statusLabel')} {stmtSortField === 'status' ? (stmtSortOrder === 'asc' ? '▲' : '▼') : '⇅'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {stmtVisibleCols.actions && (
                    <View style={[styles.stmtThCol, { width: 110, justifyContent: 'center' }]}>
                      <Text style={[styles.stmtThText, { color: theme.textSecondary }]}>
                        {t('actionsLabel')}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Table Data Rows */}
                {displayedRows.map((row, index) => (
                  <View
                    key={row.id}
                    style={[
                      styles.stmtTableRow,
                      index % 2 === 1 && !isDarkMode && styles.stmtTableRowEven,
                      { borderBottomColor: '#F1F5F9' },
                    ]}
                  >
                    {/* Column 1: Statement Period */}
                    {stmtVisibleCols.period && (
                      <View style={{ width: 150, paddingRight: 8 }}>
                        <Text style={[styles.stmtTdPeriod, { color: theme.textPrimary }]}>
                          {row.period}
                        </Text>
                      </View>
                    )}

                    {/* Column 2: Property Location */}
                    {stmtVisibleCols.property && (
                      <View style={{ width: 180, paddingRight: 8 }}>
                        <Text
                          style={[styles.stmtTdProperty, { color: theme.textPrimary }]}
                          numberOfLines={1}
                        >
                          {row.property}
                        </Text>
                      </View>
                    )}

                    {/* Column 3: Gross Income */}
                    {stmtVisibleCols.grossIncome && (
                      <View style={{ width: 130 }}>
                        <Text style={[styles.stmtTdGross, { color: '#059669' }]}>
                          {fmtCurrency(row.grossIncome)}
                        </Text>
                      </View>
                    )}

                    {/* Column 4: Total Expenses */}
                    {stmtVisibleCols.totalExpenses && (
                      <View style={{ width: 140 }}>
                        <Text style={[styles.stmtTdExpenses, { color: '#DC2626' }]}>
                          {fmtCurrency(row.operatingExpenses)}
                        </Text>
                      </View>
                    )}

                    {/* Column 5: Net Distribution */}
                    {stmtVisibleCols.netDistribution && (
                      <View style={{ width: 150 }}>
                        <Text style={[styles.stmtTdNet, { color: '#059669' }]}>
                          {fmtCurrency(row.netPayout)}
                        </Text>
                      </View>
                    )}

                    {/* Column 6: Status */}
                    {stmtVisibleCols.status && (
                      <View style={{ width: 120 }}>
                        <View style={styles.stmtPublishedBadge}>
                          <Ionicons name="checkmark-circle" size={11} color="#059669" />
                          <Text style={styles.stmtPublishedBadgeText}>
                            {row.status === 'Published' && language === 'ES' ? 'Publicado' : row.status}
                          </Text>
                        </View>
                      </View>
                    )}

                    {/* Column 7: Actions */}
                    {stmtVisibleCols.actions && (
                      <View style={[styles.stmtActionsCol, { width: 110 }]}>
                        {/* Eye Button: View Detail */}
                        <TouchableOpacity
                          style={[
                            styles.stmtActionIconBtn,
                            {
                              backgroundColor: '#EFF6FF',
                              borderColor: '#BFDBFE',
                            },
                          ]}
                          onPress={() => setSelectedStatement(row)}
                          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="eye-outline" size={16} color="#1765F5" />
                        </TouchableOpacity>

                        {/* Download Button: Download Official Statement PDF */}
                        <TouchableOpacity
                          style={[
                            styles.stmtActionIconBtn,
                            {
                              backgroundColor: '#EFF6FF',
                              borderColor: '#BFDBFE',
                            },
                          ]}
                          onPress={async () => {
                            try {
                              await downloadOwnerStatementPdf(row, language, 'Divine Holdings Real Estate LLC');
                              Alert.alert(
                                language === 'ES' ? 'PDF Descargado' : 'PDF Downloaded',
                                language === 'ES'
                                  ? `statement_${row.property.replace(/[^a-zA-Z0-9]/g, '_')}_${row.period.replace(/[^a-zA-Z0-9]/g, '_')}.pdf guardado con éxito.`
                                  : `statement_${row.property.replace(/[^a-zA-Z0-9]/g, '_')}_${row.period.replace(/[^a-zA-Z0-9]/g, '_')}.pdf saved successfully.`
                              );
                            } catch (e) {
                              console.warn('PDF export error:', e);
                            }
                          }}
                          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="cloud-download-outline" size={16} color="#1765F5" />
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* 5. Pagination & Entries Controls: 5, 10, 20, 30, 45 records per page */}
        {filteredStatements.length > 0 && (
          <View style={styles.stmtPaginationBar}>
            {/* Show Entries Selector */}
            <View style={styles.stmtEntriesBox}>
              <Text style={[styles.stmtEntriesLabel, { color: theme.textSecondary }]}>
                {t('showEntries')}
              </Text>
              <TouchableOpacity
                style={[
                  styles.stmtPageSizePill,
                  {
                    backgroundColor: '#FFFFFF',
                    borderColor: '#DCE7F5',
                  },
                ]}
                onPress={() => {
                  // Cycle through 5 -> 10 -> 20 -> 30 -> 45 -> 5
                  const sizes = [5, 10, 20, 30, 45];
                  const nextIndex = (sizes.indexOf(stmtPageSize) + 1) % sizes.length;
                  setStmtPageSize(sizes[nextIndex]);
                  setStmtPage(1);
                }}
                activeOpacity={0.75}
              >
                <Text style={[styles.stmtPageSizeText, { color: theme.textPrimary }]}>
                  {stmtPageSize}
                </Text>
                <Ionicons name="chevron-down" size={12} color="#1765F5" />
              </TouchableOpacity>
              <Text style={[styles.stmtEntriesLabel, { color: theme.textSecondary }]}>
                {t('entriesLabel')}
              </Text>
            </View>

            {/* Page X of Y & Previous / Next Buttons */}
            <View style={styles.stmtPaginationControls}>
              <Text style={[styles.stmtPageIndicatorText, { color: theme.textSecondary }]}>
                {language === 'ES' ? 'Página ' : 'Page '}
                <Text style={{ fontWeight: '800', color: theme.textPrimary }}>{safePage}</Text>
                {language === 'ES' ? ' de ' : ' of '}
                {totalPages}
              </Text>

              {/* Previous Button */}
              <TouchableOpacity
                style={[
                  styles.stmtPageNavBtn,
                  safePage <= 1 && styles.stmtPageNavBtnDisabled,
                ]}
                disabled={safePage <= 1}
                onPress={() => setStmtPage((p) => Math.max(1, p - 1))}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.stmtPageNavBtnText,
                    {
                      color: safePage <= 1 ? '#94A3B8' : '#1765F5',
                    },
                  ]}
                >
                  {t('previousBtn')}
                </Text>
              </TouchableOpacity>

              {/* Next Button */}
              <TouchableOpacity
                style={[
                  styles.stmtPageNavBtn,
                  safePage >= totalPages && styles.stmtPageNavBtnDisabled,
                ]}
                disabled={safePage >= totalPages}
                onPress={() => setStmtPage((p) => Math.min(totalPages, p + 1))}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.stmtPageNavBtnText,
                    {
                      color: safePage >= totalPages ? '#94A3B8' : '#1765F5',
                    },
                  ]}
                >
                  {t('nextBtn')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  }
"""

filepath = 'src/components/wll/OwnerPortal.tsx'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

start_marker = '  function renderStatementsPage() {\n'
end_marker = '\n  function renderDistributionsPage() {\n'

start_idx = content.find(start_marker)
end_idx = content.find(end_marker, start_idx)

if start_idx != -1 and end_idx != -1:
    content = content[:start_idx] + new_render_statements + content[end_idx:]
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Replaced renderStatementsPage successfully!")
else:
    print("Markers not found", start_idx, end_idx)

