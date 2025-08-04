import { useAuthStore } from '@/shared/store/authStore';
import { Link, useLocation } from 'react-router-dom';
import Button from '@/shared/components/Button';
import LinkButton from '@/shared/components/LinkButton';

interface HeaderProps {
  theme?: 'light' | 'dark';
}

const Header = ({ theme = 'light' }: HeaderProps) => {
  const { isLoggedIn, logout } = useAuthStore();
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  const isDarkTheme = isLandingPage && theme === 'dark';

  const headerClasses = `
    h-16 flex items-center justify-between px-6 transition-all duration-300 ease-in-out
    ${isLandingPage
      ? `fixed top-0 left-0 right-0 z-50 ${isDarkTheme ? 'bg-transparent' : 'bg-white shadow-md'}`
      : 'relative bg-white shadow-md'
    }
  `;

  const linkColorClasses = isDarkTheme ? 'text-white' : 'text-gray-600';
  const hoverColorClasses = isDarkTheme ? 'hover:text-gray-200' : 'hover:text-blue-600';
  const logoColorClasses = isDarkTheme ? 'text-white' : 'text-blue-600';

  return (
    <header className={headerClasses}>
      <div className="flex items-center">
        <Link to="/" className={`text-2xl font-bold ${logoColorClasses}`}>
          Re:View
        </Link>
      </div>
      <div className="flex items-center space-x-6">
        <nav className="hidden md:flex items-center space-x-6">
          <Link to="/interview" className={`${linkColorClasses} ${hoverColorClasses}`}>
            AI 면접
          </Link>
          <Link to="/results" className={`${linkColorClasses} ${hoverColorClasses}`}>
            결과 분석
          </Link>
        </nav>
        <div className="flex items-center space-x-4">
          {isLoggedIn ? (
            <>
              <Link to="/profile" className={`${linkColorClasses} ${hoverColorClasses}`}>
                마이페이지
              </Link>
              <Button
                onClick={logout}
                size="sm"
                variant={isDarkTheme ? 'outline' : 'primary'}
                className={isDarkTheme ? 'border-white text-white hover:bg-white hover:text-gray-900' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}
              >
                로그아웃
              </Button>
            </>
          ) : (
            <>
              <Link to="/auth/login" className={`${linkColorClasses} ${hoverColorClasses}`}>
                로그인
              </Link>
              <LinkButton
                to="/auth/register"
                size="sm"
                variant={isDarkTheme ? 'outline' : 'primary'}
                className={isDarkTheme ? 'border-white text-white hover:bg-white hover:text-gray-900' : ''}
              >
                회원가입
              </LinkButton>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;