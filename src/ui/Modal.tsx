// src/components/ui/Modal.tsx
import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
}

const Modal = ({ isOpen, onClose, children, title }: ModalProps) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md m-4"
        onClick={(e) => e.stopPropagation()} // 모달 컨텐츠 클릭 시 닫히지 않도록 함
      >
        {title && (
          <div className="mb-4">
            <h2 className="text-xl font-bold">{title}</h2>
            <hr className="mt-2" />
          </div>
        )}
        {children}
      </div>
    </div>
  );
};

export default Modal;
