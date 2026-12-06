import { calculateAstrology } from './astrologyEngine';
import { calculateBaZi } from './baziEngine';
import { calculateHumanDesign } from './humanDesignEngine';
import { BirthData, UnifiedNatalProfile } from './types';
import { calculateZiWei } from './ziweiEngine';

export function calculateUnifiedNatalProfile(birth: BirthData): UnifiedNatalProfile {
  return {
    birth,
    bazi: calculateBaZi(birth),
    ziwei: calculateZiWei(birth),
    astrology: calculateAstrology(birth),
    humanDesign: calculateHumanDesign(birth),
  };
}
