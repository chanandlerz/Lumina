import { TAROT_DECK } from '../data/tarotDeck';
import { DrawnCardState, SpreadDefinition, UnifiedNatalProfile } from './types';

export function buildFullReadingPrompt(
  profile: UnifiedNatalProfile,
  spread: SpreadDefinition,
  drawnCards: DrawnCardState[],
  intention: string
): string {
  const { birth, astrology, bazi, ziwei, humanDesign } = profile;
  const genderLabel = birth.polarity === 'yang' ? 'Male (Yang)' : 'Female (Yin)';
  const dateStr = `${birth.year}-${String(birth.month).padStart(2, '0')}-${String(birth.day).padStart(2, '0')}`;
  const timeStr = `${String(birth.hour).padStart(2, '0')}:${String(birth.minute).padStart(2, '0')}`;
  const tzSign = birth.location.tzOffset >= 0 ? '+' : '';

  const pillarsText = bazi.pillars
    .map((p) => `${p.label}: ${p.stem}${p.branch} (${p.element}, ${p.tenGod})`)
    .join(' | ');

  const lifePalaceText = ziwei.isEmptyLifePalace
    ? `Empty Life Palace in ${ziwei.lifePalaceBranch} (no major stars; minor stars: ${
        ziwei.minorStars.length > 0 ? ziwei.minorStars.join(', ') : 'None'
      })`
    : `${ziwei.lifePalaceBranch} with Major Stars: ${ziwei.majorStars.join(', ')}${
        ziwei.minorStars.length > 0 ? ` | Minor Stars: ${ziwei.minorStars.join(', ')}` : ''
      }`;

  const keyPalacesText = ziwei.palaces
    .filter((p) => ['career', 'wealth', 'spouse', 'surface'].some((k) => p.name.toLowerCase().includes(k)))
    .map((p) => {
      const stars =
        p.majorStars.length > 0
          ? p.majorStars.map((s) => (s.mutagen ? `${s.name} (${s.mutagen})` : s.name)).join(', ')
          : 'Empty';
      return `${p.name} (${p.earthlyBranch}): ${stars}`;
    })
    .join(' | ');

  const cardsText = drawnCards
    .map((dc) => {
      const card = TAROT_DECK.find((c) => c.id === dc.cardId);
      const posLabel = dc.isJumper
        ? 'Jumper Card (Spontaneous)'
        : spread.positions[dc.positionIndex] ?? `Position ${dc.positionIndex + 1}`;
      const orientation = dc.isReversed ? 'Reversed' : 'Upright';
      return `- **${posLabel}:** ${card?.name ?? dc.cardId} (${orientation})${
        dc.isJumper ? ' [Jumper]' : ''
      }`;
    })
    .join('\n');

  const trimmedIntention = intention.trim();
  const questionHeader = trimmedIntention
    ? `**User's Question:** "${trimmedIntention}"`
    : `**User's Question:** General Reflection (open-ended)`;

  return `You are a compassionate, grounded metaphysical synthesis guide. Please weave together my natal blueprint across four systems and my drawn Tarot spread into a cohesive, actionable reflection.

${questionHeader}

### 1. Birth Profile & Core Coordinates
- **Birth Date & Time:** ${dateStr} at ${timeStr} (UTC${tzSign}${birth.location.tzOffset})
- **Location:** ${birth.location.name}, ${birth.location.country} (${birth.location.lat.toFixed(2)}°, ${birth.location.lon.toFixed(2)}°)
- **Polarity:** ${genderLabel}

### 2. Western Astrology Placements
- **Sun:** ${astrology.sun.sign} (${astrology.sun.degree}°)
- **Moon:** ${astrology.moon.sign} (${astrology.moon.degree}°)
- **Rising (Ascendant):** ${astrology.rising.sign} (${astrology.rising.degree}°)
- **Mercury:** ${astrology.mercury.sign} | **Venus:** ${astrology.venus.sign} | **Mars:** ${astrology.mars.sign}
- **Dominant Element / Modality:** ${astrology.dominantElement} / ${astrology.dominantModality}

### 3. BaZi (Four Pillars) Summary
- **Day Master:** ${bazi.dayMaster} (${bazi.strength} ${bazi.dayMasterPolarity} ${bazi.dayMasterElement})
- **Four Pillars:** ${pillarsText}
- **Dominant Element:** ${bazi.dominantElement}
- **Ten Gods Summary:** ${bazi.tenGodsSummary}

### 4. Zi Wei Dou Shu Summary
- **Five Elements Bureau:** ${ziwei.fiveElementsBureau}
- **Life Palace (Ming Gong):** ${lifePalaceText}
- **Body Palace (Shen Gong):** ${ziwei.bodyPalaceBranch} (Soul Star: ${ziwei.soulStar}, Body Star: ${ziwei.bodyStar})
- **Key Palaces:** ${keyPalacesText}

### 5. Human Design Blueprint
- **Type:** ${humanDesign.type}
- **Strategy:** ${humanDesign.strategy}
- **Authority:** ${humanDesign.authority}
- **Profile:** ${humanDesign.profile}
- **Defined Centers:** ${humanDesign.definedCenters.join(', ')}
- **Incarnation Cross:** ${humanDesign.incarnationCross}

### 6. Tarot Spread & Drawn Cards
- **Intention / Question:** ${intention.trim() || 'General reflection & current alignment'}
- **Spread:** ${spread.title} (${spread.positions.join(' · ')})
${cardsText}

### 7. Synthesis Instructions
1. Identify the **convergence patterns** across my Western Astrology, BaZi, Zi Wei Dou Shu, and Human Design charts—especially where they reinforce or balance one another.
2. Interpret the **drawn Tarot spread** through the lens of this natal baseline and my stated intention.
3. Keep the tone **grounded, compassionate, and practical** (avoid fatalism or vague clichés).
4. Conclude with **2–3 thoughtful follow-up reflection questions** to help me integrate this reading into daily action.`;
}
