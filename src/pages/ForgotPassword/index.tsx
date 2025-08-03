// src/pages/auth/ForgotPasswordPage.tsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useForgotPasswordStore } from '@/shared/store/authStore';
import { requestPasswordResetAPI, resetPasswordAPI } from '@/shared/api/auth';
import AuthLayout from '@/shared/layout/AuthLayout';

// 이메일 유효성 검사 함수
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
};

export default function ForgotPasswordPage() {
  const { step, email, setStep, setEmail, reset } = useForgotPasswordStore();
  
  // Step 2 states
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const navigate = useNavigate();

  // 페이지를 벗어날 때 스토어 상태를 초기화합니다.
  useEffect(() => {
    return () => {
      reset();
    };
  }, [reset]);

  // Step 1 mutation
  const step1Mutation = useMutation({
    mutationFn: requestPasswordResetAPI,
    onSuccess: () => {
      setStep(2);
    },
  });

  // Step 2 mutation
  const step2Mutation = useMutation({
    mutationFn: resetPasswordAPI,
    onSuccess: () => {
      alert('비밀번호가 성공적으로 변경되었습니다. 다시 로그인해주세요.');
      reset();
      navigate('/auth/login');
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 이메일 유효성 검사
    if (!validateEmail(email)) {
      setEmailError('올바른 이메일 형식을 입력해주세요.');
      return;
    }
    
    setEmailError('');
    step1Mutation.mutate(email);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== passwordConfirm) {
      setError('새 비밀번호가 일치하지 않습니다.');
      return;
    }
    if (password.length < 6) {
      setError('새 비밀번호는 6자 이상이어야 합니다.');
      return;
    }
    setError('');
    step2Mutation.mutate({ email, code, password });
  };

  const renderStep1 = () => (
    <form onSubmit={handleStep1Submit} className="space-y-6">
      {step1Mutation.isSuccess && (
        <p className="text-sm text-green-600">
          입력하신 이메일로 인증번호를 발송했습니다.
        </p>
      )}
      {step1Mutation.error && <p className="text-sm text-red-600">오류: {step1Mutation.error.message}</p>}
      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-700"
        >
          가입한 이메일 주소
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) setEmailError('');
          }}
          className={`w-full mt-1 px-3 py-2 border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
            emailError ? 'border-red-300' : 'border-gray-300'
          }`}
        />
        {emailError && <p className="mt-1 text-sm text-red-600">{emailError}</p>}
      </div>
      <button
        type="submit"
        disabled={step1Mutation.isPending || !email || !!emailError}
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400"
      >
        {step1Mutation.isPending ? '발송 중...' : '인증번호 발송'}
      </button>
    </form>
  );

  const renderStep2 = () => (
    <form onSubmit={handleStep2Submit} className="space-y-4">
      <p className="text-sm text-gray-600">
        <span className="font-semibold">{email}</span>으로 발송된 인증번호를
        입력해주세요.
      </p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          인증번호
        </label>
        <input
          type="text"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          새 비밀번호
        </label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          새 비밀번호 확인
        </label>
        <input
          type="password"
          required
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm"
        />
      </div>
      <button
        type="submit"
        disabled={step2Mutation.isPending || !code || !password}
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400"
      >
        {step2Mutation.isPending ? '변경 중...' : '비밀번호 재설정'}
      </button>
    </form>
  );

  return (
    <AuthLayout
      title="비밀번호 찾기"
      subtitle="가입 시 사용한 이메일 주소를 입력해주세요."
    >
      {step === 1 ? renderStep1() : renderStep2()}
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
