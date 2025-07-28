'use client';

import { useState, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

// --- Helper Components ---

const FileInput = ({
  label,
  file,
  onFileChange,
  onFileRemove,
  accept,
  isRequired,
}: {
  label: string;
  file: File | null;
  onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onFileRemove: () => void;
  accept: string;
  isRequired?: boolean;
}) => (
  <div className="p-4 border rounded-lg bg-white">
    <h4 className="font-semibold text-gray-800 mb-2">
      {label}
      {isRequired && <span className="text-red-500 ml-1">*</span>}
    </h4>
    {!file ? (
      <label className="w-full flex justify-center px-4 py-6 bg-gray-50 text-blue-500 rounded-lg shadow-sm tracking-wide uppercase border border-blue-200 cursor-pointer hover:bg-blue-100 hover:text-blue-600">
        <i className="ri-upload-cloud-2-line text-2xl"></i>
        <span className="ml-2 text-base leading-normal">파일 선택</span>
        <input
          type="file"
          className="hidden"
          accept={accept}
          onChange={onFileChange}
        />
      </label>
    ) : (
      <div className="flex items-center justify-between bg-gray-100 p-3 rounded-lg">
        <div className="flex items-center space-x-2 overflow-hidden">
          <i className="ri-file-pdf-line text-red-500 text-xl flex-shrink-0"></i>
          <span className="text-sm text-gray-700 truncate">{file.name}</span>
        </div>
        <button
          onClick={onFileRemove}
          className="text-gray-500 hover:text-red-600 flex-shrink-0 ml-2"
        >
          <i className="ri-close-line"></i>
        </button>
      </div>
    )}
  </div>
);

const Step = ({
  title,
  number,
  children,
}: {
  title: string;
  number: number;
  children: React.ReactNode;
}) => (
  <div>
    <h3 className="text-lg font-semibold text-gray-900 mb-4">
      <span className="bg-blue-600 text-white rounded-full w-6 h-6 inline-flex items-center justify-center mr-2">
        {number}
      </span>
      {title}
    </h3>
    <div className="pl-8">{children}</div>
  </div>
);

// --- Main Component ---

const interviewTypes = [
  { id: 'behavioral', name: '인성 면접' },
  { id: 'tech', name: '직무 면접' },
  { id: 'presentation', name: 'PT 면접' },
];
const mockCompanies = ['네이버', '카카오', '라인', '쿠팡', '토스'];
const mockJobs = [
  '프론트엔드 개발자',
  '백엔드 개발자',
  '데브옵스 엔지니어',
  '데이터 분석가',
  'iOS 개발자',
];

export default function InterviewTypeSelector() {
  const [selectedType, setSelectedType] = useState('');
  const [job, setJob] = useState('');
  const [company, setCompany] = useState('');
  const [application, setApplication] = useState<File | null>(null);
  const [portfolio, setPortfolio] = useState<File | null>(null);
  const [questionCount, setQuestionCount] = useState(5);
  const [showStartModal, setShowStartModal] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const navigate = useNavigate();

  const isReadyToStart = !!(selectedType && company && job);

  const handleFileChange =
    (setter: (file: File | null) => void) =>
    (e: ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        setter(e.target.files[0]);
      }
    };

  const handleStart = () => setShowStartModal(true);
  const handleConfirmStart = () => {
    setShowStartModal(false);
    setShowQuestionModal(true);
  };
  const handleConfirmQuestionCount = () => {
    setShowQuestionModal(false);
    navigate(
      `/interview/guide?type=${selectedType}&job=${job}&company=${company}&count=${questionCount}`,
    );
  };

  return (
    <>
      <Card>
        <div className="space-y-8">
          <Step title="면접 유형 선택" number={1}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {interviewTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={`p-4 rounded-lg border-2 text-center transition-colors ${selectedType === type.id ? 'border-blue-600 bg-blue-50' : 'border-gray-300 hover:border-blue-500'}`}
                >
                  {type.name}
                </button>
              ))}
            </div>
          </Step>

          {selectedType && (
            <Step title="상세 정보 입력" number={2}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                <select
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">기업 선택 *</option>
                  {mockCompanies.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={job}
                  onChange={(e) => setJob(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">직무 선택 *</option>
                  {mockJobs.map((j) => (
                    <option key={j} value={j}>
                      {j}
                    </option>
                  ))}
                </select>
              </div>
            </Step>
          )}

          {selectedType && company && job && (
            <Step title="서류 업로드 (선택)" number={3}>
              <div className="space-y-4 animate-fade-in">
                <FileInput
                  label="지원서"
                  file={application}
                  onFileChange={handleFileChange(setApplication)}
                  onFileRemove={() => setApplication(null)}
                  accept=".pdf"
                />
                <FileInput
                  label="포트폴리오"
                  file={portfolio}
                  onFileChange={handleFileChange(setPortfolio)}
                  onFileRemove={() => setPortfolio(null)}
                  accept=".pdf"
                />
              </div>
            </Step>
          )}

          <div className="text-center pt-4">
            <Button onClick={handleStart} disabled={!isReadyToStart}>
              면접 준비하기
            </Button>
            {!isReadyToStart && (
              <p className="text-sm text-gray-500 mt-2">
                면접 유형, 기업, 직무를 모두 선택해주세요.
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Modals */}
      <Modal isOpen={showStartModal} onClose={() => setShowStartModal(false)}>
        <h2 className="text-xl font-bold mb-4">면접 시작하기</h2>
        <p className="mb-6">선택한 정보로 면접을 시작합니다. 준비되었나요?</p>
        <div className="flex justify-end space-x-3">
          <Button variant="outline" onClick={() => setShowStartModal(false)}>
            취소
          </Button>
          <Button onClick={handleConfirmStart}>시작</Button>
        </div>
      </Modal>

      <Modal
        isOpen={showQuestionModal}
        onClose={() => setShowQuestionModal(false)}
      >
        <h2 className="text-xl font-bold mb-4">질문 개수 선택</h2>
        <p className="mb-6">진행할 질문 개수를 슬라이더로 조절해주세요.</p>
        <div className="px-4">
          <div className="flex items-center justify-center space-x-4 mb-4">
            <span className="text-lg font-bold text-blue-600">
              {questionCount}개
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>1개</span>
            <span>10개</span>
          </div>
        </div>
        <div className="flex justify-end mt-8">
          <Button onClick={handleConfirmQuestionCount}>확인</Button>
        </div>
      </Modal>
    </>
  );
}
