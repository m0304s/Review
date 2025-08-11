// src/pages/InterviewLoading/InterviewLoadingPage.tsx
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Brain } from 'lucide-react';

type RouteState = {
  storeKey?: string;          // REVIEW_SESSION_<uuid>
  nextPath?: string;          // 우선 사용
  countdownSec?: number;      // 기본 5
  skipWait?: boolean;         // (사용 안함) 최소 5초 프리대기 보장
};

// --- 세션스토리지에 저장될(권장) 구조 ---
type FollowUp = { id?: string | number; questionUuid?: string };
type Question = {
  id?: string | number;
  questionUuid?: string;
  question?: string;
  followUps?: FollowUp[];
};
type StoredPayload = {
  ready: boolean;                                     // ✅ 폴링 기준
  interviewType?: 'PERSONAL' | 'JOB' | 'PT';          // 백엔드 타입 (매핑 대상)
  frontType?: 'tech' | 'behavioral' | 'presentation' | 'general'; // 프론트용 타입(있으면 우선)
  interviewUuid?: string;                             // 네비용
  interviewSetUuid?: string;                          // (직무/인성)
  questions?: Question[];                             // (직무/인성)
  ptInitial?: { questionUuid?: string; title?: string | null; situation?: string | null }; // (PT)
  nextQuery?: string;                                 // "?storeKey=...&interviewUuid=..."
};

const SESSION_PATH = '/interview/session';

// === 간단 로거 (기본 info, URL에 ?debug=1이면 debug) ===
type LogLevel = 'none' | 'info' | 'debug';
const createLogger = (level: LogLevel) => ({
  info: (...args: any[]) => { if (level !== 'none') console.log(...args); },
  debug: (...args: any[]) => { if (level === 'debug') console.debug(...args); },
  warn: (...args: any[]) => console.warn(...args),
  error: (...args: any[]) => console.error(...args),
});

// 백엔드 타입 → 프론트 type 매핑
const toFrontType = (v?: string) => {
  switch (v) {
    case 'PT': return 'presentation';
    case 'JOB': return 'tech';
    case 'TENACITY': return 'behavioral';
    default: return 'general';
  }
};

// nextQuery에서 type이 빠져있으면 보강
const ensureTypeInQuery = (q: string, frontType: string) => {
  const qs = new URLSearchParams(q?.startsWith('?') ? q.slice(1) : q);
  if (!qs.get('type')) qs.set('type', frontType);
  return `?${qs.toString()}`;
};

// storeKey/interviewUuid/type 으로 query 생성
const buildQuery = (p?: StoredPayload | null, storeKey?: string) => {
  const qs = new URLSearchParams();
  if (storeKey) qs.set('storeKey', storeKey);
  if (p?.interviewUuid) qs.set('interviewUuid', p.interviewUuid);
  const frontType = (p as any)?.frontType ?? toFrontType(p?.interviewType);
  if (frontType) qs.set('type', frontType);
  return `?${qs.toString()}`;
};

/**
 * NOTE: 호환용 헬퍼. 내부적으로 buildQuery를 호출.
 * - 유지 여부는 추후 결정(지금은 실제 사용 연결)
 */
const buildQueryFrom = (p?: StoredPayload | null, storeKey?: string, frontTypeOverride?: string) => {
  const base = buildQuery(p, storeKey);
  const ft = frontTypeOverride ?? (p as any)?.frontType ?? toFrontType(p?.interviewType);
  return ensureTypeInQuery(base, ft);
};

// --- 요약 문자열 (한 줄) ---
const summarize = (payload: StoredPayload | null | undefined) => {
  if (!payload) return '(empty payload)';
  const ft = payload.frontType ?? toFrontType(payload.interviewType);
  const n = Array.isArray(payload.questions) ? payload.questions.length : 0;
  const firstId = n > 0 ? (payload.questions![0]?.id ?? payload.questions![0]?.questionUuid) : undefined;
  const ptQ = payload.ptInitial?.questionUuid;
  return `{type:${ft}, uuid:${payload.interviewUuid ?? '-'}, qLen:${n}${firstId ? `, first:${firstId}` : ''}${ptQ ? `, ptQ:${ptQ}` : ''}, ready:${payload.ready ?? false}}`;
};

const MIN_PREWAIT_MS = 5_000;

const InterviewLoadingPage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useLocation() as { state?: RouteState };

  const storeKey = state?.storeKey ?? '';
  const nextPathFromState = state?.nextPath;
  const countdownDefault = state?.countdownSec ?? 5;

  // 로그 레벨 결정: 기본 info, ?debug=1 이면 debug
  const logLevel: LogLevel = useMemo(() => {
    try {
      const v = new URLSearchParams(window.location.search).get('debug');
      if (v === '1' || v === 'true') return 'debug';
    } catch {}
    return 'info';
  }, []);
  const log = useMemo(() => createLogger(logLevel), [logLevel]);

  // 단계: prewait(5s) → polling(ready) → countdown(5..0) → done(navigate)
  const [phase, setPhase] = useState<'prewait' | 'polling' | 'countdown' | 'done'>('prewait');
  const [count, setCount] = useState<number>(countdownDefault);

  // 세션스토리지 payload 저장
  const payloadRef = useRef<StoredPayload | null>(null);
  const firstSeenRef = useRef<boolean>(false); // 최초 감지 로그용

  // 스캔 진행률 애니메이션
  const [scanProgress, setScanProgress] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setScanProgress((p) => (p >= 100 ? 0 : p + 2)), 50);
    return () => clearInterval(id);
  }, []);

  // ① 최소 5초 프리대기
  useEffect(() => {
    if (phase !== 'prewait') return;
    log.debug('[Loading] prewait start (5s)');
    const t = setTimeout(() => {
      log.info('[Loading] → polling');
      setPhase('polling');
    }, MIN_PREWAIT_MS);
    return () => clearTimeout(t);
  }, [phase, log]);

  // ② 폴링(최대 2분)
  useEffect(() => {
    if (phase !== 'polling') return;

    if (!storeKey) {
      log.warn('[Loading] storeKey missing → fallback countdown');
      setPhase('countdown');
      return;
    }

    const INTERVAL = 600;
    const MAX_WAIT_MS = 120_000;
    const started = Date.now();

    log.info('[Loading] polling start (≤120s), key =', storeKey);
    const poll = setInterval(() => {
      try {
        const raw = sessionStorage.getItem(storeKey);
        if (raw) {
          const data: StoredPayload = JSON.parse(raw);
          payloadRef.current = data;

          if (!firstSeenRef.current) {
            firstSeenRef.current = true;
            log.info('[Loading] payload seen', summarize(data));
          }

          if (data?.ready === true) {
            log.info('[Loading] ready detected', summarize(data));
            clearInterval(poll);
            setPhase('countdown');
            return;
          }
        }

        if (Date.now() - started > MAX_WAIT_MS) {
          log.warn('[Loading] polling timeout → countdown');
          clearInterval(poll);
          setPhase('countdown');
        }
      } catch (e) {
        log.warn('[Loading] polling JSON parse ignored');
      }
    }, INTERVAL);

    return () => clearInterval(poll);
  }, [phase, storeKey, log]);

  // ✅ 항상 /interview/session 으로 이동하되, type 쿼리를 반드시 보장
  const resolveNextPath = (): string => {
    const p = payloadRef.current;
    const frontType = (p as any)?.frontType ?? toFrontType(p?.interviewType);

    if (nextPathFromState) {
      try {
        const url = new URL(nextPathFromState, window.location.origin);
        if (!url.searchParams.get('type')) url.searchParams.set('type', frontType);
        const final = `${url.pathname}?${url.searchParams.toString()}`;
        log.info('[Loading] nextPath(state) →', final);
        return final;
      } catch {
        const fixed = ensureTypeInQuery(nextPathFromState, frontType);
        const final = `${SESSION_PATH}${fixed}`;
        log.info('[Loading] nextPath(state) (fixed) →', final);
        return final;
      }
    }

    if (p?.nextQuery) {
      const final = `${SESSION_PATH}${ensureTypeInQuery(p.nextQuery, frontType)}`;
      log.info('[Loading] payload.nextQuery →', final);
      return final;
    }

    const final = `${SESSION_PATH}${buildQueryFrom(p, storeKey, frontType)}`;
    log.info('[Loading] buildQueryFrom →', final);
    return final;
  };

  // ③ 카운트다운 → 이동
  useEffect(() => {
    if (phase !== 'countdown') return;

    if (count === countdownDefault) {
      // 카운트다운 처음 진입 시에만 한 번
      log.info(`[Loading] countdown start (${countdownDefault}s)`, summarize(payloadRef.current));
    }

    if (count <= 0) {
      setPhase('done');
      const target = resolveNextPath();
      log.info('[Loading] navigate →', target);
      navigate(target, { replace: true });
      return;
    }
    const id = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, count, countdownDefault, navigate, log]);

  return (
    <div className="min-h-screen relative flex items-center justify-center">
      {/* 배경 영상 */}
      <div className="absolute inset-0 z-0">
        <video 
          className="w-full h-full object-cover blur-sm" 
          autoPlay 
          loop 
          muted
          playsInline
        >
          <source src="https://interview-ai-e206.s3.ap-northeast-2.amazonaws.com/%EB%A1%9C%EB%94%A9+%EC%98%81%EC%83%81/kling_20250807_Image_to_Video_A_man_in_a_3812_0.mp4" type="video/mp4" />
        </video>
      </div>
      
      {/* 어둡게 오버레이 */}
      <div className="absolute inset-0 bg-black/40 z-10" />

      {/* 컨텐츠 */}
      <div className="relative z-20 text-center">
        {/* 카드 */}
      

        {/* 텍스트 */}
        <h1 className="text-3xl font-bold text-white mb-2">준비를 시작합니다</h1>
      </div>
    </div>
  );
};

export default InterviewLoadingPage;