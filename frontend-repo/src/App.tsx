import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import ProfilePage from "./pages/ProfilePage";
// 인증 관련 페이지 import
import LoginPage from "@/pages/LoginPage";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import RegisterPage from "@/pages/RegisterPage"; // 추후 구현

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
        
        {/* 필요시 404 NotFound 등 추가 */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
