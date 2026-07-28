import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { LEAD_STATUS_CONFIG, LeadStatus } from '../../../types/leads';
import { useLead, useUpdateLeadStatus, useAddLeadNote, useDeleteLead } from '../hooks/useLeads';
import { useAuth } from '../../../core/hooks/useAuth';
import type { RootStackNavProp, RootStackRouteProp } from '../../../core/navigation/types';

interface LeadDetailScreenProps {
  navigation: RootStackNavProp<'LeadDetail'>;
  route: RootStackRouteProp<'LeadDetail'>;
}

export const LeadDetailScreen: React.FC<LeadDetailScreenProps> = ({ navigation, route }) => {
  const { leadId } = route.params;
  const { user } = useAuth();
  const { data: lead, isLoading } = useLead(leadId);
  const updateStatus = useUpdateLeadStatus(user?.uid);
  const addNote = useAddLeadNote(user?.uid);
  const deleteLeadMutation = useDeleteLead(user?.uid);

  const [noteText, setNoteText] = useState('');
  const [showStatusPicker, setShowStatusPicker] = useState(false);

  const handleStatusChange = useCallback(
    async (status: LeadStatus) => {
      if (!lead) return;
      try {
        await updateStatus.mutateAsync({ leadId: lead.id, status });
        setShowStatusPicker(false);
      } catch {
        Alert.alert('Error', 'Failed to update status');
      }
    },
    [lead, updateStatus]
  );

  const handleAddNote = useCallback(async () => {
    if (!lead || !noteText.trim()) return;
    try {
      await addNote.mutateAsync({ leadId: lead.id, content: noteText.trim() });
      setNoteText('');
    } catch {
      Alert.alert('Error', 'Failed to add note');
    }
  }, [lead, noteText, addNote]);

  const handleDelete = useCallback(() => {
    Alert.alert('Delete Lead', 'Are you sure you want to delete this lead?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteLeadMutation.mutateAsync(leadId);
            navigation.goBack();
          } catch {
            Alert.alert('Error', 'Failed to delete lead');
          }
        },
      },
    ]);
  }, [leadId, deleteLeadMutation, navigation]);

  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!lead) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>Lead not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const statusColor = LEAD_STATUS_CONFIG[lead.status].color;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.6}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lead Details</Text>
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete} activeOpacity={0.6}>
          <Ionicons name="trash-outline" size={20} color={colors.error} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.leadCard}>
          <View style={[styles.avatar, { backgroundColor: `${statusColor}18` }]}>
            <Text style={[styles.avatarText, { color: statusColor }]}>{getInitials(lead.name)}</Text>
          </View>
          <Text style={styles.leadName}>{lead.name}</Text>
          {lead.jobTitle && lead.company && (
            <Text style={styles.leadRole}>
              {lead.jobTitle} at {lead.company}
            </Text>
          )}
          {lead.company && !lead.jobTitle && (
            <Text style={styles.leadRole}>{lead.company}</Text>
          )}

          <TouchableOpacity
            style={[styles.statusButton, { backgroundColor: `${statusColor}18` }]}
            onPress={() => setShowStatusPicker(!showStatusPicker)}
            activeOpacity={0.7}
          >
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusText, { color: statusColor }]}>
              {LEAD_STATUS_CONFIG[lead.status].label}
            </Text>
            <Ionicons name="chevron-down" size={14} color={statusColor} />
          </TouchableOpacity>

          {showStatusPicker && (
            <View style={styles.statusPicker}>
              {(Object.keys(LEAD_STATUS_CONFIG) as LeadStatus[]).map((status) => {
                const config = LEAD_STATUS_CONFIG[status];
                return (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.statusOption,
                      lead.status === status && { backgroundColor: `${config.color}18` },
                    ]}
                    onPress={() => handleStatusChange(status)}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[styles.statusOptionDot, { backgroundColor: config.color }]}
                    />
                    <Text
                      style={[
                        styles.statusOptionText,
                        { color: config.color },
                      ]}
                    >
                      {config.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={18} color={colors.textMuted} />
            <Text style={styles.infoText}>{lead.email}</Text>
          </View>
          {lead.phone && (
            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={18} color={colors.textMuted} />
              <Text style={styles.infoText}>{lead.phone}</Text>
            </View>
          )}
          {lead.company && (
            <View style={styles.infoRow}>
              <Ionicons name="business-outline" size={18} color={colors.textMuted} />
              <Text style={styles.infoText}>{lead.company}</Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Ionicons name="swap-horizontal-outline" size={18} color={colors.textMuted} />
            <Text style={styles.infoText}>Source: {lead.source.toUpperCase()}</Text>
          </View>
        </View>

        {lead.notes && (
          <View style={styles.notesCard}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.notesText}>{lead.notes}</Text>
          </View>
        )}

        <View style={styles.timelineCard}>
          <Text style={styles.sectionTitle}>Activity Timeline</Text>
          {lead.timeline.length === 0 ? (
            <Text style={styles.emptyTimeline}>No activity yet</Text>
          ) : (
            lead.timeline.slice().reverse().map((entry: { id: string; type: string; content: string; createdAt: string }) => (
              <View key={entry.id} style={styles.timelineItem}>
                <View style={[styles.timelineDot, { backgroundColor: statusColor }]} />
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineText}>{entry.content}</Text>
                  <Text style={styles.timelineTime}>{formatTime(entry.createdAt)}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.noteInputCard}>
          <Text style={styles.sectionTitle}>Add Note</Text>
          <TextInput
            style={styles.noteInput}
            placeholder="Write a note..."
            placeholderTextColor={colors.textMuted}
            value={noteText}
            onChangeText={setNoteText}
            multiline
            numberOfLines={3}
          />
          <TouchableOpacity
            style={[styles.addNoteButton, !noteText.trim() && styles.addNoteButtonDisabled]}
            onPress={handleAddNote}
            disabled={!noteText.trim() || addNote.isPending}
            activeOpacity={0.7}
          >
            {addNote.isPending ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Text style={styles.addNoteButtonText}>Add Note</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontFamily: 'Inter-Medium',
    fontSize: 16,
    color: colors.textMuted,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 18,
    color: colors.textPrimary,
  },
  deleteButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  leadCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 22,
  },
  leadName: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 20,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  leadRole: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
  },
  statusPicker: {
    width: '100%',
    marginTop: 12,
    gap: 8,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 10,
  },
  statusOptionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusOptionText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
  },
  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 16,
  },
  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 15,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  infoText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    flex: 1,
  },
  notesCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 16,
  },
  notesText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  timelineCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 16,
  },
  emptyTimeline: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: 12,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 5,
    marginRight: 12,
  },
  timelineContent: {
    flex: 1,
  },
  timelineText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  timelineTime: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: colors.textMuted,
  },
  noteInputCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 16,
  },
  noteInput: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.lavender,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  addNoteButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addNoteButtonDisabled: {
    backgroundColor: colors.border,
  },
  addNoteButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
    color: colors.white,
  },
});
