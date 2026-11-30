import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BrandHeader } from '@/components/wll/BrandHeader';
import { WLLColors } from '@/constants/theme';
import { PROPERTIES_DATA } from '@/data/mockData';

export default function PropertyDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const property =
    PROPERTIES_DATA.find((p) => p.id === id) || PROPERTIES_DATA[0];

  const occPct = Math.round(
    (property.occupiedUnits / property.totalUnits) * 100
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <BrandHeader
        showBack
        title="Property Details"
        subtitle={`${property.city}, ${property.state}`}
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.heroWrap}>
          <Image source={{ uri: property.image }} style={styles.heroImg} />
          <View style={styles.heroOverlay}>
            <View style={styles.typePill}>
              <Text style={styles.typePillText}>{property.type}</Text>
            </View>
            <Text style={styles.propTitle}>{property.name}</Text>
            <Text style={styles.propAddress}>
              {property.address}, {property.city}, {property.state}{' '}
              {property.zip}
            </Text>
          </View>
        </View>

        {/* Key Metrics Strip */}
        <View style={styles.statsCard}>
          <View style={styles.statCol}>
            <Text style={styles.statVal}>
              {property.occupiedUnits}/{property.totalUnits}
            </Text>
            <Text style={styles.statLbl}>Units Occupied</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCol}>
            <Text style={[styles.statVal, { color: WLLColors.orange }]}>
              ${property.monthlyRevenue.toLocaleString()}
            </Text>
            <Text style={styles.statLbl}>Monthly Revenue</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCol}>
            <Text style={[styles.statVal, { color: '#059669' }]}>
              {occPct}%
            </Text>
            <Text style={styles.statLbl}>Occupancy</Text>
          </View>
        </View>

        {/* Overview & Amenities */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Property Overview</Text>
          <Text style={styles.descText}>{property.description}</Text>

          <View style={styles.metaRow}>
            <Text style={styles.metaItem}>
              Year Built: <Text style={styles.metaBold}>{property.yearBuilt}</Text>
            </Text>
            <Text style={styles.metaItem}>
              Manager: <Text style={styles.metaBold}>{property.manager}</Text>
            </Text>
          </View>

          <Text style={[styles.sectionTitle, { marginTop: 14, fontSize: 14 }]}>
            Building Amenities
          </Text>
          <View style={styles.amenitiesWrap}>
            {property.amenities.map((am) => (
              <View key={am} style={styles.amenityChip}>
                <Ionicons
                  name="checkmark-circle"
                  size={13}
                  color={WLLColors.skyBanner}
                />
                <Text style={styles.amenityText}>{am}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Units Roster */}
        <Text style={styles.unitsHeading}>
          Units & Lease Roster ({property.units.length} Listed)
        </Text>

        {property.units.map((unit) => (
          <View key={unit.id} style={styles.unitCard}>
            <View style={styles.unitTopRow}>
              <View>
                <Text style={styles.unitName}>{unit.unitNumber}</Text>
                <Text style={styles.unitSpecs}>
                  {unit.bedrooms} Bed • {unit.bathrooms} Bath • {unit.sqft} sq.ft
                </Text>
              </View>
              <View
                style={[
                  styles.unitBadge,
                  unit.status === 'Occupied'
                    ? { backgroundColor: '#D1FAE5' }
                    : unit.status === 'Vacant'
                    ? { backgroundColor: '#E0F2FE' }
                    : { backgroundColor: '#FEF3C7' },
                ]}
              >
                <Text
                  style={[
                    styles.unitBadgeText,
                    unit.status === 'Occupied'
                      ? { color: '#065F46' }
                      : unit.status === 'Vacant'
                      ? { color: '#0369A1' }
                      : { color: '#B45309' },
                  ]}
                >
                  {unit.status}
                </Text>
              </View>
            </View>

            <View style={styles.unitBottomRow}>
              <View>
                <Text style={styles.unitTenant}>
                  Tenant: {unit.tenantName || 'Available for Lease'}
                </Text>
                {unit.leaseEnd ? (
                  <Text style={styles.unitLease}>
                    Lease Ends: {unit.leaseEnd}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.unitRent}>
                ${unit.rentAmount.toLocaleString()}/mo
              </Text>
            </View>
          </View>
        ))}

        {/* Quick Actions */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => router.push('/(tabs)/tenants' as any)}
          >
            <Ionicons name="people" size={16} color={WLLColors.white} />
            <Text style={styles.primaryBtnText}>Manage Tenants</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() =>
              Alert.alert(
                'Owner Financial Report',
                `Generating statement for ${property.name}.`
              )
            }
          >
            <Ionicons name="document-text" size={16} color={WLLColors.navy} />
            <Text style={styles.secondaryBtnText}>Export Report</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: WLLColors.surface,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  heroWrap: {
    width: '100%',
    height: 220,
    position: 'relative',
  },
  heroImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 18,
    backgroundColor: 'rgba(11, 17, 32, 0.65)',
  },
  typePill: {
    backgroundColor: WLLColors.orange,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 6,
  },
  typePillText: {
    color: WLLColors.white,
    fontSize: 10.5,
    fontWeight: '800',
  },
  propTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: WLLColors.white,
  },
  propAddress: {
    fontSize: 12.5,
    color: '#E2E8F0',
    marginTop: 2,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: WLLColors.white,
    marginHorizontal: 16,
    marginTop: -18,
    borderRadius: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statVal: {
    fontSize: 17,
    fontWeight: '900',
    color: WLLColors.navy,
  },
  statLbl: {
    fontSize: 10.5,
    color: WLLColors.textMuted,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E2E8F0',
  },
  sectionCard: {
    backgroundColor: WLLColors.white,
    margin: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: WLLColors.navy,
    marginBottom: 8,
  },
  descText: {
    fontSize: 13,
    lineHeight: 20,
    color: WLLColors.textSecondary,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
  },
  metaItem: {
    fontSize: 12,
    color: WLLColors.textMuted,
  },
  metaBold: {
    fontWeight: '800',
    color: WLLColors.navy,
  },
  amenitiesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  amenityText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: WLLColors.navy,
  },
  unitsHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: WLLColors.navy,
    marginHorizontal: 16,
    marginBottom: 10,
  },
  unitCard: {
    backgroundColor: WLLColors.white,
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  unitTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  unitName: {
    fontSize: 15,
    fontWeight: '800',
    color: WLLColors.navy,
  },
  unitSpecs: {
    fontSize: 11.5,
    color: WLLColors.textMuted,
    marginTop: 2,
  },
  unitBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  unitBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  unitBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  unitTenant: {
    fontSize: 12.5,
    fontWeight: '700',
    color: WLLColors.textSecondary,
  },
  unitLease: {
    fontSize: 11,
    color: WLLColors.textMuted,
    marginTop: 2,
  },
  unitRent: {
    fontSize: 15,
    fontWeight: '900',
    color: WLLColors.orange,
  },
  bottomActions: {
    flexDirection: 'row',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 10,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: WLLColors.orange,
    paddingVertical: 13,
    borderRadius: 14,
  },
  primaryBtnText: {
    color: WLLColors.white,
    fontSize: 13,
    fontWeight: '800',
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: WLLColors.white,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: WLLColors.navy,
  },
  secondaryBtnText: {
    color: WLLColors.navy,
    fontSize: 13,
    fontWeight: '800',
  },
});

