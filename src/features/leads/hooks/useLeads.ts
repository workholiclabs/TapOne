import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createLead,
  getLeadById,
  getUserLeads,
  updateLead,
  updateLeadStatus,
  addLeadNote,
  deleteLead,
  searchLeads,
  CreateLeadData,
  LeadsResponse,
} from '../../../services/leadService';
import { Lead, LeadStatus } from '../../../types/leads';

const LEADS_QUERY_KEY = 'leads';

export function useLeads(
  userId: string | undefined,
  options?: { status?: LeadStatus | 'all'; lastDocId?: string }
) {
  return useQuery({
    queryKey: [LEADS_QUERY_KEY, userId, options?.status, options?.lastDocId],
    queryFn: async (): Promise<LeadsResponse> => {
      if (!userId) return { leads: [], lastDocId: null, hasMore: false };
      return getUserLeads(userId, options);
    },
    enabled: !!userId,
    staleTime: 30 * 1000,
  });
}

export function useLead(leadId: string | undefined) {
  return useQuery({
    queryKey: ['lead', leadId],
    queryFn: async (): Promise<Lead | null> => {
      if (!leadId) return null;
      return getLeadById(leadId);
    },
    enabled: !!leadId,
    staleTime: 30 * 1000,
  });
}

export function useSearchLeads(userId: string | undefined, query: string) {
  return useQuery({
    queryKey: ['searchLeads', userId, query],
    queryFn: async (): Promise<Lead[]> => {
      if (!userId || !query) return [];
      return searchLeads(userId, query);
    },
    enabled: !!userId && query.length > 0,
    staleTime: 10 * 1000,
  });
}

export function useCreateLead(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateLeadData): Promise<Lead> => {
      if (!userId) throw new Error('User ID is required');
      return createLead(userId, data);
    },
    onMutate: async (data) => {
      if (!userId) return {};
      await queryClient.cancelQueries({ queryKey: [LEADS_QUERY_KEY, userId] });
      const previous = queryClient.getQueryData<LeadsResponse>([LEADS_QUERY_KEY, userId]);
      const tempLead: Lead = {
        id: `temp-${Date.now()}`,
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
        timeline: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      queryClient.setQueryData<LeadsResponse>([LEADS_QUERY_KEY, userId], (old: LeadsResponse | undefined) => {
        if (!old) return { leads: [tempLead], lastDocId: null, hasMore: false };
        return { ...old, leads: [tempLead, ...old.leads] };
      });

      return { previous };
    },
    onError: (_err, _data, context) => {
      if (context?.previous) {
        queryClient.setQueryData<LeadsResponse>([LEADS_QUERY_KEY, userId!], context.previous);
      }
    },
    onSettled: () => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: [LEADS_QUERY_KEY, userId] });
      }
    },
  });
}

export function useUpdateLead(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ leadId, data }: { leadId: string; data: Partial<Lead> }): Promise<void> => {
      return updateLead(leadId, data);
    },
    onMutate: async ({ leadId, data }) => {
      if (!userId) return {};
      await queryClient.cancelQueries({ queryKey: [LEADS_QUERY_KEY, userId] });
      const previous = queryClient.getQueryData<LeadsResponse>([LEADS_QUERY_KEY, userId]);

      queryClient.setQueryData<LeadsResponse>([LEADS_QUERY_KEY, userId], (old: LeadsResponse | undefined) => {
        if (!old) return old;
        return {
          ...old,
          leads: old.leads.map((lead: Lead) =>
            lead.id === leadId ? { ...lead, ...data, updatedAt: new Date().toISOString() } : lead
          ),
        };
      });

      return { previous };
    },
    onError: (_err, _data, context) => {
      if (context?.previous) {
        queryClient.setQueryData<LeadsResponse>([LEADS_QUERY_KEY, userId!], context.previous);
      }
    },
    onSettled: () => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: [LEADS_QUERY_KEY, userId] });
      }
    },
  });
}

export function useUpdateLeadStatus(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      leadId,
      status,
      note,
    }: {
      leadId: string;
      status: LeadStatus;
      note?: string;
    }): Promise<void> => {
      return updateLeadStatus(leadId, status, note);
    },
    onMutate: async ({ leadId, status }) => {
      if (!userId) return {};
      await queryClient.cancelQueries({ queryKey: [LEADS_QUERY_KEY, userId] });
      const previous = queryClient.getQueryData<LeadsResponse>([LEADS_QUERY_KEY, userId]);

      queryClient.setQueryData<LeadsResponse>([LEADS_QUERY_KEY, userId], (old: LeadsResponse | undefined) => {
        if (!old) return old;
        return {
          ...old,
          leads: old.leads.map((lead: Lead) =>
            lead.id === leadId ? { ...lead, status, updatedAt: new Date().toISOString() } : lead
          ),
        };
      });

      return { previous };
    },
    onError: (_err, _data, context) => {
      if (context?.previous) {
        queryClient.setQueryData<LeadsResponse>([LEADS_QUERY_KEY, userId!], context.previous);
      }
    },
    onSettled: () => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: [LEADS_QUERY_KEY, userId] });
        queryClient.invalidateQueries({ queryKey: ['lead'] });
      }
    },
  });
}

export function useAddLeadNote(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ leadId, content }: { leadId: string; content: string }): Promise<void> => {
      return addLeadNote(leadId, content);
    },
    onSettled: (_data, _error, variables) => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: [LEADS_QUERY_KEY, userId] });
      }
      queryClient.invalidateQueries({ queryKey: ['lead', variables.leadId] });
    },
  });
}

export function useDeleteLead(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (leadId: string): Promise<void> => {
      return deleteLead(leadId);
    },
    onMutate: async (leadId) => {
      if (!userId) return {};
      await queryClient.cancelQueries({ queryKey: [LEADS_QUERY_KEY, userId] });
      const previous = queryClient.getQueryData<LeadsResponse>([LEADS_QUERY_KEY, userId]);

      queryClient.setQueryData<LeadsResponse>([LEADS_QUERY_KEY, userId], (old: LeadsResponse | undefined) => {
        if (!old) return old;
        return { ...old, leads: old.leads.filter((lead: Lead) => lead.id !== leadId) };
      });

      return { previous };
    },
    onError: (_err, _data, context) => {
      if (context?.previous) {
        queryClient.setQueryData<LeadsResponse>([LEADS_QUERY_KEY, userId!], context.previous);
      }
    },
    onSettled: () => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: [LEADS_QUERY_KEY, userId] });
      }
    },
  });
}
