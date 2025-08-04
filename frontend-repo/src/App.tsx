import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import ProfilePage from "./pages/ProfilePage";
// 인증 관련 페이지 import
import LoginPage from "@/pages/LoginPage";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import RegisterPage from "@/pages/RegisterPage"; // 추후 구현
import OAuthCallbackPage from "@/pages/OAuthCallbackPage";
// 면접 준비 플로우 페이지 import
import InterviewSetupPage from "@/pages/InterviewSetupPage";
import InterviewSessionPage from "@/pages/InterviewSessionPage";
import InterviewGuidePage from "./pages/InterviewGuidePage";
// 결과 관련 페이지 import
import ResultsListPage from "@/pages/ResultsListPage"; // 결과 목록 페이지
import ResultDetailPage from "@/pages/ResultDetailPage"; // 결과 상세 페이지
//  404 NotFound 페이지 import
import NotFoundPage from "@/pages/NotFoundPage";

function App() {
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
        <Route path="/auth/callback" element={
          (() => {
            const targetUrl = `https://i13e206.p.ssafy.io/auth/callback${window.location.search}`;
            window.location.href = targetUrl;
            return (
              <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                  <h2 className="mt-6 text-2xl font-bold text-gray-900">인증 처리 중...</h2>
                  <p className="mt-2 text-sm text-gray-600">리다이렉트 중입니다...</p>
                </div>
              </div>
            );
          })()
        } />
        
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
