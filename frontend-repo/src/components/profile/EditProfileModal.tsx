// src/components/profile/EditProfileModal.tsx
import { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { updateProfileAPI } from '@/api/auth';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function EditProfileModal({
  isOpen,
  onClose,
}: EditProfileModalProps) {
  const { user, token, login } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const { mutate, isPending } = useMutation({
    mutationFn: updateProfileAPI,
    onSuccess: (data) => {
      if (data.user && token) {
        login(data.user, token);
      }
      alert('회원 정보가 성공적으로 수정되었습니다.');
      onClose();
    },
    onError: (err) => {
      setApiError(err.message);
    },
  });

  const handleSubmit = () => {
    setApiError(null);
    mutate({ name, email });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h2 className="text-xl font-bold mb-4">회원 정보 수정</h2>
      {apiError && (
        <p className="text-sm text-red-600 mb-4">오류: {apiError}</p>
      )}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            이름
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            이메일
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
      </div>
      <div className="flex justify-end space-x-3 mt-6">
        <Button variant="outline" onClick={onClose}>
          취소
        </Button>
        <Button onClick={handleSubmit} disabled={isPending}>
          {isPending ? '저장 중...' : '저장하기'}
        </Button>
      </div>
    </Modal>
  );
}
