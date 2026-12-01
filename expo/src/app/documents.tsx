import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { drawerStore } from '@/store/drawerStore';
import { apiFetch, downloadBackendFile } from '@/config/api';

type DocumentCategory = 'All' | 'Leases' | 'Invoices' | 'Compliance' | 'Notices';
type RoleFilter = 'All' | 'Tenant' | 'Owner' | 'Property Manager';

interface DocumentItem {
  id: string;
  name: string;
  category: 'Leases' | 'Invoices' | 'Compliance' | 'Notices';
  role: 'Tenant' | 'Owner' | 'Property Manager';
  relatedEntity: string;
  uploadDate: string;
  fileType: string;
  fileSize: string;
  status: 'Verified' | 'Pending' | 'Archived';
}

const INITIAL_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-1',
    name: 'Residential Lease Agreement - Unit 101.pdf',
    category: 'Leases',
    role: 'Tenant',
    relatedEntity: 'Sarah Jenkins • Unit 101',
    uploadDate: 'Oct 15, 2026',
    fileType: 'PDF',
    fileSize: '2.4 MB',
    status: 'Verified',
  },
  {
    id: 'doc-2',
    name: 'November 2026 Rent Invoice #INV-1092.pdf',
    category: 'Invoices',
    role: 'Tenant',
    relatedEntity: 'Carlos Rodriguez • Unit 204',
    uploadDate: 'Nov 01, 2026',
    fileType: 'PDF',
    fileSize: '420 KB',
    status: 'Verified',
  },
  {
    id: 'doc-3',
    name: 'City Boiler Safety Inspection Certificate 2026.pdf',
    category: 'Compliance',
    role: 'Property Manager',
    relatedEntity: 'Skyline Heights (Building A)',
    uploadDate: 'Sep 28, 2026',
    fileType: 'PDF',
    fileSize: '1.8 MB',
    status: 'Verified',
  },
  {
    id: 'doc-4',
    name: 'Q3 Owner Net Financial Distribution Statement.xlsx',
    category: 'Invoices',
    role: 'Owner',
    relatedEntity: 'Robert Miller • Skyview Tower',
    uploadDate: 'Oct 10, 2026',
    fileType: 'XLSX',
    fileSize: '890 KB',
    status: 'Verified',
  },
  {
    id: 'doc-5',
    name: 'Notice of Scheduled Elevator Maintenance.pdf',
    category: 'Notices',
    role: 'Tenant',
    relatedEntity: 'All Residents (Building B)',
    uploadDate: 'Nov 08, 2026',
    fileType: 'PDF',
    fileSize: '310 KB',
    status: 'Verified',
  },
  {
    id: 'doc-6',
    name: 'Property Insurance Policy & Liability Binder.pdf',
    category: 'Compliance',
    role: 'Owner',
    relatedEntity: 'Parkview Condos Complex',
    uploadDate: 'Aug 14, 2026',
    fileType: 'PDF',
    fileSize: '3.6 MB',
    status: 'Verified',
  },
  {
    id: 'doc-7',
    name: 'Move-in Condition Checklist & Key Acknowledgment.pdf',
    category: 'Leases',
    role: 'Tenant',
    relatedEntity: 'Elena Rostova • Unit 302',
    uploadDate: 'Nov 05, 2026',
    fileType: 'PDF',
    fileSize: '1.2 MB',
    status: 'Pending',
  },
];

export default function DocumentsScreen() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch('/api/v1/documents');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setDocuments(
              data.map((d: any) => ({
                id: d.id,
                name: d.name,
                category: (['Leases', 'Invoices', 'Compliance', 'Notices'].includes(d.category)
                  ? d.category
                  : 'Leases') as DocumentItem['category'],
                role: 'Property Manager',
                relatedEntity: d.propertyName || 'Portfolio Document',
                uploadDate: String(d.createdAt || '').split('T')[0] || 'Today',
                fileType: 'PDF',
                fileSize: d.fileSize || '1.0 MB',
                status: 'Verified',
              })),
            );
          }
        }
      } catch {
        // Keep local fallback documents when offline/unauthenticated
      }
    })();
  }, []);
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory>('All');
  const [selectedRole, setSelectedRole] = useState<RoleFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Upload Modal State
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocCategory, setNewDocCategory] = useState<'Leases' | 'Invoices' | 'Compliance' | 'Notices'>('Leases');
  const [newDocProperty, setNewDocProperty] = useState('Skyline Heights');
  const [newDocEntity, setNewDocEntity] = useState('Sarah Jenkins (Unit 101)');
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const filteredDocs = documents.filter((doc) => {
    const matchesCategory = selectedCategory === 'All' || doc.category === selectedCategory;
    const matchesRole = selectedRole === 'All' || doc.role === selectedRole;
    const matchesSearch =
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.relatedEntity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesRole && matchesSearch;
  });

  const handleSelectMockFile = () => {
    setSelectedFileName('Signed_Rental_Agreement_2026.pdf (1.8 MB)');
    Alert.alert('File Attached', 'Selected "Signed_Rental_Agreement_2026.pdf" for document vault.');
  };

  const handleUploadSubmit = async () => {
    if (!newDocTitle.trim()) {
      Alert.alert('Required Field', 'Please provide a document title.');
      return;
    }
    const fileName = newDocTitle.trim().endsWith('.pdf')
      ? newDocTitle.trim()
      : `${newDocTitle.trim()}.pdf`;

    let savedId = `doc-${Date.now()}`;
    try {
      const res = await apiFetch('/api/v1/documents', {
        method: 'POST',
        body: JSON.stringify({
          name: fileName,
          category: newDocCategory,
          propertyName: newDocProperty,
          fileUrl: `https://storage.whatslandlord.local/docs/${encodeURIComponent(fileName)}`,
          fileSize: '1.8 MB',
        }),
      });
      if (res.ok) {
        const saved = await res.json();
        if (saved?.id) savedId = saved.id;
      }
    } catch {
      // Fallback to local state if offline
    }

    const created: DocumentItem = {
      id: savedId,
      name: fileName,
      category: newDocCategory,
      role: newDocCategory === 'Leases' || newDocCategory === 'Notices' ? 'Tenant' : 'Owner',
      relatedEntity: `${newDocEntity} • ${newDocProperty}`,
      uploadDate: 'Just Now',
      fileType: 'PDF',
      fileSize: '1.8 MB',
      status: 'Verified',
    };
    setDocuments((prev) => [created, ...prev]);
    setUploadModalOpen(false);
    setNewDocTitle('');
    setSelectedFileName(null);
    Alert.alert('Document Vault', `Document "${created.name}" uploaded and indexed successfully.`);
  };

  const getCategoryBadgeStyle = (category: string) => {
    switch (category) {
      case 'Leases':
        return { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' };
      case 'Invoices':
        return { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' };
      case 'Compliance':
        return { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A' };
      case 'Notices':
        return { bg: '#FEE2E2', text: '#B91C1C', border: '#FECACA' };
      default:
        return { bg: '#F1F5F9', text: '#475569', border: '#E2E8F0' };
    }
  };

  const getFileIcon = (fileType: string) => {
    switch (fileType.toUpperCase()) {
      case 'PDF':
        return { name: 'document-text' as const, color: '#EF4444' };
      case 'XLSX':
      case 'XLS':
      case 'CSV':
        return { name: 'grid' as const, color: '#10B981' };
      default:
        return { name: 'document' as const, color: '#3B82F6' };
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      {/* Top Header */}
      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => drawerStore.open('Documents')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="menu" size={24} color="#102A5C" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Document Vault</Text>
            <Text style={styles.headerSubtitle}>Leases, Invoices, Compliance & Notices</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.replace('/(tabs)/dashboard' as any)}
          activeOpacity={0.7}
        >
          <Ionicons name="close" size={22} color="#64748B" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Title Action Bar */}
        <View style={styles.titleActionBar}>
          <View style={{ flex: 1, minWidth: 200 }}>
            <Text style={styles.pageTitle}>Central Documents</Text>
            <Text style={styles.pageSubtitle}>
              Secure repository for all property agreements, receipts, municipal permits, and notices.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.uploadBtn}
            onPress={() => setUploadModalOpen(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="cloud-upload-outline" size={17} color="#FFFFFF" />
            <Text style={styles.uploadBtnText}>Upload Document</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBarWrap}>
          <Ionicons name="search" size={17} color="#94A3B8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search documents by name, resident, or unit..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Category Filters (Horizontal Scroll) */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>CATEGORIES</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterPillsRow}>
            {(['All', 'Leases', 'Invoices', 'Compliance', 'Notices'] as DocumentCategory[]).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.filterPill, active && styles.filterPillActive]}
                  onPress={() => setSelectedCategory(cat)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Role Filters */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>RELATED ROLE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterPillsRow}>
            {(['All', 'Tenant', 'Owner', 'Property Manager'] as RoleFilter[]).map((role) => {
              const active = selectedRole === role;
              return (
                <TouchableOpacity
                  key={role}
                  style={[styles.rolePill, active && styles.rolePillActive]}
                  onPress={() => setSelectedRole(role)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.rolePillText, active && styles.rolePillTextActive]}>
                    {role === 'All' ? 'All Roles' : role}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Document Listing: Table for Tablet / Cards for Mobile */}
        {filteredDocs.length > 0 ? (
          isTablet ? (
            /* Tablet Structured Table */
            <View style={styles.tableCard}>
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.thCell, { flex: 2.2 }]}>DOCUMENT NAME</Text>
                <Text style={[styles.thCell, { flex: 1.1 }]}>CATEGORY</Text>
                <Text style={[styles.thCell, { flex: 1.8 }]}>RELATED PARTY / UNIT</Text>
                <Text style={[styles.thCell, { flex: 1.1 }]}>DATE</Text>
                <Text style={[styles.thCell, { flex: 0.9 }]}>SIZE</Text>
                <Text style={[styles.thCell, { width: 90, textAlign: 'right' }]}>ACTIONS</Text>
              </View>

              {filteredDocs.map((item) => {
                const badge = getCategoryBadgeStyle(item.category);
                const icon = getFileIcon(item.fileType);
                return (
                  <View key={item.id} style={styles.tableDataRow}>
                    <View style={[{ flex: 2.2, flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
                      <Ionicons name={icon.name} size={18} color={icon.color} />
                      <Text style={styles.docTableName} numberOfLines={1}>
                        {item.name}
                      </Text>
                    </View>

                    <View style={{ flex: 1.1 }}>
                      <View style={[styles.tableCategoryBadge, { backgroundColor: badge.bg, borderColor: badge.border }]}>
                        <Text style={[styles.tableCategoryText, { color: badge.text }]}>{item.category}</Text>
                      </View>
                    </View>

                    <Text style={[styles.tdText, { flex: 1.8 }]} numberOfLines={1}>
                      {item.relatedEntity}
                    </Text>

                    <Text style={[styles.tdText, { flex: 1.1 }]}>{item.uploadDate}</Text>

                    <Text style={[styles.tdMetaText, { flex: 0.9 }]}>{item.fileSize}</Text>

                    <View style={{ width: 90, flexDirection: 'row', justifyContent: 'flex-end', gap: 6 }}>
                      <TouchableOpacity
                        style={styles.actionBtnSmall}
                        onPress={() => {
                          downloadBackendFile(`/api/v1/documents/${item.id}/download`, item.name).catch(
                            (err: unknown) =>
                              Alert.alert('Download Failed', (err as Error)?.message || 'Unable to download file'),
                          );
                        }}
                      >
                        <Ionicons name="download-outline" size={15} color="#1765F5" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.actionBtnSmall}
                        onPress={() => {
                          downloadBackendFile(`/api/v1/documents/${item.id}/download`, item.name, true).catch(
                            (err: unknown) =>
                              Alert.alert('Preview Failed', (err as Error)?.message || 'Unable to preview file'),
                          );
                        }}
                      >
                        <Ionicons name="eye-outline" size={15} color="#64748B" />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            /* Mobile Cards Layout */
            <View style={{ gap: 10, marginTop: 4 }}>
              {filteredDocs.map((item) => {
                const badge = getCategoryBadgeStyle(item.category);
                const icon = getFileIcon(item.fileType);
                return (
                  <View key={item.id} style={styles.docCard}>
                    <View style={styles.docCardTopRow}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                        <View style={styles.docIconBox}>
                          <Ionicons name={icon.name} size={20} color={icon.color} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.docCardTitle} numberOfLines={2}>
                            {item.name}
                          </Text>
                          <Text style={styles.docCardSub}>{item.relatedEntity}</Text>
                        </View>
                      </View>
                      <View
                        style={[
                          styles.tableCategoryBadge,
                          { backgroundColor: badge.bg, borderColor: badge.border },
                        ]}
                      >
                        <Text style={[styles.tableCategoryText, { color: badge.text }]}>
                          {item.category}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.docCardFooter}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <Text style={styles.docFooterMeta}>
                          <Ionicons name="calendar-outline" size={12} color="#64748B" /> {item.uploadDate}
                        </Text>
                        <Text style={styles.docFooterMeta}>
                          <Ionicons name="document-outline" size={12} color="#64748B" /> {item.fileSize}
                        </Text>
                      </View>

                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TouchableOpacity
                          style={styles.cardActionBtn}
                          onPress={() => {
                            downloadBackendFile(`/api/v1/documents/${item.id}/download`, item.name).catch(
                              (err: unknown) =>
                                Alert.alert('Download Failed', (err as Error)?.message || 'Unable to download file'),
                            );
                          }}
                        >
                          <Ionicons name="download-outline" size={14} color="#1765F5" />
                          <Text style={styles.cardActionBtnText}>Download</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.cardActionBtn, { backgroundColor: '#F1F5F9' }]}
                          onPress={() => {
                            downloadBackendFile(`/api/v1/documents/${item.id}/download`, item.name, true).catch(
                              (err: unknown) =>
                                Alert.alert('Preview Failed', (err as Error)?.message || 'Unable to preview file'),
                            );
                          }}
                        >
                          <Ionicons name="eye-outline" size={14} color="#475569" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="folder-open-outline" size={48} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No Documents Found</Text>
            <Text style={styles.emptySub}>
              No files match your selected category or search filters.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* UPLOAD DOCUMENT MODAL                                                */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      <Modal visible={uploadModalOpen} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Upload Document</Text>
                <Text style={styles.modalSub}>Index file in tenant & owner repository</Text>
              </View>
              <TouchableOpacity
                onPress={() => setUploadModalOpen(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalScroll}
              contentContainerStyle={{ padding: 16 }}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalFieldGroup}>
                <Text style={styles.modalFieldLabel}>DOCUMENT TITLE *</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="e.g. Move-in Inspection Checklist"
                  placeholderTextColor="#94A3B8"
                  value={newDocTitle}
                  onChangeText={setNewDocTitle}
                />
              </View>

              <View style={styles.modalFieldGroup}>
                <Text style={styles.modalFieldLabel}>CATEGORY *</Text>
                <View style={styles.modalCategoryRow}>
                  {(['Leases', 'Invoices', 'Compliance', 'Notices'] as const).map((cat) => {
                    const isSelected = newDocCategory === cat;
                    return (
                      <TouchableOpacity
                        key={cat}
                        style={[
                          styles.modalCatChip,
                          isSelected && styles.modalCatChipActive,
                        ]}
                        onPress={() => setNewDocCategory(cat)}
                      >
                        <Text
                          style={[
                            styles.modalCatChipText,
                            isSelected && styles.modalCatChipTextActive,
                          ]}
                        >
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.modalFieldGroup}>
                <Text style={styles.modalFieldLabel}>RELATED PROPERTY</Text>
                <TextInput
                  style={styles.modalInput}
                  value={newDocProperty}
                  onChangeText={setNewDocProperty}
                  placeholder="Property name"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              <View style={styles.modalFieldGroup}>
                <Text style={styles.modalFieldLabel}>RELATED RESIDENT OR OWNER</Text>
                <TextInput
                  style={styles.modalInput}
                  value={newDocEntity}
                  onChangeText={setNewDocEntity}
                  placeholder="Tenant or Owner name"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              {/* File Attachment Dropzone */}
              <View style={styles.modalFieldGroup}>
                <Text style={styles.modalFieldLabel}>ATTACH FILE</Text>
                <TouchableOpacity
                  style={styles.dropZone}
                  onPress={handleSelectMockFile}
                  activeOpacity={0.8}
                >
                  <Ionicons name="cloud-upload" size={28} color="#1765F5" />
                  <Text style={styles.dropZoneTitle}>
                    {selectedFileName ? selectedFileName : 'Tap to select document'}
                  </Text>
                  <Text style={styles.dropZoneSub}>
                    Supports PDF, DOCX, XLSX, PNG, JPG up to 25MB
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Action Buttons */}
              <View style={styles.modalButtonRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setUploadModalOpen(false)}
                >
                  <Text style={styles.modalCancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalUploadBtn}
                  onPress={handleUploadSubmit}
                >
                  <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.modalUploadBtnText}>Upload to Vault</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#EFF6FF',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  iconBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#1765F5',
    fontWeight: '700',
  },
  backBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  /* Title Action Bar */
  titleActionBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#102A5C',
    letterSpacing: -0.3,
  },
  pageSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  uploadBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },

  /* Search */
  searchBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    padding: 0,
  },

  /* Filters */
  filterSection: {
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 2,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  filterPillActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  filterPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#64748B',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },
  rolePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  rolePillActive: {
    backgroundColor: '#102A5C',
    borderColor: '#102A5C',
  },
  rolePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  rolePillTextActive: {
    color: '#FFFFFF',
  },

  /* Table (Tablet) */
  tableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    overflow: 'hidden',
    marginTop: 4,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#DCE6F5',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  thCell: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.4,
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  docTableName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
  },
  tableCategoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  tableCategoryText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  tdText: {
    fontSize: 12.5,
    color: '#475569',
  },
  tdMetaText: {
    fontSize: 11.5,
    color: '#94A3B8',
  },
  actionBtnSmall: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },

  /* Mobile Cards */
  docCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  docCardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  docIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  docCardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 18,
  },
  docCardSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  docCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    marginTop: 10,
    paddingTop: 8,
  },
  docFooterMeta: {
    fontSize: 11,
    color: '#64748B',
  },
  cardActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  cardActionBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1765F5',
  },

  /* Empty State */
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#334155',
    marginTop: 12,
  },
  emptySub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
  },

  /* Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  modalSub: {
    fontSize: 11,
    color: '#64748B',
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalScroll: {
    maxHeight: 500,
  },
  modalFieldGroup: {
    marginBottom: 14,
  },
  modalFieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 6,
    letterSpacing: 0.4,
  },
  modalInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A',
  },
  modalCategoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modalCatChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalCatChipActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  modalCatChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
  },
  modalCatChipTextActive: {
    color: '#FFFFFF',
  },
  dropZone: {
    borderWidth: 2,
    borderColor: '#BFDBFE',
    borderStyle: 'dashed',
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropZoneTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E40AF',
    marginTop: 6,
    textAlign: 'center',
  },
  dropZoneSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  modalButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    marginTop: 6,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  modalCancelBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  modalUploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  modalUploadBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});

