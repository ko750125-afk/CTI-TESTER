import { AssessmentMode, Question, ScaleId, ScaleMeta } from './types';

export const SCALE_ORDER: ScaleId[] = ['NS', 'HA', 'RD', 'PS', 'SD', 'CO', 'ST'];

export const TEMPERAMENT_SCALES: ScaleId[] = ['NS', 'HA', 'RD', 'PS'];
export const CHARACTER_SCALES: ScaleId[] = ['SD', 'CO', 'ST'];

export const SCALE_META: Record<ScaleId, ScaleMeta> = {
  NS: {
    id: 'NS',
    category: 'temperament',
    name: '자극 추구',
    englishName: 'Novelty Seeking',
    metaphor: '인생의 엑셀',
    summary: '새로운 경험과 변화에 끌리고 즉각적으로 행동에 나서는 에너지입니다.',
    lowLabel: '익숙함·절제·안정 선호',
    highLabel: '호기심·변화·열정 추구',
    lowTrait:
      '검증된 방식과 규칙적인 일상을 편안해하며, 충동적인 결정이나 불필요한 지출을 잘 제어합니다. 다만 갑작스러운 변화 앞에서는 시동이 걸리는 데 시간이 필요합니다.',
    midTrait:
      '일상의 안정감을 유지하면서도 필요할 때는 새로운 시도와 변화를 유연하게 받아들이는 균형감을 지니고 있습니다.',
    highTrait:
      '새롭고 흥미로운 일에 눈이 반짝이며 추진력과 순발력이 뛰어납니다. 다만 반복되는 단조로운 일상에는 쉽게 답답함을 느끼고 욱하거나 성급히 결정할 때가 있습니다.',
  },
  HA: {
    id: 'HA',
    category: 'temperament',
    name: '위험 회피',
    englishName: 'Harm Avoidance',
    metaphor: '인생의 브레이크',
    summary: '예상되는 위험과 실수를 미리 감지하고 신중하게 대비하는 안전 센서입니다.',
    lowLabel: '낙관성·담대함·빠른 회복',
    highLabel: '신중함·예방·높은 경계심',
    lowTrait:
      '불확실한 상황에서도 크게 위축되지 않고 낙관적으로 부딪히며, 스트레스나 실수 후에도 비교적 빨리 털고 일어납니다. 때로는 위험 신호를 가볍게 넘길 수 있습니다.',
    midTrait:
      '현실적인 위험은 차분히 점검하되 과도한 걱정에 매몰되지 않고 상황에 맞게 조심성과 실행력을 조절합니다.',
    highTrait:
      '발생할 수 있는 문제와 변수를 미리 세심하게 읽어내어 큰 사고를 예방합니다. 다만 일어나지 않은 일까지 미리 걱정하느라 마음과 몸의 배터리가 쉽게 방전될 수 있습니다.',
  },
  RD: {
    id: 'RD',
    category: 'temperament',
    name: '사회적 민감성',
    englishName: 'Reward Dependence',
    metaphor: '관계의 안테나',
    summary: '타인의 표정, 감정, 인정과 따뜻한 정서적 교류에 반응하는 민감도입니다.',
    lowLabel: '독립성·객관성·거리 유지',
    highLabel: '따뜻함·공감·정서적 유대',
    lowTrait:
      '타인의 시선이나 평가에 크게 흔들리지 않고 독립적·객관적으로 판단하며 혼자만의 시간에서 에너지를 얻습니다. 가까운 사람에게는 다소 무심하거나 차갑게 비칠 수 있습니다.',
    midTrait:
      '타인의 감정에 따뜻하게 공감하면서도 자신의 사적 경계와 독립적인 판단을 적절히 지켜냅니다.',
    highTrait:
      '상대방의 미묘한 표정과 말투 변화를 금방 알아차리고 세심하게 배려합니다. 정이 깊고 따뜻하지만, 가까운 사람의 냉담한 반응에 크게 서운해하거나 거절을 어려워합니다.',
  },
  PS: {
    id: 'PS',
    category: 'temperament',
    name: '인내력',
    englishName: 'Persistence',
    metaphor: '성취의 엔진',
    summary: '보상이 당장 없어도 목표를 향해 꾸준히 밀고 나가는 지구력과 완성도 추구입니다.',
    lowLabel: '유연한 전환·실용적 타협',
    highLabel: '끈기·완벽주의·높은 몰입',
    lowTrait:
      '효율이 떨어지거나 상황이 바뀌면 미련 없이 방향을 전환할 줄 알며 무리하게 자신을 몰아붙이지 않습니다. 다만 장기 목표에서는 뒷심이 부족해질 수 있습니다.',
    midTrait:
      '중요한 일에는 성실히 끈기를 발휘하면서도, 감당하기 어려운 무리수 앞에서는 유연하게 속도를 조절할 줄 압니다.',
    highTrait:
      '한번 마음먹은 일은 높은 기준을 세워 끝까지 해내는 저력이 탁월합니다. 다만 완벽하게 해내려는 관성 때문에 제때 쉬지 못하거나 방식을 바꾸는 데 스트레스를 받곤 합니다.',
  },
  SD: {
    id: 'SD',
    category: 'character',
    name: '자율성',
    englishName: 'Self-Directedness',
    metaphor: '내 삶의 운전대',
    summary: '자신의 선택에 책임을 지고, 있는 그대로의 나를 수용하며 목표를 조율하는 마음 근육입니다.',
    lowLabel: '자기 확신 보완 필요·외부 영향 민감',
    highLabel: '주체성·자기 수용·단단한 중심',
    lowTrait:
      '현재 스트레스나 환경 압박 속에서 내 삶의 주도권이 흔들리고 자책하거나 상황 탓으로 마음이 지치기 쉬운 상태입니다. 작은 성취 경험과 자기 돌봄이 우선되어야 합니다.',
    midTrait:
      '대체로 자신의 역할과 책임을 성실히 감당하며, 컨디션이나 관계 스트레스에 따라 흔들릴 때 다시 중심을 잡으려 노력하는 단계입니다.',
    highTrait:
      '자신의 강점과 한계를 현실적으로 인정하고, 타고난 기질적 출렁임이 올라와도 스스로 방향을 다잡는 심리적 운전대가 매우 단단합니다.',
  },
  CO: {
    id: 'CO',
    category: 'character',
    name: '연대감',
    englishName: 'Cooperativeness',
    metaphor: '세상과의 연결고리',
    summary: '나와 다른 타인의 기질과 입장을 있는 그대로 존중하고 더불어 협력하는 성숙함입니다.',
    lowLabel: '방어적 경계·타인 불신 및 피로감',
    highLabel: '타인 수용·역지사지·성숙한 포용',
    lowTrait:
      '타인과의 관계에서 상처받거나 지친 경험 등으로 인해 방어벽이 높아져 있고, 나와 다른 방식의 사람을 이해하기보다 답답함이 먼저 앞서는 상태일 수 있습니다.',
    midTrait:
      '기본적인 배려와 도리를 지키며 협력하지만, 내 마음의 여유가 줄어들면 가까운 사람에게 서운함이나 날 선 판단이 올라올 수 있습니다.',
    highTrait:
      '사람마다 타고난 모양이 다름을 깊이 이해하고, 갈등 상황에서도 누구의 잘잘못을 따지기보다 서로 살 수 있는 현실적 합의점을 찾아내는 포용력이 뛰어납니다.',
  },
  ST: {
    id: 'ST',
    category: 'character',
    name: '자기 초월',
    englishName: 'Self-Transcendence',
    metaphor: '삶의 넓은 시야',
    summary: '당장의 손익을 넘어 몰입의 기쁨, 자연·예술적 감동, 삶의 더 큰 의미를 느끼는 차원입니다.',
    lowLabel: '현실 중심·실증적·구체적 사고',
    highLabel: '깊은 몰입·초연함·의미 지향',
    lowTrait:
      '눈에 보이는 구체적인 사실과 현실적인 해결책을 중시하며 실용적으로 판단합니다. 다만 통제할 수 없는 인생의 시련 앞에서는 의미를 찾기 어려워 막막해질 수 있습니다.',
    midTrait:
      '현실적인 감각을 유지하면서도 때때로 일상 너머의 감사함이나 깊은 몰입의 순간을 음미할 줄 압니다.',
    highTrait:
      '무언가에 시간 가는 줄 모르고 몰입하거나 삶과 자연의 큰 흐름 속에서 위로와 의미를 발견하는 능력이 풍부합니다. 현실 감각(자율성)과 함께할 때 깊은 지혜로 발현됩니다.',
  },
};

// 7대 척도 × 10문항 = 70문항 (각 척도 앞 5문항은 간편 모드 35문항에 포함)
// 모든 문항은 학술적 7요인 개념에 기반하여 일상 언어로 독자 창작됨
const RAW_QUESTIONS: Question[] = [
  // ================= NS: 자극 추구 (10문항) =================
  {
    id: 101,
    scale: 'NS',
    facet: '탐색적 흥분',
    text: '한 번도 가보지 않은 동네나 새로운 방식의 일을 접하면 부담감보다 설렘이 먼저 든다.',
    inQuickMode: true,
  },
  {
    id: 102,
    scale: 'NS',
    facet: '충동성',
    text: '마음에 꽂히는 물건이나 아이디어가 생기면 깊게 따져보기 전에 일단 저지르고 보는 편이다.',
    inQuickMode: true,
  },
  {
    id: 103,
    scale: 'NS',
    facet: '단조로움 회피',
    text: '매일 똑같은 시간표와 예측 가능한 일상이 반복되면 오히려 마음이 편안하고 안정된다.',
    reverse: true,
    inQuickMode: true,
  },
  {
    id: 104,
    scale: 'NS',
    facet: '감정 표현과 지출',
    text: '기분이 좋거나 스트레스를 받을 때 예정에 없던 소비나 약속을 잡으며 에너지를 발산하곤 한다.',
    inQuickMode: true,
  },
  {
    id: 105,
    scale: 'NS',
    facet: '규칙 유연성',
    text: '세세한 매뉴얼이나 정해진 절차를 그대로 따르기보다 내 방식대로 새롭게 바꿔서 해보고 싶다.',
    inQuickMode: true,
  },
  {
    id: 106,
    scale: 'NS',
    facet: '숙고성',
    text: '중요한 결정을 내릴 때는 시간이 오래 걸리더라도 자료를 충분히 모은 뒤에야 움직인다.',
    reverse: true,
    inQuickMode: false,
  },
  {
    id: 107,
    scale: 'NS',
    facet: '즉각 반응',
    text: '답답하거나 부당한 상황을 보면 표정이나 말투로 감정이 바로 튀어나오는 편이다.',
    inQuickMode: false,
  },
  {
    id: 108,
    scale: 'NS',
    facet: '절약과 절제',
    text: '여유 자금이 생겨도 당장 쓰기보다 미래를 위해 아껴 두는 것이 훨씬 마음 편하다.',
    reverse: true,
    inQuickMode: false,
  },
  {
    id: 109,
    scale: 'NS',
    facet: '변화 추구',
    text: '익숙해서 잘하고 있는 일이라도 어느 정도 시간이 지나면 새로운 자극이나 변화를 찾게 된다.',
    inQuickMode: false,
  },
  {
    id: 110,
    scale: 'NS',
    facet: '틀 유지',
    text: '여행이나 주말 계획을 세울 때 즉흥적으로 움직이기보다 미리 정해 둔 동선대로 움직이는 게 좋다.',
    reverse: true,
    inQuickMode: false,
  },

  // ================= HA: 위험 회피 (10문항) =================
  {
    id: 201,
    scale: 'HA',
    facet: '예기 불안',
    text: '중요한 일정이나 대화를 앞두고 "혹시 잘못되면 어쩌지?" 하는 시나리오가 머릿속에 자주 떠오른다.',
    inQuickMode: true,
  },
  {
    id: 202,
    scale: 'HA',
    facet: '불확실성 경계',
    text: '결과를 장담할 수 없는 낯선 상황에서도 "어떻게든 되겠지" 하고 담담하게 시작하는 편이다.',
    reverse: true,
    inQuickMode: true,
  },
  {
    id: 203,
    scale: 'HA',
    facet: '낯선 환경 긴장',
    text: '잘 모르는 사람들이 모인 자리에 가야 하면 가기 전부터 신경이 쓰이고 기운이 빠진다.',
    inQuickMode: true,
  },
  {
    id: 204,
    scale: 'HA',
    facet: '피로 민감성',
    text: '신경 쓸 일이 며칠만 겹쳐도 남들보다 몸과 마음의 에너지가 빠르게 소진되는 것을 느낀다.',
    inQuickMode: true,
  },
  {
    id: 205,
    scale: 'HA',
    facet: '실수 반추',
    text: '지나간 실수나 어색했던 대화 장면이 밤에 누웠을 때 다시 떠올라 마음이 무거워질 때가 많다.',
    inQuickMode: true,
  },
  {
    id: 206,
    scale: 'HA',
    facet: '낙관적 회복',
    text: '예상치 못한 문제가 터져도 금방 긴장을 풀고 평소 컨디션을 되찾는 편이다.',
    reverse: true,
    inQuickMode: false,
  },
  {
    id: 207,
    scale: 'HA',
    facet: '안전 확인',
    text: '외출하거나 일을 마무리할 때 혹시 빠뜨린 위험 요소가 없는지 여러 번 다시 확인해야 안심된다.',
    inQuickMode: false,
  },
  {
    id: 208,
    scale: 'HA',
    facet: '신체 활력',
    text: '바쁜 일정을 소화한 뒤에도 조금만 쉬면 금방 체력과 의욕이 충전된다.',
    reverse: true,
    inQuickMode: false,
  },
  {
    id: 209,
    scale: 'HA',
    facet: '변화 경계',
    text: '익숙하던 환경이나 조건이 갑자기 바뀌면 적응하기까지 상당한 긴장감을 느낀다.',
    inQuickMode: false,
  },
  {
    id: 210,
    scale: 'HA',
    facet: '담대함',
    text: '주변에서 걱정하는 일이라도 내가 직접 겪어보기 전에는 미리 겁먹지 않는다.',
    reverse: true,
    inQuickMode: false,
  },

  // ================= RD: 사회적 민감성 (10문항) =================
  {
    id: 301,
    scale: 'RD',
    facet: '정서 민감성',
    text: '대화하는 상대방의 표정이나 목소리 톤이 조금만 달라져도 "나한테 서운한 게 있나?" 하고 신경이 쓰인다.',
    inQuickMode: true,
  },
  {
    id: 302,
    scale: 'RD',
    facet: '정서 개방',
    text: '속상하거나 기쁜 일이 있을 때 가까운 사람에게 털어놓고 공감받아야 비로소 마음이 정리된다.',
    inQuickMode: true,
  },
  {
    id: 303,
    scale: 'RD',
    facet: '독립적 거리',
    text: '누군가와 깊게 감정을 나누기보다 적당한 거리를 두고 각자 일상을 지키는 관계가 훨씬 편하다.',
    reverse: true,
    inQuickMode: true,
  },
  {
    id: 304,
    scale: 'RD',
    facet: '인정과 거절 민감도',
    text: '부탁을 거절하면 상대가 상처받을까 봐 내 일정이 무리되더라도 들어주게 되는 경우가 잦다.',
    inQuickMode: true,
  },
  {
    id: 305,
    scale: 'RD',
    facet: '공감 반응',
    text: '주변 사람의 슬픈 사연이나 영화·방송 속 사연을 보면 내 일처럼 가슴이 먹먹해진다.',
    inQuickMode: true,
  },
  {
    id: 306,
    scale: 'RD',
    facet: '타인 평가 둔감성',
    text: '주변 사람들이 나를 어떻게 평가하든 내 기준만 분명하면 크게 개의치 않는다.',
    reverse: true,
    inQuickMode: false,
  },
  {
    id: 307,
    scale: 'RD',
    facet: '따뜻한 표현',
    text: '가까운 사이일수록 고마움이나 애정 표현, 안부 인사를 자주 주고받는 것이 중요하다고 느낀다.',
    inQuickMode: false,
  },
  {
    id: 308,
    scale: 'RD',
    facet: '단독 해결',
    text: '힘든 일이 생겼을 때 누군가의 위로를 받기보다 혼자 조용히 시간을 보내며 정리하는 편이다.',
    reverse: true,
    inQuickMode: false,
  },
  {
    id: 309,
    scale: 'RD',
    facet: '관계 온도 감지',
    text: '모임이나 가족 안에서 미묘하게 어색한 기류가 흐르면 내가 먼저 분위기를 부드럽게 풀려고 애쓴다.',
    inQuickMode: false,
  },
  {
    id: 310,
    scale: 'RD',
    facet: '정서적 유대',
    text: '함께 일하거나 살아갈 때 일의 효율만큼이나 서로 마음이 통하고 정을 나누는 느낌이 중요하다.',
    inQuickMode: false,
  },

  // ================= PS: 인내력 (10문항) =================
  {
    id: 401,
    scale: 'PS',
    facet: '끈기와 완수',
    text: '당장 눈에 보이는 성과나 칭찬이 없어도 내가 맡은 일은 끝장을 볼 때까지 밀고 나간다.',
    inQuickMode: true,
  },
  {
    id: 402,
    scale: 'PS',
    facet: '완벽 추구',
    text: '남들이 "이 정도면 충분하다"고 말해도 내 기준에 차지 않으면 밤을 새워서라도 손봐야 직성이 풀린다.',
    inQuickMode: true,
  },
  {
    id: 403,
    scale: 'PS',
    facet: '빠른 전환',
    text: '하다가 너무 힘들거나 효율이 안 나온다 싶으면 미련을 두지 않고 빠르게 다른 방법을 택한다.',
    reverse: true,
    inQuickMode: true,
  },
  {
    id: 404,
    scale: 'PS',
    facet: '과업 관성',
    text: '한번 일에 몰두하기 시작하면 쉬어야 할 타이밍을 놓치고 무리해서 계속 붙잡고 있는 편이다.',
    inQuickMode: true,
  },
  {
    id: 405,
    scale: 'PS',
    facet: '도전 의욕',
    text: '어려운 과제나 장벽을 만나면 포기하기보다 오히려 "내가 이걸 해내고 말겠다"는 오기가 생긴다.',
    inQuickMode: true,
  },
  {
    id: 406,
    scale: 'PS',
    facet: '적당한 타협',
    text: '모든 일에 100% 힘을 쏟기보다 적당히 70~80% 수준에서 마무리하고 쉬는 것이 현명하다고 본다.',
    reverse: true,
    inQuickMode: false,
  },
  {
    id: 407,
    scale: 'PS',
    facet: '성실한 습관',
    text: '사소한 일상 루틴이나 약속이라도 한번 정하면 웬만해서는 흐트러지지 않고 꾸준히 지킨다.',
    inQuickMode: false,
  },
  {
    id: 408,
    scale: 'PS',
    facet: '흥미 저하 시 중단',
    text: '처음엔 의욕적으로 시작했더라도 중간에 지루해지면 마무리를 흐지부지 미루게 될 때가 잦다.',
    reverse: true,
    inQuickMode: false,
  },
  {
    id: 409,
    scale: 'PS',
    facet: '높은 성취 목표',
    text: '현재 상태에 안주하기보다 늘 어제보다 더 나은 결과와 높은 목표를 스스로에게 요구한다.',
    inQuickMode: false,
  },
  {
    id: 410,
    scale: 'PS',
    facet: '중단 스트레스',
    text: '하던 일을 끝내지 못한 채로 잠자리에 들거나 쉬려고 하면 계속 마음에 걸려 제대로 쉬지 못한다.',
    inQuickMode: false,
  },

  // ================= SD: 자율성 (10문항) =================
  {
    id: 501,
    scale: 'SD',
    facet: '자기 책임성',
    text: '삶에서 문제가 생겼을 때 환경이나 남을 탓하기보다 내가 지금 바꿀 수 있는 선택에 집중한다.',
    inQuickMode: true,
  },
  {
    id: 502,
    scale: 'SD',
    facet: '자기 수용',
    text: '나의 단점이나 타고난 한계를 볼 때 스스로가 한심하게 느껴져 자책하는 시간이 길다.',
    reverse: true,
    inQuickMode: true,
  },
  {
    id: 503,
    scale: 'SD',
    facet: '목적 의식',
    text: '내가 삶에서 무엇을 소중히 여기며 어디로 가고 있는지 나만의 방향성이 비교적 뚜렷하다.',
    inQuickMode: true,
  },
  {
    id: 504,
    scale: 'SD',
    facet: '감정·습관 조율',
    text: '감정이 크게 출렁이거나 욱하는 순간에도 잠시 숨을 고르고 내 행동을 스스로 조절할 수 있다.',
    inQuickMode: true,
  },
  {
    id: 505,
    scale: 'SD',
    facet: '무력감 극복',
    text: '요즘 내 삶은 내 의지보다 주변 상황이나 타인의 요구에 이리저리 끌려다니는 느낌이 크다.',
    reverse: true,
    inQuickMode: true,
  },
  {
    id: 506,
    scale: 'SD',
    facet: '문제 해결 효능감',
    text: '어려운 상황에 놓여도 차근차근 방법을 찾아내어 결국 헤쳐 나갈 수 있다는 스스로에 대한 믿음이 있다.',
    inQuickMode: false,
  },
  {
    id: 507,
    scale: 'SD',
    facet: '일관된 실천',
    text: '머릿속으로는 어떻게 해야 할지 알면서도 막상 현실에서는 나쁜 습관을 반복하며 후회하곤 한다.',
    reverse: true,
    inQuickMode: false,
  },
  {
    id: 508,
    scale: 'SD',
    facet: '건강한 경계',
    text: '가까운 가족이나 파트너의 감정과 내 감정을 분리하여, 내 마음의 중심을 잃지 않을 수 있다.',
    inQuickMode: false,
  },
  {
    id: 509,
    scale: 'SD',
    facet: '현실적 자존감',
    text: '남들과 비교해 부족한 점이 보여도 있는 그대로의 나를 괜찮은 사람이라고 인정한다.',
    inQuickMode: false,
  },
  {
    id: 510,
    scale: 'SD',
    facet: '방향 상실감',
    text: '하루하루 바쁘게 살아가고는 있지만 정작 내가 무엇을 위해 사는지 막막하고 공허할 때가 많다.',
    reverse: true,
    inQuickMode: false,
  },

  // ================= CO: 연대감 (10문항) =================
  {
    id: 601,
    scale: 'CO',
    facet: '타인 수용',
    text: '나와 일하는 속도나 생활 방식이 정반대인 사람을 봐도 "틀렸다"기보다 "저 사람은 기질이 다르구나" 하고 받아들인다.',
    inQuickMode: true,
  },
  {
    id: 602,
    scale: 'CO',
    facet: '역지사지',
    text: '갈등이 생겼을 때 내 억울함을 따지기 전에 상대방 입장에서는 왜 그렇게 느꼈을지 한 번쯤 헤아려 본다.',
    inQuickMode: true,
  },
  {
    id: 603,
    scale: 'CO',
    facet: '방어적 불신',
    text: '세상이나 주변 사람들은 결국 자기 이익만 챙기기 때문에 마음을 쉽게 열면 손해 본다는 생각이 든다.',
    reverse: true,
    inQuickMode: true,
  },
  {
    id: 604,
    scale: 'CO',
    facet: '관용과 화해',
    text: '누군가 나에게 실수나 서운한 행동을 하면 오래도록 마음속에 담아두고 쉽게 용서하지 못하는 편이다.',
    reverse: true,
    inQuickMode: true,
  },
  {
    id: 605,
    scale: 'CO',
    facet: '상호 협력',
    text: '혼자 빠르게 해치우는 것보다 조금 느리더라도 함께 의견을 맞추고 서로 돕는 과정에 보람을 느낀다.',
    inQuickMode: true,
  },
  {
    id: 606,
    scale: 'CO',
    facet: '원칙적 배려',
    text: '내가 피곤하거나 기분이 나쁜 날에도 가족이나 동료에게 함부로 화풀이하지 않으려 애쓴다.',
    inQuickMode: false,
  },
  {
    id: 607,
    scale: 'CO',
    facet: '우월·비판 경향',
    text: '답답하게 행동하는 사람을 보면 속으로 무시하거나 날카롭게 지적하고 싶은 마음이 자주 올라온다.',
    reverse: true,
    inQuickMode: false,
  },
  {
    id: 608,
    scale: 'CO',
    facet: '이타적 지지',
    text: '누군가 어려움을 겪고 있을 때 내가 도울 수 있는 작은 일이라도 기꺼이 손을 보태고 싶다.',
    inQuickMode: false,
  },
  {
    id: 609,
    scale: 'CO',
    facet: '공정한 조율',
    text: '관계에서 내 방식만 고집하기보다 두 사람 모두 무리하지 않을 중간 지점을 찾으려 대화한다.',
    inQuickMode: false,
  },
  {
    id: 610,
    scale: 'CO',
    facet: '감정 보복 회피',
    text: '상대가 내 자존심을 건드리면 나도 똑같이 갚아주어야 속이 시원해진다.',
    reverse: true,
    inQuickMode: false,
  },

  // ================= ST: 자기 초월 (10문항) =================
  {
    id: 701,
    scale: 'ST',
    facet: '창조적 몰입',
    text: '좋아하는 일이나 취미, 대화에 깊이 빠져들면 시간 가는 줄도 모르고 나를 잊는 순간을 종종 경험한다.',
    inQuickMode: true,
  },
  {
    id: 702,
    scale: 'ST',
    facet: '연결감과 경외',
    text: '계절의 변화, 자연 풍경, 음악이나 예술 작품을 접할 때 말로 다 설명할 수 없는 깊은 감동과 위로를 받는다.',
    inQuickMode: true,
  },
  {
    id: 703,
    scale: 'ST',
    facet: '현실 국한 사고',
    text: '눈에 보이고 숫자로 증명되는 현실적인 이익 외에 삶의 의미나 철학적인 질문에는 별로 관심이 없다.',
    reverse: true,
    inQuickMode: true,
  },
  {
    id: 704,
    scale: 'ST',
    facet: '초연한 수용',
    text: '내 힘으로 어쩔 수 없는 인생의 시련을 겪을 때도 "이 시간 또한 나를 성장시키는 큰 흐름의 일부"라고 받아들이는 편이다.',
    inQuickMode: true,
  },
  {
    id: 705,
    scale: 'ST',
    facet: '가치 헌신',
    text: '나 개인의 안락함뿐 아니라 다음 세대나 공동체, 더 나은 세상을 위한 가치에 기여하고 싶은 마음이 있다.',
    inQuickMode: true,
  },
  {
    id: 706,
    scale: 'ST',
    facet: '직관적 통찰',
    text: '논리적으로 다 설명하기 어렵지만 마음 깊은 곳에서 느껴지는 직관이나 영감이 맞아떨어질 때가 있다.',
    inQuickMode: false,
  },
  {
    id: 707,
    scale: 'ST',
    facet: '통제 집착 완화',
    text: '모든 일을 내 계획대로 완벽히 통제하려 하기보다 삶이 흘러가는 순리에 맡길 줄 아는 여유가 있다.',
    inQuickMode: false,
  },
  {
    id: 708,
    scale: 'ST',
    facet: '실리 우선',
    text: '당장 내 삶에 실질적인 도움이 되지 않는 사색이나 감상적인 이야기는 시간 낭비처럼 느껴진다.',
    reverse: true,
    inQuickMode: false,
  },
  {
    id: 709,
    scale: 'ST',
    facet: '일상 속 감사',
    text: '평범한 하루 속에서도 내가 살아 있고 누군가와 숨 쉬고 있다는 사실 자체에 문득 감사함을 느낀다.',
    inQuickMode: false,
  },
  {
    id: 710,
    scale: 'ST',
    facet: '큰 그림 조망',
    text: '당장 눈앞의 손해나 갈등으로 괴로울 때, 인생 전체의 넓은 시야에서 지금을 바라보며 마음을 다스리곤 한다.',
    inQuickMode: false,
  },
];

/**
 * 같은 척도의 문항이 연속으로 몰리지 않도록 라운드로빈(교차) 순서로 배열하여 반환합니다.
 * quick 모드: 7척도 × 5문항 = 35문항
 * full 모드: 7척도 × 10문항 = 70문항
 */
export function getQuestionsByMode(mode: AssessmentMode): Question[] {
  const filtered = mode === 'quick' ? RAW_QUESTIONS.filter((q) => q.inQuickMode) : RAW_QUESTIONS;
  const byScale: Record<ScaleId, Question[]> = {
    NS: [],
    HA: [],
    RD: [],
    PS: [],
    SD: [],
    CO: [],
    ST: [],
  };

  for (const q of filtered) {
    byScale[q.scale].push(q);
  }

  const maxRounds = mode === 'quick' ? 5 : 10;
  const interleaved: Question[] = [];

  for (let round = 0; round < maxRounds; round++) {
    for (const scale of SCALE_ORDER) {
      const item = byScale[scale][round];
      if (item) {
        interleaved.push(item);
      }
    }
  }

  return interleaved;
}
