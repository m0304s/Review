// src/components/layout/Header.tsx
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useState, useEffect } from 'react';

const Header = () => {
  const { isLoggedIn, logout } = useAuthStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    if (isLandingPage) {
      window.addEventListener('scroll', handleScroll);
      handleScroll();
      return () => window.removeEventListener('scroll', handleScroll);
    } else {
      setIsScrolled(false);
    }
  }, [isLandingPage]);

  const headerClasses = `
    h-16 flex items-center justify-between px-6 transition-all duration-300 ease-in-out
    ${
      isLandingPage
        ? `fixed top-0 left-0 right-0 z-50 ${isScrolled ? 'bg-white shadow-md' : 'bg-transparent'}`
        : 'relative bg-white shadow-md'
    }
  `;

  const linkColorClasses =
    isLandingPage && !isScrolled ? 'text-white' : 'text-gray-600';
  const hoverColorClasses =
    isLandingPage && !isScrolled
      ? 'hover:text-gray-200'
      : 'hover:text-blue-600';
  const logoColorClasses =
    isLandingPage && !isScrolled ? 'text-white' : 'text-blue-600';

  return (
    <header className={headerClasses}>
      <div className="flex items-center">
        <Link to="/" className={`text-2xl font-bold ${logoColorClasses}`}>
          Re:View
        </Link>
      </div>
      <div className="flex items-center space-x-6">
        <nav className="hidden md:flex items-center space-x-6">
          <Link
            to="/interview"
            className={`${linkColorClasses} ${hoverColorClasses}`}
          >
            AI 면접
          </Link>
          <Link
            to="/results"
            className={`${linkColorClasses} ${hoverColorClasses}`}
          >
            결과 분석
          </Link>
        </nav>
        <div className="flex items-center space-x-4">
          {isLoggedIn ? (
            <>
              <Link
                to="/profile"
                className={`${linkColorClasses} ${hoverColorClasses}`}
              >
                마이페이지
              </Link>
              <button
                onClick={logout}
                className={`px-4 py-2 rounded-md transition-colors duration-300 ${
                  isLandingPage && !isScrolled
                    ? 'bg-white/20 border border-white hover:bg-white hover:text-gray-900 text-white'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link
                to="/auth/login"
                className={`${linkColorClasses} ${hoverColorClasses}`}
              >
                로그인
              </Link>
              <Link
                to="/auth/register"
                className={`px-4 py-2 rounded-md transition-colors duration-300 ${
                  isLandingPage && !isScrolled
                    ? 'bg-white/20 border border-white hover:bg-white hover:text-gray-900 text-white'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                회원가입
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
