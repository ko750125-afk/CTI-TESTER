'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Check,
  Grid,
  Link2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { getQuestionsByMode, SCALE_META } from '@/lib/questions';
import {
  clearProgressFromStorage,
  encodeProgressToCode,
  findNextUnansweredIndex,
  saveProgressToStorage,
} from '@/lib/share';
import { AssessmentMode } from '@/lib/types';

interface QuizRunnerProps {
  mode: AssessmentMode;
  nickname: string;
  initialAnswers?: Record<number, number>;
  initialIndex?: number;
  invitedCode?: string | null;
  invitedByNickname?: string | null;
  onComplete: (answers: Record<number, number>) => void;
  onSaveAndExit: () => void;
}

const LIKERT_OPTIONS = [
  { value: 1, label: '전혀 그렇지 않다' },
  { value: 2, label: '대체로 그렇지 않다' },
  { value: 3, label: '보통이다 (반반이다)' },
  { value: 4, label: '대체로 그렇다' },
  { value: 5, label: '매우 그렇다' },
];

export function QuizRunner({
  mode,
  nickname,
  initialAnswers,
  initialIndex = 0,
  invitedCode,
  invitedByNickname,
  onComplete,
  onSaveAndExit,
}: QuizRunnerProps) {
  const questions = useMemo(() => getQuestionsByMode(mode), [mode]);
  const [answers, setAnswers] = useState<Record<number, number>>(initialAnswers ?? {});
  const [currentIndex, setCurrentIndex] = useState<number>(() =>
    findNextUnansweredIndex(mode, initialAnswers ?? {}, initialIndex)
  );
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string>('');
  const [resumeLinkCopied, setResumeLinkCopied] = useState(false);
  const [showQuestionMap, setShowQuestionMap] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const currentQuestion = questions[currentIndex];
  const answeredCount = useMemo(
    () => questions.filter((q) => typeof answers[q.id] === 'number').length,
    [questions, answers]
  );
  const progressPct = Math.round((answeredCount / questions.length) * 100);
  const allAnswered = answeredCount === questions.length;

  // 응답 변경 시마다 localStorage에 즉시 자동 저장 (외부 시스템 동기화)
  useEffect(() => {
    saveProgressToStorage({
      mode,
      nickname,
      answers,
      currentIndex,
      updatedAt: new Date().toISOString(),
    });
  }, [mode, nickname, answers, currentIndex]);

  const handleExplicitSaveAndExit = () => {
    saveProgressToStorage({
      mode,
      nickname,
      answers,
      currentIndex,
      updatedAt: new Date().toISOString(),
    });
    onSaveAndExit();
  };

  const handleCopyResumeLink = async () => {
    try {
      const code = encodeProgressToCode({
        mode,
        nickname,
        answers,
        currentIndex,
        updatedAt: new Date().toISOString(),
      });
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const inviteSuffix = invitedCode ? `&invite=${encodeURIComponent(invitedCode)}` : '';
      const url = `${origin}/?resume=${encodeURIComponent(code)}${inviteSuffix}`;
      await navigator.clipboard.writeText(url);
      setResumeLinkCopied(true);
      window.setTimeout(() => setResumeLinkCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleSelectValue = useCallback(
    (val: number) => {
      if (isTransitioning || !currentQuestion) return;
      const updated = { ...answers, [currentQuestion.id]: val };
      setAnswers(updated);
      const now = new Date();
      setLastSavedAt(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      );

      const everyDone = questions.every((q) => typeof updated[q.id] === 'number');

      if (everyDone && currentIndex === questions.length - 1) {
        setIsTransitioning(true);
        window.setTimeout(() => {
          clearProgressFromStorage();
          onComplete(updated);
        }, 220);
        return;
      }

      // 다음 미응답 문항 또는 바로 다음 문항으로 이동
      if (currentIndex < questions.length - 1) {
        setIsTransitioning(true);
        window.setTimeout(() => {
          setCurrentIndex((prev) => Math.min(prev + 1, questions.length - 1));
          setIsTransitioning(false);
        }, 170);
      } else {
        // 마지막 번호에서 답했지만 중간에 건너뛴 미응답 문항이 있는 경우 그 문항으로 이동
        const missingIdx = questions.findIndex((q) => typeof updated[q.id] !== 'number');
        if (missingIdx !== -1) {
          setIsTransitioning(true);
          window.setTimeout(() => {
            setCurrentIndex(missingIdx);
            setIsTransitioning(false);
          }, 170);
        }
      }
    },
    [answers, currentIndex, currentQuestion, isTransitioning, onComplete, questions]
  );

  // 숫자키 1~5 및 좌우 화살표 단축키 지원
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key >= '1' && e.key <= '5') {
        handleSelectValue(Number(e.key));
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((idx) => idx - 1);
      } else if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
        setCurrentIndex((idx) => idx + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, handleSelectValue, questions.length]);

  const handleQuickDemoFill = () => {
    const demoAnswers: Record<number, number> = {};
    questions.forEach((q, idx) => {
      const pattern = [4, 5, 2, 4, 3, 5, 2];
      demoAnswers[q.id] = answers[q.id] ?? pattern[idx % pattern.length];
    });
    clearProgressFromStorage();
    onComplete(demoAnswers);
  };

  const scaleMeta = SCALE_META[currentQuestion.scale];
  const currentSelected = answers[currentQuestion.id];

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      {/* 상단 저장 & 네비게이션 바 */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e4e7] pb-4">
        <button
          type="button"
          onClick={handleExplicitSaveAndExit}
          className="inline-flex items-center gap-1.5 border border-[#d4d4d8] bg-white px-3 py-1.5 text-xs font-semibold text-[#171717] transition-colors hover:bg-[#f4f4f5]"
        >
          <BookmarkCheck className="h-3.5 w-3.5 text-[#0f766e]" />
          임시 저장 후 나가기
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#525252]">
          <span className="inline-flex items-center gap-1 bg-[#f0fdfa] px-2 py-1 font-medium text-[#0f766e]">
            <Check className="h-3 w-3" />
            자동 저장됨 {lastSavedAt ? `(${lastSavedAt})` : ''}
          </span>

          <button
            type="button"
            onClick={handleCopyResumeLink}
            className="inline-flex items-center gap-1 border border-[#d4d4d8] bg-white px-2.5 py-1 text-xs font-medium text-[#525252] transition-colors hover:border-[#0f766e] hover:text-[#0f766e]"
            title="다른 기기나 카카오톡에서도 지금 위치부터 이어서 할 수 있는 링크를 복사합니다"
          >
            {resumeLinkCopied ? (
              <>
                <Check className="h-3 w-3 text-[#15803d]" />
                이어하기 링크 복사됨
              </>
            ) : (
              <>
                <Link2 className="h-3 w-3" />
                이어하기 링크 복사
              </>
            )}
          </button>
        </div>
      </div>

      {invitedByNickname && (
        <div className="mb-6 border border-[#fde68a] bg-[#fffbeb] px-4 py-3 text-xs text-[#92400e]">
          검사를 완료하면 <strong className="font-semibold">{invitedByNickname}</strong>님과의{' '}
          <strong className="font-semibold">2인 기질 궁합 및 갈등 통역 리포트</strong>가 자동으로 연결됩니다.
        </div>
      )}

      {/* 진행률 헤더 및 문항 이동 맵 토글 */}
      <div className="mb-6">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xl font-bold text-[#0f766e] tabular-nums">
              {String(currentIndex + 1).padStart(2, '0')}
            </span>
            <span className="font-mono text-sm text-[#737373] tabular-nums">
              / {questions.length}
            </span>
            <span className="ml-1 rounded bg-[#f4f4f5] px-2 py-0.5 text-xs font-medium text-[#525252]">
              {nickname}님 · {scaleMeta.category === 'temperament' ? '타고난 기질' : '후천적 성격'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-medium text-[#525252] tabular-nums">
              응답 {answeredCount}/{questions.length} ({progressPct}%)
            </span>
            <button
              type="button"
              onClick={() => setShowQuestionMap((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f766e] hover:underline"
            >
              <Grid className="h-3.5 w-3.5" />
              {showQuestionMap ? '문항 맵 닫기' : '문항 목록'}
            </button>
          </div>
        </div>

        <div className="h-1.5 w-full overflow-hidden bg-[#e4e4e7]">
          <div
            className="h-full bg-[#0f766e] transition-all duration-300 ease-out"
            style={{ width: `${Math.max(3, progressPct)}%` }}
          />
        </div>

        {/* 접기/펼치기 가능한 전체 문항 번호 점프 맵 */}
        {showQuestionMap && (
          <div className="mt-3 border border-[#e4e4e7] bg-white p-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#525252]">
              <span>번호를 누르면 해당 문항으로 즉시 이동합니다.</span>
              {!allAnswered && (
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = findNextUnansweredIndex(mode, answers, -1);
                    setCurrentIndex(nextIdx);
                    setShowQuestionMap(false);
                  }}
                  className="font-semibold text-[#0f766e] hover:underline"
                >
                  첫 미응답 문항으로 이동 →
                </button>
              )}
            </div>
            <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-10">
              {questions.map((q, idx) => {
                const isDone = typeof answers[q.id] === 'number';
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setShowQuestionMap(false);
                    }}
                    className={`h-8 font-mono text-xs font-semibold transition-colors ${
                      isCurrent
                        ? 'border-2 border-[#171717] bg-[#171717] text-white'
                        : isDone
                        ? 'border border-[#99f6e4] bg-[#f0fdfa] text-[#0f766e]'
                        : 'border border-[#e4e4e7] bg-[#fafafa] text-[#737373] hover:border-[#a1a1aa]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 문항 본문 시트 */}
      <div
        className={`border border-[#e4e4e7] bg-white p-6 sm:p-9 transition-opacity duration-150 ${
          isTransitioning ? 'opacity-60' : 'opacity-100'
        }`}
      >
        <div className="mb-3 flex items-center justify-between text-xs text-[#737373]">
          <span>오래 고민하지 말고 평소 내 모습에 가장 가까운 느낌을 골라주세요.</span>
          <span className="hidden sm:inline font-mono">단축키 1 ~ 5</span>
        </div>

        <h2 className="mb-8 min-h-[4.5rem] text-lg font-semibold leading-relaxed text-[#171717] sm:text-xl">
          {currentQuestion.text}
        </h2>

        {/* 5점 리커트 선택지 */}
        <div className="space-y-2.5" role="radiogroup" aria-label="문항 응답 선택">
          {LIKERT_OPTIONS.map((opt) => {
            const selected = currentSelected === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => handleSelectValue(opt.value)}
                className={`group flex w-full items-center justify-between border px-4 py-3.5 text-left transition-all ${
                  selected
                    ? 'border-[#0f766e] bg-[#f0fdfa] text-[#134e4a]'
                    : 'border-[#e4e4e7] bg-white text-[#171717] hover:border-[#a1a1aa] hover:bg-[#fafafa]'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`flex h-6 w-6 items-center justify-center font-mono text-xs font-semibold transition-colors ${
                      selected
                        ? 'bg-[#0f766e] text-white'
                        : 'border border-[#d4d4d8] bg-[#fafafa] text-[#525252] group-hover:border-[#737373]'
                    }`}
                  >
                    {opt.value}
                  </span>
                  <span className="text-sm font-medium sm:text-base">{opt.label}</span>
                </div>

                {selected && <Check className="h-4 w-4 text-[#0f766e]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 하단 이동 & 임시저장 컨트롤 */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((idx) => Math.max(0, idx - 1))}
            className="inline-flex items-center gap-1.5 border border-[#d4d4d8] bg-white px-3.5 py-2 text-xs font-medium text-[#171717] transition-colors hover:bg-[#f4f4f5] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            이전 문항
          </button>

          <button
            type="button"
            disabled={currentIndex >= questions.length - 1}
            onClick={() => setCurrentIndex((idx) => Math.min(questions.length - 1, idx + 1))}
            className="inline-flex items-center gap-1.5 border border-[#d4d4d8] bg-white px-3.5 py-2 text-xs font-medium text-[#171717] transition-colors hover:bg-[#f4f4f5] disabled:cursor-not-allowed disabled:opacity-40"
          >
            다음 문항
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {allAnswered ? (
            <button
              type="button"
              onClick={() => {
                clearProgressFromStorage();
                onComplete(answers);
              }}
              className="inline-flex items-center gap-1.5 bg-[#0f766e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#115e59]"
            >
              결과 분석 보기
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleExplicitSaveAndExit}
              className="inline-flex items-center gap-1.5 border border-[#0f766e] bg-[#f0fdfa] px-3.5 py-2 text-xs font-semibold text-[#0f766e] transition-colors hover:bg-[#ccfbf1]"
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              여기까지 저장하고 나중에 이어하기
            </button>
          )}
        </div>
      </div>

      {/* 보조 유틸리티: 처음부터 초기화(실수 방지 확인) / 빠른 시범 응답 */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#e4e4e7] pt-4 text-xs text-[#737373]">
        {confirmReset ? (
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#b91c1c]">응답을 모두 지울까요?</span>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setCurrentIndex(0);
                clearProgressFromStorage();
                setConfirmReset(false);
              }}
              className="bg-[#b91c1c] px-2.5 py-1 font-semibold text-white"
            >
              초기화 확인
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="border border-[#d4d4d8] bg-white px-2.5 py-1 text-[#525252]"
            >
              취소
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1 hover:text-[#171717]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            응답 초기화
          </button>
        )}

        <button
          type="button"
          onClick={handleQuickDemoFill}
          className="inline-flex items-center gap-1 text-[#525252] underline decoration-[#d4d4d8] underline-offset-4 hover:text-[#0f766e]"
          title="나머지 문항을 샘플 응답으로 채워 리포트 화면을 즉시 확인합니다"
        >
          <Sparkles className="h-3.5 w-3.5" />
          샘플 응답으로 결과 즉시 미리보기
        </button>
      </div>
    </div>
  );
}
