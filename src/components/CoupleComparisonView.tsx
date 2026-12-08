'use client';

import React, { useMemo, useState } from 'react';
import { Check, Link2, MessageSquareQuote, Users } from 'lucide-react';
import { analyzeCoupleCompatibility, PARTNER_PRESETS } from '@/lib/comparison';
import { SCALE_META, SCALE_ORDER } from '@/lib/questions';
import { buildProfileFromScores } from '@/lib/scoring';
import { decodeCodeToProfile, encodeProfileToCode } from '@/lib/share';
import { AssessmentProfile } from '@/lib/types';
import { TemperamentRadarChart } from './TemperamentRadarChart';

interface CoupleComparisonViewProps {
  me: AssessmentProfile;
  partner: AssessmentProfile | null;
  onSelectPartner: (partner: AssessmentProfile | null) => void;
  onJumpToCounselWithPartner: () => void;
}

export function CoupleComparisonView({
  me,
  partner,
  onSelectPartner,
  onJumpToCounselWithPartner,
}: CoupleComparisonViewProps) {
  const [pasteInput, setPasteInput] = useState('');
  const [pasteError, setPasteError] = useState<string | null>(null);
  const [inviteCopied, setInviteCopied] = useState(false);

  const comparison = useMemo(
    () => (partner ? analyzeCoupleCompatibility(me, partner) : null),
    [me, partner]
  );

  const handleCopyInviteLink = async () => {
    try {
      const myCode = encodeProfileToCode(me);
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const inviteUrl = `${origin}/?invite=${encodeURIComponent(myCode)}`;
      await navigator.clipboard.writeText(inviteUrl);
      setInviteCopied(true);
      window.setTimeout(() => setInviteCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleApplyPastedCode = () => {
    setPasteError(null);
    const trimmed = pasteInput.trim();
    if (!trimmed) {
      setPasteError('상대방에게 받은 결과 링크 또는 공유 코드를 입력해 주세요.');
      return;
    }

    let candidateCode = trimmed;
    try {
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        const url = new URL(trimmed);
        candidateCode =
          url.searchParams.get('r') ||
          url.searchParams.get('invite') ||
          url.searchParams.get('p') ||
          trimmed;
      }
    } catch {
      // treat as raw code
    }

    const decoded = decodeCodeToProfile(candidateCode);
    if (!decoded) {
      setPasteError('유효하지 않은 공유 링크/코드입니다. 상대방의 결과 공유 링크 전체를 붙여넣어 주세요.');
      return;
    }

    onSelectPartner(decoded);
    setPasteInput('');
  };

  const handleSelectPreset = (presetId: string) => {
    const found = PARTNER_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    const built = buildProfileFromScores(found.scores, found.label.split(' ').pop() || '파트너', 'quick');
    built.nickname = found.label;
    onSelectPartner(built);
  };

  return (
    <section className="space-y-10">
      {/* 상단 초대 & 연결 컨트롤 */}
      <div className="border border-[#e4e4e7] bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#e4e4e7] pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
              RELATIONAL TEMPERAMENT TRANSLATOR
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#171717] sm:text-2xl">
              부부·커플·가족 2인 갈등 통역기
            </h2>
            <p className="mt-1 text-sm text-[#525252]">
              &ldquo;왜 저 사람은 나랑 이렇게 다를까?&rdquo; 미움으로 오해했던 갈등 원인을 타고난 기질 온도차로 통역합니다.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyInviteLink}
            className="inline-flex shrink-0 items-center justify-center gap-2 bg-[#0f766e] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#115e59]"
          >
            {inviteCopied ? (
              <>
                <Check className="h-4 w-4" />
                비교 초대 링크 복사됨!
              </>
            ) : (
              <>
                <Link2 className="h-4 w-4" />
                상대방에게 비교 초대 링크 보내기
              </>
            )}
          </button>
        </div>

        {/* 상대방 링크 직접 붙여넣기 + 즉시 체험 프리셋 */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-semibold text-[#171717]">
              방법 A. 상대방의 검사 결과 링크(또는 코드) 붙여넣기
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={pasteInput}
                onChange={(e) => setPasteInput(e.target.value)}
                placeholder="상대방이 보낸 결과 URL 전체 붙여넣기"
                className="flex-1 border border-[#d4d4d8] bg-[#fafafa] px-3 py-2 text-xs text-[#171717] focus:border-[#0f766e] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyPastedCode}
                className="border border-[#171717] bg-[#171717] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#262626]"
              >
                비교 연결
              </button>
            </div>
            {pasteError && <p className="mt-1.5 text-xs text-[#b91c1c]">{pasteError}</p>}
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold text-[#171717]">
              방법 B. 상대방 검사 전이라면, 내 배우자·가족과 비슷한 유형으로 즉시 시뮬레이션
            </span>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {PARTNER_PRESETS.map((preset) => {
                const isSelected = partner?.nickname === preset.label;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`border px-3 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? 'border-[#d97706] bg-[#fffbeb] font-semibold text-[#92400e]'
                        : 'border-[#e4e4e7] bg-[#fafafa] text-[#525252] hover:border-[#a1a1aa] hover:text-[#171717]'
                    }`}
                  >
                    <div className="truncate font-medium text-[#171717]">{preset.label}</div>
                    <div className="mt-0.5 truncate text-[11px] text-[#737373]">{preset.relationTag}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 비교 대상 미선택 상태 안내 */}
      {!partner || !comparison ? (
        <div className="border border-dashed border-[#d4d4d8] bg-white px-6 py-14 text-center">
          <Users className="mx-auto mb-3 h-7 w-7 text-[#737373]" />
          <h3 className="text-base font-semibold text-[#171717]">
            비교할 상대방을 연결하면 두 사람의 기질 지도가 겹쳐집니다
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#525252]">
            위에서 <strong>초대 링크</strong>를 복사해 배우자·연인·가족에게 보내거나, 오른쪽의{' '}
            <strong>대표 파트너 유형 4가지</strong> 중 하나를 눌러 지금 바로 갈등 통역 결과를 확인해 보세요.
          </p>
        </div>
      ) : (
        <>
          {/* 비교 종합 요약 & 오버레이 레이더 차트 */}
          <div className="grid gap-8 border-t border-[#e4e4e7] pt-8 lg:grid-cols-12">
            <div className="lg:col-span-5 flex flex-col items-center justify-center border border-[#e4e4e7] bg-white p-6">
              <TemperamentRadarChart me={me} partner={partner} />
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 bg-[#f0fdfa] px-2.5 py-1 text-xs font-semibold text-[#0f766e]">
                  <span>{me.nickname}</span>
                  <span>×</span>
                  <span className="text-[#b45309]">{partner.nickname}</span>
                </div>
                <h3 className="mt-3 text-2xl font-bold text-[#171717]">
                  {comparison.coreDynamicTitle}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#404040]">
                  {comparison.coreDynamicDescription}
                </p>
                <p className="mt-3 border-t border-[#e4e4e7] pt-3 text-sm leading-relaxed text-[#525252]">
                  {comparison.harmonySummary}
                </p>
              </div>

              {/* 7척도 점수 온도차 테이블 */}
              <div className="border border-[#e4e4e7] bg-white p-4">
                <div className="mb-3 flex items-center justify-between text-xs font-semibold text-[#525252]">
                  <span>7대 기질·성격 온도차 비교</span>
                  <span className="font-mono">차이(Δ)</span>
                </div>
                <div className="divide-y divide-[#f4f4f5]">
                  {SCALE_ORDER.map((id) => {
                    const myVal = me.scores[id].score;
                    const pVal = partner.scores[id].score;
                    const diff = Math.abs(myVal - pVal);
                    return (
                      <div key={id} className="py-2">
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="font-medium text-[#171717]">
                            {SCALE_META[id].name}{' '}
                            <span className="font-mono text-[#737373]">({id})</span>
                          </span>
                          <span className="font-mono text-[11px] text-[#525252] tabular-nums">
                            나 <strong className="text-[#0f766e]">{myVal}</strong> · 상대{' '}
                            <strong className="text-[#d97706]">{pVal}</strong> (Δ{diff})
                          </span>
                        </div>
                        <div className="relative h-2 w-full bg-[#f4f4f5]">
                          <div
                            className="absolute top-0 h-1 bg-[#0f766e]"
                            style={{ width: `${myVal}%` }}
                          />
                          <div
                            className="absolute bottom-0 h-1 bg-[#d97706]"
                            style={{ width: `${pVal}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 핵심 갈등 통역 및 실전 대화 스크립트 */}
          <div className="border-t border-[#e4e4e7] pt-8">
            <h3 className="text-lg font-bold text-[#171717]">
              반복되는 갈등 지점 통역 & 실전 대화 처방
            </h3>
            <p className="mt-1 text-xs text-[#525252]">
              두 사람의 기질 간극이 가장 두드러지는 영역을 중심으로 오해의 언어를 이해의 언어로 번역했습니다.
            </p>

            <div className="mt-5 divide-y divide-[#e4e4e7] border border-[#e4e4e7] bg-white">
              {comparison.conflicts.map((item, idx) => (
                <div key={item.scaleId} className="p-6 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#0f766e]">
                      0{idx + 1} · {item.scaleName} (온도차 {item.diff}점)
                    </span>
                    <span className="font-mono text-xs text-[#737373]">
                      {me.nickname} {item.myScore}점 vs {partner.nickname} {item.partnerScore}점
                    </span>
                  </div>

                  <h4 className="mt-2 text-lg font-bold text-[#171717]">{item.headline}</h4>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="bg-[#fafafa] p-4">
                      <p className="text-xs font-semibold text-[#737373]">흔히 빠지는 오해</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#404040]">
                        {item.misunderstanding}
                      </p>
                    </div>
                    <div className="bg-[#f0fdfa] p-4">
                      <p className="text-xs font-semibold text-[#0f766e]">상담사의 기질 통역</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#134e4a]">
                        {item.translation}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 border-t border-[#f4f4f5] pt-4 sm:grid-cols-2">
                    <div className="flex items-start gap-2.5">
                      <MessageSquareQuote className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]" />
                      <div>
                        <p className="text-xs font-semibold text-[#171717]">
                          {me.nickname}님이 건네면 좋은 문장
                        </p>
                        <p className="mt-1 text-sm font-medium text-[#0f766e]">{item.scriptForMe}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MessageSquareQuote className="mt-0.5 h-4 w-4 shrink-0 text-[#d97706]" />
                      <div>
                        <p className="text-xs font-semibold text-[#171717]">
                          {partner.nickname}님에게 부탁할 문장
                        </p>
                        <p className="mt-1 text-sm font-medium text-[#b45309]">
                          {item.scriptForPartner}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 관계 시너지 및 3대 평화 수칙 + AI 심층 상담 연결 */}
          <div className="grid gap-6 border-t border-[#e4e4e7] pt-8 md:grid-cols-2">
            <div>
              <h4 className="text-base font-bold text-[#171717]">두 사람이 함께할 때의 강점 시너지</h4>
              <div className="mt-3 space-y-3">
                {comparison.synergies.map((syn, i) => (
                  <div key={i} className="border-b border-[#e4e4e7] pb-3">
                    <p className="text-sm font-semibold text-[#171717]">{syn.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#525252]">{syn.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-base font-bold text-[#171717]">우리 관계를 지키는 3가지 대화 약속</h4>
              <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#404040]">
                {comparison.goldenRules.map((rule, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="font-mono font-bold text-[#0f766e]">0{i + 1}.</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>

              <button
                type="button"
                onClick={onJumpToCounselWithPartner}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 border border-[#0f766e] bg-[#f0fdfa] px-4 py-3 text-xs font-semibold text-[#0f766e] transition-colors hover:bg-[#0f766e] hover:text-white"
              >
                두 사람의 점수로 구체적인 갈등 사연 AI 상담 편지 받기 →
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
