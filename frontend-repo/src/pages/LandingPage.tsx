import Header from '@/layout/Header';
import Footer from '@/layout/Footer';
import LandingPageContent from '@/components/landing/LandingPageContent';

const LandingPage = () => {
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
