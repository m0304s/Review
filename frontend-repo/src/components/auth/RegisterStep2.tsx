import { useState, useEffect } from 'react';
import { useRegisterStore } from '@/store/registerStore';

export default function RegisterStep2() {
  const { formData, updateFormData, setStep } = useRegisterStore();
  const [isVerificationSent, setIsVerificationSent] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [timer, setTimer] = useState(180);
  const [errors, setErrors] = useState<{ name?: string; email?: string; verificationCode?: string }>({});
  const [isTermsChecked, setIsTermsChecked] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isVerificationSent && timer > 0 && !isVerified) {
      interval = setInterval(() => {
        setTimer((prevTimer) => prevTimer - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isVerificationSent, timer, isVerified]);

  const validateName = (name: string) => {
    if (!name) return '이름을 입력해주세요.';
    if (name.length > 3) return '이름은 3글자 이하로 입력해주세요.';
    return '';
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return '이메일을 입력해주세요.';
    if (!emailRegex.test(email)) return '올바른 이메일 형식을 입력해주세요.';
    return '';
  };

  const handleSendVerification = () => {
    const emailError = validateEmail(formData.email);
    if (emailError) {
      setErrors(prev => ({ ...prev, email: emailError }));
      return;
    }
    
    setErrors(prev => ({ ...prev, email: undefined }));
    setIsVerificationSent(true);
    setTimer(180);
  };

  const handleVerifyCode = () => {
    // Simulate verification code check
    const isCodeCorrect = verificationCode === '123456'; // Example verification code
    
    if (isCodeCorrect) {
      setIsVerified(true);
      setTimer(0); // Stop timer when verification is successful
      setErrors(prev => ({ ...prev, verificationCode: undefined }));
    } else {
      setErrors(prev => ({ ...prev, verificationCode: '인증코드가 올바르지 않습니다.' }));
    }
  };

  const handleVerificationCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVerificationCode(e.target.value);
    setErrors(prev => ({ ...prev, verificationCode: undefined }));
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    updateFormData({ name });
    
    const nameError = validateName(name);
    if (nameError) {
      setErrors(prev => ({ ...prev, name: nameError }));
    } else {
      setErrors(prev => ({ ...prev, name: undefined }));
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateFormData({ email: e.target.value });
    setErrors(prev => ({ ...prev, email: undefined }));
    setIsVerificationSent(false);
    setIsVerified(false);
    setTimer(180);
  };

  const handlePrevious = () => {
    setStep(1);
  };

  const handleNext = () => {
    if (!isVerified) {
      alert('이메일 인증을 완료해주세요.');
      return;
    }
    if (!isTermsChecked) {
      alert('약관에 동의해주세요.');
      return;
    }
    // Move to the next step or submit the form
    alert('회원가입이 완료되었습니다!');
  };

  return (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-gray-700"
        >
          이름
        </label>
        <input
          id="name"
          type="text"
          required
          value={formData.name}
          onChange={handleNameChange}
          className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
        />
        {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
      </div>
      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-700"
        >
          이메일
        </label>
        <div className="flex">
          <input
            id="email"
            type="email"
            required
            value={formData.email}
            onChange={handleEmailChange}
            className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            onClick={handleSendVerification}
            className="ml-2 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 whitespace-nowrap"
          >
            인증
          </button>
        </div>
        {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email}</p>}
      </div>
      {isVerificationSent && (
        <div>
          <label
            htmlFor="verificationCode"
            className="block text-sm font-medium text-gray-700"
          >
            인증코드
          </label>
          <div className="flex items-center">
            <input
              id="verificationCode"
              type="text"
              required
              value={verificationCode}
              onChange={handleVerificationCodeChange}
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            />
            <span className="ml-2 text-sm text-gray-500">{`${Math.floor(timer / 60)}:${timer % 60 < 10 ? `0${timer % 60}` : timer % 60}`}</span>
            <button
              onClick={handleVerifyCode}
              className="ml-2 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 whitespace-nowrap"
            >
              확인
            </button>
          </div>
          {isVerified && (
            <p className="text-sm text-green-600 mt-1">인증이 완료되었습니다.</p>
          )}
          {errors.verificationCode && (
            <p className="text-sm text-red-600 mt-1">{errors.verificationCode}</p>
          )}
        </div>
      )}
      <div className="flex items-center">
        <input
          id="terms"
          type="checkbox"
          required
          checked={isTermsChecked}
          onChange={(e) => setIsTermsChecked(e.target.checked)}
          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
        />
        <label htmlFor="terms" className="ml-2 block text-sm text-gray-900">
          약관에 동의합니다.
        </label>
      </div>
      <div className="flex space-x-4">
        <button
          onClick={handlePrevious}
          className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          이전
        </button>
        <button
          onClick={handleNext}
          disabled={!formData.name || !formData.email || !isVerified || !isTermsChecked}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400"
        >
          가입 완료
        </button>
      </div>
    </div>
  );
}
