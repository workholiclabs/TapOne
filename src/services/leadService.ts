import { v4 as uuidv4 } from 'uuid';
import { firebaseFirestore } from './firebase/firestore';
import { FIRESTORE_COLLECTIONS, PAGE_SIZE } from '../core/constants';
import { Lead, LeadStatus, LeadTimelineEntry } from '../types/leads';
import type { QueryConstraint } from 'firebase/firestore';

export interface CreateLeadData {
  cardId: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  jobTitle?: string;
  notes?: string;
  source: Lead['source'];
  tags?: string[];
}

export interface LeadsResponse {
  leads: Lead[];
  lastDocId: string | null;
  hasMore: boolean;
}

export async function createLead(userId: string, data: CreateLeadData): Promise<Lead> {
  const now = new Date().toISOString();
  const timelineEntry: LeadTimelineEntry = {
    id: uuidv4(),
    type: 'note',
    content: 'Lead created',
    createdAt: now,
  };

  const lead: Lead = {
    id: uuidv4(),
    cardId: data.cardId,
    userId,
    name: data.name,
    email: data.email,
    phone: data.phone,
    company: data.company,
    jobTitle: data.jobTitle,
    status: 'new',
    notes: data.notes ?? '',
    tags: data.tags ?? [],
    source: data.source,
    timeline: [timelineEntry],
    createdAt: now,
    updatedAt: now,
  };

  await firebaseFirestore.setDocument(FIRESTORE_COLLECTIONS.LEADS, lead.id, lead as unknown as Record<string, unknown>);
  return lead;
}

export async function getLeadById(leadId: string): Promise<Lead | null> {
  return firebaseFirestore.getDocument<Lead>(FIRESTORE_COLLECTIONS.LEADS, leadId);
}

export async function getUserLeads(
  userId: string,
  options?: {
    status?: LeadStatus | 'all';
    limit?: number;
    lastDocId?: string;
  }
): Promise<LeadsResponse> {
  const { where, orderBy, limit: fbLimit, startAfter, getDocs, collection, query, doc, getDoc } = await import('firebase/firestore');
  const config = await import('./firebase/config');

  const coll = collection(config.getFirestoreInstance(), FIRESTORE_COLLECTIONS.LEADS);

  const constraints: QueryConstraint[] = [];
  constraints.push(where('userId', '==', userId));

  if (options?.status && options.status !== 'all') {
    constraints.push(where('status', '==', options.status));
  }

  constraints.push(orderBy('createdAt', 'desc'));

  const pageSize = options?.limit ?? PAGE_SIZE;

  if (options?.lastDocId) {
    const lastDocSnap = await getDoc(doc(coll, options.lastDocId));
    if (lastDocSnap.exists()) {
      constraints.push(startAfter(lastDocSnap));
    }
  }

  constraints.push(fbLimit(pageSize + 1));

  const q = query(coll, ...constraints);
  const snapshot = await getDocs(q);
  const docs = snapshot.docs;
  const hasMore = docs.length > pageSize;
  const leads = docs.slice(0, pageSize).map((d) => ({ id: d.id, ...d.data() }) as Lead);
  const lastDocId = hasMore ? docs[pageSize - 1].id : null;

  return { leads, lastDocId, hasMore };
}

export async function updateLead(leadId: string, data: Partial<Lead>): Promise<void> {
  const { id: _id, userId: _userId, createdAt: _createdAt, ...updateData } = data;
  await firebaseFirestore.updateDocument(FIRESTORE_COLLECTIONS.LEADS, leadId, updateData as Record<string, unknown>);
}

export async function updateLeadStatus(
  leadId: string,
  newStatus: LeadStatus,
  note?: string
): Promise<void> {
  const existing = await getLeadById(leadId);
  if (!existing) throw new Error('Lead not found');

  const now = new Date().toISOString();
  const timelineEntry: LeadTimelineEntry = {
    id: uuidv4(),
    type: 'status_change',
    content: note ?? `Status changed to ${newStatus}`,
    createdAt: now,
  };

  await firebaseFirestore.updateDocument(FIRESTORE_COLLECTIONS.LEADS, leadId, {
    status: newStatus,
    timeline: [...existing.timeline, timelineEntry],
    updatedAt: now,
  } as Record<string, unknown>);
}

export async function addLeadNote(leadId: string, content: string): Promise<void> {
  const existing = await getLeadById(leadId);
  if (!existing) throw new Error('Lead not found');

  const now = new Date().toISOString();
  const timelineEntry: LeadTimelineEntry = {
    id: uuidv4(),
    type: 'note',
    content,
    createdAt: now,
  };

  await firebaseFirestore.updateDocument(FIRESTORE_COLLECTIONS.LEADS, leadId, {
    timeline: [...existing.timeline, timelineEntry],
    updatedAt: now,
  } as Record<string, unknown>);
}

export async function deleteLead(leadId: string): Promise<void> {
  await firebaseFirestore.deleteDocument(FIRESTORE_COLLECTIONS.LEADS, leadId);
}

export async function searchLeads(
  userId: string,
  searchQuery: string,
  options?: { status?: LeadStatus | 'all'; limit?: number }
): Promise<Lead[]> {
  const allLeads = await getUserLeads(userId, { status: options?.status, limit: 100 });
  const query = searchQuery.toLowerCase();

  return allLeads.leads.filter(
    (lead) =>
      lead.name.toLowerCase().includes(query) ||
      lead.email.toLowerCase().includes(query) ||
      lead.company?.toLowerCase().includes(query) ||
      lead.notes.toLowerCase().includes(query)
  );
}
