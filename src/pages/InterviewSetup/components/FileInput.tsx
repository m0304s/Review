// src/pages/InterviewSetup/components/FileInput.tsx
'use client';

import type { ChangeEvent } from 'react';
import { UploadCloud, FileText, X } from 'lucide-react';

const FileInput = ({ label, file, onFileChange, onFileRemove, accept }: {
  label: string;
  file: File | null;
  onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onFileRemove: () => void;
  accept: string;
}) => (
  <div>
    <h4 className="text-sm font-medium text-gray-700 mb-2">{label}</h4>
    <div className="p-4 border-2 border-dashed border-gray-200 rounded-lg bg-white hover:border-blue-400 transition-colors">
      {!file ? (
        <label className="w-full flex flex-col items-center justify-center px-4 py-6 text-gray-500 cursor-pointer">
          <UploadCloud className="w-8 h-8 mb-2" />
          <span className="text-sm leading-normal">파일을 드래그하거나 클릭</span>
          <input type='file' className="hidden" accept={accept} onChange={onFileChange} />
        </label>
      ) : (
        <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
          <div className="flex items-center space-x-3 overflow-hidden">
            <FileText className="w-5 h-5 text-gray-500 flex-shrink-0" />
            <span className="text-sm text-gray-800 font-medium truncate">{file.name}</span>
          </div>
          <button onClick={onFileRemove} className="text-gray-500 hover:text-red-600 flex-shrink-0 ml-2 p-1 rounded-full hover:bg-red-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  </div>
);

export default FileInput;