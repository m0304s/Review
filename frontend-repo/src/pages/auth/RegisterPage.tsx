// src/pages/auth/RegisterPage.tsx
import { useEffect } from 'react';
import { useRegisterStore } from '@/store/registerStore';
import AuthLayout from '@/components/layout/AuthLayout';
import RegisterStep1 from '@/components/auth/RegisterStep1';
import RegisterStep2 from '@/components/auth/RegisterStep2';
import RegisterStep3 from '@/components/auth/RegisterStep3';

const RegisterPage = () => {
  const { step, reset } = useRegisterStore();

  // 페이지를 벗어날 때 스토어 상태를 초기화합니다.
  useEffect(() => {
    return () => {
      reset();
    };
  }, [reset]);

  const renderStep = () => {
    switch (step) {
      case 1:
        return <RegisterStep1 />;
      case 2:
        return <RegisterStep2 />;
      case 3:
        return <RegisterStep3 />;
      default:
        return <RegisterStep1 />;
    }
  };

  return (
    <AuthLayout
      title="Re:View"
      subtitle={`회원가입 (${step}/3)`}
    >
      {renderStep()}
    </AuthLayout>
  );
};

export default RegisterPage;
