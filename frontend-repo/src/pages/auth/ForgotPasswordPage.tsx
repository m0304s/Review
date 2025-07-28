// src/pages/auth/ForgotPasswordPage.tsx
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useForgotPasswordStore } from '@/store/forgotPasswordStore';
import AuthLayout from '@/components/layout/AuthLayout';
import ForgotPasswordStep1 from '@/components/auth/ForgotPasswordStep1';
import ForgotPasswordStep2 from '@/components/auth/ForgotPasswordStep2';

export default function ForgotPasswordPage() {
  const { step, reset } = useForgotPasswordStore();

  // 페이지를 벗어날 때 스토어 상태를 초기화합니다.
  useEffect(() => {
    return () => {
      reset();
    };
  }, [reset]);

  return (
    <AuthLayout
      title="비밀번호 찾기"
      subtitle="가입 시 사용한 이메일 주소를 입력해주세요."
    >
      {step === 1 && <ForgotPasswordStep1 />}
      {step === 2 && <ForgotPasswordStep2 />}
      <p className="mt-6 text-center text-sm text-gray-600">
        로그인 페이지로 돌아가시겠어요?{' '}
        <Link
          to="/auth/login"
          className="font-medium text-blue-600 hover:text-blue-500"
        >
          로그인
        </Link>
      </p>
    </AuthLayout>
  );
}
