import { AuthLayout } from '@/components/auth/auth-layout';
import { RegisterForm } from '@/components/auth/register-form';

export default function RegisterPage() {
  return (
    <AuthLayout
      title="创建账户"
      description="注册您的看板管理账户"
    >
      <RegisterForm />
    </AuthLayout>
  );
}
