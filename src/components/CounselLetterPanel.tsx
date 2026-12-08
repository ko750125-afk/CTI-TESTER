'use client';

import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  KeyRound,
  Loader2,
  Mail,
  Send,
  Square,
} from 'lucide-react';
import { SCALE_ORDER } from '@/lib/questions';
import { AssessmentProfile, ScaleId } from '@/lib/types';

interface CounselLetterPanelProps {
  me: AssessmentProfile;
  partner?: AssessmentProfile | null;
}

type CounselTopic = 'self' | 'couple' | 'family' | 'work';

const TOPIC_OPTIONS: { id: CounselTopic; label: string }[] = [
  { id: 'self', label: '내 마음·자존감 돌봄' },
  { id: 'couple', label: '부부·연인 갈등 소통' },
  { id: 'family', label: '가족·부모·육아 관계' },
  { id: 'work', label: '직장·인간관계 번아웃' },
];

const MODEL_OPTIONS = [
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite (권장 · 빠른 응답 & 무료 한도 넉넉)',
  },
  {
    id: 'gemini-3.5-flash',
    label: 'Gemini 3.5 Flash (균형 · 깊은 문맥 공감)',
  },
  {
    id: 'gemini-3.7-flash',
    label: 'Gemini 3.7 Flash (고품질 · 심층 추론 상담)',
  },
] as const;

const PROMPT_CHIPS: Record<CounselTopic, string[]> = {
  self: [
    '겉으로는 괜찮은 척하지만 밤마다 실수나 걱정이 꼬리를 물어 너무 쉽게 방전됩니다.',
    '해야 할 일을 완벽하게 해내지 못하면 쉬는 시간에도 죄책감이 들고 스스로를 다그치게 됩니다.',
  ],
  couple: [
    '배우자와 사소한 생활 습관이나 말투 때문에 자꾸 같은 패턴으로 서운함이 쌓이고 대화가 막힙니다.',
    '나는 바로 대화로 풀고 싶은데 상대방은 입을 닫고 피하기만 해서 나를 무시하는 것처럼 느껴집니다.',
  ],
  family: [
    '가족을 위해 늘 참고 배려하는데 정작 내 마음은 아무도 몰라주는 것 같아 욱하고 눈물이 납니다.',
    '아이(또는 부모님)와 기질 속도가 너무 달라 잔소리가 늘어나고 돌아서면 후회하는 일이 반복됩니다.',
  ],
  work: [
    '거절을 잘 못 해서 일을 떠안고 눈치를 보다가 집에만 오면 아무것도 못 할 만큼 지쳐버립니다.',
    '반복되는 업무와 인간관계 속에서 내 삶의 주도권을 잃고 끌려다니는 기분이 듭니다.',
  ],
};

function extractScoreNumbers(profile: AssessmentProfile): Record<ScaleId, number> {
  const map = {} as Record<ScaleId, number>;
  for (const id of SCALE_ORDER) {
    map[id] = profile.scores[id].score;
  }
  return map;
}

export function CounselLetterPanel({ me, partner }: CounselLetterPanelProps) {
  const [topic, setTopic] = useState<CounselTopic>(partner ? 'couple' : 'self');
  const [selectedModel, setSelectedModel] = useState<string>(MODEL_OPTIONS[0].id);
  const [usedModel, setUsedModel] = useState<string>('');
  const [concern, setConcern] = useState('');
  const [includePartner, setIncludePartner] = useState<boolean>(Boolean(partner));
  const [ephemeralKey, setEphemeralKey] = useState('');
  const [showKeyBox, setShowKeyBox] = useState(false);

  const [letter, setLetter] = useState('');
  const [sourceType, setSourceType] = useState<'gemini-live' | 'deterministic-preview' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [needsApiKey, setNeedsApiKey] = useState(false);
  const [copied, setCopied] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const requestLetter = async (previewOnly = false) => {
    if (concern.trim().length < 4) {
      setErrorMsg('현재 겪고 계신 고민이나 상황을 한 문장(4자 이상)으로 적어주세요.');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setErrorMsg(null);
    setLetter('');
    setSourceType(null);

    try {
      const payload = {
        nickname: me.nickname,
        scores: extractScoreNumbers(me),
        concern: concern.trim(),
        topic,
        model: selectedModel,
        partner:
          partner && includePartner
            ? {
                nickname: partner.nickname,
                scores: extractScoreNumbers(partner),
              }
            : undefined,
        ephemeralApiKey: ephemeralKey.trim() || undefined,
        previewOnly,
      };

      const res = await fetch('/api/counsel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as {
          error?: string;
          code?: string;
        };
        if (res.status === 428 || errJson.code === 'missing_api_key') {
          setNeedsApiKey(true);
          setShowKeyBox(true);
        }
        setErrorMsg(errJson.error ?? '상담 편지 생성 요청 중 오류가 발생했습니다.');
        setIsLoading(false);
        return;
      }

      const headerSource = res.headers.get('X-Counsel-Source');

      if (headerSource === 'deterministic-preview') {
        const data = (await res.json()) as { letter?: string };
        setLetter(data.letter ?? '');
        setSourceType('deterministic-preview');
        setIsLoading(false);
        return;
      }

      setSourceType('gemini-live');
      setUsedModel(res.headers.get('X-Counsel-Model') || selectedModel);
      setNeedsApiKey(false);

      if (!res.body) {
        const text = await res.text();
        setLetter(text);
        setIsLoading(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setLetter(accumulated);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMsg('상담 편지 작성을 중단했습니다.');
      } else {
        setErrorMsg('네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setIsLoading(false);
  };

  const handleCopy = async () => {
    if (!letter) return;
    try {
      await navigator.clipboard.writeText(letter);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <section className="space-y-8">
      {/* 상단 설명 헤더 */}
      <div className="border-b border-[#e4e4e7] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
              AI PERSONALIZED COUNSELING LETTER
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#171717] sm:text-2xl">
              실시간 맞춤 상담 편지
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowKeyBox((v) => !v)}
            className="inline-flex items-center gap-1.5 border border-[#d4d4d8] bg-white px-3 py-1.5 text-xs font-medium text-[#525252] hover:bg-[#f4f4f5]"
          >
            <KeyRound className="h-3.5 w-3.5" />
            API 키 설정 {ephemeralKey ? '(입력됨)' : ''}
          </button>
        </div>
        <p className="mt-2 text-sm text-[#525252]">
          {me.nickname}님의 7대 기질·성격 점수{partner && includePartner ? `와 ${partner.nickname}님과의 기질 온도차` : ''}를 바탕으로,
          지금 가장 답답한 고민에 대한 현실적인 상담 답장을 실시간으로 작성해 드립니다.
        </p>
      </div>

      {/* 선택적 일회성 API 키 입력 패널 (.env.local 미설정 환경 지원) */}
      {showKeyBox && (
        <div className="border border-[#d4d4d8] bg-[#fafafa] p-4 text-xs text-[#525252]">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-[#171717]">
                Gemini API 키 연결 안내 (서버 <code className="bg-[#e4e4e7] px-1 py-0.5">.env.local</code> 미설정 시 사용)
              </p>
              <p className="mt-0.5 text-[#525252]">
                프로젝트 루트의 <code className="bg-[#e4e4e7] px-1 py-0.5">.env.local</code>에{' '}
                <code className="bg-[#e4e4e7] px-1 py-0.5">GEMINI_API_KEY</code>를 설정하면 아래 입력 없이 항상 작동합니다.
                지금 바로 브라우저에서 테스트하려면 키를 입력해 주세요 (세션 메모리에만 유지되며 저장되지 않습니다).
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="password"
              value={ephemeralKey}
              onChange={(e) => setEphemeralKey(e.target.value)}
              placeholder="AIza... 로 시작하는 Gemini API Key 입력"
              className="flex-1 border border-[#d4d4d8] bg-white px-3 py-2 font-mono text-xs text-[#171717] focus:border-[#0f766e] focus:outline-none"
            />
            {needsApiKey && (
              <button
                type="button"
                onClick={() => requestLetter(true)}
                className="border border-[#0f766e] bg-white px-3.5 py-2 text-xs font-semibold text-[#0f766e] hover:bg-[#f0fdfa]"
              >
                키 없이 규칙 기반 시범 편지 먼저 보기
              </button>
            )}
          </div>
        </div>
      )}

      {/* 입력 폼 컨테이너 */}
      <div className="border border-[#e4e4e7] bg-white p-5 sm:p-7">
        {/* AI 모델 선택 */}
        <div className="mb-5">
          <label
            htmlFor="gemini-model-select"
            className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#525252]"
          >
            상담 AI 모델 선택
          </label>
          <select
            id="gemini-model-select"
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="w-full border border-[#d4d4d8] bg-[#fafafa] px-3 py-2 text-xs font-medium text-[#171717] focus:border-[#0f766e] focus:bg-white focus:outline-none sm:max-w-md"
          >
            {MODEL_OPTIONS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        {/* 주제 선택 */}
        <div className="mb-5">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#525252]">
            1. 상담 주제 선택
          </label>
          <div className="flex flex-wrap gap-2">
            {TOPIC_OPTIONS.map((item) => {
              const active = topic === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTopic(item.id)}
                  className={`border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#0f766e] bg-[#0f766e] text-white'
                      : 'border-[#d4d4d8] bg-white text-[#525252] hover:border-[#737373] hover:text-[#171717]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2인 비교 데이터 포함 토글 (파트너 프로필이 있을 때만) */}
        {partner && (
          <div className="mb-5 flex items-center justify-between border border-[#fde68a] bg-[#fffbeb] px-4 py-2.5 text-xs">
            <span className="text-[#92400e]">
              비교 중인 <strong>{partner.nickname}</strong>님의 기질 데이터도 상담 편지 분석에 함께 반영할까요?
            </span>
            <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-[#92400e]">
              <input
                type="checkbox"
                checked={includePartner}
                onChange={(e) => setIncludePartner(e.target.checked)}
                className="h-4 w-4 accent-[#0f766e]"
              />
              함께 반영
            </label>
          </div>
        )}

        {/* 고민 예시 빠른 선택 */}
        <div className="mb-3">
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="concern-textarea"
              className="text-xs font-semibold uppercase tracking-wider text-[#525252]"
            >
              2. 지금 가장 답답하거나 위로받고 싶은 상황 (최대 500자)
            </label>
            <span className="font-mono text-xs text-[#737373]">{concern.length} / 500</span>
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5">
            {PROMPT_CHIPS[topic].map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setConcern(sample)}
                className="border border-[#e4e4e7] bg-[#fafafa] px-2.5 py-1.5 text-left text-xs text-[#525252] transition-colors hover:border-[#0f766e] hover:bg-[#f0fdfa] hover:text-[#134e4a]"
              >
                예시: &ldquo;{sample.slice(0, 42)}...&rdquo;
              </button>
            ))}
          </div>

          <textarea
            id="concern-textarea"
            rows={4}
            maxLength={500}
            value={concern}
            onChange={(e) => setConcern(e.target.value)}
            placeholder="예: 남편은 걱정이 아예 없고 저는 미리 대비해야 직성이 풀리다 보니 여행이나 집안일 계획을 세울 때마다 저만 예민한 사람이 되는 것 같아 억울하고 지칩니다."
            className="w-full border border-[#d4d4d8] bg-white p-3.5 text-sm leading-relaxed text-[#171717] placeholder:text-[#a1a1aa] focus:border-[#0f766e] focus:outline-none"
          />
        </div>

        {errorMsg && (
          <div className="mb-4 flex items-start gap-2 border border-[#fecaca] bg-[#fef2f2] p-3 text-xs text-[#b91c1c]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="flex-1">
              <p>{errorMsg}</p>
              {needsApiKey && (
                <button
                  type="button"
                  onClick={() => requestLetter(true)}
                  className="mt-2 inline-block font-semibold underline underline-offset-2"
                >
                  API 키 없이 규칙 기반 맞춤 시범 편지 바로 확인하기 →
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-xs text-[#737373]">
            개인 실명이나 민감한 고유식별정보 대신 상황과 감정 위주로 적어주시면 더 안전합니다.
          </p>

          {isLoading ? (
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex items-center gap-2 border border-[#b91c1c] bg-white px-5 py-2.5 text-sm font-semibold text-[#b91c1c] hover:bg-[#fef2f2]"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              작성 중단
            </button>
          ) : (
            <button
              type="button"
              onClick={() => requestLetter(false)}
              className="inline-flex items-center gap-2 bg-[#0f766e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#115e59]"
            >
              <Send className="h-4 w-4" />
              맞춤 상담 편지 받기
            </button>
          )}
        </div>
      </div>

      {/* 생성된 상담 편지 서신 영역 */}
      {(isLoading || letter) && (
        <article className="border border-[#d4d4d8] bg-white p-6 sm:p-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#e4e4e7] pb-4">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#0f766e]" />
              <span className="text-sm font-bold text-[#171717]">
                {me.nickname}님을 위한 기질·마음 상담 서신
              </span>
              {sourceType === 'gemini-live' && (
                <span className="bg-[#f0fdfa] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0f766e]">
                  Gemini Live ({usedModel || selectedModel})
                </span>
              )}
              {sourceType === 'deterministic-preview' && (
                <span className="bg-[#f4f4f5] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#525252]">
                  시범 미리보기 (규칙 엔진)
                </span>
              )}
            </div>

            {letter && !isLoading && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 border border-[#d4d4d8] px-3 py-1.5 text-xs font-medium text-[#525252] hover:bg-[#f4f4f5] hover:text-[#171717]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#15803d]" />
                    복사 완료
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    편지 전문 복사
                  </>
                )}
              </button>
            )}
          </div>

          {isLoading && !letter && (
            <div className="flex items-center gap-2.5 py-8 text-sm text-[#525252]">
              <Loader2 className="h-4 w-4 animate-spin text-[#0f766e]" />
              <span>7대 기질·성격 지표를 대조하며 상담 편지를 한 줄씩 작성하고 있습니다...</span>
            </div>
          )}

          {letter && (
            <div className="whitespace-pre-line text-[15px] leading-8 text-[#262626]">
              {letter}
              {isLoading && (
                <span className="ml-1 inline-block h-4 w-1.5 animate-pulse bg-[#0f766e] align-middle" />
              )}
            </div>
          )}
        </article>
      )}
    </section>
  );
}
