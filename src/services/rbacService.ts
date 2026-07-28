import { TeamRole, TeamPermissions, TEAM_ROLE_PERMISSIONS } from '../types/team';
import { getMemberRole, isTeamMember } from './teamService';

export type ResourceType = 'card' | 'lead' | 'analytics' | 'team' | 'billing' | 'settings' | 'export';

export type ActionType = 'create' | 'read' | 'update' | 'delete' | 'manage';

export interface AccessCheck {
  allowed: boolean;
  reason?: string;
  requiredRole?: TeamRole;
}

const ROLE_HIERARCHY: Record<TeamRole, number> = {
  owner: 5,
  admin: 4,
  manager: 3,
  member: 2,
  viewer: 1,
};

export function hasPermission(role: TeamRole, permission: keyof TeamPermissions): boolean {
  const permissions = TEAM_ROLE_PERMISSIONS[role];
  return permissions[permission];
}

export function hasAccess(
  role: TeamRole,
  resource: ResourceType,
  action: ActionType
): AccessCheck {
  const permissions = TEAM_ROLE_PERMISSIONS[role];

  switch (resource) {
    case 'card':
      if (action === 'create' || action === 'read') {
        return { allowed: permissions.canCreateCards || permissions.canEditCards };
      }
      if (action === 'update') {
        return { allowed: permissions.canEditCards };
      }
      if (action === 'delete') {
        return { allowed: permissions.canDeleteCards };
      }
      break;

    case 'lead':
      if (action === 'read') {
        return { allowed: permissions.canManageLeads || permissions.canViewAnalytics };
      }
      return { allowed: permissions.canManageLeads };

    case 'analytics':
      return { allowed: permissions.canViewAnalytics };

    case 'team':
      return { allowed: permissions.canManageMembers };

    case 'billing':
      return { allowed: permissions.canManageBilling };

    case 'settings':
      return { allowed: permissions.canManageSettings };

    case 'export':
      return { allowed: permissions.canManageLeads || permissions.canViewAnalytics };
  }

  return { allowed: false, reason: 'Insufficient permissions' };
}

export function requireRole(minimumRole: TeamRole): AccessCheck {
  const minimumLevel = ROLE_HIERARCHY[minimumRole];
  return {
    allowed: false,
    reason: `Requires ${minimumRole} role or higher`,
    requiredRole: minimumRole,
  };
}

export function isRoleHigherOrEqual(role: TeamRole, minimumRole: TeamRole): boolean {
  return ROLE_HIERARCHY[role] >= ROLE_HIERARCHY[minimumRole];
}

export function canManageRole(actorRole: TeamRole, targetRole: TeamRole): boolean {
  if (actorRole === 'owner') return targetRole !== 'owner';
  return ROLE_HIERARCHY[actorRole] > ROLE_HIERARCHY[targetRole];
}

export async function checkTeamAccess(
  organizationId: string,
  userId: string,
  resource: ResourceType,
  action: ActionType
): Promise<AccessCheck> {
  const role = await getMemberRole(organizationId, userId);
  if (!role) {
    return { allowed: false, reason: 'Not a team member' };
  }
  return hasAccess(role, resource, action);
}

export function getRolePermissions(role: TeamRole): TeamPermissions {
  return TEAM_ROLE_PERMISSIONS[role];
}

export function getAvailableRoles(): TeamRole[] {
  return ['owner', 'admin', 'manager', 'member', 'viewer'];
}

export function getRoleDisplayName(role: TeamRole): string {
  const names: Record<TeamRole, string> = {
    owner: 'Owner',
    admin: 'Administrator',
    manager: 'Manager',
    member: 'Member',
    viewer: 'Viewer',
  };
  return names[role];
}

export function getRoleColor(role: TeamRole): string {
  const colors: Record<TeamRole, string> = {
    owner: '#F59E0B',
    admin: '#632CCE',
    manager: '#3B82F6',
    member: '#10B981',
    viewer: '#6B7280',
  };
  return colors[role];
}
