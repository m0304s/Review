'use client';

import Button from '@/shared/components/Button';

export default function ResultActions() {
  return (
    <div className="mt-8 flex justify-center space-x-4">
      <Button asLink href="/results" variant="outline">
        목록으로 돌아가기
      </Button>
      <Button asLink href="/interview">
        새로운 면접 시작하기
      </Button>
    </div>
  );
}
