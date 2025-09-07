import { AuthLayout } from '@/components/auth/auth-layout';
import { LoginForm } from '@/components/auth/login-form';

export default function LoginPage() {
  return (
    <AuthLayout
      title="欢迎回来"
      description="登录您的看板管理账户"
    >
      <LoginForm />
    </AuthLayout>
  );
}
