// src/components/layout/Footer.tsx
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center text-center md:text-left">
          <div className="mb-4 md:mb-0">
            <span className="text-xl font-bold">Re:View</span>
            <p className="text-gray-400 text-sm mt-2">AI 면접, 합격의 지름길</p>
          </div>
          <div className="flex space-x-6">
            <Link to="/interview" className="hover:text-gray-300">
              면접보기
            </Link>
            <Link to="/results" className="hover:text-gray-300">
              결과보기
            </Link>
            <Link to="/profile" className="hover:text-gray-300">
              프로필
            </Link>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-6 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} Re:View. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
