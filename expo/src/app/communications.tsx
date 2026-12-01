import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  StyleSheet,
  Switch,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { drawerStore } from '@/store/drawerStore';
import { apiFetch } from '@/config/api';

interface BroadcastRecord {
  id: string;
  title: string;
  message: string;
  channel: string;
  sentAt: string;
  recipients: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'contact';
  text: string;
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
}

interface ChatConversation {
  id: string;
  name: string;
  role: string;
  propertyUnit: string;
  avatarInitials: string;
  avatarColor: string;
  onlineStatus: 'online' | 'away' | 'offline';
  lastMessage: string;
  lastTime: string;
  unreadCount: number;
  messages: ChatMessage[];
}

const INITIAL_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'conv-1',
    name: 'Sarah Jenkins',
    role: 'Tenant',
    propertyUnit: 'Skyline Heights • Unit 101',
    avatarInitials: 'SJ',
    avatarColor: '#3B82F6',
    onlineStatus: 'online',
    lastMessage: 'When will the maintenance technician arrive today?',
    lastTime: '10:42 AM',
    unreadCount: 2,
    messages: [
      {
        id: 'm1',
        sender: 'contact',
        text: 'Good morning! Quick question regarding the water leak in my kitchen.',
        timestamp: '10:30 AM',
      },
      {
        id: 'm2',
        sender: 'user',
        text: 'Hello Sarah, maintenance order WO-8842 has been dispatched to Apex Plumbing.',
        timestamp: '10:35 AM',
        status: 'read',
      },
      {
        id: 'm3',
        sender: 'contact',
        text: 'When will the maintenance technician arrive today?',
        timestamp: '10:42 AM',
      },
    ],
  },
  {
    id: 'conv-2',
    name: 'Carlos Rodriguez',
    role: 'Tenant',
    propertyUnit: 'Parkview Condos • Unit 204',
    avatarInitials: 'CR',
    avatarColor: '#10B981',
    onlineStatus: 'away',
    lastMessage: 'I submitted the November rent payment confirmation.',
    lastTime: 'Yesterday',
    unreadCount: 0,
    messages: [
      {
        id: 'm201',
        sender: 'user',
        text: 'Hi Carlos, friendly reminder that rent assessment is due on the 1st.',
        timestamp: 'Nov 11, 2:00 PM',
        status: 'read',
      },
      {
        id: 'm202',
        sender: 'contact',
        text: 'I submitted the November rent payment confirmation.',
        timestamp: 'Yesterday, 4:15 PM',
      },
      {
        id: 'm203',
        sender: 'user',
        text: 'Received and verified in the collection ledger. Thank you!',
        timestamp: 'Yesterday, 4:30 PM',
        status: 'read',
      },
    ],
  },
  {
    id: 'conv-3',
    name: 'Robert Miller',
    role: 'Property Owner',
    propertyUnit: 'Portfolio: 4 Properties (12 Units)',
    avatarInitials: 'RM',
    avatarColor: '#8B5CF6',
    onlineStatus: 'online',
    lastMessage: 'Please review the quarterly net distribution statement.',
    lastTime: 'Nov 11',
    unreadCount: 1,
    messages: [
      {
        id: 'm301',
        sender: 'contact',
        text: 'Hi, have the October owner distribution payouts cleared the bank?',
        timestamp: 'Nov 11, 11:20 AM',
      },
      {
        id: 'm302',
        sender: 'contact',
        text: 'Please review the quarterly net distribution statement.',
        timestamp: 'Nov 11, 11:22 AM',
      },
    ],
  },
  {
    id: 'conv-4',
    name: 'Apex Plumbing Services',
    role: 'Vendor / Contractor',
    propertyUnit: 'HVAC & Plumbing Partner',
    avatarInitials: 'AP',
    avatarColor: '#F59E0B',
    onlineStatus: 'offline',
    lastMessage: 'Invoice #INV-9921 for Unit 101 boiler repair attached.',
    lastTime: 'Nov 09',
    unreadCount: 0,
    messages: [
      {
        id: 'm401',
        sender: 'contact',
        text: 'Inspection completed at Skyline Heights Unit 101. Replaced pressure valve.',
        timestamp: 'Nov 09, 3:10 PM',
      },
      {
        id: 'm402',
        sender: 'contact',
        text: 'Invoice #INV-9921 for Unit 101 boiler repair attached.',
        timestamp: 'Nov 09, 3:15 PM',
      },
    ],
  },
  {
    id: 'conv-5',
    name: 'Elena Rostova',
    role: 'Leasing Applicant',
    propertyUnit: 'Lead • Unit 302 Showing',
    avatarInitials: 'ER',
    avatarColor: '#EC4899',
    onlineStatus: 'online',
    lastMessage: 'Is the move-in date for Dec 1st still confirmed?',
    lastTime: 'Nov 08',
    unreadCount: 0,
    messages: [
      {
        id: 'm501',
        sender: 'contact',
        text: 'Hello! I completed my tenant pre-screening application.',
        timestamp: 'Nov 08, 1:00 PM',
      },
      {
        id: 'm502',
        sender: 'contact',
        text: 'Is the move-in date for Dec 1st still confirmed?',
        timestamp: 'Nov 08, 1:05 PM',
      },
    ],
  },
];

export default function CommunicationsScreen() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [activeTab, setActiveTab] = useState<'chat' | 'broadcast' | 'history'>('chat');
  const [conversations, setConversations] = useState<ChatConversation[]>(INITIAL_CONVERSATIONS);
  const [selectedConvId, setSelectedConvId] = useState<string>('conv-1');
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [chatSearch, setChatSearch] = useState('');
  const [messageText, setMessageText] = useState('');

  // Broadcast state
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [sendSms, setSendSms] = useState(true);
  const [sendEmail, setSendEmail] = useState(true);
  const [targetGroup, setTargetGroup] = useState('All Residents (Active & Pending)');

  const [history, setHistory] = useState<BroadcastRecord[]>([
    {
      id: 'bc-1',
      title: 'Scheduled Water Maintenance Notice',
      message: 'Water service will be temporarily interrupted this Thursday from 10:00 AM to 1:00 PM for scheduled boiler inspection.',
      channel: 'SMS + Email',
      sentAt: '2026-10-26 09:30 AM',
      recipients: 'Property 1 (All Units)',
    },
    {
      id: 'bc-2',
      title: 'Rent Due Reminder & Portal Access',
      message: 'Friendly reminder that monthly rent assessments for November are posted. You can view invoices and pay online via resident portal.',
      channel: 'Email',
      sentAt: '2026-10-24 10:00 AM',
      recipients: 'All Active Tenants',
    },
  ]);

  const totalUnreadChats = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch('/api/v1/communications');
        if (!res.ok || !active) return;
        const data = await res.json();
        if (!active) return;
        if (Array.isArray(data?.conversations) && data.conversations.length > 0) {
          setConversations(data.conversations);
          setSelectedConvId((prev) =>
            data.conversations.some((c: ChatConversation) => c.id === prev)
              ? prev
              : data.conversations[0].id
          );
        }
        if (Array.isArray(data?.broadcasts)) {
          setHistory(data.broadcasts);
        }
      } catch {
        // Keep fallback state if offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const selectedConversation = conversations.find((c) => c.id === selectedConvId) || conversations[0];

  const filteredConversations = conversations.filter(
    (c) =>
      c.name.toLowerCase().includes(chatSearch.toLowerCase()) ||
      c.role.toLowerCase().includes(chatSearch.toLowerCase()) ||
      c.propertyUnit.toLowerCase().includes(chatSearch.toLowerCase())
  );

  const handleSelectConversation = (id: string) => {
    setSelectedConvId(id);
    setMobileChatOpen(true);
    const target = conversations.find((c) => c.id === id);
    if (target && target.unreadCount > 0) {
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
      );
      apiFetch(`/api/v1/communications/conversations/${id}/read`, {
        method: 'PATCH',
      }).catch(() => {});
    }
  };

  const handleSendMessage = async () => {
    const trimmed = messageText.trim();
    if (!trimmed || !selectedConversation) return;

    const targetConvId = selectedConversation.id;
    const tempId = `msg-${Date.now()}`;
    const optimisticMsg: ChatMessage = {
      id: tempId,
      sender: 'user',
      text: trimmed,
      timestamp: 'Just Now',
      status: 'sent',
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === targetConvId
          ? {
              ...c,
              lastMessage: trimmed,
              lastTime: 'Just Now',
              messages: [...c.messages, optimisticMsg],
            }
          : c
      )
    );
    setMessageText('');

    try {
      const res = await apiFetch(`/api/v1/communications/conversations/${targetConvId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ text: trimmed }),
      });
      if (res.ok) {
        const savedMsg: ChatMessage = await res.json();
        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetConvId
              ? {
                  ...c,
                  lastMessage: savedMsg.text,
                  lastTime: savedMsg.timestamp,
                  messages: c.messages.map((m) => (m.id === tempId ? savedMsg : m)),
                }
              : c
          )
        );
      } else {
        const err = await res.json().catch(() => ({}));
        Alert.alert('Message Not Saved', err?.message || 'Could not save message to server.');
      }
    } catch {
      Alert.alert('Network Error', 'Could not reach the server to save this message.');
    }
  };

  const handleSendBroadcast = async () => {
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) {
      Alert.alert('Required Fields', 'Please enter both a title and message body for the broadcast.');
      return;
    }

    const channel = sendSms && sendEmail ? 'SMS + Email' : sendSms ? 'SMS Only' : 'Email Only';
    const payload = {
      title: broadcastTitle.trim(),
      message: broadcastMessage.trim(),
      channel,
      recipients: targetGroup,
    };

    try {
      const res = await apiFetch('/api/v1/communications/broadcasts', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        Alert.alert('Broadcast Failed', err?.message || 'Could not dispatch broadcast.');
        return;
      }
      const savedBc: BroadcastRecord = await res.json();
      setHistory((prev) => [savedBc, ...prev]);
      setBroadcastTitle('');
      setBroadcastMessage('');
      setActiveTab('history');
      Alert.alert(
        'Broadcast Dispatched',
        `Message successfully queued and sent to ${targetGroup} via ${savedBc.channel}.`
      );
    } catch {
      Alert.alert('Network Error', 'Could not reach the server to dispatch broadcast.');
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
            onPress={() => drawerStore.open('Communications')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="menu" size={24} color="#102A5C" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Communications Hub</Text>
            <Text style={styles.headerSubtitle}>Direct Chat & Resident Broadcasts</Text>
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

      {/* 3-Way Segment Switcher */}
      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[styles.segmentBtn, activeTab === 'chat' && styles.segmentBtnActive]}
          onPress={() => setActiveTab('chat')}
        >
          <Ionicons
            name="chatbubbles-outline"
            size={15}
            color={activeTab === 'chat' ? '#FFFFFF' : '#64748B'}
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'chat' && styles.segmentTextActive,
            ]}
          >
            Direct Chat
          </Text>
          {totalUnreadChats > 0 && (
            <View
              style={[
                styles.tabBadge,
                activeTab === 'chat' && { backgroundColor: '#FFFFFF' },
              ]}
            >
              <Text
                style={[
                  styles.tabBadgeText,
                  activeTab === 'chat' && { color: '#1765F5' },
                ]}
              >
                {totalUnreadChats}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentBtn, activeTab === 'broadcast' && styles.segmentBtnActive]}
          onPress={() => setActiveTab('broadcast')}
        >
          <Ionicons
            name="megaphone-outline"
            size={15}
            color={activeTab === 'broadcast' ? '#FFFFFF' : '#64748B'}
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'broadcast' && styles.segmentTextActive,
            ]}
          >
            New Broadcast
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segmentBtn, activeTab === 'history' && styles.segmentBtnActive]}
          onPress={() => setActiveTab('history')}
        >
          <Ionicons
            name="time-outline"
            size={15}
            color={activeTab === 'history' ? '#FFFFFF' : '#64748B'}
          />
          <Text
            style={[
              styles.segmentText,
              activeTab === 'history' && styles.segmentTextActive,
            ]}
          >
            History ({history.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* TAB 1: ONE-TO-ONE DIRECT CHAT (ISSUE 16)                             */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'chat' ? (
        <KeyboardAvoidingView
          style={styles.chatModuleContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Mobile view vs Tablet Two-Column View */}
          {isTablet ? (
            <View style={styles.tabletLayout}>
              {/* Left Column: Conversation List */}
              <View style={styles.tabletSidebar}>
                <View style={styles.searchBoxWrap}>
                  <Ionicons name="search" size={16} color="#94A3B8" />
                  <TextInput
                    style={styles.searchBoxInput}
                    placeholder="Search residents, owners, staff..."
                    placeholderTextColor="#94A3B8"
                    value={chatSearch}
                    onChangeText={setChatSearch}
                  />
                  {chatSearch ? (
                    <TouchableOpacity onPress={() => setChatSearch('')}>
                      <Ionicons name="close-circle" size={16} color="#94A3B8" />
                    </TouchableOpacity>
                  ) : null}
                </View>

                <ScrollView style={{ flex: 1 }}>
                  {filteredConversations.map((conv) => {
                    const isSelected = conv.id === selectedConvId;
                    return (
                      <TouchableOpacity
                        key={conv.id}
                        style={[styles.convItem, isSelected && styles.convItemActive]}
                        onPress={() => handleSelectConversation(conv.id)}
                        activeOpacity={0.75}
                      >
                        <View style={[styles.avatarWrap, { backgroundColor: conv.avatarColor }]}>
                          <Text style={styles.avatarText}>{conv.avatarInitials}</Text>
                          <View
                            style={[
                              styles.statusDot,
                              conv.onlineStatus === 'online'
                                ? styles.statusOnline
                                : conv.onlineStatus === 'away'
                                ? styles.statusAway
                                : styles.statusOffline,
                            ]}
                          />
                        </View>
                        <View style={{ flex: 1, marginRight: 8 }}>
                          <View style={styles.convHeaderRow}>
                            <Text style={styles.convName} numberOfLines={1}>
                              {conv.name}
                            </Text>
                            <Text style={styles.convTime}>{conv.lastTime}</Text>
                          </View>
                          <Text style={styles.convRole} numberOfLines={1}>
                            {conv.propertyUnit}
                          </Text>
                          <Text style={styles.convPreview} numberOfLines={1}>
                            {conv.lastMessage}
                          </Text>
                        </View>
                        {conv.unreadCount > 0 && (
                          <View style={styles.unreadBadge}>
                            <Text style={styles.unreadBadgeText}>{conv.unreadCount}</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Right Column: Chat Screen */}
              <View style={styles.tabletChatArea}>
                {selectedConversation ? (
                  <View style={{ flex: 1 }}>
                    {/* Chat Header */}
                    <View style={styles.chatTopBar}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <View
                          style={[
                            styles.avatarWrapSmall,
                            { backgroundColor: selectedConversation.avatarColor },
                          ]}
                        >
                          <Text style={styles.avatarTextSmall}>
                            {selectedConversation.avatarInitials}
                          </Text>
                        </View>
                        <View>
                          <Text style={styles.chatHeaderName}>
                            {selectedConversation.name}
                          </Text>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                            <View
                              style={[
                                styles.statusDotSmall,
                                selectedConversation.onlineStatus === 'online'
                                  ? styles.statusOnline
                                  : styles.statusAway,
                              ]}
                            />
                            <Text style={styles.chatHeaderSub}>
                              {selectedConversation.propertyUnit} •{' '}
                              {selectedConversation.onlineStatus === 'online'
                                ? 'Online'
                                : 'Away'}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TouchableOpacity
                          style={styles.chatHeaderActionBtn}
                          onPress={() =>
                            Alert.alert('Phone Call', `Dialing ${selectedConversation.name}...`)
                          }
                        >
                          <Ionicons name="call-outline" size={18} color="#1765F5" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.chatHeaderActionBtn}
                          onPress={() =>
                            Alert.alert(
                              'Resident Record',
                              `Opened directory profile for ${selectedConversation.name}.`
                            )
                          }
                        >
                          <Ionicons name="information-circle-outline" size={19} color="#64748B" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Messages Area */}
                    <ScrollView
                      style={styles.messagesScroll}
                      contentContainerStyle={styles.messagesContent}
                    >
                      <View style={styles.dateSeparator}>
                        <Text style={styles.dateSeparatorText}>Today • Property Direct Message</Text>
                      </View>

                      {selectedConversation.messages.map((m) => (
                        <View
                          key={m.id}
                          style={[
                            styles.messageRow,
                            m.sender === 'user' ? styles.messageRowUser : styles.messageRowContact,
                          ]}
                        >
                          <View
                            style={[
                              styles.messageBubble,
                              m.sender === 'user'
                                ? styles.bubbleUser
                                : styles.bubbleContact,
                            ]}
                          >
                            <Text
                              style={[
                                styles.messageText,
                                m.sender === 'user' ? styles.messageTextUser : styles.messageTextContact,
                              ]}
                            >
                              {m.text}
                            </Text>
                            <View style={styles.messageFooterRow}>
                              <Text
                                style={[
                                  styles.messageTime,
                                  m.sender === 'user' && { color: '#BFDBFE' },
                                ]}
                              >
                                {m.timestamp}
                              </Text>
                              {m.sender === 'user' && (
                                <Ionicons name="checkmark-done" size={13} color="#BFDBFE" />
                              )}
                            </View>
                          </View>
                        </View>
                      ))}
                    </ScrollView>

                    {/* Chat Composer */}
                    <View style={styles.composerBar}>
                      <TouchableOpacity
                        style={styles.composerIconBtn}
                        onPress={() =>
                          Alert.alert('Attachment', 'Select photo, repair image, or lease document.')
                        }
                      >
                        <Ionicons name="attach-outline" size={22} color="#64748B" />
                      </TouchableOpacity>

                      <TextInput
                        style={styles.composerInput}
                        placeholder={`Message ${selectedConversation.name}...`}
                        placeholderTextColor="#94A3B8"
                        value={messageText}
                        onChangeText={setMessageText}
                        multiline
                      />

                      <TouchableOpacity
                        style={[
                          styles.sendIconBtn,
                          messageText.trim() ? styles.sendIconBtnActive : styles.sendIconBtnDisabled,
                        ]}
                        onPress={handleSendMessage}
                        disabled={!messageText.trim()}
                      >
                        <Ionicons name="send" size={16} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <View style={styles.emptyChatArea}>
                    <Ionicons name="chatbubbles-outline" size={48} color="#CBD5E1" />
                    <Text style={styles.emptyChatTitle}>No Conversation Selected</Text>
                    <Text style={styles.emptyChatSub}>
                      Select a resident, owner, or vendor to start messaging.
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ) : (
            /* Mobile Single-Pane Navigation */
            <View style={{ flex: 1 }}>
              {mobileChatOpen && selectedConversation ? (
                /* Mobile Active Chat Screen */
                <View style={{ flex: 1 }}>
                  {/* Mobile Chat Header with Back Button */}
                  <View style={styles.chatTopBar}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                      <TouchableOpacity
                        style={styles.chatBackBtn}
                        onPress={() => setMobileChatOpen(false)}
                      >
                        <Ionicons name="arrow-back" size={20} color="#1765F5" />
                      </TouchableOpacity>

                      <View
                        style={[
                          styles.avatarWrapSmall,
                          { backgroundColor: selectedConversation.avatarColor },
                        ]}
                      >
                        <Text style={styles.avatarTextSmall}>
                          {selectedConversation.avatarInitials}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.chatHeaderName} numberOfLines={1}>
                          {selectedConversation.name}
                        </Text>
                        <Text style={styles.chatHeaderSub} numberOfLines={1}>
                          {selectedConversation.propertyUnit}
                        </Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={styles.chatHeaderActionBtn}
                      onPress={() =>
                        Alert.alert('Calling', `Dialing ${selectedConversation.name}...`)
                      }
                    >
                      <Ionicons name="call-outline" size={18} color="#1765F5" />
                    </TouchableOpacity>
                  </View>

                  {/* Messages Area */}
                  <ScrollView
                    style={styles.messagesScroll}
                    contentContainerStyle={styles.messagesContent}
                  >
                    <View style={styles.dateSeparator}>
                      <Text style={styles.dateSeparatorText}>Today • Direct Resident Chat</Text>
                    </View>

                    {selectedConversation.messages.map((m) => (
                      <View
                        key={m.id}
                        style={[
                          styles.messageRow,
                          m.sender === 'user' ? styles.messageRowUser : styles.messageRowContact,
                        ]}
                      >
                        <View
                          style={[
                            styles.messageBubble,
                            m.sender === 'user'
                              ? styles.bubbleUser
                              : styles.bubbleContact,
                          ]}
                        >
                          <Text
                            style={[
                              styles.messageText,
                              m.sender === 'user' ? styles.messageTextUser : styles.messageTextContact,
                            ]}
                          >
                            {m.text}
                          </Text>
                          <View style={styles.messageFooterRow}>
                            <Text
                              style={[
                                styles.messageTime,
                                m.sender === 'user' && { color: '#BFDBFE' },
                              ]}
                            >
                              {m.timestamp}
                            </Text>
                            {m.sender === 'user' && (
                              <Ionicons name="checkmark-done" size={13} color="#BFDBFE" />
                            )}
                          </View>
                        </View>
                      </View>
                    ))}
                  </ScrollView>

                  {/* Mobile Composer */}
                  <View style={styles.composerBar}>
                    <TouchableOpacity
                      style={styles.composerIconBtn}
                      onPress={() =>
                        Alert.alert('Attachment', 'Attach photo, invoice, or maintenance image.')
                      }
                    >
                      <Ionicons name="attach-outline" size={22} color="#64748B" />
                    </TouchableOpacity>

                    <TextInput
                      style={styles.composerInput}
                      placeholder="Type a message..."
                      placeholderTextColor="#94A3B8"
                      value={messageText}
                      onChangeText={setMessageText}
                      multiline
                    />

                    <TouchableOpacity
                      style={[
                        styles.sendIconBtn,
                        messageText.trim() ? styles.sendIconBtnActive : styles.sendIconBtnDisabled,
                      ]}
                      onPress={handleSendMessage}
                      disabled={!messageText.trim()}
                    >
                      <Ionicons name="send" size={16} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                /* Mobile Conversation List Screen */
                <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
                  <View style={[styles.searchBoxWrap, { margin: 12 }]}>
                    <Ionicons name="search" size={16} color="#94A3B8" />
                    <TextInput
                      style={styles.searchBoxInput}
                      placeholder="Search residents, owners, staff..."
                      placeholderTextColor="#94A3B8"
                      value={chatSearch}
                      onChangeText={setChatSearch}
                    />
                    {chatSearch ? (
                      <TouchableOpacity onPress={() => setChatSearch('')}>
                        <Ionicons name="close-circle" size={16} color="#94A3B8" />
                      </TouchableOpacity>
                    ) : null}
                  </View>

                  <ScrollView style={{ flex: 1 }}>
                    {filteredConversations.length > 0 ? (
                      filteredConversations.map((conv) => (
                        <TouchableOpacity
                          key={conv.id}
                          style={styles.convItem}
                          onPress={() => handleSelectConversation(conv.id)}
                          activeOpacity={0.75}
                        >
                          <View style={[styles.avatarWrap, { backgroundColor: conv.avatarColor }]}>
                            <Text style={styles.avatarText}>{conv.avatarInitials}</Text>
                            <View
                              style={[
                                styles.statusDot,
                                conv.onlineStatus === 'online'
                                  ? styles.statusOnline
                                  : conv.onlineStatus === 'away'
                                  ? styles.statusAway
                                  : styles.statusOffline,
                              ]}
                            />
                          </View>
                          <View style={{ flex: 1, marginRight: 8 }}>
                            <View style={styles.convHeaderRow}>
                              <Text style={styles.convName} numberOfLines={1}>
                                {conv.name}
                              </Text>
                              <Text style={styles.convTime}>{conv.lastTime}</Text>
                            </View>
                            <Text style={styles.convRole} numberOfLines={1}>
                              {conv.propertyUnit}
                            </Text>
                            <Text style={styles.convPreview} numberOfLines={1}>
                              {conv.lastMessage}
                            </Text>
                          </View>
                          {conv.unreadCount > 0 && (
                            <View style={styles.unreadBadge}>
                              <Text style={styles.unreadBadgeText}>{conv.unreadCount}</Text>
                            </View>
                          )}
                        </TouchableOpacity>
                      ))
                    ) : (
                      <View style={styles.emptyStateContainer}>
                        <Ionicons name="search-outline" size={40} color="#94A3B8" />
                        <Text style={styles.emptyStateTitle}>No Conversations Found</Text>
                        <Text style={styles.emptyStateSub}>
                          Try searching by resident name, unit number, or owner.
                        </Text>
                      </View>
                    )}
                  </ScrollView>
                </View>
              )}
            </View>
          )}
        </KeyboardAvoidingView>
      ) : (
        /* ═════════════════════════════════════════════════════════════════════ */
        /* TAB 2 & 3: BROADCAST MESSAGE & BROADCAST HISTORY (PRESERVED)         */
        /* ═════════════════════════════════════════════════════════════════════ */
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 'broadcast' ? (
            <View style={styles.card}>
              <Text style={styles.cardHeader}>Compose Resident Announcement</Text>
              <Text style={styles.cardSub}>
                Send simultaneous SMS text alerts and official email notifications to your residents.
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>TARGET AUDIENCE</Text>
                <View style={styles.readOnlyBox}>
                  <Ionicons name="people" size={16} color="#1765F5" />
                  <Text style={styles.readOnlyText}>{targetGroup}</Text>
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>ANNOUNCEMENT TITLE *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Scheduled Maintenance Notice"
                  placeholderTextColor="#94A3B8"
                  value={broadcastTitle}
                  onChangeText={setBroadcastTitle}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>MESSAGE BODY *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter detailed notice, instructions, or urgent alert for residents..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={5}
                  value={broadcastMessage}
                  onChangeText={setBroadcastMessage}
                />
              </View>

              {/* Delivery Channels */}
              <View style={styles.channelRow}>
                <View style={styles.channelItem}>
                  <Switch
                    value={sendSms}
                    onValueChange={setSendSms}
                    trackColor={{ true: '#1765F5', false: '#CBD5E1' }}
                  />
                  <Text style={styles.channelLabel}>Send SMS Text Alert</Text>
                </View>

                <View style={styles.channelItem}>
                  <Switch
                    value={sendEmail}
                    onValueChange={setSendEmail}
                    trackColor={{ true: '#1765F5', false: '#CBD5E1' }}
                  />
                  <Text style={styles.channelLabel}>Send Official Email</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.sendBtn}
                onPress={handleSendBroadcast}
                activeOpacity={0.85}
              >
                <Ionicons name="send" size={16} color="#FFFFFF" />
                <Text style={styles.sendBtnText}>Dispatch Announcement Now</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {history.map((item) => (
                <View key={item.id} style={styles.historyCard}>
                  <View style={styles.historyTopRow}>
                    <Text style={styles.historyTitle}>{item.title}</Text>
                    <View style={styles.channelBadge}>
                      <Text style={styles.channelBadgeText}>{item.channel}</Text>
                    </View>
                  </View>

                  <Text style={styles.historyMsg}>{item.message}</Text>

                  <View style={styles.historyFooter}>
                    <Text style={styles.historyMeta}>
                      <Ionicons name="time-outline" size={12} color="#64748B" /> {item.sentAt}
                    </Text>
                    <Text style={styles.historyMeta}>
                      <Ionicons name="people-outline" size={12} color="#64748B" /> {item.recipients}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}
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
  segmentContainer: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    gap: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    minWidth: 0,
  },
  segmentBtnActive: {
    backgroundColor: '#1765F5',
    borderColor: '#1765F5',
  },
  segmentText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  tabBadge: {
    backgroundColor: '#1765F5',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
  },
  tabBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },

  /* Chat Module Container */
  chatModuleContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  tabletLayout: {
    flex: 1,
    flexDirection: 'row',
  },
  tabletSidebar: {
    width: 330,
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
  },
  tabletChatArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  /* Conversation List */
  searchBoxWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginHorizontal: 12,
    marginVertical: 10,
  },
  searchBoxInput: {
    flex: 1,
    fontSize: 12.5,
    color: '#0F172A',
    padding: 0,
  },
  convItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  convItemActive: {
    backgroundColor: '#EFF6FF',
    borderLeftWidth: 3,
    borderLeftColor: '#1765F5',
  },
  avatarWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    position: 'relative',
  },
  avatarWrapSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  avatarTextSmall: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  statusDotSmall: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusOnline: {
    backgroundColor: '#10B981',
  },
  statusAway: {
    backgroundColor: '#F59E0B',
  },
  statusOffline: {
    backgroundColor: '#94A3B8',
  },
  convHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  convName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0F172A',
    flex: 1,
  },
  convTime: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '600',
  },
  convRole: {
    fontSize: 11,
    color: '#1765F5',
    fontWeight: '700',
    marginBottom: 2,
  },
  convPreview: {
    fontSize: 12,
    color: '#64748B',
  },
  unreadBadge: {
    backgroundColor: '#1765F5',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadgeText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },

  /* Chat Pane */
  chatTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  chatBackBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    marginRight: 4,
  },
  chatHeaderName: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0F172A',
  },
  chatHeaderSub: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  chatHeaderActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Messages List */
  messagesScroll: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 20,
    gap: 12,
  },
  dateSeparator: {
    alignSelf: 'center',
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginVertical: 6,
  },
  dateSeparatorText: {
    fontSize: 10.5,
    color: '#475569',
    fontWeight: '700',
  },
  messageRow: {
    flexDirection: 'row',
    width: '100%',
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  messageRowContact: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '82%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  bubbleUser: {
    backgroundColor: '#1765F5',
    borderBottomRightRadius: 4,
  },
  bubbleContact: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 13,
    lineHeight: 18,
  },
  messageTextUser: {
    color: '#FFFFFF',
  },
  messageTextContact: {
    color: '#0F172A',
  },
  messageFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 4,
  },
  messageTime: {
    fontSize: 9.5,
    color: '#94A3B8',
    fontWeight: '600',
  },

  /* Composer */
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  composerIconBtn: {
    padding: 6,
  },
  composerInput: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
    maxHeight: 90,
  },
  sendIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendIconBtnActive: {
    backgroundColor: '#1765F5',
  },
  sendIconBtnDisabled: {
    backgroundColor: '#CBD5E1',
  },

  /* Empty States */
  emptyChatArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  emptyChatTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#334155',
    marginTop: 12,
  },
  emptyChatSub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 240,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyStateTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#334155',
    marginTop: 10,
  },
  emptyStateSub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
  },

  /* Broadcast styles */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  cardHeader: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  cardSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 16,
    lineHeight: 17,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 6,
    letterSpacing: 0.4,
  },
  readOnlyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  readOnlyText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E40AF',
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#DCE6F5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: '#0F172A',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  channelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 12,
  },
  channelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  channelLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1765F5',
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 10,
  },
  sendBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DCE6F5',
  },
  historyTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    flex: 1,
    paddingRight: 8,
  },
  channelBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  channelBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1765F5',
  },
  historyMsg: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 10,
  },
  historyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  historyMeta: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
});
