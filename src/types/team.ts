export interface Organization {
  id: string;
  name: string;
  ownerId: string;
  plan: 'free' | 'pro' | 'enterprise';
  memberCount: number;
  maxMembers: number;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  organizationId: string;
  userId: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: TeamRole;
  status: TeamMemberStatus;
  invitedAt: string;
  joinedAt?: string;
  invitedBy: string;
}

export type TeamRole = 'owner' | 'admin' | 'manager' | 'member' | 'viewer';

export type TeamMemberStatus = 'pending' | 'active' | 'inactive';

export interface TeamInvitation {
  id: string;
  organizationId: string;
  email: string;
  role: TeamRole;
  invitedBy: string;
  token: string;
  expiresAt: string;
  createdAt: string;
}

export interface TeamPermissions {
  canCreateCards: boolean;
  canEditCards: boolean;
  canDeleteCards: boolean;
  canViewAnalytics: boolean;
  canManageLeads: boolean;
  canManageMembers: boolean;
  canManageBilling: boolean;
  canManageSettings: boolean;
}

export const TEAM_ROLE_CONFIG: Record<TeamRole, { label: string; color: string; description: string }> = {
  owner: { label: 'Owner', color: '#F59E0B', description: 'Full access to all features' },
  admin: { label: 'Admin', color: '#632CCE', description: 'Manage members and settings' },
  manager: { label: 'Manager', color: '#3B82F6', description: 'Manage cards and leads' },
  member: { label: 'Member', color: '#10B981', description: 'Create and edit cards' },
  viewer: { label: 'Viewer', color: '#6B7280', description: 'View only access' },
};

export const TEAM_ROLE_PERMISSIONS: Record<TeamRole, TeamPermissions> = {
  owner: {
    canCreateCards: true,
    canEditCards: true,
    canDeleteCards: true,
    canViewAnalytics: true,
    canManageLeads: true,
    canManageMembers: true,
    canManageBilling: true,
    canManageSettings: true,
  },
  admin: {
    canCreateCards: true,
    canEditCards: true,
    canDeleteCards: true,
    canViewAnalytics: true,
    canManageLeads: true,
    canManageMembers: true,
    canManageBilling: false,
    canManageSettings: true,
  },
  manager: {
    canCreateCards: true,
    canEditCards: true,
    canDeleteCards: true,
    canViewAnalytics: true,
    canManageLeads: true,
    canManageMembers: false,
    canManageBilling: false,
    canManageSettings: false,
  },
  member: {
    canCreateCards: true,
    canEditCards: true,
    canDeleteCards: false,
    canViewAnalytics: true,
    canManageLeads: false,
    canManageMembers: false,
    canManageBilling: false,
    canManageSettings: false,
  },
  viewer: {
    canCreateCards: false,
    canEditCards: false,
    canDeleteCards: false,
    canViewAnalytics: true,
    canManageLeads: false,
    canManageMembers: false,
    canManageBilling: false,
    canManageSettings: false,
  },
};
