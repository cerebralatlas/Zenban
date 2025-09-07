// 认证表单验证规则

import { z } from 'zod';

export const registerSchema = z.object({
  email: z
    .string()
    .min(1, '邮箱不能为空')
    .email('邮箱格式不正确')
    .max(254, '邮箱长度不能超过254个字符'),
  
  username: z
    .string()
    .min(3, '用户名至少需要3个字符')
    .max(30, '用户名不能超过30个字符')
    .regex(/^[a-zA-Z0-9_-]+$/, '用户名只能包含字母、数字、下划线和短横线'),
  
  password: z
    .string()
    .min(8, '密码至少需要8个字符')
    .max(128, '密码不能超过128个字符')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      '密码必须包含大小写字母、数字和特殊字符'
    ),
  
  confirmPassword: z
    .string()
    .min(1, '请确认密码'),
  
  avatar: z
    .string()
    .url('头像必须是有效的URL')
    .regex(/\.(jpg|jpeg|png|gif|webp)$/i, '头像必须是有效的图片URL')
    .optional()
    .or(z.literal(''))
}).refine((data) => data.password === data.confirmPassword, {
  message: '两次输入的密码不一致',
  path: ['confirmPassword'],
});

export const loginSchema = z.object({
  emailOrUsername: z
    .string()
    .min(1, '邮箱或用户名不能为空'),
  
  password: z
    .string()
    .min(1, '密码不能为空'),
});

export type RegisterFormData = z.infer<typeof registerSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
