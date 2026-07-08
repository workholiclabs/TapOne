import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../../theme/colors';
import { Lead, LeadStatus, LEAD_STATUS_CONFIG } from '../../../types/leads';

interface LeadsScreenProps {
  navigation: any;
}

const MOCK_LEADS: Lead[] = [
  {
    id: '1',
    cardId: 'card-1',
    userId: 'user-1',
    name: 'Sarah Kim',
    email: 'sarah@techcorp.com',
    phone: '+1 555-0123',
    company: 'TechCorp',
    jobTitle: 'CTO',
    status: 'interested',
    notes: 'Met at the AI conference. Very interested in our enterprise plan.',
    tags: ['enterprise', 'ai'],
    source: 'qr',
    timeline: [
      { id: 't1', type: 'note', content: 'Initial contact via QR scan', createdAt: '2026-07-06T10:00:00Z' },
      { id: 't2', type: 'status_change', content: 'Status changed to Interested', createdAt: '2026-07-07T14:30:00Z' },
    ],
    createdAt: '2026-07-06T10:00:00Z',
    updatedAt: '2026-07-07T14:30:00Z',
  },
  {
    id: '2',
    cardId: 'card-1',
    userId: 'user-1',
    name: 'Mike Rodriguez',
    email: 'mike@startupxyz.io',
    phone: '+1 555-0456',
    company: 'StartupXYZ',
    jobTitle: 'Founder',
    status: 'new',
    notes: '',
    tags: ['startup'],
    source: 'nfc',
    timeline: [
      { id: 't3', type: 'contact', content: 'NFC card tap', createdAt: '2026-07-08T09:15:00Z' },
    ],
    createdAt: '2026-07-08T09:15:00Z',
    updatedAt: '2026-07-08T09:15:00Z',
  },
  {
    id: '3',
    cardId: 'card-1',
    userId: 'user-1',
    name: 'Lisa Chen',
    email: 'lisa@designlab.co',
    company: 'DesignLab',
    jobTitle: 'Lead Designer',
    status: 'negotiation',
    notes: 'Discussed pricing. Follow up on Monday.',
    tags: ['design', 'agency'],
    source: 'link',
    timeline: [
      { id: 't4', type: 'note', content: 'Sent pricing details', createdAt: '2026-07-05T11:00:00Z' },
      { id: 't5', type: 'follow_up', content: 'Scheduled follow-up for Monday', createdAt: '2026-07-07T16:00:00Z' },
    ],
    createdAt: '2026-07-05T11:00:00Z',
    updatedAt: '2026-07-07T16:00:00Z',
  },
  {
    id: '4',
    cardId: 'card-1',
    userId: 'user-1',
    name: 'James Brown',
    email: 'james@bigcorp.com',
    company: 'BigCorp',
    jobTitle: 'VP Sales',
    status: 'converted',
    notes: 'Signed up for Pro plan.',
    tags: ['enterprise', 'pro'],
    source: 'manual',
    timeline: [
      { id: 't6', type: 'status_change', content: 'Status changed to Converted', createdAt: '2026-07-03T09:00:00Z' },
    ],
    createdAt: '2026-07-01T10:00:00Z',
    updatedAt: '2026-07-03T09:00:00Z',
  },
  {
    id: '5',
    cardId: 'card-1',
    userId: 'user-1',
    name: 'Anna Wright',
    email: 'anna@oldco.com',
    company: 'OldCo',
    jobTitle: 'Director',
    status: 'lost',
    notes: 'Went with competitor.',
    tags: [],
    source: 'other',
    timeline: [
      { id: 't7', type: 'status_change', content: 'Status changed to Lost', createdAt: '2026-06-28T15:00:00Z' },
    ],
    createdAt: '2026-06-25T10:00:00Z',
    updatedAt: '2026-06-28T15:00:00Z',
  },
];

const FILTER_OPTIONS: { key: string; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New' },
  { key: 'interested', label: 'Interested' },
  { key: 'negotiation', label: 'Negotiation' },
  { key: 'converted', label: 'Converted' },
  { key: 'lost', label: 'Lost' },
];

const SOURCE_OPTIONS = [
  { key: 'qr', label: 'QR Code' },
  { key: 'nfc', label: 'NFC Tap' },
  { key: 'link', label: 'Link Share' },
  { key: 'manual', label: 'Manual Entry' },
  { key: 'other', label: 'Other' },
];

const getStatusColor = (status: LeadStatus): string => {
  return LEAD_STATUS_CONFIG[status].color;
};

const getStatusLabel = (status: LeadStatus): string => {
  return LEAD_STATUS_CONFIG[status].label;
};

const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const formatTimeAgo = (dateString: string): string => {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
};

export const LeadsScreen: React.FC<LeadsScreenProps> = ({ navigation }) => {
  const [leads, setLeads] = useState<Lead[]>(MOCK_LEADS);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadEmail, setNewLeadEmail] = useState('');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadCompany, setNewLeadCompany] = useState('');
  const [newLeadNotes, setNewLeadNotes] = useState('');
  const [newLeadSource, setNewLeadSource] = useState('manual');

  const filteredLeads = leads.filter((lead) => {
    const matchesFilter = activeFilter === 'all' || lead.status === activeFilter;
    const matchesSearch =
      searchQuery === '' ||
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: leads.length,
    new: leads.filter((l) => l.status === 'new').length,
    converted: leads.filter((l) => l.status === 'converted').length,
    lost: leads.filter((l) => l.status === 'lost').length,
  };

  const toggleExpand = useCallback((id: string) => {
    setExpandedLeadId((prev) => (prev === id ? null : id));
  }, []);

  const handleAddLead = () => {
    if (!newLeadName.trim()) return;
    const lead: Lead = {
      id: Date.now().toString(),
      cardId: 'card-1',
      userId: 'user-1',
      name: newLeadName.trim(),
      email: newLeadEmail.trim(),
      phone: newLeadPhone.trim() || undefined,
      company: newLeadCompany.trim() || undefined,
      status: 'new',
      notes: newLeadNotes.trim(),
      tags: [],
      source: newLeadSource as Lead['source'],
      timeline: [
        {
          id: `t${Date.now()}`,
          type: 'note',
          content: 'Lead created manually',
          createdAt: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setLeads((prev) => [lead, ...prev]);
    setShowAddModal(false);
    setNewLeadName('');
    setNewLeadEmail('');
    setNewLeadPhone('');
    setNewLeadCompany('');
    setNewLeadNotes('');
    setNewLeadSource('manual');
  };

  const renderStatCard = (label: string, value: number, color: string, icon: string) => (
    <View style={styles.miniStatCard}>
      <View style={[styles.miniStatIcon, { backgroundColor: `${color}18` }]}>
        <Ionicons name={icon as any} size={16} color={color} />
      </View>
      <Text style={styles.miniStatValue}>{value}</Text>
      <Text style={styles.miniStatLabel}>{label}</Text>
    </View>
  );

  const renderLeadCard = ({ item }: { item: Lead }) => {
    const isExpanded = expandedLeadId === item.id;
    const statusColor = getStatusColor(item.status);

    return (
      <TouchableOpacity
        style={styles.leadCard}
        onPress={() => toggleExpand(item.id)}
        activeOpacity={0.7}
      >
        <View style={styles.leadRow}>
          <View style={[styles.leadAvatar, { backgroundColor: `${statusColor}18` }]}>
            <Text style={[styles.leadAvatarText, { color: statusColor }]}>
              {getInitials(item.name)}
            </Text>
          </View>
          <View style={styles.leadInfo}>
            <Text style={styles.leadName}>{item.name}</Text>
            <Text style={styles.leadCompany}>
              {item.jobTitle && item.company
                ? `${item.jobTitle} at ${item.company}`
                : item.company || item.email}
            </Text>
          </View>
          <View style={styles.leadRight}>
            <View style={[styles.statusBadge, { backgroundColor: `${statusColor}18` }]}>
              <Text style={[styles.statusText, { color: statusColor }]}>
                {getStatusLabel(item.status)}
              </Text>
            </View>
            <Text style={styles.leadTime}>{formatTimeAgo(item.updatedAt)}</Text>
          </View>
        </View>

        {isExpanded && (
          <View style={styles.expandedContent}>
            <View style={styles.expandedDivider} />

            {item.phone && (
              <View style={styles.contactRow}>
                <Ionicons name="call-outline" size={14} color={colors.textMuted} />
                <Text style={styles.contactText}>{item.phone}</Text>
              </View>
            )}
            <View style={styles.contactRow}>
              <Ionicons name="mail-outline" size={14} color={colors.textMuted} />
              <Text style={styles.contactText}>{item.email}</Text>
            </View>

            {item.notes ? (
              <View style={styles.notesContainer}>
                <Text style={styles.notesLabel}>Notes</Text>
                <Text style={styles.notesText}>{item.notes}</Text>
              </View>
            ) : null}

            {item.timeline.length > 0 && (
              <View style={styles.timelineSection}>
                <Text style={styles.timelineLabel}>Activity</Text>
                {item.timeline.slice(0, 3).map((entry) => (
                  <View key={entry.id} style={styles.timelineItem}>
                    <View
                      style={[
                        styles.timelineDot,
                        { backgroundColor: getStatusColor(item.status) },
                      ]}
                    />
                    <View style={styles.timelineContent}>
                      <Text style={styles.timelineText}>{entry.content}</Text>
                      <Text style={styles.timelineTime}>
                        {formatTimeAgo(entry.createdAt)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Leads</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconButton} activeOpacity={0.6}>
            <Ionicons name="filter-outline" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="add" size={22} color={colors.white} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.statsRow}>
        {renderStatCard('Total', stats.total, colors.primary, 'people-outline')}
        {renderStatCard('New', stats.new, '#3B82F6', 'person-add-outline')}
        {renderStatCard('Converted', stats.converted, colors.success, 'checkmark-circle-outline')}
        {renderStatCard('Lost', stats.lost, colors.error, 'close-circle-outline')}
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search leads..."
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillsContainer}
      >
        {FILTER_OPTIONS.map((filter) => (
          <TouchableOpacity
            key={filter.key}
            style={[styles.pill, activeFilter === filter.key && styles.pillActive]}
            onPress={() => setActiveFilter(filter.key)}
            activeOpacity={0.7}
          >
            <Text
              style={[styles.pillText, activeFilter === filter.key && styles.pillTextActive]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filteredLeads.length > 0 ? (
        <FlatList
          data={filteredLeads}
          renderItem={renderLeadCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="people-outline" size={48} color={colors.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>No Leads Yet</Text>
          <Text style={styles.emptySubtitle}>
            Leads from card scans will appear here
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => setShowAddModal(true)}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={['#632CCE', '#7B42F6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.emptyButtonGradient}
            >
              <Ionicons name="add-circle-outline" size={18} color={colors.white} />
              <Text style={styles.emptyButtonText}>Add Lead</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}

      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Lead</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)} activeOpacity={0.6}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="Full name"
                placeholderTextColor={colors.textMuted}
                value={newLeadName}
                onChangeText={setNewLeadName}
              />

              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="email@example.com"
                placeholderTextColor={colors.textMuted}
                value={newLeadEmail}
                onChangeText={setNewLeadEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>Phone</Text>
              <TextInput
                style={styles.input}
                placeholder="+1 555-0000"
                placeholderTextColor={colors.textMuted}
                value={newLeadPhone}
                onChangeText={setNewLeadPhone}
                keyboardType="phone-pad"
              />

              <Text style={styles.inputLabel}>Company</Text>
              <TextInput
                style={styles.input}
                placeholder="Company name"
                placeholderTextColor={colors.textMuted}
                value={newLeadCompany}
                onChangeText={setNewLeadCompany}
              />

              <Text style={styles.inputLabel}>Notes</Text>
              <TextInput
                style={[styles.input, styles.notesInput]}
                placeholder="Add notes..."
                placeholderTextColor={colors.textMuted}
                value={newLeadNotes}
                onChangeText={setNewLeadNotes}
                multiline
                numberOfLines={3}
              />

              <Text style={styles.inputLabel}>Source</Text>
              <View style={styles.sourceOptions}>
                {SOURCE_OPTIONS.map((source) => (
                  <TouchableOpacity
                    key={source.key}
                    style={[
                      styles.sourcePill,
                      newLeadSource === source.key && styles.sourcePillActive,
                    ]}
                    onPress={() => setNewLeadSource(source.key)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.sourcePillText,
                        newLeadSource === source.key && styles.sourcePillTextActive,
                      ]}
                    >
                      {source.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <TouchableOpacity
              style={[styles.modalButton, !newLeadName.trim() && styles.modalButtonDisabled]}
              onPress={handleAddLead}
              disabled={!newLeadName.trim()}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={newLeadName.trim() ? ['#632CCE', '#7B42F6'] : [colors.border, colors.border]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.modalButtonGradient}
              >
                <Text style={styles.modalButtonText}>Add Lead</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    marginBottom: 16,
  },
  headerTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 28,
    color: colors.textPrimary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  addButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 12,
    gap: 8,
  },
  miniStatCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  miniStatIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  miniStatValue: {
    fontFamily: 'Poppins-Bold',
    fontSize: 18,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  miniStatLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 10,
    color: colors.textMuted,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 14,
    marginHorizontal: 20,
    marginBottom: 12,
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textPrimary,
  },
  pillsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pillText: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.textSecondary,
  },
  pillTextActive: {
    color: colors.white,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 100,
  },
  leadCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  leadRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leadAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  leadAvatarText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 16,
  },
  leadInfo: {
    flex: 1,
  },
  leadName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  leadCompany: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.textSecondary,
  },
  leadRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
  },
  leadTime: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: colors.textMuted,
  },
  expandedContent: {
    marginTop: 12,
  },
  expandedDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 12,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  contactText: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: colors.textSecondary,
  },
  notesContainer: {
    backgroundColor: colors.lavender,
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
    marginBottom: 8,
  },
  notesLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: colors.primary,
    marginBottom: 4,
  },
  notesText: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  timelineSection: {
    marginTop: 8,
  },
  timelineLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    color: colors.primary,
    marginBottom: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 5,
    marginRight: 10,
  },
  timelineContent: {
    flex: 1,
  },
  timelineText: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  timelineTime: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
    color: colors.textMuted,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  emptyButton: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  emptyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    gap: 8,
  },
  emptyButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    maxHeight: '85%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
  },
  inputLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: colors.lavender,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textPrimary,
  },
  notesInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  sourceOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sourcePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.lavender,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sourcePillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sourcePillText: {
    fontFamily: 'Inter-Medium',
    fontSize: 12,
    color: colors.textSecondary,
  },
  sourcePillTextActive: {
    color: colors.white,
  },
  modalButton: {
    marginTop: 20,
    borderRadius: 14,
    overflow: 'hidden',
  },
  modalButtonDisabled: {
    opacity: 0.6,
  },
  modalButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 14,
  },
  modalButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    color: colors.white,
  },
});
