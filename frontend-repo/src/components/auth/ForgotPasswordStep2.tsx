// src/components/auth/ForgotPasswordStep2.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useForgotPasswordStore } from '@/store/forgotPasswordStore';
import { resetPasswordAPI } from '@/api/auth';

export default function ForgotPasswordStep2() {
  const { email, reset } = useForgotPasswordStore();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const { mutate, isPending } = useMutation({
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

  const handleSubmit = (e: React.FormEvent) => {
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
    mutate({ email, code, password });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
        disabled={isPending || !code || !password}
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400"
      >
        {isPending ? '변경 중...' : '비밀번호 재설정'}
      </button>
    </form>
  );
}
