with open('src/components/wll/TenantPortal.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

target = "function renderDashboardPage() {\n    return (\n      <View style={{ gap: 14 }}>\n"
banner_code = """function renderDashboardPage() {
    return (
      <View style={{ gap: 14 }}>
        {/* Critical Rent & Payment Notice Gradient Banner (Requirement 7) */}
        {!rentNoticeDismissed && (
          <View style={styles.criticalNoticeBannerCard}>
            <View style={styles.criticalNoticeBannerTop}>
              <View style={styles.criticalNoticeIconBox}>
                <Ionicons name="alert-circle" size={22} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.criticalNoticeTitle}>Monthly Rent Notice • Unit 202</Text>
                <Text style={styles.criticalNoticeSub}>
                  Your rent of $1,850.00 is due on Nov 1, 2026. Complete payment now to avoid late fee charges.
                </Text>
              </View>
            </View>

            <View style={styles.criticalNoticeBannerActions}>
              <TouchableOpacity
                style={styles.criticalNoticePayBtn}
                activeOpacity={0.85}
                onPress={handleOpenPayRent}
              >
                <Ionicons name="card-outline" size={14} color="#1765F5" />
                <Text style={styles.criticalNoticePayBtnText}>Pay Rent Now</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.criticalNoticeAlertsBtn}
                activeOpacity={0.8}
                onPress={() => setActiveMenu('notifications')}
              >
                <Text style={styles.criticalNoticeAlertsBtnText}>All Alerts</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.criticalNoticeDismissBtn}
                activeOpacity={0.8}
                onPress={() => setRentNoticeDismissed(true)}
              >
                <Text style={styles.criticalNoticeDismissBtnText}>Dismiss</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
"""

if target in text:
    text = text.replace(target, banner_code, 1)
    with open('src/components/wll/TenantPortal.tsx', 'w', encoding='utf-8') as f:
        f.write(text)
    print("Dashboard critical banner inserted successfully!")
else:
    print("Target not found for dashboard banner")

