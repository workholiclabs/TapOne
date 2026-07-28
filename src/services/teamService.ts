import { firebaseFirestore } from './firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../core/constants';
import { Organization, TeamMember, TeamRole, TeamInvitation } from '../types/team';
import { v4 as uuidv4 } from 'uuid';

const ORGANIZATIONS_COLLECTION = 'organizations';
const TEAM_MEMBERS_COLLECTION = 'team_members';
const TEAM_INVITATIONS_COLLECTION = 'team_invitations';

export async function createOrganization(
  userId: string,
  name: string
): Promise<Organization> {
  const id = uuidv4();
  const now = new Date().toISOString();

  const org: Organization = {
    id,
    name,
    ownerId: userId,
    plan: 'enterprise',
    memberCount: 1,
    maxMembers: 10,
    createdAt: now,
    updatedAt: now,
  };

  await firebaseFirestore.setDocument(
    ORGANIZATIONS_COLLECTION,
    id,
    org as unknown as Record<string, unknown>
  );

  const ownerMember: TeamMember = {
    id: uuidv4(),
    organizationId: id,
    userId,
    email: '',
    displayName: '',
    role: 'owner',
    status: 'active',
    invitedAt: now,
    joinedAt: now,
    invitedBy: userId,
  };

  await firebaseFirestore.setDocument(
    TEAM_MEMBERS_COLLECTION,
    ownerMember.id,
    ownerMember as unknown as Record<string, unknown>
  );

  return org;
}

export async function getOrganization(orgId: string): Promise<Organization | null> {
  return firebaseFirestore.getDocument<Organization>(ORGANIZATIONS_COLLECTION, orgId);
}

export async function getUserOrganization(userId: string): Promise<Organization | null> {
  const { where } = await import('firebase/firestore');
  const results = await firebaseFirestore.getDocuments<Organization>(
    ORGANIZATIONS_COLLECTION,
    [where('ownerId', '==', userId)]
  );
  return results[0] || null;
}

export async function updateOrganization(
  orgId: string,
  updates: Partial<Pick<Organization, 'name' | 'plan' | 'maxMembers' | 'ownerId' | 'memberCount'>>
): Promise<void> {
  await firebaseFirestore.updateDocument(
    ORGANIZATIONS_COLLECTION,
    orgId,
    { ...updates, updatedAt: new Date().toISOString() } as Record<string, unknown>
  );
}

export async function inviteTeamMember(
  organizationId: string,
  email: string,
  role: TeamRole,
  invitedBy: string
): Promise<TeamInvitation> {
  const id = uuidv4();
  const token = uuidv4();
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const invitation: TeamInvitation = {
    id,
    organizationId,
    email,
    role,
    invitedBy,
    token,
    expiresAt,
    createdAt: now,
  };

  await firebaseFirestore.setDocument(
    TEAM_INVITATIONS_COLLECTION,
    id,
    invitation as unknown as Record<string, unknown>
  );

  return invitation;
}

export async function acceptInvitation(
  token: string,
  userId: string,
  email: string,
  displayName: string
): Promise<TeamMember> {
  const { where } = await import('firebase/firestore');
  const invitations = await firebaseFirestore.getDocuments<TeamInvitation>(
    TEAM_INVITATIONS_COLLECTION,
    [where('token', '==', token)]
  );

  const invitation = invitations[0];
  if (!invitation) throw new Error('Invalid invitation');
  if (new Date(invitation.expiresAt) < new Date()) throw new Error('Invitation expired');

  const member: TeamMember = {
    id: uuidv4(),
    organizationId: invitation.organizationId,
    userId,
    email,
    displayName,
    role: invitation.role,
    status: 'active',
    invitedAt: invitation.createdAt,
    joinedAt: new Date().toISOString(),
    invitedBy: invitation.invitedBy,
  };

  await firebaseFirestore.setDocument(
    TEAM_MEMBERS_COLLECTION,
    member.id,
    member as unknown as Record<string, unknown>
  );

  await firebaseFirestore.deleteDocument(TEAM_INVITATIONS_COLLECTION, invitation.id);

  const org = await getOrganization(invitation.organizationId);
  if (org) {
    await updateOrganization(org.id, { memberCount: org.memberCount + 1 });
  }

  return member;
}

export async function getTeamMembers(organizationId: string): Promise<TeamMember[]> {
  const { where } = await import('firebase/firestore');
  return firebaseFirestore.getDocuments<TeamMember>(
    TEAM_MEMBERS_COLLECTION,
    [where('organizationId', '==', organizationId)]
  );
}

export async function updateMemberRole(
  memberId: string,
  role: TeamRole
): Promise<void> {
  await firebaseFirestore.updateDocument(
    TEAM_MEMBERS_COLLECTION,
    memberId,
    { role } as Record<string, unknown>
  );
}

export async function removeTeamMember(memberId: string): Promise<void> {
  await firebaseFirestore.deleteDocument(TEAM_MEMBERS_COLLECTION, memberId);
}

export async function transferOwnership(
  organizationId: string,
  currentOwnerId: string,
  newOwnerId: string
): Promise<void> {
  const members = await getTeamMembers(organizationId);

  const currentOwner = members.find((m) => m.userId === currentOwnerId);
  if (currentOwner) {
    await updateMemberRole(currentOwner.id, 'admin');
  }

  const newOwner = members.find((m) => m.userId === newOwnerId);
  if (newOwner) {
    await updateMemberRole(newOwner.id, 'owner');
  }

  await updateOrganization(organizationId, { ownerId: newOwnerId });
}

export async function getPendingInvitations(organizationId: string): Promise<TeamInvitation[]> {
  const { where } = await import('firebase/firestore');
  return firebaseFirestore.getDocuments<TeamInvitation>(
    TEAM_INVITATIONS_COLLECTION,
    [where('organizationId', '==', organizationId)]
  );
}

export async function cancelInvitation(invitationId: string): Promise<void> {
  await firebaseFirestore.deleteDocument(TEAM_INVITATIONS_COLLECTION, invitationId);
}

export async function isTeamMember(organizationId: string, userId: string): Promise<boolean> {
  const { where } = await import('firebase/firestore');
  const results = await firebaseFirestore.getDocuments<TeamMember>(
    TEAM_MEMBERS_COLLECTION,
    [where('organizationId', '==', organizationId), where('userId', '==', userId)]
  );
  return results.length > 0;
}

export async function getMemberRole(organizationId: string, userId: string): Promise<TeamRole | null> {
  const { where } = await import('firebase/firestore');
  const results = await firebaseFirestore.getDocuments<TeamMember>(
    TEAM_MEMBERS_COLLECTION,
    [where('organizationId', '==', organizationId), where('userId', '==', userId)]
  );
  return results[0]?.role || null;
}
