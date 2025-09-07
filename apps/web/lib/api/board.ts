// 看板API服务

import { apiClient } from './client';
import {
  CreateBoardDto,
  UpdateBoardDto,
  BoardQueryDto,
  AddBoardMemberDto,
  UpdateBoardMemberDto,
  CreateListDto,
  UpdateListDto,
  ListQueryDto,
  ReorderListsDto,
  CreateCardDto,
  UpdateCardDto,
  MoveCardDto,
  AssignCardDto,
  CardQueryDto,
  BoardListResponse,
  BoardDetailResponse,
  CreateBoardResponse,
  UpdateBoardResponse,
  BoardMemberListResponse,
  AddBoardMemberResponse,
  UpdateBoardMemberResponse,
  ListResponse,
  ListDetailResponse,
  CreateListResponse,
  UpdateListResponse,
  CardResponse,
  CardDetailResponse,
  CreateCardResponse,
  UpdateCardResponse,
  AssignCardResponse,
  ApiResponse,
} from '@zenban/shared-types';

export class BoardService {
  // ==================== 看板管理 ====================
  
  // 创建看板
  async createBoard(workspaceId: string, data: CreateBoardDto): Promise<CreateBoardResponse> {
    return apiClient.post<CreateBoardResponse>(`/workspaces/${workspaceId}/boards`, data);
  }

  // 获取工作区看板列表
  async getBoardsByWorkspace(workspaceId: string, query?: BoardQueryDto): Promise<BoardListResponse> {
    const params = new URLSearchParams();
    
    if (query) {
      if (query.search) params.append('search', query.search);
      if (query.page) params.append('page', query.page.toString());
      if (query.limit) params.append('limit', query.limit.toString());
      if (query.sortBy) params.append('sortBy', query.sortBy);
      if (query.sortOrder) params.append('sortOrder', query.sortOrder);
    }

    const queryString = params.toString();
    const endpoint = queryString 
      ? `/workspaces/${workspaceId}/boards?${queryString}` 
      : `/workspaces/${workspaceId}/boards`;
    
    return apiClient.get<BoardListResponse>(endpoint);
  }

  // 获取看板详情
  async getBoard(boardId: string): Promise<BoardDetailResponse> {
    return apiClient.get<BoardDetailResponse>(`/boards/${boardId}`);
  }

  // 更新看板
  async updateBoard(boardId: string, data: UpdateBoardDto): Promise<UpdateBoardResponse> {
    return apiClient.patch<UpdateBoardResponse>(`/boards/${boardId}`, data);
  }

  // 删除看板
  async deleteBoard(boardId: string): Promise<ApiResponse> {
    return apiClient.delete<ApiResponse>(`/boards/${boardId}`);
  }

  // ==================== 看板成员管理 ====================
  
  // 添加看板成员
  async addBoardMember(boardId: string, data: AddBoardMemberDto): Promise<AddBoardMemberResponse> {
    return apiClient.post<AddBoardMemberResponse>(`/boards/${boardId}/members`, data);
  }

  // 获取看板成员
  async getBoardMembers(boardId: string, query?: BoardQueryDto): Promise<BoardMemberListResponse> {
    const params = new URLSearchParams();
    
    if (query) {
      if (query.search) params.append('search', query.search);
      if (query.page) params.append('page', query.page.toString());
      if (query.limit) params.append('limit', query.limit.toString());
    }

    const queryString = params.toString();
    const endpoint = queryString 
      ? `/boards/${boardId}/members?${queryString}` 
      : `/boards/${boardId}/members`;
    
    return apiClient.get<BoardMemberListResponse>(endpoint);
  }

  // 更新看板成员角色
  async updateBoardMember(
    boardId: string, 
    userId: string, 
    data: UpdateBoardMemberDto
  ): Promise<UpdateBoardMemberResponse> {
    return apiClient.patch<UpdateBoardMemberResponse>(
      `/boards/${boardId}/members/${userId}`, 
      data
    );
  }

  // 移除看板成员
  async removeBoardMember(boardId: string, userId: string): Promise<ApiResponse> {
    return apiClient.delete<ApiResponse>(`/boards/${boardId}/members/${userId}`);
  }

  // ==================== 列表管理 ====================
  
  // 创建列表
  async createList(boardId: string, data: CreateListDto): Promise<CreateListResponse> {
    return apiClient.post<CreateListResponse>(`/boards/${boardId}/lists`, data);
  }

  // 获取看板列表
  async getListsByBoard(boardId: string, query?: ListQueryDto): Promise<ListResponse> {
    const params = new URLSearchParams();
    
    if (query) {
      if (query.search) params.append('search', query.search);
      if (query.page) params.append('page', query.page.toString());
      if (query.limit) params.append('limit', query.limit.toString());
      if (query.includeCards !== undefined) params.append('includeCards', query.includeCards.toString());
    }

    const queryString = params.toString();
    const endpoint = queryString 
      ? `/boards/${boardId}/lists?${queryString}` 
      : `/boards/${boardId}/lists`;
    
    return apiClient.get<ListResponse>(endpoint);
  }

  // 获取列表详情
  async getList(listId: string): Promise<ListDetailResponse> {
    return apiClient.get<ListDetailResponse>(`/lists/${listId}`);
  }

  // 更新列表
  async updateList(listId: string, data: UpdateListDto): Promise<UpdateListResponse> {
    return apiClient.patch<UpdateListResponse>(`/lists/${listId}`, data);
  }

  // 删除列表
  async deleteList(listId: string): Promise<ApiResponse> {
    return apiClient.delete<ApiResponse>(`/lists/${listId}`);
  }

  // 重排序列表
  async reorderLists(boardId: string, data: ReorderListsDto): Promise<ApiResponse> {
    return apiClient.patch<ApiResponse>(`/boards/${boardId}/lists/reorder`, data);
  }

  // ==================== 卡片管理 ====================
  
  // 创建卡片
  async createCard(listId: string, data: CreateCardDto): Promise<CreateCardResponse> {
    return apiClient.post<CreateCardResponse>(`/lists/${listId}/cards`, data);
  }

  // 获取列表卡片
  async getCardsByList(listId: string, query?: CardQueryDto): Promise<CardResponse> {
    const params = new URLSearchParams();
    
    if (query) {
      if (query.search) params.append('search', query.search);
      if (query.page) params.append('page', query.page.toString());
      if (query.limit) params.append('limit', query.limit.toString());
      if (query.sortBy) params.append('sortBy', query.sortBy);
      if (query.sortOrder) params.append('sortOrder', query.sortOrder);
      if (query.assignedToMe !== undefined) params.append('assignedToMe', query.assignedToMe.toString());
      if (query.unassigned !== undefined) params.append('unassigned', query.unassigned.toString());
    }

    const queryString = params.toString();
    const endpoint = queryString 
      ? `/lists/${listId}/cards?${queryString}` 
      : `/lists/${listId}/cards`;
    
    return apiClient.get<CardResponse>(endpoint);
  }

  // 获取卡片详情
  async getCard(cardId: string): Promise<CardDetailResponse> {
    return apiClient.get<CardDetailResponse>(`/cards/${cardId}`);
  }

  // 更新卡片
  async updateCard(cardId: string, data: UpdateCardDto): Promise<UpdateCardResponse> {
    return apiClient.patch<UpdateCardResponse>(`/cards/${cardId}`, data);
  }

  // 删除卡片
  async deleteCard(cardId: string): Promise<ApiResponse> {
    return apiClient.delete<ApiResponse>(`/cards/${cardId}`);
  }

  // 移动卡片
  async moveCard(cardId: string, data: MoveCardDto): Promise<ApiResponse> {
    return apiClient.patch<ApiResponse>(`/cards/${cardId}/move`, data);
  }

  // 分配卡片
  async assignCard(cardId: string, data: AssignCardDto): Promise<AssignCardResponse> {
    return apiClient.patch<AssignCardResponse>(`/cards/${cardId}/assign`, data);
  }
}

export const boardService = new BoardService();
