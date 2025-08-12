
// --- 질문/꼬리질문 전개 유틸 ---

/**
 * 기본 질문 타입 (ID와 질문 텍스트)
 */
export type BaseQ = {
  id?: string | number;
  question: string;
};

/**
 * 꼬리질문을 포함할 수 있는 전체 질문 타입
 */
export type FullQ = BaseQ & {
  followUps?: BaseQ[];
};

/**
 * UI에서 사용하기 위해 main/follow로 종류를 명시한 확장된 질문 타입
 */
export type ExpandedQ = BaseQ & {
  kind: 'main' | 'follow';
  parentId?: string | number;
  followIndex?: number; // 1부터 시작
};

interface RawQuestion {
  id?: string | number;
  questionUuid?: string;
  uuid?: string;
  question?: string;
  title?: string;
  content?: string;
  followUps?: RawQuestion[];
}

/**
 * 다양한 형태의 원본 질문 데이터를 일관된 `FullQ` 형태로 정규화합니다.
 * @param raw - API 등에서 받은 원본 질문 데이터 배열
 * @returns 정규화된 `FullQ` 배열
 */
export function toFullQs(raw: RawQuestion[]): FullQ[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((q) => {
    const id = q?.id ?? q?.questionUuid ?? q?.uuid ?? undefined;
    const question = q?.question ?? q?.title ?? q?.content ?? '';
    const followUps = Array.isArray(q?.followUps)
      ? q.followUps.map((f) => ({
          id: f?.id ?? f?.questionUuid ?? f?.uuid ?? undefined,
          question: f?.question ?? f?.title ?? f?.content ?? '',
        }))
      : [];
    return { id, question, followUps };
  });
}

/**
 * `FullQ` 배열을 UI에서 사용하기 편한 `ExpandedQ` 배열로 펼칩니다.
 * 메인 질문과 꼬리 질문들이 하나의 배열로 통합됩니다.
 * @param qs - `FullQ` 형태의 질문 배열
 * @returns `ExpandedQ` 형태의 펼쳐진 질문 배열
 */
export function expandQuestions(qs: FullQ[]): ExpandedQ[] {
  return qs.flatMap((q) => {
    const main: ExpandedQ = { id: q.id, question: q.question, kind: 'main' };
    const tails: ExpandedQ[] = (q.followUps ?? []).map((f, idx) => ({
      id: f.id,
      question: f.question,
      kind: 'follow',
      parentId: q.id,
      followIndex: idx + 1,
    }));
    return [main, ...tails];
  });
}
