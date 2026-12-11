import { astro } from 'iztro';
import { BirthData, ZiWeiPalaceData, ZiWeiProfile, ZiWeiStar } from './types';

const MAJOR_STAR_THEMES: Record<string, { theme: string; focus: string }> = {
  ziwei: {
    theme: 'Stewardship, dignity, and quiet authority',
    focus: 'Holding center in complex rooms without needing to dominate them.',
  },
  tianji: {
    theme: 'Pattern recognition, adaptability, and mental agility',
    focus: 'Noticing the second-order consequences before acting.',
  },
  taiyang: {
    theme: 'Visibility, generosity, and outward warmth',
    focus: 'Balancing what you give to others with quiet recovery.',
  },
  wuqu: {
    theme: 'Pragmatism, endurance, and tangible craft',
    focus: 'Turning abstract intentions into concrete, durable structures.',
  },
  tiantong: {
    theme: 'Ease, emotional receptivity, and restoration',
    focus: 'Protecting your peace while staying engaged with real commitments.',
  },
  lianzhen: {
    theme: 'Discernment, boundaries, and principled focus',
    focus: 'Channeling strong convictions into clean, constructive choices.',
  },
  tianfu: {
    theme: 'Stability, stewardship, and grounded accumulation',
    focus: 'Trusting steady pacing over sudden, reactive leaps.',
  },
  taiyin: {
    theme: 'Reflective depth, intuition, and quiet perception',
    focus: 'Letting subtle emotional cues inform decisions without overwhelm.',
  },
  tanlang: {
    theme: 'Curiosity, magnetism, and experiential learning',
    focus: 'Choosing depth of experience over scattered novelty.',
  },
  jumen: {
    theme: 'Inquiry, articulation, and candid truth-seeking',
    focus: 'Using precision in speech to clarify rather than complicate.',
  },
  tianxiang: {
    theme: 'Mediation, fairness, and relational diplomacy',
    focus: 'Supporting others without losing sight of your own stance.',
  },
  tianliang: {
    theme: 'Mentorship, resilience, and protective wisdom',
    focus: 'Offering guidance from lived experience rather than obligation.',
  },
  qisha: {
    theme: 'Courage, decisiveness, and direct action',
    focus: 'Directing intensity toward clear, worthy thresholds.',
  },
  pojun: {
    theme: 'Renewal, candor, and clearing stagnant patterns',
    focus: 'Rebuilding intentionally after outgrowing an old structure.',
  },
};

function toTimeIndex(hour: number): number {
  if (hour === 0) return 0; // Early Rat 00:00-00:59
  if (hour >= 23) return 12; // Late Rat 23:00-23:59
  return Math.floor((hour + 1) / 2);
}

function mapStars(
  stars: Array<{ name: string; type?: string; brightness?: string; mutagen?: string }> | undefined,
  defaultType: 'major' | 'minor'
): ZiWeiStar[] {
  if (!stars) return [];
  return stars.map((s) => ({
    name: s.name,
    type: (s.type as ZiWeiStar['type']) || defaultType,
    brightness: s.brightness || undefined,
    mutagen: s.mutagen || undefined,
  }));
}

function findThemeForStar(starName: string): { theme: string; focus: string } | null {
  const normalized = starName.toLowerCase().replace(/[^a-z]/g, '');
  for (const [key, val] of Object.entries(MAJOR_STAR_THEMES)) {
    if (normalized.includes(key)) return val;
  }
  return null;
}

export function calculateZiWei(birth: BirthData): ZiWeiProfile {
  const dateStr = `${birth.year}-${birth.month}-${birth.day}`;
  const timeIndex = toTimeIndex(birth.hour);
  const gender = birth.polarity === 'yang' ? 'male' : 'female';

  const astrolabe = astro.bySolar(dateStr, timeIndex, gender, true, 'en-US');

  const palaces: ZiWeiPalaceData[] = astrolabe.palaces.map((p) => ({
    index: p.index,
    name: p.name,
    earthlyBranch: p.earthlyBranch,
    heavenlyStem: p.heavenlyStem,
    isLifePalace: p.earthlyBranch === astrolabe.earthlyBranchOfSoulPalace,
    isBodyPalace: p.isBodyPalace,
    majorStars: mapStars(p.majorStars, 'major'),
    minorStars: mapStars(p.minorStars, 'minor'),
    decadalRange: p.decadal?.range ? `${p.decadal.range[0]}–${p.decadal.range[1]}` : undefined,
  }));

  const lifePalace = palaces.find((p) => p.isLifePalace) ?? palaces[0];
  const isEmptyLifePalace = lifePalace.majorStars.length === 0;

  const majorStars = lifePalace.majorStars.map((s) =>
    s.mutagen ? `${s.name} (${s.mutagen})` : s.name
  );
  const minorStars = lifePalace.minorStars.map((s) =>
    s.mutagen ? `${s.name} (${s.mutagen})` : s.name
  );

  let palaceTheme = 'Adaptable, receptive, and shaped by the opposite Migration Palace';
  let lifeFocus =
    'An Empty Life Palace mirrors its environment—your strength lies in versatility, synthesis, and drawing insight from the stars in your opposite palace.';

  if (!isEmptyLifePalace) {
    const matched = findThemeForStar(lifePalace.majorStars[0].name);
    if (matched) {
      palaceTheme = matched.theme;
      lifeFocus = matched.focus;
    }
  }

  return {
    lifePalaceBranch: astrolabe.earthlyBranchOfSoulPalace,
    bodyPalaceBranch: astrolabe.earthlyBranchOfBodyPalace,
    fiveElementsBureau: astrolabe.fiveElementsClass,
    soulStar: astrolabe.soul,
    bodyStar: astrolabe.body,
    isEmptyLifePalace,
    majorStars,
    minorStars,
    palaceTheme,
    lifeFocus,
    palaces,
  };
}
