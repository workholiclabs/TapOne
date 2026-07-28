import { useQuery } from '@tanstack/react-query';
import { getDashboardData, DashboardData } from '../../services/dashboardService';

const DASHBOARD_QUERY_KEY = 'dashboard';

export function useDashboard(userId: string | undefined) {
  return useQuery({
    queryKey: [DASHBOARD_QUERY_KEY, userId],
    queryFn: async (): Promise<DashboardData> => {
      if (!userId) {
        return {
          totalCards: 0,
          activeCards: 0,
          archivedCards: 0,
          totalViews: 0,
          totalShares: 0,
          totalLeads: 0,
          recentActivity: [],
        };
      }
      return getDashboardData(userId);
    },
    enabled: !!userId,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}
