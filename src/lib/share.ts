import { SCALE_ORDER } from './questions';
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

/**
 * 결과 프로파일을 짧은 URL-safe 문자열로 직렬화합니다.
 * 포맷 예시: Base64URL(JSON({ n, m, v: [NS,HA,RD,PS,SD,CO,ST] }))
 */
export function encodeProfileToCode(profile: AssessmentProfile): string {
  const values = SCALE_ORDER.map((id) => Math.max(0, Math.min(100, Math.round(profile.scores[id].score))));
  const compact = {
    n: (profile.nickname || '내담자').slice(0, 20),
    m: profile.mode === 'full' ? 'f' : 'q',
    v: values,
  };
  const json = JSON.stringify(compact);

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

/**
 * URL 공유 코드를 복원하여 전체 해석 프로파일을 반환합니다.
 * 잘못된 코드일 경우 null을 반환하여 안전하게 예외 처리합니다.
 */
export function decodeCodeToProfile(code: string | null | undefined): AssessmentProfile | null {
  if (!code || typeof code !== 'string' || code.length > 400) {
    return null;
  }

  try {
    const padded = code.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (padded.length % 4)) % 4;
    const base64 = padded + '='.repeat(padLength);

    let json = '';
    if (typeof window !== 'undefined') {
      const binary = atob(base64);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      json = new TextDecoder().decode(bytes);
    } else {
      json = Buffer.from(base64, 'base64').toString('utf-8');
    }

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
