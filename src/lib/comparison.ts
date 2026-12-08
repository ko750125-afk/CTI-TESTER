import { SCALE_META, TEMPERAMENT_SCALES } from './questions';
import { AssessmentProfile, ComparisonReport, ConflictPoint, ScaleId, SynergyPoint } from './types';

export interface PartnerPreset {
  id: string;
  label: string;
  relationTag: string;
  description: string;
  scores: Record<ScaleId, number>;
}

/**
 * 상대방이 아직 검사를 하지 않았을 때도 2인 갈등 통역기를 즉시 체험하거나
 * 내 배우자/가족 유형을 어림잡아 시뮬레이션할 수 있는 대표 프리셋입니다.
 */
export const PARTNER_PRESETS: PartnerPreset[] = [
  {
    id: 'cautious-planner',
    label: '돌다리도 두드리는 신중·계획형 파트너',
    relationTag: '안정·예방 중심',
    description: '변화보다 예측 가능한 일상을 선호하고 위험 대비와 마무리가 철저한 유형',
    scores: { NS: 26, HA: 78, RD: 52, PS: 76, SD: 64, CO: 60, ST: 38 },
  },
  {
    id: 'free-sprinter',
    label: '거침없이 추진하는 자유·직진형 파트너',
    relationTag: '도전·행동 중심',
    description: '새로운 일에 즉각 반응하고 걱정이 적으며 솔직하고 뒤끝 없는 유형',
    scores: { NS: 82, HA: 24, RD: 45, PS: 48, SD: 62, CO: 54, ST: 55 },
  },
  {
    id: 'warm-sensitive',
    label: '정이 깊고 서운함도 많은 공감·배려형 가족',
    relationTag: '관계·정서 중심',
    description: '표정과 말투 하나에 세심하게 반응하고 따뜻한 애정 확인이 중요한 유형',
    scores: { NS: 54, HA: 68, RD: 86, PS: 55, SD: 52, CO: 74, ST: 62 },
  },
  {
    id: 'calm-independent',
    label: '감정 기복 없이 담백한 독립·이성형 파트너',
    relationTag: '독립·효율 중심',
    description: '혼자만의 동굴 시간이 필요하고 감정 표현보다 현실적 해결을 중시하는 유형',
    scores: { NS: 34, HA: 32, RD: 22, PS: 68, SD: 70, CO: 52, ST: 30 },
  },
];

export function analyzeCoupleCompatibility(
  me: AssessmentProfile,
  partner: AssessmentProfile
): ComparisonReport {
  const meName = me.nickname || '나';
  const partnerName = partner.nickname || '상대방';

  const diffs = TEMPERAMENT_SCALES.map((id) => ({
    id,
    diff: Math.abs(me.scores[id].score - partner.scores[id].score),
    myScore: me.scores[id].score,
    partnerScore: partner.scores[id].score,
  })).sort((a, b) => b.diff - a.diff);

  const conflicts: ConflictPoint[] = [];

  for (const item of diffs) {
    const { id, diff, myScore, partnerScore } = item;
    // 온도차가 16점 이상이거나, 둘 다 매우 높아서(>=65) 부딪히는 경우 분석
    const bothHigh = myScore >= 64 && partnerScore >= 64;
    if (diff < 16 && !bothHigh && conflicts.length >= 2) {
      continue;
    }

    conflicts.push(buildConflictTranslation(id, myScore, partnerScore, meName, partnerName));
    if (conflicts.length >= 3) break;
  }

  if (conflicts.length === 0) {
    const top = diffs[0];
    conflicts.push(
      buildConflictTranslation(top.id, top.myScore, top.partnerScore, meName, partnerName)
    );
  }

  const synergies = buildSynergies(me, partner, meName, partnerName);
  const avgMaturity = Math.round((me.maturity.index + partner.maturity.index) / 2);

  let coreDynamicTitle = '서로 다른 시야를 보완하는 상호보완적 관계';
  let coreDynamicDescription = '';

  const maxTemperamentDiff = diffs[0].diff;
  if (maxTemperamentDiff >= 38) {
    coreDynamicTitle = `${SCALE_META[diffs[0].id].name} 온도차가 만드는 '극과 극' 보완 관계`;
    coreDynamicDescription = `두 분은 처음 만났을 때 나에게 없는 상대방의 모습에 매력을 느꼈을 가능성이 높지만, 함께 생활하며 그 차이가 "왜 내 마음을 이해 못 해?"라는 답답함으로 바뀌기 쉬운 조합입니다. 악의나 애정 부족이 아니라 타고난 신경계의 반응 속도가 다른 것뿐입니다.`;
  } else if (maxTemperamentDiff <= 18) {
    coreDynamicTitle = '비슷한 기질로 깊이 공명하는 거울형 관계';
    coreDynamicDescription = `두 분은 세상을 느끼고 반응하는 기질의 결이 매우 닮아 있어 말하지 않아도 서로의 마음을 빠르게 이해합니다. 다만 같은 지점에서 동시에 불안해지거나 동시에 지칠 수 있으므로, 한 사람이 흔들릴 때 같이 휩쓸리지 않는 거리 조절이 중요합니다.`;
  } else {
    coreDynamicTitle = '익숙함과 다름이 공존하는 조율형 파트너십';
    coreDynamicDescription = `기본적인 생활 감각은 통하면서도 특정 상황(${SCALE_META[diffs[0].id].name} 영역)에서 반응 속도가 달라 사소한 오해가 생길 수 있습니다. 서로의 기질 사용 설명서만 정확히 알고 있어도 불필요한 감정 싸움의 80%를 예방할 수 있습니다.`;
  }

  const harmonySummary =
    avgMaturity >= 62
      ? `두 분의 평균 성격 성숙도(마음 근육)가 ${avgMaturity}점으로 안정적이어서, 기질 차이가 발생해도 대화로 충분히 조율해 나갈 회복력을 갖추고 계십니다.`
      : `현재 두 분의 평균 마음 근육 지수는 ${avgMaturity}점으로, 서로의 기질을 고치려 하기보다 각자의 피로를 먼저 인정하고 안전거리를 확보해 주는 배려가 필요한 시점입니다.`;

  const goldenRules = [
    `"왜 저래?" 대신 "저 사람의 ${SCALE_META[diffs[0].id].metaphor} 기질이 작동했구나"라고 번역하기`,
    `감정이 올라온 직후 20분 동안은 결론을 내리지 않고 각자의 회복 방식(대화 vs 동굴 시간) 존중하기`,
    `상대방의 타고난 기질을 내 방식대로 개조하려 하지 않고, 행동의 '의도'와 '표현 방식'을 분리해서 듣기`,
  ];

  return {
    harmonySummary,
    coreDynamicTitle,
    coreDynamicDescription,
    conflicts,
    synergies,
    goldenRules,
  };
}

function buildConflictTranslation(
  id: ScaleId,
  myScore: number,
  partnerScore: number,
  meName: string,
  partnerName: string
): ConflictPoint {
  const diff = Math.abs(myScore - partnerScore);
  const meHigher = myScore >= partnerScore;
  const highPerson = meHigher ? meName : partnerName;
  const lowPerson = meHigher ? partnerName : meName;
  const bothHigh = myScore >= 64 && partnerScore >= 64 && diff < 18;

  if (id === 'NS') {
    if (bothHigh) {
      return {
        scaleId: 'NS',
        scaleName: '자극 추구 (변화·추진 속도)',
        diff,
        myScore,
        partnerScore,
        headline: '두 사람 모두 엑셀이 강해 부딪힐 때 불꽃이 튀는 조합',
        misunderstanding: '서로 자기 방식대로 즉시 결정하려다 감정 표현이 동시에 격해질 수 있습니다.',
        translation:
          '두 분 다 답답한 것을 못 참고 에너지가 넘치는 기질입니다. 싸움이 커지는 이유는 미워서가 아니라 둘 다 반응 속도가 0.1초 단위로 빠르기 때문입니다.',
        scriptForMe: `"우리 둘 다 지금 템포가 빨라졌어. 10분만 숨 고르고 다시 이야기하자."`,
        scriptForPartner: `"당신 아이디어도 재밌네! 딱 하루만 같이 더 따져보고 결정하면 완벽하겠어."`,
      };
    }
    const meMsg = meHigher
      ? `"갑자기 바꾸자는 게 아니라 이런 아이디어가 떠올랐어. 당신이 편할 때 천천히 생각해 봐줘."`
      : `"무조건 안 된다는 뜻이 아니야. 내가 마음의 준비를 할 시간만 조금 주면 같이 해볼 수 있어."`;
    const partnerMsg = meHigher
      ? `"일단 생각 좀 해보고, 안전하게 준비할 시간만 조금 줘."`
      : `"당신이 신중하게 챙겨줘서 든든해. 이번엔 작은 범위에서만 새로 시도해 보자."`;

    return {
      scaleId: 'NS',
      scaleName: '자극 추구 (변화·추진 속도)',
      diff,
      myScore,
      partnerScore,
      headline: `${highPerson}의 '일단 해보자!' vs ${lowPerson}의 '익숙한 게 편해'`,
      misunderstanding: `${highPerson}님은 상대를 "매사 소극적이고 답답하다"고 느끼고, ${lowPerson}님은 상대를 "충동적이고 일을 벌인다"고 오해하기 쉽습니다.`,
      translation: `${highPerson}님의 뇌는 새로움에서 활력을 얻고, ${lowPerson}님의 뇌는 예측 가능한 질서에서 평안을 얻도록 타고났습니다. 한쪽은 가정/관계에 활기를 불어넣고 다른 한쪽은 탈선하지 않게 궤도를 지켜주는 역할입니다.`,
      scriptForMe: meMsg,
      scriptForPartner: partnerMsg,
    };
  }

  if (id === 'HA') {
    if (bothHigh) {
      return {
        scaleId: 'HA',
        scaleName: '위험 회피 (걱정·안전 센서)',
        diff,
        myScore,
        partnerScore,
        headline: '서로의 걱정이 공명하여 불안이 두 배로 커지기 쉬운 조합',
        misunderstanding: '한 사람이 걱정을 꺼내면 다른 사람까지 불안해져 서로 예민하게 날을 세우게 됩니다.',
        translation:
          '두 분 모두 가족과 삶을 안전하게 지키려는 경보 장치가 매우 민감합니다. 상대가 짜증을 내는 것처럼 보여도 속마음은 "나도 불안해서 버겁다"는 구조 요청입니다.',
        scriptForMe: `"우리 둘 다 잘 해내고 싶어서 걱정이 커졌네. 최악의 경우는 대비됐으니 오늘은 여기까지만 생각하자."`,
        scriptForPartner: `"당신이 미리 꼼꼼히 챙겨준 덕분에 큰 문제는 안 생길 거야. 고마워."`,
      };
    }
    const meMsg = meHigher
      ? `"내가 유난 떠는 게 아니라, 이 부분만 확인되면 마음이 놓여서 그래. 괜찮다는 말 한마디만 해줘."`
      : `"별일 아닐 거라고 넘겨서 미안해. 당신 입장에서는 충분히 신경 쓰일 수 있겠다. 같이 점검해 보자."`;
    const partnerMsg = meHigher
      ? `"그 부분이 걱정됐구나. 내가 같이 확인해 줄게, 설령 문제 생겨도 우리가 수습할 수 있어."`
      : `"내가 미리 시뮬레이션을 좀 많이 돌렸지? 당신이 담담하게 잡아주니까 한결 안심돼."`;

    return {
      scaleId: 'HA',
      scaleName: '위험 회피 (걱정·안전 센서)',
      diff,
      myScore,
      partnerScore,
      headline: `${highPerson}의 '미리 대비해야 안심' vs ${lowPerson}의 '닥치면 해결하면 돼'`,
      misunderstanding: `${highPerson}님은 상대가 "위기감도 없이 태평하고 무책임하다"고 서운해하고, ${lowPerson}님은 상대가 "사서 걱정을 하며 분위기를 무겁게 만든다"고 답답해합니다.`,
      translation: `${highPerson}님은 정밀 레이더로 암초를 미리 찾아내는 항해사이고, ${lowPerson}님은 파도가 쳐도 흔들리지 않는 묵직한 선체입니다. ${lowPerson}님이 "뭘 그런 걸 걱정해"라고 말하면 ${highPerson}님의 레이더는 더 크게 울립니다.`,
      scriptForMe: meMsg,
      scriptForPartner: partnerMsg,
    };
  }

  if (id === 'RD') {
    if (bothHigh) {
      return {
        scaleId: 'RD',
        scaleName: '사회적 민감성 (정서 교류·서운함)',
        diff,
        myScore,
        partnerScore,
        headline: '서로 너무 배려하다가 작은 표정 변화에도 상처받는 따뜻한 조합',
        misunderstanding: '상대방 기분을 살피느라 정작 내 속마음을 말 못 하고 혼자 서운함을 쌓아둘 수 있습니다.',
        translation:
          '두 분 모두 관계의 온기를 최우선으로 여기는 다정한 기질입니다. 눈치 보며 넘겨짚기보다 원하는 바를 솔직하고 다정하게 말로 표현할 때 가장 행복한 조합입니다.',
        scriptForMe: `"내가 지레짐작해서 서운해할 뻔했어. 나는 오늘 당신한테 이런 따뜻한 말 한마디가 듣고 싶어."`,
        scriptForPartner: `"내 표정이 어두웠던 건 당신 때문이 아니라 일 때문에 피곤해서였어. 신경 쓰이게 해서 미안해."`,
      };
    }
    const meMsg = meHigher
      ? `"해결책보다 그냥 '오늘 많이 힘들었지, 고생했어' 하고 내 편 들어주는 한마디면 마음이 다 풀려."`
      : `"내가 표현이 서툴러서 그렇지 당신을 가볍게 여기는 게 절대 아니야. 내 마음은 늘 당신 편이야."`;
    const partnerMsg = meHigher
      ? `"내가 무뚝뚝해서 표현을 놓쳤네. 오늘 그런 일이 있었으면 정말 속상했겠다."`
      : `"당신은 혼자 조용히 쉬어야 충전되는 시간이지? 편하게 쉬고 이따가 차 한잔하자."`;

    return {
      scaleId: 'RD',
      scaleName: '사회적 민감성 (정서 교류·서운함)',
      diff,
      myScore,
      partnerScore,
      headline: `${highPerson}의 '따뜻한 공감과 대화' vs ${lowPerson}의 '혼자만의 충전 시간'`,
      misunderstanding: `${highPerson}님은 "사랑이 식었나? 왜 이렇게 남 같고 차갑지?"라고 외로워하고, ${lowPerson}님은 "왜 사소한 말투까지 의미를 부여하며 감정 에너지를 요구하지?"라고 버거워합니다.`,
      translation: `${highPerson}님은 정서적 대화를 나눠야 배터리가 충전되고, ${lowPerson}님은 혼자 조용히 동굴에 들어가야 배터리가 충전됩니다. 충전기 규격이 다를 뿐 애정의 크기가 다른 것이 아닙니다.`,
      scriptForMe: meMsg,
      scriptForPartner: partnerMsg,
    };
  }

  // PS (인내력)
  if (bothHigh) {
    return {
      scaleId: 'PS',
      scaleName: '인내력 (완성도·고집·기준)',
      diff,
      myScore,
      partnerScore,
      headline: '두 사람 모두 기준이 높고 양보 없는 고집이 맞부딪히는 조합',
      misunderstanding: '집안일이나 업무 방식 하나를 두고도 각자의 "정답 기준"을 굽히지 않아 팽팽한 긴장이 흐릅니다.',
      translation:
        '두 분 다 맡은 일을 허투루 하지 않는 성실한 완벽주의 엔진을 가졌습니다. 서로의 영역을 명확히 나누고 상대방 담당 영역의 방식에는 개입하지 않을 때 최고의 드림팀이 됩니다.',
      scriptForMe: `"이 일은 당신이 맡았으니 당신 방식대로 해줘. 결과만 좋으면 과정은 전적으로 믿고 맡길게."`,
      scriptForPartner: `"우리 둘 다 너무 열심히 사느라 지친 것 같아. 이번 주말만큼은 기준 내려놓고 푹 쉬자."`,
    };
  }

  const meMsg = meHigher
    ? `"내가 기준이 높아서 나도 모르게 당신까지 몰아붙였나 봐. 꼭 완벽하지 않아도 괜찮아, 함께 쉬어가자."`
    : `"당신이 끝까지 책임감 있게 챙겨줘서 늘 고마워. 내가 놓친 핵심 한 가지만 알려주면 바로 맞출게."`;
  const partnerMsg = meHigher
    ? `"당신이 얼마나 성실하게 애쓰는지 잘 알아. 오늘은 내가 이만큼 도울 테니 이제 그만 쉬어도 돼."`
    : `"무리해서 버티기보다 유연하게 숨 돌릴 줄 아는 당신 덕분에 우리 집 숨통이 트여."`;

  return {
    scaleId: 'PS',
    scaleName: '인내력 (완성도·지구력 속도)',
    diff,
    myScore,
    partnerScore,
    headline: `${highPerson}의 '끝까지 제대로!' vs ${lowPerson}의 '무리 말고 유연하게!'`,
    misunderstanding: `${highPerson}님은 상대를 "끈기가 없고 대충대충 넘긴다"고 답답해하고, ${lowPerson}님은 상대를 "융통성 없이 본인과 가족을 숨 막히게 몰아붙인다"고 피로해합니다.`,
    translation: `${highPerson}님은 성취와 완성도를 지켜내는 엔진이고, ${lowPerson}님은 과열된 엔진이 터지지 않게 휴식과 전환을 알려주는 냉각수입니다.`,
    scriptForMe: meMsg,
    scriptForPartner: partnerMsg,
  };
}

function buildSynergies(
  me: AssessmentProfile,
  partner: AssessmentProfile,
  meName: string,
  partnerName: string
): SynergyPoint[] {
  const list: SynergyPoint[] = [];

  if (Math.abs(me.scores.NS.score - partner.scores.NS.score) >= 22 || Math.abs(me.scores.HA.score - partner.scores.HA.score) >= 22) {
    list.push({
      title: '도전과 안전의 균형추 효과',
      description: `한 사람이 새로운 기회와 활력을 가져오면, 다른 한 사람이 현실적인 위험을 점검해 주어 한쪽으로 치우치지 않는 의사결정이 가능합니다.`,
    });
  } else {
    list.push({
      title: '생활 템포와 안전 감각의 편안한 동조',
      description: `${meName}님과 ${partnerName}님은 변화를 받아들이는 속도와 조심성의 크기가 비슷해 일상 계획을 세울 때 큰 마찰 없이 호흡이 잘 맞습니다.`,
    });
  }

  if (me.scores.CO.score >= 55 && partner.scores.CO.score >= 55) {
    list.push({
      title: '서로의 다름을 품어주는 성숙한 연대감',
      description: `두 분 모두 타인을 존중하는 연대감 근육이 살아 있어, 기질적 오해가 생겨도 "그럴 수 있겠다"며 대화를 회복하는 저력이 있습니다.`,
    });
  } else if (me.scores.SD.score >= 60 || partner.scores.SD.score >= 60) {
    list.push({
      title: '흔들릴 때 중심을 잡아주는 든든한 운전대',
      description: `적어도 한 분 이상의 자율성(자기 조율력)이 단단하여, 관계에 위기가 찾아왔을 때 감정적으로 무너지지 않고 현실적인 해결점을 찾아갈 수 있습니다.`,
    });
  } else {
    list.push({
      title: '서로의 아픔과 피로를 누구보다 잘 아는 동반자',
      description: `두 분 모두 현재 마음 에너지를 회복하는 과정에 있어, 완벽한 모습을 꾸미기보다 솔직하게 약함을 나누고 서로의 편이 되어줄 때 깊은 치유가 일어납니다.`,
    });
  }

  return list;
}
