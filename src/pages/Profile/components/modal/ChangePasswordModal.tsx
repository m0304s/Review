// src/components/profile/ChangePasswordModal.tsx
import { useState, useEffect, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { changePasswordAPI } from '@/shared/api/auth';
import Modal from '@/shared/components/Modal';
import Button from '@/shared/components/Button';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChangePasswordModal({ isOpen, onClose }: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleClose = useCallback(() => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    onClose();
  }, [onClose]);

  const { mutate, isPending } = useMutation({
    mutationFn: changePasswordAPI,
    onSuccess: () => {
      alert('비밀번호가 성공적으로 변경되었습니다.');
      handleClose();
    },
    onError: (err) => {
      // API 에러 타입이 지정되어 있다면 더 구체적으로 타입을 지정할 수 있습니다.
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('알 수 없는 오류가 발생했습니다.');
      }
    }
  });

  useEffect(() => {
    if (!isOpen) {
      // 모달이 닫힐 때 상태를 초기화합니다.
      handleClose();
    }
  }, [isOpen, handleClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError('새 비밀번호가 일치하지 않습니다.');
      return;
    }
    if (newPassword.length < 6) {
      setError('새 비밀번호는 6자 이상이어야 합니다.');
      return;
    }
    
    mutate({ currentPassword, newPassword });
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="비밀번호 변경">
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">현재 비밀번호</label>
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">새 비밀번호</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">새 비밀번호 확인</label>
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" required />
          </div>
        </div>
        <div className="flex justify-end space-x-3 pt-2">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isPending}>취소</Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? '변경 중...' : '변경하기'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
