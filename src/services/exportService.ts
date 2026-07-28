import { Lead } from '../types/leads';
import { Card } from '../types/card';
import { Order } from '../types/subscription';

export type ExportFormat = 'csv' | 'pdf' | 'excel';

export type ExportType = 'leads' | 'analytics' | 'cards' | 'reports' | 'billing';

export interface ExportOptions {
  format: ExportType;
  dateRange?: { start: string; end: string };
  includeHeaders?: boolean;
}

export interface ExportResult {
  success: boolean;
  data?: string;
  filename: string;
  mimeType: string;
  error?: string;
}

export function exportLeadsToCSV(leads: Lead[]): ExportResult {
  const headers = ['Name', 'Email', 'Phone', 'Company', 'Job Title', 'Status', 'Source', 'Notes', 'Created At'];
  const rows = leads.map((lead) => [
    lead.name,
    lead.email,
    lead.phone || '',
    lead.company || '',
    lead.jobTitle || '',
    lead.status,
    lead.source,
    lead.notes || '',
    lead.createdAt,
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
  ].join('\n');

  return {
    success: true,
    data: csvContent,
    filename: `leads_export_${new Date().toISOString().substring(0, 10)}.csv`,
    mimeType: 'text/csv',
  };
}

export function exportCardsToCSV(cards: Card[]): ExportResult {
  const headers = ['Title', 'Slug', 'Name', 'Job Title', 'Company', 'Email', 'Phone', 'Website', 'Status', 'Created At'];
  const rows = cards.map((card) => [
    card.title,
    card.slug,
    card.profile?.name || '',
    card.profile?.jobTitle || '',
    card.profile?.company || '',
    card.profile?.email || '',
    card.profile?.phone || '',
    card.profile?.website || '',
    card.isActive ? 'Active' : 'Inactive',
    card.createdAt,
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
  ].join('\n');

  return {
    success: true,
    data: csvContent,
    filename: `cards_export_${new Date().toISOString().substring(0, 10)}.csv`,
    mimeType: 'text/csv',
  };
}

export function exportOrdersToCSV(orders: Order[]): ExportResult {
  const headers = ['Order ID', 'Plan', 'Amount', 'Currency', 'Status', 'Created At'];
  const rows = orders.map((order) => [
    order.id,
    order.planId,
    order.amount.toString(),
    order.currency,
    order.status,
    order.createdAt,
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
  ].join('\n');

  return {
    success: true,
    data: csvContent,
    filename: `billing_export_${new Date().toISOString().substring(0, 10)}.csv`,
    mimeType: 'text/csv',
  };
}

export function exportAnalyticsToCSV(data: Record<string, unknown>[]): ExportResult {
  if (data.length === 0) {
    return {
      success: true,
      data: 'No data available',
      filename: `analytics_export_${new Date().toISOString().substring(0, 10)}.csv`,
      mimeType: 'text/csv',
    };
  }

  const headers = Object.keys(data[0]);
  const rows = data.map((row) => headers.map((header) => String(row[header] || '')));

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')),
  ].join('\n');

  return {
    success: true,
    data: csvContent,
    filename: `analytics_export_${new Date().toISOString().substring(0, 10)}.csv`,
    mimeType: 'text/csv',
  };
}

export function exportToJSON(data: unknown, filename: string): ExportResult {
  const jsonContent = JSON.stringify(data, null, 2);

  return {
    success: true,
    data: jsonContent,
    filename: `${filename}_${new Date().toISOString().substring(0, 10)}.json`,
    mimeType: 'application/json',
  };
}

export function generateCSVDownload(data: string, filename: string): void {
  const blob = new Blob([data], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateJSONDownload(data: string, filename: string): void {
  const blob = new Blob([data], { type: 'application/json;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatExportData(
  data: unknown[],
  format: ExportFormat,
  type: ExportType
): ExportResult {
  switch (type) {
    case 'leads':
      return exportLeadsToCSV(data as Lead[]);
    case 'cards':
      return exportCardsToCSV(data as Card[]);
    case 'billing':
      return exportOrdersToCSV(data as Order[]);
    case 'analytics':
    case 'reports':
      return exportAnalyticsToCSV(data as Record<string, unknown>[]);
    default:
      return exportToJSON(data, type);
  }
}

export function getExportMimeType(format: ExportFormat): string {
  switch (format) {
    case 'csv':
      return 'text/csv';
    case 'pdf':
      return 'application/pdf';
    case 'excel':
      return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    default:
      return 'application/octet-stream';
  }
}

export function getExportFilename(type: ExportType, format: ExportFormat): string {
  const date = new Date().toISOString().substring(0, 10);
  const extension = format === 'excel' ? 'xlsx' : format;
  return `${type}_export_${date}.${extension}`;
}
