// src/components/auth/RegisterStep2.tsx
import { useRegisterStore } from '@/store/registerStore';

export default function RegisterStep2() {
  const { formData, updateFormData, setStep } = useRegisterStore();

  return (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="nickname"
          className="block text-sm font-medium text-gray-700"
        >
          닉네임
        </label>
        <input
          id="nickname"
          type="text"
          required
          value={formData.nickname}
          onChange={(e) => updateFormData({ nickname: e.target.value })}
          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div className="flex space-x-4">
        <button
          onClick={() => setStep(1)}
          className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          이전
        </button>
        <button
          onClick={() => setStep(3)}
          disabled={!formData.nickname}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400"
        >
          다음
        </button>
      </div>
    </div>
  );
}
