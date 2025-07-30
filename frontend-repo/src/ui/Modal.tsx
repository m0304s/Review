// src/components/ui/Modal.tsx
import React from 'react';
import { IoClose } from 'react-icons/io5'; // 닫기 아이콘 추가

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string; // title 속성 추가 (선택적)
}

const Modal = ({ isOpen, onClose, children, title }: ModalProps) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center transition-opacity duration-300"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md m-4 transform transition-transform duration-300 scale-95"
        onClick={(e) => e.stopPropagation()} // 모달 컨텐츠 클릭 시 닫히지 않도록 함
      >
        {/* 모달 헤더 */}
        <div className="flex justify-between items-center pb-4 border-b border-gray-200">
          {title && <h2 className="text-xl font-semibold text-gray-800">{title}</h2>}
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close modal"
          >
            <IoClose size={24} />
          </button>
        </div>
        
        {/* 모달 컨텐츠 */}
        <div className="mt-4">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;