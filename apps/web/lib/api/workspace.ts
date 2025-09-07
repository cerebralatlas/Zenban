// 工作区API服务

import { apiClient } from './client';
import {
  CreateWorkspaceDto,
  UpdateWorkspaceDto,
  WorkspaceQueryDto,
  InviteMemberDto,
  UpdateMemberDto,
  WorkspaceListResponse,
  WorkspaceDetailResponse,
  CreateWorkspaceResponse,
  UpdateWorkspaceResponse,
  InviteMemberResponse,
  MemberListResponse,
  UpdateMemberResponse,
  ApiResponse,
} from '@zenban/shared-types';

export class WorkspaceService {
  // 创建工作区
  async createWorkspace(data: CreateWorkspaceDto): Promise<CreateWorkspaceResponse> {
    return apiClient.post<CreateWorkspaceResponse>('/workspaces', data);
  }

  // 获取工作区列表
  async getWorkspaces(query?: WorkspaceQueryDto): Promise<WorkspaceListResponse> {
    const params = new URLSearchParams();
    
    if (query) {
      if (query.search) params.append('search', query.search);
      if (query.page) params.append('page', query.page.toString());
      if (query.limit) params.append('limit', query.limit.toString());
      if (query.sortBy) params.append('sortBy', query.sortBy);
      if (query.sortOrder) params.append('sortOrder', query.sortOrder);
    }

    const queryString = params.toString();
    const endpoint = queryString ? `/workspaces?${queryString}` : '/workspaces';
    
    return apiClient.get<WorkspaceListResponse>(endpoint);
  }

  // 获取工作区详情
  async getWorkspace(id: string): Promise<WorkspaceDetailResponse> {
    return apiClient.get<WorkspaceDetailResponse>(`/workspaces/${id}`);
  }

  // 更新工作区
  async updateWorkspace(id: string, data: UpdateWorkspaceDto): Promise<UpdateWorkspaceResponse> {
    return apiClient.patch<UpdateWorkspaceResponse>(`/workspaces/${id}`, data);
  }

  // 删除工作区
  async deleteWorkspace(id: string): Promise<ApiResponse> {
    return apiClient.delete<ApiResponse>(`/workspaces/${id}`);
  }

  // 邀请成员
  async inviteMember(workspaceId: string, data: InviteMemberDto): Promise<InviteMemberResponse> {
    return apiClient.post<InviteMemberResponse>(`/workspaces/${workspaceId}/members`, data);
  }

  // 获取成员列表
  async getMembers(workspaceId: string, query?: WorkspaceQueryDto): Promise<MemberListResponse> {
    const params = new URLSearchParams();
    
    if (query) {
      if (query.search) params.append('search', query.search);
      if (query.page) params.append('page', query.page.toString());
      if (query.limit) params.append('limit', query.limit.toString());
    }

    const queryString = params.toString();
    const endpoint = queryString 
      ? `/workspaces/${workspaceId}/members?${queryString}` 
      : `/workspaces/${workspaceId}/members`;
    
    return apiClient.get<MemberListResponse>(endpoint);
  }

  // 更新成员角色
  async updateMember(
    workspaceId: string, 
    userId: string, 
    data: UpdateMemberDto
  ): Promise<UpdateMemberResponse> {
    return apiClient.patch<UpdateMemberResponse>(
      `/workspaces/${workspaceId}/members/${userId}`, 
      data
    );
  }

  // 移除成员
  async removeMember(workspaceId: string, userId: string): Promise<ApiResponse> {
    return apiClient.delete<ApiResponse>(`/workspaces/${workspaceId}/members/${userId}`);
  }
}

export const workspaceService = new WorkspaceService();
