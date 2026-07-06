import { create } from 'zustand';
import { AnalyticsSummary, ChartDataPoint } from '../types/analytics';

interface AnalyticsState {
  summary: AnalyticsSummary | null;
  chartData: ChartDataPoint[];
  selectedPeriod: '7d' | '30d' | '90d' | '1y';
  isLoading: boolean;
  setSummary: (summary: AnalyticsSummary) => void;
  setChartData: (data: ChartDataPoint[]) => void;
  setSelectedPeriod: (period: '7d' | '30d' | '90d' | '1y') => void;
  setLoading: (isLoading: boolean) => void;
}

export const useAnalyticsStore = create<AnalyticsState>((set) => ({
  summary: null,
  chartData: [],
  selectedPeriod: '30d',
  isLoading: false,
  setSummary: (summary) => set({ summary }),
  setChartData: (chartData) => set({ chartData }),
  setSelectedPeriod: (selectedPeriod) => set({ selectedPeriod }),
  setLoading: (isLoading) => set({ isLoading }),
}));
