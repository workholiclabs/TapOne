import { useQuery } from '@tanstack/react-query';
import {
  getAnalyticsSummary,
  getChartData,
  getTopCards,
  getViewerDemographics,
} from '../../services/analyticsService';
import { AnalyticsSummary, ChartDataPoint, TopCard, ViewerDemographic } from '../../types/analytics';

const ANALYTICS_QUERY_KEY = 'analytics';

export function useAnalyticsSummary(userId: string | undefined, period: '7d' | '30d' | '90d' | '1y') {
  return useQuery({
    queryKey: [ANALYTICS_QUERY_KEY, 'summary', userId, period],
    queryFn: async (): Promise<AnalyticsSummary> => {
      if (!userId) {
        return {
          totalViews: 0,
          totalSaves: 0,
          totalShares: 0,
          totalScans: 0,
          viewsTrend: 0,
          savesTrend: 0,
          sharesTrend: 0,
          scansTrend: 0,
        };
      }
      return getAnalyticsSummary(userId, period);
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useChartData(userId: string | undefined, period: '7d' | '30d' | '90d' | '1y') {
  return useQuery({
    queryKey: [ANALYTICS_QUERY_KEY, 'chart', userId, period],
    queryFn: async (): Promise<ChartDataPoint[]> => {
      if (!userId) return [];
      return getChartData(userId, period);
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useTopCards(userId: string | undefined) {
  return useQuery({
    queryKey: [ANALYTICS_QUERY_KEY, 'topCards', userId],
    queryFn: async (): Promise<TopCard[]> => {
      if (!userId) return [];
      return getTopCards(userId);
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useViewerDemographics(userId: string | undefined) {
  return useQuery({
    queryKey: [ANALYTICS_QUERY_KEY, 'demographics', userId],
    queryFn: async (): Promise<ViewerDemographic[]> => {
      if (!userId) return [];
      return getViewerDemographics(userId);
    },
    enabled: !!userId,
    staleTime: 10 * 60 * 1000,
  });
}
