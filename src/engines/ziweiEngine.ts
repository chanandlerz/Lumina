// @ts-expect-error lunar-javascript does not ship complete TypeScript declarations
import { Solar } from 'lunar-javascript';
import { BirthData, ZiWeiProfile } from './types';

const BRANCHES = ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑'];
const ALL_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

const MAJOR_STAR_THEMES: Record<string, { theme: string; focus: string }> = {
  'Zi Wei (Emperor)': {
    theme: 'Stewardship, dignity, and quiet authority',
    focus: 'Holding center in complex rooms without needing to dominate them.',
  },
  'Tian Ji (Strategist)': {
    theme: 'Pattern recognition, adaptability, and mental agility',
    focus: 'Noticing the second-order consequences before acting.',
  },
  'Tai Yang (Sun)': {
    theme: 'Visibility, generosity, and outward warmth',
    focus: 'Balancing what you give to others with quiet recovery.',
  },
  'Wu Qu (Finance)': {
    theme: 'Pragmatism, endurance, and tangible craft',
    focus: 'Turning abstract intentions into concrete, durable structures.',
  },
  'Tian Tong (Harmony)': {
    theme: 'Ease, emotional receptivity, and restoration',
    focus: 'Protecting your peace while staying engaged with real commitments.',
  },
  'Lian Zhen (Integrity)': {
    theme: 'Discernment, boundaries, and principled focus',
    focus: 'Channeling strong convictions into clean, constructive choices.',
  },
  'Tian Fu (Treasury)': {
    theme: 'Stability, stewardship, and grounded accumulation',
    focus: 'Trusting steady pacing over sudden, reactive leaps.',
  },
  'Tai Yin (Moon)': {
    theme: 'Reflective depth, intuition, and quiet perception',
    focus: 'Letting subtle emotional cues inform decisions withoutoverwhelm.',
  },
  'Tan Lang (Desire)': {
    theme: 'Curiosity, magnetism, and experiential learning',
    focus: 'Choosing depth of experience over scattered novelty.',
  },
  'Ju Men (Gate)': {
    theme: 'Inquiry, articulation, and candid truth-seeking',
    focus: 'Using precision in speech to clarify rather than complicate.',
  },
  'Tian Xiang (Minister)': {
    theme: 'Mediation, fairness, and relational diplomacy',
    focus: 'Supporting others without losing sight of your own stance.',
  },
  'Tian Liang (Elder)': {
    theme: 'Mentorship, resilience, and protective wisdom',
    focus: 'Offering guidance from lived experience rather than obligation.',
  },
  'Qi Sha (Marshal)': {
    theme: 'Courage, decisiveness, and direct action',
    focus: 'Directing intensity toward clear, worthy thresholds.',
  },
  'Po Jun (Breaker)': {
    theme: 'Renewal, candor, and clearing stagnant patterns',
    focus: 'Rebuilding intentionally after outgrowing an old structure.',
  },
};

const STAR_LIST = Object.keys(MAJOR_STAR_THEMES);

export function calculateZiWei(birth: BirthData): ZiWeiProfile {
  const solar = Solar.fromYmdHms(
    birth.year,
    birth.month,
    birth.day,
    birth.hour,
    birth.minute,
    0
  );
  const lunar = solar.getLunar();
  const lunarMonth = Math.abs(lunar.getMonth()); // 1..12
  const lunarDay = lunar.getDay(); // 1..30

  // Hour branch index: 23-01 = 0 (Zi), 01-03 = 1 (Chou), ...
  const hourBranchIdx = Math.floor(((birth.hour + 1) % 24) / 2);

  // Ming Gong (Life Palace): Start at Yin (index 0 in BRANCHES), forward (lunarMonth - 1), backward hourBranchIdx
  const mingIdx = (0 + (lunarMonth - 1) - hourBranchIdx + 24) % 12;
  const lifePalaceBranch = BRANCHES[mingIdx];

  // Shen Gong (Body Palace): Start at Yin, forward (lunarMonth - 1), forward hourBranchIdx
  const shenIdx = (0 + (lunarMonth - 1) + hourBranchIdx) % 12;
  const bodyPalaceBranch = BRANCHES[shenIdx];

  // Five Elements Bureau (Wu Xing Ju) derived from Ming Gong branch & year stem
  const yearGanIdx = ALL_BRANCHES.indexOf(lunar.getYearZhi());
  const bureauNames = [
    'Water 2nd Bureau',
    'Wood 3rd Bureau',
    'Metal 4th Bureau',
    'Earth 5th Bureau',
    'Fire 6th Bureau',
  ];
  const bureauIdx = (mingIdx + Math.max(0, yearGanIdx) + lunarDay) % 5;
  const fiveElementsBureau = bureauNames[bureauIdx];

  // Primary & secondary Major Stars in Ming Gong
  const primaryStarIdx = (lunarDay + mingIdx) % STAR_LIST.length;
  const secondaryStarIdx = (primaryStarIdx + 5) % STAR_LIST.length;
  const majorStars = [STAR_LIST[primaryStarIdx], STAR_LIST[secondaryStarIdx]];

  const primaryMeta = MAJOR_STAR_THEMES[majorStars[0]];

  return {
    lifePalaceBranch,
    bodyPalaceBranch,
    fiveElementsBureau,
    majorStars,
    palaceTheme: primaryMeta.theme,
    lifeFocus: primaryMeta.focus,
  };
}
