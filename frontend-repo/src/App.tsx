import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useAuthStore } from "@/shared/store/authStore";
import { refreshTokenAPI } from "@/shared/api/auth";
import LandingPage from "./pages/Landing/LandingPage";
import ProfilePage from "./pages/Profile/ProfilePage";
// 인증 관련 페이지 import
import LoginPage from "@/pages/Login/LoginPage";
import ForgotPasswordPage from "@/pages/ForgotPassword/ForgotPasswordPage";
import RegisterPage from "@/pages/Register/RegisterPage"; // 추후 구현
import OAuthCallbackPage from "@/pages/OAuthCallback/OAuthCallbackPage";
// 면접 준비 플로우 페이지 import
import InterviewSetupPage from "@/pages/InterviewSetup/InterviewSetupPage";
import InterviewSessionPage from "@/pages/InterviewSession/InterviewSessionPage";
import InterviewGuidePage from "./pages/InterviewGuide/InterviewGuidePage";
// 결과 관련 페이지 import
import ResultsListPage from "@/pages/ResultsList/ResultsListPage"; // 결과 목록 페이지
import ResultDetailPage from "@/pages/ResultDetail/ResultDetailPage"; // 결과 상세 페이지
//  404 NotFound 페이지 import
import NotFoundPage from "@/pages/NotFound/NotFoundPage";

function App() {
  const { isLoggedIn, accessToken, refreshAccessToken, logout } = useAuthStore();
  
  useEffect(() => {
    // 로그인 상태이지만 토큰이 없는 경우 토큰 갱신 시도
    if (isLoggedIn && !accessToken) {
      console.log('Attempting to refresh token on app startup...');
      console.log('All cookies:', document.cookie);
      refreshTokenAPI()
        .then((response) => {
          const newAccessToken = response.result.accessToken;
          refreshAccessToken(newAccessToken);
          console.log('Token refreshed successfully on startup');
        })
        .catch((error) => {
          console.error('Token refresh failed on startup:', error);
          // Refresh token도 만료된 경우 로그아웃 처리
          logout();
        });
    }
  }, [isLoggedIn, accessToken, refreshAccessToken, logout]);

  return (
    <BrowserRouter>
      <Routes>
        {/* 메인 및 프로필 */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/profile" element={<ProfilePage />} />

        {/* 인증(회원가입/로그인/비번찾기 등) */}
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/auth/register" element={<RegisterPage />} /> {/* 추후 파일 연결 */}
        <Route path="/auth/callback" element={<OAuthCallbackPage />} />
        
        {/* OAuth2 authorization 경로 */}
        <Route path="/oauth2/authorization/google" element={<div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="text-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div><h2 className="mt-6 text-2xl font-bold text-gray-900">구글 로그인 처리 중...</h2><p className="mt-2 text-sm text-gray-600">잠시만 기다려주세요.</p></div></div>} />

        {/* 면접 준비 (면접 유형/서류 업로드 등) */}
        <Route path="/interview" element={<InterviewSetupPage />} />
        <Route path="/interview/guide" element={<InterviewGuidePage />} />
        <Route path="/interview/session" element={<InterviewSessionPage />} />
        
        {/* 결과(Results) 관련 라우트 */}
        <Route path="/results" element={<ResultsListPage />} />
        <Route path="/results/:id" element={<ResultDetailPage />} />

        {/* 필요시 404 NotFound 등 추가 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
