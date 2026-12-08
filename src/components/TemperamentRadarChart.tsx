'use client';

import React from 'react';
import { SCALE_META } from '@/lib/questions';
import { AssessmentProfile, ScaleId } from '@/lib/types';

interface TemperamentRadarChartProps {
  me: AssessmentProfile;
  partner?: AssessmentProfile | null;
}

const AXES: { id: ScaleId; angleDeg: number; labelOffset: { dx: number; dy: number } }[] = [
  { id: 'NS', angleDeg: -90, labelOffset: { dx: 0, dy: -18 } }, // Top
  { id: 'HA', angleDeg: 0, labelOffset: { dx: 24, dy: 4 } }, // Right
  { id: 'PS', angleDeg: 90, labelOffset: { dx: 0, dy: 24 } }, // Bottom
  { id: 'RD', angleDeg: 180, labelOffset: { dx: -24, dy: 4 } }, // Left
];

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

export function TemperamentRadarChart({ me, partner }: TemperamentRadarChartProps) {
  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 104;

  const rings = [25, 50, 75, 100];

  const getPolygonPoints = (profile: AssessmentProfile) =>
    AXES.map((axis) => {
      const score = profile.scores[axis.id].score;
      const r = (Math.max(6, score) / 100) * maxR;
      const pt = polarToCartesian(cx, cy, r, axis.angleDeg);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    }).join(' ');

  const balancedLowPoints = AXES.map((axis) => {
    const pt = polarToCartesian(cx, cy, (39 / 100) * maxR, axis.angleDeg);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  const balancedHighPoints = AXES.map((axis) => {
    const pt = polarToCartesian(cx, cy, (61 / 100) * maxR, axis.angleDeg);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  return (
    <div className="w-full flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[340px] h-auto overflow-visible"
        role="img"
        aria-label="타고난 4대 기질 프로파일 차트"
      >
        {/* 균형 범위(39~61점) 가이드 밴드 */}
        <polygon points={balancedHighPoints} fill="#f4f4f5" stroke="none" />
        <polygon points={balancedLowPoints} fill="#ffffff" stroke="none" />

        {/* 배경 격자선 */}
        {rings.map((pct) => {
          const pts = AXES.map((axis) => {
            const pt = polarToCartesian(cx, cy, (pct / 100) * maxR, axis.angleDeg);
            return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={pct}
              points={pts}
              fill="none"
              stroke={pct === 50 ? '#a1a1aa' : '#e4e4e7'}
              strokeWidth={pct === 50 ? 1.2 : 1}
              strokeDasharray={pct === 50 ? '3 3' : undefined}
            />
          );
        })}

        {/* 중심 축선 */}
        {AXES.map((axis) => {
          const end = polarToCartesian(cx, cy, maxR, axis.angleDeg);
          return (
            <line
              key={axis.id}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke="#d4d4d8"
              strokeWidth={1}
            />
          );
        })}

        {/* 상대방 다각형 (2인 비교 모드) */}
        {partner && (
          <>
            <polygon
              points={getPolygonPoints(partner)}
              fill="rgba(217, 119, 6, 0.12)"
              stroke="#d97706"
              strokeWidth={2}
              strokeDasharray="5 3"
            />
            {AXES.map((axis) => {
              const r = (Math.max(6, partner.scores[axis.id].score) / 100) * maxR;
              const pt = polarToCartesian(cx, cy, r, axis.angleDeg);
              return (
                <circle
                  key={`p-${axis.id}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={4}
                  fill="#ffffff"
                  stroke="#d97706"
                  strokeWidth={2}
                />
              );
            })}
          </>
        )}

        {/* 내 기질 다각형 */}
        <polygon
          points={getPolygonPoints(me)}
          fill="rgba(15, 118, 110, 0.16)"
          stroke="#0f766e"
          strokeWidth={2.4}
        />
        {AXES.map((axis) => {
          const r = (Math.max(6, me.scores[axis.id].score) / 100) * maxR;
          const pt = polarToCartesian(cx, cy, r, axis.angleDeg);
          return (
            <circle
              key={`m-${axis.id}`}
              cx={pt.x}
              cy={pt.y}
              r={4.5}
              fill="#0f766e"
              stroke="#ffffff"
              strokeWidth={1.5}
            />
          );
        })}

        {/* 축 레이블 및 점수 */}
        {AXES.map((axis) => {
          const edge = polarToCartesian(cx, cy, maxR, axis.angleDeg);
          const lx = edge.x + axis.labelOffset.dx;
          const ly = edge.y + axis.labelOffset.dy;
          const anchor =
            axis.angleDeg === 0 ? 'start' : axis.angleDeg === 180 ? 'end' : 'middle';
          const meta = SCALE_META[axis.id];
          const myVal = me.scores[axis.id].score;
          const pVal = partner?.scores[axis.id].score;

          return (
            <g key={`label-${axis.id}`}>
              <text
                x={lx}
                y={ly - 4}
                textAnchor={anchor}
                className="fill-[#171717] text-[12px] font-semibold"
              >
                {meta.name} ({axis.id})
              </text>
              <text
                x={lx}
                y={ly + 12}
                textAnchor={anchor}
                className="fill-[#0f766e] font-mono text-[11px] font-medium"
              >
                {myVal}점{typeof pVal === 'number' ? ` / 상대 ${pVal}점` : ''}
              </text>
            </g>
          );
        })}
      </svg>

      {/* 범례 */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-xs text-[#525252]">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#0f766e]" />
          <span className="font-medium text-[#171717]">{me.nickname}</span> 기질선
        </span>
        {partner && (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-[#d97706] bg-white" />
            <span className="font-medium text-[#171717]">{partner.nickname}</span> 기질선
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-4 bg-[#e4e4e7]" />
          균형 구간 (39~61)
        </span>
      </div>
    </div>
  );
}
