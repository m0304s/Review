import Header from '@/shared/layout/Header';
import Footer from '@/shared/layout/Footer';
import LandingPageContent from '@/pages/Landing/components/LandingPageContent';

const LandingPage = () => {
  return (
    <div className="bg-white">
      <Header />
        <main>
          <LandingPageContent />
        </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
