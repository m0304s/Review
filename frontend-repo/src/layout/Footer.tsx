// src/layout/Footer.tsx
import { Link } from 'react-router-dom';
import { FaGithub, FaRegPaperPlane } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* 로고 및 설명 */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-white">Re:View</h2>
            <p className="text-gray-400">AI 기반 개인 맞춤형 코칭으로 완벽한 면접을 준비하세요.</p>
            <div className="flex space-x-4">
              <a href="https://github.com/your-repo" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">
                <span className="sr-only">GitHub</span>
                <FaGithub size={24} />
              </a>
              <a href="https://www.notion.so/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">
                <span className="sr-only">Notion</span>
                <FaRegPaperPlane size={24} />
              </a>
            </div>
          </div>

          {/* 네비게이션 링크 */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Product</h3>
            <ul className="mt-4 space-y-4">
              <li><Link to="/interview" className="text-base text-gray-300 hover:text-white">면접 연습</Link></li>
              <li><Link to="/results" className="text-base text-gray-300 hover:text-white">결과 분석</Link></li>
              <li><Link to="/guide" className="text-base text-gray-300 hover:text-white">이용 가이드</Link></li>
            </ul>
          </div>

          {/* 회사 관련 링크 */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Company</h3>
            <ul className="mt-4 space-y-4">
              <li><a href="#" className="text-base text-gray-300 hover:text-white">About Us</a></li>
              <li><a href="#" className="text-base text-gray-300 hover:text-white">Contact</a></li>
            </ul>
          </div>

          {/* 법적 고지 링크 */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Legal</h3>
            <ul className="mt-4 space-y-4">
              <li><a href="#" className="text-base text-gray-300 hover:text-white">이용약관</a></li>
              <li><a href="#" className="text-base text-gray-300 hover:text-white">개인정보처리방침</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-gray-800 pt-8">
          <p className="text-base text-gray-400 text-center">&copy; {new Date().getFullYear()} Re:View. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
