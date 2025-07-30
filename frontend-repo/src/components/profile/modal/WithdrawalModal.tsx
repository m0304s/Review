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
  const [password, setPassword] = useState('');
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
    setPassword('');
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
    if (!password) {
      setApiError('비밀번호를 입력해주세요.');
      return;
    }
    mutate(password);
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="회원 탈퇴">
      <form onSubmit={handleSubmit}>
        <p className="mb-4 text-gray-600">
          정말로 탈퇴하시겠습니까? 탈퇴 시 모든 면접 기록과 개인 정보가 영구적으로 삭제되며, 복구할 수 없습니다.
        </p>
        <p className="mb-4 text-gray-600">
          계속하시려면, 계정 확인을 위해 비밀번호를 입력해주세요.
        </p>
        
        {apiError && <p className="text-sm text-red-600 mb-4">오류: {apiError}</p>}

        <div>
          <label className="block text-sm font-medium text-gray-700">비밀번호 확인</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm"
            required
          />
        </div>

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