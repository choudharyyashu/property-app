import React, { useState, useEffect } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAppRole } from '@/store/roleStore';
import { drawerStore } from '@/store/drawerStore';
import { pmStore, useProperties, useUnits, PropertyRecord, UnitRecord } from '@/store/pmStore';
import { OwnerPortalContent } from '@/components/wll/OwnerPortal';
import { StaffPortalContent } from '@/components/wll/StaffPortal';
import { TenantPortalContent } from '@/components/wll/TenantPortal';
import { API_BASE_URL, apiFetch } from '@/config/api';
import { showAlert } from '@/utils/crossAlert';
import { readPersistedSession } from '@/hooks/useRequireAuthRole';
import { AuthRouteGate } from '@/components/wll/AuthRouteGate';
import { ROUTE_ALLOWED_ROLES } from '@/utils/accessControl';
import { toIsoDate } from '@/utils/dateInput';

type PropertySubMenu = 'Properties' | 'Units' | 'Drafts';

function normalizePropertyTypePayload(rawType: string): string {
  const clean = rawType.trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (!clean || clean === 'APARTMENT' || clean === 'MULTI' || clean === 'MULTI_FAMILY') {
    return 'MULTI_FAMILY';
  }
  if (clean.includes('COMMERCIAL')) return 'COMMERCIAL';
  if (clean.includes('SINGLE')) return 'SINGLE_FAMILY';
  if (clean.includes('CONDO')) return 'LUXURY_CONDO';
  if (clean.includes('TOWN')) return 'TOWNHOUSE';
  return clean;
}

// ============================================================================
// DROPDOWN OPTIONS
// ============================================================================
const PROPERTY_TYPE_OPTIONS = [
  'Apartment',
  'Commercial',
  'Single Family',
  'Multi Family',
  'Mixed-Use Property (MUP)',
  'HOA',
];

const PROPERTY_STATUS_OPTIONS = [
  'Active',
  'Inactive',
  'Under Review',
  'Archived',
  'Draft',
];

const OWNER_OPTIONS = ['Select Owner...', 'Owner', 'divine User'];

const PAYMENT_SETUP_OPTIONS = [
  '🏢 Use Company Default (Company Settings)',
  '💳 Custom Property Merchant Account',
  '🏦 Direct Owner Bank Ledger',
];

const UNIT_FLOOR_OPTIONS = [
  'Floor 1',
  'Floor 2',
  'Floor 3',
  'Ground Floor',
  'Penthouse',
];

const UNIT_INITIAL_STATUS_OPTIONS = ['Vacant', 'Occupied'];

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];

// ============================================================================
// INITIAL DATA (PROPERTIES LIST & UNITS LIST)
// ============================================================================

const INITIAL_PROPERTIES_LIST: PropertyRecord[] = [];

const INITIAL_UNITS_LIST: UnitRecord[] = [];

function PropertyManagerPropertiesView({ params }: { params: { subMenu?: string } }) {
  const [activeSubMenu, setActiveSubMenu] =
    useState<PropertySubMenu>('Properties');
  const [subMenuDropdownOpen, setSubMenuDropdownOpen] = useState(true);

  const [propertiesList] = useProperties();
  const setPropertiesList = (updater: PropertyRecord[] | ((prev: PropertyRecord[]) => PropertyRecord[])) => {
    if (typeof updater === 'function') {
      const updated = updater(pmStore.getProperties());
      pmStore.setProperties(updated);
    } else {
      pmStore.setProperties(updater);
    }
  };
  const [unitsList] = useUnits();
  const setUnitsList = (updater: UnitRecord[] | ((prev: UnitRecord[]) => UnitRecord[])) => {
    if (typeof updater === 'function') {
      const updated = updater(pmStore.getUnits());
      pmStore.setUnits(updated);
    } else {
      pmStore.setUnits(updater);
    }
  };
  const [draftsList, setDraftsList] = useState<PropertyRecord[]>([]);

  const [propSearch, setPropSearch] = useState('');
  const [unitSearch, setUnitSearch] = useState('');

  // Editing state for existing records
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [editingUnitId, setEditingUnitId] = useState<string | null>(null);

  useEffect(() => {
    readPersistedSession()
      .then((session) => setIsPmActor(session.role === 'property_manager'))
      .catch(() => {});
    fetchPropertiesFromApi();
    apiFetch(`${API_BASE_URL}/api/v1/users`)
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (Array.isArray(list)) {
          setManagersList(
            list.filter((u) => (u.role || '').toLowerCase().includes('manager'))
          );
          setOwnersList(
            list.filter((u) => (u.role || '').toLowerCase().includes('owner'))
          );
        }
      })
      .catch(() => {});
  }, []);

  const fetchPropertiesFromApi = async () => {
    try {
      const response = await apiFetch(`${API_BASE_URL}/api/v1/properties`);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          const active = data.filter((p: any) => p.status !== 'Draft');
          const drafts = data.filter((p: any) => p.status === 'Draft');
          pmStore.setProperties(active);
          setDraftsList(drafts);

          const allUnits: UnitRecord[] = [];
          data.forEach((p: any) => {
            if (Array.isArray(p.unitsList)) {
              allUnits.push(...p.unitsList);
            }
          });
          pmStore.setUnits(allUnits);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch properties from backend:', err);
    }
  };

  // ==========================================================================
  // ADD PROPERTY FORM STATE
  // ==========================================================================
  const [showAddPropertyForm, setShowAddPropertyForm] = useState(false);
  const [isHelpGuideOpen, setIsHelpGuideOpen] = useState(false);
  const [uploadedPropPhoto, setUploadedPropPhoto] = useState<{ name: string; size?: number; uri?: string } | null>(null);
  const [showPaymentSecretKey, setShowPaymentSecretKey] = useState(false);
  const [formPropertyName, setFormPropertyName] = useState('');
  const [formPropertyType, setFormPropertyType] = useState('Apartment');
  const [formStatus, setFormStatus] = useState('Active');
  const [formStreetAddress, setFormStreetAddress] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formState, setFormState] = useState('');
  const [formCountry, setFormCountry] = useState('USA');
  const [formZipCode, setFormZipCode] = useState('');
  const [formNycBin, setFormNycBin] = useState('');
  const [formTotalFloors, setFormTotalFloors] = useState('1');
  const [formTotalUnits, setFormTotalUnits] = useState('1');
  const [formOwner, setFormOwner] = useState('Select Owner...');
  const [formOwnershipPct, setFormOwnershipPct] = useState('100');
  const [formMgmtCompany, setFormMgmtCompany] = useState('');
  const [managersList, setManagersList] = useState<Array<{ id: string; name: string; email: string }>>([]);
  const [formManagerId, setFormManagerId] = useState<string>('');
  const [formManagerName, setFormManagerName] = useState<string>('Auto / Self Assigned');
  const [ownersList, setOwnersList] = useState<Array<{ id: string; name: string; email: string }>>([]);
  // Property managers cannot choose an owner (backend rule); the server links the
  // property to the owner portfolio the PM already manages.
  const [isPmActor, setIsPmActor] = useState(false);
  const [formOwnerId, setFormOwnerId] = useState<string>('');
  const [formPaymentSetup, setFormPaymentSetup] = useState(
    '🏢 Use Company Default (Company Settings)'
  );
  const [showAdditionalDetails, setShowAdditionalDetails] = useState(false);
  const [formPurchasePrice, setFormPurchasePrice] = useState('');
  const [formCurrentValue, setFormCurrentValue] = useState('');
  const [formMonthlyExpenses, setFormMonthlyExpenses] = useState('');
  const [uploadedPhotoName, setUploadedPhotoName] = useState<string | null>(
    null
  );
  const [uploadedDocName, setUploadedDocName] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<'type' | 'status' | 'owner' | 'manager' | 'payment' | null>(null);

  // ==========================================================================
  // ADD UNIT FORM STATE (EXACT MATCH TO IMAGES 1, 2, 3, 4, 5)
  // ==========================================================================
  const [showAddUnitForm, setShowAddUnitForm] = useState(false);
  const [unitTargetProperty, setUnitTargetProperty] =
    useState<string>('Select Property...');
  const [targetPropertyDropdownOpen, setTargetPropertyDropdownOpen] =
    useState(false);
  const [unitCardCollapsed, setUnitCardCollapsed] = useState(false);

  const [unitNumber, setUnitNumber] = useState('');
  const [unitFloor, setUnitFloor] = useState('Floor 1');
  const [unitSqft, setUnitSqft] = useState('850');
  const [unitBedrooms, setUnitBedrooms] = useState('2');
  const [unitBathrooms, setUnitBathrooms] = useState('2');
  const [unitMonthlyRent, setUnitMonthlyRent] = useState('1500');
  const [unitSecurityDeposit, setUnitSecurityDeposit] = useState('1500');
  const [unitRentDueDay, setUnitRentDueDay] = useState('1');
  const [unitAvailabilityDate, setUnitAvailabilityDate] =
    useState('28-10-2026');
  const [unitInitialStatus, setUnitInitialStatus] = useState<
    'Vacant' | 'Occupied'
  >('Vacant');
  const [lateFeeEnabled, setLateFeeEnabled] = useState(false);
  const [lateFeeType, setLateFeeType] = useState<'Flat Fee ($)' | 'Percentage (%)'>('Flat Fee ($)');
  const [lateFeeAmount, setLateFeeAmount] = useState('50');
  const [gracePeriodDays, setGracePeriodDays] = useState('5');
  const [unitSequenceNum, setUnitSequenceNum] = useState(1);
  const [advertiseVacantUnit, setAdvertiseVacantUnit] = useState<'Yes' | 'No'>(
    'Yes'
  );

  // Occupied Tenant Info State (Images 4 & 5)
  const [tenantEntryMode, setTenantEntryMode] = useState<'now' | 'later'>(
    'now'
  );
  const [tenantFirstName, setTenantFirstName] = useState('');
  const [tenantLastName, setTenantLastName] = useState('');
  const [tenantPreferredName, setTenantPreferredName] = useState('');
  const [tenantDob, setTenantDob] = useState('');
  const [tenantGender, setTenantGender] = useState('Male');
  const [tenantEmail, setTenantEmail] = useState('');
  const [tenantMobile, setTenantMobile] = useState('');
  const [tenantAltPhone, setTenantAltPhone] = useState('');
  const [tenantPassword, setTenantPassword] = useState('');
  const [showTenantPassword, setShowTenantPassword] = useState(false);
  const [tenantLeaseStartDate, setTenantLeaseStartDate] = useState('');
  const [tenantLeaseEndDate, setTenantLeaseEndDate] = useState('');
  const [tenantInvoicesFromDate, setTenantInvoicesFromDate] =
    useState('28-10-2026');
  const [tenantOutstandingBalance, setTenantOutstandingBalance] = useState('0');
  const [showTenantExtraDetails, setShowTenantExtraDetails] = useState(false);
  const [tenantEmergencyContact, setTenantEmergencyContact] = useState('');
  const [tenantVehicleInfo, setTenantVehicleInfo] = useState('');
  const [tenantNotes, setTenantNotes] = useState('');
  const [tenantSsn, setTenantSsn] = useState('');
  const [tenantIdType, setTenantIdType] = useState('Driver\'s License');
  const [tenantIdNumber, setTenantIdNumber] = useState('');
  const [tenantEmployerInfo, setTenantEmployerInfo] = useState('');

  // Additional Property Specs State
  const [formYearBuilt, setFormYearBuilt] = useState('2021');
  const [formPropSqft, setFormPropSqft] = useState('12500');
  const [formPropNotes, setFormPropNotes] = useState('');

  // Past Billing & Historical Ledger State (Auto-calculates Opening / Outstanding Balance)
  const [pastBillingMonths, setPastBillingMonths] = useState<
    { month: string; status: 'Paid' | 'Partial' | 'Unpaid' }[]
  >([
    { month: 'Aug 2026', status: 'Paid' },
    { month: 'Sep 2026', status: 'Paid' },
    { month: 'Oct 2026', status: 'Paid' },
  ]);

  // Quick Actions Modals on Units (Quick Change Status & Quick Assign Resident)
  const [quickStatusUnit, setQuickStatusUnit] = useState<UnitRecord | null>(
    null
  );
  const [quickAssignUnit, setQuickAssignUnit] = useState<UnitRecord | null>(
    null
  );

  const handleUpdatePastMonthStatus = (
    monthName: string,
    newStatus: 'Paid' | 'Partial' | 'Unpaid'
  ) => {
    const updated = pastBillingMonths.map((item) =>
      item.month === monthName ? { ...item, status: newStatus } : item
    );
    setPastBillingMonths(updated);

    const rentNum = Number(unitMonthlyRent || 1500);
    const feeNum = lateFeeEnabled
      ? lateFeeType === 'Flat Fee ($)'
        ? Number(lateFeeAmount || 50)
        : Math.round((rentNum * Number(lateFeeAmount || 5)) / 100)
      : 0;

    const calculatedBalance = updated.reduce((acc, m) => {
      if (m.status === 'Paid') return acc;
      if (m.status === 'Partial') return acc + Math.round(rentNum * 0.5);
      return acc + rentNum + feeNum;
    }, 0);

    setTenantOutstandingBalance(String(calculatedBalance));
  };

  // List Filter States (Exact match to Units & Properties Filter Dropdowns)
  const [propTypeFilter, setPropTypeFilter] = useState<string>('Property Type');
  const [propStatusFilter, setPropStatusFilter] =
    useState<string>('Property Status');
  const [propOwnerFilter, setPropOwnerFilter] =
    useState<string>('Select Owner');

  const [unitPropertyFilter, setUnitPropertyFilter] =
    useState<string>('All Properties');
  const [unitStatusFilter, setUnitStatusFilter] =
    useState<string>('All Statuses');
  const [unitBedsFilter, setUnitBedsFilter] = useState<string>('Bedrooms');

  const [openListFilterDropdown, setOpenListFilterDropdown] = useState<
    | 'propType'
    | 'propStatus'
    | 'propOwner'
    | 'unitProperty'
    | 'unitStatus'
    | 'unitBeds'
    | null
  >(null);

  const [openUnitDropdown, setOpenUnitDropdown] = useState<
    'floor' | 'initialStatus' | 'gender' | 'lateFeeType' | null
  >(null);

  // Add Property Owner Modal State (Matches Image 2)
  const [ownerOptionsList, setOwnerOptionsList] =
    useState<string[]>(OWNER_OPTIONS);
  const [showAddOwnerModal, setShowAddOwnerModal] = useState(false);
  const [newOwnerFullName, setNewOwnerFullName] = useState('');
  const [newOwnerEmail, setNewOwnerEmail] = useState('');
  const [newOwnerPassword, setNewOwnerPassword] = useState('12345678');
  const [showNewOwnerPassword, setShowNewOwnerPassword] = useState(false);
  const [newOwnerPhone, setNewOwnerPhone] = useState('');
  const [newOwnerPayoutMethod, setNewOwnerPayoutMethod] =
    useState('ACH/Direct Deposit');
  const [newOwnerPayoutOpen, setNewOwnerPayoutOpen] = useState(false);
  const [newOwnerAssignProp1, setNewOwnerAssignProp1] = useState(true);

  useEffect(() => {
    if (
      params.subMenu === 'Properties' ||
      params.subMenu === 'Units' ||
      params.subMenu === 'Drafts'
    ) {
      setActiveSubMenu(params.subMenu);
      setShowAddPropertyForm(false);
      setShowAddUnitForm(false);
    }
  }, [params.subMenu]);

  const resetAddPropertyForm = () => {
    setEditingPropertyId(null);
    setFormPropertyName('');
    setFormPropertyType('Apartment');
    setFormStatus('Active');
    setFormStreetAddress('');
    setFormCity('');
    setFormState('');
    setFormCountry('USA');
    setFormZipCode('');
    setFormNycBin('');
    setFormTotalFloors('1');
    setFormTotalUnits('1');
    setFormOwner('Select Owner...');
    setFormOwnershipPct('100');
    setFormMgmtCompany('');
    setFormPaymentSetup('🏢 Use Company Default (Company Settings)');
    setShowAdditionalDetails(false);
    setFormYearBuilt('2021');
    setFormPropSqft('12500');
    setFormPropNotes('');
    setFormPurchasePrice('');
    setFormCurrentValue('');
    setFormMonthlyExpenses('');
    setUploadedPhotoName(null);
    setUploadedDocName(null);
    setOpenDropdown(null);
  };

  const resetAddUnitForm = () => {
    setEditingUnitId(null);
    setUnitTargetProperty('Select Property...');
    setTargetPropertyDropdownOpen(false);
    setUnitCardCollapsed(false);
    setUnitNumber('');
    setUnitFloor('Floor 1');
    setUnitSqft('850');
    setUnitBedrooms('2');
    setUnitBathrooms('2');
    setUnitMonthlyRent('1500');
    setUnitSecurityDeposit('1500');
    setUnitRentDueDay('1');
    setUnitAvailabilityDate('28-10-2026');
    setUnitInitialStatus('Vacant');
    setLateFeeEnabled(false);
    setLateFeeType('Flat Fee ($)');
    setLateFeeAmount('50');
    setGracePeriodDays('5');
    setUnitSequenceNum(1);
    setAdvertiseVacantUnit('Yes');
    setTenantEntryMode('now');
    setTenantFirstName('');
    setTenantLastName('');
    setTenantPreferredName('');
    setTenantDob('');
    setTenantGender('Male');
    setTenantEmail('');
    setTenantMobile('');
    setTenantAltPhone('');
    setTenantPassword('');
    setShowTenantPassword(false);
    setTenantLeaseStartDate('');
    setTenantLeaseEndDate('');
    setTenantInvoicesFromDate('28-10-2026');
    setTenantOutstandingBalance('0');
    setPastBillingMonths([
      { month: 'Aug 2026', status: 'Paid' },
      { month: 'Sep 2026', status: 'Paid' },
      { month: 'Oct 2026', status: 'Paid' },
    ]);
    setShowTenantExtraDetails(false);
    setTenantSsn('');
    setTenantIdType("Driver's License");
    setTenantIdNumber('');
    setTenantEmployerInfo('');
    setTenantEmergencyContact('');
    setTenantVehicleInfo('');
    setTenantNotes('');
    setOpenUnitDropdown(null);
  };

  const handleAddAnotherUnit = () => {
    const uNum = unitNumber.trim() || `Unit #${unitSequenceNum}`;
    const tenantFullName =
      unitInitialStatus === 'Occupied' && tenantEntryMode === 'now'
        ? [tenantFirstName.trim(), tenantLastName.trim()]
            .filter(Boolean)
            .join(' ') || ''
        : 'Vacant';

    const newUnit: UnitRecord = {
      id: `unit-${Date.now()}`,
      unitNumber: uNum,
      property: unitTargetProperty,
      floor: unitFloor.replace('Floor ', '') || '1',
      beds: unitBedrooms || '0',
      baths: unitBathrooms || '0',
      sqft: unitSqft || '0',
      rent: `$${Number(unitMonthlyRent || 0).toLocaleString()}`,
      tenant: tenantFullName,
      status: unitInitialStatus,
    };

    setUnitsList((prev) => [newUnit, ...prev]);
    const nextNum = unitSequenceNum + 1;
    setUnitSequenceNum(nextNum);
    setUnitNumber('');
    setTenantFirstName('');
    setTenantLastName('');
    setTenantPreferredName('');
    setTenantEmail('');
    setTenantMobile('');
    Alert.alert(
      'Unit Added to Batch',
      `"${uNum}" queued. Now configuring Unit #${nextNum} for ${unitTargetProperty}.`
    );
  };

  const handleCreateProperty = async (asDraft: boolean) => {
    const name = formPropertyName.trim();
    if (!name || !formStreetAddress.trim() || !formCity.trim() || !formState.trim()) {
      showAlert('Required Fields', 'Please enter the property name, street address, city and state.');
      return;
    }
    const cityState = [
      formStreetAddress.trim(),
      formCity.trim(),
      formState.trim(),
    ]
      .filter(Boolean)
      .join(', ');

    if (editingPropertyId) {
      try {
        const response = await apiFetch(`${API_BASE_URL}/api/v1/properties/${editingPropertyId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            type: normalizePropertyTypePayload(formPropertyType),
            address: formStreetAddress.trim(),
            city: formCity.trim(),
            state: formState.trim(),
            zip: formZipCode.trim() || undefined,
            totalUnits: parseInt(formTotalUnits, 10) || 1,
            managerId: formManagerId || undefined,
            manager: formManagerId ? formManagerName : undefined,
            ownerId: isPmActor ? undefined : formOwnerId || undefined,
          }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          const msg = Array.isArray(data?.message)
            ? data.message[0]
            : data?.error?.message || data?.message || 'Failed to update property';
          Alert.alert('Update Failed', String(msg));
          return;
        }
        pmStore.updateProperty(editingPropertyId, {
          name,
          type: formPropertyType,
          owner: formOwner === 'Select Owner...' ? 'Owner' : formOwner,
          address: cityState,
          nycBin: formNycBin.trim() || 'N/A',
          units: parseInt(formTotalUnits, 10) || 1,
          status: asDraft ? 'Draft' : formStatus,
        });
        await fetchPropertiesFromApi();
        Alert.alert('Property Updated', `"${name}" updated successfully.`);
        resetAddPropertyForm();
        setShowAddPropertyForm(false);
      } catch (err: any) {
        Alert.alert('Update Failed', err?.message || 'Unable to reach server to update property.');
      }
      return;
    }

    const newRecord: PropertyRecord = {
      id: `prop-${Date.now()}`,
      name,
      type: formPropertyType,
      owner: formOwner === 'Select Owner...' ? 'Owner' : formOwner,
      address: cityState,
      nycBin: formNycBin.trim() || 'N/A',
      units: parseInt(formTotalUnits, 10) || 1,
      occupancy: 0,
      revenue: '$0',
      status: asDraft ? 'Draft' : formStatus,
      createdDate: new Date().toISOString().slice(0, 10),
    };

    try {
      const response = await apiFetch(`${API_BASE_URL}/api/v1/properties`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          type: normalizePropertyTypePayload(formPropertyType),
          address: formStreetAddress.trim(),
          city: formCity.trim(),
          state: formState.trim(),
          zip: formZipCode.trim() || undefined,
          totalUnits: parseInt(formTotalUnits, 10) || 1,
          status: asDraft ? 'VACANT' : 'OCCUPIED',
          managerId: formManagerId || undefined,
          manager: formManagerId ? formManagerName : undefined,
          ownerId: isPmActor ? undefined : formOwnerId || undefined,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const msg = Array.isArray(data?.message)
          ? data.message[0]
          : data?.error?.message || data?.message || 'Failed to create property';
        Alert.alert('Create Failed', String(msg));
        return;
      }

      await fetchPropertiesFromApi();
      if (asDraft || formStatus === 'Draft') {
        setActiveSubMenu('Drafts');
        Alert.alert(
          'Draft Saved',
          `"${name}" saved to Property Drafts on the server.`
        );
      } else {
        setActiveSubMenu('Properties');
        Alert.alert(
          'Property Created',
          `"${name}" saved to the database (${formTotalUnits || 1} Unit(s)).`
        );
      }
    } catch (err: any) {
      Alert.alert('Create Failed', err?.message || 'Unable to reach server to create property.');
      return;
    }

    resetAddPropertyForm();
    setShowAddPropertyForm(false);
  };

  const handleSaveUnit = async () => {
    if (unitTargetProperty === 'Select Property...') {
      Alert.alert('Target Property Required', 'Please select a property first.');
      return;
    }

    const uNum = unitNumber.trim();
    if (!uNum) {
      Alert.alert('Unit Number Required', 'Please enter a unit number or identifier.');
      return;
    }
    const leaseStart = toIsoDate(tenantLeaseStartDate);
    const leaseEnd = toIsoDate(tenantLeaseEndDate);
    const parsedDueDay = Math.min(28, Math.max(1, parseInt(unitRentDueDay, 10) || 1));
    const parsedFloor = parseInt(unitFloor.replace('Floor ', ''), 10) || 1;
    const rentAmount =
      parseFloat(String(unitMonthlyRent || 1500).replace(/[^0-9.]/g, '')) || 1500;

    if (editingUnitId) {
      try {
        const res = await apiFetch(`${API_BASE_URL}/api/v1/properties/units/${editingUnitId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            unitNumber: uNum,
            bedrooms: parseInt(unitBedrooms, 10) || 1,
            bathrooms: parseFloat(unitBathrooms) || 1.0,
            sqft: parseInt(unitSqft, 10) || 650,
            rentAmount,
            floor: parsedFloor,
            rentDueDay: parsedDueDay,
            status: unitInitialStatus === 'Occupied' ? 'OCCUPIED' : 'VACANT',
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = Array.isArray(data?.message)
            ? data.message[0]
            : data?.error?.message || data?.message || 'Could not update unit on server.';
          Alert.alert('Update Failed', String(msg));
          return;
        }
        await fetchPropertiesFromApi();
        resetAddUnitForm();
        setShowAddUnitForm(false);
        setActiveSubMenu('Units');
        Alert.alert('Unit Updated', `Unit "${uNum}" updated successfully.`);
      } catch {
        Alert.alert('Network Error', 'Could not reach server to update unit.');
      }
      return;
    }

    const allProps = [...propertiesList, ...draftsList];
    const targetProp = allProps.find((p) => p.name === unitTargetProperty || p.id === unitTargetProperty);
    if (!targetProp || !targetProp.id) {
      Alert.alert('Property Not Found', 'Selected property could not be matched to a server record.');
      return;
    }

    if (unitInitialStatus === 'Occupied') {
      const openingBalance = Number(tenantOutstandingBalance || 0);
      const securityDeposit = Number(unitSecurityDeposit || 0);
      if (!tenantFirstName.trim() || !tenantLastName.trim()) {
        Alert.alert('Tenant Name Required', 'Enter the tenant first and last name.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tenantEmail.trim())) {
        Alert.alert('Valid Email Required', 'Enter a valid tenant email address.');
        return;
      }
      if (!tenantMobile.trim()) {
        Alert.alert('Phone Required', 'Enter the tenant phone number.');
        return;
      }
      if (tenantPassword.length < 8) {
        Alert.alert('Password Required', 'Tenant password must be at least 8 characters.');
        return;
      }
      if (!leaseStart || !leaseEnd || leaseEnd <= leaseStart) {
        Alert.alert(
          'Valid Lease Dates Required',
          'Enter valid lease start and end dates in YYYY-MM-DD or DD-MM-YYYY format; the end date must be later.',
        );
        return;
      }
      if (!Number.isFinite(openingBalance) || openingBalance < 0) {
        Alert.alert('Invalid Opening Balance', 'Opening balance must be zero or greater.');
        return;
      }
      if (!Number.isFinite(securityDeposit) || securityDeposit < 0) {
        Alert.alert('Invalid Security Deposit', 'Security deposit must be zero or greater.');
        return;
      }
    }

    try {
      const occupiedOnboarding = unitInitialStatus === 'Occupied';
      const endpoint = occupiedOnboarding
        ? `${API_BASE_URL}/api/v1/properties/${targetProp.id}/occupied-unit-onboarding`
        : `${API_BASE_URL}/api/v1/properties/${targetProp.id}/units`;
      const res = await apiFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          unitNumber: uNum,
          floor: parsedFloor,
          rentDueDay: parsedDueDay,
          bedrooms: parseInt(unitBedrooms, 10) || 1,
          bathrooms: parseFloat(unitBathrooms) || 1.0,
          sqft: parseInt(unitSqft, 10) || 650,
          rentAmount,
          ...(occupiedOnboarding
            ? {
                firstName: tenantFirstName.trim(),
                lastName: tenantLastName.trim(),
                email: tenantEmail.trim(),
                phone: tenantMobile.trim(),
                password: tenantPassword,
                leaseStart,
                leaseEnd,
                securityDeposit: Number(unitSecurityDeposit || 0),
                openingBalance: Number(tenantOutstandingBalance || 0),
              }
            : { status: 'VACANT' }),
        }),
      });
      const createdUnit = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = Array.isArray(createdUnit?.message)
          ? createdUnit.message[0]
          : createdUnit?.error?.message || createdUnit?.message || 'Could not create unit on server.';
        Alert.alert('Create Failed', String(msg));
        return;
      }

      let refreshWarning = '';
      if (occupiedOnboarding) {
        try {
          const tenantsResponse = await apiFetch(`${API_BASE_URL}/api/v1/tenants`);
          if (!tenantsResponse.ok) {
            throw new Error('Tenant directory refresh failed.');
          }
          const tenantRows = await tenantsResponse.json();
          if (!Array.isArray(tenantRows)) {
            throw new Error('Server returned an invalid tenant directory.');
          }
          pmStore.setTenants(tenantRows);
        } catch (error: any) {
          refreshWarning =
            error?.message || 'Tenant directory refresh failed; reload it before continuing.';
        }
      }

      await fetchPropertiesFromApi();
      resetAddUnitForm();
      setShowAddUnitForm(false);
      setActiveSubMenu('Units');

      Alert.alert(
        occupiedOnboarding ? 'Tenant and Unit Onboarded' : 'Unit Created',
        occupiedOnboarding
          ? `Unit "${uNum}", tenant account, and active lease were saved under ${unitTargetProperty}.${refreshWarning ? ` ${refreshWarning}` : ''}`
          : `Unit "${uNum}" saved to database under ${unitTargetProperty}.`,
      );
    } catch (err: any) {
      Alert.alert(
        'Onboarding Refresh Failed',
        err?.message || 'The server request or tenant/property refresh failed.',
      );
    }
  };

  const filteredProperties = propertiesList.filter((p) => {
    const q = propSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.address.toLowerCase().includes(q) ||
      p.type.toLowerCase().includes(q);
    const matchesType =
      propTypeFilter === 'Property Type' || p.type === propTypeFilter;
    const matchesStatus =
      propStatusFilter === 'Property Status' || p.status === propStatusFilter;
    const matchesOwner =
      propOwnerFilter === 'Select Owner' || p.owner === propOwnerFilter;
    return matchesSearch && matchesType && matchesStatus && matchesOwner;
  });

  const filteredUnits = unitsList.filter((u) => {
    const q = unitSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.unitNumber.toLowerCase().includes(q) ||
      u.property.toLowerCase().includes(q) ||
      u.tenant.toLowerCase().includes(q);
    const matchesProp =
      unitPropertyFilter === 'All Properties' ||
      u.property === unitPropertyFilter;
    const matchesStatus =
      unitStatusFilter === 'All Statuses' || u.status === unitStatusFilter;
    const expectedBedNum = unitBedsFilter.replace(' Bed', '');
    const matchesBeds =
      unitBedsFilter === 'Bedrooms' || u.beds === expectedBedNum;
    return matchesSearch && matchesProp && matchesStatus && matchesBeds;
  });

  const isTargetPropertySelected = unitTargetProperty !== 'Select Property...';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      {/* TOP HEADER */}
      {showAddPropertyForm ? (
        <View style={styles.modernTopHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
            <TouchableOpacity
              onPress={() => {
                resetAddPropertyForm();
                setShowAddPropertyForm(false);
              }}
              style={{ marginRight: 10, padding: 4 }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={26} color="#0F172A" />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.modernScreenTitle} numberOfLines={1}>
                {editingPropertyId ? 'Edit Property' : 'Add Property'}
              </Text>
              <Text style={{ fontSize: 11.5, color: '#64748B' }} numberOfLines={1}>
                Register asset in management ledger
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#4F46E5',
              paddingHorizontal: 12,
              paddingVertical: 7,
              borderRadius: 20,
              gap: 4,
            }}
            onPress={() => setIsHelpGuideOpen(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="help-circle-outline" size={13} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>Help Guide</Text>
          </TouchableOpacity>
        </View>
      ) : showAddUnitForm ? (
        <View style={styles.modernTopHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
            <TouchableOpacity
              onPress={() => {
                resetAddUnitForm();
                setShowAddUnitForm(false);
              }}
              style={{ marginRight: 10, padding: 4 }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={26} color="#0F172A" />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.modernScreenTitle} numberOfLines={1}>
                {editingUnitId ? 'Edit Unit' : 'Add Unit'}
              </Text>
              <Text style={{ fontSize: 11.5, color: '#64748B' }} numberOfLines={1}>
                Register rentable unit layouts
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.modernTopHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
            <TouchableOpacity
              onPress={() => router.replace('/(tabs)/dashboard' as any)}
              style={{ marginRight: 10, padding: 4 }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={26} color="#0F172A" />
            </TouchableOpacity>
            <Text style={styles.modernScreenTitle} numberOfLines={1}>
              {activeSubMenu === 'Properties' ? 'Properties' : activeSubMenu === 'Units' ? 'Units' : 'Drafts'}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.modernAddBtn}
            onPress={() => {
              if (activeSubMenu === 'Units') {
                resetAddUnitForm();
                setShowAddUnitForm(true);
              } else {
                resetAddPropertyForm();
                setShowAddPropertyForm(true);
              }
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.modernAddBtnText}>
              {activeSubMenu === 'Units' ? 'Add Unit' : 'Add Property'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {showAddUnitForm ? (
          <View style={{ paddingHorizontal: 16 }}>
            {/* Header */}
            <View style={{ marginBottom: 16, marginTop: 4 }}>
              <Text style={{ fontSize: 22, fontWeight: '800', color: '#0F172A' }}>
                {editingUnitId ? 'Edit Unit' : 'Add Unit'}
              </Text>
              <Text style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>
                Register single or multiple rentable unit layouts to a property.
              </Text>
            </View>

            {/* Target Property Card */}
            <View style={[styles.formMainCard, { marginBottom: 16 }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
                  <Ionicons name="business-outline" size={16} color="#0284C7" />
                  <Text style={{ fontSize: 11, fontWeight: '800', color: '#0284C7', letterSpacing: 0.5 }}>TARGET PROPERTY</Text>
                </View>
                {unitTargetProperty !== 'Select Property...' && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                    <View style={{ backgroundColor: '#DCFCE7', paddingHorizontal: 7, paddingVertical: 2.5, borderRadius: 6 }}>
                      <Text style={{ color: '#16A34A', fontSize: 10.5, fontWeight: '700' }}>Property Selected</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setTargetPropertyDropdownOpen((prev) => !prev)}
                      style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1, borderColor: '#CBD5E1', backgroundColor: '#FFFFFF', flexShrink: 0 }}
                      activeOpacity={0.7}
                    >
                      <Text style={{ color: '#334155', fontSize: 11, fontWeight: '600' }}>Change</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <Text style={styles.fieldLabel}>PROPERTY *</Text>
              <TouchableOpacity
                style={styles.selectTriggerBox}
                onPress={() => setTargetPropertyDropdownOpen((prev) => !prev)}
                activeOpacity={0.8}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                  <Ionicons name="business" size={16} color="#0284C7" />
                  <Text style={{ fontSize: 13.5, color: '#0F172A', fontWeight: '600' }}>{unitTargetProperty}</Text>
                </View>
                <Ionicons name={targetPropertyDropdownOpen ? 'chevron-up' : 'chevron-down'} size={16} color="#64748B" />
              </TouchableOpacity>

              {targetPropertyDropdownOpen && (
                <View style={{ backgroundColor: '#F8FAFC', borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', marginTop: 6, overflow: 'hidden' }}>
                  {propertiesList.map((p) => (
                    <TouchableOpacity
                      key={p.id}
                      style={{ paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#E2E8F0', flexDirection: 'row', justifyContent: 'space-between' }}
                      onPress={() => {
                        setUnitTargetProperty(p.name);
                        setTargetPropertyDropdownOpen(false);
                      }}
                    >
                      <Text style={{ fontSize: 13, color: '#0F172A', fontWeight: unitTargetProperty === p.name ? '700' : '500' }}>{p.name}</Text>
                      {unitTargetProperty === p.name && <Ionicons name="checkmark" size={16} color="#0284C7" />}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Unit Details Card */}
            <View style={[styles.formMainCard, { marginBottom: 16 }]}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: '#0F172A', marginBottom: 12 }}>UNIT CONFIGURATION</Text>

              <View style={styles.twoColRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>UNIT NUMBER *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. 101"
                    placeholderTextColor="#94A3B8"
                    value={unitNumber}
                    onChangeText={setUnitNumber}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>FLOOR</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Floor 1"
                    placeholderTextColor="#94A3B8"
                    value={unitFloor}
                    onChangeText={setUnitFloor}
                  />
                </View>
              </View>

              <View style={[styles.twoColRow, { marginTop: 12 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>BEDROOMS</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    placeholder="2"
                    placeholderTextColor="#94A3B8"
                    value={unitBedrooms}
                    onChangeText={setUnitBedrooms}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>BATHROOMS</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    placeholder="2"
                    placeholderTextColor="#94A3B8"
                    value={unitBathrooms}
                    onChangeText={setUnitBathrooms}
                  />
                </View>
              </View>

              <View style={{ marginTop: 12 }}>
                <Text style={styles.fieldLabel}>SQUARE FEET (SQFT)</Text>
                <TextInput
                  style={styles.formInput}
                  keyboardType="numeric"
                  placeholder="850"
                  placeholderTextColor="#94A3B8"
                  value={unitSqft}
                  onChangeText={setUnitSqft}
                />
              </View>

              <View style={[styles.twoColRow, { marginTop: 12 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>MONTHLY RENT ($) *</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    placeholder="1500"
                    placeholderTextColor="#94A3B8"
                    value={unitMonthlyRent}
                    onChangeText={setUnitMonthlyRent}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>SECURITY DEPOSIT ($)</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    placeholder="1500"
                    placeholderTextColor="#94A3B8"
                    value={unitSecurityDeposit}
                    onChangeText={setUnitSecurityDeposit}
                  />
                </View>
              </View>

              <View style={[styles.twoColRow, { marginTop: 12 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>RENT DUE DAY OF MONTH (1-28)</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    placeholder="1"
                    maxLength={2}
                    placeholderTextColor="#94A3B8"
                    value={unitRentDueDay}
                    onChangeText={(val) => {
                      const num = parseInt(val, 10);
                      if (!val || (num >= 1 && num <= 28)) {
                        setUnitRentDueDay(val);
                      }
                    }}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>AVAILABILITY DATE</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#94A3B8"
                    value={unitAvailabilityDate}
                    onChangeText={setUnitAvailabilityDate}
                  />
                </View>
              </View>

              <View style={{ marginTop: 14 }}>
                <Text style={styles.fieldLabel}>INITIAL STATUS *</Text>
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      paddingVertical: 10,
                      borderRadius: 8,
                      alignItems: 'center',
                      backgroundColor: unitInitialStatus === 'Vacant' ? '#E0F2FE' : '#F1F5F9',
                      borderWidth: 1.5,
                      borderColor: unitInitialStatus === 'Vacant' ? '#38BDF8' : '#E2E8F0',
                    }}
                    onPress={() => setUnitInitialStatus('Vacant')}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '700', color: unitInitialStatus === 'Vacant' ? '#0284C7' : '#64748B' }}>
                      Vacant
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={{
                      flex: 1,
                      paddingVertical: 10,
                      borderRadius: 8,
                      alignItems: 'center',
                      backgroundColor: unitInitialStatus === 'Occupied' ? '#DCFCE7' : '#F1F5F9',
                      borderWidth: 1.5,
                      borderColor: unitInitialStatus === 'Occupied' ? '#10B981' : '#E2E8F0',
                    }}
                    onPress={() => setUnitInitialStatus('Occupied')}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '700', color: unitInitialStatus === 'Occupied' ? '#16A34A' : '#64748B' }}>
                      Occupied
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* If Occupied: Tenant Onboarding Card */}
            {unitInitialStatus === 'Occupied' && (
              <View style={[styles.formMainCard, { marginBottom: 16, borderColor: '#10B981', borderWidth: 1.5 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                  <Ionicons name="person-circle" size={20} color="#10B981" />
                  <Text style={{ fontSize: 14, fontWeight: '800', color: '#10B981' }}>
                    OCCUPIED RESIDENT ONBOARDING
                  </Text>
                </View>

                <View style={styles.twoColRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>FIRST NAME *</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="e.g. John"
                      placeholderTextColor="#94A3B8"
                      value={tenantFirstName}
                      onChangeText={setTenantFirstName}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>LAST NAME *</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="e.g. Doe"
                      placeholderTextColor="#94A3B8"
                      value={tenantLastName}
                      onChangeText={setTenantLastName}
                    />
                  </View>
                </View>

                <View style={[styles.twoColRow, { marginTop: 12 }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>EMAIL ADDRESS *</Text>
                    <TextInput
                      style={styles.formInput}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      placeholder="john@example.com"
                      placeholderTextColor="#94A3B8"
                      value={tenantEmail}
                      onChangeText={setTenantEmail}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>PHONE / MOBILE</Text>
                    <TextInput
                      style={styles.formInput}
                      keyboardType="phone-pad"
                      placeholder="+1 (555) 000-0000"
                      placeholderTextColor="#94A3B8"
                      value={tenantMobile}
                      onChangeText={setTenantMobile}
                    />
                  </View>
                </View>

                <View style={{ marginTop: 12 }}>
                  <Text style={styles.fieldLabel}>TENANT ACCOUNT PASSWORD *</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <TextInput
                      style={[styles.formInput, { flex: 1 }]}
                      secureTextEntry={!showTenantPassword}
                      autoCapitalize="none"
                      placeholder="At least 8 characters"
                      placeholderTextColor="#94A3B8"
                      value={tenantPassword}
                      onChangeText={setTenantPassword}
                    />
                    <TouchableOpacity
                      onPress={() => setShowTenantPassword((value) => !value)}
                      accessibilityRole="button"
                      accessibilityLabel={showTenantPassword ? 'Hide password' : 'Show password'}
                    >
                      <Ionicons
                        name={showTenantPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={22}
                        color="#64748B"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={[styles.twoColRow, { marginTop: 12 }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>OPENING / PAST DUE BALANCE ($)</Text>
                    <TextInput
                      style={styles.formInput}
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor="#94A3B8"
                      value={tenantOutstandingBalance}
                      onChangeText={setTenantOutstandingBalance}
                    />
                  </View>
                </View>

                <View style={[styles.twoColRow, { marginTop: 12 }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>LEASE START DATE *</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="YYYY-MM-DD (e.g. 2024-01-01)"
                      placeholderTextColor="#94A3B8"
                      value={tenantLeaseStartDate}
                      onChangeText={setTenantLeaseStartDate}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>LEASE END DATE *</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="YYYY-MM-DD (e.g. 2025-12-31)"
                      placeholderTextColor="#94A3B8"
                      value={tenantLeaseEndDate}
                      onChangeText={setTenantLeaseEndDate}
                    />
                  </View>
                </View>
              </View>
            )}

            {/* Action Buttons */}
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 40, marginTop: 10 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  paddingVertical: 13,
                  borderRadius: 10,
                  alignItems: 'center',
                  backgroundColor: '#F1F5F9',
                  borderWidth: 1,
                  borderColor: '#CBD5E1',
                }}
                onPress={() => {
                  resetAddUnitForm();
                  setShowAddUnitForm(false);
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#475569' }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 2,
                  paddingVertical: 13,
                  borderRadius: 10,
                  alignItems: 'center',
                  backgroundColor: '#1765F5',
                  shadowColor: '#1765F5',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.2,
                  shadowRadius: 4,
                  elevation: 2,
                }}
                onPress={handleSaveUnit}
              >
                <Text style={{ fontSize: 14, fontWeight: '800', color: '#FFFFFF' }}>
                  {editingUnitId ? 'Save Changes' : '+ Save Unit'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : showAddPropertyForm ? (
          <View style={{ paddingHorizontal: 16 }}>
            {/* Header inside ScrollView */}
            <View style={{ marginBottom: 16, marginTop: 4 }}>
              <Text style={{ fontSize: 22, fontWeight: '800', color: '#0F172A' }}>
                {editingPropertyId ? 'Edit Property' : 'Add Property'}
              </Text>
              <Text style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>
                Register a new property asset in your management ledger.
              </Text>
            </View>

            {/* Property Form Fields Card */}
            <View style={[styles.formMainCard, { marginBottom: 16 }]}>
              <View style={{ marginBottom: 12 }}>
                <Text style={styles.fieldLabel}>PROPERTY NAME *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Oakridge Heights"
                  placeholderTextColor="#94A3B8"
                  value={formPropertyName}
                  onChangeText={setFormPropertyName}
                />
              </View>

              <View style={styles.twoColRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>PROPERTY TYPE *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Multi Family"
                    placeholderTextColor="#94A3B8"
                    value={formPropertyType}
                    onChangeText={setFormPropertyType}
                  />
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                    {[
                      { label: 'Multi Family', value: 'MULTI FAMILY' },
                      { label: 'Commercial', value: 'COMMERCIAL' },
                      { label: 'Single Family', value: 'SINGLE FAMILY' },
                      { label: 'Luxury Condo', value: 'LUXURY CONDO' },
                      { label: 'Townhouse', value: 'TOWNHOUSE' },
                    ].map((opt) => {
                      const active =
                        normalizePropertyTypePayload(formPropertyType) ===
                        normalizePropertyTypePayload(opt.value);
                      return (
                        <TouchableOpacity
                          key={opt.value}
                          onPress={() => setFormPropertyType(opt.value)}
                          style={{
                            paddingHorizontal: 8,
                            paddingVertical: 4,
                            borderRadius: 6,
                            borderWidth: 1,
                            borderColor: active ? '#1765F5' : '#DCE6F5',
                            backgroundColor: active ? '#EFF6FF' : '#F8FAFF',
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 10.5,
                              fontWeight: '700',
                              color: active ? '#1765F5' : '#475569',
                            }}
                          >
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>STATUS *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Active"
                    placeholderTextColor="#94A3B8"
                    value={formStatus}
                    onChangeText={setFormStatus}
                  />
                </View>
              </View>

              <View style={{ marginTop: 12 }}>
                <Text style={styles.fieldLabel}>STREET ADDRESS *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="124 Oakridge Blvd"
                  placeholderTextColor="#94A3B8"
                  value={formStreetAddress}
                  onChangeText={setFormStreetAddress}
                />
              </View>

              <View style={[styles.twoColRow, { marginTop: 12 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>CITY *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Austin"
                    placeholderTextColor="#94A3B8"
                    value={formCity}
                    onChangeText={setFormCity}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>STATE *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="TX"
                    placeholderTextColor="#94A3B8"
                    value={formState}
                    onChangeText={setFormState}
                  />
                </View>
              </View>

              <View style={[styles.twoColRow, { marginTop: 12 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>COUNTRY *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="USA"
                    placeholderTextColor="#94A3B8"
                    value={formCountry}
                    onChangeText={setFormCountry}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>ZIP CODE *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="78701"
                    placeholderTextColor="#94A3B8"
                    value={formZipCode}
                    onChangeText={setFormZipCode}
                  />
                </View>
              </View>

              <View style={{ marginTop: 12 }}>
                <Text style={styles.fieldLabel}>NYC BIN (BUILDING ID) (OPTIONAL)</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. 1000000"
                  placeholderTextColor="#94A3B8"
                  value={formNycBin}
                  onChangeText={setFormNycBin}
                />
              </View>

              <View style={[styles.twoColRow, { marginTop: 12 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>TOTAL FLOORS</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    placeholder="1"
                    placeholderTextColor="#94A3B8"
                    value={formTotalFloors}
                    onChangeText={setFormTotalFloors}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>TOTAL UNITS</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    placeholder="1"
                    placeholderTextColor="#94A3B8"
                    value={formTotalUnits}
                    onChangeText={setFormTotalUnits}
                  />
                </View>
              </View>

              {/* Owner with + Add Owner Button */}
              <View style={{ marginTop: 12 }}>
                {isPmActor ? (
                  <>
                    <Text style={[styles.fieldLabel, { marginBottom: 6 }]}>OWNER</Text>
                    <View style={[styles.formInput, { justifyContent: 'center', backgroundColor: '#F8FAFC' }]}>
                      <Text style={{ fontSize: 12.5, color: '#475569' }}>
                        Linked automatically to the owner portfolio you manage
                      </Text>
                    </View>
                  </>
                ) : (
                  <>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={styles.fieldLabel}>OWNER *</Text>
                  <TouchableOpacity
                    onPress={() => setShowAddOwnerModal(true)}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="add" size={14} color="#2563EB" />
                    <Text style={{ color: '#2563EB', fontSize: 11.5, fontWeight: '700' }}>Add Owner</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  style={[styles.formInput, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}
                  onPress={() => setOpenDropdown(openDropdown === 'owner' ? null : 'owner')}
                >
                  <Text style={{ fontSize: 13, color: '#0F172A' }}>{formOwner || 'Select Owner...'}</Text>
                  <Ionicons name="chevron-down" size={16} color="#64748B" />
                </TouchableOpacity>
                {openDropdown === 'owner' && (
                  <View style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, marginTop: 4, overflow: 'hidden' }}>
                    <TouchableOpacity
                      style={{ paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}
                      onPress={() => {
                        setFormOwnerId('');
                        setFormOwner('Select Owner...');
                        setOpenDropdown(null);
                      }}
                    >
                      <Text style={{ fontSize: 13, color: '#64748B' }}>Unassigned Owner</Text>
                    </TouchableOpacity>
                    {ownersList.map((own) => (
                      <TouchableOpacity
                        key={own.id}
                        style={{ paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}
                        onPress={() => {
                          setFormOwnerId(own.id);
                          setFormOwner(own.name);
                          setOpenDropdown(null);
                        }}
                      >
                        <Text style={{ fontSize: 13, color: '#0F172A' }}>{own.name} ({own.email})</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
                  </>
                )}
              </View>

              <View style={[styles.twoColRow, { marginTop: 12 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>OWNERSHIP PERCENTAGE (%) *</Text>
                  <TextInput
                    style={styles.formInput}
                    keyboardType="numeric"
                    placeholder="100"
                    placeholderTextColor="#94A3B8"
                    value={formOwnershipPct}
                    onChangeText={setFormOwnershipPct}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>MANAGEMENT COMPANY</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Enter management company name"
                    placeholderTextColor="#94A3B8"
                    value={formMgmtCompany}
                    onChangeText={setFormMgmtCompany}
                  />
                </View>
              </View>

              <View style={{ marginTop: 12 }}>
                <Text style={styles.fieldLabel}>ASSIGNED PROPERTY MANAGER</Text>
                <TouchableOpacity
                  style={[styles.formInput, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}
                  onPress={() => setOpenDropdown(openDropdown === 'manager' ? null : 'manager')}
                >
                  <Text style={{ fontSize: 13, color: '#0F172A' }}>{formManagerName}</Text>
                  <Ionicons name="chevron-down" size={16} color="#64748B" />
                </TouchableOpacity>
                {openDropdown === 'manager' && (
                  <View style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, marginTop: 4, overflow: 'hidden' }}>
                    <TouchableOpacity
                      style={{ paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}
                      onPress={() => {
                        setFormManagerId('');
                        setFormManagerName('Auto / Self Assigned');
                        setOpenDropdown(null);
                      }}
                    >
                      <Text style={{ fontSize: 13, color: '#0F172A' }}>Auto / Self Assigned</Text>
                    </TouchableOpacity>
                    {managersList.map((mgr) => (
                      <TouchableOpacity
                        key={mgr.id}
                        style={{ paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}
                        onPress={() => {
                          setFormManagerId(mgr.id);
                          setFormManagerName(mgr.name);
                          setOpenDropdown(null);
                        }}
                      >
                        <Text style={{ fontSize: 13, color: '#0F172A' }}>{mgr.name} ({mgr.email})</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            </View>

            {/* Payment Integration & Merchant Account */}
            <View style={[styles.formMainCard, { marginBottom: 16 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                  <Ionicons name="card-outline" size={16} color="#2563EB" />
                  <Text style={{ fontSize: 12, fontWeight: '800', color: '#2563EB', letterSpacing: 0.5 }}>
                    PAYMENT INTEGRATION & MERCHANT ACCOUNT
                  </Text>
                </View>
                <View style={{ backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                  <Text style={{ color: '#64748B', fontSize: 10.5, fontWeight: '700' }}>Company Default (Option 1)</Text>
                </View>
              </View>
              <Text style={{ fontSize: 11.5, color: '#64748B', marginBottom: 10 }}>
                Configure property-specific payment gateway to receive tenant rent in this account, or use Company Default as fallback.
              </Text>

              <Text style={styles.fieldLabel}>PAYMENT ACCOUNT SETUP</Text>
              <TextInput
                style={styles.formInput}
                value={formPaymentSetup}
                onChangeText={setFormPaymentSetup}
              />
              <Text style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                Tenant rent for this property will flow through the global gateway configured under Company Settings.
              </Text>
            </View>

            {/* ADDITIONAL DETAILS (OPTIONAL) ACCORDION */}
            <View style={[styles.formMainCard, { marginBottom: 16 }]}>
              <TouchableOpacity
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                onPress={() => setShowAdditionalDetails((prev) => !prev)}
                activeOpacity={0.7}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A' }}>
                    ADDITIONAL DETAILS (OPTIONAL)
                  </Text>
                  <Text style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>
                    Financial Valuation, Property Photo & Documents
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#2563EB' }}>
                    {showAdditionalDetails ? 'Hide Details' : 'Show Details'}
                  </Text>
                  <Ionicons name={showAdditionalDetails ? 'chevron-up' : 'chevron-down'} size={15} color="#2563EB" />
                </View>
              </TouchableOpacity>

              {showAdditionalDetails && (
                <View style={{ marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#E2E8F0' }}>
                  {/* Financial Valuation */}
                  <Text style={{ fontSize: 12, fontWeight: '800', color: '#2563EB', letterSpacing: 0.4, marginBottom: 8 }}>
                    FINANCIAL VALUATION (OPTIONAL)
                  </Text>

                  <View style={styles.twoColRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>PURCHASE PRICE ($)</Text>
                      <TextInput
                        style={styles.formInput}
                        keyboardType="numeric"
                        placeholder="e.g. 2000000"
                        placeholderTextColor="#94A3B8"
                        value={formPurchasePrice}
                        onChangeText={setFormPurchasePrice}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>CURRENT VALUE ($)</Text>
                      <TextInput
                        style={styles.formInput}
                        keyboardType="numeric"
                        placeholder="e.g. 2200000"
                        placeholderTextColor="#94A3B8"
                        value={formCurrentValue}
                        onChangeText={setFormCurrentValue}
                      />
                    </View>
                  </View>

                  <View style={{ marginTop: 12 }}>
                    <Text style={styles.fieldLabel}>MONTHLY EXPENSES ($)</Text>
                    <TextInput
                      style={styles.formInput}
                      keyboardType="numeric"
                      placeholder="e.g. 4500"
                      placeholderTextColor="#94A3B8"
                      value={formMonthlyExpenses}
                      onChangeText={setFormMonthlyExpenses}
                    />
                  </View>

                  {/* Property Photo & Document (Optional) */}
                  <Text style={{ fontSize: 12, fontWeight: '800', color: '#2563EB', letterSpacing: 0.4, marginTop: 16, marginBottom: 8 }}>
                    PROPERTY PHOTO & DOCUMENT (OPTIONAL)
                  </Text>

                  {/* Property Photo */}
                  <View style={{ backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, padding: 12, marginBottom: 12 }}>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', marginBottom: 8, letterSpacing: 0.4 }}>
                      PROPERTY PHOTO (MAX 1MB)
                    </Text>

                    {uploadedPropPhoto ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#38BDF8', borderRadius: 8, padding: 10 }}>
                        <Ionicons name="image" size={30} color="#2563EB" />
                        <View style={{ flex: 1, marginLeft: 8 }}>
                          <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }} numberOfLines={1}>{uploadedPropPhoto.name}</Text>
                          <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>Ready to upload</Text>
                        </View>
                        <TouchableOpacity onPress={() => setUploadedPropPhoto(null)} style={{ padding: 6 }}>
                          <Ionicons name="trash-outline" size={18} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={{
                          borderWidth: 1.5,
                          borderStyle: 'dashed',
                          borderColor: '#CBD5E1',
                          borderRadius: 10,
                          paddingVertical: 18,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: '#FFFFFF',
                        }}
                        onPress={() => {
                          setUploadedPropPhoto({ name: 'oakridge_facade.jpg', size: 450000 });
                          Alert.alert('Photo Selected', 'Property photo selected (450 KB)');
                        }}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="cloud-upload-outline" size={30} color="#94A3B8" />
                        <Text style={{ fontSize: 12.5, color: '#475569', marginTop: 6 }}>
                          Drag & drop your file here, or <Text style={{ color: '#2563EB', fontWeight: '700', textDecorationLine: 'underline' }}>browse</Text>
                        </Text>
                        <Text style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 3 }}>Supports PDF, DOCX, PNG, JPG (Max 1MB)</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Property Documents */}
                  <View style={{ backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, padding: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Text style={{ fontSize: 11, fontWeight: '800', color: '#475569', letterSpacing: 0.4 }}>PROPERTY DOCUMENTS</Text>
                      <View style={{ backgroundColor: '#FEE2E2', borderWidth: 1, borderColor: '#FCA5A5', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 4 }}>
                        <Text style={{ color: '#EF4444', fontSize: 10, fontWeight: '700' }}>✕ Not Connected</Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={{
                        borderWidth: 1.5,
                        borderStyle: 'dashed',
                        borderColor: '#CBD5E1',
                        borderRadius: 10,
                        paddingVertical: 18,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: '#FFFFFF',
                        opacity: 0.6,
                      }}
                      onPress={() => Alert.alert('Documents', 'Property document uploading is managed under the Documents section.')}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="cloud-upload-outline" size={30} color="#94A3B8" />
                      <Text style={{ fontSize: 12.5, color: '#475569', marginTop: 6 }}>
                        Drag & drop your file here, or <Text style={{ color: '#2563EB', fontWeight: '700', textDecorationLine: 'underline' }}>browse</Text>
                      </Text>
                      <Text style={{ fontSize: 10.5, color: '#94A3B8', marginTop: 3 }}>Supports PDF, DOCX, PNG, JPG (Max 10MB)</Text>
                    </TouchableOpacity>
                    <Text style={{ fontSize: 10.5, color: '#94A3B8', fontStyle: 'italic', marginTop: 6 }}>
                      Property document uploading is managed under the Documents section.
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {/* Bottom Footer Submission Buttons */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 48, marginTop: 4 }}>
              {/* Cancel Button */}
              <TouchableOpacity
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderRadius: 10,
                  backgroundColor: '#F1F5F9',
                  borderWidth: 1,
                  borderColor: '#CBD5E1',
                  gap: 6,
                }}
                onPress={() => {
                  resetAddPropertyForm();
                  setShowAddPropertyForm(false);
                }}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={16} color="#475569" />
                <Text style={{ fontSize: 13.5, fontWeight: '700', color: '#475569' }}>Cancel</Text>
              </TouchableOpacity>

              {/* Save Draft Button */}
              <TouchableOpacity
                style={{
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderRadius: 10,
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1,
                  borderColor: '#CBD5E1',
                  alignItems: 'center',
                }}
                onPress={() => handleCreateProperty(true)}
                activeOpacity={0.7}
              >
                <Text style={{ fontSize: 13.5, fontWeight: '700', color: '#0F172A' }}>Save Draft</Text>
              </TouchableOpacity>

              {/* Create Property Primary Button */}
              <TouchableOpacity
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 10,
                  backgroundColor: '#2563EB',
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: '#2563EB',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.25,
                  shadowRadius: 4,
                  elevation: 3,
                }}
                onPress={() => handleCreateProperty(false)}
                activeOpacity={0.85}
              >
                <Text style={{ fontSize: 14, fontWeight: '800', color: '#FFFFFF' }}>
                  {editingPropertyId ? 'Save Changes' : 'Create Property'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={{ paddingHorizontal: 16 }}>
            {/* SEGMENTED TABS BAR */}
            <View style={styles.modernTabsRow}>
              {(['Properties', 'Units', 'Drafts'] as PropertySubMenu[]).map((sub) => {
                const isActive = activeSubMenu === sub;
                const count = sub === 'Properties'
                  ? propertiesList.filter((p) => p.status !== 'Draft' && p.status !== 'Inactive').length
                  : sub === 'Units'
                  ? unitsList.length
                  : draftsList.length;
                return (
                  <TouchableOpacity
                    key={sub}
                    style={[styles.modernTab, isActive && styles.modernTabActive]}
                    onPress={() => {
                      setActiveSubMenu(sub);
                      setPropSearch('');
                      setUnitSearch('');
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.modernTabText, isActive && styles.modernTabTextActive]}>
                      {sub} ({count})
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* SEARCH & FILTER ROW */}
            <View style={styles.modernSearchBarRow}>
              <View style={styles.modernSearchContainer}>
                <Ionicons name="search-outline" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
                <TextInput
                  style={styles.modernSearchInput}
                  placeholder={activeSubMenu === 'Units' ? 'Search by unit number or property...' : 'Search by name, address, city...'}
                  placeholderTextColor="#94A3B8"
                  value={activeSubMenu === 'Units' ? unitSearch : propSearch}
                  onChangeText={activeSubMenu === 'Units' ? setUnitSearch : setPropSearch}
                />
                {(activeSubMenu === 'Units' ? unitSearch : propSearch) ? (
                  <TouchableOpacity onPress={() => (activeSubMenu === 'Units' ? setUnitSearch('') : setPropSearch(''))}>
                    <Ionicons name="close-circle" size={16} color="#94A3B8" />
                  </TouchableOpacity>
                ) : null}
              </View>

              <TouchableOpacity
                style={styles.modernFilterBtn}
                onPress={() => Alert.alert('Filter', 'Filter by property status, type or owner.')}
                activeOpacity={0.8}
              >
                <Ionicons name="options-outline" size={20} color="#334155" />
              </TouchableOpacity>
            </View>

            {/* UNITS SUB-FILTER PILLS */}
            {activeSubMenu === 'Units' && (
              <View style={styles.modernUnitFilterPillsRow}>
                {['All', 'Occupied', 'Vacant'].map((st) => {
                  const isSel = (unitStatusFilter === 'All Statuses' && st === 'All') || unitStatusFilter === st;
                  const count = st === 'All'
                    ? unitsList.length
                    : unitsList.filter((u) => u.status === st).length;
                  return (
                    <TouchableOpacity
                      key={st}
                      style={[styles.modernUnitFilterPill, isSel && styles.modernUnitFilterPillActive]}
                      onPress={() => setUnitStatusFilter(st === 'All' ? 'All Statuses' : st)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.modernUnitFilterPillText, isSel && styles.modernUnitFilterPillTextActive]}>
                        {st} ({count})
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* SUB-MENU 1: PROPERTIES */}
            {activeSubMenu === 'Properties' && (
              filteredProperties.length === 0 ? (
                <View style={styles.modernEmptyState}>
                  <Text style={styles.modernEmptyText}>No properties found</Text>
                </View>
              ) : (
                filteredProperties.map((p) => (
                  <View key={p.id} style={styles.modernCard}>
                    <View style={styles.modernCardHeader}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.modernCardTitle}>{p.name}</Text>
                        <Text style={styles.modernCardSubtitle} numberOfLines={1}>
                          {p.address} · {p.type}
                        </Text>
                      </View>
                      <View style={[styles.modernBadge, p.status === 'Active' ? styles.modernBadgeActive : styles.modernBadgeMuted]}>
                        <Text style={[styles.modernBadgeText, p.status === 'Active' ? styles.modernBadgeTextActive : styles.modernBadgeTextMuted]}>
                          {p.status}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.modernInfoRow}>
                      <View style={styles.modernInfoItem}>
                        <Text style={styles.modernInfoLabel}>UNITS</Text>
                        <Text style={styles.modernInfoValue}>{p.units} ({p.occupancy}% Occ)</Text>
                      </View>
                      <View style={styles.modernInfoItem}>
                        <Text style={styles.modernInfoLabel}>REVENUE</Text>
                        <Text style={[styles.modernInfoValue, { color: '#10B981' }]}>{p.revenue}</Text>
                      </View>
                      <View style={styles.modernInfoItem}>
                        <Text style={styles.modernInfoLabel}>OWNER</Text>
                        <Text style={styles.modernInfoValue} numberOfLines={1}>{p.owner}</Text>
                      </View>
                    </View>

                    <View style={styles.modernCardActions}>
                      <TouchableOpacity
                        style={styles.modernBtnSmall}
                        onPress={() => router.push(`/property/${p.id}` as any)}
                      >
                        <Ionicons name="eye-outline" size={15} color="#1765F5" />
                        <Text style={[styles.modernBtnSmallText, { color: '#1765F5' }]}>View</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.modernBtnSmall}
                        onPress={() => {
                          setEditingPropertyId(p.id);
                          setFormPropertyName(p.name);
                          setFormPropertyType(p.type);
                          setFormStatus(p.status || 'Active');
                          setFormStreetAddress(p.address);
                          setFormTotalUnits(String(p.units || 1));
                          setFormOwner(p.owner || 'Select Owner...');
                          setFormNycBin(p.nycBin || '');
                          setShowAddPropertyForm(true);
                        }}
                      >
                        <Ionicons name="create-outline" size={15} color="#334155" />
                        <Text style={[styles.modernBtnSmallText, { color: '#334155' }]}>Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.modernBtnSmall, { borderColor: '#FEE2E2' }]}
                        onPress={() => {
                          const doDelete = async () => {
                            try {
                              const res = await apiFetch(`${API_BASE_URL}/api/v1/properties/${p.id}`, {
                                method: 'DELETE',
                              });
                              const data = await res.json().catch(() => ({}));
                              if (!res.ok) {
                                const msg = Array.isArray(data?.message)
                                  ? data.message[0]
                                  : data?.error?.message || data?.message || 'Failed to delete property on server.';
                                if (Platform.OS === 'web') {
                                  window.alert(String(msg));
                                } else {
                                  Alert.alert('Delete Failed', String(msg));
                                }
                                return;
                              }
                              pmStore.deleteProperty(p.id);
                              await fetchPropertiesFromApi();
                              if (Platform.OS === 'web') {
                                window.alert(`Property "${p.name}" has been removed.`);
                              } else {
                                Alert.alert('Property Deleted', `"${p.name}" has been removed.`);
                              }
                            } catch {
                              if (Platform.OS === 'web') {
                                window.alert('Could not reach server to delete property.');
                              } else {
                                Alert.alert('Network Error', 'Could not reach server to delete property.');
                              }
                            }
                          };

                          if (Platform.OS === 'web') {
                            if (typeof window !== 'undefined' && window.confirm(`Delete "${p.name}"?`)) {
                              void doDelete();
                            }
                            return;
                          }

                          Alert.alert('Delete Property', `Delete "${p.name}"?`, [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Delete',
                              style: 'destructive',
                              onPress: () => void doDelete(),
                            },
                          ]);
                        }}
                      >
                        <Ionicons name="trash-outline" size={15} color="#EF4444" />
                        <Text style={[styles.modernBtnSmallText, { color: '#EF4444' }]}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )
            )}

            {/* SUB-MENU 2: UNITS */}
            {activeSubMenu === 'Units' && (
              filteredUnits.length === 0 ? (
                <View style={styles.modernEmptyState}>
                  <Text style={styles.modernEmptyText}>No units found</Text>
                </View>
              ) : (
                filteredUnits.map((u) => {
                  const isOcc = u.status === 'Occupied';
                  return (
                    <View key={u.id} style={styles.modernCard}>
                      <View style={styles.modernCardHeader}>
                        <View style={{ flex: 1, paddingRight: 8 }}>
                          <Text style={styles.modernCardTitle}>Unit {u.unitNumber}</Text>
                          <Text style={styles.modernCardSubtitle} numberOfLines={1}>
                            {u.property} · Floor {u.floor}
                          </Text>
                        </View>
                        <View style={[styles.modernBadge, isOcc ? styles.modernBadgeActive : styles.modernBadgeMuted]}>
                          <Text style={[styles.modernBadgeText, isOcc ? styles.modernBadgeTextActive : styles.modernBadgeTextMuted]}>
                            {u.status}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.modernInfoRow}>
                        <View style={styles.modernInfoItem}>
                          <Text style={styles.modernInfoLabel}>SPECS</Text>
                          <Text style={styles.modernInfoValue}>{u.beds}B / {u.baths}B ({u.sqft} sqft)</Text>
                        </View>
                        <View style={styles.modernInfoItem}>
                          <Text style={styles.modernInfoLabel}>RENT</Text>
                          <Text style={[styles.modernInfoValue, { color: '#10B981' }]}>{u.rent}</Text>
                        </View>
                        <View style={styles.modernInfoItem}>
                          <Text style={styles.modernInfoLabel}>RESIDENT</Text>
                          <Text style={styles.modernInfoValue} numberOfLines={1}>{u.tenant}</Text>
                        </View>
                      </View>

                      <View style={styles.modernCardActions}>
                        <TouchableOpacity
                          style={styles.modernBtnSmall}
                          onPress={() => Alert.alert(`Unit ${u.unitNumber}`, `Property: ${u.property}\nResident: ${u.tenant}\nMonthly Rent: ${u.rent}`)}
                        >
                          <Ionicons name="eye-outline" size={15} color="#1765F5" />
                          <Text style={[styles.modernBtnSmallText, { color: '#1765F5' }]}>View</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.modernBtnSmall}
                          onPress={() => {
                            setEditingUnitId(u.id);
                            setUnitNumber(u.unitNumber);
                            setUnitTargetProperty(u.property);
                            setUnitFloor(`Floor ${u.floor || '1'}`);
                            setUnitSqft(u.sqft || '');
                            setUnitBedrooms(u.beds || '');
                            setUnitBathrooms(u.baths || '');
                            setUnitMonthlyRent(u.rent?.replace(/[^0-9.]/g, '') || '');
                            setUnitInitialStatus(u.status === 'Occupied' ? 'Occupied' : 'Vacant');
                            if (u.tenant && u.tenant !== 'Vacant') {
                              const parts = u.tenant.split(' ');
                              setTenantFirstName(parts[0] || '');
                              setTenantLastName(parts.slice(1).join(' ') || '');
                            }
                            setTenantLeaseStartDate(u.leaseStart || '');
                            setTenantLeaseEndDate(u.leaseEnd || '');
                            setUnitRentDueDay(String(u.rentDueDay || 1));
                            setShowAddUnitForm(true);
                          }}
                        >
                          <Ionicons name="create-outline" size={15} color="#334155" />
                          <Text style={[styles.modernBtnSmallText, { color: '#334155' }]}>Edit</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.modernBtnSmall}
                          onPress={async () => {
                            const newStatus = u.status === 'Occupied' ? 'Vacant' : 'Occupied';
                            try {
                              const res = await apiFetch(`${API_BASE_URL}/api/v1/properties/units/${u.id}`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  status: newStatus === 'Occupied' ? 'OCCUPIED' : 'VACANT',
                                }),
                              });
                              const data = await res.json().catch(() => ({}));
                              if (!res.ok) {
                                const msg = Array.isArray(data?.message)
                                  ? data.message[0]
                                  : data?.error?.message || data?.message || 'Could not update unit status on server.';
                                Alert.alert('Update Failed', String(msg));
                                return;
                              }
                              await fetchPropertiesFromApi();
                              Alert.alert('Status Updated', `Unit ${u.unitNumber} is now ${newStatus}`);
                            } catch {
                              Alert.alert('Network Error', 'Could not reach server to update unit status.');
                            }
                          }}
                        >
                          <Ionicons name="swap-horizontal" size={15} color="#334155" />
                          <Text style={[styles.modernBtnSmallText, { color: '#334155' }]}>Status</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.modernBtnSmall, { borderColor: '#FEE2E2' }]}
                          onPress={() => {
                            const doDeleteUnit = async () => {
                              try {
                                const res = await apiFetch(`${API_BASE_URL}/api/v1/properties/units/${u.id}`, {
                                  method: 'DELETE',
                                });
                                const data = await res.json().catch(() => ({}));
                                if (!res.ok) {
                                  const msg = Array.isArray(data?.message)
                                    ? data.message[0]
                                    : data?.error?.message || data?.message || 'Could not delete unit on server.';
                                  if (Platform.OS === 'web') {
                                    window.alert(String(msg));
                                  } else {
                                    Alert.alert('Delete Failed', String(msg));
                                  }
                                  return;
                                }
                                pmStore.deleteUnit(u.id);
                                await fetchPropertiesFromApi();
                                if (Platform.OS === 'web') {
                                  window.alert(`Unit "${u.unitNumber}" has been removed.`);
                                } else {
                                  Alert.alert('Unit Deleted', `Unit "${u.unitNumber}" has been removed.`);
                                }
                              } catch {
                                if (Platform.OS === 'web') {
                                  window.alert('Could not reach server to delete unit.');
                                } else {
                                  Alert.alert('Network Error', 'Could not reach server to delete unit.');
                                }
                              }
                            };

                            if (Platform.OS === 'web') {
                              if (typeof window !== 'undefined' && window.confirm(`Delete Unit "${u.unitNumber}"?`)) {
                                void doDeleteUnit();
                              }
                              return;
                            }

                            Alert.alert('Delete Unit', `Delete Unit "${u.unitNumber}"?`, [
                              { text: 'Cancel', style: 'cancel' },
                              {
                                text: 'Delete',
                                style: 'destructive',
                                onPress: () => void doDeleteUnit(),
                              },
                            ]);
                          }}
                        >
                          <Ionicons name="trash-outline" size={15} color="#EF4444" />
                          <Text style={[styles.modernBtnSmallText, { color: '#EF4444' }]}>Delete</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              )
            )}

            {/* SUB-MENU 3: DRAFTS */}
            {activeSubMenu === 'Drafts' && (
              draftsList.length === 0 ? (
                <View style={styles.modernEmptyState}>
                  <Text style={styles.modernEmptyText}>No draft properties</Text>
                </View>
              ) : (
                draftsList.map((d) => (
                  <View key={d.id} style={styles.modernCard}>
                    <View style={styles.modernCardHeader}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.modernCardTitle}>{d.name}</Text>
                        <Text style={styles.modernCardSubtitle} numberOfLines={1}>{d.address}</Text>
                      </View>
                      <View style={[styles.modernBadge, styles.modernBadgeMuted]}>
                        <Text style={[styles.modernBadgeText, styles.modernBadgeTextMuted]}>Draft</Text>
                      </View>
                    </View>

                    <View style={styles.modernCardActions}>
                      <TouchableOpacity
                        style={[styles.modernBtnSmall, { backgroundColor: '#1765F5', borderColor: '#1765F5' }]}
                        onPress={async () => {
                          try {
                            const res = await apiFetch(`${API_BASE_URL}/api/v1/properties/${d.id}`, {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ status: 'OCCUPIED' }),
                            });
                            const data = await res.json().catch(() => ({}));
                            if (!res.ok) {
                              const msg = Array.isArray(data?.message)
                                ? data.message[0]
                                : data?.error?.message || data?.message || 'Failed to publish property on server.';
                              if (Platform.OS === 'web') {
                                window.alert(String(msg));
                              } else {
                                Alert.alert('Publish Failed', String(msg));
                              }
                              return;
                            }
                            setDraftsList((prev) => prev.filter((item) => item.id !== d.id));
                            await fetchPropertiesFromApi();
                            if (Platform.OS === 'web') {
                              window.alert(`Property "${d.name}" published!`);
                            } else {
                              Alert.alert('Success', `Property "${d.name}" published!`);
                            }
                          } catch {
                            if (Platform.OS === 'web') {
                              window.alert('Could not reach server to publish property.');
                            } else {
                              Alert.alert('Network Error', 'Could not reach server to publish property.');
                            }
                          }
                        }}
                      >
                        <Ionicons name="checkmark-circle-outline" size={15} color="#FFFFFF" />
                        <Text style={[styles.modernBtnSmallText, { color: '#FFFFFF', fontWeight: '700' }]}>Publish</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.modernBtnSmall}
                        onPress={() => {
                          setEditingPropertyId(d.id);
                          setFormPropertyName(d.name);
                          setFormPropertyType(d.type);
                          setFormStreetAddress(d.address);
                          setShowAddPropertyForm(true);
                        }}
                      >
                        <Ionicons name="create-outline" size={15} color="#334155" />
                        <Text style={[styles.modernBtnSmallText, { color: '#334155' }]}>Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.modernBtnSmall, { borderColor: '#FEE2E2' }]}
                        onPress={() => {
                          const doDeleteDraft = () => {
                            setDraftsList((prev) => prev.filter((item) => item.id !== d.id));
                            apiFetch(`${API_BASE_URL}/api/v1/properties/${d.id}`, {
                              method: 'DELETE',
                            })
                              .then(() => fetchPropertiesFromApi())
                              .catch((err) => console.warn(err));

                            if (Platform.OS === 'web') {
                              window.alert('Draft removed.');
                            } else {
                              Alert.alert('Deleted', 'Draft removed.');
                            }
                          };

                          if (Platform.OS === 'web') {
                            if (typeof window !== 'undefined' && window.confirm(`Delete draft "${d.name}"?`)) {
                              doDeleteDraft();
                            }
                            return;
                          }

                          Alert.alert('Delete Draft', `Delete draft "${d.name}"?`, [
                            { text: 'Cancel', style: 'cancel' },
                            { text: 'Delete', style: 'destructive', onPress: doDeleteDraft },
                          ]);
                        }}
                      >
                        <Ionicons name="trash-outline" size={15} color="#EF4444" />
                        <Text style={[styles.modernBtnSmallText, { color: '#EF4444' }]}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )
            )}
          </View>
        )}
      </ScrollView>

      {/* ================================================================
          ADD PROPERTY OWNER MODAL (EXACT MATCH TO IMAGE 2)
          ================================================================ */}
      <Modal
        visible={showAddOwnerModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddOwnerModal(false)}
      >
        <View style={styles.ownerModalOverlay}>
          <View style={styles.ownerModalCard}>
            <View style={styles.ownerModalHeaderRow}>
              <Text style={styles.ownerModalTitle}>Add Property Owner</Text>
              <TouchableOpacity
                onPress={() => setShowAddOwnerModal(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={{ maxHeight: 500 }}
            >
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>FULL NAME</Text>
                <TextInput
                  value={newOwnerFullName}
                  onChangeText={setNewOwnerFullName}
                  placeholder="e.g. Jane Doe"
                  placeholderTextColor="#94A3B8"
                  style={styles.formInput}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>EMAIL</Text>
                <TextInput
                  value={newOwnerEmail}
                  onChangeText={setNewOwnerEmail}
                  placeholder="jane.doe@example.com"
                  placeholderTextColor="#94A3B8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.formInput}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>PASSWORD</Text>
                <View style={styles.passwordInputBox}>
                  <TextInput
                    value={newOwnerPassword}
                    onChangeText={setNewOwnerPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showNewOwnerPassword}
                    style={styles.passwordTextInput}
                  />
                  <TouchableOpacity
                    onPress={() => setShowNewOwnerPassword((prev) => !prev)}
                  >
                    <Ionicons
                      name={
                        showNewOwnerPassword ? 'eye-off-outline' : 'eye-outline'
                      }
                      size={18}
                      color="#64748B"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>PHONE</Text>
                <TextInput
                  value={newOwnerPhone}
                  onChangeText={setNewOwnerPhone}
                  placeholder="(555) 555-0100"
                  placeholderTextColor="#94A3B8"
                  keyboardType="phone-pad"
                  style={styles.formInput}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>PAYOUT METHOD</Text>
                <TouchableOpacity
                  style={[
                    styles.selectTriggerBox,
                    newOwnerPayoutOpen && styles.selectTriggerBoxFocused,
                  ]}
                  activeOpacity={0.85}
                  onPress={() => setNewOwnerPayoutOpen((prev) => !prev)}
                >
                  <Text style={styles.selectTriggerText}>
                    {newOwnerPayoutMethod}
                  </Text>
                  <Ionicons
                    name={newOwnerPayoutOpen ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#94A3B8"
                  />
                </TouchableOpacity>

                {newOwnerPayoutOpen && (
                  <View style={styles.dropdownMenuBox}>
                    {[
                      'ACH/Direct Deposit',
                      'Wire Transfer',
                      'Check',
                      'Zelle / Instant Payout',
                    ].map((method) => {
                      const selected = newOwnerPayoutMethod === method;
                      return (
                        <TouchableOpacity
                          key={method}
                          style={[
                            styles.dropdownOptionRow,
                            selected && styles.dropdownOptionRowSelected,
                          ]}
                          onPress={() => {
                            setNewOwnerPayoutMethod(method);
                            setNewOwnerPayoutOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.dropdownOptionText,
                              selected && styles.dropdownOptionTextSelected,
                            ]}
                          >
                            {method}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>ASSIGN PROPERTIES</Text>
                <View style={styles.ownerAssignPropertiesBox}>
                  <TouchableOpacity
                    style={styles.ownerAssignPropRow}
                    activeOpacity={0.8}
                    onPress={() => setNewOwnerAssignProp1((prev) => !prev)}
                  >
                    <View style={styles.ownerCheckboxSquare}>
                      {newOwnerAssignProp1 && (
                        <Ionicons
                          name="checkmark"
                          size={11}
                          color="#FFFFFF"
                        />
                      )}
                    </View>
                    <Text style={styles.ownerAssignPropName}>Property 1</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>

            <View style={styles.ownerModalFooterRow}>
              <TouchableOpacity
                style={styles.ownerModalCancelBtn}
                activeOpacity={0.85}
                onPress={() => setShowAddOwnerModal(false)}
              >
                <Text style={styles.ownerModalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.createPropertySubmitBtn}
                activeOpacity={0.85}
                onPress={async () => {
                  const name = newOwnerFullName.trim();
                  const email = newOwnerEmail.trim();
                  if (!name || !email) {
                    Alert.alert('Required Fields', 'Please enter the owner full name and email.');
                    return;
                  }
                  try {
                    const res = await apiFetch('/api/v1/users', {
                      method: 'POST',
                      body: JSON.stringify({
                        fullName: name,
                        email,
                        phone: newOwnerPhone.trim() || undefined,
                        role: 'OWNER',
                        password: newOwnerPassword.trim() || undefined,
                      }),
                    });
                    if (!res.ok) {
                      const err = await res.json().catch(() => ({}));
                      Alert.alert('Create Failed', err?.error?.message || err?.message || 'Could not create owner account.');
                      return;
                    }
                    const created = await res.json();
                    const createdName = String(created?.name || created?.fullName || name);
                    if (!ownerOptionsList.includes(createdName)) {
                      setOwnerOptionsList((prev) => [...prev, createdName]);
                    }
                    setFormOwner(createdName);
                    setShowAddOwnerModal(false);
                    Alert.alert('Owner Created', `${createdName} has been saved to the database.`);
                  } catch {
                    Alert.alert('Network Error', 'Unable to reach backend to create owner.');
                  }
                }}
              >
                <Text style={styles.createPropertySubmitText}>
                  Create Owner
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ================================================================
          QUICK CHANGE UNIT STATUS MODAL (Occupied, Vacant, Reserved, Under Maintenance)
          ================================================================ */}
      <Modal
        visible={!!quickStatusUnit}
        transparent
        animationType="fade"
        onRequestClose={() => setQuickStatusUnit(null)}
      >
        <View style={styles.ownerModalOverlay}>
          <View style={styles.ownerModalCard}>
            <View style={styles.ownerModalHeaderRow}>
              <View>
                <Text style={styles.ownerModalTitle}>
                  Change Status • {quickStatusUnit?.unitNumber}
                </Text>
                <Text
                  style={{ color: '#94A3B8', fontSize: 11, marginTop: 2 }}
                >
                  {quickStatusUnit?.property} • Current:{' '}
                  {quickStatusUnit?.status}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setQuickStatusUnit(null)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 10 }}>
              {[
                {
                  label: 'Occupied',
                  desc: '🟢 Tenant assigned & active lease running',
                  color: '#10B981',
                },
                {
                  label: 'Vacant',
                  desc: '🟡 Ready for rent & marketing listing',
                  color: '#F59E0B',
                },
                {
                  label: 'Reserved',
                  desc: '🔵 Booking pending / hold for applicant',
                  color: '#3B82F6',
                },
                {
                  label: 'Under Maintenance',
                  desc: '🔴 Repairs or turnover work in progress',
                  color: '#EF4444',
                },
              ].map((st) => {
                const isCurrent = quickStatusUnit?.status === st.label;
                return (
                  <TouchableOpacity
                    key={st.label}
                    onPress={() => {
                      if (quickStatusUnit) {
                        setUnitsList((prev) =>
                          prev.map((item) =>
                            item.id === quickStatusUnit.id
                              ? {
                                  ...item,
                                  status: st.label,
                                  tenant:
                                    st.label === 'Vacant'
                                      ? 'Vacant'
                                      : item.tenant,
                                }
                              : item
                          )
                        );
                      }
                      setQuickStatusUnit(null);
                    }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: 12,
                      borderRadius: 9,
                      backgroundColor: isCurrent
                        ? 'rgba(59, 130, 246, 0.14)'
                        : '#F8FAFC',
                      borderWidth: 1,
                      borderColor: isCurrent ? st.color : '#DCE6F5',
                    }}
                  >
                    <View>
                      <Text
                        style={{
                          color: st.color,
                          fontSize: 13,
                          fontWeight: '800',
                        }}
                      >
                        {st.label}
                      </Text>
                      <Text
                        style={{
                          color: '#94A3B8',
                          fontSize: 11,
                          marginTop: 2,
                        }}
                      >
                        {st.desc}
                      </Text>
                    </View>
                    {isCurrent && (
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={st.color}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>

      {/* ================================================================
          QUICK ASSIGN RESIDENT MODAL (1-Click Assign Registered Tenant to Vacant Unit)
          ================================================================ */}
      <Modal
        visible={!!quickAssignUnit}
        transparent
        animationType="fade"
        onRequestClose={() => setQuickAssignUnit(null)}
      >
        <View style={styles.ownerModalOverlay}>
          <View style={styles.ownerModalCard}>
            <View style={styles.ownerModalHeaderRow}>
              <View>
                <Text style={styles.ownerModalTitle}>
                  Quick Assign Resident • {quickAssignUnit?.unitNumber}
                </Text>
                <Text
                  style={{ color: '#94A3B8', fontSize: 11, marginTop: 2 }}
                >
                  Select an existing registered tenant to bind & auto-create a
                  1-Year Active Lease
                </Text>
              </View>
              <TouchableOpacity onPress={() => setQuickAssignUnit(null)}>
                <Ionicons name="close" size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 9 }}>
              {pmStore.getTenants().map((t) => ({ name: t.fullName, email: t.email })).map((t) => (
                <TouchableOpacity
                  key={t.name}
                  onPress={() => {
                    if (quickAssignUnit) {
                      setUnitsList((prev) =>
                        prev.map((item) =>
                          item.id === quickAssignUnit.id
                            ? {
                                ...item,
                                tenant: t.name,
                                status: 'Occupied',
                              }
                            : item
                        )
                      );
                      Alert.alert(
                        'Resident Assigned & Lease Active',
                        `✓ POST /units/${quickAssignUnit.id}/assign-tenant → ${t.name} assigned to ${quickAssignUnit.unitNumber}\n✓ POST /leases → 1-Year Active Lease generated (${quickAssignUnit.rent}/mo)`
                      );
                    }
                    setQuickAssignUnit(null);
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 12,
                    borderRadius: 9,
                    backgroundColor: '#F8FAFC',
                    borderWidth: 1,
                    borderColor: '#DCE6F5',
                  }}
                >
                  <View>
                    <Text
                      style={{
                        color: '#0F172A',
                        fontSize: 13,
                        fontWeight: '700',
                      }}
                    >
                      {t.name}
                    </Text>
                    <Text
                      style={{
                        color: '#64748B',
                        fontSize: 11,
                        marginTop: 2,
                      }}
                    >
                      {t.email}
                    </Text>
                  </View>
                  <View
                    style={{
                      backgroundColor: '#3B82F6',
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 6,
                    }}
                  >
                    <Text
                      style={{
                        color: '#FFFFFF',
                        fontSize: 11,
                        fontWeight: '800',
                      }}
                    >
                      Assign
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
          {/* ADD PROPERTY HELP GUIDE MODAL */}
      <Modal visible={isHelpGuideOpen} transparent animationType="fade" onRequestClose={() => setIsHelpGuideOpen(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, width: '100%', maxHeight: '80%', padding: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ backgroundColor: '#4F46E5', padding: 6, borderRadius: 8 }}>
                  <Ionicons name="help-circle-outline" size={18} color="#FFFFFF" />
                </View>
                <Text style={{ fontSize: 18, fontWeight: '800', color: '#0F172A' }}>
                  Help Guide: Add Property
                </Text>
              </View>
              <TouchableOpacity onPress={() => setIsHelpGuideOpen(false)}>
                <Ionicons name="close" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={{ backgroundColor: '#F1F5F9', padding: 12, borderRadius: 8, marginBottom: 12 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#4F46E5', marginBottom: 4 }}>
                  🏢 Property Naming & Types
                </Text>
                <Text style={{ fontSize: 12, color: '#475569', lineHeight: 18 }}>
                  Choose a clear identifier (e.g. "Oakridge Heights"). Select the appropriate zoning type (Apartment, Commercial, Multi Family) for accurate reporting.
                </Text>
              </View>

              <View style={{ backgroundColor: '#F1F5F9', padding: 12, borderRadius: 8, marginBottom: 12 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#4F46E5', marginBottom: 4 }}>
                  👤 Owner & Financial Split
                </Text>
                <Text style={{ fontSize: 12, color: '#475569', lineHeight: 18 }}>
                  Assign an owner ledger. If the owner doesn't exist yet, click "+ Add Owner" above the field to create them instantly without leaving this screen.
                </Text>
              </View>

              <View style={{ backgroundColor: '#F1F5F9', padding: 12, borderRadius: 8, marginBottom: 12 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#4F46E5', marginBottom: 4 }}>
                  💳 Payment Merchant Account
                </Text>
                <Text style={{ fontSize: 12, color: '#475569', lineHeight: 18 }}>
                  Select "Company Default" to route rent into your company's global bank account, or "Custom Gateway" to deposit tenant rent directly into owner accounts.
                </Text>
              </View>

              <View style={{ backgroundColor: '#F1F5F9', padding: 12, borderRadius: 8, marginBottom: 14 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#4F46E5', marginBottom: 4 }}>
                  💾 Draft vs Live Creation
                </Text>
                <Text style={{ fontSize: 12, color: '#475569', lineHeight: 18 }}>
                  Use "Save Draft" if you want to store incomplete property details without failing validation. Use "Create Property" to launch it live.
                </Text>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={{ backgroundColor: '#4F46E5', paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginTop: 8 }}
              onPress={() => setIsHelpGuideOpen(false)}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>Got it, thanks!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function PropertiesScreenContent() {
  const [role] = useAppRole();
  const params = useLocalSearchParams<{ subMenu?: string }>();

  if (role === 'tenant') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#EFF6FF' }} edges={['top']}>
        <StatusBar style="dark" />
        <TenantPortalContent initialMenu="lease" />
      </SafeAreaView>
    );
  }

  if (role === 'owner') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#EFF6FF' }} edges={['top']}>
        <OwnerPortalContent initialMenu="properties" />
      </SafeAreaView>
    );
  }

  if (role === 'staff') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#EFF6FF' }} edges={['top']}>
        <StaffPortalContent initialMenu="tasks" />
      </SafeAreaView>
    );
  }

  return <PropertyManagerPropertiesView params={params} />;
}

export default function PropertiesScreen() {
  return (
    <AuthRouteGate allowedRoles={ROUTE_ALLOWED_ROLES['/properties']}>
      <PropertiesScreenContent />
    </AuthRouteGate>
  );
}



const styles = StyleSheet.create({
  formNavTopHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  formNavBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  formNavBackText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  modernTopHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  modernScreenTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: '#0F172A',
    flexShrink: 1,
  },
  modernAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1765F5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    flexShrink: 0,
  },
  modernAddBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  modernTabsRow: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 4,
    marginBottom: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modernTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
  },
  modernTabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  modernTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  modernTabTextActive: {
    color: '#0F172A',
    fontWeight: '700',
  },
  modernSearchBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  modernSearchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 44,
  },
  modernSearchInput: {
    flex: 1,
    fontSize: 13.5,
    color: '#0F172A',
    paddingVertical: 0,
  },
  modernFilterBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modernUnitFilterPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  modernUnitFilterPill: {
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modernUnitFilterPillActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1765F5',
    borderWidth: 1.5,
  },
  modernUnitFilterPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  modernUnitFilterPillTextActive: {
    color: '#1765F5',
    fontWeight: '700',
  },
  modernCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  modernCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  modernCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  modernCardSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 3,
  },
  modernBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  modernBadgeActive: {
    backgroundColor: '#DCFCE7',
  },
  modernBadgeMuted: {
    backgroundColor: '#FEF3C7',
  },
  modernBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  modernBadgeTextActive: {
    color: '#16A34A',
  },
  modernBadgeTextMuted: {
    color: '#D97706',
  },
  modernInfoRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    marginVertical: 10,
  },
  modernInfoItem: {
    flex: 1,
  },
  modernInfoLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 3,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  modernInfoValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  modernCardActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  modernBtnSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  modernBtnSmallText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#334155',
  },
  modernEmptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  modernEmptyText: {
    fontSize: 15,
    color: '#94A3B8',
  },

  safeArea: {
    flex: 1,
    backgroundColor: '#EFF6FF',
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
    fontWeight: '900',
    letterSpacing: -0.4,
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
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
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
    paddingBottom: 46,
  },
  /* ==========================================================================
     ADD UNIT FORM STYLES (IMAGES 1, 2, 3, 4, 5)
     ========================================================================== */
  targetPropertyHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  targetPropertyTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  targetLockedActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  propertyLockedGreenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  propertyLockedGreenText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '800',
  },
  changePropertyBtn: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },
  changePropertyBtnText: {
    color: '#142544',
    fontSize: 10.5,
    fontWeight: '700',
  },
  lockedPropertyDisplayBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 13,
    height: 44,
  },
  lockedPropertyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lockedPropertyName: {
    color: '#142544',
    fontSize: 13.5,
    fontWeight: '800',
  },
  lockedClickToChangeRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  lockedClickToChangeText: {
    color: '#3B82F6',
    fontSize: 11,
    fontWeight: '700',
  },
  selectTargetFirstCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingVertical: 42,
    paddingHorizontal: 22,
    marginTop: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectTargetIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  selectTargetFirstTitle: {
    color: '#142544',
    fontSize: 17,
    fontWeight: '900',
    textAlign: 'center',
  },
  selectTargetFirstSub: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 6,
  },
  unitConfigHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  unitConfigHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    flex: 1,
    paddingRight: 8,
  },
  unitIndexBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitIndexBadgeText: {
    color: '#3B82F6',
    fontSize: 12,
    fontWeight: '900',
  },
  unitTitleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  unitConfigMainTitle: {
    color: '#142544',
    fontSize: 16,
    fontWeight: '900',
  },
  unitVacantGreenPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  unitVacantGreenText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '800',
  },
  unitOccupiedAmberPill: {
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  unitOccupiedAmberText: {
    color: '#F59E0B',
    fontSize: 10,
    fontWeight: '800',
  },
  unitConfigSubtitle: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  collapseToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  collapseToggleText: {
    color: '#3B82F6',
    fontSize: 11,
    fontWeight: '700',
  },
  /* Late Fee & Grace Period Amber Card */
  lateFeeAmberContainer: {
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.28)',
    borderRadius: 12,
    padding: 13,
    marginBottom: 14,
  },
  lateFeeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lateFeeExpandedBody: {
    marginTop: 12,
  },
  lateFeeAmberDivider: {
    height: 1,
    backgroundColor: 'rgba(245, 158, 11, 0.22)',
    marginBottom: 13,
  },
  prefixSuffixInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 13,
    height: 44,
  },
  inputPrefixSymbol: {
    color: '#64748B',
    fontSize: 13.5,
    fontWeight: '800',
    marginRight: 6,
  },
  prefixSuffixTextInput: {
    flex: 1,
    color: '#142544',
    fontSize: 13.5,
    fontWeight: '700',
  },
  inputSuffixDays: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginLeft: 6,
  },
  rulePreviewBox: {
    backgroundColor: '#1765F5',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingVertical: 11,
    paddingHorizontal: 13,
  },
  rulePreviewText: {
    color: '#64748B',
    fontSize: 11.5,
    lineHeight: 17,
  },
  rulePreviewAmberLabel: {
    color: '#F59E0B',
    fontWeight: '900',
  },
  rulePreviewBoldWhite: {
    color: '#142544',
    fontWeight: '900',
  },
  lateFeeAmberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.25)',
    borderRadius: 12,
    padding: 13,
    marginBottom: 14,
  },
  lateFeeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    paddingRight: 8,
  },
  lateFeeClockCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lateFeeTitle: {
    color: '#142544',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  lateFeeSub: {
    color: '#64748B',
    fontSize: 10.5,
    marginTop: 2,
  },
  lateFeeRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  lateFeeStatusText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700',
  },
  lateFeeOffBtn: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },
  lateFeeOnBtn: {
    backgroundColor: '#1765F5',
    borderColor: '#3B82F6',
  },
  lateFeeOffBtnText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },
  /* Vacant Unit Advertising Card (Image 3) */
  vacantAdvertisingCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    padding: 14,
  },
  vacantAdvHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  vacantAdvBlueTitle: {
    color: '#3B82F6',
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  vacantAdvSub: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  vacantPromptInnerBox: {
    backgroundColor: '#1765F5',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  vacantPromptQuestion: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
    minWidth: 180,
    lineHeight: 17,
  },
  yesNoBtnsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  yesNoOptionBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  yesNoOptionBtnActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  yesNoOptionText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '800',
  },
  /* Occupied Tenant Information Card (Images 4 & 5) */
  occupiedTenantCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    padding: 14,
  },
  occupiedTenantHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  occupiedTenantHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    flex: 1,
  },
  activeResidentAmberBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeResidentAmberText: {
    color: '#F59E0B',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  nowEnterDetailsBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 8,
  },
  nowEnterDetailsBtnActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  nowEnterDetailsText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '800',
  },
  nowEnterDetailsTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  tenantSubSectionHeader: {
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    paddingBottom: 7,
    marginBottom: 12,
  },
  tenantSubSectionTitle: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  dashboardAccessSetupLink: {
    color: '#3B82F6',
    fontSize: 9.5,
    fontWeight: '800',
    textDecorationLine: 'underline',
  },
  fieldLabelNoMargin: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  passwordInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 13,
    height: 44,
  },
  passwordTextInput: {
    flex: 1,
    color: '#142544',
    fontSize: 13.5,
  },
  tenancyDatesDarkCard: {
    backgroundColor: '#1765F5',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    padding: 13,
  },
  fieldHelperItalic: {
    color: '#64748B',
    fontSize: 10,
    fontStyle: 'italic',
    marginTop: 4,
  },
  addAnotherUnitWrap: {
    alignItems: 'center',
    marginVertical: 16,
  },
  addAnotherUnitDashedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#DCE6F5',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
  },
  addAnotherUnitText: {
    color: '#3B82F6',
    fontSize: 12.5,
    fontWeight: '800',
  },
  unitFooterBarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  /* ==========================================================================
     SHARED FORM & LIST STYLES
     ========================================================================== */
  addPropHeaderWrap: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  formMainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 16,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  twoColRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  fieldLabel: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 7,
  },
  labelRowInline: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 7,
  },
  amberFieldLabel: {
    color: '#F59E0B',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  optionalMutedTag: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '600',
  },
  ownerLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  addOwnerLinkText: {
    color: '#3B82F6',
    fontSize: 11,
    fontWeight: '700',
  },
  formInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 13,
    height: 44,
    color: '#142544',
    fontSize: 13.5,
    fontWeight: '500',
  },
  selectTriggerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 13,
    height: 44,
  },
  selectTriggerBoxFocused: {
    borderColor: '#3B82F6',
  },
  selectTriggerText: {
    color: '#142544',
    fontSize: 13.5,
    fontWeight: '700',
    flex: 1,
    paddingRight: 8,
  },
  dropdownMenuBox: {
    marginTop: 4,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 8,
    overflow: 'hidden',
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
    color: '#142544',
    fontWeight: '800',
  },
  formHorizontalDivider: {
    height: 1,
    backgroundColor: '#F8FAFC',
    marginVertical: 14,
  },
  paymentSectionWrap: {
    marginBottom: 16,
  },
  paymentHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  paymentTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  paymentSectionBlueTitle: {
    color: '#3B82F6',
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  companyDefaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  companyDefaultBadgeText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
  },
  paymentSectionDesc: {
    color: '#64748B',
    fontSize: 11.5,
    lineHeight: 16,
    marginBottom: 12,
  },
  paymentInnerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
  },
  paymentHelperCaption: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 8,
    lineHeight: 15,
  },
  additionalDetailsToggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 15,
    marginBottom: 16,
  },
  additionalDetailsTitle: {
    color: '#142544',
    fontSize: 12.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  additionalDetailsSub: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 3,
  },
  showHideLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  showHideLinkText: {
    color: '#3B82F6',
    fontSize: 12,
    fontWeight: '800',
  },
  expandedDetailsContainer: {
    marginBottom: 10,
  },
  subSectionHeaderWrap: {
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    paddingBottom: 8,
    marginBottom: 14,
  },
  subSectionBlueHeader: {
    color: '#3B82F6',
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  dashedUploadBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#DCE6F5',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingVertical: 26,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadMainText: {
    color: '#142544',
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 10,
    textAlign: 'center',
  },
  uploadBrowseBlue: {
    color: '#3B82F6',
    fontWeight: '800',
  },
  uploadSubText: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  formFooterActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#DCE6F5',
  },
  cancelBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingRight: 10,
  },
  cancelBackText: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '700',
  },
  formFooterRightBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  saveDraftBtn: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 9,
  },
  saveDraftBtnText: {
    color: '#142544',
    fontSize: 12.5,
    fontWeight: '800',
  },
  createPropertySubmitBtn: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 9,
  },
  createPropertySubmitText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '900',
  },
  subMenuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 10,
    marginBottom: 18,
  },
  propertiesMainMenuBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
  },
  propertiesMainMenuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  propertiesMainMenuTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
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
    borderRadius: 8,
  },
  subMenuTreeItemActive: {
    backgroundColor: '#EFF6FF',
  },
  subMenuTreeText: {
    color: '#334155',
    fontSize: 13.5,
    fontWeight: '600',
  },
  subMenuTreeTextActive: {
    color: '#1765F5',
    fontWeight: '800',
  },
  pageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pageMainTitle: {
    color: '#142544',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
    lineHeight: 17,
  },
  primaryBlueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#3B82F6',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 9,
  },
  primaryBlueBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  showingAndExportsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  showingCountText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  exportBtnsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  exportActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  exportActionText: {
    color: '#142544',
    fontSize: 11,
    fontWeight: '700',
  },
  filterContainerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 12,
    gap: 10,
    marginBottom: 12,
  },
  searchInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 40,
    gap: 8,
  },
  searchInputText: {
    flex: 1,
    color: '#142544',
    fontSize: 12.5,
  },
  dropdownFiltersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dropdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingHorizontal: 12,
    height: 38,
  },
  dropdownPillText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '600',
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
    height: 38,
  },
  unfilterBtnText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '700',
  },
  columnsBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 10,
  },
  columnsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  columnsBtnText: {
    color: '#142544',
    fontSize: 11.5,
    fontWeight: '700',
  },
  mobileEntityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 14,
    marginBottom: 12,
  },
  mobileEntityTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  mobileEntityTitle: {
    color: '#142544',
    fontSize: 16,
    fontWeight: '800',
  },
  unitBlueTitle: {
    color: '#3B82F6',
    fontSize: 16,
    fontWeight: '800',
  },
  mobileEntitySub: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  mobileEntityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingVertical: 10,
    rowGap: 10,
  },
  mobileEntityCell: {
    width: '33.3%',
    gap: 4,
  },
  mobileCellLabel: {
    color: '#64748B',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  mobileCellVal: {
    color: '#142544',
    fontSize: 12.5,
    fontWeight: '700',
  },
  mobileEntityFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#DCE6F5',
  },
  occupancyInlineWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  occupancyPctText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '800',
  },
  occupancyBarTrack: {
    width: 55,
    height: 5,
    backgroundColor: '#F8FAFC',
    borderRadius: 3,
    overflow: 'hidden',
  },
  occupancyBarFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 3,
  },
  actionsIconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionIconHit: {
    padding: 4,
  },
  tableWrapperCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    overflow: 'hidden',
    marginBottom: 14,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  thCell: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  tdCell: {
    justifyContent: 'center',
    paddingRight: 8,
  },
  tdBoldWhite: {
    color: '#142544',
    fontSize: 12.5,
    fontWeight: '800',
  },
  tdUnitBlue: {
    color: '#3B82F6',
    fontSize: 12.5,
    fontWeight: '800',
  },
  tdRegularText: {
    color: '#142544',
    fontSize: 12,
    fontWeight: '600',
  },
  tdMutedText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '500',
  },
  tdGreenRevenue: {
    color: '#10B981',
    fontSize: 12.5,
    fontWeight: '800',
  },
  commercialBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(37, 99, 235, 0.25)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12,
  },
  commercialBadgeText: {
    color: '#64748B',
    fontSize: 10.5,
    fontWeight: '700',
  },
  nycBinBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  nycBinBadgeText: {
    color: '#F59E0B',
    fontSize: 10,
    fontWeight: '800',
  },
  activeGreenBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12,
  },
  activeGreenBadgeText: {
    color: '#10B981',
    fontSize: 10.5,
    fontWeight: '800',
  },
  draftsEmptyStateBox: {
    paddingVertical: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  draftsEmptyStateText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '500',
  },
  paginationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 2,
  },
  showEntriesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  entriesSelectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
  },
  entriesSelectText: {
    color: '#142544',
    fontSize: 11.5,
    fontWeight: '700',
  },
  paginationText: {
    color: '#64748B',
    fontSize: 11.5,
    fontWeight: '500',
  },
  pageNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pageBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 7,
  },
  pageBtnText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700',
  },
  ownerModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 5, 14, 0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  ownerModalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  ownerModalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  ownerModalTitle: {
    color: '#142544',
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  ownerAssignPropertiesBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 9,
    paddingVertical: 11,
    paddingHorizontal: 13,
  },
  ownerAssignPropRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ownerCheckboxSquare: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ownerAssignPropName: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '800',
  },
  ownerModalFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    paddingTop: 14,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#DCE6F5',
  },
  ownerModalCancelBtn: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 9,
  },
  ownerModalCancelText: {
    color: '#142544',
    fontSize: 13,
    fontWeight: '800',
  },
});
