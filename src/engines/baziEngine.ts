// @ts-expect-error lunar-javascript does not ship complete TypeScript declarations
import { Solar } from 'lunar-javascript';
import { BaZiProfile, BirthData, Pillar } from './types';

const STEM_ELEMENT: Record<string, string> = {
  甲: 'Wood',
  乙: 'Wood',
  丙: 'Fire',
  丁: 'Fire',
  戊: 'Earth',
  己: 'Earth',
  庚: 'Metal',
  辛: 'Metal',
  壬: 'Water',
  癸: 'Water',
};

const STEM_POLARITY: Record<string, 'Yang' | 'Yin'> = {
  甲: 'Yang',
  丙: 'Yang',
  戊: 'Yang',
  庚: 'Yang',
  壬: 'Yang',
  乙: 'Yin',
  丁: 'Yin',
  己: 'Yin',
  辛: 'Yin',
  癸: 'Yin',
};

const BRANCH_ELEMENT: Record<string, string> = {
  子: 'Water',
  丑: 'Earth',
  寅: 'Wood',
  卯: 'Wood',
  辰: 'Earth',
  巳: 'Fire',
  午: 'Fire',
  未: 'Earth',
  申: 'Metal',
  酉: 'Metal',
  戌: 'Earth',
  亥: 'Water',
};

const PRODUCES: Record<string, string> = {
  Wood: 'Fire',
  Fire: 'Earth',
  Earth: 'Metal',
  Metal: 'Water',
  Water: 'Wood',
};

export function calculateBaZi(birth: BirthData): BaZiProfile {
  const solar = Solar.fromYmdHms(
    birth.year,
    birth.month,
    birth.day,
    birth.hour,
    birth.minute,
    0
  );
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();

  const yearGan = eightChar.getYearGan();
  const yearZhi = eightChar.getYearZhi();
  const monthGan = eightChar.getMonthGan();
  const monthZhi = eightChar.getMonthZhi();
  const dayGan = eightChar.getDayGan();
  const dayZhi = eightChar.getDayZhi();
  const timeGan = eightChar.getTimeGan();
  const timeZhi = eightChar.getTimeZhi();

  const pillars: Pillar[] = [
    {
      label: 'Year',
      stem: yearGan,
      branch: yearZhi,
      element: STEM_ELEMENT[yearGan] ?? 'Wood',
      tenGod: eightChar.getYearShiShenGan() || 'Companion',
    },
    {
      label: 'Month',
      stem: monthGan,
      branch: monthZhi,
      element: STEM_ELEMENT[monthGan] ?? 'Fire',
      tenGod: eightChar.getMonthShiShenGan() || 'Resource',
    },
    {
      label: 'Day',
      stem: dayGan,
      branch: dayZhi,
      element: STEM_ELEMENT[dayGan] ?? 'Earth',
      tenGod: 'Day Master',
    },
    {
      label: 'Hour',
      stem: timeGan,
      branch: timeZhi,
      element: STEM_ELEMENT[timeGan] ?? 'Water',
      tenGod: eightChar.getTimeShiShenGan() || 'Output',
    },
  ];

  const dayMasterElement = STEM_ELEMENT[dayGan] ?? 'Earth';
  const dayMasterPolarity = STEM_POLARITY[dayGan] ?? 'Yang';

  // Count element distribution across all 8 characters
  const counts: Record<string, number> = {
    Wood: 0,
    Fire: 0,
    Earth: 0,
    Metal: 0,
    Water: 0,
  };
  [yearGan, monthGan, dayGan, timeGan].forEach((g) => {
    const el = STEM_ELEMENT[g];
    if (el) counts[el] += 1;
  });
  [yearZhi, monthZhi, dayZhi, timeZhi].forEach((z) => {
    const el = BRANCH_ELEMENT[z];
    if (el) counts[el] += 1;
  });

  const dominantElement = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];

  // Determine Day Master strength relative to supporting elements
  const resourceElement = Object.entries(PRODUCES).find(([, target]) => target === dayMasterElement)?.[0];
  const supportScore =
    (counts[dayMasterElement] || 0) + (resourceElement ? counts[resourceElement] || 0 : 0);

  let strength: 'Strong' | 'Balanced' | 'Soft' = 'Balanced';
  if (supportScore >= 5) strength = 'Strong';
  else if (supportScore <= 2) strength = 'Soft';

  const tenGodsSummary = `${pillars[0].tenGod} (Year) · ${pillars[1].tenGod} (Month) · ${pillars[3].tenGod} (Hour)`;

  return {
    pillars,
    dayMaster: `${dayMasterPolarity} ${dayMasterElement} (${dayGan})`,
    dayMasterElement,
    dayMasterPolarity,
    strength,
    dominantElement,
    tenGodsSummary,
  };
}
