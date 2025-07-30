// src/components/profile/WithdrawalModal.tsx
import { useState, useEffect, useCallback } from 'react';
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

  const handleClose = useCallback(() => {
    setApiError(null);
    onClose();
  }, [onClose]);

  const { mutate, isPending } = useMutation({
    mutationFn: withdrawAPI,
    onSuccess: () => {
      alert('회원 탈퇴가 완료되었습니다. 이용해주셔서 감사합니다.');
      logout();
      navigate('/');
    },
    onError: (err) => {
      if (err instanceof Error) {
        setApiError(err.message);
      } else {
        setApiError('알 수 없는 오류가 발생했습니다.');
      }
    }
  });

  useEffect(() => {
    if (!isOpen) {
      handleClose();
    }
  }, [isOpen, handleClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    mutate();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="회원 탈퇴">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            회원 탈퇴 시 모든 면접 기록과 개인 정보가 영구적으로 삭제되며, 복구할 수 없습니다.
          </p>
          <p className="font-medium text-gray-800">
            정말로 계속하시겠습니까?
          </p>
        </div>
        
        {apiError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-700">{apiError}</p>
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-2">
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
