import { AnalyticsSummary, ChartDataPoint, TopCard, ViewerDemographic, DeviceBreakdown, ReferrerSource } from '../types/analytics';

export const dummyAnalyticsSummary: AnalyticsSummary = {
  totalViews: 12847,
  totalSaves: 3241,
  totalShares: 1856,
  totalScans: 2340,
  viewsTrend: 12.5,
  savesTrend: 8.3,
  sharesTrend: -2.1,
  scansTrend: 15.7,
};

export const dummyChartData: ChartDataPoint[] = [
  { date: '2026-06-01', views: 320, saves: 85, shares: 42, scans: 55 },
  { date: '2026-06-02', views: 450, saves: 120, shares: 65, scans: 80 },
  { date: '2026-06-03', views: 380, saves: 95, shares: 48, scans: 62 },
  { date: '2026-06-04', views: 520, saves: 145, shares: 78, scans: 95 },
  { date: '2026-06-05', views: 610, saves: 165, shares: 88, scans: 110 },
  { date: '2026-06-06', views: 480, saves: 130, shares: 70, scans: 85 },
  { date: '2026-06-07', views: 550, saves: 155, shares: 82, scans: 100 },
  { date: '2026-06-08', views: 680, saves: 185, shares: 98, scans: 125 },
  { date: '2026-06-09', views: 720, saves: 200, shares: 105, scans: 135 },
  { date: '2026-06-10', views: 590, saves: 160, shares: 85, scans: 105 },
  { date: '2026-06-11', views: 650, saves: 175, shares: 92, scans: 115 },
  { date: '2026-06-12', views: 780, saves: 215, shares: 115, scans: 145 },
  { date: '2026-06-13', views: 820, saves: 230, shares: 125, scans: 155 },
  { date: '2026-06-14', views: 710, saves: 195, shares: 102, scans: 128 },
  { date: '2026-06-15', views: 850, saves: 240, shares: 130, scans: 160 },
  { date: '2026-06-16', views: 920, saves: 260, shares: 140, scans: 175 },
  { date: '2026-06-17', views: 780, saves: 215, shares: 115, scans: 145 },
  { date: '2026-06-18', views: 890, saves: 250, shares: 135, scans: 168 },
  { date: '2026-06-19', views: 950, saves: 270, shares: 145, scans: 180 },
  { date: '2026-06-20', views: 1020, saves: 290, shares: 155, scans: 195 },
  { date: '2026-06-21', views: 880, saves: 245, shares: 132, scans: 165 },
  { date: '2026-06-22', views: 960, saves: 268, shares: 142, scans: 178 },
  { date: '2026-06-23', views: 1050, saves: 295, shares: 158, scans: 200 },
  { date: '2026-06-24', views: 1100, saves: 310, shares: 165, scans: 210 },
  { date: '2026-06-25', views: 980, saves: 275, shares: 148, scans: 185 },
  { date: '2026-06-26', views: 1080, saves: 305, shares: 162, scans: 205 },
  { date: '2026-06-27', views: 1150, saves: 325, shares: 175, scans: 218 },
  { date: '2026-06-28', views: 1200, saves: 340, shares: 182, scans: 228 },
  { date: '2026-06-29', views: 1050, saves: 295, shares: 158, scans: 200 },
  { date: '2026-06-30', views: 1250, saves: 355, shares: 190, scans: 235 },
];

export const dummyTopCards: TopCard[] = [
  { cardId: 'card-1', cardTitle: 'My Business Card', views: 8547, saves: 2150, shares: 1200, conversionRate: 25.2 },
  { cardId: 'card-2', cardTitle: 'Design Portfolio', views: 4300, saves: 1091, shares: 656, conversionRate: 25.4 },
];

export const dummyViewerDemographics: ViewerDemographic[] = [
  { location: 'United States', count: 4520, percentage: 35.2 },
  { location: 'United Kingdom', count: 2140, percentage: 16.7 },
  { location: 'Germany', count: 1560, percentage: 12.1 },
  { location: 'India', count: 1280, percentage: 10.0 },
  { location: 'Canada', count: 980, percentage: 7.6 },
  { location: 'Australia', count: 720, percentage: 5.6 },
  { location: 'Other', count: 1647, percentage: 12.8 },
];

export const dummyDeviceBreakdown: DeviceBreakdown[] = [
  { device: 'Mobile', count: 8960, percentage: 69.8 },
  { device: 'Desktop', count: 3120, percentage: 24.3 },
  { device: 'Tablet', count: 767, percentage: 5.9 },
];

export const dummyReferrerSources: ReferrerSource[] = [
  { source: 'Direct Link', count: 5200, percentage: 40.5 },
  { source: 'QR Code', count: 3400, percentage: 26.5 },
  { source: 'LinkedIn', count: 2100, percentage: 16.3 },
  { source: 'Twitter', count: 1200, percentage: 9.3 },
  { source: 'Other', count: 947, percentage: 7.4 },
];
