export type Polarity = 'yang' | 'yin';

export interface BirthLocation {
  name: string;
  country: string;
  lat: number;
  lon: number;
  tzOffset: number; // hours from UTC
}

export interface BirthData {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number; // 0-59
  polarity: Polarity;
  location: BirthLocation;
}

export interface Pillar {
  label: string;
  stem: string;
  branch: string;
  element: string;
  tenGod: string;
}

export interface BaZiProfile {
  pillars: Pillar[];
  dayMaster: string;
  dayMasterElement: string;
  dayMasterPolarity: 'Yang' | 'Yin';
  strength: 'Strong' | 'Balanced' | 'Soft';
  dominantElement: string;
  tenGodsSummary: string;
}

export interface ZiWeiStar {
  name: string;
  type: 'major' | 'minor' | 'adjective';
  brightness?: string;
  mutagen?: string; // Lu, Quan, Ke, Ji
}

export interface ZiWeiPalaceData {
  index: number;
  name: string;
  earthlyBranch: string;
  heavenlyStem: string;
  isLifePalace: boolean;
  isBodyPalace: boolean;
  majorStars: ZiWeiStar[];
  minorStars: ZiWeiStar[];
  decadalRange?: string;
}

export interface ZiWeiProfile {
  lifePalaceBranch: string;
  bodyPalaceBranch: string;
  fiveElementsBureau: string;
  soulStar: string;
  bodyStar: string;
  isEmptyLifePalace: boolean;
  majorStars: string[];
  minorStars: string[];
  palaceTheme: string;
  lifeFocus: string;
  palaces: ZiWeiPalaceData[];
}

export interface PlanetPlacement {
  body: string;
  sign: string;
  degree: number;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
}

export interface AstrologyProfile {
  sun: PlanetPlacement;
  moon: PlanetPlacement;
  rising: PlanetPlacement;
  mercury: PlanetPlacement;
  venus: PlanetPlacement;
  mars: PlanetPlacement;
  dominantElement: 'Fire' | 'Earth' | 'Air' | 'Water';
  dominantModality: 'Cardinal' | 'Fixed' | 'Mutable';
}

export type HDType =
  | 'Generator'
  | 'Manifesting Generator'
  | 'Projector'
  | 'Manifestor'
  | 'Reflector';

export interface HumanDesignProfile {
  type: HDType;
  strategy: string;
  authority: string;
  profile: string;
  definedCenters: string[];
  incarnationCross: string;
}

export interface UnifiedNatalProfile {
  birth: BirthData;
  bazi: BaZiProfile;
  ziwei: ZiWeiProfile;
  astrology: AstrologyProfile;
  humanDesign: HumanDesignProfile;
}

export type ArcanaType = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles';

export interface TarotCardData {
  id: string;
  number: number;
  name: string;
  arcana: ArcanaType;
  element: 'Fire' | 'Water' | 'Air' | 'Earth' | 'Spirit';
  keywordsUpright: string[];
  keywordsReversed: string[];
  uprightMeaning: string;
  reversedMeaning: string;
  reflectionPrompt: string;
}

export interface DrawnCardState {
  cardId: string;
  isReversed: boolean;
  isJumper: boolean;
  positionIndex: number; // -1 for jumper, 0..n-1 for spread
}

export type SpreadType = 'single' | 'three-time' | 'mind-body-action';

export interface SpreadDefinition {
  id: SpreadType;
  title: string;
  subtitle: string;
  positions: string[];
}
