// src/pages/auth/LoginPage.tsx
import { Link } from 'react-router-dom';
import AuthLayout from '@/components/layout/AuthLayout';
import LoginForm from '@/components/auth/LoginForm';
import SocialLoginButtons from '@/components/auth/SocialLoginButtons';

const LoginPage = () => {
  return (
    <AuthLayout title="Re:View" subtitle="로그인하고 AI 면접을 경험해보세요">
      <LoginForm />
      <SocialLoginButtons />
      <p className="mt-6 text-center text-sm text-gray-600">
        아직 회원이 아니신가요?{' '}
        <Link
          to="/auth/register"
          className="font-medium text-blue-600 hover:text-blue-500"
        >
          회원가입
        </Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
