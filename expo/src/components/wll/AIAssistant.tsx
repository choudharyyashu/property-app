import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Msg {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  time: string;
  vote?: 'up' | 'down';
}
interface Discussion {
  id: string;
  title: string;
  messages: Msg[];
}

const PROMPTS = [
  'Show tenants with overdue rent',
  'Which leases expire this month?',
  'Show vacant units',
  'Summarize maintenance requests',
  'Generate a rent roll summary',
  'Show unpaid invoices',
  'Summarize owner statements',
  'Explain this financial report',
  'Generate a late payment reminder',
];

const ANSWERS: { k: string[]; a: string }[] = [
  { k: ['overdue', 'late payment'], a: 'Tenants with overdue rent:\n\n- Tenant: Divyansh Pal 2 — Unit Room1 — Balance Due: $5,000.00 (Active)\n- Tenant: Divyansh Pal — Unit Room1 — Balance Due: $2,000.00 (Pending)\n\nTotal outstanding: $7,000.00' },
  { k: ['expire', 'lease'], a: 'The lease expiring this month is for:\n\n- Tenant Name: Divyansh Pal 2\n- Property Name: Property 1\n- Unit Number: Unit Room1\n- Expiration / End Date: 2026-10-30\n- Monthly Rent: $2000' },
  { k: ['vacant'], a: 'Vacant units: 0 of 2.\n\nProperty 1 is currently 100% occupied (Room1, R2).' },
  { k: ['maintenance'], a: 'Maintenance summary:\n\n- Open requests: 2 (1 Emergency — kitchen tap leak, 1 High — AC not cooling)\n- In progress: 1 (Lobby light flicker — BrightSpark Electric)\n- Completed this month: 0' },
  { k: ['rent roll'], a: 'Rent Roll Summary:\n\n- Room1 — Divyansh Pal 2 — $2,000/mo — Active\n- R2 — John Doe — $1,000/mo — Active\n\nTotal monthly rent roll: $3,000 • Occupancy: 100%' },
  { k: ['unpaid', 'invoice'], a: 'Unpaid invoices:\n\n- INV-1001 — John Doe — $1,000 — Overdue\n- INV-4821 — Divyansh Pal 2 — $2,000 — Sent\n\nTotal unpaid: $3,000' },
  { k: ['owner', 'statement'], a: 'Owner statement (Oct 2026):\n\n- Owner: Owner — Property 1 (100%)\n- Rental income: $3,150\n- Operating expenses: $520\n- Net distributed: $2,210\n- Closing balance: $420' },
  { k: ['financial report', 'explain'], a: 'Profit & Loss explained: Income $3,150 minus expenses $520 (repairs + management fee) gives net profit $2,630. Margin ≈ 83%, which is healthy for a 2-unit property.' },
  { k: ['reminder'], a: 'Draft reminder:\n\n"Hello Divyansh, this is a reminder that your rent balance of $5,000 is past due. Please pay via the resident portal to avoid additional late fees. Thank you — WhatsLandlord Management."' },
];

const timeNow = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
};

function answerFor(q: string) {
  const l = q.toLowerCase();
  const hit = ANSWERS.find((x) => x.k.some((w) => l.includes(w)));
  return hit
    ? hit.a
    : 'I can help with tenants, leases, units, invoices, maintenance, owner statements and reports. Try one of the suggested prompts on the right.';
}

export function AIAssistantContent() {
  const [discussions, setDiscussions] = useState<Discussion[]>([
    {
      id: 'd1',
      title: 'Which leases expire this month',
      messages: [
        { id: 'm1', sender: 'user', text: 'Which leases expire this month', time: '19.04' },
        { id: 'm2', sender: 'ai', text: answerFor('lease expire'), time: '19.04' },
      ],
    },
  ]);
  const [activeId, setActiveId] = useState('d1');
  const [search, setSearch] = useState('');
  const [input, setInput] = useState('');
  const [model, setModel] = useState<'Fast' | 'Detailed'>('Detailed');
  const [temp, setTemp] = useState(0.3);

  const active = discussions.find((d) => d.id === activeId) || discussions[0];
  const shown = discussions.filter((d) => d.title.toLowerCase().includes(search.toLowerCase()));

  const update = (fn: (d: Discussion) => Discussion) =>
    setDiscussions((p) => p.map((d) => (d.id === active.id ? fn(d) : d)));

  const send = (preset?: string) => {
    const q = (preset ?? input).trim();
    if (!q) return;
    const t = timeNow();
    update((d) => ({
      ...d,
      title: d.messages.length === 0 ? q : d.title,
      messages: [
        ...d.messages,
        { id: `u${Date.now()}`, sender: 'user', text: q, time: t },
        { id: `a${Date.now() + 1}`, sender: 'ai', text: answerFor(q), time: t },
      ],
    }));
    setInput('');
  };

  const newChat = () => {
    const id = `d${Date.now()}`;
    setDiscussions((p) => [{ id, title: 'New discussion', messages: [] }, ...p]);
    setActiveId(id);
  };

  const vote = (id: string, v: 'up' | 'down') =>
    update((d) => ({ ...d, messages: d.messages.map((m) => (m.id === id ? { ...m, vote: m.vote === v ? undefined : v } : m)) }));

  return (
    <View style={{ gap: 12 }}>
      <Text style={s.title}>AI Assistant</Text>
      <Text style={s.sub}>Interact with the WhatsLandlord Copilot to query your rental business operations.</Text>

      {/* Discussions */}
      <View style={s.card}>
        <View style={s.between}>
          <View style={s.row}>
            <Ionicons name="chatbox-outline" size={14} color="#60A5FA" />
            <Text style={s.h}>Discussions</Text>
          </View>
          <TouchableOpacity style={s.iconBtn} onPress={newChat}>
            <Ionicons name="add" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <View style={s.search}>
          <Ionicons name="search-outline" size={14} color="#64748B" />
          <TextInput value={search} onChangeText={setSearch} placeholder="Search..." placeholderTextColor="#64748B" style={s.searchIn} />
        </View>
        {shown.map((d) => (
          <TouchableOpacity
            key={d.id}
            style={[s.disc, d.id === activeId && s.discOn]}
            onPress={() => setActiveId(d.id)}
            onLongPress={() =>
              Alert.alert('Delete discussion?', d.title, [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    const rest = discussions.filter((x) => x.id !== d.id);
                    if (rest.length === 0) {
                      const id = `d${Date.now()}`;
                      setDiscussions([{ id, title: 'New discussion', messages: [] }]);
                      setActiveId(id);
                    } else {
                      setDiscussions(rest);
                      if (d.id === activeId) setActiveId(rest[0].id);
                    }
                  },
                },
              ])
            }
          >
            <Text style={[s.discTxt, d.id === activeId && { color: '#3B82F6' }]} numberOfLines={1}>{d.title}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Chat */}
      <View style={s.card}>
        <View style={s.between}>
          <View style={s.row}>
            <View style={s.dot} />
            <Text style={s.h}>General AI Assistant</Text>
          </View>
          <TouchableOpacity
            style={s.exportBtn}
            onPress={() =>
              Alert.alert('Chat Exported', `${active.messages.length} messages exported to ${active.title.replace(/\s+/g, '_')}.txt`)
            }
          >
            <Ionicons name="download-outline" size={13} color="#FFFFFF" />
            <Text style={s.exportTxt}>Export</Text>
          </TouchableOpacity>
        </View>

        <View style={{ gap: 12, minHeight: 120 }}>
          {active.messages.length === 0 && <Text style={s.mut}>Type a message or select a suggestion.</Text>}
          {active.messages.map((m) =>
            m.sender === 'user' ? (
              <View key={m.id} style={s.userBox}>
                <View style={s.avatar}><Ionicons name="person-outline" size={13} color="#94A3B8" /></View>
                <View style={{ flex: 1 }}>
                  <View style={s.between}>
                    <Text style={s.who}>User</Text>
                    <Text style={s.time}>{m.time}</Text>
                  </View>
                  <Text style={s.msg}>{m.text}</Text>
                </View>
              </View>
            ) : (
              <View key={m.id} style={s.aiBox}>
                <View style={[s.avatar, { backgroundColor: '#3B82F6' }]}><Ionicons name="hardware-chip-outline" size={13} color="#FFFFFF" /></View>
                <View style={{ flex: 1 }}>
                  <View style={s.between}>
                    <Text style={s.who}>AI</Text>
                    <Text style={s.time}>{m.time}</Text>
                  </View>
                  <Text style={s.msg}>{m.text}</Text>
                  <View style={[s.row, { marginTop: 8, gap: 16 }]}>
                    <TouchableOpacity onPress={() => vote(m.id, 'up')}>
                      <Ionicons name="thumbs-up-outline" size={14} color={m.vote === 'up' ? '#10B981' : '#64748B'} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => vote(m.id, 'down')}>
                      <Ionicons name="thumbs-down-outline" size={14} color={m.vote === 'down' ? '#EF4444' : '#64748B'} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => Alert.alert('Copied', 'Response copied to clipboard.')}>
                      <Ionicons name="copy-outline" size={14} color="#64748B" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )
          )}
        </View>

        <View style={s.row}>
          <TextInput
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => send()}
            placeholder="Type a message or select a suggestion..."
            placeholderTextColor="#64748B"
            style={s.input}
          />
        </View>
        <View style={s.row}>
          <TouchableOpacity style={s.clearBtn} onPress={() => update((d) => ({ ...d, messages: [] }))}>
            <Text style={s.clearTxt}>Clear</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.sendBtn} onPress={() => send()}>
            <Ionicons name="paper-plane-outline" size={14} color="#FFFFFF" />
            <Text style={s.sendTxt}>Send</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Suggested prompts */}
      <View style={s.card}>
        <View style={s.row}>
          <Ionicons name="sparkles-outline" size={14} color="#60A5FA" />
          <Text style={s.h}>SUGGESTED PROMPTS</Text>
        </View>
        {PROMPTS.map((p) => (
          <TouchableOpacity key={p} style={s.prompt} onPress={() => send(p)}>
            <Text style={s.promptTxt}>{p}</Text>
          </TouchableOpacity>
        ))}
        <View style={s.row}>
          <Ionicons name="settings-outline" size={14} color="#60A5FA" />
          <Text style={s.h}>PARAMETERS</Text>
        </View>
        <Text style={s.lbl}>RESPONSE MODE</Text>
        <View style={s.row}>
          {(['Fast', 'Detailed'] as const).map((m) => (
            <TouchableOpacity key={m} style={[s.chip, model === m && s.chipOn]} onPress={() => setModel(m)}>
              <Text style={[s.chipTxt, model === m && { color: '#FFFFFF' }]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={s.lbl}>CREATIVITY (TEMPERATURE): {temp.toFixed(1)}</Text>
        <View style={s.row}>
          {[0, 0.3, 0.7, 1].map((t) => (
            <TouchableOpacity key={t} style={[s.chip, temp === t && s.chipOn]} onPress={() => setTemp(t)}>
              <Text style={[s.chipTxt, temp === t && { color: '#FFFFFF' }]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  title: { color: '#142544', fontSize: 24, fontWeight: '900' },
  sub: { color: '#64748B', fontSize: 12, lineHeight: 17 },
  card: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 14, padding: 14, gap: 10, shadowColor: '#142544', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  h: { color: '#142544', fontSize: 12.5, fontWeight: '900', letterSpacing: 0.3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', alignItems: 'center', justifyContent: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 9, paddingHorizontal: 10, height: 38 },
  searchIn: { flex: 1, color: '#142544', fontSize: 12.5 },
  disc: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8 },
  discOn: { backgroundColor: '#EFF6FF' },
  discTxt: { color: '#142544', fontSize: 12.5, fontWeight: '700' },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#10B981' },
  exportBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 8 },
  exportTxt: { color: '#142544', fontSize: 11.5, fontWeight: '800' },
  userBox: { flexDirection: 'row', gap: 10, backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#DBEAFE', borderRadius: 12, padding: 12 },
  aiBox: { flexDirection: 'row', gap: 10, padding: 4 },
  avatar: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#DBEAFE', alignItems: 'center', justifyContent: 'center' },
  who: { color: '#1765F5', fontSize: 11, fontWeight: '800' },
  time: { color: '#64748B', fontSize: 10.5 },
  msg: { color: '#142544', fontSize: 13, lineHeight: 19, marginTop: 4 },
  mut: { color: '#64748B', fontSize: 12 },
  input: { flex: 1, backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 9, paddingHorizontal: 12, height: 42, color: '#142544', fontSize: 13 },
  clearBtn: { backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 9 },
  clearTxt: { color: '#64748B', fontWeight: '800', fontSize: 12.5 },
  sendBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#1765F5', paddingVertical: 10, borderRadius: 9, shadowColor: '#1765F5', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 3 },
  sendTxt: { color: '#FFFFFF', fontWeight: '900', fontSize: 12.5 },
  prompt: { backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', borderRadius: 9, paddingVertical: 11, paddingHorizontal: 12 },
  promptTxt: { color: '#142544', fontSize: 12.5, fontWeight: '700' },
  lbl: { color: '#64748B', fontSize: 9.5, fontWeight: '800', letterSpacing: 0.5 },
  chip: { backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#DCE6F5', paddingHorizontal: 13, paddingVertical: 7, borderRadius: 9 },
  chipOn: { backgroundColor: '#1765F5', borderColor: '#1765F5' },
  chipTxt: { color: '#64748B', fontSize: 12, fontWeight: '700' },
});
