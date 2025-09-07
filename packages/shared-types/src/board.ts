// 看板相关的共享类型定义

import { User } from './user';

export enum BoardRole {
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
  VIEWER = 'VIEWER'
}

// 扩展类型，包括工作区角色，因为看板权限继承自工作区
export type UserBoardRole = BoardRole | 'OWNER';

export interface Board {
  id: string;
  name: string;
  description?: string;
  workspaceId: string;
  createdAt: string;
  updatedAt: string;
  userRole?: UserBoardRole;
  roleSource?: 'board' | 'workspace';
  _count?: {
    members: number;
    lists: number;
  };
  workspace?: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface BoardMember {
  id: string;
  userId: string;
  boardId: string;
  role: BoardRole;
  joinedAt: string;
  source?: 'board' | 'workspace';
  effectiveRole?: UserBoardRole;
  inheritedFrom?: string;
  user: User;
}

export interface List {
  id: string;
  name: string;
  order: number;
  boardId: string;
  createdAt: string;
  updatedAt: string;
  cards?: Card[];
  _count?: {
    cards: number;
  };
  board?: {
    id: string;
    name: string;
    workspaceId: string;
  };
}

export interface Card {
  id: string;
  title: string;
  description?: string;
  order: number;
  listId: string;
  assigneeId?: string;
  createdAt: string;
  updatedAt: string;
  list?: {
    id: string;
    name: string;
    boardId: string;
    board?: {
      id: string;
      name: string;
      workspaceId: string;
    };
  };
  assignee?: User;
}

export interface BoardWithDetails extends Board {
  members: BoardMember[];
  lists: List[];
  allMembers: BoardMember[];
}

// DTO类型
export interface CreateBoardDto {
  name: string;
  description?: string;
}

export interface UpdateBoardDto {
  name?: string;
  description?: string;
}

export interface BoardQueryDto {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface AddBoardMemberDto {
  email: string;
  role: BoardRole;
}

export interface UpdateBoardMemberDto {
  role: BoardRole;
}

export interface CreateListDto {
  name: string;
}

export interface UpdateListDto {
  name?: string;
}

export interface ListQueryDto {
  search?: string;
  page?: number;
  limit?: number;
  includeCards?: boolean;
}

export interface ReorderListsDto {
  lists: {
    id: string;
    order: number;
  }[];
}

export interface CreateCardDto {
  title: string;
  description?: string;
  assignToSelf?: boolean;
}

export interface UpdateCardDto {
  title?: string;
  description?: string;
  assigneeId?: string | null;
}

export interface MoveCardDto {
  targetListId: string;
  targetOrder?: number;
}

export interface AssignCardDto {
  assigneeId?: string | null;
}

export interface CardQueryDto {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'title' | 'createdAt' | 'updatedAt' | 'order';
  sortOrder?: 'asc' | 'desc';
  assignedToMe?: boolean;
  unassigned?: boolean;
}

// API响应类型
export interface BoardListResponse {
  message: string;
  data: Board[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface BoardDetailResponse {
  message: string;
  board: BoardWithDetails;
}

export interface CreateBoardResponse {
  message: string;
  board: Board;
}

export interface UpdateBoardResponse {
  message: string;
  board: Board;
}

export interface BoardMemberListResponse {
  message: string;
  data: {
    directMembers: BoardMember[];
    allMembers: BoardMember[];
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AddBoardMemberResponse {
  message: string;
  member: BoardMember;
}

export interface UpdateBoardMemberResponse {
  message: string;
  member: BoardMember;
}

export interface ListResponse {
  message: string;
  data: List[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ListDetailResponse {
  message: string;
  list: List;
}

export interface CreateListResponse {
  message: string;
  list: List;
}

export interface UpdateListResponse {
  message: string;
  list: List;
}

export interface CardResponse {
  message: string;
  data: Card[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CardDetailResponse {
  message: string;
  card: Card;
}

export interface CreateCardResponse {
  message: string;
  card: Card;
}

export interface UpdateCardResponse {
  message: string;
  card: Card;
}

export interface AssignCardResponse {
  message: string;
  card: Card;
}

