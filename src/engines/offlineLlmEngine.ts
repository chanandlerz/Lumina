import { ReadingSynthesis } from './synthesisEngine';
import { UnifiedNatalProfile } from './types';

export interface OfflineLlmResult {
  text: string;
  usedFallback: boolean;
}

/**
 * Lazy-loads @huggingface/transformers only when the user explicitly requests
 * offline narrative weaving. Falls back gracefully on low-memory devices or
 * unsupported environments.
 */
export async function weaveOfflineNarrative(
  synthesis: ReadingSynthesis,
  natal: UnifiedNatalProfile,
  intention: string,
  onProgress?: (status: string) => void
): Promise<OfflineLlmResult> {
  try {
    onProgress?.('Loading local language model…');
    const { pipeline } = await import('@huggingface/transformers');

    const generator = await pipeline(
      'text-generation',
      'HuggingFaceTB/SmolLM2-135M-Instruct',
      {
        dtype: 'q4',
        device: 'wasm',
      }
    );

    onProgress?.('Weaving your reflection offline…');

    const cardSummary = synthesis.cards
      .map(
        (c) =>
          `${c.positionLabel}: ${c.card.name} (${c.drawn.isReversed ? 'Reversed' : 'Upright'}) — ${c.coreInterpretation}`
      )
      .join('\n');

    const prompt = `You are a calm, grounded, emotionally intelligent mentor. Write one concise, reflective paragraph (80-110 words) connecting this person's natal profile (${natal.humanDesign.type}, ${natal.bazi.dayMaster}, ${natal.astrology.sun.sign} Sun, ${natal.astrology.moon.sign} Moon) with their Tarot draw:\n${cardSummary}\nIntention: ${intention || 'General reflection'}\nAvoid clichés. Be warm, observant, and practical.`;

    const output = await generator(prompt, {
      max_new_tokens: 160,
      temperature: 0.65,
      do_sample: true,
    });

    const raw = Array.isArray(output) ? (output[0] as { generated_text?: string })?.generated_text : '';
    const cleaned = raw ? raw.replace(prompt, '').trim() : '';

    if (cleaned.length > 30) {
      return { text: cleaned, usedFallback: false };
    }
    return { text: synthesis.holisticSummary, usedFallback: true };
  } catch {
    return {
      text: `${synthesis.holisticSummary} ${synthesis.groundedAction}`,
      usedFallback: true,
    };
  }
}
