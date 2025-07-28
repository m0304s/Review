import { useState } from 'react';
import { useRegisterStore } from '@/store/registerStore';

export default function RegisterStep1() {
  const { formData, updateFormData, setStep } = useRegisterStore();
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [errors, setErrors] = useState<{ id?: string; password?: string; passwordConfirm?: string }>({});
  const [isIdChecked, setIsIdChecked] = useState(false);
  const [idCheckMessage, setIdCheckMessage] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  const validateId = (id: string) => {
    const idRegex = /^[a-zA-Z0-9]{6,20}$/;
    if (!id) return '아이디를 입력해주세요.';
    if (!idRegex.test(id)) return '아이디는 영문, 숫자를 포함한 6~20자여야 합니다.';
    return '';
  };

  const validatePassword = (password: string) => {
    // 최소 8자 이상, 영문 대소문자, 숫자, 특수문자 중 3가지 이상 조합
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    const conditionsMet = [hasUpperCase, hasLowerCase, hasNumber, hasSpecialChar].filter(Boolean).length;

    if (!password) return '비밀번호를 입력해주세요.';
    if (password.length < 8) return '비밀번호는 최소 8자 이상이어야 합니다.';
    if (conditionsMet < 3) return '비밀번호는 영문 대소문자, 숫자, 특수문자 중 3가지 이상을 조합해야 합니다.';
    return '';
  };

  const handleIdCheck = () => {
    const idError = validateId(formData.id);
    if (idError) {
      setErrors(prev => ({ ...prev, id: idError }));
      setIdCheckMessage(null);
      setIsIdChecked(false);
      return;
    }

    // Simulate API call for ID duplication check
    // In a real application, you would make an actual API call here
    const isDuplicated = formData.id === 'testuser'; // Example: 'testuser' is already taken

    if (isDuplicated) {
      setIdCheckMessage({ message: '이미 사용 중인 아이디입니다.', type: 'error' });
      setIsIdChecked(false);
    } else {
      setIdCheckMessage({ message: '사용 가능한 아이디입니다.', type: 'success' });
      setIsIdChecked(true);
    }
    setErrors(prev => ({ ...prev, id: undefined }));
  };

  const handleNext = () => {
    const newErrors: { id?: string; password?: string; passwordConfirm?: string } = {};

    const idError = validateId(formData.id);
    if (idError) {
      newErrors.id = idError;
    } else if (!isIdChecked) {
      newErrors.id = '아이디 중복 확인을 해주세요.';
    }

    const passwordError = validatePassword(formData.password);
    if (passwordError) {
      newErrors.password = passwordError;
    }

    if (formData.password !== passwordConfirm) {
      newErrors.passwordConfirm = '비밀번호가 일치하지 않습니다.';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setStep(2);
  };

  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateFormData({ id: e.target.value });
    setIsIdChecked(false); // Reset ID check status
    setIdCheckMessage(null); // Clear ID check message
    setErrors(prev => ({ ...prev, id: undefined })); // Clear ID error
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateFormData({ password: e.target.value });
    setErrors(prev => ({ ...prev, password: undefined })); // Clear password error
  };

  const handlePasswordConfirmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordConfirm(e.target.value);
    setErrors(prev => ({ ...prev, passwordConfirm: undefined })); // Clear password confirm error
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="id" className="block text-sm font-medium text-gray-700">
          아이디
        </label>
        <div className="flex">
          <input
            id="id"
            type="text"
            required
            value={formData.id}
            onChange={handleIdChange}
            className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            onClick={handleIdCheck}
            className="ml-2 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 whitespace-nowrap"
          >
            중복 확인
          </button>
        </div>
        {errors.id && <p className="text-sm text-red-600 mt-1">{errors.id}</p>}
        {idCheckMessage && (
          <p className={`text-sm mt-1 ${idCheckMessage.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
            {idCheckMessage.message}
          </p>
        )}
      </div>
      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-gray-700"
        >
          비밀번호
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            required
            value={formData.password}
            onChange={handlePasswordChange}
            className="w-full mt-1 px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 11-4.243-4.243m4.242 4.242L9.88 9.88" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.639 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.639 0-8.573-3.007-9.963-7.178z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            )}
          </button>
        </div>
        {errors.password && <p className="text-sm text-red-600 mt-1">{errors.password}</p>}
      </div>
      <div>
        <label
          htmlFor="passwordConfirm"
          className="block text-sm font-medium text-gray-700"
        >
          비밀번호 확인
        </label>
        <div className="relative">
          <input
            id="passwordConfirm"
            type={showPasswordConfirm ? 'text' : 'password'}
            required
            value={passwordConfirm}
            onChange={handlePasswordConfirmChange}
            className="w-full mt-1 px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            type="button"
            onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600"
          >
            {showPasswordConfirm ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 11-4.243-4.243m4.242 4.242L9.88 9.88" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.639 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.639 0-8.573-3.007-9.963-7.178z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            )}
          </button>
        </div>
        {errors.passwordConfirm && <p className="text-sm text-red-600 mt-1">{errors.passwordConfirm}</p>}
      </div>
      <button
        onClick={handleNext}
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
      >
        다음
      </button>
    </div>
  );
}
