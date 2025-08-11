// src/pages/InterviewLoading/InterviewLoadingOverlay.tsx
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Brain, MessageSquare, Target, TrendingUp, Users, CheckCircle } from 'lucide-react';

type FollowUp = { id?: string | number; questionUuid?: string };
type Question = { id?: string | number; questionUuid?: string; question?: string; followUps?: FollowUp[] };
export type StoredPayload = {
  ready: boolean;
  interviewType?: 'PERSONAL' | 'JOB' | 'PT';
  frontType?: 'tech' | 'behavioral' | 'presentation' | 'general';
  interviewUuid?: string;
  interviewSetUuid?: string;
  questions?: Question[];
  ptInitial?: { questionUuid?: string; title?: string | null; situation?: string | null };
  nextQuery?: string;
};

type Props = {
  open: boolean;
  storeKey?: string;
  minPrewaitMs?: number;     // 기본 5000
  onReady: (payload: StoredPayload | null) => void; // ready 감지/타임아웃 시 호출
};

// ── 로그 유틸 (기본 info, ?debug=1이면 debug)
type LogLevel = 'none' | 'info' | 'debug';
const createLogger = (level: LogLevel) => ({
  info: (...a: any[]) => { if (level !== 'none') console.log(...a); },
  debug: (...a: any[]) => { if (level === 'debug') console.debug(...a); },
  warn: (...a: any[]) => console.warn(...a),
});
const toFrontType = (v?: string) => (v === 'PT' ? 'presentation' : v === 'JOB' ? 'tech' : v === 'TENACITY' ? 'behavioral' : 'general');
const summarize = (p: StoredPayload | null | undefined) => {
  if (!p) return '(empty)';
  const t = p.frontType ?? toFrontType(p.interviewType);
  const n = Array.isArray(p.questions) ? p.questions.length : 0;
  const first = n > 0 ? (p.questions![0]?.id ?? p.questions![0]?.questionUuid) : '-';
  const ptQ = p.ptInitial?.questionUuid;
  return `{type:${t}, uuid:${p.interviewUuid ?? '-'}, qLen:${n}, first:${first}${ptQ ? `, ptQ:${ptQ}` : ''}, ready:${p.ready ?? false}}`;
};

const MIN_PREWAIT_DEFAULT = 5000;

const InterviewLoadingOverlay: React.FC<Props> = ({ open, storeKey = '', minPrewaitMs = MIN_PREWAIT_DEFAULT, onReady }) => {
  const [phase, setPhase] = useState<'idle' | 'prewait' | 'polling'>('idle');
  const [currentTip, setCurrentTip] = useState(0);
  const [animationPhase, setAnimationPhase] = useState(0);
  const [scanProgress, setScanProgress] = useState(0);
  const payloadRef = useRef<StoredPayload | null>(null);
  const firstSeenRef = useRef(false);

  const logLevel: LogLevel = useMemo(() => {
    try {
      const v = new URLSearchParams(window.location.search).get('debug');
      if (v === '1' || v === 'true') return 'debug';
    } catch {}
    return 'info';
  }, []);
  const log = useMemo(() => createLogger(logLevel), [logLevel]);

  const tips = useMemo(
    () => [
      { icon: <Brain className="w-5 h-5" />, title: '💡 면접 꿀팁', message: 'STAR 기법으로 경험을 구체적으로 설명해보세요' },
      { icon: <MessageSquare className="w-5 h-5" />, title: '🎯 답변 전략', message: '질문 뒤 3초 생각 정리도 충분히 괜찮습니다' },
      { icon: <Target className="w-5 h-5" />, title: '🔥 자신감 UP', message: '자연스러운 아이컨택으로 대화하듯 답변하세요' },
      { icon: <TrendingUp className="w-5 h-5" />, title: '📈 성장 마인드', message: '실패도 배움으로 연결해 성장 포인트를 강조하세요' },
      { icon: <Users className="w-5 h-5" />, title: '🤝 소통 능력', message: '팀워크 경험을 구체적 사례와 함께 어필하세요' },
      { icon: <CheckCircle className="w-5 h-5" />, title: '✨ 마무리 인사', message: '마지막 역질문으로 관심과 의지를 보여주세요' },
    ],
    []
  );

  // 모달 열릴 때마다 흐름 시작
  useEffect(() => {
    if (!open) return;
    setPhase('prewait');
    firstSeenRef.current = false;
    log.debug('[Overlay] open → prewait');
  }, [open, log]);

  // 애니메이션 타이머
  useEffect(() => {
    if (!open) return;
    const a = setInterval(() => setCurrentTip((p) => (p + 1) % tips.length), 2500);
    const b = setInterval(() => setScanProgress((p) => (p >= 100 ? 0 : p + 2)), 50);
    const c = setInterval(() => setAnimationPhase((p) => (p + 1) % 4), 800);
    return () => { clearInterval(a); clearInterval(b); clearInterval(c); };
  }, [open, tips.length]);

  // ① 최소 프리대기 → ② 폴링
  useEffect(() => {
    if (!open || phase !== 'prewait') return;
    const t = setTimeout(() => {
      setPhase('polling');
      log.info('[Overlay] → polling');
    }, minPrewaitMs);
    return () => clearTimeout(t);
  }, [open, phase, minPrewaitMs, log]);

  // ② 폴링 (최대 120s) — ready면 onReady(payload) 호출
  useEffect(() => {
    if (!open || phase !== 'polling') return;

    if (!storeKey) {
      log.warn('[Overlay] storeKey missing → onReady(null)');
      onReady(null);
      return;
    }

    const INTERVAL = 600;
    const MAX_WAIT_MS = 120_000;
    const started = Date.now();
    log.info('[Overlay] polling start, key =', storeKey);

    const poll = setInterval(() => {
      try {
        const raw = sessionStorage.getItem(storeKey);
        if (raw) {
          const data: StoredPayload = JSON.parse(raw);
          payloadRef.current = data;

          if (!firstSeenRef.current) {
            firstSeenRef.current = true;
            log.info('[Overlay] payload seen', summarize(data));
          }

          if (data?.ready === true) {
            log.info('[Overlay] ready detected', summarize(data));
            clearInterval(poll);
            onReady(data);
            return;
          }
        }

        if (Date.now() - started > MAX_WAIT_MS) {
          log.warn('[Overlay] polling timeout → onReady(payloadOrNull)');
          clearInterval(poll);
          onReady(payloadRef.current ?? null);
        }
      } catch {
        // 파싱 에러 무시
      }
    }, INTERVAL);

    return () => clearInterval(poll);
  }, [open, phase, storeKey, onReady, log]);

  if (!open) return null;

  // 모달(Guide 위에 어둡게)
  return (
    <div className="fixed inset-0 z-[1000]">
      <div className="absolute inset-0 bg-gray-950/80 backdrop-blur-[2px]" />
      <div className="relative w-full h-full flex items-center justify-center p-4">
        {/* 카드 + 스캔 UI (기존과 동일 톤) */}
        <div className="text-center max-w-lg w-full">
          <div className="mb-8">
            <div className="relative mx-auto w-48 h-32 mb-6">
              <div className="absolute inset-0 bg-white border-2 border-indigo-200 rounded-lg shadow-lg rotate-2 opacity-30" />
              <div className="absolute inset-0 bg-white border-2 border-indigo-200 rounded-lg shadow-lg -rotate-1 opacity-50 translate-x-1 translate-y-1" />
              <div className="relative bg-white border-2 border-indigo-300 rounded-lg shadow-xl overflow-hidden">
                <div className="bg-indigo-50 p-3 border-b border-indigo-100">
                  <div className="flex items-center space-x-2">
                    <Brain className="w-4 h-4 text-indigo-600" />
                    <div className="text-xs text-indigo-700 font-medium">질문 생성/분석 중</div>
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  <div className="h-2 bg-gray-200 rounded w-full" />
                  <div className="h-2 bg-gray-200 rounded w-4/5" />
                  <div className="h-2 bg-gray-200 rounded w-3/4" />
                  <div className="h-2 bg-gray-200 rounded w-5/6" />
                  <div className="h-2 bg-gray-200 rounded w-2/3" />
                </div>
                <div
                  className="absolute left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-70 transition-all duration-100"
                  style={{ top: `${(scanProgress / 100) * 100 + 10}%`, boxShadow: '0 0 10px rgba(99,102,241,.8)' }}
                />
                <div
                  className="absolute left-0 top-0 w-full bg-indigo-100/30 transition-all duration-100"
                  style={{ height: `${(scanProgress / 100) * 100}%` }}
                />
              </div>
            </div>

            {/* <h1 className="text-3xl font-bold text-white mb-2">AI Interview Coach</h1> */}
            <p className="text-indigo-200 text-lg">질문을 생성하고 있습니다...</p>
          </div>

          {/* 점프 점 + 팁 카드 */}
          <div className="mb-8">
            <div className="flex items-center justify-center space-x-2">
              {[0,1,2,3,4].map((i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full bg-gradient-to-r from-indigo-400 to-indigo-600 transition-all duration-500 ${
                    animationPhase === i % 4 ? 'animate-bounce scale-125' : 'opacity-50'
                  }`}
                  style={{ animationDelay: `${i * 200}ms` }}
                />
              ))}
            </div>
            {/* <p className="text-sm text-indigo-300 mt-4">AI가 데이터를 분석 중입니다</p> */}
          </div>

          <div className="w-full max-w-md mx-auto bg-white/90 backdrop-blur-sm border border-indigo-200 rounded-2xl p-6 shadow-xl">
            <div className="flex items-start space-x-4 min-h-[80px]">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center">
                {[<Brain/>,<MessageSquare/>,<Target/>,<TrendingUp/>,<Users/>,<CheckCircle/>][currentTip]}
              </div>
              <div className="flex-1 text-left flex flex-col justify-center">
                <h3 className="text-indigo-600 font-semibold text-base mb-2">
                  {['💡 면접 꿀팁','🎯 답변 전략','🔥 자신감 UP','📈 성장 마인드','🤝 소통 능력','✨ 마무리 인사'][currentTip]}
                </h3>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {[
                    'STAR 기법으로 경험을 구체적으로 설명해보세요',
                    '질문 뒤 3초 생각 정리도 충분히 괜찮습니다',
                    '자연스러운 아이컨택으로 대화하듯 답변하세요',
                    '실패도 배움으로 연결해 성장 포인트를 강조하세요',
                    '팀워크 경험을 구체적 사례와 함께 어필하세요',
                    '마지막 역질문으로 관심과 의지를 보여주세요',
                  ][currentTip]}
                </p>
              </div>
            </div>
          </div>

          {/* <p className="text-indigo-300 text-sm mt-6">잠시만 기다려주세요…</p> */}
        </div>
      </div>
    </div>
  );
};

export default InterviewLoadingOverlay;
