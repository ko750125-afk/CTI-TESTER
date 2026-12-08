'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  Check,
  Clock,
  Compass,
  FileText,
  History,
  Layers,
  Link2,
  Trash2,
  Users,
} from 'lucide-react';
import { CHARACTER_SCALES, getQuestionsByMode, SCALE_META, TEMPERAMENT_SCALES } from '@/lib/questions';
import { evaluateAnswers } from '@/lib/scoring';
import {
  clearProgressFromStorage,
  decodeCodeToProfile,
  decodeCodeToProgress,
  encodeProfileToCode,
  encodeProgressToCode,
  findNextUnansweredIndex,
  formatSavedTimeLabel,
  loadLatestProfileFromStorage,
  loadProgressFromStorage,
  SavedProgress,
  saveLatestProfileToStorage,
  saveProgressToStorage,
} from '@/lib/share';
import { AssessmentMode, AssessmentProfile } from '@/lib/types';
import { QuizRunner } from './QuizRunner';
import { ReportTab, ReportView } from './ReportView';

type AppStage = 'landing' | 'quiz' | 'report';

export function MindTemperamentApp() {
  const [stage, setStage] = useState<AppStage>('landing');
  const [selectedMode, setSelectedMode] = useState<AssessmentMode>('quick');
  const [nickname, setNickname] = useState<string>('');

  const [savedProgress, setSavedProgress] = useState<SavedProgress | null>(null);
  const [latestSavedProfile, setLatestSavedProfile] = useState<AssessmentProfile | null>(null);
  const [justSavedBanner, setJustSavedBanner] = useState<boolean>(false);
  const [pendingOverwriteMode, setPendingOverwriteMode] = useState<AssessmentMode | null>(null);
  const [resumeLinkCopied, setResumeLinkCopied] = useState<boolean>(false);

  const [activeProfile, setActiveProfile] = useState<AssessmentProfile | null>(null);
  const [partnerProfile, setPartnerProfile] = useState<AssessmentProfile | null>(null);
  const [invitedPartner, setInvitedPartner] = useState<AssessmentProfile | null>(null);
  const [invitedRawCode, setInvitedRawCode] = useState<string | null>(null);
  const [initialReportTab, setInitialReportTab] = useState<ReportTab>('profile');

  const [resumeState, setResumeState] = useState<{
    answers?: Record<number, number>;
    index?: number;
  }>({});

  // 초기 마운트: URL 공유 파라미터(?r=, ?resume=, ?invite=, ?p=) 및 localStorage 복원
  useEffect(() => {
    window.queueMicrotask(() => {
      const progress = loadProgressFromStorage();
      const latest = loadLatestProfileFromStorage();
      setSavedProgress(progress);
      setLatestSavedProfile(latest);

      const params = new URLSearchParams(window.location.search);
      const resultCode = params.get('r');
      const partnerCode = params.get('p');
      const inviteCode = params.get('invite');
      const resumeCode = params.get('resume');

      if (inviteCode) {
        const inviter = decodeCodeToProfile(inviteCode);
        if (inviter) {
          setInvitedPartner(inviter);
          setInvitedRawCode(inviteCode);
        }
      }

      // 기기 간 이어하기 링크(?resume=)로 접속한 경우 즉시 복원 후 설문 화면 진입
      if (resumeCode) {
        const restored = decodeCodeToProgress(resumeCode);
        if (restored) {
          saveProgressToStorage(restored);
          setSavedProgress(restored);
          setSelectedMode(restored.mode);
          setNickname(restored.nickname);
          setResumeState({
            answers: restored.answers,
            index: restored.currentIndex,
          });
          setStage('quiz');
          return;
        }
      }

      if (resultCode) {
        const decodedMe = decodeCodeToProfile(resultCode);
        if (decodedMe) {
          setActiveProfile(decodedMe);
          if (partnerCode) {
            const decodedPartner = decodeCodeToProfile(partnerCode);
            if (decodedPartner) {
              setPartnerProfile(decodedPartner);
              setInitialReportTab('couple');
            }
          }
          setStage('report');
          return;
        }
      }
    });
  }, []);

  const hasSavedAnswers =
    Boolean(savedProgress) && Object.keys(savedProgress?.answers ?? {}).length > 0;

  const executeStartFreshQuiz = (mode: AssessmentMode) => {
    clearProgressFromStorage();
    setSavedProgress(null);
    setPendingOverwriteMode(null);
    setJustSavedBanner(false);
    setSelectedMode(mode);
    setResumeState({});
    setStage('quiz');
  };

  const handleRequestStartNewQuiz = (mode: AssessmentMode) => {
    // 저장된 설문이 있으면 실수로 덮어쓰지 않도록 먼저 확인 가드를 띄움
    if (hasSavedAnswers) {
      setPendingOverwriteMode(mode);
      return;
    }
    executeStartFreshQuiz(mode);
  };

  const handleResumeQuiz = () => {
    if (!savedProgress) return;
    const nextIdx = findNextUnansweredIndex(
      savedProgress.mode,
      savedProgress.answers,
      savedProgress.currentIndex
    );
    setSelectedMode(savedProgress.mode);
    setNickname(savedProgress.nickname);
    setPendingOverwriteMode(null);
    setJustSavedBanner(false);
    setResumeState({
      answers: savedProgress.answers,
      index: nextIdx,
    });
    setStage('quiz');
  };

  const handleCopySavedResumeLink = async () => {
    if (!savedProgress) return;
    try {
      const code = encodeProgressToCode(savedProgress);
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const inviteSuffix = invitedRawCode ? `&invite=${encodeURIComponent(invitedRawCode)}` : '';
      const url = `${origin}/?resume=${encodeURIComponent(code)}${inviteSuffix}`;
      await navigator.clipboard.writeText(url);
      setResumeLinkCopied(true);
      window.setTimeout(() => setResumeLinkCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleOpenSavedProfile = () => {
    if (!latestSavedProfile) return;
    setActiveProfile(latestSavedProfile);
    if (invitedPartner) {
      setPartnerProfile(invitedPartner);
      setInitialReportTab('couple');
    } else {
      setInitialReportTab('profile');
    }
    setStage('report');
  };

  const handleQuizComplete = (answers: Record<number, number>) => {
    const cleanName = nickname.trim() || '내담자';
    const profile = evaluateAnswers(answers, selectedMode, cleanName);
    saveLatestProfileToStorage(profile);
    setLatestSavedProfile(profile);
    setSavedProgress(null);
    setJustSavedBanner(false);
    setActiveProfile(profile);

    if (invitedPartner) {
      setPartnerProfile(invitedPartner);
      setInitialReportTab('couple');
      if (typeof window !== 'undefined') {
        const myCode = encodeProfileToCode(profile);
        const pCode = encodeProfileToCode(invitedPartner);
        window.history.replaceState(
          null,
          '',
          `/?r=${encodeURIComponent(myCode)}&p=${encodeURIComponent(pCode)}`
        );
      }
    } else {
      setInitialReportTab('profile');
      if (typeof window !== 'undefined') {
        const myCode = encodeProfileToCode(profile);
        window.history.replaceState(null, '', `/?r=${encodeURIComponent(myCode)}`);
      }
    }

    setStage('report');
  };

  const handleSaveAndExitFromQuiz = () => {
    if (typeof window !== 'undefined') {
      const cleanUrl = invitedRawCode ? `/?invite=${encodeURIComponent(invitedRawCode)}` : '/';
      window.history.replaceState(null, '', cleanUrl);
    }
    setSavedProgress(loadProgressFromStorage());
    setJustSavedBanner(true);
    setStage('landing');
  };

  const handleRestartToLanding = () => {
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '/');
    }
    setInvitedPartner(null);
    setInvitedRawCode(null);
    setPartnerProfile(null);
    setSavedProgress(loadProgressFromStorage());
    setStage('landing');
  };

  if (stage === 'quiz') {
    return (
      <QuizRunner
        mode={selectedMode}
        nickname={nickname.trim() || '내담자'}
        initialAnswers={resumeState.answers}
        initialIndex={resumeState.index}
        invitedCode={invitedRawCode}
        invitedByNickname={invitedPartner?.nickname ?? null}
        onComplete={handleQuizComplete}
        onSaveAndExit={handleSaveAndExitFromQuiz}
      />
    );
  }

  if (stage === 'report' && activeProfile) {
    return (
      <ReportView
        me={activeProfile}
        partner={partnerProfile}
        initialTab={initialReportTab}
        onSelectPartner={setPartnerProfile}
        onRestart={handleRestartToLanding}
      />
    );
  }

  // 저장된 설문 메타 계산
  const savedTotalQuestions = savedProgress
    ? getQuestionsByMode(savedProgress.mode).length
    : 0;
  const savedAnsweredCount = savedProgress
    ? Object.keys(savedProgress.answers).length
    : 0;
  const savedPct =
    savedTotalQuestions > 0 ? Math.round((savedAnsweredCount / savedTotalQuestions) * 100) : 0;
  const savedNextNumber = savedProgress
    ? findNextUnansweredIndex(
        savedProgress.mode,
        savedProgress.answers,
        savedProgress.currentIndex
      ) + 1
    : 1;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-16">
      {/* 상단 브랜드 바 */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#e4e4e7] pb-5">
        <div className="flex items-center gap-2.5">
          <Compass className="h-5 w-5 text-[#0f766e]" />
          <span className="text-base font-bold tracking-tight text-[#171717]">마음나침반</span>
          <span className="font-mono text-xs text-[#737373]">7-FACTOR DOSSIER</span>
        </div>

        {latestSavedProfile && (
          <button
            type="button"
            onClick={handleOpenSavedProfile}
            className="inline-flex items-center gap-1.5 border border-[#d4d4d8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#171717] transition-colors hover:bg-[#f4f4f5]"
          >
            <History className="h-3.5 w-3.5 text-[#0f766e]" />
            최근 완료한 결과 보기 ({latestSavedProfile.nickname})
          </button>
        )}
      </div>

      {/* 방금 임시 저장하고 나왔을 때 안내 메시지 */}
      {justSavedBanner && hasSavedAnswers && (
        <div className="mb-6 flex items-start gap-2.5 border border-[#15803d] bg-[#f0fdf4] px-4 py-3 text-xs text-[#166534]">
          <BookmarkCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
          <div>
            <p className="font-bold">설문 진행 상태가 안전하게 임시 저장되었습니다.</p>
            <p className="mt-0.5">
              이 브라우저로 다시 접속하시면 언제든 멈춘 지점부터 이어하실 수 있으며, 휴대폰이나 다른 PC에서 이어하시려면 아래{' '}
              <strong>이어하기 링크 복사</strong> 버튼을 눌러 링크를 보관해 주세요.
            </p>
          </div>
        </div>
      )}

      {/* 상대방 비교 초대 수신 배너 */}
      {invitedPartner && (
        <div className="mb-8 border border-[#d97706] bg-[#fffbeb] p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#b45309]">
                RELATIONSHIP COMPARISON INVITATION
              </p>
              <h2 className="mt-1 text-base font-bold text-[#171717]">
                {invitedPartner.nickname}님이 2인 기질 궁합 & 갈등 통역 비교를 요청했습니다.
              </h2>
              <p className="mt-0.5 text-xs text-[#525252]">
                아래에서 검사를 완료하시면 두 사람의 기질 지도 비교와 맞춤 대화법이 즉시 열립니다.
              </p>
            </div>
            {latestSavedProfile && (
              <button
                type="button"
                onClick={handleOpenSavedProfile}
                className="shrink-0 bg-[#d97706] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#b45309]"
              >
                내 기존 결과({latestSavedProfile.nickname})로 즉시 비교하기 →
              </button>
            )}
          </div>
        </div>
      )}

      {/* 저장된 설문 이어하기 전용 하이라이트 패널 */}
      {hasSavedAnswers && savedProgress && (
        <section
          aria-label="저장된 설문 이어하기"
          className="mb-10 border-2 border-[#0f766e] bg-white p-5 sm:p-7"
        >
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 bg-[#0f766e] px-2 py-0.5 font-semibold text-white">
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  임시 저장된 설문 있음
                </span>
                <span className="font-medium text-[#525252]">
                  {formatSavedTimeLabel(savedProgress.updatedAt)}
                </span>
              </div>

              <h2 className="text-lg font-bold text-[#171717] sm:text-xl">
                {savedProgress.nickname || '내담자'}님의{' '}
                {savedProgress.mode === 'full' ? '정밀 70문항' : '간편 35문항'} 검사 ({savedAnsweredCount}/
                {savedTotalQuestions}문항 완료 · {savedPct}%)
              </h2>

              <div className="h-2 w-full max-w-lg overflow-hidden bg-[#e4e4e7]">
                <div
                  className="h-full bg-[#0f766e] transition-all"
                  style={{ width: `${Math.max(4, savedPct)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleResumeQuiz}
                className="inline-flex items-center gap-2 bg-[#0f766e] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#115e59]"
              >
                {savedNextNumber}번 문항부터 이어서 하기
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleCopySavedResumeLink}
                className="inline-flex items-center gap-1.5 border border-[#d4d4d8] bg-white px-3.5 py-3 text-xs font-semibold text-[#171717] transition-colors hover:bg-[#f4f4f5]"
                title="다른 스마트폰이나 PC에서도 이어서 할 수 있는 링크를 복사합니다"
              >
                {resumeLinkCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#15803d]" />
                    이어하기 링크 복사됨
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5 text-[#0f766e]" />
                    다른 기기 이어하기 링크
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  clearProgressFromStorage();
                  setSavedProgress(null);
                  setJustSavedBanner(false);
                  setPendingOverwriteMode(null);
                }}
                className="inline-flex items-center gap-1 border border-[#e4e4e7] bg-[#fafafa] px-3 py-3 text-xs font-medium text-[#737373] transition-colors hover:border-[#b91c1c] hover:text-[#b91c1c]"
                title="임시 저장된 기록 삭제"
              >
                <Trash2 className="h-3.5 w-3.5" />
                삭제
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 메인 비대칭 2단 히어로 & 검사 시작 패널 */}
      <section className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7 space-y-6">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
            TEMPERAMENT & CHARACTER INVENTORY FRAMEWORK
          </p>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#171717] sm:text-4xl">
            미워했던 내 모습과 우리의 갈등,
            <br />
            악의가 아니라 기질의 차이입니다.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-[#404040]">
            사람의 마음은 평생 변하지 않는 <strong>타고난 반응 설계도(기질 4요인)</strong>와,
            경험과 노력으로 단단해지는 <strong>삶의 운전 실력(성격 3요인)</strong>으로 나뉩니다.
            두 가지를 분리해 읽으면 나를 향한 자책이 멈추고 가족·배우자와의 갈등이 통역됩니다.
          </p>

          <div className="divide-y divide-[#e4e4e7] border-t border-b border-[#e4e4e7] pt-2">
            <div className="flex items-start gap-3.5 py-4">
              <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]" />
              <div>
                <h2 className="text-sm font-bold text-[#171717]">
                  타고난 기질 4축 × 후천적 성격 3축 입체 분리 진단
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[#525252]">
                  단순 유형 라벨링을 넘어 내 안의 엑셀(자극추구), 브레이크(위험회피), 안테나(사회적 민감성), 엔진(인내력)과 현재 마음 근육 상태를 교차 분석합니다.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 py-4">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]" />
              <div>
                <h2 className="text-sm font-bold text-[#171717]">
                  부부·커플·가족 2인 기질 궁합 & 갈등 통역기
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[#525252]">
                  회원가입 없이 링크 공유만으로 상대방과 기질 지도를 겹쳐 보고, 반복되는 싸움의 원인과 실전 대화 문장을 확인합니다.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 py-4">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]" />
              <div>
                <h2 className="text-sm font-bold text-[#171717]">
                  Gemini AI 기반 실시간 맞춤 상담 편지
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-[#525252]">
                  검사 점수 조합과 지금 가장 답답한 고민 한 줄을 연결해 상담사가 직접 쓴 듯한 따뜻한 현실 처방 서신을 받아봅니다.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 우측 인터랙티브 검사 시작 설정 시트 */}
        <div className="lg:col-span-5 border-2 border-[#171717] bg-white p-6 sm:p-8">
          <h2 className="text-lg font-bold text-[#171717]">
            {hasSavedAnswers ? '새 검사 시작하기' : '검사 시작하기'}
          </h2>
          <p className="mt-1 text-xs text-[#525252]">
            리포트와 상담 편지에 표기될 호칭을 입력하고 문항 모드를 선택해 주세요.
          </p>

          <div className="mt-5">
            <label
              htmlFor="nickname-input"
              className="mb-1.5 block text-xs font-semibold text-[#171717]"
            >
              이름 또는 닉네임 (선택)
            </label>
            <input
              id="nickname-input"
              type="text"
              maxLength={20}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="예: 홍길동, 엄마, 아내"
              className="w-full border border-[#d4d4d8] bg-[#fafafa] px-3.5 py-2.5 text-sm text-[#171717] placeholder:text-[#a1a1aa] focus:border-[#0f766e] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="mt-5 space-y-2.5">
            <span className="block text-xs font-semibold text-[#171717]">검사 모드 선택</span>

            <button
              type="button"
              onClick={() => {
                setSelectedMode('quick');
                setPendingOverwriteMode(null);
              }}
              className={`flex w-full items-start justify-between border p-4 text-left transition-all ${
                selectedMode === 'quick'
                  ? 'border-[#0f766e] bg-[#f0fdfa]'
                  : 'border-[#e4e4e7] bg-white hover:border-[#a1a1aa]'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#171717]">간편 핵심 모드</span>
                  <span className="bg-[#0f766e] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                    35문항
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#525252]">
                  7대 척도별 핵심 5문항씩 빠르게 측정하여 전체 기질 윤곽을 확인합니다.
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-[#0f766e]">
                <Clock className="h-3.5 w-3.5" />약 3분
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedMode('full');
                setPendingOverwriteMode(null);
              }}
              className={`flex w-full items-start justify-between border p-4 text-left transition-all ${
                selectedMode === 'full'
                  ? 'border-[#0f766e] bg-[#f0fdfa]'
                  : 'border-[#e4e4e7] bg-white hover:border-[#a1a1aa]'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#171717]">정밀 심층 모드</span>
                  <span className="bg-[#171717] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                    70문항
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#525252]">
                  하위 성향과 역채점 일관성까지 척도별 10문항씩 세밀하게 진단합니다.
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-[#525252]">
                <Clock className="h-3.5 w-3.5" />약 7분
              </span>
            </button>
          </div>

          {/* 덮어쓰기 방지 가드 */}
          {pendingOverwriteMode ? (
            <div className="mt-5 border border-[#d97706] bg-[#fffbeb] p-4 text-xs text-[#92400e]">
              <p className="font-bold text-[#171717]">
                이미 저장된 설문({savedAnsweredCount}/{savedTotalQuestions}문항)이 있습니다.
              </p>
              <p className="mt-1">
                새 검사를 시작하면 기존 임시 저장 기록이 초기화됩니다. 어떻게 진행할까요?
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleResumeQuiz}
                  className="w-full bg-[#0f766e] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#115e59]"
                >
                  기존 설문 이어서 하기 ({savedNextNumber}번 문항부터)
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => executeStartFreshQuiz(pendingOverwriteMode)}
                    className="flex-1 border border-[#b45309] bg-white px-3 py-2 text-xs font-semibold text-[#b45309] hover:bg-[#fef3c7]"
                  >
                    기존 기록 지우고 새로 시작
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingOverwriteMode(null)}
                    className="border border-[#d4d4d8] bg-white px-3 py-2 text-xs text-[#525252]"
                  >
                    취소
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleRequestStartNewQuiz(selectedMode)}
              className={`mt-6 flex w-full items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold transition-colors ${
                hasSavedAnswers
                  ? 'border border-[#171717] bg-white text-[#171717] hover:bg-[#f4f4f5]'
                  : 'bg-[#0f766e] text-white hover:bg-[#115e59]'
              }`}
            >
              {selectedMode === 'quick' ? '35문항 간편 검사 새로 시작' : '70문항 정밀 검사 새로 시작'}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          <p className="mt-3 text-center text-[11px] text-[#737373]">
            문항을 선택할 때마다 자동 저장되며 언제든 멈추고 나중에 이어서 진행할 수 있습니다.
          </p>
        </div>
      </section>

      {/* 하단 7대 척도 아키텍처 매트릭스 */}
      <section className="mt-16 border-t border-[#e4e4e7] pt-12">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
              ASSESSMENT ARCHITECTURE
            </span>
            <h2 className="mt-1 text-xl font-bold text-[#171717]">
              무엇을 측정하나요? (기질 4요인 × 성격 3요인)
            </h2>
          </div>
          <p className="text-xs text-[#525252]">
            타고난 감정 반응과 후천적인 자기 조율력을 구분하는 7가지 심리 나침반
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <div className="mb-3 flex items-center justify-between border-b-2 border-[#0f766e] pb-2">
              <span className="text-sm font-bold text-[#171717]">타고난 기질 (Temperament)</span>
              <span className="text-xs text-[#0f766e]">선천적 자동 반응 · 평생 유지</span>
            </div>
            <div className="divide-y divide-[#e4e4e7]">
              {TEMPERAMENT_SCALES.map((id) => {
                const m = SCALE_META[id];
                return (
                  <div key={id} className="py-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#171717]">
                        {m.name}{' '}
                        <span className="font-mono text-xs text-[#737373]">({m.id})</span>
                      </span>
                      <span className="bg-[#f4f4f5] px-2 py-0.5 text-[11px] font-medium text-[#525252]">
                        {m.metaphor}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#525252]">{m.summary}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between border-b-2 border-[#171717] pb-2">
              <span className="text-sm font-bold text-[#171717]">가꿔온 성격 (Character)</span>
              <span className="text-xs text-[#525252]">후천적 마음 근육 · 성장 가능</span>
            </div>
            <div className="divide-y divide-[#e4e4e7]">
              {CHARACTER_SCALES.map((id) => {
                const m = SCALE_META[id];
                return (
                  <div key={id} className="py-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#171717]">
                        {m.name}{' '}
                        <span className="font-mono text-xs text-[#737373]">({m.id})</span>
                      </span>
                      <span className="bg-[#f4f4f5] px-2 py-0.5 text-[11px] font-medium text-[#525252]">
                        {m.metaphor}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#525252]">{m.summary}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <footer className="mt-14 border-t border-[#e4e4e7] pt-6 text-xs text-[#737373]">
        본 서비스는 공개된 심리생물학적 7요인 모델 학술 개념을 바탕으로 독자 창작된 자가이해용 웹앱이며, 공인 임상 심리검사(TCI 등)와 무관한 비임상 참고 콘텐츠입니다.
      </footer>
    </div>
  );
}
