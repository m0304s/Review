// src/components/profile/WithdrawalModal.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { withdrawAPI } from '@/api/auth';
import Modal from '@/ui/Modal';
import Button from '@/ui/Button';

interface WithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WithdrawalModal({ isOpen, onClose }: WithdrawalModalProps) {
  const [apiError, setApiError] = useState<string | null>(null);
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  const { mutate, isPending } = useMutation({
    mutationFn: withdrawAPI,
    onSuccess: () => {
      alert('회원 탈퇴가 완료되었습니다. 이용해주셔서 감사합니다.');
      logout();
      navigate('/');
    },
    onError: (err) => {
      setApiError(err.message);
    }
  });

  const handleClose = () => {
    setApiError(null);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) {
      handleClose();
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    // 사용자에게 마지막 확인을 요청
    if (window.confirm('정말로 탈퇴하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      mutate();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="회원 탈퇴">
      <form onSubmit={handleSubmit}>
        <p className="mb-4 text-gray-600">
          회원 탈퇴 시 모든 면접 기록과 개인 정보가 영구적으로 삭제되며, 복구할 수 없습니다.
        </p>
        <p className="mb-4 font-medium text-gray-800">
          정말로 계속하시겠습니까?
        </p>
        
        {apiError && <p className="text-sm text-red-600 mb-4">오류: {apiError}</p>}

        <div className="flex justify-end space-x-3 mt-6">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isPending}>취소</Button>
          <Button 
            type="submit"
            variant="danger"
            disabled={isPending}
          >
            {isPending ? '처리 중...' : '탈퇴하기'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}