// layout/PageLayout.tsx
import Header from './Header';
import Footer from './Footer';

interface Props {
  children: React.ReactNode;
  bg?: string;
  withFooter?: boolean;
}

export default function PageLayout({ children, bg = 'bg-white', withFooter = false }: Props) {
  return (
    <div className={`min-h-screen ${bg} flex flex-col`}>
      <Header />
      <main className="flex-grow px-4 py-6">{children}</main>
      {withFooter && <Footer />}
    </div>
  );
}
