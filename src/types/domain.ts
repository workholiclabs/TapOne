export interface CustomDomain {
  id: string;
  userId: string;
  domain: string;
  status: DomainStatus;
  verificationToken: string;
  dnsRecords: DNSRecord[];
  sslStatus: SSLStatus;
  createdAt: string;
  updatedAt: string;
  verifiedAt?: string;
}

export type DomainStatus = 'pending' | 'verifying' | 'active' | 'failed' | 'expired';

export type SSLStatus = 'pending' | 'active' | 'failed' | 'expired';

export interface DNSRecord {
  type: 'A' | 'CNAME' | 'TXT' | 'MX';
  name: string;
  value: string;
  ttl: number;
}

export interface DomainVerificationResult {
  verified: boolean;
  status: DomainStatus;
  error?: string;
}

export interface DomainConfig {
  domain: string;
  cardSlug: string;
  redirectUrl?: string;
}

export const DOMAIN_STATUS_CONFIG: Record<DomainStatus, { label: string; color: string; icon: string }> = {
  pending: { label: 'Pending', color: '#F59E0B', icon: 'time-outline' },
  verifying: { label: 'Verifying', color: '#3B82F6', icon: 'sync-outline' },
  active: { label: 'Active', color: '#10B981', icon: 'checkmark-circle-outline' },
  failed: { label: 'Failed', color: '#EF4444', icon: 'close-circle-outline' },
  expired: { label: 'Expired', color: '#6B7280', icon: 'alert-circle-outline' },
};

export const SSL_STATUS_CONFIG: Record<SSLStatus, { label: string; color: string }> = {
  pending: { label: 'Pending', color: '#F59E0B' },
  active: { label: 'Active', color: '#10B981' },
  failed: { label: 'Failed', color: '#EF4444' },
  expired: { label: 'Expired', color: '#6B7280' },
};
