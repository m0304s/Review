// src/components/auth/RegisterStep3.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useRegisterStore } from '@/store/registerStore';
import { registerAPI } from '@/api/auth';

export default function RegisterStep3() {
  const { formData, setStep, reset } = useRegisterStore();
  const [agreements, setAgreements] = useState({
    terms: false,
    privacy: false,
  });
  const navigate = useNavigate();

  // 회원가입 API 연동을 위한 useMutation
  const { mutate, isPending, error } = useMutation({
    mutationFn: registerAPI,
    onSuccess: () => {
      alert('회원가입 성공!');
      reset(); // 스토어 상태 초기화
      navigate('/auth/login');
    },
  });

  const handleAgreementChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, checked } = e.target;
    setAgreements((prev) => ({ ...prev, [id]: checked }));
  };

  const handleSubmit = () => {
    if (!agreements.terms || !agreements.privacy) {
      alert('필수 약관에 모두 동의해주세요.');
      return;
    }
    mutate(formData);
  };

  const allAgreed = agreements.terms && agreements.privacy;

  return (
    <div className="space-y-6">
      {error && <p className="text-sm text-red-600">오류: {error.message}</p>}
      <fieldset className="space-y-5">
        <legend className="sr-only">약관 동의</legend>
        <div className="relative flex items-start">
          <div className="flex items-center h-5">
            <input
              id="terms"
              type="checkbox"
              checked={agreements.terms}
              onChange={handleAgreementChange}
              className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
            />
          </div>
          <div className="ml-3 text-sm">
            <label htmlFor="terms" className="font-medium text-gray-700">
              (필수) 이용약관에 동의합니다.
            </label>
          </div>
        </div>
        <div className="relative flex items-start">
          <div className="flex items-center h-5">
            <input
              id="privacy"
              type="checkbox"
              checked={agreements.privacy}
              onChange={handleAgreementChange}
              className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
            />
          </div>
          <div className="ml-3 text-sm">
            <label htmlFor="privacy" className="font-medium text-gray-700">
              (필수) 개인정보 수집 및 이용에 동의합니다.
            </label>
          </div>
        </div>
      </fieldset>
      <div className="flex space-x-4">
        <button
          onClick={() => setStep(2)}
          className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          이전
        </button>
        <button
          onClick={handleSubmit}
          disabled={!allAgreed || isPending}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isPending ? '가입 처리 중...' : '가입 완료'}
        </button>
      </div>
    </div>
  );
}
