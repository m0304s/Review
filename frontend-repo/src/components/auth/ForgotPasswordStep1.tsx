// src/components/auth/ForgotPasswordStep1.tsx
import { useMutation } from '@tanstack/react-query';
import { useForgotPasswordStore } from '@/store/forgotPasswordStore';
import { requestPasswordResetAPI } from '@/api/auth';

export default function ForgotPasswordStep1() {
  const { email, setEmail, setStep } = useForgotPasswordStore();

  const { mutate, isPending, error, isSuccess } = useMutation({
    mutationFn: requestPasswordResetAPI,
    onSuccess: () => {
      setStep(2);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate(email);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {isSuccess && (
        <p className="text-sm text-green-600">
          입력하신 이메일로 인증번호를 발송했습니다.
        </p>
      )}
      {error && <p className="text-sm text-red-600">오류: {error.message}</p>}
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
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <button
        type="submit"
        disabled={isPending || !email}
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400"
      >
        {isPending ? '발송 중...' : '인증번호 발송'}
      </button>
    </form>
  );
}
