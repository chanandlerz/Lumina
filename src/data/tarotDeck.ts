import { MAJOR_ARCANA } from './majorArcana';
import { MINOR_CUPS } from './minorCups';
import { MINOR_PENTACLES } from './minorPentacles';
import { MINOR_SWORDS } from './minorSwords';
import { MINOR_WANDS } from './minorWands';
import { SpreadDefinition, SpreadType, TarotCardData } from '../engines/types';

export const TAROT_DECK: TarotCardData[] = [
  ...MAJOR_ARCANA,
  ...MINOR_WANDS,
  ...MINOR_CUPS,
  ...MINOR_SWORDS,
  ...MINOR_PENTACLES,
];

export const TAROT_BY_ID: Record<string, TarotCardData> = Object.fromEntries(
  TAROT_DECK.map((c) => [c.id, c])
);

export const SPREAD_DEFINITIONS: Record<SpreadType, SpreadDefinition> = {
  single: {
    id: 'single',
    title: 'Single Card Reflection',
    subtitle: 'One clear mirror for the present moment',
    positions: ['Present Mirror'],
  },
  'three-time': {
    id: 'three-time',
    title: 'Past · Present · Trajectory',
    subtitle: 'How what shaped you meets where you are heading',
    positions: ['Past', 'Present', 'Trajectory'],
  },
  'mind-body-action': {
    id: 'mind-body-action',
    title: 'Mind · Body · Action',
    subtitle: 'Aligning thought, felt sense, and next step',
    positions: ['Mind', 'Body', 'Action'],
  },
};
