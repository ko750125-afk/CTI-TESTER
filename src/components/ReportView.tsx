'use client';

import React, { useState } from 'react';
import {
  Check,
  Compass,
  Mail,
  Printer,
  RotateCcw,
  Share2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { CHARACTER_SCALES, SCALE_META, TEMPERAMENT_SCALES } from '@/lib/questions';
import { encodeProfileToCode } from '@/lib/share';
import { AssessmentProfile, ScaleId } from '@/lib/types';
import { CounselLetterPanel } from './CounselLetterPanel';
import { CoupleComparisonView } from './CoupleComparisonView';
import { TemperamentRadarChart } from './TemperamentRadarChart';

export type ReportTab = 'profile' | 'couple' | 'counsel';

interface ReportViewProps {
  me: AssessmentProfile;
  partner: AssessmentProfile | null;
  initialTab?: ReportTab;
  onSelectPartner: (partner: AssessmentProfile | null) => void;
  onRestart: () => void;
}

function getTraitText(id: ScaleId, level: 'low' | 'mid' | 'high'): string {
  const meta = SCALE_META[id];
  if (level === 'low') return meta.lowTrait;
  if (level === 'high') return meta.highTrait;
  return meta.midTrait;
}

export function ReportView({
  me,
  partner,
  initialTab = 'profile',
  onSelectPartner,
  onRestart,
}: ReportViewProps) {
  const [activeTab, setActiveTab] = useState<ReportTab>(initialTab);
  const [linkCopied, setLinkCopied] = useState(false);

  const handleCopyMyResultLink = async () => {
    try {
      const code = encodeProfileToCode(me);
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const shareUrl = `${origin}/?r=${encodeURIComponent(code)}`;
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-12">
      {/* 상단 도시에(Dossier) 헤더 */}
      <header className="border-b-2 border-[#171717] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0f766e]">
            <Compass className="h-4 w-4" />
            <span className="font-mono uppercase tracking-wider">
              7-FACTOR TEMPERAMENT & CHARACTER DOSSIER
            </span>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMyResultLink}
              className="inline-flex items-center gap-1.5 border border-[#d4d4d8] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] transition-colors hover:bg-[#f4f4f5]"
            >
              {linkCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#15803d]" />
                  내 결과 링크 복사됨
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  결과 링크 저장·공유
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 border border-[#d4d4d8] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] transition-colors hover:bg-[#f4f4f5]"
            >
              <Printer className="h-3.5 w-3.5" />
              인쇄 / PDF
            </button>

            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 border border-[#d4d4d8] bg-white px-3 py-1.5 text-xs font-medium text-[#525252] transition-colors hover:bg-[#f4f4f5] hover:text-[#171717]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              새로 검사하기
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs text-[#525252]">
              {me.nickname}님의 나 사용 설명서 ·{' '}
              {me.mode === 'full' ? '정밀 70문항 진단' : '간편 35문항 진단'}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
              {me.archetype.title}
            </h1>
            <p className="mt-1 text-sm text-[#525252]">{me.archetype.subtitle}</p>
          </div>

          <div className="flex items-center gap-3 bg-[#f4f4f5] px-4 py-2.5">
            <div>
              <p className="text-[11px] text-[#737373]">현재 마음 근육 (성격 성숙도)</p>
              <p className="text-sm font-bold text-[#171717]">{me.maturity.stageTitle}</p>
            </div>
            <span className="font-mono text-2xl font-bold text-[#0f766e] tabular-nums">
              {me.maturity.index}
            </span>
          </div>
        </div>

        {/* 3대 핵심 기능 탭 네비게이션 */}
        <nav
          className="no-print mt-7 flex flex-wrap gap-2 border-t border-[#e4e4e7] pt-5"
          aria-label="리포트 메뉴"
        >
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
              activeTab === 'profile'
                ? 'border-[#171717] bg-[#171717] text-white'
                : 'border-[#d4d4d8] bg-white text-[#525252] hover:border-[#737373] hover:text-[#171717]'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            1. 나의 기질·성격 설명서
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('couple')}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
              activeTab === 'couple'
                ? 'border-[#171717] bg-[#171717] text-white'
                : 'border-[#d4d4d8] bg-white text-[#525252] hover:border-[#737373] hover:text-[#171717]'
            }`}
          >
            <Users className="h-4 w-4" />
            2. 2인 기질 궁합·갈등 통역기
            {partner && (
              <span className="bg-[#d97706] px-1.5 py-0.5 text-[10px] font-bold text-white">
                연결됨
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('counsel')}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
              activeTab === 'counsel'
                ? 'border-[#0f766e] bg-[#0f766e] text-white'
                : 'border-[#0f766e] bg-[#f0fdfa] text-[#0f766e] hover:bg-[#ccfbf1]'
            }`}
          >
            <Mail className="h-4 w-4" />
            3. 실시간 AI 맞춤 상담 편지
          </button>
        </nav>
      </header>

      {/* 탭 본문 */}
      <main className="mt-8">
        {activeTab === 'profile' && (
          <div className="space-y-12">
            {/* 섹션 1: 기질 레이더 차트 & 기질 조합 심층 분석 */}
            <section className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5 flex flex-col justify-center border border-[#e4e4e7] bg-white p-6">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#171717]">타고난 4대 기질 지도</span>
                  <span className="font-mono text-xs text-[#0f766e]">{me.archetype.code}</span>
                </div>
                <TemperamentRadarChart me={me} />
              </div>

              <div className="lg:col-span-7 space-y-5">
                <div>
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
                    BORN TEMPERAMENT DYNAMICS
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-[#171717]">
                    왜 나는 이런 반응을 보였을까?
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-[#262626]">{me.archetype.description}</p>
                  <p className="mt-3 bg-[#f0fdfa] p-4 text-sm leading-7 text-[#134e4a]">
                    {me.archetype.innerDynamics}
                  </p>
                </div>

                <div className="grid gap-6 border-t border-[#e4e4e7] pt-5 sm:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                      타고난 고유 강점
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#404040]">
                      {me.archetype.strengths.map((s, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="font-mono font-bold text-[#0f766e]">+</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                      에너지가 새기 쉬운 감정 지뢰밭
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#404040]">
                      {me.archetype.blindSpots.map((b, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="font-mono font-bold text-[#b45309]">!</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* 섹션 2: 타고난 기질 4요인 상세 스펙트럼 */}
            <section className="border-t border-[#e4e4e7] pt-10">
              <div className="mb-6">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
                  PART 01 · TEMPERAMENT (유전적·생물학적 반응 경향)
                </span>
                <h2 className="mt-1 text-xl font-bold text-[#171717]">
                  타고난 기질 4요인 상세 수치
                </h2>
                <p className="mt-1 text-xs text-[#525252]">
                  기질은 좋고 나쁨이 없는 나의 기본 설계도입니다. 평생 큰 틀이 유지되므로 고치려 하기보다 사용법을 익혀야 합니다.
                </p>
              </div>

              <div className="divide-y divide-[#e4e4e7] border border-[#e4e4e7] bg-white">
                {TEMPERAMENT_SCALES.map((id) => {
                  const meta = SCALE_META[id];
                  const item = me.scores[id];
                  return (
                    <div key={id} className="p-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <span className="text-base font-bold text-[#171717]">{meta.name}</span>
                          <span className="ml-2 font-mono text-xs text-[#737373]">
                            {meta.englishName} ({id})
                          </span>
                          <span className="ml-2 bg-[#f4f4f5] px-2 py-0.5 text-xs font-medium text-[#525252]">
                            {meta.metaphor}
                          </span>
                        </div>

                        <div className="flex items-baseline gap-2">
                          <span className="text-xs font-semibold text-[#0f766e]">
                            {item.levelLabel}
                          </span>
                          <span className="font-mono text-xl font-bold text-[#171717] tabular-nums">
                            {item.score}
                          </span>
                          <span className="font-mono text-xs text-[#737373]">/ 100</span>
                        </div>
                      </div>

                      {/* 정밀 스펙트럼 바 */}
                      <div className="mt-3">
                        <div className="relative h-2.5 w-full bg-[#f4f4f5]">
                          {/* 중앙 균형 구간 가이드 (39% ~ 61%) */}
                          <div
                            className="absolute top-0 h-full bg-[#e4e4e7]"
                            style={{ left: '39%', width: '22%' }}
                          />
                          <div
                            className="relative h-full bg-[#0f766e] transition-all"
                            style={{ width: `${item.score}%` }}
                          />
                        </div>
                        <div className="mt-1 flex justify-between text-[11px] text-[#737373]">
                          <span>← {meta.lowLabel}</span>
                          <span>균형 구간 (39~61)</span>
                          <span>{meta.highLabel} →</span>
                        </div>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#404040]">
                        {getTraitText(id, item.level)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 섹션 3: 후천적 성격 3요인 및 마음 근육 진단 */}
            <section className="border-t border-[#e4e4e7] pt-10">
              <div className="mb-6">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
                  PART 02 · CHARACTER (후천적 성숙도 및 스트레스 조율력)
                </span>
                <h2 className="mt-1 text-xl font-bold text-[#171717]">
                  가꿔온 성격 3요인 & 마음 근육 진단
                </h2>
                <p className="mt-1 text-xs text-[#525252]">
                  성격은 환경, 경험, 그리고 나의 노력에 의해 평생 발달하고 단단해질 수 있는 &lsquo;삶의 운전 실력&rsquo;입니다.
                </p>
              </div>

              {/* 마음 근육 종합 코멘트 */}
              <div className="mb-6 border border-[#99f6e4] bg-[#f0fdfa] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#134e4a]">
                    종합 진단: {me.maturity.stageTitle} (성숙도 지수 {me.maturity.index}점)
                  </h3>
                </div>
                <p className="mt-2 text-sm leading-7 text-[#134e4a]">{me.maturity.diagnosis}</p>
                <p className="mt-2 border-t border-[#99f6e4] pt-2 text-sm font-medium leading-7 text-[#0f766e]">
                  상담사 코멘트: {me.maturity.counselorNote}
                </p>
              </div>

              <div className="divide-y divide-[#e4e4e7] border border-[#e4e4e7] bg-white">
                {CHARACTER_SCALES.map((id) => {
                  const meta = SCALE_META[id];
                  const item = me.scores[id];
                  return (
                    <div key={id} className="p-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <span className="text-base font-bold text-[#171717]">{meta.name}</span>
                          <span className="ml-2 font-mono text-xs text-[#737373]">
                            {meta.englishName} ({id})
                          </span>
                          <span className="ml-2 bg-[#f4f4f5] px-2 py-0.5 text-xs font-medium text-[#525252]">
                            {meta.metaphor}
                          </span>
                        </div>

                        <div className="flex items-baseline gap-2">
                          <span className="text-xs font-semibold text-[#171717]">
                            {item.levelLabel}
                          </span>
                          <span className="font-mono text-xl font-bold text-[#171717] tabular-nums">
                            {item.score}
                          </span>
                          <span className="font-mono text-xs text-[#737373]">/ 100</span>
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="h-2.5 w-full bg-[#f4f4f5]">
                          <div
                            className="h-full bg-[#171717] transition-all"
                            style={{ width: `${item.score}%` }}
                          />
                        </div>
                        <div className="mt-1 flex justify-between text-[11px] text-[#737373]">
                          <span>← {meta.lowLabel}</span>
                          <span>{meta.highLabel} →</span>
                        </div>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#404040]">
                        {getTraitText(id, item.level)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 섹션 4: 일상 현실 처방전 & 다음 행동 연결 */}
            <section className="border-t border-[#e4e4e7] pt-10">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
                PART 03 · DAILY PRESCRIPTIONS
              </span>
              <h2 className="mt-1 text-xl font-bold text-[#171717]">
                오늘부터 적용하는 현실 마음 처방전
              </h2>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {me.prescriptions.map((rx, idx) => (
                  <div key={idx} className="border border-[#e4e4e7] bg-white p-5">
                    <span className="font-mono text-xs font-bold text-[#0f766e]">
                      처방 0{idx + 1} · {rx.category}
                    </span>
                    <p className="mt-2 text-xs text-[#737373]">언제 작동하나요: {rx.trigger}</p>
                    <p className="mt-2.5 text-sm font-medium leading-relaxed text-[#171717]">
                      {rx.solution}
                    </p>
                  </div>
                ))}
              </div>

              {/* 하단 탭 유도 CTA */}
              <div className="no-print mt-8 flex flex-col gap-3 border-t border-[#e4e4e7] pt-8 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setActiveTab('couple')}
                  className="flex-1 border border-[#171717] bg-white px-5 py-3.5 text-sm font-semibold text-[#171717] transition-colors hover:bg-[#f4f4f5]"
                >
                  배우자·연인·가족과 2인 기질 갈등 통역해 보기 →
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('counsel')}
                  className="flex-1 bg-[#0f766e] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#115e59]"
                >
                  내 점수로 AI 실시간 맞춤 상담 편지 받기 →
                </button>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'couple' && (
          <CoupleComparisonView
            me={me}
            partner={partner}
            onSelectPartner={onSelectPartner}
            onJumpToCounselWithPartner={() => setActiveTab('counsel')}
          />
        )}

        {activeTab === 'counsel' && <CounselLetterPanel me={me} partner={partner} />}
      </main>

      {/* 법적·비임상 안내 푸터 */}
      <footer className="mt-16 border-t border-[#e4e4e7] pt-6 text-xs leading-relaxed text-[#737373]">
        <p className="font-semibold text-[#525252]">비임상 자가점검 및 저작권 안내</p>
        <p className="mt-1">
          본 서비스(마음나침반)는 심리생물학적 7요인 학술 이론에서 영감을 받아 독자적으로 창작된 문항과 해석 알고리즘을 제공하는
          자기이해 및 관계 소통 보조 도구입니다. 의료기관이나 공인 심리상담센터에서 시행하는 정식 임상 심리검사(TCI 등)를 대체하지 않으며,
          의학적 진단이 필요한 경우 정신건강의학과 전문의 또는 공인 임상심리전문가와 상담하시기 바랍니다.
        </p>
      </footer>
    </div>
  );
}
