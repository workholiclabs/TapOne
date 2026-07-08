export interface Lead {
  id: string;
  cardId: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  jobTitle?: string;
  status: LeadStatus;
  notes: string;
  tags: string[];
  source: 'qr' | 'nfc' | 'link' | 'manual' | 'other';
  nextFollowUp?: string;
  timeline: LeadTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export type LeadStatus = 'new' | 'interested' | 'negotiation' | 'converted' | 'lost';

export interface LeadTimelineEntry {
  id: string;
  type: 'note' | 'status_change' | 'follow_up' | 'contact';
  content: string;
  createdAt: string;
}

export const LEAD_STATUS_CONFIG: Record<LeadStatus, { label: string; color: string; icon: string }> = {
  new: { label: 'New', color: '#3B82F6', icon: 'person-add-outline' },
  interested: { label: 'Interested', color: '#84CC16', icon: 'heart-outline' },
  negotiation: { label: 'Negotiation', color: '#F59E0B', icon: 'chatbubble-outline' },
  converted: { label: 'Converted', color: '#22C55E', icon: 'checkmark-circle-outline' },
  lost: { label: 'Lost', color: '#EF4444', icon: 'close-circle-outline' },
};
