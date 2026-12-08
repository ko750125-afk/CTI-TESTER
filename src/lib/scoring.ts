import { getQuestionsByMode, SCALE_ORDER } from './questions';
import {
  ActionPrescription,
  AssessmentMode,
  AssessmentProfile,
  CharacterMaturity,
  ScaleId,
  ScaleScore,
  ScoreLevel,
  TemperamentArchetype,
} from './types';

export function classifyLevel(score: number): { level: ScoreLevel; levelLabel: string } {
  if (score <= 38) {
    return { level: 'low', levelLabel: '낮음 (절제·안정)' };
  }
  if (score >= 62) {
    return { level: 'high', levelLabel: '높음 (민감·활성)' };
  }
  return { level: 'mid', levelLabel: '보통 (균형·유연)' };
}

/**
 * 점수 맵(0~100)만으로 전체 해석 프로파일을 재구성합니다.
 * URL 공유 코드로 복원할 때도 동일한 해석 결과를 보장합니다.
 */
export function buildProfileFromScores(
  rawScores: Record<ScaleId, number>,
  nickname: string,
  mode: AssessmentMode,
  completedAt?: string
): AssessmentProfile {
  const scores = {} as Record<ScaleId, ScaleScore>;

  for (const id of SCALE_ORDER) {
    const clamped = Math.max(0, Math.min(100, Math.round(rawScores[id] ?? 50)));
    const { level, levelLabel } = classifyLevel(clamped);
    const rawAverage = Number((1 + (clamped / 100) * 4).toFixed(2));
    scores[id] = {
      id,
      score: clamped,
      rawAverage,
      level,
      levelLabel,
    };
  }

  const archetype = deriveTemperamentArchetype(scores);
  const maturity = deriveCharacterMaturity(scores);
  const prescriptions = derivePrescriptions(scores, maturity);

  return {
    nickname: nickname.trim() || '내담자',
    mode,
    completedAt: completedAt ?? new Date().toISOString(),
    scores,
    archetype,
    maturity,
    prescriptions,
  };
}

/**
 * 설문 응답(문항 ID -> 1~5점)을 바탕으로 프로파일을 채점합니다.
 */
export function evaluateAnswers(
  answers: Record<number, number>,
  mode: AssessmentMode,
  nickname: string
): AssessmentProfile {
  const questions = getQuestionsByMode(mode);
  const sums: Record<ScaleId, { total: number; count: number }> = {
    NS: { total: 0, count: 0 },
    HA: { total: 0, count: 0 },
    RD: { total: 0, count: 0 },
    PS: { total: 0, count: 0 },
    SD: { total: 0, count: 0 },
    CO: { total: 0, count: 0 },
    ST: { total: 0, count: 0 },
  };

  for (const q of questions) {
    const rawVal = answers[q.id] ?? 3;
    const clampedVal = Math.max(1, Math.min(5, rawVal));
    const adjusted = q.reverse ? 6 - clampedVal : clampedVal;
    sums[q.scale].total += adjusted;
    sums[q.scale].count += 1;
  }

  const normalizedScores = {} as Record<ScaleId, number>;
  for (const id of SCALE_ORDER) {
    const { total, count } = sums[id];
    const avg = count > 0 ? total / count : 3;
    normalizedScores[id] = Math.round(((avg - 1) / 4) * 100);
  }

  return buildProfileFromScores(normalizedScores, nickname, mode);
}

function deriveTemperamentArchetype(scores: Record<ScaleId, ScaleScore>): TemperamentArchetype {
  const ns = scores.NS.score;
  const ha = scores.HA.score;
  const rd = scores.RD.score;
  const ps = scores.PS.score;

  const nsHigh = ns >= 58;
  const nsLow = ns <= 42;
  const haHigh = ha >= 58;
  const haLow = ha <= 42;

  let base: Omit<TemperamentArchetype, 'strengths' | 'blindSpots'> & {
    strengths: string[];
    blindSpots: string[];
  };

  if (nsHigh && haHigh) {
    base = {
      code: 'NS+ / HA+',
      title: '엑셀과 브레이크를 함께 밟는 섬세한 열정가',
      subtitle: '새로운 도전에도 끌리지만 혹시 모를 위험까지 동시에 감지하는 입체적 기질',
      description:
        '호기심과 변화에 대한 갈망(자극 추구)이 크면서도, 동시에 실수나 위험을 미리 경계하는 안전 센서(위험 회피)도 민감하게 작동합니다. 겉으로는 활기차고 의욕적으로 보이지만 속으로는 수많은 시나리오를 점검하느라 남들보다 두 배의 마음 에너지를 쓰곤 합니다.',
      innerDynamics:
        '"해보고 싶다!"는 마음과 "잘못되면 어쩌지?" 하는 마음이 한 몸에 살고 있어, 결정 직전까지 내적 갈등이 깊어질 수 있습니다. 이것이 결코 변덕이나 나약함이 아니라 두 개의 고성능 안테나가 동시에 켜져 있기 때문임을 이해하는 것이 자기 수용의 출발점입니다.',
      strengths: [
        '아이디어의 참신함과 리스크 대비 능력을 동시에 갖춘 기획력',
        '열정적으로 시작하되 치명적인 실수는 피해 가는 세심한 감각',
      ],
      blindSpots: [
        '시동과 제동이 동시에 걸려 이유 없이 급격히 찾아오는 심리적 방전',
        '기대와 불안 사이에서 감정의 진폭이 커질 때 가까운 사람에게 예민해지는 반응',
      ],
    };
  } else if (nsHigh && haLow) {
    base = {
      code: 'NS+ / HA-',
      title: '낯선 길도 거침없이 여는 직진형 개척가',
      subtitle: '걱정보다 행동이 먼저 움직이고 변화를 에너지로 삼는 역동적 기질',
      description:
        '새로운 자극 앞에 설렘이 빠르게 켜지는 반면, 불확실성 앞에서도 크게 겁먹지 않는 담대함을 타고났습니다. 답답한 관행을 깨고 막힌 상황을 돌파하는 힘이 뛰어나며, 실패해도 비교적 빠르게 털고 다음 단계로 넘어갑니다.',
      innerDynamics:
        '내 마음의 속도가 워낙 빠르다 보니, 신중하게 돌다리를 두드리는 가족이나 파트너를 볼 때 "왜 저렇게 답답하게 굴까?" 하는 조급함이 올라오기 쉽습니다.',
      strengths: [
        '위기나 낯선 환경에서도 위축되지 않는 추진력과 빠른 회복력',
        '주변에 활기를 불어넣고 변화를 이끌어내는 결단력',
      ],
      blindSpots: [
        '세밀한 위험 신호나 상대방의 불안한 속도를 미처 살피지 못하고 지나치는 경향',
        '반복되고 정적인 일상에서 쉽게 무료함을 느끼고 성급한 선택을 내릴 위험',
      ],
    };
  } else if (nsLow && haHigh) {
    base = {
      code: 'NS- / HA+',
      title: '일상의 안전과 질서를 지키는 신중한 수호자',
      subtitle: '익숙한 궤도 안에서 빈틈없이 위험을 예방하고 신뢰를 쌓는 안정 지향 기질',
      description:
        '충동적인 변화보다 검증되고 예측 가능한 일상을 선호하며, 잠재적인 문제 요소를 미리 읽어내어 대비하는 능력이 탁월합니다. 가정을 지키거나 조직의 안정성을 유지하는 데 든든한 버팀목 역할을 해냅니다.',
      innerDynamics:
        '갑작스러운 일정 변경이나 예고 없는 제안 앞에서는 본능적으로 경계심과 피로감이 먼저 켜집니다. 내가 유난히 겁이 많아서가 아니라 "안전 확인 프로토콜"이 남들보다 정밀하게 설계된 기질임을 인정해 주세요.',
      strengths: [
        '한결같은 안정감, 절제력, 그리고 사고를 미연에 방지하는 철저한 준비성',
        '신중하고 책임감 있는 태도로 주변에 깊은 신뢰를 주는 힘',
      ],
      blindSpots: [
        '일어나지 않은 최악의 가능성까지 미리 끌어안고 에너지를 소모하는 예기 불안',
        '새로운 기회 앞에서도 안전이 100% 확인되지 않으면 시작을 주저하는 경향',
      ],
    };
  } else if (nsLow && haLow) {
    base = {
      code: 'NS- / HA-',
      title: '흔들림 없이 자기 호흡을 지키는 평온한 실용가',
      subtitle: '불필요한 동요나 충동 없이 차분하게 현실을 운영하는 저진폭 안정 기질',
      description:
        '과한 자극을 쫓지도 않고, 불필요한 걱정에 휘둘리지도 않는 단단하고 고요한 기질적 바탕을 지녔습니다. 감정의 기복이 크지 않아 주변이 혼란스러울 때도 중심을 잃지 않고 담담하게 자기 몫을 해냅니다.',
      innerDynamics:
        '나는 평온하고 별문제가 없다고 느끼지만, 감정 표현과 공감이 절실한 가족·파트너 눈에는 "왜 이렇게 반응이 없고 무덤덤하지?"라는 오해를 사기 쉽습니다.',
      strengths: [
        '위기 상황에서도 쉽게 패닉에 빠지지 않는 침착함과 감정적 일관성',
        '충동 소비나 불필요한 갈등을 만들지 않는 담백한 자기 관리',
      ],
      blindSpots: [
        '가까운 사람의 불안이나 설렘에 온도차를 보이며 무심하게 비칠 가능성',
        '익숙한 루틴에 머무르며 적극적인 변화의 타이밍을 늦추는 관성',
      ],
    };
  } else {
    base = {
      code: 'BALANCED',
      title: '상황에 맞춰 속도를 조율하는 유연한 조율가',
      subtitle: '극단으로 치우치지 않고 환경에 따라 엑셀과 브레이크를 고르게 쓰는 중용 기질',
      description:
        '자극 추구와 위험 회피가 어느 한쪽으로 과하게 쏠리지 않아, 새로운 시도가 필요할 때와 조심해야 할 때를 비교적 유연하게 오갈 수 있는 기질입니다. 다양한 성향의 사람들 사이에서 완충재 역할을 잘 수행합니다.',
      innerDynamics:
        '극단적인 기질의 사람들에 비해 내 색깔이 뚜렷하지 않은 것처럼 느껴질 수 있으나, 실제로는 어느 환경에서든 무리 없이 적응할 수 있는 폭넓은 스펙트럼이 가장 큰 자산입니다.',
      strengths: [
        '도전과 안정 사이에서 현실적인 균형점을 빠르게 찾아내는 감각',
        '서로 다른 기질을 가진 가족·동료 사이를 부드럽게 이어주는 적응력',
      ],
      blindSpots: [
        '주변 사람들의 강한 요구에 맞추다 정작 내 본래 욕구를 뒤로 미루는 피로',
        '컨디션이 떨어질 때 평소보다 결정이 늦어지는 우유부단함',
      ],
    };
  }

  // RD(사회적 민감성) 및 PS(인내력) 가미
  if (rd >= 62) {
    base.strengths.push('타인의 미세한 감정 변화를 읽고 따뜻하게 감싸 안는 정서적 공감력 (RD↑)');
    base.blindSpots.push('가까운 사람의 말 한마디와 표정에 오래 상처받고 거절을 미안해하는 마음 (RD↑)');
  } else if (rd <= 38) {
    base.strengths.push('타인의 시선에 휘둘리지 않고 객관적·독립적으로 판단하는 깔끔한 경계 (RD↓)');
    base.blindSpots.push('위로가 필요한 순간에 해결책만 말하거나 혼자 동굴로 들어가 서운함을 유발 (RD↓)');
  }

  if (ps >= 62) {
    base.strengths.push('한번 맡은 일은 높은 완성도로 끝까지 밀어붙이는 묵직한 성취 엔진 (PS↑)');
    base.blindSpots.push('내 기준을 낮추지 못해 쉴 때도 죄책감을 느끼며 스스로를 몰아붙이는 완벽주의 (PS↑)');
  } else if (ps <= 38) {
    base.strengths.push('비효율적인 일에 매몰되지 않고 유연하게 방향을 바꾸는 현실 감각 (PS↓)');
    base.blindSpots.push('보상이 늦어지거나 지루해지는 구간에서 마무리를 미루게 되는 뒷심 저하 (PS↓)');
  }

  return base;
}

function deriveCharacterMaturity(scores: Record<ScaleId, ScaleScore>): CharacterMaturity {
  const sd = scores.SD.score;
  const co = scores.CO.score;
  const st = scores.ST.score;
  const index = Math.round(sd * 0.55 + co * 0.45);

  if (index >= 64 && sd >= 55) {
    return {
      index,
      stage: 'resilient',
      stageTitle: '단단하게 조율된 마음 근육',
      diagnosis:
        '자율성(내 삶의 운전대)과 연대감(타인 수용력)이 안정적으로 발달해 있습니다. 타고난 기질에서 불안이나 욱하는 반응이 올라오더라도, 성격이라는 성숙한 운전자가 핸들을 차분히 잡아주기 때문에 갈등이나 스트레스에서 회복하는 힘이 좋습니다.',
      counselorNote:
        st >= 62
          ? '삶의 큰 의미를 보는 시야(자기 초월)까지 함께 열려 있어, 주변 사람들에게 깊은 위로와 통찰을 건네는 어른스러운 존재감을 발휘하고 계십니다.'
          : '현실적인 자기 조율 능력이 매우 훌륭합니다. 가끔은 효율과 책임을 잠시 내려놓고 온전히 몰입하거나 멍하니 쉬어가는 여백을 선물해 주세요.',
    };
  }

  if (index >= 42) {
    return {
      index,
      stage: 'balancing',
      stageTitle: '성장과 회복을 조율 중인 마음 근육',
      diagnosis:
        '평소에는 자신의 역할과 인간관계를 성실하게 감당해 내지만, 피로가 누적되거나 가까운 가족·파트너와 예민한 주제가 건드려질 때는 타고난 기질 반응(불안, 서운함, 욱함, 완벽주의)이 날것으로 튀어나올 수 있는 구간입니다.',
      counselorNote:
        sd < co
          ? '남을 배려하고 맞추는 연대감에 비해 내 중심을 지키는 자율성이 다소 지쳐 있습니다. "좋은 사람"이 되기보다 "내 마음을 먼저 지키는 사람"이 되어야 관계도 오래갑니다.'
          : '내 기준과 책임감은 분명하지만, 나와 속도가 다른 타인을 수용하는 여유가 조금 줄어든 상태일 수 있습니다. "틀린 게 아니라 기질이 다르다"는 문장을 하루 한 번 떠올려 보세요.',
    };
  }

  return {
    index,
    stage: 'overloaded',
    stageTitle: '돌봄과 충전이 시급한 마음 과부하 상태',
    diagnosis:
      '지금 마음의 운전대(자율성)와 여유 공간(연대감)이 많이 소진되어 있습니다. 이는 성격이 모자라거나 잘못되어서가 아니라, 최근 감당해 온 스트레스나 관계의 피로가 임계점에 가까워 타고난 기질적 방어 반응이 예민하게 켜져 있다는 신호입니다.',
    counselorNote:
      st >= 60
        ? '현실이 버거울수록 이상이나 생각 속으로 도피하고 싶어질 수 있습니다. 거창한 목표 대신 오늘 제때 식사하기, 15분 산책하기처럼 아주 작고 확실한 일상 통제감부터 회복하는 것이 최우선입니다.'
        : '지금은 스스로를 다그치거나 관계를 억지로 고치려 애쓸 때가 아닙니다. 내 배터리가 바닥났음을 인정하고, 요구 수준을 절반으로 낮추어 충분한 휴식과 안전한 지지를 확보해 주세요.',
  };
}

function derivePrescriptions(
  scores: Record<ScaleId, ScaleScore>,
  maturity: CharacterMaturity
): ActionPrescription[] {
  const list: ActionPrescription[] = [];

  if (scores.HA.score >= 60) {
    list.push({
      category: '불안·걱정 브레이크 다스리기',
      trigger: '확인되지 않은 미래 변수나 상대방의 애매한 반응 앞에서 최악의 시나리오가 꼬리를 물 때',
      solution:
        '"지금 내 걱정의 80%는 안전 센서가 과열된 알람이다"라고 이름 붙인 뒤, 당장 오늘 내가 통제할 수 있는 행동 딱 1가지만 메모지에 적고 생각 스위치를 닫으세요.',
    });
  } else if (scores.NS.score >= 60) {
    list.push({
      category: '즉흥 에너지·감정 과속 조절',
      trigger: '답답한 상황을 참기 어렵거나 당장 결론을 내고 싶어 말이 빨라지고 욱하는 기운이 올라올 때',
      solution:
        '결제, 단정적인 발언, 중요한 의사결정 앞에 "15분 보류 규칙"을 두세요. 잠깐 자리를 벗어나 찬물을 마시며 첫 충동의 파도만 넘기면 훨씬 현명한 선택이 나옵니다.',
    });
  }

  if (scores.RD.score >= 60) {
    list.push({
      category: '관계 서운함·감정 과몰입 보호',
      trigger: '가까운 사람의 무심한 말투나 굳은 표정을 보고 "나 때문에 화났나?" 하며 마음이 철렁할 때',
      solution:
        '상대의 표정은 나에 대한 평가가 아니라 "상대방 자신의 피로도"일 확률이 높습니다. 넘겨짚어 상처받기보다 "오늘 많이 피곤해 보이네"라고 가볍게 사실만 확인하세요.',
    });
  } else if (scores.RD.score <= 40) {
    list.push({
      category: '정서적 온도차 메우기',
      trigger: '가족이나 파트너가 힘들다고 털어놓을 때 해결책부터 제시했다가 "내 마음을 몰라준다"는 원망을 들을 때',
      solution:
        '조언하기 전 단 10초만 "그랬구나, 진짜 속상하고 지쳤겠다"라는 공감 문장을 먼저 건네보세요. 이 한 문장이 상대에게는 가장 강력한 안전기지가 됩니다.',
    });
  }

  if (scores.PS.score >= 60) {
    list.push({
      category: '완벽주의 과열 엔진 식히기',
      trigger: '쉬어야 할 시간에도 끝내지 못한 일이나 집안일이 눈에 밟혀 스스로와 주변을 다그치게 될 때',
      solution:
        '"80점 완료 선언"을 연습하세요. 완벽하게 해내고 쓰러지는 것보다, 80점에서 멈추고 웃는 얼굴을 유지하는 것이 나와 가족 모두를 살리는 길입니다.',
    });
  }

  if (maturity.stage === 'overloaded' || scores.SD.score <= 48) {
    list.push({
      category: '내 삶의 운전대(자율성) 복원 루틴',
      trigger: '남들의 기대와 상황에 끌려다니며 "나는 왜 이것밖에 안 될까" 하는 자책과 무력감이 밀려올 때',
      solution:
        '자책은 변화의 연료가 되지 못합니다. 매일 아침 "오늘 내가 나를 위해 직접 선택한 작은 행동 1가지"(예: 좋아하는 차 마시기, 거절 한 번 하기)를 실행해 주도권 근육을 깨우세요.',
    });
  }

  if (list.length < 3) {
    list.push({
      category: '기질 균형 유지 및 관계 소통',
      trigger: '가까운 사람과 생활 습관이나 결정 속도가 달라 미묘한 답답함이 쌓일 때',
      solution:
        '"왜 저렇게 행동해?"라는 도덕적 심판 대신 "우리 둘의 기질 설계도가 어떻게 다르지?"라는 호기심의 언어로 질문을 바꾸면 불필요한 감정 소모가 절반 이하로 줄어듭니다.',
    });
  }

  return list.slice(0, 4);
}
