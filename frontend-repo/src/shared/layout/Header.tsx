import { useAuthStore } from '@/shared/store/authStore';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

const Header = ({ onLogoClick }: { onLogoClick?: () => void }) => {
  const { isLoggedIn, logout } = useAuthStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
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
    ${isLandingPage
      ? `fixed top-0 left-0 right-0 z-50 ${isScrolled ? 'bg-white shadow-md' : 'bg-transparent'}`
      : 'relative bg-white shadow-md'
    }
  `;

  const linkColorClasses = isLandingPage && !isScrolled ? 'text-white' : 'text-gray-600';
  const hoverColorClasses = isLandingPage && !isScrolled ? 'hover:text-gray-200' : 'hover:text-blue-600';
  const logoColorClasses = isLandingPage && !isScrolled ? 'text-white' : 'text-blue-600';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleLogoClick = () => {
    if (onLogoClick) {
      onLogoClick();
    } else if (isLandingPage) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className={headerClasses}>
      <div className="flex items-center">
        <Link to="/" onClick={handleLogoClick} className={`text-2xl font-bold ${logoColorClasses}`}>
          Re:View
        </Link>
      </div>
      <div className="flex items-center space-x-10">
        <nav className="hidden md:flex items-center space-x-10">
          <Link to="/interview" className={`${linkColorClasses} ${hoverColorClasses}`}>
            실전 모의면접
          </Link>
          <Link to="/results" className={`${linkColorClasses} ${hoverColorClasses}`}>
            AI 피드백
          </Link>
        </nav>
        <div className="flex items-center space-x-6">
          {isLoggedIn ? (
            <>
              <Link to="/profile" className={`${linkColorClasses} ${hoverColorClasses}`}>
                내 기록
              </Link>
              <button
                onClick={handleLogout}
                className={`px-4 py-2 rounded-md transition-colors duration-300 ${isLandingPage && !isScrolled 
                  ? 'bg-white/20 border border-white hover:bg-white hover:text-gray-900 text-white' 
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
              >
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link to="/auth/login" className={`${linkColorClasses} ${hoverColorClasses}`}>
                로그인
              </Link>
              <Link
                to="/auth/register"
                className={`px-4 py-2 rounded-md transition-colors duration-300 ${isLandingPage && !isScrolled 
                  ? 'bg-white/20 border border-white hover:bg-white hover:text-gray-900 text-white' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'}`}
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