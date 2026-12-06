import { SPREAD_DEFINITIONS, TAROT_BY_ID } from '../data/tarotDeck';
import {
  DrawnCardState,
  SpreadType,
  TarotCardData,
  UnifiedNatalProfile,
} from './types';

export interface CardSynthesis {
  card: TarotCardData;
  drawn: DrawnCardState;
  positionLabel: string;
  coreInterpretation: string;
  natalBridge: string;
  reflectionPrompt: string;
}

export interface ReadingSynthesis {
  headline: string;
  cards: CardSynthesis[];
  holisticSummary: string;
  groundedAction: string;
}

function buildNatalBridge(
  card: TarotCardData,
  drawn: DrawnCardState,
  natal: UnifiedNatalProfile
): string {
  const { bazi, humanDesign, astrology, ziwei } = natal;
  const polarityNote = drawn.isReversed ? 'reversed' : 'upright';

  // Rotate which natal lens speaks based on card element or position so every card feels tailored
  if (card.element === 'Water' || drawn.positionIndex === 1) {
    return `With your ${bazi.dayMaster} Day Master (${bazi.strength.toLowerCase()} ${bazi.dayMasterElement}) and ${astrology.moon.sign} Moon, this ${polarityNote} ${card.name} highlights how you process emotional undercurrents—notice whether you are absorbing tension or letting it move through.`;
  }

  if (card.element === 'Fire' || drawn.positionIndex === 2) {
    return `As a ${humanDesign.type} with ${humanDesign.authority} authority, your natural rhythm is "${humanDesign.strategy.toLowerCase()}." Paired with ${card.name} (${polarityNote}), the invitation is to act from genuine timing rather than pressure.`;
  }

  if (card.element === 'Air' || drawn.positionIndex === 0) {
    return `Your ${astrology.sun.sign} Sun and ${astrology.mercury.sign} Mercury shape how you frame questions. In this ${polarityNote} ${card.name}, watch for where mental clarity meets ${ziwei.majorStars[0]}'s emphasis on ${ziwei.palaceTheme.toLowerCase()}.`;
  }

  return `Grounded in your ${bazi.dominantElement}-dominant BaZi chart and ${astrology.rising.sign} Rising, ${card.name} (${polarityNote}) points toward practical stewardship—small, steady adjustments matter more than grand gestures.`;
}

export function generateDeterministicSynthesis(
  drawnCards: DrawnCardState[],
  spreadType: SpreadType,
  natal: UnifiedNatalProfile,
  intention: string
): ReadingSynthesis {
  const spread = SPREAD_DEFINITIONS[spreadType];

  const cards: CardSynthesis[] = drawnCards.map((drawn) => {
    const card = TAROT_BY_ID[drawn.cardId];
    const positionLabel = drawn.isJumper
      ? 'Jumper Card · Urgent Highlight'
      : spread.positions[drawn.positionIndex] || 'Reflection';

    const coreInterpretation = drawn.isReversed
      ? card.reversedMeaning
      : card.uprightMeaning;

    const natalBridge = buildNatalBridge(card, drawn, natal);

    return {
      card,
      drawn,
      positionLabel,
      coreInterpretation,
      natalBridge,
      reflectionPrompt: card.reflectionPrompt,
    };
  });

  const jumper = cards.find((c) => c.drawn.isJumper);
  const mainCards = cards.filter((c) => !c.drawn.isJumper);
  const lead = mainCards[0] || cards[0];

  const intentionClause = intention.trim()
    ? `Around "${intention.trim()}", `
    : 'In this moment, ';

  const headline = jumper
    ? `${jumper.card.name} slipped forward alongside ${lead.card.name}`
    : `${lead.card.name}${lead.drawn.isReversed ? ' (Reversed)' : ''} sets the tone`;

  const holisticSummary = `${intentionClause}your ${natal.humanDesign.type} design (${natal.humanDesign.authority}) meets ${natal.bazi.dayMaster} energy. ${
    jumper
      ? `The jumper card (${jumper.card.name}) asks for immediate honesty before anything else. `
      : ''
  }Across ${mainCards.map((c) => c.card.name).join(', ')}, the through-line is clear: pace yourself, name what is actually happening, and let your ${natal.astrology.moon.sign} Moon's emotional honesty guide your next step.`;

  const groundedAction = `Today, honor your Human Design strategy ("${natal.humanDesign.strategy}") and revisit this question: ${lead.reflectionPrompt}`;

  return {
    headline,
    cards,
    holisticSummary,
    groundedAction,
  };
}
