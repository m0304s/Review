'use client';

import { useInterviewFlow } from '@/pages/InterviewSession/hooks/useInterviewFlow';
import ProgressBar from './ProgressBar';
import CompletionScreen from './CompletionScreen';
import PTInterviewLayout from './PTInterviewLayout';
import SetFeedbackModal from './SetFeedbackModal';
import UserVideo from './UserVideo';
import Modal from '@/shared/components/Modal';
import Button from '@/shared/components/Button';
import { motion } from 'framer-motion';
import { Video, Loader, Timer, LogOut } from 'lucide-react';

const InterviewerPanel = ({ question, time }: { question: string; time: number }) => {
  const minutes = Math.floor(time / 60);
  const seconds = time % 60;
  return (
    <div className="w-full h-full bg-white rounded-2xl p-8 flex flex-col justify-center items-center text-center shadow-lg border border-gray-200">
      <div className="mb-8">
        <p className="text-lg text-gray-600 mb-2">현재 질문</p>
        <p className="text-3xl font-semibold text-gray-800">{question}</p>
      </div>
      <div>
        <Timer className="w-16 h-16 mx-auto text-blue-500 mb-4" />
        <p className="text-5xl font-bold tracking-tighter text-gray-800">
          {`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`}
        </p>
        <p className="text-sm text-gray-500">남은 답변 시간</p>
      </div>
    </div>
  );
};

interface InterviewSessionProps {
  interviewType: string;
  sessionId: string;
  initialAttemptIds?: string[];
}

export default function InterviewSession({ interviewType, sessionId, initialAttemptIds }: InterviewSessionProps) {
  const { 
    state, 
    publisher, 
    subscribers, 
    isStoppingRecording,
    handleNextQuestion, 
    confirmEndInterview,
    handleEndInterviewClick,
    handleCloseConfirmModal,
    handleCloseFeedbackModal,
    handleRetrySet,
    handleNextSet,
  } = useInterviewFlow({
    interviewType,
    sessionId,
    initialAttemptIds,
  });

  const {
    step,
    questions,
    currentQuestionIndex,
    remainingTime,
    resultId,
    isConfirmingEnd,
    showSetFeedback,
    setAnswerAttempts,
    totalSets,
    answerAttemptIds,
  } = state;

  if (interviewType === 'presentation') return <PTInterviewLayout />;
  
  if (step === 'complete') {
    return <CompletionScreen resultId={resultId} interviewType={interviewType} answerAttemptIds={answerAttemptIds} />;
  }

  const renderContent = () => {
    if (step === 'loading' || questions.length === 0) {
      return (
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto mb-4" />
          <p className="text-lg mb-2">면접 준비 중...</p>
        </div>
      );
    }

    const currentQuestion = questions[currentQuestionIndex];

    return (
      <div className="w-full h-full grid md:grid-cols-2 gap-8">
        <div className="flex flex-col">
          <div className="flex-grow">
            <div className="mb-4">
              <h3 className="text-sm text-gray-400 mb-2">내 카메라</h3>
              {publisher ? (
                <div className="relative w-full h-64 rounded-lg overflow-hidden shadow-lg border border-white/20 bg-gray-800">
                  <UserVideo streamManager={publisher} className="w-full h-full" />
                </div>
              ) : (
                <div className="relative w-full h-64 rounded-lg overflow-hidden shadow-lg border border-white/20 bg-gray-800 flex items-center justify-center">
                  <div className="text-center text-gray-400">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                    <p>카메라 초기화 중...</p>
                  </div>
                </div>
              )}
            </div>
            {subscribers.map((sub) => (
              <div key={sub.stream.streamId} className="hidden">
                <UserVideo streamManager={sub} />
              </div>
            ))}
          </div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 grid grid-cols-2 gap-4">
            <button
              onClick={handleNextQuestion}
              disabled={isStoppingRecording}
              className="w-full bg-blue-600 text-white h-14 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center disabled:bg-gray-500"
            >
              {isStoppingRecording ? <Loader className="animate-spin mr-2" /> : <Video className="mr-2" />}
              다음 질문으로
            </button>
            <button
              onClick={handleEndInterviewClick}
              className="w-full bg-red-600 text-white h-14 rounded-lg text-lg font-semibold hover:bg-red-700 transition-colors flex items-center justify-center"
            >
              <LogOut className="mr-2" /> 면접 종료
            </button>
          </motion.div>
        </div>
        <div className="relative">
          {currentQuestion.kind === 'follow' && (
            <span className="absolute -top-3 left-0 text-xs px-2 py-1 rounded bg-yellow-600/20 text-yellow-300">
              꼬리질문 {currentQuestion.followIndex}
            </span>
          )}
          <InterviewerPanel question={currentQuestion.question} time={remainingTime} />
        </div>
      </div>
    );
  };

  const currentSetAttempts = showSetFeedback !== null ? setAnswerAttempts[showSetFeedback] : [];
  const isLastSet = showSetFeedback !== null && showSetFeedback >= totalSets - 1;

  return (
    <>
      <div className="w-full h-screen bg-gray-100 text-gray-800 p-8 flex flex-col">
        <header className="w-full max-w-7xl mx-auto">
          <ProgressBar currentStep={currentQuestionIndex + 1} totalSteps={questions.length || 1} />
        </header>
        <main className="flex-grow flex items-center justify-center max-w-7xl mx-auto w-full">{renderContent()}</main>
      </div>
      <Modal
        isOpen={isConfirmingEnd}
        onClose={handleCloseConfirmModal}
        title="면접 종료 확인"
      >
        <p className="text-gray-600 mb-6">정말로 면접을 종료하시겠습니까? 종료 후에는 되돌릴 수 없습니다.</p>
        <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={handleCloseConfirmModal}>취소</Button>
            <Button variant="danger" onClick={confirmEndInterview}>종료</Button>
        </div>
      </Modal>

      <SetFeedbackModal
        isOpen={showSetFeedback !== null}
        onClose={handleCloseFeedbackModal}
        setIndex={showSetFeedback || 0}
        answerAttemptIds={currentSetAttempts}
        onNextSet={handleNextSet}
        onRetrySet={handleRetrySet}
        isLastSet={isLastSet}
      />
    </>
  );
}
