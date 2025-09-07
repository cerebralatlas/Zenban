// 认证相关的共享类型定义

import { User } from './user';

export interface LoginDto {
  emailOrUsername: string;
  password: string;
}

export interface RegisterDto {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  accessToken: string;
}

export interface ApiResponse<T = any> {
  message: string;
  data?: T;
}
