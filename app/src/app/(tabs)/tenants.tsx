import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAppRole } from '@/store/roleStore';
import { useActiveUserBadge } from '@/hooks/useActiveUserBadge';
import { pmStore, useTenants, TenantDirectoryRecord, PetItem, VehicleItem } from '@/store/pmStore';
import { OwnerPortalContent } from '@/components/wll/OwnerPortal';
import { StaffPortalContent } from '@/components/wll/StaffPortal';
import { TenantPortalContent } from '@/components/wll/TenantPortal';
import { API_BASE_URL, apiFetch, downloadBackendFile } from '@/config/api';
import { formatCurrency, useCurrency } from '@/store/currencyStore';
import { AuthRouteGate } from '@/components/wll/AuthRouteGate';
import { ROUTE_ALLOWED_ROLES } from '@/utils/accessControl';
import { showAlert } from '@/utils/crossAlert';

type TenantSubMenu =
  | 'Tenant Directory'
  | 'Tenant Documents'
  | 'Resident Portal';

type ResidentPortalTab =
  | 'Dashboard'
  | 'Pay Rent'
  | 'My Lease'
  | 'Maintenance'
  | 'Services';


interface ResidentMaintenanceTicket {
  id: string;
  title: string;
  category: string;
  urgency: 'Low' | 'Medium' | 'High' | 'Emergency';
  timeslot: string;
  stage: 1 | 2 | 3; // 1 = Submitted, 2 = Assigned / In-Progress, 3 = Resolved / Closed
  technician: string;
  createdAt: string;
}

const INITIAL_TENANTS: TenantDirectoryRecord[] = [];

const PROPERTY_FILTER_OPTIONS = [
  'All Properties',
];

const STATUS_FILTER_OPTIONS = [
  'All Statuses',
  'Active',
  'Pending',
  'Past / Evicted',
];

const BALANCE_FILTER_OPTIONS = [
  'All Balances',
  'Balance Due (> $0)',
  'No Balance ($0)',
];

const GENDER_OPTIONS = ['Male', 'Female', 'Other', 'Prefer not to say'];

const ID_TYPE_OPTIONS = [
  'Driver License',
  'Passport',
  'National ID',
  'State ID',
  'SSN',
];

const EMPLOYMENT_STATUS_OPTIONS = [
  'Full-Time',
  'Part-Time',
  'Self-Employed',
  'Contract',
  'Student',
  'Retired',
];

function PropertyManagerTenantsView({ params }: { params: { subMenu?: string } }) {
  const { width: viewportWidth } = useWindowDimensions();
  const isMobile = viewportWidth < 768;
  const { displayName, roleLabel } = useActiveUserBadge();
  // Sub-Menu State ('Tenant Directory' | 'Tenant Documents' | 'Resident Portal')
  const [activeSubMenu, setActiveSubMenu] =
    useState<TenantSubMenu>('Tenant Directory');
  const [subMenuOpen, setSubMenuOpen] = useState(true);

  // View State ('directory' | 'addTenant')
  const [viewMode, setViewMode] = useState<'directory' | 'addTenant'>(
    'directory'
  );
  const [editingTenantId, setEditingTenantId] = useState<string | null>(null);

  // Tenants Data State
  const [tenantsList] = useTenants();
  const [assignedProperties, setAssignedProperties] = useState<
    { id: string; name: string; units: { id: string; unitNumber: string; status: string; rentAmount?: number }[] }[]
  >([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('');
  const [savingTenant, setSavingTenant] = useState(false);

  const [selectedResident, setSelectedResident] =
    useState<TenantDirectoryRecord>(INITIAL_TENANTS[0]);

  const fetchAssignedProperties = useCallback(async () => {
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/v1/properties`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setAssignedProperties(
            data.map((p: any) => {
              const rawUnits = Array.isArray(p.unitsList)
                ? p.unitsList
                : Array.isArray(p.units)
                  ? p.units
                  : [];
              return {
                id: String(p.id),
                name: String(p.name || 'Property'),
                units: rawUnits.map((u: any) => ({
                  id: String(u.id),
                  unitNumber: String(u.unitNumber || 'Unit'),
                  status: String(u.status || 'VACANT').toUpperCase(),
                  rentAmount: Number(u.rentAmount ?? u.monthlyRent ?? 0),
                })),
              };
            })
          );
        }
      }
    } catch {
      // Ignore offline fetch failure
    }
  }, []);

  const fetchTenantsFromApi = useCallback(async () => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/v1/tenants`);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          pmStore.setTenants(data);
          if (data.length > 0) {
            setSelectedResident((prev) => (prev && prev.id ? prev : data[0]));
          }
        }
      }
    } catch (err) {
      console.warn('Failed to fetch tenants from backend:', err);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => {
      void fetchTenantsFromApi();
      void fetchAssignedProperties();
    });
  }, [fetchTenantsFromApi, fetchAssignedProperties]);

  // Directory Search & Filter States (Exact Match to Image 1)
  const [searchQuery, setSearchQuery] = useState('');
  const [propertyFilter, setPropertyFilter] = useState('All Properties');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [balanceFilter, setBalanceFilter] = useState('All Balances');
  const [openFilterMenu, setOpenFilterMenu] = useState<
    'property' | 'status' | 'balance' | 'entries' | null
  >(null);
  const [entriesPerPage] = useState('10');

  // ==========================================================================
  // ADD TENANT FORM STATE (EXACT MATCH TO IMAGES 2, 3, 4, 5)
  // ==========================================================================
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [preferredName, setPreferredName] = useState('');
  const [dob, setDob] = useState('');
  const [dobPickerOpen, setDobPickerOpen] = useState(false);
  const [dobPickerYear, setDobPickerYear] = useState(1995);
  const [dobPickerMonth, setDobPickerMonth] = useState(5);
  const [dobPickerDay, setDobPickerDay] = useState(15);
  const [gender, setGender] = useState('Male');
  const [nationality, setNationality] = useState('');

  const [emailAddress, setEmailAddress] = useState('');
  const [mobilePhone, setMobilePhone] = useState('');
  const [alternatePhone, setAlternatePhone] = useState('');
  const [password, setPassword] = useState('••••••••');
  const [customLeaseStart, setCustomLeaseStart] = useState('2026-11-01');
  const [customLeaseEnd, setCustomLeaseEnd] = useState('2027-10-31');
  const [customMonthlyRent, setCustomMonthlyRent] = useState('2000');
  const [customOpeningBalance, setCustomOpeningBalance] = useState('0');
  const [showPassword, setShowPassword] = useState(false);

  // Collapsible Additional Details Toggle (Image 2 vs Images 3, 4, 5)
  const [additionalDetailsExpanded, setAdditionalDetailsExpanded] =
    useState(true);

  // Government IDs (Optional)
  const [idType, setIdType] = useState('Driver License');
  const [idNumber, setIdNumber] = useState('');

  // Emergency Contact (Optional)
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyRelation, setEmergencyRelation] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');

  // Employment Parameters (Optional)
  const [employerName, setEmployerName] = useState('');
  const [jobPosition, setJobPosition] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [employmentStatus, setEmploymentStatus] = useState('Full-Time');

  // Address History (Optional)
  const [currentAddress, setCurrentAddress] = useState('');
  const [previousAddress, setPreviousAddress] = useState('');

  // Pets & Vehicles Registry (Image 4)
  const [petsList, setPetsList] = useState<PetItem[]>([]);
  const [vehiclesList, setVehiclesList] = useState<VehicleItem[]>([]);

  // Media & Supporting Documents (Images 4 & 5)
  const [tenantPhotoFile, setTenantPhotoFile] = useState<string | undefined>(
    undefined
  );
  const [govIdScanFile, setGovIdScanFile] = useState<string | undefined>(
    undefined
  );
  const [proofOfIncomeFile, setProofOfIncomeFile] = useState<
    string | undefined
  >(undefined);

  // Form Dropdown State
  const [openFormDropdown, setOpenFormDropdown] = useState<
    'gender' | 'idType' | 'empStatus' | null
  >(null);

  // ==========================================================================
  // PART B: TENANT RESIDENT PORTAL STATE (6 Modules)
  // ==========================================================================
  const [portalTab, setPortalTab] = useState<ResidentPortalTab>('Dashboard');
  const [portalPayMode, setPortalPayMode] = useState<'full' | 'partial'>(
    'full'
  );
  const [portalPayAmount, setPortalPayAmount] = useState('5000');
  const [portalPayMethod, setPortalPayMethod] = useState<'ACH' | 'Card'>('ACH');
  const [tenantInvoicesDetail, setTenantInvoicesDetail] = useState<any[]>([]);
  const [tenantPaymentsDetail, setTenantPaymentsDetail] = useState<any[]>([]);
  const [loadingTenantFinancials, setLoadingTenantFinancials] = useState(false);

  useEffect(() => {
    if (activeSubMenu !== 'Resident Portal' || !selectedResident?.id) {
      return;
    }
    let active = true;
    (async () => {
      await Promise.resolve();
      if (!active) return;
      setLoadingTenantFinancials(true);
      try {
        const [tenantRes, invRes] = await Promise.all([
          apiFetch(`${API_BASE_URL}/api/v1/tenants/${selectedResident.id}`),
          apiFetch(`${API_BASE_URL}/api/v1/invoices`),
        ]);
        if (!active) return;
        if (tenantRes.ok) {
          const detail = await tenantRes.json();
          setTenantPaymentsDetail(Array.isArray(detail?.payments) ? detail.payments : []);
        } else {
          setTenantPaymentsDetail([]);
        }
        if (invRes.ok) {
          const allInvoices = await invRes.json();
          if (Array.isArray(allInvoices)) {
            setTenantInvoicesDetail(
              allInvoices.filter((inv: any) => inv.tenantId === selectedResident.id),
            );
          } else {
            setTenantInvoicesDetail([]);
          }
        } else {
          setTenantInvoicesDetail([]);
        }
      } catch {
        if (active) {
          setTenantPaymentsDetail([]);
          setTenantInvoicesDetail([]);
        }
      } finally {
        if (active) setLoadingTenantFinancials(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [activeSubMenu, selectedResident?.id]);

  // Resident Maintenance Tickets (loaded from backend, never fake tickets)
  const [residentTickets, setResidentTickets] = useState<
    ResidentMaintenanceTicket[]
  >([]);
  const [newTicketTitle, setNewTicketTitle] = useState('');
  const [newTicketCategory, setNewTicketCategory] = useState('Plumbing');
  const [newTicketUrgency] = useState<
    'Low' | 'Medium' | 'High' | 'Emergency'
  >('Medium');
  const [newTicketSlot, setNewTicketSlot] = useState('Morning 9 AM - 12 PM');

  // Visitor Passes & Packages
  const [visitorPasses, setVisitorPasses] = useState<
    { id: string; guestName: string; relation: string; code: string }[]
  >([]);
  const [newGuestName, setNewGuestName] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch('/api/v1/tenants/services/gate-passes');
        if (!active || !res.ok) return;
        const rows = (await res.json()) as {
          id: string;
          visitorName: string;
          purpose?: string | null;
          passCode: string;
        }[];
        if (Array.isArray(rows)) {
          setVisitorPasses(
            rows.map((r) => ({
              id: r.id,
              guestName: r.visitorName,
              relation: r.purpose || 'Authorized Visitor',
              code: r.passCode,
            })),
          );
        }
      } catch {
        // Keep empty state on error
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const [prevSubMenuParam, setPrevSubMenuParam] = useState(params.subMenu);
  if (params.subMenu !== prevSubMenuParam) {
    setPrevSubMenuParam(params.subMenu);
    if (
      params.subMenu === 'Tenant Directory' ||
      params.subMenu === 'Tenant Documents' ||
      params.subMenu === 'Resident Portal'
    ) {
      setActiveSubMenu(params.subMenu);
      setViewMode('directory');
    }
  }

  // Reset Add Tenant Form
  const resetAddTenantForm = () => {
    setEditingTenantId(null);
    setFirstName('');
    setLastName('');
    setPreferredName('');
    setDob('');
    setGender('Male');
    setNationality('');
    setEmailAddress('');
    setMobilePhone('');
    setAlternatePhone('');
    setPassword('••••••••');
    setCustomLeaseStart('2026-11-01');
    setCustomLeaseEnd('2027-10-31');
    setCustomMonthlyRent('2000');
    setCustomOpeningBalance('0');
    setSelectedPropertyId('');
    setSelectedUnitId('');
    setShowPassword(false);
    setAdditionalDetailsExpanded(true);
    setIdType('Driver License');
    setIdNumber('');
    setEmergencyName('');
    setEmergencyRelation('');
    setEmergencyPhone('');
    setEmployerName('');
    setJobPosition('');
    setMonthlyIncome('');
    setEmploymentStatus('Full-Time');
    setCurrentAddress('');
    setPreviousAddress('');
    setPetsList([]);
    setVehiclesList([]);
    setTenantPhotoFile(undefined);
    setGovIdScanFile(undefined);
    setProofOfIncomeFile(undefined);
    setOpenFormDropdown(null);
  };

  // Populate Form for Editing
  const handleEditTenant = (tenant: TenantDirectoryRecord) => {
    setEditingTenantId(tenant.id);
    setFirstName(tenant.firstName);
    setLastName(tenant.lastName);
    setPreferredName(tenant.preferredName);
    setDob(tenant.dob);
    setGender(tenant.gender);
    setNationality(tenant.nationality);
    setEmailAddress(tenant.email);
    setMobilePhone(tenant.phone);
    setAlternatePhone(tenant.alternatePhone);
    setPassword('••••••••');
    setIdType(tenant.idType);
    setIdNumber(tenant.idNumber);
    setEmergencyName(tenant.emergencyName);
    setEmergencyRelation(tenant.emergencyRelation);
    setEmergencyPhone(tenant.emergencyPhone);
    setEmployerName(tenant.employerName);
    setJobPosition(tenant.jobPosition);
    setMonthlyIncome(tenant.monthlyIncome);
    setEmploymentStatus(tenant.employmentStatus);
    setCurrentAddress(tenant.currentAddress);
    setPreviousAddress(tenant.previousAddress);
    setPetsList(tenant.pets);
    setVehiclesList(tenant.vehicles);
    setTenantPhotoFile(tenant.photoFile);
    setGovIdScanFile(tenant.govIdFile);
    setProofOfIncomeFile(tenant.incomeProofFile);
    setAdditionalDetailsExpanded(true);
    setViewMode('addTenant');
  };

  // Save Tenant (Matches Image 5 "Save Tenant" Button)
  const handleSaveTenant = async () => {
    if (savingTenant) return;
    const fName = firstName.trim();
    const lName = lastName.trim();
    if (!fName || !lName) {
      showAlert('Name Required', 'Please enter both first name and last name for the tenant.');
      return;
    }
    const full = `${fName} ${lName}`.trim();

    if (!editingTenantId && assignedProperties.length > 0 && (!selectedPropertyId || !selectedUnitId)) {
      showAlert(
        'Property & Unit Required',
        'Please select an assigned property and an available unit for this tenant.'
      );
      return;
    }

    if (!emailAddress.trim() || !mobilePhone.trim()) {
      showAlert('Email & Phone Required', 'Please enter a valid email address and phone number for the tenant.');
      return;
    }

    if (
      !editingTenantId &&
      selectedUnitId &&
      (!(Number(customMonthlyRent) > 0) || !customLeaseStart.trim() || !customLeaseEnd.trim())
    ) {
      showAlert('Lease Details Required', 'Please enter the monthly rent, lease start date and lease end date for the selected unit.');
      return;
    }

    const tenantPayload = {
      firstName: fName,
      lastName: lName,
      preferredName: preferredName.trim() || fName,
      dob: dob.trim(),
      gender,
      nationality: nationality.trim(),
      email: emailAddress.trim(),
      phone: mobilePhone.trim(),
      alternatePhone: alternatePhone.trim(),
      password: password === '••••••••' ? undefined : password,
      idType,
      idNumber: idNumber.trim(),
      emergencyName: emergencyName.trim(),
      emergencyRelation: emergencyRelation.trim(),
      emergencyPhone: emergencyPhone.trim(),
      employerName: employerName.trim(),
      jobPosition: jobPosition.trim(),
      monthlyIncome: monthlyIncome.trim(),
      employmentStatus,
      currentAddress: currentAddress.trim(),
      previousAddress: previousAddress.trim(),
      pets: petsList,
      vehicles: vehiclesList,
      ...(!editingTenantId
        ? {
            propertyId: selectedPropertyId || undefined,
            unitId: selectedUnitId || undefined,
            monthlyRent: Number(customMonthlyRent) || undefined,
            securityDeposit: Number(customMonthlyRent) || undefined,
            openingBalance: Number(customOpeningBalance) || 0,
            leaseStart: customLeaseStart.trim() || undefined,
            leaseEnd: customLeaseEnd.trim() || undefined,
          }
        : {}),
    };

    setSavingTenant(true);
    try {
      if (editingTenantId) {
        const res = await apiFetch(`${API_BASE_URL}/api/v1/tenants/${editingTenantId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tenantPayload),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => null);
          Alert.alert('Update Failed', err?.message || `Could not update tenant (${res.status})`);
          return;
        }
        await fetchTenantsFromApi();
        resetAddTenantForm();
        setViewMode('directory');
        Alert.alert('Tenant Updated', `${full}'s profile has been updated.`);
        return;
      }

      const res = await apiFetch(`${API_BASE_URL}/api/v1/tenants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tenantPayload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        Alert.alert('Create Failed', err?.message || `Could not create tenant (${res.status})`);
        return;
      }

      await Promise.all([fetchTenantsFromApi(), fetchAssignedProperties()]);
      resetAddTenantForm();
      setViewMode('directory');
      Alert.alert(
        'Tenant Onboarded',
        `${full} has been added and assigned to the selected unit.`
      );
    } catch {
      Alert.alert('Network Error', 'Failed to save tenant to backend.');
    } finally {
      setSavingTenant(false);
    }
  };

  const handleDeleteTenant = (t: TenantDirectoryRecord) => {
    const doDelete = async () => {
      try {
        const res = await apiFetch(`${API_BASE_URL}/api/v1/tenants/${t.id}`, {
          method: 'DELETE',
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = Array.isArray(data?.message)
            ? data.message[0]
            : data?.error?.message || data?.message || 'Could not delete tenant on server.';
          if (Platform.OS === 'web') {
            window.alert(String(msg));
          } else {
            Alert.alert('Delete Failed', String(msg));
          }
          return;
        }
        pmStore.deleteTenant(t.id);
        await fetchTenantsFromApi();
        if (Platform.OS === 'web') {
          window.alert(`Tenant "${t.fullName}" removed.`);
        } else {
          Alert.alert('Tenant Removed', `"${t.fullName}" has been removed.`);
        }
      } catch {
        if (Platform.OS === 'web') {
          window.alert('Could not reach server to delete tenant.');
        } else {
          Alert.alert('Network Error', 'Could not reach server to delete tenant.');
        }
      }
    };

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`Delete tenant "${t.fullName}"?`)) {
        void doDelete();
      }
      return;
    }

    Alert.alert('Delete Tenant', `Are you sure you want to delete "${t.fullName}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void doDelete() },
    ]);
  };

  // Add Pet Row (Image 4 "+ Add Pet")
  const handleAddPet = () => {
    setPetsList((prev) => [
      ...prev,
      {
        id: `pet-${Date.now()}`,
        type: 'Dog',
        breed: 'Labrador',
        name: 'Buddy',
        weight: '25 lbs',
      },
    ]);
  };

  // Add Vehicle Row (Image 4 "+ Add Vehicle")
  const handleAddVehicle = () => {
    setVehiclesList((prev) => [
      ...prev,
      {
        id: `veh-${Date.now()}`,
        make: 'Toyota',
        model: 'Camry',
        color: 'Black',
        plate: 'TX-4910B',
      },
    ]);
  };

  // Filtered Tenants for Directory
  const filteredTenants = tenantsList.filter((t) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.fullName.toLowerCase().includes(q) ||
      t.email.toLowerCase().includes(q) ||
      t.phone.toLowerCase().includes(q) ||
      t.unitNumber.toLowerCase().includes(q);
    const matchesProp =
      propertyFilter === 'All Properties' || t.property === propertyFilter;
    const matchesStatus =
      statusFilter === 'All Statuses' || t.status === statusFilter;
    const matchesBalance =
      balanceFilter === 'All Balances' ||
      (balanceFilter === 'Balance Due (> $0)' && t.balanceDue > 0) ||
      (balanceFilter === 'No Balance ($0)' && t.balanceDue === 0);

    return matchesSearch && matchesProp && matchesStatus && matchesBalance;
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      {/* ================================================================
          TOP BAR (WhatsLandlord Dark Enterprise Header)
          ================================================================ */}
      <View style={styles.topHeader}>
        <Text style={styles.headerBrand}>WhatsLandlord</Text>

        <View style={styles.topHeaderRight}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => router.push('/notifications' as any)}
          >
            <Ionicons name="notifications-outline" size={14} color="#94A3B8" />
            <View style={styles.notifDot} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.userProfileBtn}
            onPress={() => router.push('/(tabs)/more' as any)}
          >
            <View style={styles.userAvatarCircle}>
              <Ionicons name="person-outline" size={12} color="#60A5FA" />
            </View>
            <View>
              <Text style={styles.userNameText}>{displayName}</Text>
              <Text style={styles.userRoleText}>{roleLabel}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        {viewMode === 'addTenant' ? (
          /* ================================================================
             ADD TENANT FULL PAGE FORM (EXACT MATCH TO IMAGES 2, 3, 4, 5)
             ================================================================ */
          <View>
            {/* Page Title & Subtitle */}
            <View style={styles.addPageHeaderWrap}>
              <Text style={styles.pageMainTitle}>
                {editingTenantId ? 'Edit Tenant' : 'Add Tenant'}
              </Text>
              <Text style={styles.pageSubtitle}>
                Register a new tenant application account details.
              </Text>
            </View>

            {/* Main Dark Card Container */}
            <View style={styles.formMainCard}>
              {/* ------------------------------------------------------------
                  SECTION 1: PERSONAL INFORMATION (Image 2)
                 ------------------------------------------------------------ */}
              <View style={styles.sectionHeaderBlock}>
                <Text style={styles.sectionHeaderWhiteText}>
                  PERSONAL INFORMATION
                </Text>
              </View>

              {/* Row 1: FIRST NAME | LAST NAME | PREFERRED NAME */}
              <View style={styles.threeColRow}>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>FIRST NAME</Text>
                  <TextInput
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="John"
                    placeholderTextColor="#94A3B8"
                    style={styles.formInput}
                  />
                </View>

                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>LAST NAME</Text>
                  <TextInput
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="Doe"
                    placeholderTextColor="#94A3B8"
                    style={styles.formInput}
                  />
                </View>

                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>PREFERRED NAME</Text>
                  <TextInput
                    value={preferredName}
                    onChangeText={setPreferredName}
                    placeholder="Johnny"
                    placeholderTextColor="#94A3B8"
                    style={styles.formInput}
                  />
                </View>
              </View>

              {/* Row 2: DATE OF BIRTH | GENDER */}
              <View style={[styles.twoColRow, { gap: 10 }]}>
                <View style={[styles.fieldGroup, { flex: 1.1 }]}>
                  <Text style={styles.fieldLabel}>DATE OF BIRTH</Text>
                  <View style={[styles.inputWithRightIconBox, { backgroundColor: '#FFFFFF' }]}>
                    <TextInput
                      value={dob}
                      onChangeText={setDob}
                      placeholder="DD-MM-YYYY"
                      placeholderTextColor="#94A3B8"
                      style={[styles.inputWithRightIconText, { color: '#0F172A', fontWeight: '600' }]}
                    />
                    <TouchableOpacity
                      onPress={() => setDobPickerOpen(true)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      activeOpacity={0.7}
                      style={{ padding: 4 }}
                    >
                      <Ionicons
                        name="calendar"
                        size={18}
                        color="#2563EB"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={[styles.fieldGroup, { flex: 0.9 }]}>
                  <Text style={styles.fieldLabel}>GENDER</Text>
                  <TouchableOpacity
                    style={[
                      styles.selectTriggerBox,
                      openFormDropdown === 'gender' &&
                        styles.selectTriggerBoxFocused,
                    ]}
                    activeOpacity={0.85}
                    onPress={() =>
                      setOpenFormDropdown(
                        openFormDropdown === 'gender' ? null : 'gender'
                      )
                    }
                  >
                    <Text style={styles.selectTriggerText} numberOfLines={1}>
                      {gender}
                    </Text>
                    <Ionicons
                      name={
                        openFormDropdown === 'gender'
                          ? 'chevron-up'
                          : 'chevron-down'
                      }
                      size={14}
                      color="#94A3B8"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Row 2b: NATIONALITY */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>NATIONALITY</Text>
                <TextInput
                  value={nationality}
                  onChangeText={setNationality}
                  placeholder="American"
                  placeholderTextColor="#94A3B8"
                  style={styles.formInput}
                />
              </View>

              {openFormDropdown === 'gender' && (
                <View style={[styles.dropdownMenuBox, { marginBottom: 14 }]}>
                  {GENDER_OPTIONS.map((g) => {
                    const selected = gender === g;
                    return (
                      <TouchableOpacity
                        key={g}
                        style={[
                          styles.dropdownOptionRow,
                          selected && styles.dropdownOptionRowSelected,
                        ]}
                        onPress={() => {
                          setGender(g);
                          setOpenFormDropdown(null);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownOptionText,
                            selected && styles.dropdownOptionTextSelected,
                          ]}
                        >
                          {g}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {/* ------------------------------------------------------------
                  SECTION 2: CONTACT DETAILS (Image 2)
                 ------------------------------------------------------------ */}
              <View style={[styles.sectionHeaderBlock, { marginTop: 8 }]}>
                <Text style={styles.sectionHeaderWhiteText}>
                  CONTACT DETAILS
                </Text>
              </View>

              {/* Row 1: EMAIL ADDRESS | MOBILE PHONE | ALTERNATE PHONE */}
              <View style={styles.threeColRow}>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>EMAIL ADDRESS</Text>
                  <TextInput
                    value={emailAddress}
                    onChangeText={setEmailAddress}
                    placeholder="john.doe@gmail.com"
                    placeholderTextColor="#94A3B8"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.formInput}
                  />
                </View>

                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>MOBILE PHONE</Text>
                  <TextInput
                    value={mobilePhone}
                    onChangeText={setMobilePhone}
                    placeholder="(512) 555-0199"
                    placeholderTextColor="#94A3B8"
                    keyboardType="phone-pad"
                    style={styles.formInput}
                  />
                </View>

                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>ALTERNATE PHONE</Text>
                  <TextInput
                    value={alternatePhone}
                    onChangeText={setAlternatePhone}
                    placeholder="(512) 555-4321"
                    placeholderTextColor="#94A3B8"
                    keyboardType="phone-pad"
                    style={styles.formInput}
                  />
                </View>
              </View>

              {/* Row 2: PASSWORD */}
              <View style={[styles.fieldGroup, { maxWidth: 260 }]}>
                <Text style={styles.fieldLabel}>PASSWORD</Text>
                <View style={styles.inputWithRightIconBox}>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#FFFFFF"
                    style={styles.inputWithRightIconText}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword((prev) => !prev)}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={16}
                      color="#94A3B8"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* SECTION: LEASE & OCCUPANCY DETAILS */}
              <View style={[styles.sectionHeaderBlock, { marginTop: 12 }]}>
                <Text style={styles.sectionHeaderWhiteText}>
                  LEASE & OCCUPANCY DETAILS
                </Text>
              </View>

              {!editingTenantId && (
                <View style={{ marginBottom: 12, gap: 10 }}>
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>ASSIGNED PROPERTY *</Text>
                    {assignedProperties.length === 0 ? (
                      <Text style={{ fontSize: 12, color: '#64748B' }}>
                        No assigned properties found.
                      </Text>
                    ) : (
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                        {assignedProperties.map((prop) => {
                          const active = selectedPropertyId === prop.id;
                          return (
                            <TouchableOpacity
                              key={prop.id}
                              onPress={() => {
                                setSelectedPropertyId(prop.id);
                                setSelectedUnitId('');
                              }}
                              style={{
                                paddingHorizontal: 12,
                                paddingVertical: 8,
                                borderRadius: 8,
                                borderWidth: 1,
                                borderColor: active ? '#1765F5' : '#CBD5E1',
                                backgroundColor: active ? '#EFF6FF' : '#FFFFFF',
                              }}
                            >
                              <Text style={{ fontSize: 12.5, fontWeight: '600', color: active ? '#1765F5' : '#334155' }}>
                                {prop.name}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}
                  </View>

                  {!!selectedPropertyId && (
                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>AVAILABLE UNIT *</Text>
                      {(() => {
                        const prop = assignedProperties.find((p) => p.id === selectedPropertyId);
                        const units = prop?.units || [];
                        const eligibleUnits = units.filter((u) => u.status !== 'OCCUPIED');
                        if (eligibleUnits.length === 0) {
                          return (
                            <Text style={{ fontSize: 12, color: '#DC2626' }}>
                              No vacant units available under this property.
                            </Text>
                          );
                        }
                        return (
                          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                            {eligibleUnits.map((u) => {
                              const active = selectedUnitId === u.id;
                              return (
                                <TouchableOpacity
                                  key={u.id}
                                  onPress={() => {
                                    setSelectedUnitId(u.id);
                                    if (u.rentAmount && u.rentAmount > 0) {
                                      setCustomMonthlyRent(String(u.rentAmount));
                                    }
                                  }}
                                  style={{
                                    paddingHorizontal: 12,
                                    paddingVertical: 8,
                                    borderRadius: 8,
                                    borderWidth: 1,
                                    borderColor: active ? '#059669' : '#CBD5E1',
                                    backgroundColor: active ? '#ECFDF5' : '#FFFFFF',
                                  }}
                                >
                                  <Text style={{ fontSize: 12.5, fontWeight: '600', color: active ? '#059669' : '#334155' }}>
                                    Unit {u.unitNumber} ({u.status})
                                  </Text>
                                </TouchableOpacity>
                              );
                            })}
                          </View>
                        );
                      })()}
                    </View>
                  )}
                </View>
              )}

              <View style={styles.threeColRow}>
                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>LEASE START DATE</Text>
                  <TextInput
                    value={customLeaseStart}
                    onChangeText={setCustomLeaseStart}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#94A3B8"
                    style={styles.formInput}
                  />
                </View>

                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>LEASE END DATE</Text>
                  <TextInput
                    value={customLeaseEnd}
                    onChangeText={setCustomLeaseEnd}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#94A3B8"
                    style={styles.formInput}
                  />
                </View>

                <View style={[styles.fieldGroup, { flex: 1 }]}>
                  <Text style={styles.fieldLabel}>MONTHLY RENT ($)</Text>
                  <TextInput
                    value={customMonthlyRent}
                    onChangeText={setCustomMonthlyRent}
                    placeholder="2000"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    style={styles.formInput}
                  />
                </View>
              </View>

              <View style={[styles.fieldGroup, { maxWidth: 280, marginTop: 4 }]}>
                <Text style={styles.fieldLabel}>PREVIOUS OUTSTANDING BALANCE ($)</Text>
                <TextInput
                  value={customOpeningBalance}
                  onChangeText={setCustomOpeningBalance}
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  style={styles.formInput}
                />
              </View>

              {/* ------------------------------------------------------------
                  COLLAPSIBLE BAR: ADDITIONAL DETAILS (OPTIONAL) (Images 2 & 3)
                 ------------------------------------------------------------ */}
              <TouchableOpacity
                style={styles.additionalDetailsToggleCard}
                activeOpacity={0.85}
                onPress={() =>
                  setAdditionalDetailsExpanded((prev) => !prev)
                }
              >
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.additionalDetailsTitle}>
                    ADDITIONAL DETAILS (OPTIONAL)
                  </Text>
                  <Text style={styles.additionalDetailsSubtitle}>
                    Government IDs, Emergency Contacts, Employment, Address,
                    Pets, Vehicles & Documents
                  </Text>
                </View>

                <View style={styles.showHideDetailsBtn}>
                  <Text style={styles.showHideDetailsText}>
                    {additionalDetailsExpanded
                      ? 'Hide Details'
                      : 'Show Details'}
                  </Text>
                  <Ionicons
                    name={
                      additionalDetailsExpanded ? 'chevron-up' : 'chevron-down'
                    }
                    size={14}
                    color="#3B82F6"
                  />
                </View>
              </TouchableOpacity>

              {/* ------------------------------------------------------------
                  EXPANDED ADDITIONAL DETAILS CONTENT (Images 3, 4, 5)
                 ------------------------------------------------------------ */}
              {additionalDetailsExpanded && (
                <View style={{ marginTop: 18 }}>
                  {/* 1. GOVERNMENT IDS (OPTIONAL) (Image 3) */}
                  <View style={styles.sectionHeaderBlock}>
                    <Text style={styles.sectionHeaderWhiteText}>
                      GOVERNMENT IDS (OPTIONAL)
                    </Text>
                  </View>

                  <View style={styles.twoColRow}>
                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.fieldLabel}>ID TYPE</Text>
                      <TouchableOpacity
                        style={[
                          styles.selectTriggerBox,
                          openFormDropdown === 'idType' &&
                            styles.selectTriggerBoxFocused,
                        ]}
                        activeOpacity={0.85}
                        onPress={() =>
                          setOpenFormDropdown(
                            openFormDropdown === 'idType' ? null : 'idType'
                          )
                        }
                      >
                        <Text style={styles.selectTriggerText}>{idType}</Text>
                        <Ionicons
                          name={
                            openFormDropdown === 'idType'
                              ? 'chevron-up'
                              : 'chevron-down'
                          }
                          size={15}
                          color="#94A3B8"
                        />
                      </TouchableOpacity>
                    </View>

                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.fieldLabel}>ID NUMBER</Text>
                      <TextInput
                        value={idNumber}
                        onChangeText={setIdNumber}
                        placeholder="A1234567"
                        placeholderTextColor="#94A3B8"
                        style={styles.formInput}
                      />
                    </View>
                  </View>

                  {openFormDropdown === 'idType' && (
                    <View style={[styles.dropdownMenuBox, { marginBottom: 14 }]}>
                      {ID_TYPE_OPTIONS.map((opt) => {
                        const selected = idType === opt;
                        return (
                          <TouchableOpacity
                            key={opt}
                            style={[
                              styles.dropdownOptionRow,
                              selected && styles.dropdownOptionRowSelected,
                            ]}
                            onPress={() => {
                              setIdType(opt);
                              setOpenFormDropdown(null);
                            }}
                          >
                            <Text
                              style={[
                                styles.dropdownOptionText,
                                selected && styles.dropdownOptionTextSelected,
                              ]}
                            >
                              {opt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}

                  {/* 2. EMERGENCY CONTACT (OPTIONAL) (Image 3) */}
                  <View style={[styles.sectionHeaderBlock, { marginTop: 8 }]}>
                    <Text style={styles.sectionHeaderWhiteText}>
                      EMERGENCY CONTACT (OPTIONAL)
                    </Text>
                  </View>

                  <View style={styles.threeColRow}>
                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.fieldLabel}>CONTACT NAME</Text>
                      <TextInput
                        value={emergencyName}
                        onChangeText={setEmergencyName}
                        placeholder="Mary Doe"
                        placeholderTextColor="#94A3B8"
                        style={styles.formInput}
                      />
                    </View>

                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.fieldLabel}>RELATIONSHIP</Text>
                      <TextInput
                        value={emergencyRelation}
                        onChangeText={setEmergencyRelation}
                        placeholder="Spouse / Parent"
                        placeholderTextColor="#94A3B8"
                        style={styles.formInput}
                      />
                    </View>

                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.fieldLabel}>EMERGENCY PHONE</Text>
                      <TextInput
                        value={emergencyPhone}
                        onChangeText={setEmergencyPhone}
                        placeholder="(512) 555-9876"
                        placeholderTextColor="#94A3B8"
                        keyboardType="phone-pad"
                        style={styles.formInput}
                      />
                    </View>
                  </View>

                  {/* 3. EMPLOYMENT PARAMETERS (OPTIONAL) (Image 3) */}
                  <View style={[styles.sectionHeaderBlock, { marginTop: 8 }]}>
                    <Text style={styles.sectionHeaderWhiteText}>
                      EMPLOYMENT PARAMETERS (OPTIONAL)
                    </Text>
                  </View>

                  <View style={styles.twoColRow}>
                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.fieldLabel}>EMPLOYER NAME</Text>
                      <TextInput
                        value={employerName}
                        onChangeText={setEmployerName}
                        placeholder="Google Inc."
                        placeholderTextColor="#94A3B8"
                        style={styles.formInput}
                      />
                    </View>

                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.fieldLabel}>POSITION</Text>
                      <TextInput
                        value={jobPosition}
                        onChangeText={setJobPosition}
                        placeholder="Staff Engineer"
                        placeholderTextColor="#94A3B8"
                        style={styles.formInput}
                      />
                    </View>
                  </View>

                  <View style={styles.twoColRow}>
                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.fieldLabel}>MONTHLY INCOME ($)</Text>
                      <TextInput
                        value={monthlyIncome}
                        onChangeText={setMonthlyIncome}
                        placeholder="e.g. 3500"
                        placeholderTextColor="#94A3B8"
                        keyboardType="numeric"
                        style={styles.formInput}
                      />
                    </View>

                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.fieldLabel}>STATUS</Text>
                      <TouchableOpacity
                        style={[
                          styles.selectTriggerBox,
                          openFormDropdown === 'empStatus' &&
                            styles.selectTriggerBoxFocused,
                        ]}
                        activeOpacity={0.85}
                        onPress={() =>
                          setOpenFormDropdown(
                            openFormDropdown === 'empStatus'
                              ? null
                              : 'empStatus'
                          )
                        }
                      >
                        <Text style={styles.selectTriggerText}>
                          {employmentStatus}
                        </Text>
                        <Ionicons
                          name={
                            openFormDropdown === 'empStatus'
                              ? 'chevron-up'
                              : 'chevron-down'
                          }
                          size={15}
                          color="#94A3B8"
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {openFormDropdown === 'empStatus' && (
                    <View style={[styles.dropdownMenuBox, { marginBottom: 14 }]}>
                      {EMPLOYMENT_STATUS_OPTIONS.map((st) => {
                        const selected = employmentStatus === st;
                        return (
                          <TouchableOpacity
                            key={st}
                            style={[
                              styles.dropdownOptionRow,
                              selected && styles.dropdownOptionRowSelected,
                            ]}
                            onPress={() => {
                              setEmploymentStatus(st);
                              setOpenFormDropdown(null);
                            }}
                          >
                            <Text
                              style={[
                                styles.dropdownOptionText,
                                selected && styles.dropdownOptionTextSelected,
                              ]}
                            >
                              {st}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}

                  {/* 4. ADDRESS HISTORY (OPTIONAL) (Image 4) */}
                  <View style={[styles.sectionHeaderBlock, { marginTop: 8 }]}>
                    <Text style={styles.sectionHeaderWhiteText}>
                      ADDRESS HISTORY (OPTIONAL)
                    </Text>
                  </View>

                  <View style={styles.twoColRow}>
                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.fieldLabel}>CURRENT ADDRESS</Text>
                      <TextInput
                        value={currentAddress}
                        onChangeText={setCurrentAddress}
                        placeholder="789 Pine Rd, Austin, TX"
                        placeholderTextColor="#94A3B8"
                        style={styles.formInput}
                      />
                    </View>

                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.fieldLabel}>
                        PREVIOUS ADDRESS (OPTIONAL)
                      </Text>
                      <TextInput
                        value={previousAddress}
                        onChangeText={setPreviousAddress}
                        placeholder="456 Elm St, Dallas, TX"
                        placeholderTextColor="#94A3B8"
                        style={styles.formInput}
                      />
                    </View>
                  </View>

                  {/* 5. PETS REGISTRY + "+ Add Pet" Button (Image 4) */}
                  <View style={styles.registryHeaderRow}>
                    <Text style={styles.sectionHeaderWhiteText}>
                      PETS REGISTRY
                    </Text>
                    <TouchableOpacity
                      style={styles.addSmallDarkBtn}
                      activeOpacity={0.85}
                      onPress={handleAddPet}
                    >
                      <Ionicons name="add" size={14} color="#FFFFFF" />
                      <Text style={styles.addSmallDarkBtnText}>Add Pet</Text>
                    </TouchableOpacity>
                  </View>

                  {petsList.map((pet) => (
                    <View key={pet.id} style={styles.registryItemCard}>
                      <View style={styles.threeColRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.fieldLabel}>TYPE</Text>
                          <TextInput
                            value={pet.type}
                            onChangeText={(txt) =>
                              setPetsList((prev) =>
                                prev.map((p) =>
                                  p.id === pet.id ? { ...p, type: txt } : p
                                )
                              )
                            }
                            placeholder="Dog / Cat"
                            placeholderTextColor="#94A3B8"
                            style={styles.formInput}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.fieldLabel}>BREED</Text>
                          <TextInput
                            value={pet.breed}
                            onChangeText={(txt) =>
                              setPetsList((prev) =>
                                prev.map((p) =>
                                  p.id === pet.id ? { ...p, breed: txt } : p
                                )
                              )
                            }
                            placeholder="Breed"
                            placeholderTextColor="#94A3B8"
                            style={styles.formInput}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.fieldLabel}>NAME</Text>
                          <TextInput
                            value={pet.name}
                            onChangeText={(txt) =>
                              setPetsList((prev) =>
                                prev.map((p) =>
                                  p.id === pet.id ? { ...p, name: txt } : p
                                )
                              )
                            }
                            placeholder="Pet Name"
                            placeholderTextColor="#94A3B8"
                            style={styles.formInput}
                          />
                        </View>
                        <TouchableOpacity
                          style={styles.registryTrashBtn}
                          onPress={() =>
                            setPetsList((prev) =>
                              prev.filter((p) => p.id !== pet.id)
                            )
                          }
                        >
                          <Ionicons
                            name="trash-outline"
                            size={16}
                            color="#EF4444"
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}

                  {/* 6. VEHICLES REGISTRY + "+ Add Vehicle" Button (Image 4) */}
                  <View style={styles.registryHeaderRow}>
                    <Text style={styles.sectionHeaderWhiteText}>
                      VEHICLES REGISTRY
                    </Text>
                    <TouchableOpacity
                      style={styles.addSmallDarkBtn}
                      activeOpacity={0.85}
                      onPress={handleAddVehicle}
                    >
                      <Ionicons name="add" size={14} color="#FFFFFF" />
                      <Text style={styles.addSmallDarkBtnText}>
                        Add Vehicle
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {vehiclesList.map((veh) => (
                    <View key={veh.id} style={styles.registryItemCard}>
                      <View style={styles.threeColRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.fieldLabel}>MAKE & MODEL</Text>
                          <TextInput
                            value={veh.make}
                            onChangeText={(txt) =>
                              setVehiclesList((prev) =>
                                prev.map((v) =>
                                  v.id === veh.id ? { ...v, make: txt } : v
                                )
                              )
                            }
                            placeholder="Tesla Model 3"
                            placeholderTextColor="#94A3B8"
                            style={styles.formInput}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.fieldLabel}>COLOR</Text>
                          <TextInput
                            value={veh.color}
                            onChangeText={(txt) =>
                              setVehiclesList((prev) =>
                                prev.map((v) =>
                                  v.id === veh.id ? { ...v, color: txt } : v
                                )
                              )
                            }
                            placeholder="Black"
                            placeholderTextColor="#94A3B8"
                            style={styles.formInput}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.fieldLabel}>LICENSE PLATE</Text>
                          <TextInput
                            value={veh.plate}
                            onChangeText={(txt) =>
                              setVehiclesList((prev) =>
                                prev.map((v) =>
                                  v.id === veh.id ? { ...v, plate: txt } : v
                                )
                              )
                            }
                            placeholder="TX-4910B"
                            placeholderTextColor="#94A3B8"
                            style={styles.formInput}
                          />
                        </View>
                        <TouchableOpacity
                          style={styles.registryTrashBtn}
                          onPress={() =>
                            setVehiclesList((prev) =>
                              prev.filter((v) => v.id !== veh.id)
                            )
                          }
                        >
                          <Ionicons
                            name="trash-outline"
                            size={16}
                            color="#EF4444"
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}

                  {/* 7. MEDIA & ATTACHMENTS (Images 4 & 5) */}
                  <View style={[styles.sectionHeaderBlock, { marginTop: 10 }]}>
                    <Text style={styles.sectionHeaderWhiteText}>
                      MEDIA & ATTACHMENTS
                    </Text>
                  </View>

                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>
                      TENANT PHOTO{' '}
                      <Text style={{ fontWeight: '500', color: '#64748B' }}>
                        (OPTIONAL - MAX 1MB)
                      </Text>
                    </Text>

                    <TouchableOpacity
                      style={[
                        styles.dashedUploadBox,
                        tenantPhotoFile && styles.dashedUploadBoxActive,
                      ]}
                      activeOpacity={0.85}
                      onPress={() => {
                        setTenantPhotoFile('tenant_profile_photo.png');
                        Alert.alert(
                          'Tenant Photo Attached',
                          'Selected file: tenant_profile_photo.png (0.4 MB)'
                        );
                      }}
                    >
                      <Ionicons
                        name="cloud-upload-outline"
                        size={28}
                        color="#64748B"
                      />
                      <Text style={styles.uploadMainText}>
                        Drag & drop your file here, or{' '}
                        <Text style={styles.uploadBrowseLink}>browse</Text>
                      </Text>
                      <Text style={styles.uploadSubText}>
                        {tenantPhotoFile
                          ? `✓ Attached: ${tenantPhotoFile}`
                          : 'Supports PDF, DOCX, PNG, JPG (Max 1MB)'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* 8. SUPPORTING DOCUMENTS (Image 5) */}
                  <View style={[styles.sectionHeaderBlock, { marginTop: 10 }]}>
                    <Text style={styles.sectionHeaderWhiteText}>
                      SUPPORTING DOCUMENTS
                    </Text>
                  </View>

                  <View style={styles.twoColRow}>
                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.fieldLabel}>GOVERNMENT ID SCAN</Text>
                      <TouchableOpacity
                        style={[
                          styles.dashedUploadBox,
                          govIdScanFile && styles.dashedUploadBoxActive,
                        ]}
                        activeOpacity={0.85}
                        onPress={() => {
                          setGovIdScanFile('driver_license_scan.pdf');
                          Alert.alert(
                            'Government ID Attached',
                            'Selected file: driver_license_scan.pdf (1.2 MB)'
                          );
                        }}
                      >
                        <Ionicons
                          name="cloud-upload-outline"
                          size={26}
                          color="#64748B"
                        />
                        <Text style={styles.uploadMainText}>
                          Drag & drop your file here, or{' '}
                          <Text style={styles.uploadBrowseLink}>browse</Text>
                        </Text>
                        <Text style={styles.uploadSubText}>
                          {govIdScanFile
                            ? `✓ Attached: ${govIdScanFile}`
                            : 'Supports PDF, DOCX, PNG, JPG (Max 10MB)'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.fieldLabel}>PROOF OF INCOME</Text>
                      <TouchableOpacity
                        style={[
                          styles.dashedUploadBox,
                          styles.dashedUploadBoxBlueHighlight,
                          proofOfIncomeFile && styles.dashedUploadBoxActive,
                        ]}
                        activeOpacity={0.85}
                        onPress={() => {
                          setProofOfIncomeFile('employment_paystub.pdf');
                          Alert.alert(
                            'Proof of Income Attached',
                            'Selected file: employment_paystub.pdf (0.9 MB)'
                          );
                        }}
                      >
                        <Ionicons
                          name="cloud-upload-outline"
                          size={26}
                          color="#64748B"
                        />
                        <Text style={styles.uploadMainText}>
                          Drag & drop your file here, or{' '}
                          <Text style={styles.uploadBrowseLink}>browse</Text>
                        </Text>
                        <Text style={styles.uploadSubText}>
                          {proofOfIncomeFile
                            ? `✓ Attached: ${proofOfIncomeFile}`
                            : 'Supports PDF, DOCX, PNG, JPG (Max 10MB)'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              )}

              {/* ------------------------------------------------------------
                  FOOTER BAR: ← Back | Save Tenant (Image 5)
                 ------------------------------------------------------------ */}
              <View style={styles.formFooterRow}>
                <TouchableOpacity
                  style={styles.backTextBtn}
                  onPress={() => {
                    resetAddTenantForm();
                    setViewMode('directory');
                  }}
                >
                  <Ionicons name="arrow-back" size={15} color="#F8FAFC" />
                  <Text style={styles.backTextBtnLabel}>Back</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.saveTenantBlueBtn}
                  activeOpacity={0.85}
                  onPress={handleSaveTenant}
                >
                  <Text style={styles.saveTenantBlueBtnText}>Save Tenant</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : (
          /* ================================================================
             MAIN TENANTS SUB-MENU TREE + CONTENT VIEWS
             ================================================================ */
          <>
            {/* Sidebar Sub-Menu Card (Matches Image 1: Tenants -> Tenant Directory | Tenant Documents + Resident Portal) */}
            <View style={styles.subMenuCard}>
              <TouchableOpacity
                style={styles.tenantsMainMenuBtn}
                activeOpacity={0.85}
                onPress={() => setSubMenuOpen((prev) => !prev)}
              >
                <View style={styles.tenantsMainMenuLeft}>
                  <Ionicons name="people-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.tenantsMainMenuTitle}>Tenants</Text>
                </View>
                <Ionicons
                  name={subMenuOpen ? 'chevron-down' : 'chevron-forward'}
                  size={18}
                  color="#FFFFFF"
                />
              </TouchableOpacity>

              {subMenuOpen && (
                <View style={styles.subMenuTreeContainer}>
                  {(
                    [
                      'Tenant Directory',
                      'Tenant Documents',
                      'Resident Portal',
                    ] as TenantSubMenu[]
                  ).map((sub) => {
                    const isActive = activeSubMenu === sub;
                    return (
                      <TouchableOpacity
                        key={sub}
                        style={[
                          styles.subMenuTreeItem,
                          isActive && styles.subMenuTreeItemActive,
                        ]}
                        activeOpacity={0.8}
                        onPress={() => setActiveSubMenu(sub)}
                      >
                        <Text
                          style={[
                            styles.subMenuTreeText,
                            isActive && styles.subMenuTreeTextActive,
                          ]}
                        >
                          {sub === 'Resident Portal'
                            ? 'Resident Portal (Tenant App View)'
                            : sub}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            {/* ==============================================================
                SUB-MENU 1: TENANT DIRECTORY (EXACT MATCH TO IMAGE 1)
                ============================================================== */}
            {activeSubMenu === 'Tenant Directory' && (
              <View style={{ gap: 14 }}>
                {/* Page Header Row: Tenant Directory + "+ Add Tenant" Button */}
                <View style={styles.pageHeaderRow}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.pageMainTitle}>Tenant Directory</Text>
                    <Text style={styles.pageSubtitle}>
                      Verify occupant contact channels, active lease alignments,
                      and rent balances.
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.addTenantBlueBtn}
                    activeOpacity={0.85}
                    onPress={() => {
                      resetAddTenantForm();
                      setViewMode('addTenant');
                    }}
                  >
                    <Ionicons name="add" size={16} color="#FFFFFF" />
                    <Text style={styles.addTenantBlueBtnText}>Add Tenant</Text>
                  </TouchableOpacity>
                </View>

                {/* TOTAL: 2 RESIDENTS + Export CSV Row (Exact Match to Image 1) */}
                <View style={styles.totalAndExportRow}>
                  <Text style={styles.totalResidentsLabel}>
                    TOTAL: {filteredTenants.length} RESIDENTS
                  </Text>

                  <TouchableOpacity
                    style={styles.exportCsvDarkBtn}
                    activeOpacity={0.85}
                    onPress={() => {
                      if (filteredTenants.length === 0) {
                        Alert.alert('Export CSV', 'No resident records to export.');
                        return;
                      }
                      const esc = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
                      const headers = ['Name', 'Email', 'Phone', 'Property', 'Unit', 'Status', 'Balance Due'];
                      const rows = filteredTenants.map((t: any) => [
                        esc(t.fullName || t.preferredName || `${t.firstName || ''} ${t.lastName || ''}`.trim()),
                        esc(t.email || ''),
                        esc(t.phone || ''),
                        esc(t.property || ''),
                        esc(t.unit || ''),
                        esc(t.status || ''),
                        esc(t.balanceDue ?? 0),
                      ].join(','));
                      const csv = [headers.join(','), ...rows].join('\r\n');
                      if (Platform.OS === 'web' && typeof document !== 'undefined') {
                        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.setAttribute('download', 'tenants_directory.csv');
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        URL.revokeObjectURL(url);
                      } else {
                        Alert.alert('Export CSV', `Prepared ${filteredTenants.length} resident records.`);
                      }
                    }}
                  >
                    <Ionicons
                      name="download-outline"
                      size={14}
                      color="#F8FAFC"
                    />
                    <Text style={styles.exportCsvDarkBtnText}>Export CSV</Text>
                  </TouchableOpacity>
                </View>

                {/* Search & Filter Bar Card (Exact Match to Image 1) */}
                <View style={styles.filterContainerCard}>
                  <View style={styles.searchInputBox}>
                    <Ionicons name="search-outline" size={16} color="#64748B" />
                    <TextInput
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      placeholder="Search tenants by name or email..."
                      placeholderTextColor="#94A3B8"
                      style={styles.searchInputText}
                    />
                  </View>

                  {/* 3 Filter Dropdowns + Unfilter Button */}
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterPillsScrollRow}
                  >
                    {/* 1. All Properties ▾ */}
                    <TouchableOpacity
                      style={[
                        styles.filterDropdownPill,
                        openFilterMenu === 'property' &&
                          styles.selectTriggerBoxFocused,
                      ]}
                      onPress={() =>
                        setOpenFilterMenu(
                          openFilterMenu === 'property' ? null : 'property'
                        )
                      }
                    >
                      <Text style={styles.filterDropdownPillText}>
                        {propertyFilter}
                      </Text>
                      <Ionicons name="chevron-down" size={13} color="#94A3B8" />
                    </TouchableOpacity>

                    {/* 2. All Statuses ▾ */}
                    <TouchableOpacity
                      style={[
                        styles.filterDropdownPill,
                        openFilterMenu === 'status' &&
                          styles.selectTriggerBoxFocused,
                      ]}
                      onPress={() =>
                        setOpenFilterMenu(
                          openFilterMenu === 'status' ? null : 'status'
                        )
                      }
                    >
                      <Text style={styles.filterDropdownPillText}>
                        {statusFilter}
                      </Text>
                      <Ionicons name="chevron-down" size={13} color="#94A3B8" />
                    </TouchableOpacity>

                    {/* 3. All Balances ▾ */}
                    <TouchableOpacity
                      style={[
                        styles.filterDropdownPill,
                        openFilterMenu === 'balance' &&
                          styles.selectTriggerBoxFocused,
                      ]}
                      onPress={() =>
                        setOpenFilterMenu(
                          openFilterMenu === 'balance' ? null : 'balance'
                        )
                      }
                    >
                      <Text style={styles.filterDropdownPillText}>
                        {balanceFilter}
                      </Text>
                      <Ionicons name="chevron-down" size={13} color="#94A3B8" />
                    </TouchableOpacity>

                    {/* 4. ↻ Unfilter */}
                    <TouchableOpacity
                      style={styles.unfilterBtn}
                      onPress={() => {
                        setSearchQuery('');
                        setPropertyFilter('All Properties');
                        setStatusFilter('All Statuses');
                        setBalanceFilter('All Balances');
                        setOpenFilterMenu(null);
                      }}
                    >
                      <Ionicons
                        name="refresh-outline"
                        size={14}
                        color="#F8FAFC"
                      />
                      <Text style={styles.unfilterBtnText}>Unfilter</Text>
                    </TouchableOpacity>
                  </ScrollView>

                  {/* Active Filter Dropdown Menu */}
                  {openFilterMenu === 'property' && (
                    <View style={[styles.dropdownMenuBox, { marginTop: 10 }]}>
                      {PROPERTY_FILTER_OPTIONS.map((opt) => {
                        const selected = propertyFilter === opt;
                        return (
                          <TouchableOpacity
                            key={opt}
                            style={[
                              styles.dropdownOptionRow,
                              selected && styles.dropdownOptionRowSelected,
                            ]}
                            onPress={() => {
                              setPropertyFilter(opt);
                              setOpenFilterMenu(null);
                            }}
                          >
                            <Text
                              style={[
                                styles.dropdownOptionText,
                                selected && styles.dropdownOptionTextSelected,
                              ]}
                            >
                              {opt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}

                  {openFilterMenu === 'status' && (
                    <View style={[styles.dropdownMenuBox, { marginTop: 10 }]}>
                      {STATUS_FILTER_OPTIONS.map((opt) => {
                        const selected = statusFilter === opt;
                        return (
                          <TouchableOpacity
                            key={opt}
                            style={[
                              styles.dropdownOptionRow,
                              selected && styles.dropdownOptionRowSelected,
                            ]}
                            onPress={() => {
                              setStatusFilter(opt);
                              setOpenFilterMenu(null);
                            }}
                          >
                            <Text
                              style={[
                                styles.dropdownOptionText,
                                selected && styles.dropdownOptionTextSelected,
                              ]}
                            >
                              {opt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}

                  {openFilterMenu === 'balance' && (
                    <View style={[styles.dropdownMenuBox, { marginTop: 10 }]}>
                      {BALANCE_FILTER_OPTIONS.map((opt) => {
                        const selected = balanceFilter === opt;
                        return (
                          <TouchableOpacity
                            key={opt}
                            style={[
                              styles.dropdownOptionRow,
                              selected && styles.dropdownOptionRowSelected,
                            ]}
                            onPress={() => {
                              setBalanceFilter(opt);
                              setOpenFilterMenu(null);
                            }}
                          >
                            <Text
                              style={[
                                styles.dropdownOptionText,
                                selected && styles.dropdownOptionTextSelected,
                              ]}
                            >
                              {opt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>

                {/* Right-aligned Columns Button (Matches Image 1) */}
                <View style={styles.columnsBtnRow}>
                  <TouchableOpacity
                    style={styles.columnsDarkBtn}
                    onPress={() =>
                      Alert.alert(
                        'Table Columns',
                        'All 9 columns visible: Avatar, Tenant Name, Email, Phone, Property, Unit #, Balance Due, Status, Actions.'
                      )
                    }
                  >
                    <Ionicons name="eye-off-outline" size={14} color="#CBD5E1" />
                    <Text style={styles.columnsDarkBtnText}>Columns</Text>
                  </TouchableOpacity>
                </View>

                {/* Data Table (Exact Match to Image 1) */}
                {isMobile ? (
                  <View style={styles.mobileCardsList}>
                    {filteredTenants.map((t) => (
                      <View key={t.id} style={styles.mobileCard}>
                        <View style={styles.mobileCardHeader}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                            <View style={[styles.avatarCircle, { backgroundColor: t.avatarBg }]}>
                              <Text style={styles.avatarInitialsText}>{t.initials}</Text>
                            </View>
                            <View style={{ flex: 1, minWidth: 0 }}>
                              <Text style={styles.tdBoldWhite} numberOfLines={1}>{t.fullName}</Text>
                              <Text style={styles.tdRegularText} numberOfLines={1}>{t.email}</Text>
                            </View>
                          </View>
                          <View
                            style={
                              t.status === 'Active'
                                ? styles.activeGreenBadge
                                : t.status === 'Pending'
                                ? styles.pendingAmberBadge
                                : styles.evictedRedBadge
                            }
                          >
                            <Text
                              style={
                                t.status === 'Active'
                                  ? styles.activeGreenBadgeText
                                  : t.status === 'Pending'
                                  ? styles.pendingAmberBadgeText
                                  : styles.evictedRedBadgeText
                              }
                            >
                              {t.status}
                            </Text>
                          </View>
                        </View>
                        <View style={styles.mobileCardMetaRow}>
                          <Text style={styles.tdRegularText}>{t.property} · Unit {t.unitNumber}</Text>
                          <Text style={[styles.tdRedBalanceText, t.balanceDue === 0 && { color: '#10B981' }]}>
                            {formatCurrency(t.balanceDue)}
                          </Text>
                        </View>
                        <Text style={styles.tdRegularText}>Phone: {t.phone}</Text>
                        <View style={styles.mobileCardActions}>
                          <TouchableOpacity
                            style={styles.mobileCardIconBtn}
                            onPress={() => {
                              setSelectedResident(t);
                              setPortalPayAmount(String(t.balanceDue || t.monthlyRent));
                              setActiveSubMenu('Resident Portal');
                            }}
                          >
                            <Ionicons name="eye-outline" size={16} color="#94A3B8" />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.mobileCardIconBtn}
                            onPress={() => handleEditTenant(t)}
                          >
                            <Ionicons name="create-outline" size={16} color="#94A3B8" />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.mobileCardIconBtn}
                            onPress={() => handleDeleteTenant(t)}
                          >
                            <Ionicons name="trash-outline" size={16} color="#94A3B8" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                <View style={styles.tableWrapperCard}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                    <View>
                      {/* Table Header Row */}
                      <View style={styles.tableHeaderRow}>
                        <Text style={[styles.thCell, { width: 70 }]}>
                          AVATAR
                        </Text>
                        <Text style={[styles.thCell, { width: 150 }]}>
                          TENANT NAME ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 150 }]}>
                          EMAIL ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 120 }]}>
                          PHONE ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 110 }]}>
                          PROPERTY ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 90 }]}>
                          UNIT # ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 115 }]}>
                          BALANCE DUE
                        </Text>
                        <Text style={[styles.thCell, { width: 100 }]}>
                          STATUS ↕
                        </Text>
                        <Text style={[styles.thCell, { width: 115 }]}>
                          ACTIONS
                        </Text>
                      </View>

                      {/* Table Data Rows */}
                      {filteredTenants.map((t) => (
                        <View key={t.id} style={styles.tableDataRow}>
                          {/* AVATAR */}
                          <View style={[styles.tdCell, { width: 70 }]}>
                            <View
                              style={[
                                styles.avatarCircle,
                                { backgroundColor: t.avatarBg },
                              ]}
                            >
                              <Text style={styles.avatarInitialsText}>
                                {t.initials}
                              </Text>
                            </View>
                          </View>

                          {/* TENANT NAME */}
                          <View style={[styles.tdCell, { width: 150 }]}>
                            <Text style={styles.tdBoldWhite}>{t.fullName}</Text>
                          </View>

                          {/* EMAIL */}
                          <View style={[styles.tdCell, { width: 150 }]}>
                            <Text style={styles.tdRegularText}>{t.email}</Text>
                          </View>

                          {/* PHONE */}
                          <View style={[styles.tdCell, { width: 120 }]}>
                            <Text style={styles.tdRegularText}>{t.phone}</Text>
                          </View>

                          {/* PROPERTY */}
                          <View style={[styles.tdCell, { width: 110 }]}>
                            <Text style={styles.tdRegularText}>
                              {t.property}
                            </Text>
                          </View>

                          {/* UNIT # */}
                          <View style={[styles.tdCell, { width: 90 }]}>
                            <Text style={styles.tdRegularText}>
                              {t.unitNumber}
                            </Text>
                          </View>

                          {/* BALANCE DUE */}
                          <View style={[styles.tdCell, { width: 115 }]}>
                            <Text
                              style={[
                                styles.tdRedBalanceText,
                                t.balanceDue === 0 && { color: '#10B981' },
                              ]}
                            >
                              {formatCurrency(t.balanceDue)}
                            </Text>
                          </View>

                          {/* STATUS */}
                          <View style={[styles.tdCell, { width: 100 }]}>
                            <View
                              style={
                                t.status === 'Active'
                                  ? styles.activeGreenBadge
                                  : t.status === 'Pending'
                                  ? styles.pendingAmberBadge
                                  : styles.evictedRedBadge
                              }
                            >
                              <Text
                                style={
                                  t.status === 'Active'
                                    ? styles.activeGreenBadgeText
                                    : t.status === 'Pending'
                                    ? styles.pendingAmberBadgeText
                                    : styles.evictedRedBadgeText
                                }
                              >
                                {t.status}
                              </Text>
                            </View>
                          </View>

                          {/* ACTIONS: 👁️ (View / Open Resident Portal) | 📝 (Edit) | 🗑️ (Delete) */}
                          <View
                            style={[
                              styles.tdCell,
                              {
                                width: 115,
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 14,
                              },
                            ]}
                          >
                            <TouchableOpacity
                              onPress={() => {
                                setSelectedResident(t);
                                setPortalPayAmount(String(t.balanceDue || t.monthlyRent));
                                setActiveSubMenu('Resident Portal');
                              }}
                            >
                              <Ionicons
                                name="eye-outline"
                                size={16}
                                color="#94A3B8"
                              />
                            </TouchableOpacity>

                            <TouchableOpacity
                              onPress={() => handleEditTenant(t)}
                            >
                              <Ionicons
                                name="create-outline"
                                size={16}
                                color="#94A3B8"
                              />
                            </TouchableOpacity>

                            <TouchableOpacity
                              onPress={() => handleDeleteTenant(t)}
                            >
                              <Ionicons
                                name="trash-outline"
                                size={16}
                                color="#94A3B8"
                              />
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))}
                    </View>
                  </ScrollView>
                </View>
                )}

                {/* Pagination Footer Row (Exact Match to Image 1: Show [10 ▾] entries | Page 1 of 1 [Previous] [Next]) */}
                <View style={styles.paginationFooterRow}>
                  <View style={styles.showEntriesLeftRow}>
                    <Text style={styles.paginationMutedText}>Show</Text>
                    <TouchableOpacity
                      style={styles.entriesSelectBox}
                      onPress={() =>
                        setOpenFilterMenu(
                          openFilterMenu === 'entries' ? null : 'entries'
                        )
                      }
                    >
                      <Text style={styles.entriesSelectText}>
                        {entriesPerPage}
                      </Text>
                      <Ionicons name="chevron-down" size={12} color="#94A3B8" />
                    </TouchableOpacity>
                    <Text style={styles.paginationMutedText}>entries</Text>
                  </View>

                  <View style={styles.paginationRightRow}>
                    <Text style={styles.paginationMutedText}>
                      Page <Text style={{ color: '#142544', fontWeight: '800' }}>1</Text> of{' '}
                      <Text style={{ color: '#142544', fontWeight: '800' }}>1</Text>
                    </Text>

                    <TouchableOpacity style={styles.pageNavBtn}>
                      <Text style={styles.pageNavBtnText}>Previous</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.pageNavBtn}>
                      <Text style={styles.pageNavBtnText}>Next</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}

            {/* ==============================================================
                SUB-MENU 2: TENANT DOCUMENTS (Sidebar Item 2 in Image 1)
                ============================================================== */}
            {activeSubMenu === 'Tenant Documents' && (
              <View style={{ gap: 14 }}>
                <View style={styles.pageHeaderRow}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.pageMainTitle}>Tenant Documents</Text>
                    <Text style={styles.pageSubtitle}>
                      Verified Government IDs, Proof of Income paystubs, and
                      signed Lease Agreements across residents.
                    </Text>
                  </View>
                </View>

                <View style={styles.tableWrapperCard}>
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.thCell, { flex: 1.4 }]}>
                      DOCUMENT FILE ↕
                    </Text>
                    <Text style={[styles.thCell, { flex: 1 }]}>TENANT ↕</Text>
                    <Text style={[styles.thCell, { flex: 1 }]}>CATEGORY ↕</Text>
                    <Text style={[styles.thCell, { width: 90 }]}>ACTION</Text>
                  </View>

                  {tenantsList.map((t) => (
                    <View key={t.id} style={styles.tableDataRow}>
                      <View style={[styles.tdCell, { flex: 1.4 }]}>
                        <Text style={styles.tdBoldWhite}>
                          {t.govIdFile || 'rental_agreement_signed.pdf'}
                        </Text>
                      </View>
                      <View style={[styles.tdCell, { flex: 1 }]}>
                        <Text style={styles.tdRegularText}>{t.fullName}</Text>
                      </View>
                      <View style={[styles.tdCell, { flex: 1 }]}>
                        <Text style={styles.tdRegularText}>{t.idType}</Text>
                      </View>
                      <View style={[styles.tdCell, { width: 90 }]}>
                        <TouchableOpacity
                          style={styles.downloadSmallBtn}
                          onPress={() =>
                            Alert.alert(
                              'Document Downloaded',
                              `Downloaded ${t.govIdFile || 'document.pdf'} for ${t.fullName}.`
                            )
                          }
                        >
                          <Ionicons
                            name="download-outline"
                            size={13}
                            color="#3B82F6"
                          />
                          <Text style={styles.downloadSmallBtnText}>PDF</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* ==============================================================
                SUB-MENU 3: PART B — TENANT RESIDENT PORTAL EXPERIENCE
                (1. Dashboard, 2. Pay Rent, 3. My Lease, 4. Maintenance, 5. Services)
                ============================================================== */}
            {activeSubMenu === 'Resident Portal' && !selectedResident && (
              <View style={styles.formMainCard}>
                <Text style={styles.sectionHeaderWhiteText}>
                  No resident found. Please add a tenant in Tenant Directory first.
                </Text>
              </View>
            )}
            {activeSubMenu === 'Resident Portal' && selectedResident && (
              <View style={{ gap: 14 }}>
                {/* Resident Portal Banner */}
                <View style={styles.residentPortalBanner}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.residentPortalBadgeText}>
                      RESIDENT SMART LIVING PORTAL
                    </Text>
                    <Text style={styles.residentPortalMainTitle}>
                      {selectedResident.fullName}
                    </Text>
                    <Text style={styles.residentPortalSubText}>
                      {selectedResident.property} • Unit{' '}
                      {selectedResident.unitNumber} ({selectedResident.email})
                    </Text>
                  </View>

                  {/* Switch Resident */}
                  <TouchableOpacity
                    style={styles.switchResidentBtn}
                    onPress={() => {
                      const nextIdx =
                        (tenantsList.findIndex(
                          (x) => x.id === selectedResident.id
                        ) +
                          1) %
                        tenantsList.length;
                      setSelectedResident(tenantsList[nextIdx]);
                    }}
                  >
                    <Ionicons
                      name="swap-horizontal-outline"
                      size={14}
                      color="#38BDF8"
                    />
                    <Text style={styles.switchResidentBtnText}>
                      Switch Resident
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* 6 Resident Portal Module Tabs */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}
                >
                  {(
                    [
                      'Dashboard',
                      'Pay Rent',
                      'My Lease',
                      'Maintenance',
                      'Services',
                    ] as ResidentPortalTab[]
                  ).map((tab) => {
                    const active = portalTab === tab;
                    return (
                      <TouchableOpacity
                        key={tab}
                        style={[
                          styles.portalNavPill,
                          active && styles.portalNavPillActive,
                        ]}
                        onPress={() => setPortalTab(tab)}
                      >
                        <Text
                          style={[
                            styles.portalNavPillText,
                            active && styles.portalNavPillTextActive,
                          ]}
                        >
                          {tab}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                {/* 1. TENANT DASHBOARD (Ghar ka Control Center) */}
                {portalTab === 'Dashboard' && (
                  <View style={{ gap: 12 }}>
                    {/* Urgent Notice Popup Banner */}
                    <View style={styles.urgentNoticeBanner}>
                      <Ionicons
                        name="megaphone-outline"
                        size={18}
                        color="#F59E0B"
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.urgentNoticeTitle}>
                          Building Notice: Annual Fire Alarm Inspection
                        </Text>
                        <Text style={styles.urgentNoticeBody}>
                          Scheduled for Friday 10:00 AM – 12:00 PM across all
                          floors at {selectedResident.property}.
                        </Text>
                      </View>
                    </View>

                    {/* Rent Snapshot KPI Grid */}
                    <View style={styles.twoColRow}>
                      <View style={styles.portalStatCard}>
                        <Text style={styles.fieldLabel}>
                          CURRENT MONTHLY RENT
                        </Text>
                        <Text style={styles.portalStatValue}>
                          {formatCurrency(selectedResident.monthlyRent)}
                        </Text>
                        <Text style={styles.portalStatSub}>
                          Next Due: 1st Nov (4 Days left)
                        </Text>
                      </View>

                      <View style={styles.portalStatCard}>
                        <Text style={styles.fieldLabel}>
                          OUTSTANDING BALANCE
                        </Text>
                        <Text
                          style={[
                            styles.portalStatValue,
                            {
                              color:
                                selectedResident.balanceDue > 0
                                  ? '#EF4444'
                                  : '#10B981',
                            },
                          ]}
                        >
                          {formatCurrency(selectedResident.balanceDue)}
                        </Text>
                        <TouchableOpacity
                          onPress={() => setPortalTab('Pay Rent')}
                        >
                          <Text
                            style={{
                              color: '#3B82F6',
                              fontSize: 11,
                              fontWeight: '800',
                              marginTop: 4,
                            }}
                          >
                            Pay Balance Now →
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Real Backend Invoice-Wise & Payment Receipt History */}
                    <View style={styles.formMainCard}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={styles.sectionHeaderWhiteText}>
                          INVOICE-WISE BALANCE & PAYMENT HISTORY
                        </Text>
                        <Text style={styles.tdRegularText}>
                          Deposit Held: {formatCurrency(selectedResident.securityDeposit)}
                        </Text>
                      </View>
                      {loadingTenantFinancials ? (
                        <Text style={[styles.tdRegularText, { marginTop: 10 }]}>
                          Loading financial records...
                        </Text>
                      ) : tenantInvoicesDetail.length === 0 ? (
                        <Text style={[styles.tdRegularText, { marginTop: 10 }]}>
                          No backend invoices recorded for this tenant yet.
                        </Text>
                      ) : (
                        <View style={{ marginTop: 10, gap: 8 }}>
                          {tenantInvoicesDetail.map((inv: any) => (
                            <View
                              key={inv.id}
                              style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                paddingVertical: 8,
                                borderBottomWidth: 1,
                                borderBottomColor: '#E2E8F0',
                              }}
                            >
                              <View style={{ flex: 1 }}>
                                <Text style={styles.tdBoldWhite}>
                                  {inv.invoiceNo} • Due {String(inv.dueDate || '').slice(0, 10)}
                                </Text>
                                <Text style={styles.tdRegularText}>
                                  Total {formatCurrency(Number(inv.amount || 0))} • Paid {formatCurrency(Number(inv.paidAmount || 0))}
                                </Text>
                              </View>
                              <View style={{ alignItems: 'flex-end' }}>
                                <Text
                                  style={[
                                    styles.tdBoldWhite,
                                    Number(inv.balanceDue || 0) > 0 && { color: '#EF4444' },
                                  ]}
                                >
                                  Due: {formatCurrency(Number(inv.balanceDue ?? 0))}
                                </Text>
                                <Text style={styles.tdRegularText}>{String(inv.status || 'PENDING')}</Text>
                              </View>
                            </View>
                          ))}
                        </View>
                      )}

                      <Text style={[styles.sectionHeaderWhiteText, { marginTop: 14 }]}>
                        PAYMENT RECEIPTS & TRANSACTIONS
                      </Text>
                      {tenantPaymentsDetail.length === 0 ? (
                        <Text style={[styles.tdRegularText, { marginTop: 8 }]}>
                          No payment receipts recorded yet.
                        </Text>
                      ) : (
                        <View style={{ marginTop: 8, gap: 6 }}>
                          {tenantPaymentsDetail.map((pay: any) => (
                            <View
                              key={pay.id}
                              style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                paddingVertical: 6,
                                borderBottomWidth: 1,
                                borderBottomColor: '#E2E8F0',
                              }}
                            >
                              <View>
                                <Text style={styles.tdBoldWhite}>
                                  {pay.referenceNo || pay.id} • {pay.method}
                                </Text>
                                <Text style={styles.tdRegularText}>
                                  {String(pay.paidDate || '').slice(0, 10)} • {pay.status}
                                </Text>
                              </View>
                              <Text style={[styles.tdBoldWhite, { color: '#10B981' }]}>
                                {formatCurrency(Number(pay.amount || 0))}
                              </Text>
                            </View>
                          ))}
                        </View>
                      )}
                    </View>

                    {/* Live 3-Stage Maintenance Tracker */}
                    <View style={styles.formMainCard}>
                      <Text style={styles.sectionHeaderWhiteText}>
                        LIVE MAINTENANCE PROGRESS TRACKER
                      </Text>
                      {residentTickets.map((tkt) => (
                        <View key={tkt.id} style={{ marginTop: 10, gap: 8 }}>
                          <Text style={styles.tdBoldWhite}>
                            {tkt.id}: {tkt.title} ({tkt.technician})
                          </Text>
                          <View style={styles.threeStageRow}>
                            {[
                              { step: 1, label: '1. Submitted' },
                              { step: 2, label: '2. In-Progress' },
                              { step: 3, label: '3. Resolved' },
                            ].map((st) => {
                              const done = tkt.stage >= st.step;
                              return (
                                <TouchableOpacity
                                  key={st.step}
                                  style={[
                                    styles.stagePillBox,
                                    done && styles.stagePillBoxDone,
                                  ]}
                                  onPress={() =>
                                    setResidentTickets((prev) =>
                                      prev.map((x) =>
                                        x.id === tkt.id
                                          ? {
                                              ...x,
                                              stage: st.step as 1 | 2 | 3,
                                            }
                                          : x
                                      )
                                    )
                                  }
                                >
                                  <Text
                                    style={[
                                      styles.stagePillText,
                                      done && styles.stagePillTextDone,
                                    ]}
                                  >
                                    {st.label}
                                  </Text>
                                </TouchableOpacity>
                              );
                            })}
                          </View>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {/* 2. PAY RENT MODULE */}
                {portalTab === 'Pay Rent' && (
                  <View style={styles.formMainCard}>
                    <Text style={styles.sectionHeaderWhiteText}>
                      PAY RENT ONLINE (ACH DIRECT / CARDS + WHATSAPP RECEIPT)
                    </Text>
                    <Text style={[styles.pageSubtitle, { marginBottom: 12 }]}>
                      Current Balance Due: $
                      {selectedResident.balanceDue.toLocaleString()}
                    </Text>

                    <View style={[styles.twoColRow, { marginBottom: 12 }]}>
                      <TouchableOpacity
                        style={[
                          styles.portalNavPill,
                          { flex: 1, alignItems: 'center' },
                          portalPayMode === 'full' &&
                            styles.portalNavPillActive,
                        ]}
                        onPress={() => {
                          setPortalPayMode('full');
                          setPortalPayAmount(
                            String(
                              selectedResident.balanceDue ||
                                selectedResident.monthlyRent
                            )
                          );
                        }}
                      >
                        <Text
                          style={[
                            styles.portalNavPillText,
                            portalPayMode === 'full' && styles.portalNavPillTextActive,
                          ]}
                        >
                          Pay Full Balance
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.portalNavPill,
                          { flex: 1, alignItems: 'center' },
                          portalPayMode === 'partial' &&
                            styles.portalNavPillActive,
                        ]}
                        onPress={() => setPortalPayMode('partial')}
                      >
                        <Text
                          style={[
                            styles.portalNavPillText,
                            portalPayMode === 'partial' && styles.portalNavPillTextActive,
                          ]}
                        >
                          Pay Partial Amount
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>PAYMENT AMOUNT ($)</Text>
                      <TextInput
                        value={portalPayAmount}
                        onChangeText={setPortalPayAmount}
                        keyboardType="numeric"
                        style={styles.formInput}
                      />
                    </View>

                    <View style={[styles.twoColRow, { marginBottom: 14 }]}>
                      <TouchableOpacity
                        style={[
                          styles.portalNavPill,
                          { flex: 1, alignItems: 'center' },
                          portalPayMethod === 'ACH' &&
                            styles.portalNavPillActive,
                        ]}
                        onPress={() => setPortalPayMethod('ACH')}
                      >
                        <Text
                          style={[
                            styles.portalNavPillText,
                            portalPayMethod === 'ACH' && styles.portalNavPillTextActive,
                          ]}
                        >
                          ACH Bank Debit
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.portalNavPill,
                          { flex: 1, alignItems: 'center' },
                          portalPayMethod === 'Card' &&
                            styles.portalNavPillActive,
                        ]}
                        onPress={() => setPortalPayMethod('Card')}
                      >
                        <Text
                          style={[
                            styles.portalNavPillText,
                            portalPayMethod === 'Card' && styles.portalNavPillTextActive,
                          ]}
                        >
                          Stripe / Authorize.Net Card
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      style={[
                        styles.saveTenantBlueBtn,
                        { alignItems: 'center' },
                      ]}
                      onPress={() => {
                        router.push('/(tabs)/rent' as any);
                      }}
                    >
                      <Text style={styles.saveTenantBlueBtnText}>
                        Record Payment in Rent Collection
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* 3. MY LEASE MODULE */}
                {portalTab === 'My Lease' && (
                  <View style={styles.formMainCard}>
                    <Text style={styles.sectionHeaderWhiteText}>
                      ACTIVE LEASE CONTRACT SUMMARY
                    </Text>
                    <View style={{ gap: 10, marginVertical: 12 }}>
                      <Text style={styles.tdRegularText}>
                        • Property & Unit:{' '}
                        <Text style={styles.tdBoldWhite}>
                          {selectedResident.property} —{' '}
                          {selectedResident.unitNumber}
                        </Text>
                      </Text>
                      <Text style={styles.tdRegularText}>
                        • Monthly Rent:{' '}
                        <Text style={styles.tdBoldWhite}>
                          {formatCurrency(selectedResident.monthlyRent)}/mo
                        </Text>
                      </Text>
                      <Text style={styles.tdRegularText}>
                        • Security Deposit Held:{' '}
                        <Text style={styles.tdBoldWhite}>
                          {formatCurrency(selectedResident.securityDeposit)}
                        </Text>
                      </Text>
                      <Text style={styles.tdRegularText}>
                        • Contract Term:{' '}
                        <Text style={styles.tdBoldWhite}>
                          {selectedResident.leaseStart} to{' '}
                          {selectedResident.leaseEnd}
                        </Text>
                      </Text>
                      <Text style={styles.tdRegularText}>
                        • Landlord / Manager:{' '}
                        <Text style={styles.tdBoldWhite}>
                          divine User (WhatsLandlord Management)
                        </Text>
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[
                        styles.saveTenantBlueBtn,
                        {
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                        },
                      ]}
                      onPress={async () => {
                        try {
                          const res = await apiFetch('/api/v1/leases');
                          if (!res.ok) {
                            throw new Error(`Unable to fetch leases (${res.status})`);
                          }
                          const leases = (await res.json()) as {
                            id: string;
                            tenantId?: string;
                            tenantName?: string;
                          }[];
                          const matched =
                            leases.find((l) => l.tenantId === selectedResident.id) ||
                            leases.find(
                              (l) =>
                                l.tenantName?.toLowerCase() ===
                                selectedResident.fullName?.toLowerCase(),
                            ) ||
                            leases[0];
                          if (!matched?.id) {
                            throw new Error('No active lease record found in database.');
                          }
                          await downloadBackendFile(
                            `/api/v1/leases/${matched.id}/pdf`,
                            `Lease_${selectedResident.fullName.replace(/\s+/g, '_')}.pdf`,
                          );
                        } catch (err: unknown) {
                          Alert.alert(
                            'Lease PDF Error',
                            (err as Error)?.message || 'Failed to download certified lease PDF.',
                          );
                        }
                      }}
                    >
                      <Ionicons
                        name="document-text-outline"
                        size={16}
                        color="#FFFFFF"
                      />
                      <Text style={styles.saveTenantBlueBtnText}>
                        Download Certified Lease PDF
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* 4. MAINTENANCE & SERVICE REQUESTS */}
                {portalTab === 'Maintenance' && (
                  <View style={styles.formMainCard}>
                    <Text style={styles.sectionHeaderWhiteText}>
                      RAISE NEW MAINTENANCE TICKET
                    </Text>

                    <View style={[styles.fieldGroup, { marginTop: 10 }]}>
                      <Text style={styles.fieldLabel}>ISSUE TITLE</Text>
                      <TextInput
                        value={newTicketTitle}
                        onChangeText={setNewTicketTitle}
                        placeholder="e.g. AC Not Cooling / Electrical Outlet Spark"
                        placeholderTextColor="#94A3B8"
                        style={styles.formInput}
                      />
                    </View>

                    <View style={styles.threeColRow}>
                      <View style={[styles.fieldGroup, { flex: 1 }]}>
                        <Text style={styles.fieldLabel}>CATEGORY</Text>
                        <TextInput
                          value={newTicketCategory}
                          onChangeText={setNewTicketCategory}
                          placeholder="Plumbing / HVAC"
                          placeholderTextColor="#94A3B8"
                          style={styles.formInput}
                        />
                      </View>
                      <View style={[styles.fieldGroup, { flex: 1 }]}>
                        <Text style={styles.fieldLabel}>PREFERRED SLOT</Text>
                        <TextInput
                          value={newTicketSlot}
                          onChangeText={setNewTicketSlot}
                          placeholder="Morning 9 AM - 12 PM"
                          placeholderTextColor="#94A3B8"
                          style={styles.formInput}
                        />
                      </View>
                    </View>

                    <TouchableOpacity
                      style={[
                        styles.saveTenantBlueBtn,
                        { alignItems: 'center' },
                      ]}
                      onPress={async () => {
                        const title = newTicketTitle.trim();
                        if (!title) {
                          showAlert('Title Required', 'Please enter a maintenance issue title.');
                          return;
                        }
                        const resolvedPropId =
                          (selectedResident as any)?.propertyId ||
                          assignedProperties.find(
                            (p) =>
                              p.name.trim().toLowerCase() ===
                              String(selectedResident?.property || '').trim().toLowerCase(),
                          )?.id;
                        if (!resolvedPropId) {
                          showAlert('Property Required', 'Tenant must be assigned to a property before logging a maintenance request.');
                          return;
                        }
                        const catUpper = String(newTicketCategory || 'GENERAL').trim().toUpperCase();
                        const mappedCategory = ['PLUMBING', 'ELECTRICAL', 'HVAC', 'APPLIANCE', 'STRUCTURAL', 'GENERAL'].includes(catUpper)
                          ? catUpper
                          : 'GENERAL';
                        const prioUpper = String(newTicketUrgency || 'MEDIUM').trim().toUpperCase();
                        const mappedPriority = ['URGENT', 'HIGH', 'MEDIUM', 'LOW'].includes(prioUpper)
                          ? prioUpper
                          : 'MEDIUM';
                        try {
                          const res = await apiFetch('/api/v1/maintenance', {
                            method: 'POST',
                            body: JSON.stringify({
                              propertyId: resolvedPropId,
                              tenantId: selectedResident.id,
                              title,
                              description: newTicketSlot ? `Preferred slot: ${newTicketSlot}` : undefined,
                              category: mappedCategory,
                              priority: mappedPriority,
                            }),
                          });
                          if (!res.ok) {
                            const err = await res.json().catch(() => ({}));
                            const msg = Array.isArray(err?.message) ? err.message[0] : err?.message;
                            showAlert('Submit Failed', msg || 'Could not submit maintenance ticket.');
                            return;
                          }
                          const saved = await res.json();
                          setResidentTickets((prev) => [
                            {
                              id: String(saved.id),
                              title,
                              category: newTicketCategory,
                              urgency: newTicketUrgency,
                              timeslot: newTicketSlot,
                              stage: 1,
                              technician: 'Pending Vendor Dispatch',
                              createdAt: String(saved.createdAt || new Date().toISOString()).slice(0, 10),
                            },
                            ...prev,
                          ]);
                          setNewTicketTitle('');
                          showAlert('Maintenance Ticket Submitted', `Ticket "${title}" saved to backend.`);
                        } catch {
                          showAlert('Network Error', 'Could not reach server to submit maintenance ticket.');
                        }
                      }}
                    >
                      <Text style={styles.saveTenantBlueBtnText}>
                        Submit Service Request
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}


                {/* 5. MORE SERVICES (Visitor Gate-Pass, Packages, Vault) */}
                {portalTab === 'Services' && (
                  <View style={styles.formMainCard}>
                    <Text style={styles.sectionHeaderWhiteText}>
                      VISITOR DIGITAL GATE-PASS & PACKAGE ALERTS
                    </Text>

                    <View style={[styles.twoColRow, { marginVertical: 10 }]}>
                      <TextInput
                        value={newGuestName}
                        onChangeText={setNewGuestName}
                        placeholder="Visitor / Delivery Guest Name..."
                        placeholderTextColor="#94A3B8"
                        style={[styles.formInput, { flex: 1 }]}
                      />
                      <TouchableOpacity
                        style={styles.saveTenantBlueBtn}
                        onPress={async () => {
                          const gName =
                            newGuestName.trim() || 'Delivery Courier';
                          try {
                            const res = await apiFetch('/api/v1/tenants/services/gate-passes', {
                              method: 'POST',
                              body: JSON.stringify({
                                tenantId: selectedResident.id,
                                visitorName: gName,
                                purpose: 'Authorized Visitor',
                                visitDate: new Date().toISOString(),
                              }),
                            });
                            if (!res.ok) {
                              const errData = (await res.json().catch(() => ({}))) as { message?: string };
                              throw new Error(errData.message || `Gate pass failed (${res.status})`);
                            }
                            const saved = (await res.json()) as { id: string; passCode: string };
                            setVisitorPasses((prev) => [
                              {
                                id: saved.id,
                                guestName: gName,
                                relation: 'Authorized Visitor',
                                code: saved.passCode,
                              },
                              ...prev,
                            ]);
                            setNewGuestName('');
                            Alert.alert(
                              'Digital Gate-Pass Generated',
                              `Visitor Pass ${saved.passCode} created for ${gName}.`
                            );
                          } catch (err: unknown) {
                            Alert.alert('Gate Pass Error', (err as Error)?.message || 'Unable to generate gate pass.');
                          }
                        }}
                      >
                        <Text style={styles.saveTenantBlueBtnText}>
                          + Gate Pass
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {visitorPasses.map((vp) => (
                      <View key={vp.id} style={styles.registryItemCard}>
                        <View
                          style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                          }}
                        >
                          <Text style={styles.tdBoldWhite}>
                            {vp.guestName} ({vp.relation})
                          </Text>
                          <Text style={{ color: '#10B981', fontWeight: '900' }}>
                            {vp.code}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* DATE OF BIRTH PICKER MODAL */}
      <Modal visible={dobPickerOpen} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 16,
          }}
        >
          <View
            style={{
              width: '100%',
              maxWidth: 360,
              backgroundColor: '#FFFFFF',
              borderRadius: 18,
              padding: 20,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 12,
              elevation: 5,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <View>
                <Text style={{ fontSize: 16, fontWeight: '800', color: '#0F172A' }}>
                  Select Date of Birth
                </Text>
                <Text style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>
                  Set applicant birthday for lease verification
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setDobPickerOpen(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={{ padding: 4 }}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Year & Month Selection Row */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
                backgroundColor: '#F1F5F9',
                borderRadius: 12,
                padding: 10,
              }}
            >
              {/* Month navigation */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <TouchableOpacity
                  onPress={() => setDobPickerMonth((m) => (m === 1 ? 12 : m - 1))}
                  style={{ padding: 4 }}
                >
                  <Ionicons name="chevron-back" size={16} color="#0F172A" />
                </TouchableOpacity>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '800',
                    color: '#0F172A',
                    minWidth: 50,
                    textAlign: 'center',
                  }}
                >
                  {
                    [
                      'Jan',
                      'Feb',
                      'Mar',
                      'Apr',
                      'May',
                      'Jun',
                      'Jul',
                      'Aug',
                      'Sep',
                      'Oct',
                      'Nov',
                      'Dec',
                    ][dobPickerMonth - 1]
                  }
                </Text>
                <TouchableOpacity
                  onPress={() => setDobPickerMonth((m) => (m === 12 ? 1 : m + 1))}
                  style={{ padding: 4 }}
                >
                  <Ionicons name="chevron-forward" size={16} color="#0F172A" />
                </TouchableOpacity>
              </View>

              {/* Year navigation */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <TouchableOpacity
                  onPress={() => setDobPickerYear((y) => Math.max(1940, y - 1))}
                  style={{ padding: 4 }}
                >
                  <Ionicons name="chevron-back" size={16} color="#0F172A" />
                </TouchableOpacity>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '800',
                    color: '#2563EB',
                    minWidth: 50,
                    textAlign: 'center',
                  }}
                >
                  {dobPickerYear}
                </Text>
                <TouchableOpacity
                  onPress={() => setDobPickerYear((y) => Math.min(2015, y + 1))}
                  style={{ padding: 4 }}
                >
                  <Ionicons name="chevron-forward" size={16} color="#0F172A" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Days Grid (1 to 31) */}
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 5,
                marginBottom: 16,
                justifyContent: 'center',
              }}
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                const isSelected = dobPickerDay === day;
                return (
                  <TouchableOpacity
                    key={day}
                    style={{
                      width: 38,
                      height: 34,
                      borderRadius: 8,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isSelected ? '#2563EB' : '#F8FAFC',
                      borderWidth: 1,
                      borderColor: isSelected ? '#2563EB' : '#E2E8F0',
                    }}
                    onPress={() => setDobPickerDay(day)}
                  >
                    <Text
                      style={{
                        fontSize: 12.5,
                        fontWeight: isSelected ? '800' : '600',
                        color: isSelected ? '#FFFFFF' : '#334155',
                      }}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Confirm Button */}
            <TouchableOpacity
              style={{
                backgroundColor: '#2563EB',
                paddingVertical: 12,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: '#2563EB',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
                elevation: 2,
              }}
              onPress={() => {
                const formatted = `${String(dobPickerDay).padStart(2, '0')}-${String(
                  dobPickerMonth
                ).padStart(2, '0')}-${dobPickerYear}`;
                setDob(formatted);
                setDobPickerOpen(false);
              }}
              activeOpacity={0.85}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' }}>
                Confirm Date ({String(dobPickerDay).padStart(2, '0')}-
                {String(dobPickerMonth).padStart(2, '0')}-{dobPickerYear})
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function TenantsScreenContent() {
  useCurrency();
  const [role] = useAppRole();
  const params = useLocalSearchParams<{ subMenu?: string }>();

  if (role === 'tenant') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#EFF6FF' }} edges={['top']}>
        <StatusBar style="dark" />
        <TenantPortalContent initialMenu="maintenance" />
      </SafeAreaView>
    );
  }

  if (role === 'owner') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#EFF6FF' }} edges={['top']}>
        <OwnerPortalContent initialMenu="statements" />
      </SafeAreaView>
    );
  }

  if (role === 'staff') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#EFF6FF' }} edges={['top']}>
        <StaffPortalContent initialMenu="profile" />
      </SafeAreaView>
    );
  }

  return <PropertyManagerTenantsView params={params} />;
}

export default function TenantsScreen() {
  return (
    <AuthRouteGate allowedRoles={ROUTE_ALLOWED_ROLES['/tenants']}>
      <TenantsScreenContent />
    </AuthRouteGate>
  );
}



const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  headerBrand: {
    color: '#142544',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  topHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#EF4444',
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 28,
    paddingHorizontal: 7,
    borderRadius: 7,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  langText: {
    color: '#142544',
    fontSize: 10,
    fontWeight: '700',
  },
  userProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 3,
    paddingHorizontal: 7,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  userAvatarCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
    borderWidth: 1,
    borderColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userNameText: {
    color: '#142544',
    fontSize: 10,
    fontWeight: '800',
  },
  userRoleText: {
    color: '#64748B',
    fontSize: 8,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 48,
  },
  /* Submenu Tree Card */
  subMenuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 10,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  tenantsMainMenuBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1765F5',
    borderRadius: 11,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  tenantsMainMenuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  tenantsMainMenuTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  subMenuTreeContainer: {
    marginTop: 8,
    marginLeft: 18,
    paddingLeft: 14,
    borderLeftWidth: 1.5,
    borderLeftColor: '#DCE6F5',
    gap: 4,
  },
  subMenuTreeItem: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 9,
  },
  subMenuTreeItemActive: {
    backgroundColor: '#EFF6FF',
  },
  subMenuTreeText: {
    color: '#334155',
    fontSize: 13.5,
    fontWeight: '700',
  },
  subMenuTreeTextActive: {
    color: '#1765F5',
    fontWeight: '900',
  },
  /* Page Header Row */
  pageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  addPageHeaderWrap: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  pageMainTitle: {
    color: '#142544',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  pageSubtitle: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
  addTenantBlueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 9,
    flexShrink: 0,
  },
  addTenantBlueBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
  },
  /* TOTAL: 2 RESIDENTS + Export CSV Row */
  totalAndExportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  totalResidentsLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  exportCsvDarkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  exportCsvDarkBtnText: {
    color: '#142544',
    fontSize: 11.5,
    fontWeight: '800',
  },
  /* Search & Filter Bar Card */
  filterContainerCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  searchInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInputText: {
    flex: 1,
    color: '#142544',
    fontSize: 13,
  },
  filterPillsScrollRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  filterDropdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 40,
    minWidth: 128,
  },
  filterDropdownPillText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '700',
  },
  unfilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 40,
  },
  unfilterBtnText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '800',
  },
  columnsBtnRow: {
    alignItems: 'flex-end',
  },
  columnsDarkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  columnsDarkBtnText: {
    color: '#142544',
    fontSize: 11.5,
    fontWeight: '800',
  },
  /* Data Table */
  tableWrapperCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  thCell: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  tdCell: {
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitialsText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '900',
  },
  tdBoldWhite: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '800',
  },
  tdRegularText: {
    color: '#475569',
    fontSize: 12.5,
    fontWeight: '600',
  },
  tdRedBalanceText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '800',
  },
  activeGreenBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  activeGreenBadgeText: {
    color: '#059669',
    fontSize: 10.5,
    fontWeight: '800',
  },
  pendingAmberBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  pendingAmberBadgeText: {
    color: '#D97706',
    fontSize: 10.5,
    fontWeight: '800',
  },
  evictedRedBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  evictedRedBadgeText: {
    color: '#DC2626',
    fontSize: 10.5,
    fontWeight: '800',
  },
  /* Pagination Footer Row */
  paginationFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  showEntriesLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paginationMutedText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  entriesSelectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  entriesSelectText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '800',
  },
  paginationRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pageNavBtn: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  pageNavBtnText: {
    color: '#142544',
    fontSize: 11.5,
    fontWeight: '700',
  },
  /* Add Tenant Form Styles */
  formMainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeaderBlock: {
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    paddingBottom: 10,
    marginBottom: 14,
  },
  sectionHeaderWhiteText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  threeColRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  twoColRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  fieldGroup: {
    marginBottom: 14,
    minWidth: 95,
  },
  fieldLabel: {
    color: '#475569',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 7,
  },
  formInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 44,
    color: '#142544',
    fontSize: 13,
    fontWeight: '600',
  },
  inputWithRightIconBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 44,
  },
  inputWithRightIconText: {
    flex: 1,
    color: '#142544',
    fontSize: 13,
    fontWeight: '700',
    paddingRight: 6,
  },
  selectTriggerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 44,
  },
  selectTriggerBoxFocused: {
    borderColor: '#1765F5',
  },
  selectTriggerText: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
    paddingRight: 6,
  },
  dropdownMenuBox: {
    marginTop: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  dropdownOptionRow: {
    paddingVertical: 11,
    paddingHorizontal: 13,
  },
  dropdownOptionRowSelected: {
    backgroundColor: '#1765F5',
  },
  dropdownOptionText: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '600',
  },
  dropdownOptionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  /* Collapsible ADDITIONAL DETAILS */
  additionalDetailsToggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 14,
    marginTop: 6,
  },
  additionalDetailsTitle: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  additionalDetailsSubtitle: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 3,
  },
  showHideDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  showHideDetailsText: {
    color: '#1765F5',
    fontSize: 11.5,
    fontWeight: '800',
  },
  /* Pets & Vehicles Registry */
  registryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    paddingBottom: 10,
    marginTop: 10,
    marginBottom: 14,
  },
  addSmallDarkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  addSmallDarkBtnText: {
    color: '#142544',
    fontSize: 11.5,
    fontWeight: '800',
  },
  registryItemCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 11,
    padding: 12,
    marginBottom: 12,
  },
  registryTrashBtn: {
    width: 34,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  /* Dashed Upload Boxes */
  dashedUploadBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingVertical: 26,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dashedUploadBoxBlueHighlight: {
    borderColor: '#1765F5',
  },
  dashedUploadBoxActive: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.06)',
  },
  uploadMainText: {
    color: '#142544',
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 2,
  },
  uploadBrowseLink: {
    color: '#1765F5',
    fontWeight: '800',
  },
  uploadSubText: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  /* Form Footer Row */
  formFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 18,
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#DCE6F5',
  },
  backTextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingRight: 12,
  },
  backTextBtnLabel: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '800',
  },
  saveTenantBlueBtn: {
    backgroundColor: '#1765F5',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 9,
  },
  saveTenantBlueBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
  },
  downloadSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    borderWidth: 1,
    borderColor: '#1765F5',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  downloadSmallBtnText: {
    color: '#1765F5',
    fontSize: 11,
    fontWeight: '800',
  },
  /* Resident Portal Styles */
  residentPortalBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 16,
    padding: 16,
  },
  residentPortalBadgeText: {
    color: '#1765F5',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  residentPortalMainTitle: {
    color: '#142544',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 3,
  },
  residentPortalSubText: {
    color: '#64748B',
    fontSize: 11.5,
    marginTop: 2,
  },
  switchResidentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 9,
  },
  switchResidentBtnText: {
    color: '#1765F5',
    fontSize: 11,
    fontWeight: '800',
  },
  portalNavPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  portalNavPillActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1351C8',
  },
  portalNavPillText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700',
  },
  portalNavPillTextActive: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  urgentNoticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    borderRadius: 12,
    padding: 13,
  },
  urgentNoticeTitle: {
    color: '#D97706',
    fontSize: 12.5,
    fontWeight: '800',
  },
  urgentNoticeBody: {
    color: '#475569',
    fontSize: 11.5,
    marginTop: 2,
  },
  portalStatCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  portalStatValue: {
    color: '#142544',
    fontSize: 23,
    fontWeight: '900',
    marginTop: 4,
  },
  portalStatSub: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 4,
  },
  sixMonthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 70,
    marginTop: 14,
    paddingHorizontal: 8,
  },
  monthTrackItem: {
    alignItems: 'center',
    gap: 6,
  },
  monthBarFill: {
    width: 24,
    height: 42,
    borderRadius: 6,
    backgroundColor: '#10B981',
  },
  monthTrackLabel: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '700',
  },
  threeStageRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stagePillBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  stagePillBoxDone: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: '#10B981',
  },
  stagePillText: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '800',
  },
  stagePillTextDone: {
    color: '#059669',
  },
  aiBubble: {
    padding: 12,
    borderRadius: 11,
  },
  aiBubbleBot: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  aiBubbleUser: {
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    borderWidth: 1,
    borderColor: '#1765F5',
    alignSelf: 'flex-end',
  },
  mobileCardsList: {
    gap: 10,
  },
  mobileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    gap: 8,
  },
  mobileCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  mobileCardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  mobileCardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  mobileCardIconBtn: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
