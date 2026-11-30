with open('src/components/wll/TenantPortal.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

start_marker = 'const handleSendDepartmentMessage = () => {'
end_marker = 'const handleOpenDirectSMS = (phoneNumber = \'5550199\') => {'

start_idx = text.find(start_marker)
end_idx = text.find(end_marker)

if start_idx != -1 and end_idx != -1:
    clean_handlers = """const handleSendDepartmentMessage = () => {
    if (!tenantReplyText.trim()) return;

    const now = new Date();
    const hours = now.getHours();
    const mins = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const timeStr = `${formattedHours}:${mins} ${ampm}`;

    const newMsg: DepartmentChatItem = {
      id: `reply-${Date.now()}`,
      sender: 'tenant',
      senderName: 'You',
      text: tenantReplyText.trim(),
      time: timeStr,
    };

    setDepartmentThreads((prev) => ({
      ...prev,
      [selectedDepartment]: [...(prev[selectedDepartment] || []), newMsg],
    }));
    setTenantReplyText('');
  };

  const handleComposeSubmit = () => {
    if (!composeSubject.trim()) {
      Alert.alert('Subject Required', 'Please enter an inquiry subject title.');
      return;
    }
    if (!composeContent.trim()) {
      Alert.alert('Message Required', 'Please enter your message inquiry.');
      return;
    }

    setIsSendingMessage(true);
    setTimeout(() => {
      const now = new Date();
      const hours = now.getHours();
      const mins = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const formattedHours = hours % 12 || 12;
      const timeStr = `${formattedHours}:${mins} ${ampm}`;

      const newMsg: DepartmentChatItem = {
        id: `msg-${Date.now()}`,
        sender: 'tenant',
        senderName: 'You',
        subject: composeSubject.trim(),
        text: composeContent.trim(),
        time: timeStr,
      };

      setDepartmentThreads((prev) => ({
        ...prev,
        [composeRecipient]: [...(prev[composeRecipient] || []), newMsg],
      }));
      setSelectedDepartment(composeRecipient);
      setMobileChatViewActive(true);
      setIsSendingMessage(false);
      setShowComposeModal(false);
      setComposeSubject('');
      setComposeContent('');
      setShowRecipientDropdown(false);
      Alert.alert(
        'Message Sent! ✉️',
        `Your inquiry has been dispatched to ${composeRecipient}. A notification has been triggered for the on-duty management desk.`
      );
    }, 600);
  };

  """
    text = text[:start_idx] + clean_handlers + text[end_idx:]
    with open('src/components/wll/TenantPortal.tsx', 'w', encoding='utf-8') as f:
        f.write(text)
    print("Clean handlers applied successfully!")
else:
    print("Error: start or end marker not found!")

