// src/pages/auth/RegisterPage.tsx
import { useEffect } from 'react';
import { useRegisterStore } from '@/store/registerStore';
import AuthLayout from '@/components/layout/AuthLayout';
import RegisterStep1 from '@/components/auth/RegisterStep1';
import RegisterStep2 from '@/components/auth/RegisterStep2';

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
      default:
        return <RegisterStep1 />;
    }
  };

  return (
    <AuthLayout title="Re:View" subtitle="회원가입">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className={`text-sm font-medium ${step >= 1 ? 'text-blue-600' : 'text-gray-500'}`}>1단계</span>
          <span className={`text-sm font-medium ${step >= 2 ? 'text-blue-600' : 'text-gray-500'}`}>2단계</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-in-out"
            style={{ width: `${(step / 2) * 100}%` }}
          ></div>
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-gray-500">기본 정보</span>
          <span className="text-xs text-gray-500">추가 정보</span>
        </div>
      </div>
      {renderStep()}
    </AuthLayout>
  );
};

export default RegisterPage;
