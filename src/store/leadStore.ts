import { create } from 'zustand';
import { LeadStatus } from '../types/leads';

interface LeadState {
  selectedLeadId: string | null;
  activeFilter: LeadStatus | 'all';
  searchQuery: string;
  expandedLeadId: string | null;
  setSelectedLeadId: (id: string | null) => void;
  setActiveFilter: (filter: LeadStatus | 'all') => void;
  setSearchQuery: (query: string) => void;
  setExpandedLeadId: (id: string | null) => void;
  toggleExpandedLead: (id: string) => void;
}

export const useLeadStore = create<LeadState>((set) => ({
  selectedLeadId: null,
  activeFilter: 'all',
  searchQuery: '',
  expandedLeadId: null,
  setSelectedLeadId: (selectedLeadId) => set({ selectedLeadId }),
  setActiveFilter: (activeFilter) => set({ activeFilter }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setExpandedLeadId: (expandedLeadId) => set({ expandedLeadId }),
  toggleExpandedLead: (id) =>
    set((state) => ({
      expandedLeadId: state.expandedLeadId === id ? null : id,
    })),
}));
