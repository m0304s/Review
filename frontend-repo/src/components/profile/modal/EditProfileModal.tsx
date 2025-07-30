// src/components/profile/EditProfileModal.tsx
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import Modal from '@/ui/Modal';
import Button from '@/ui/Button';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function EditProfileModal({ isOpen, onClose }: EditProfileModalProps) {
  const { user, token, login } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  // API 연동 코드와 상태는 삭제
  // const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  // 저장 버튼 동작을 임시로 비활성화 또는 나중에 새 API로 연결
  const handleSubmit = () => {
    alert('API 기능이 비활성화되어 있습니다.');
    // 또는: onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h2 className="text-xl font-bold mb-4">회원 정보 수정</h2>
      {/* {apiError && <p className="text-sm text-red-600 mb-4">오류: {apiError}</p>} */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">이름</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">이메일</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
      </div>
      <div className="flex justify-end space-x-3 mt-6">
        <Button variant="outline" onClick={onClose}>취소</Button>
        <Button onClick={handleSubmit}>
          저장하기
        </Button>
      </div>
    </Modal>
  );
}
