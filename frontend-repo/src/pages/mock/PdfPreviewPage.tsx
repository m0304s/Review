// src/pages/mock/PdfPreviewPage.tsx
import { useLocation, Link } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function PdfPreviewPage() {
  const location = useLocation();
  // URL의 쿼리 파라미터에서 파일 이름을 가져옵니다. (예: /preview-mock?file=이력서.pdf)
  const fileName = new URLSearchParams(location.search).get('file');

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Header />
      <main className="flex-grow flex items-center justify-center px-4">
        <Card className="w-full max-w-2xl text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            문서 미리보기 (목업)
          </h1>
          <div className="p-8 my-6 bg-gray-50 border-2 border-dashed rounded-lg">
            <p className="text-gray-600">
              이 페이지는 실제 문서 뷰어가 아닙니다.
            </p>
            <p className="mt-2 font-semibold text-lg text-blue-600">
              {fileName || '문서'}
            </p>
            <p className="mt-2 text-gray-600">
              의 미리보기를 시뮬레이션하는 목업 페이지입니다.
            </p>
          </div>
          <Link to="/profile">
            <Button variant="outline">마이페이지로 돌아가기</Button>
          </Link>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
