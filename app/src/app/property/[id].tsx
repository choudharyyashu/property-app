import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BrandHeader } from '@/components/wll/BrandHeader';
import { AuthRouteGate } from '@/components/wll/AuthRouteGate';
import { WLLColors } from '@/constants/theme';
import { apiFetch } from '@/config/api';
import { pmStore } from '@/store/pmStore';
import { ROUTE_ALLOWED_ROLES } from '@/utils/accessControl';
import { exportCsvFile } from '@/utils/exportFile';
import { showAlert } from '@/utils/crossAlert';

interface PropertyDetailView {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  type: string;
  totalUnits: number;
  occupiedUnits: number;
  monthlyRevenue: number;
  image: string;
  rating: number;
  yearBuilt: number;
  manager: string;
  amenities: string[];
  description: string;
  units: Array<{
    id: string;
    unitNumber: string;
    bedrooms: number;
    bathrooms: number;
    sqft: number;
    rent: number;
    rentAmount: number;
    status: string;
    tenantName?: string;
    leaseEnd?: string;
  }>;
}

function buildInitialProperty(id?: string): PropertyDetailView | null {
  const localMatch = pmStore.getProperties().find((p) => p.id === id) || pmStore.getProperties()[0];
  if (!localMatch) return null;
  const localUnits = pmStore.getUnits().filter((u) => u.property === localMatch.name);
  const occupiedUnitsCount = localUnits.filter((u) => u.status === 'Occupied').length;
  return {
    id: localMatch.id,
    name: localMatch.name,
    address: localMatch.address || '',
    city: '',
    state: '',
    zip: '',
    type: localMatch.type || 'Multi-Family',
    totalUnits: localMatch.units || localUnits.length || 0,
    occupiedUnits: occupiedUnitsCount,
    monthlyRevenue:
      Number(String(localMatch.monthlyRevenue || localMatch.revenue || '0').replace(/[^0-9.]/g, '')) || 0,
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
    rating: 4.8,
    yearBuilt: Number(localMatch.yearBuilt || 2022),
    manager: localMatch.owner || 'Property Manager',
    amenities: [],
    description: localMatch.notes || 'Managed property record.',
    units: localUnits.map((u) => ({
      id: u.id,
      unitNumber: u.unitNumber,
      bedrooms: Number(u.beds || 1),
      bathrooms: Number(u.baths || 1),
      sqft: Number(u.sqft || 650),
      rent: Number(String(u.rent || '0').replace(/[^0-9.]/g, '')) || 0,
      rentAmount: Number(String(u.rent || '0').replace(/[^0-9.]/g, '')) || 0,
      status: u.status || 'Vacant',
      tenantName: u.tenant || undefined,
      leaseEnd: u.leaseEnd || undefined,
    })),
  };
}

function PropertyDetailsScreenContent() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [property, setProperty] = useState<PropertyDetailView | null>(() => buildInitialProperty(id));
  const [loading, setLoading] = useState(Boolean(id));

  useEffect(() => {
    if (!id) return;
    let active = true;

    (async () => {
      try {
        const res = await apiFetch(`/api/v1/properties/${id}`);
        if (!active) return;
        if (res.ok) {
          const p = await res.json();
          const units = Array.isArray(p.units) ? p.units : [];
          const occupied = units.filter((u: any) => u.status === 'OCCUPIED').length;
          setProperty({
            id: p.id,
            name: p.name,
            address: p.address || '',
            city: p.city || '',
            state: p.state || '',
            zip: p.zip || '',
            type: p.type || 'Multi-Family',
            totalUnits: p.totalUnits || units.length || 0,
            occupiedUnits: p.occupiedUnits ?? occupied,
            monthlyRevenue: Number(p.monthlyRevenue || 0),
            image: p.image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
            rating: Number(p.rating || 4.8),
            yearBuilt: p.yearBuilt || 2022,
            manager: p.manager || 'Property Manager',
            amenities: Array.isArray(p.amenities) ? p.amenities : [],
            description: p.description || 'Managed property record.',
            units: units.map((u: any) => {
              const r = Number(u.rentAmount || u.rent || 0);
              const activeLease = Array.isArray(u.leases) ? u.leases[0] : null;
              return {
                id: u.id,
                unitNumber: u.unitNumber || '',
                bedrooms: Number(u.bedrooms || 1),
                bathrooms: Number(u.bathrooms || 1),
                sqft: Number(u.sqft || 650),
                rent: r,
                rentAmount: r,
                status: u.status || 'Vacant',
                tenantName: activeLease?.tenant?.name || undefined,
                leaseEnd: activeLease?.endDate ? String(activeLease.endDate).split('T')[0] : undefined,
              };
            }),
          });
        }
      } catch {
        // Keep local pmStore match if offline
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading && !property) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <BrandHeader showBack title="Property Details" subtitle="Loading..." />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#1765F5" />
        </View>
      </SafeAreaView>
    );
  }

  if (!property) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <BrandHeader showBack title="Property Details" subtitle="Not Found" />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 8 }}>
            Property details unavailable
          </Text>
          <Text style={{ fontSize: 13, color: '#64748B', textAlign: 'center' }}>
            Select a property from the Properties tab to view live details.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const occPct = property.totalUnits > 0
    ? Math.round((property.occupiedUnits / property.totalUnits) * 100)
    : 0;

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
            onPress={async () => {
              const safeSlug = (property.name || 'property')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '') || 'property';
              const rows =
                property.units && property.units.length > 0
                  ? property.units.map((u) => [
                      property.name,
                      property.address,
                      property.type,
                      u.unitNumber,
                      u.status,
                      u.bedrooms,
                      u.bathrooms,
                      u.sqft,
                      u.rentAmount ?? u.rent ?? 0,
                      u.tenantName || '',
                      u.leaseEnd || '',
                    ])
                  : [
                      [
                        property.name,
                        property.address,
                        property.type,
                        'Summary',
                        `${property.occupiedUnits}/${property.totalUnits} Occupied`,
                        '',
                        '',
                        '',
                        property.monthlyRevenue || 0,
                        property.manager || '',
                        '',
                      ],
                    ];
              try {
                await exportCsvFile(
                  `${safeSlug}-report.csv`,
                  [
                    'Property',
                    'Address',
                    'Type',
                    'Unit',
                    'Status',
                    'Bedrooms',
                    'Bathrooms',
                    'SqFt',
                    'Monthly Rent',
                    'Tenant',
                    'Lease End',
                  ],
                  rows,
                );
                showAlert('Report Exported', `Exported report for ${property.name}.`);
              } catch {
                showAlert('Export Failed', `Could not export report for ${property.name}.`);
              }
            }}
          >
            <Ionicons name="document-text" size={16} color={WLLColors.navy} />
            <Text style={styles.secondaryBtnText}>Export Report</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function PropertyDetailsScreen() {
  return (
    <AuthRouteGate allowedRoles={ROUTE_ALLOWED_ROLES['/property/[id]']}>
      <PropertyDetailsScreenContent />
    </AuthRouteGate>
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

