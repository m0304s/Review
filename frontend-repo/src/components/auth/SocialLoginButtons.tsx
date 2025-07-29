// src/components/auth/SocialLoginButtons.tsx
import { FaGoogle } from 'react-icons/fa';
import { SiKakaotalk } from 'react-icons/si';  // ✅ 카카오톡 공식 아이콘 import

const SocialLoginButtons = () => {
  const handleSocialLogin = (provider: 'google' | 'kakao') => {
    // TODO: 각 소셜 로그인 API 연동
    alert(`${provider} 로그인 시도`);
  };

  return (
    <div>
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">또는</span>
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => handleSocialLogin('google')}
          className="w-full inline-flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
        >
          <FaGoogle className="mr-2" aria-label="Google" />
          Google 계정으로 로그인
        </button>
        <button
          onClick={() => handleSocialLogin('kakao')}
          className="w-full inline-flex items-center justify-center py-2 px-4 border border-transparent rounded-md shadow-sm bg-[#FEE500] text-sm font-medium text-black hover:bg-[#F8D400]"
        >
          <SiKakaotalk className="mr-2" aria-label="KakaoTalk" />  {/* ✅ 공식 카카오 아이콘 */}
          Kakao 계정으로 로그인
        </button>
      </div>
    </div>
  );
};

export default SocialLoginButtons;
