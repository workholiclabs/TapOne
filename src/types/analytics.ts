export interface AnalyticsSummary {
  totalViews: number;
  totalSaves: number;
  totalShares: number;
  totalScans: number;
  viewsTrend: number;
  savesTrend: number;
  sharesTrend: number;
  scansTrend: number;
}

export interface ChartDataPoint {
  date: string;
  views: number;
  saves: number;
  shares: number;
  scans: number;
}

export interface TopCard {
  cardId: string;
  cardTitle: string;
  views: number;
  saves: number;
  shares: number;
  conversionRate: number;
}

export interface ViewerDemographic {
  location: string;
  count: number;
  percentage: number;
}

export interface DeviceBreakdown {
  device: string;
  count: number;
  percentage: number;
}

export interface ReferrerSource {
  source: string;
  count: number;
  percentage: number;
}

export interface AnalyticsPeriod {
  label: string;
  startDate: string;
  endDate: string;
  data: ChartDataPoint[];
  summary: AnalyticsSummary;
}
