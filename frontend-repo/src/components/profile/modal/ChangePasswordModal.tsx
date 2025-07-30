// src/components/profile/ChangePasswordModal.tsx
import { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { changePasswordAPI } from '@/api/auth';
import Modal from '@/ui/Modal';
import Button from '@/ui/Button';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChangePasswordModal({ isOpen, onClose }: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { mutate, isPending } = useMutation({
    mutationFn: changePasswordAPI,
    onSuccess: () => {
      alert('비밀번호가 성공적으로 변경되었습니다.');
      handleClose();
    },
    onError: (err) => {
      setError(err.message);
    }
  });

  const handleClose = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) {
      handleClose();
    }
  }, [isOpen]);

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
      <form onSubmit={handleSubmit}>
        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">현재 비밀번호</label>
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">새 비밀번호</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">새 비밀번호 확인</label>
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md" required />
          </div>
        </div>
        <div className="flex justify-end space-x-3 mt-6">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isPending}>취소</Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? '변경 중...' : '변경하기'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}