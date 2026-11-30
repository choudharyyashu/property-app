import os

with open('src/components/wll/TenantPortal.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Update Handlers (handleDownloadDoc, handlePickFile, handleUploadSubmit)
handlers_old_start = '  const handleDownloadDoc = (doc: TenantDoc) => {'
handlers_old_end = '  const handleSendDepartmentMessage = () => {'

handlers_new = '''  const handleDownloadDoc = (doc: TenantDoc) => {
    if (doc.hasFile === false) {
      Alert.alert(
        'No Document File',
        'Please contact your property manager to upload a copy.'
      );
      return;
    }
    // Show top toast banner: Download Started (Panel 6)
    setDownloadStartedToast('Download Started • Please check your downloads.');
    setTimeout(() => {
      setDownloadStartedToast(null);
    }, 4500);
  };

  const handlePickFile = () => {
    Alert.alert(
      'Select Document to Upload',
      'Supported formats: PDF, PNG, JPG, JPEG (Max 5 MB)',
      [
        {
          text: '📄 Renter_Insurance.pdf (1.4 MB)',
          onPress: () => {
            setSelectedFileName('Renter_Insurance.pdf');
            setSelectedFileSize('1.4 MB');
            if (!newDocTitle) setNewDocTitle('Renter Insurance Policy');
            setNewDocCategory("Renter's Insurance");
          },
        },
        {
          text: '🖼️ Aadhaar_Card.jpg (842 KB)',
          onPress: () => {
            setSelectedFileName('Aadhaar_Card.jpg');
            setSelectedFileSize('842 KB');
            if (!newDocTitle) setNewDocTitle('Aadhaar Card');
            setNewDocCategory('Identity Proof (Govt ID)');
          },
        },
        {
          text: '📄 Vehicle_RC_Certificate.pdf (1.2 MB)',
          onPress: () => {
            setSelectedFileName('Vehicle_RC_Certificate.pdf');
            setSelectedFileSize('1.2 MB');
            if (!newDocTitle) setNewDocTitle('Vehicle RC Certificate');
            setNewDocCategory('Other');
            setCustomDocCategory('Vehicle Documents');
          },
        },
        {
          text: '📄 Salary_Pay_Slip_Oct.pdf (920 KB)',
          onPress: () => {
            setSelectedFileName('Salary_Pay_Slip_Oct.pdf');
            setSelectedFileSize('920 KB');
            if (!newDocTitle) setNewDocTitle('Salary Slip Pay Stub');
            setNewDocCategory('Proof of Income');
          },
        },
        {
          text: '📄 Utility_Electricity_Bill.pdf (610 KB)',
          onPress: () => {
            setSelectedFileName('Utility_Electricity_Bill.pdf');
            setSelectedFileSize('610 KB');
            if (!newDocTitle) setNewDocTitle('Electricity Utility Bill');
            setNewDocCategory('Utility Bills');
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleUploadSubmit = () => {
    // 1. Validate file selected
    if (!selectedFileName) {
      Alert.alert('File Required', 'Please drag & drop or click to browse a document file (PDF, PNG, JPG up to 5MB).');
      return;
    }
    // 2. If title is empty, use original filename as document title (Rule 5.B)
    const effectiveTitle = newDocTitle.trim() || selectedFileName;

    // 3. Category & dynamic Other category (Rule 5.D)
    const finalCategory =
      newDocCategory === 'Other'
        ? (customDocCategory.trim() || 'Other')
        : newDocCategory;

    setIsUploadingDoc(true);
    setTimeout(() => {
      const fileName = selectedFileName;
      const fileSize = selectedFileSize || '1.4 MB';

      const newDoc: TenantDoc = {
        id: `doc-${Date.now()}`,
        title: fileName,
        category: finalCategory,
        size: fileSize,
        date: 'Nov 02, 2026',
        fileType: fileName.endsWith('.jpg') || fileName.endsWith('.png') || fileName.endsWith('.jpeg') ? 'image' : 'pdf',
        hasFile: true,
      };

      // Put newly uploaded document at top of the list (Rule 6.12)
      setDocumentsList((prev) => [newDoc, ...prev]);
      setIsUploadingDoc(false);
      setShowUploadDocModal(false);
      setNewDocTitle('');
      setSelectedFileName(null);
      setSelectedFileSize(null);
      setCustomDocCategory('');

      // Show top upload success banner (Panel 5)
      setUploadSuccessToast('Document uploaded successfully!');
      setTimeout(() => {
        setUploadSuccessToast(null);
      }, 4500);
    }, 900);
  };

  '''

idx1 = text.find(handlers_old_start)
idx2 = text.find(handlers_old_end)
if idx1 == -1 or idx2 == -1:
    print('Error: Handlers anchor not found')
    exit(1)

text = text[:idx1] + handlers_new + text[idx2:]

# 2. Update Upload Modal (showUploadDocModal)
modal_old_start = '{/* ====================================================================\n          MODAL 2C: UPLOAD NEW DOCUMENT MODAL'
modal_old_end = '{/* ====================================================================\n          MODAL 2D: COMPOSE MESSAGE MODAL'

modal_new = '''{/* ====================================================================
          MODAL 2C: UPLOAD NEW DOCUMENT MODAL (MOBILE APPLICATION UI)
          ==================================================================== */}
      <Modal
        visible={showUploadDocModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isUploadingDoc) setShowUploadDocModal(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.dialogCard, { maxHeight: '92%' }]}>
            <View style={styles.dialogHeader}>
              <Text style={styles.dialogTitle}>Upload New Document</Text>
              <TouchableOpacity
                onPress={() => {
                  if (!isUploadingDoc) setShowUploadDocModal(false);
                }}
              >
                <Ionicons name="close" size={22} color="#142544" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 10 }}>
              {/* A. File Upload Area (Dashed box) */}
              <TouchableOpacity
                style={styles.fileDropzoneMobile}
                activeOpacity={0.8}
                onPress={handlePickFile}
              >
                <Ionicons name="cloud-upload-outline" size={40} color="#1765F5" />
                <Text style={styles.dropzoneTitleMobile}>Drag and drop file here or click to browse</Text>
                <Text style={styles.dropzoneSubMobile}>PDF, PNG, JPG, JPEG up to 5MB</Text>

                {/* Selected File Card (Panel 3) */}
                {selectedFileName && (
                  <View style={styles.selectedFilePillCard}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                      <View style={selectedFileName.endsWith('.jpg') || selectedFileName.endsWith('.png') ? styles.docIconImgBadge : styles.docIconPdfBadge}>
                        <Ionicons
                          name={selectedFileName.endsWith('.jpg') || selectedFileName.endsWith('.png') ? 'image' : 'document-text'}
                          size={16}
                          color={selectedFileName.endsWith('.jpg') || selectedFileName.endsWith('.png') ? '#1765F5' : '#EF4444'}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.selectedFileNameText} numberOfLines={1}>{selectedFileName}</Text>
                        <Text style={styles.selectedFileSizeText}>{selectedFileSize || '1.4 MB'}</Text>
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
                      <Text style={styles.changeFileLinkText}>Change File</Text>
                    </View>
                  </View>
                )}
              </TouchableOpacity>

              {/* B. Document Title Input */}
              <Text style={styles.formSectionLabel}>Document Title *</Text>
              <TextInput
                style={styles.mobileFormInput}
                placeholder="E.g., Renter Insurance Policy"
                placeholderTextColor="#94A3B8"
                value={newDocTitle}
                onChangeText={setNewDocTitle}
              />

              {/* C. Category Dropdown Selector */}
              <Text style={styles.formSectionLabel}>Category *</Text>
              <TouchableOpacity
                style={styles.mobileCategorySelectorBtn}
                activeOpacity={0.8}
                onPress={() => setShowUploadCategoryPicker(!showUploadCategoryPicker)}
              >
                <Text style={styles.mobileCategorySelectorText}>{newDocCategory}</Text>
                <Ionicons name={showUploadCategoryPicker ? 'chevron-up' : 'chevron-down'} size={18} color="#64748B" />
              </TouchableOpacity>

              {/* Category Options List */}
              {showUploadCategoryPicker && (
                <View style={styles.uploadCatPickerMenu}>
                  {[
                    'Rental Agreement',
                    'Identity Proof (Govt ID)',
                    'Proof of Income',
                    'Utility Bills',
                    "Renter's Insurance",
                    'Other',
                  ].map((cat) => {
                    const isSelected = newDocCategory === cat;
                    return (
                      <TouchableOpacity
                        key={cat}
                        style={[styles.uploadCatPickerItem, isSelected && styles.uploadCatPickerItemActive]}
                        onPress={() => {
                          setNewDocCategory(cat);
                          setShowUploadCategoryPicker(false);
                        }}
                      >
                        <Text style={[styles.uploadCatPickerText, isSelected && styles.uploadCatPickerTextActive]}>
                          {cat}
                        </Text>
                        {isSelected && <Ionicons name="checkmark" size={16} color="#1765F5" />}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {/* D. Dynamic Other Category (Panel 4) */}
              {newDocCategory === 'Other' && (
                <View style={{ marginTop: 12 }}>
                  <Text style={styles.formSectionLabel}>Custom Category Name *</Text>
                  <TextInput
                    style={styles.mobileFormInput}
                    placeholder="E.g., Vehicle Documents"
                    placeholderTextColor="#94A3B8"
                    value={customDocCategory}
                    onChangeText={setCustomDocCategory}
                  />
                </View>
              )}

              {/* Action Buttons: Cancel and Upload File */}
              <View style={styles.uploadModalActionsRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtnMobile}
                  disabled={isUploadingDoc}
                  onPress={() => setShowUploadDocModal(false)}
                >
                  <Text style={styles.modalCancelBtnMobileText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalUploadBtnMobile}
                  activeOpacity={0.85}
                  disabled={isUploadingDoc}
                  onPress={handleUploadSubmit}
                >
                  {isUploadingDoc ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.modalUploadBtnMobileText}>Upload File</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      '''

idx3 = text.find(modal_old_start)
idx4 = text.find(modal_old_end)
if idx3 == -1 or idx4 == -1:
    print('Error: Modal anchor not found')
    exit(1)

text = text[:idx3] + modal_new + text[idx4:]

# 3. Update renderDocumentsPage
docs_old_start = '  // ==========================================================================\n  // PAGE 5: DOCUMENTS SAFE & CLOUD LOCKER'
docs_old_end = '  // ==========================================================================\n  // PAGE 6: COMMUNICATIONS & MESSAGES'

docs_new = '''  // ==========================================================================
  // PAGE 5: DOCUMENTS SAFE & CLOUD LOCKER (MY DOCUMENTS MOBILE UI)
  // ==========================================================================
  function renderDocumentsPage() {
    const filteredDocs = documentsList.filter((doc) => {
      const matchesSearch =
        !searchDocs.trim() ||
        doc.title.toLowerCase().includes(searchDocs.toLowerCase()) ||
        doc.category.toLowerCase().includes(searchDocs.toLowerCase());

      const matchesCat =
        selectedDocCategory === 'All' ||
        doc.category.toLowerCase() === selectedDocCategory.toLowerCase() ||
        (selectedDocCategory === 'Lease' && (doc.category.toLowerCase().includes('lease') || doc.category.toLowerCase().includes('agreement'))) ||
        (selectedDocCategory === 'Receipts' && doc.category.toLowerCase().includes('receipt')) ||
        (selectedDocCategory === 'Notices' && doc.category.toLowerCase().includes('notice')) ||
        (selectedDocCategory === 'Community Documents' && doc.category.toLowerCase().includes('community')) ||
        (selectedDocCategory === 'Insurance' && doc.category.toLowerCase().includes('insurance')) ||
        (selectedDocCategory === 'Inspection Reports' && doc.category.toLowerCase().includes('inspection'));

      return matchesSearch && matchesCat;
    });

    const categoryFilterOptions = [
      { id: 'All', label: 'All Categories', icon: 'grid-outline' },
      { id: 'Lease', label: 'Lease', icon: 'document-text-outline' },
      { id: 'Receipts', label: 'Receipts', icon: 'receipt-outline' },
      { id: 'Notices', label: 'Notices', icon: 'megaphone-outline' },
      { id: 'Community Documents', label: 'Community Documents', icon: 'people-outline' },
      { id: 'Insurance', label: 'Insurance', icon: 'shield-outline' },
      { id: 'Inspection Reports', label: 'Inspection Reports', icon: 'clipboard-outline' },
    ];

    return (
      <View style={{ gap: 14 }}>
        {/* Top Toast 1: Document uploaded successfully! (Panel 5) */}
        {uploadSuccessToast && (
          <View style={styles.uploadSuccessBanner}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
              <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
              <Text style={styles.uploadSuccessText}>{uploadSuccessToast}</Text>
            </View>
            <TouchableOpacity onPress={() => setUploadSuccessToast(null)}>
              <Ionicons name="close" size={16} color="#059669" />
            </TouchableOpacity>
          </View>
        )}

        {/* Top Toast 2: Download Started (Panel 6) */}
        {downloadStartedToast && (
          <View style={styles.downloadStartedBanner}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <View style={styles.downloadIconBadge}>
                <Ionicons name="download-outline" size={16} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.downloadStartedTitle}>Download Started</Text>
                <Text style={styles.downloadStartedSub}>Please check your downloads.</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => setDownloadStartedToast(null)}>
              <Ionicons name="close" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}

        {/* 1. Page Header & Upload Document Primary Button */}
        <View style={styles.docPageHeaderCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.docMainTitle}>My Documents</Text>
            <Text style={styles.docMainSub}>Manage your important rental documents.</Text>
          </View>
          <TouchableOpacity
            style={styles.uploadDocHeaderBtn}
            activeOpacity={0.85}
            onPress={() => setShowUploadDocModal(true)}
          >
            <Ionicons name="cloud-upload-outline" size={17} color="#FFFFFF" />
            <Text style={styles.uploadDocHeaderBtnText}>Upload Document</Text>
          </TouchableOpacity>
        </View>

        {/* 2. Search & Filter Bar */}
        <View style={styles.docFilterCard}>
          {/* Search Input Box */}
          <View style={styles.docSearchInputRow}>
            <Ionicons name="search-outline" size={17} color="#94A3B8" />
            <TextInput
              style={styles.docSearchTextInput}
              placeholder="Search files by name..."
              placeholderTextColor="#94A3B8"
              value={searchDocs}
              onChangeText={setSearchDocs}
            />
            {searchDocs.length > 0 && (
              <TouchableOpacity onPress={() => setSearchDocs('')}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          {/* Filter Dropdown Button & Reset Button */}
          <View style={styles.docFilterControlsRow}>
            <TouchableOpacity
              style={[styles.categoryDropdownTriggerBtn, showCategoryDropdown && styles.categoryDropdownTriggerBtnActive]}
              activeOpacity={0.8}
              onPress={() => setShowCategoryDropdown(!showCategoryDropdown)}
            >
              <Ionicons name="filter-outline" size={15} color={selectedDocCategory === 'All' ? '#142544' : '#1765F5'} />
              <Text style={[styles.categoryDropdownTriggerText, selectedDocCategory !== 'All' && { color: '#1765F5' }]}>
                {selectedDocCategory === 'All' ? 'Category: All' : selectedDocCategory}
              </Text>
              <Ionicons name={showCategoryDropdown ? 'chevron-up' : 'chevron-down'} size={14} color="#64748B" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.resetFilterBtn}
              activeOpacity={0.7}
              onPress={() => {
                setSearchDocs('');
                setSelectedDocCategory('All');
                setShowCategoryDropdown(false);
              }}
            >
              <Ionicons name="refresh" size={14} color="#142544" />
              <Text style={styles.resetFilterBtnText}>Reset</Text>
            </TouchableOpacity>
          </View>

          {/* Category Dropdown Popover Menu (Panel 2) */}
          {showCategoryDropdown && (
            <View style={styles.categoryDropdownPopover}>
              <Text style={styles.categoryPopoverHeading}>Select Category</Text>
              {categoryFilterOptions.map((opt) => {
                const isSelected = selectedDocCategory === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[styles.categoryPopoverItem, isSelected && styles.categoryPopoverItemActive]}
                    onPress={() => {
                      setSelectedDocCategory(opt.id);
                      setShowCategoryDropdown(false);
                    }}
                  >
                    <Ionicons
                      name={opt.icon as any}
                      size={16}
                      color={isSelected ? '#1765F5' : '#64748B'}
                    />
                    <Text style={[styles.categoryPopoverItemText, isSelected && styles.categoryPopoverItemTextActive]}>
                      {opt.label}
                    </Text>
                    {isSelected && <Ionicons name="checkmark" size={16} color="#1765F5" style={{ marginLeft: 'auto' }} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* 3. Document Mobile Cards List (NO Desktop Table!) */}
        {filteredDocs.length === 0 ? (
          <View style={styles.docEmptyCard}>
            <Ionicons name="folder-open-outline" size={42} color="#CBD5E1" />
            <Text style={styles.docEmptyTitle}>No Documents Found</Text>
            <Text style={styles.docEmptySub}>No documents matched your search or category filter.</Text>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {filteredDocs.map((doc) => {
              const isPdf = doc.fileType === 'pdf' || doc.title.toLowerCase().endsWith('.pdf');
              return (
                <View key={doc.id} style={styles.mobileDocItemCard}>
                  {/* Left: Red PDF / Blue Image Icon Badge */}
                  <View style={isPdf ? styles.docIconPdfBadge : styles.docIconImgBadge}>
                    <Ionicons
                      name={isPdf ? 'document-text' : 'image'}
                      size={20}
                      color={isPdf ? '#EF4444' : '#1765F5'}
                    />
                  </View>

                  {/* Middle: Title, Category pill, Date & Size */}
                  <View style={styles.mobileDocDetailsCol}>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => handleDownloadDoc(doc)}
                    >
                      <Text style={styles.mobileDocTitleText} numberOfLines={1}>
                        {doc.title}
                      </Text>
                    </TouchableOpacity>

                    <View style={styles.mobileDocCategoryPill}>
                      <Text style={styles.mobileDocCategoryPillText}>{doc.category}</Text>
                    </View>

                    <View style={styles.mobileDocMetaRow}>
                      <Ionicons name="calendar-outline" size={12} color="#64748B" />
                      <Text style={styles.mobileDocMetaText}>{doc.date}</Text>
                      <Text style={styles.mobileDocMetaDivider}>|</Text>
                      <Ionicons name="document-outline" size={12} color="#64748B" />
                      <Text style={styles.mobileDocMetaText}>{doc.size}</Text>
                    </View>
                  </View>

                  {/* Right: Download Action Button */}
                  <TouchableOpacity
                    style={styles.mobileDocDownloadBtn}
                    activeOpacity={0.75}
                    onPress={() => handleDownloadDoc(doc)}
                  >
                    <Ionicons name="download-outline" size={18} color="#1765F5" />
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </View>
    );
  }

  '''

idx5 = text.find(docs_old_start)
idx6 = text.find(docs_old_end)
if idx5 == -1 or idx6 == -1:
    print('Error: Docs page anchor not found')
    exit(1)

text = text[:idx5] + docs_new + text[idx6:]

# 4. Add Styles
styles_anchor = '  fileDropzoneBox: {'
styles_new = '''  // 📄 Mobile Documents Screen Styles
  uploadSuccessBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  uploadSuccessText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#065F46',
  },
  downloadStartedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  downloadIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadStartedTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  downloadStartedSub: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 1,
  },
  docPageHeaderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  docMainTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#142544',
  },
  docMainSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  uploadDocHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1765F5',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  uploadDocHeaderBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  docFilterCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    padding: 12,
    gap: 10,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
    position: 'relative',
    zIndex: 20,
  },
  docSearchInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  docSearchTextInput: {
    flex: 1,
    fontSize: 13,
    color: '#142544',
    fontWeight: '500',
  },
  docFilterControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryDropdownTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  categoryDropdownTriggerBtnActive: {
    borderColor: '#1765F5',
    backgroundColor: '#EFF6FF',
  },
  categoryDropdownTriggerText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#142544',
  },
  resetFilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  resetFilterBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#142544',
  },
  categoryDropdownPopover: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 14,
    padding: 6,
    marginTop: 6,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 8,
  },
  categoryPopoverHeading: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94A3B8',
    paddingHorizontal: 10,
    paddingVertical: 6,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  categoryPopoverItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 8,
  },
  categoryPopoverItemActive: {
    backgroundColor: '#EFF6FF',
  },
  categoryPopoverItemText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#142544',
  },
  categoryPopoverItemTextActive: {
    fontWeight: '800',
    color: '#1765F5',
  },
  mobileDocItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  docIconPdfBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  docIconImgBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileDocDetailsCol: {
    flex: 1,
    paddingLeft: 12,
    paddingRight: 8,
  },
  mobileDocTitleText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  mobileDocCategoryPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginVertical: 4,
  },
  mobileDocCategoryPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  mobileDocMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  mobileDocMetaText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  mobileDocMetaDivider: {
    fontSize: 10,
    color: '#CBD5E1',
    marginHorizontal: 2,
  },
  mobileDocDownloadBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  docEmptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    paddingVertical: 40,
    alignItems: 'center',
    gap: 8,
  },
  docEmptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748B',
  },
  docEmptySub: {
    fontSize: 12,
    color: '#94A3B8',
  },

  // Modal Upload Mobile Styles
  fileDropzoneMobile: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#3B82F6',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  dropzoneTitleMobile: {
    fontSize: 13,
    fontWeight: '700',
    color: '#142544',
    textAlign: 'center',
  },
  dropzoneSubMobile: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
  },
  selectedFilePillCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 10,
    width: '100%',
    marginTop: 10,
  },
  selectedFileNameText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#142544',
  },
  selectedFileSizeText: {
    fontSize: 10.5,
    color: '#64748B',
  },
  changeFileLinkText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  formSectionLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#142544',
    marginTop: 14,
    marginBottom: 6,
  },
  mobileFormInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 13,
    color: '#142544',
    fontWeight: '500',
  },
  mobileCategorySelectorBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
  },
  mobileCategorySelectorText: {
    fontSize: 13,
    color: '#142544',
    fontWeight: '600',
  },
  uploadCatPickerMenu: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 12,
    marginTop: 6,
    padding: 6,
    shadowColor: '#142544',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  uploadCatPickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  uploadCatPickerItemActive: {
    backgroundColor: '#EFF6FF',
  },
  uploadCatPickerText: {
    fontSize: 12.5,
    color: '#142544',
    fontWeight: '600',
  },
  uploadCatPickerTextActive: {
    color: '#1765F5',
    fontWeight: '800',
  },
  uploadModalActionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    marginBottom: 6,
  },
  modalCancelBtnMobile: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F5',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtnMobileText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#64748B',
  },
  modalUploadBtnMobile: {
    flex: 1.5,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#1765F5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1765F5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  modalUploadBtnMobileText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  '''

idx7 = text.find(styles_anchor)
if idx7 != -1:
    text = text[:idx7] + styles_new + text[idx7:]

with open('src/components/wll/TenantPortal.tsx', 'w', encoding='utf-8') as f:
    f.write(text)

print('TenantPortal.tsx updated successfully!')

