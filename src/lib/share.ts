import { getQuestionsByMode, SCALE_ORDER } from './questions';
import { buildProfileFromScores } from './scoring';
import { AssessmentMode, AssessmentProfile, CompactSharePayload, ScaleId } from './types';

const STORAGE_PROGRESS_KEY = 'mind_temperament_progress_v1';
const STORAGE_LATEST_PROFILE_KEY = 'mind_temperament_latest_profile_v1';

export interface SavedProgress {
  mode: AssessmentMode;
  nickname: string;
  answers: Record<number, number>;
  currentIndex: number;
  updatedAt: string;
}

function toBase64Url(json: string): string {
  if (typeof window !== 'undefined') {
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  return Buffer.from(json, 'utf-8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64Url(code: string): string {
  const padded = code.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  const base64 = padded + '='.repeat(padLength);

  if (typeof window !== 'undefined') {
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  return Buffer.from(base64, 'base64').toString('utf-8');
}

/**
 * 이어서 풀어야 할 가장 적절한 문항 인덱스를 반환합니다.
 * 미응답 문항이 있으면 첫 미응답 문항으로, 모두 응답했으면 마지막 문항으로 이동합니다.
 */
export function findNextUnansweredIndex(
  mode: AssessmentMode,
  answers: Record<number, number>,
  fallbackIndex = 0
): number {
  const questions = getQuestionsByMode(mode);
  // fallbackIndex가 아직 미응답이면 그 위치 유지
  if (
    fallbackIndex >= 0 &&
    fallbackIndex < questions.length &&
    typeof answers[questions[fallbackIndex].id] !== 'number'
  ) {
    return fallbackIndex;
  }

  const firstMissing = questions.findIndex((q) => typeof answers[q.id] !== 'number');
  if (firstMissing !== -1) {
    return firstMissing;
  }
  return Math.max(0, questions.length - 1);
}

/**
 * 진행 중인 설문 상태를 기기·브라우저 간 이어하기용 짧은 URL 코드로 직렬화합니다.
 * 각 문항 응답을 '0'(미응답) ~ '5' 한 글자 문자열(35자 또는 70자)로 압축합니다.
 */
export function encodeProgressToCode(progress: SavedProgress): string {
  const questions = getQuestionsByMode(progress.mode);
  const answerDigits = questions
    .map((q) => {
      const val = progress.answers[q.id];
      return typeof val === 'number' && val >= 1 && val <= 5 ? String(Math.round(val)) : '0';
    })
    .join('');

  const payload = {
    n: (progress.nickname || '').trim().slice(0, 20),
    m: progress.mode === 'full' ? 'f' : 'q',
    i: Math.max(0, Math.min(questions.length - 1, progress.currentIndex)),
    a: answerDigits,
  };

  return toBase64Url(JSON.stringify(payload));
}

/**
 * URL의 ?resume= 코드로부터 진행 중인 설문 상태를 복원합니다.
 */
export function decodeCodeToProgress(code: string | null | undefined): SavedProgress | null {
  if (!code || typeof code !== 'string' || code.length > 600) {
    return null;
  }

  try {
    const json = fromBase64Url(code);
    const parsed = JSON.parse(json) as {
      n?: unknown;
      m?: unknown;
      i?: unknown;
      a?: unknown;
    };

    if (typeof parsed.a !== 'string') return null;
    const mode: AssessmentMode = parsed.m === 'f' ? 'full' : 'quick';
    const questions = getQuestionsByMode(mode);
    if (parsed.a.length !== questions.length) return null;

    const answers: Record<number, number> = {};
    for (let idx = 0; idx < questions.length; idx++) {
      const digit = Number(parsed.a[idx]);
      if (Number.isInteger(digit) && digit >= 1 && digit <= 5) {
        answers[questions[idx].id] = digit;
      }
    }

    const nickname = typeof parsed.n === 'string' ? parsed.n.trim().slice(0, 20) : '';
    const rawIdx = typeof parsed.i === 'number' && Number.isInteger(parsed.i) ? parsed.i : 0;
    const currentIndex = findNextUnansweredIndex(mode, answers, rawIdx);

    return {
      mode,
      nickname,
      answers,
      currentIndex,
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function formatSavedTimeLabel(isoString?: string): string {
  if (!isoString) return '방금 저장됨';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '자동 저장됨';

  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diffSec < 45) return '방금 저장됨';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}분 전 저장됨`;

  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  if (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  ) {
    return `오늘 ${hh}:${mm} 저장됨`;
  }

  return `${date.getMonth() + 1}월 ${date.getDate()}일 ${hh}:${mm} 저장됨`;
}

/**
 * 결과 프로파일을 짧은 URL-safe 문자열로 직렬화합니다.
 */
export function encodeProfileToCode(profile: AssessmentProfile): string {
  const values = SCALE_ORDER.map((id) => Math.max(0, Math.min(100, Math.round(profile.scores[id].score))));
  const compact = {
    n: (profile.nickname || '내담자').slice(0, 20),
    m: profile.mode === 'full' ? 'f' : 'q',
    v: values,
  };
  return toBase64Url(JSON.stringify(compact));
}

/**
 * URL 공유 코드를 복원하여 전체 해석 프로파일을 반환합니다.
 */
export function decodeCodeToProfile(code: string | null | undefined): AssessmentProfile | null {
  if (!code || typeof code !== 'string' || code.length > 400) {
    return null;
  }

  try {
    const json = fromBase64Url(code);
    const parsed = JSON.parse(json) as {
      n?: unknown;
      m?: unknown;
      v?: unknown;
      s?: Record<string, number>;
    };

    const nickname = typeof parsed.n === 'string' && parsed.n.trim() ? parsed.n.trim().slice(0, 20) : '초대자';
    const mode: AssessmentMode = parsed.m === 'f' || parsed.m === 'full' ? 'full' : 'quick';
    const scoresMap = {} as Record<ScaleId, number>;

    const valuesArr = parsed.v;
    if (Array.isArray(valuesArr) && valuesArr.length === SCALE_ORDER.length) {
      SCALE_ORDER.forEach((id, idx) => {
        const val = Number(valuesArr[idx]);
        scoresMap[id] = Number.isFinite(val) ? Math.max(0, Math.min(100, Math.round(val))) : 50;
      });
    } else if (parsed.s && typeof parsed.s === 'object') {
      const payload = parsed as unknown as CompactSharePayload;
      SCALE_ORDER.forEach((id) => {
        const val = Number(payload.s[id]);
        scoresMap[id] = Number.isFinite(val) ? Math.max(0, Math.min(100, Math.round(val))) : 50;
      });
    } else {
      return null;
    }

    return buildProfileFromScores(scoresMap, nickname, mode);
  } catch {
    return null;
  }
}

export function saveProgressToStorage(progress: SavedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // storage unavailable
  }
}

export function loadProgressFromStorage(): SavedProgress | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedProgress;
    if (!parsed || (parsed.mode !== 'quick' && parsed.mode !== 'full') || typeof parsed.answers !== 'object') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearProgressFromStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_PROGRESS_KEY);
  } catch {
    // ignore
  }
}

export function saveLatestProfileToStorage(profile: AssessmentProfile): void {
  if (typeof window === 'undefined') return;
  try {
    const code = encodeProfileToCode(profile);
    window.localStorage.setItem(
      STORAGE_LATEST_PROFILE_KEY,
      JSON.stringify({ code, completedAt: profile.completedAt })
    );
  } catch {
    // ignore
  }
}

export function loadLatestProfileFromStorage(): AssessmentProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_LATEST_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { code?: string };
    return decodeCodeToProfile(parsed.code);
  } catch {
    return null;
  }
}
