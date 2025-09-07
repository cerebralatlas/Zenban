// 认证API服务

import { apiClient } from './client';
import { RegisterDto, LoginDto, AuthResponse } from '@zenban/shared-types';

export class AuthService {
  async register(data: RegisterDto): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>('/auth/register', data);
  }

  async login(data: LoginDto): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    
    // 登录成功后保存token
    if (response.accessToken) {
      localStorage.setItem('auth_token', response.accessToken);
      localStorage.setItem('user_info', JSON.stringify(response.user));
    }
    
    return response;
  }

  async getProfile(): Promise<AuthResponse> {
    return apiClient.get<AuthResponse>('/auth/profile');
  }

  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_info');
  }

  getStoredUser() {
    try {
      const userInfo = localStorage.getItem('user_info');
      return userInfo ? JSON.parse(userInfo) : null;
    } catch {
      return null;
    }
  }

  getStoredToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  isAuthenticated(): boolean {
    return !!this.getStoredToken();
  }
}

export const authService = new AuthService();
