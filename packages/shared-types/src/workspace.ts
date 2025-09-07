// 工作区相关的共享类型定义

import { User } from './user';

export enum WorkspaceRole {
  OWNER = 'OWNER',
  MEMBER = 'MEMBER',
  VIEWER = 'VIEWER'
}

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  slug: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner?: User;
  userRole?: WorkspaceRole;
  _count?: {
    members: number;
    boards: number;
  };
}

export interface WorkspaceMember {
  id: string;
  userId: string;
  workspaceId: string;
  role: WorkspaceRole;
  joinedAt: string;
  user: User;
}

export interface WorkspaceWithDetails extends Workspace {
  members: WorkspaceMember[];
  boards: Board[];
}

// 简化的Board接口（避免循环依赖）
interface Board {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

// DTO类型
export interface CreateWorkspaceDto {
  name: string;
  description?: string;
  slug: string;
}

export interface UpdateWorkspaceDto {
  name?: string;
  description?: string;
  slug?: string;
}

export interface WorkspaceQueryDto {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface InviteMemberDto {
  email: string;
  role: WorkspaceRole;
}

export interface UpdateMemberDto {
  role: WorkspaceRole;
}

// API响应类型
export interface WorkspaceListResponse {
  message: string;
  data: Workspace[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface WorkspaceDetailResponse {
  message: string;
  workspace: WorkspaceWithDetails;
}

export interface CreateWorkspaceResponse {
  message: string;
  workspace: Workspace;
}

export interface UpdateWorkspaceResponse {
  message: string;
  workspace: Workspace;
}

export interface InviteMemberResponse {
  message: string;
  member: WorkspaceMember;
}

export interface MemberListResponse {
  message: string;
  data: WorkspaceMember[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UpdateMemberResponse {
  message: string;
  member: WorkspaceMember;
}

