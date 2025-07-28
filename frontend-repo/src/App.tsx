// src/App.tsx
import { Suspense, lazy } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

// 페이지 컴포넌트를 React.lazy를 사용하여 동적으로 import 합니다.
const LandingPage = lazy(() => import('./pages/LandingPage'));
const InterviewPage = lazy(() => import('./pages/interview/InterviewPage'));
const InterviewGuidePage = lazy(
  () => import('./pages/interview/InterviewGuidePage'),
);
const InterviewSessionPage = lazy(
  () => import('./pages/interview/InterviewSessionPage'),
);
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(
  () => import('./pages/auth/ForgotPasswordPage'),
);
const ResultsListPage = lazy(() => import('./pages/results/ResultsListPage'));
const ResultDetailPage = lazy(() => import('./pages/results/ResultDetailPage'));
const ProfilePage = lazy(() => import('./pages/profile/ProfilePage'));
const PdfPreviewPage = lazy(() => import('./pages/mock/PdfPreviewPage'));

// 로딩 중에 보여줄 간단한 폴백 컴포넌트
const PageLoader = () => (
  <div className="flex justify-center items-center h-screen">
    <p className="text-xl text-gray-600">페이지를 불러오는 중...</p>
  </div>
);

const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/interview', element: <InterviewPage /> },
  { path: '/interview/guide', element: <InterviewGuidePage /> },
  { path: '/interview/session', element: <InterviewSessionPage /> },
  { path: '/auth/login', element: <LoginPage /> },
  { path: '/auth/register', element: <RegisterPage /> },
  { path: '/auth/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/results', element: <ResultsListPage /> },
  { path: '/results/:id', element: <ResultDetailPage /> },
  { path: '/profile', element: <ProfilePage /> },
  { path: '/preview-mock', element: <PdfPreviewPage /> },
]);

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <RouterProvider router={router} />
    </Suspense>
  );
}

export default App;
