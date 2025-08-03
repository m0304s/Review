import { useEffect } from 'react';
import Header from '@/layout/Header';
import Footer from '@/layout/Footer';
import LandingPageContent from '@/components/landing/LandingPageContent';

const LandingPage = () => {
  useEffect(() => {
    // 랜딩 페이지가 마운트될 때 body 스크롤을 숨김
    document.body.style.overflow = 'hidden';
    // 컴포넌트가 언마운트될 때 원래대로 복원
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []); // 빈 배열을 전달하여 마운트/언마운트 시에만 실행

  return (
    <div className="bg-white h-screen overflow-y-scroll snap-y snap-mandatory">
      <Header />
      <main>
        <LandingPageContent />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
