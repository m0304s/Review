
import { useEffect, useReducer, useRef, useCallback } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';

import { interviewReducer, initialState } from '@/pages/InterviewSession/state/interviewState';
import { expandQuestions, toFullQs } from '@/pages/InterviewSession/utils/questionUtils';
import { useOpenVidu } from '@/pages/InterviewSession/hooks/useOpenVidu';
import { useInterviewSocket } from '@/pages/InterviewSession/hooks/useInterviewSocket';
import { getFeedbackAPI } from '@/shared/api/results';
import { startRecording, stopRecording } from '@/pages/InterviewSession/api/interview';
import apiClient from '@/shared/api/client';

interface UseInterviewFlowProps {
  interviewType: string;
  sessionId: string;
  initialAttemptIds?: string[];
}

export function useInterviewFlow({ sessionId, initialAttemptIds = [] }: UseInterviewFlowProps) {
  const [state, dispatch] = useReducer(interviewReducer, initialState);
  const { session, publisher, subscribers, joinSession, leaveSession } = useOpenVidu(sessionId, 'user');
  
  const handleAnalysisResult = useCallback((answerAttemptId: string) => {
    dispatch({ type: 'ADD_ANSWER_ATTEMPT_ID', payload: answerAttemptId });
  }, []);

  const { isConnected, connect, disconnect, publish } = useInterviewSocket({
    onAnalysisResult: handleAnalysisResult,
  });

  const startInterview = useCallback((totalQuestions: number) => {
    publish('/app/interview/start', { totalQuestions });
  }, [publish]);

  const completeQuestion = useCallback(() => {
    publish('/app/question/complete', {});
  }, [publish]);

  const endInterview = useCallback(() => {
    publish('/app/interview/end', {});
    disconnect();
  }, [publish, disconnect]);
  
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const isRetryMode = initialAttemptIds.length > 0;
  const generatedNextRef = useRef(false);
  const generateInFlightRef = useRef(false);
  const recordingStartedRef = useRef<{[key: string]: boolean}>({});

  // --- API Mutations ---
  const startRecordingMutation = useMutation({
    mutationFn: (variables: { interviewId: string }) => startRecording(variables.interviewId),
    onSuccess: (data) => {
      const recordingId = data?.recordingId || data?.id;
      if (recordingId) {
        dispatch({ type: 'SET_RECORDING_ID', payload: recordingId });
      }
    },
  });

  const stopRecordingMutation = useMutation({
    mutationFn: (recordingId: string) => stopRecording(recordingId),
    onSuccess: (data: { interviewUuid?: string; result?: { interviewUuid?: string }; data?: { interviewUuid?: string } }) => {
      const interviewUuid = data?.interviewUuid || data?.result?.interviewUuid || data?.data?.interviewUuid;
      if (interviewUuid) {
        dispatch({ type: 'SET_RESULT_ID', payload: interviewUuid });
      }
      completeQuestion();
    },
  });

  // --- Handlers ---

  const navigateToFeedbackPage = useCallback((targetSet?: number) => {
    const setIndex = targetSet !== undefined ? targetSet : Math.floor(state.currentQuestionIndex / 3);
    const setAnswerIds = state.setAnswerAttempts[setIndex] || [];
    if (!state.resultId || setAnswerIds.length === 0) return;

    const attemptIdsParam = setAnswerIds.join(',');
    const targetUrl = `/results/${state.resultId}/feedback?step=2&attemptIds=${attemptIdsParam}&count=${state.totalSets}&setIndex=${setIndex}`;
    navigate(targetUrl);
  }, [state.resultId, state.setAnswerAttempts, state.totalSets, state.currentQuestionIndex, navigate]);

  const handleNextQuestion = useCallback(() => {
    if (stopRecordingMutation.isPending) return;

    const processNext = () => {
      const currentSet = Math.floor(state.currentQuestionIndex / 3);
      const isLastQuestionInSet = (state.currentQuestionIndex + 1) % 3 === 0;
      const isLastQuestionOverall = state.currentQuestionIndex >= state.questions.length - 1;

      if (isLastQuestionInSet && !isLastQuestionOverall) {
        const completedSetAttempts = state.setAnswerAttempts[currentSet];
        if (completedSetAttempts && completedSetAttempts.length >= 1) {
          navigateToFeedbackPage(currentSet);
        } else {
          dispatch({ type: 'SHOW_SET_FEEDBACK', payload: currentSet });
        }
      } else {
        dispatch({ type: 'NEXT_QUESTION' });
      }
    };

    if (state.currentRecordingId) {
      stopRecordingMutation.mutate(state.currentRecordingId, {
        onSuccess: () => {
          dispatch({ type: 'SET_RECORDING_ID', payload: null });
          processNext();
        },
        onError: () => {
          dispatch({ type: 'SET_RECORDING_ID', payload: null });
          processNext();
        }
      });
    } else {
      processNext();
    }
  }, [state.currentQuestionIndex, state.questions.length, state.currentRecordingId, state.setAnswerAttempts, stopRecordingMutation, navigateToFeedbackPage]);

  const confirmEndInterview = useCallback(async () => {
    endInterview();
    if (state.currentRecordingId) {
      await stopRecordingMutation.mutateAsync(state.currentRecordingId);
    }
    await leaveSession();
    navigate(state.resultId ? `/results/${state.resultId}` : '/results');
  }, [state.currentRecordingId, state.resultId, endInterview, leaveSession, stopRecordingMutation, navigate]);

  // --- Effects ---

  // Initial data loading from sessionStorage
  useEffect(() => {
    const storeKey = searchParams.get('storeKey') || '';
    if (!storeKey) return;
    const raw = sessionStorage.getItem(storeKey);
    if (raw) {
      try {
        const saved = JSON.parse(raw);
        const expanded = expandQuestions(toFullQs(saved.questions || []));
        dispatch({ type: 'START_INTERVIEW', payload: {
          questions: expanded,
          interviewUuid: saved.interviewUuid,
          totalSets: saved.totalInterviewSets || 3,
        }});
        dispatch({ type: 'SET_RESULT_ID', payload: saved.interviewUuid });
      } catch (e) {
        console.error("Failed to parse session storage", e);
      }
    }
  }, [searchParams]);

  // Retry mode setup
  useEffect(() => {
    if (!isRetryMode || state.step === 'answering') return;
    (async () => {
      const feedbacks = await Promise.all(
        initialAttemptIds.slice(0, 3).map(id => getFeedbackAPI(id).catch(() => null) as Promise<any>)
      );
      const items = initialAttemptIds.slice(0, 3).map((id, idx) => ({
        id,
        question: feedbacks[idx]?.result?.questionContent || `Question ${idx + 1} (Retry)`,
        kind: (idx === 0 ? 'main' : 'follow') as 'main' | 'follow',
      }));
      dispatch({ type: 'LOAD_RETRY_QUESTIONS', payload: items });
    })();
  }, [isRetryMode, initialAttemptIds, state.step]);

  // Generate next question set
  useEffect(() => {
    const shouldGenerate = searchParams.get('generateNext') === '1';
    const interviewUuid = searchParams.get('interviewUuid');
    if (!shouldGenerate || !interviewUuid || generatedNextRef.current || generateInFlightRef.current) return;
    
    (async () => {
      generateInFlightRef.current = true;
      try {
        const response = await apiClient.post('/api/interview/generateQuestions', { interviewUuid });
        const newQuestions = response.data?.questions || [];
        dispatch({ type: 'ADD_QUESTIONS', payload: expandQuestions(toFullQs(newQuestions)) });
        generatedNextRef.current = true;
        const params = new URLSearchParams(location.search);
        params.delete('generateNext');
        navigate({ pathname: location.pathname, search: params.toString() }, { replace: true });
      } catch (error) {
        console.error('Failed to generate next questions', error);
      } finally {
        generateInFlightRef.current = false;
      }
    })();
  }, [searchParams, location, navigate]);

  // WebSocket connection
  useEffect(() => {
    if (state.step === 'answering' && state.questions.length > 0) {
      connect();
    }
  }, [state.step, state.questions.length, connect]);

  // Start interview once WebSocket is connected
  useEffect(() => {
    if (isConnected && state.step === 'answering') {
      startInterview(state.totalSets * 3);
    }
  }, [isConnected, state.step, state.totalSets, startInterview]);

  // OpenVidu session management
  useEffect(() => {
    if (state.step !== 'answering' || state.questions.length === 0) return;
    const currentQuestion = state.questions[state.currentQuestionIndex];
    const questionId = isRetryMode ? initialAttemptIds[state.currentQuestionIndex] : currentQuestion?.id?.toString();
    if (questionId) {
      joinSession(questionId);
    }
  }, [state.step, state.currentQuestionIndex, state.questions, isRetryMode, initialAttemptIds, joinSession]);

  // Auto-start recording
  useEffect(() => {
    if (session && publisher && state.questions.length > 0) {
      const sessionId = session.sessionId;
      if (!recordingStartedRef.current[sessionId] && !state.currentRecordingId) {
        recordingStartedRef.current[sessionId] = true;
        startRecordingMutation.mutate({ interviewId: sessionId });
      }
    }
  }, [session, publisher, state.questions, state.currentRecordingId, startRecordingMutation]);

  // Timer
  useEffect(() => {
    if (state.step !== 'answering') return;
    const timerId = setInterval(() => {
      if (state.remainingTime <= 1) {
        handleNextQuestion();
      } else {
        dispatch({ type: 'TICK' });
      }
    }, 1000);
    return () => clearInterval(timerId);
  }, [state.step, state.remainingTime, handleNextQuestion]);

  return { 
    state, 
    dispatch, 
    publisher, 
    subscribers, 
    isStoppingRecording: stopRecordingMutation.isPending,
    handleNextQuestion, 
    confirmEndInterview,
    handleEndInterviewClick: () => dispatch({ type: 'SHOW_END_CONFIRM' }),
    handleCloseConfirmModal: () => dispatch({ type: 'HIDE_END_CONFIRM' }),
    handleCloseFeedbackModal: () => dispatch({ type: 'HIDE_SET_FEEDBACK' }),
    handleRetrySet: () => {
      if (state.showSetFeedback === null) return;
      dispatch({ type: 'RESET_SET_ATTEMPTS', payload: state.showSetFeedback });
      dispatch({ type: 'SET_QUESTION_INDEX', payload: state.showSetFeedback * 3 });
      dispatch({ type: 'HIDE_SET_FEEDBACK' });
    },
    handleNextSet: async () => {
      if (state.showSetFeedback === null) return;
      const nextSetIndex = state.showSetFeedback + 1;
      if (nextSetIndex < state.totalSets) {
        // 다음 세트 로직 (필요 시 API 호출)
        dispatch({ type: 'SET_QUESTION_INDEX', payload: nextSetIndex * 3 });
        dispatch({ type: 'HIDE_SET_FEEDBACK' });
      } else {
        dispatch({ type: 'COMPLETE_INTERVIEW' });
      }
    },
  };
}
