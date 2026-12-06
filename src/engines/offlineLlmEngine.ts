import { ReadingSynthesis } from './synthesisEngine';
import { UnifiedNatalProfile } from './types';

export interface OfflineLlmResult {
  text: string;
  usedFallback: boolean;
  note?: string;
}

const TIMEOUT_MS = 25_000;

function buildExpandedFallback(
  synthesis: ReadingSynthesis,
  natal: UnifiedNatalProfile
): string {
  const cardNotes = synthesis.cards
    .map(
      (c) =>
        `${c.positionLabel} (${c.card.name}): ${c.coreInterpretation}`
    )
    .join(' ');

  return `${synthesis.holisticSummary} ${cardNotes} With ${natal.ziwei.majorStars[0]} in your Zi Wei Life Palace and ${natal.astrology.sun.sign} Sun / ${natal.astrology.rising.sign} Rising, ${synthesis.groundedAction}`;
}

/**
 * Lazy-loads @huggingface/transformers with a strict 25-second timeout.
 * Falls back gracefully to an expanded multi-system rule-based synthesis
 * if WebGPU/WASM is unavailable or model loading stalls.
 */
export async function weaveOfflineNarrative(
  synthesis: ReadingSynthesis,
  natal: UnifiedNatalProfile,
  intention: string,
  onProgress?: (status: string) => void
): Promise<OfflineLlmResult> {
  const fallbackText = buildExpandedFallback(synthesis, natal);
  const fallbackNote =
    'Offline model unavailable on this connection — presenting unified natal & card reflection';

  if (typeof window === 'undefined' || typeof WebAssembly === 'undefined') {
    return { text: fallbackText, usedFallback: true, note: fallbackNote };
  }

  let timerId: number | null = null;
  const timeoutPromise = new Promise<OfflineLlmResult>((resolve) => {
    timerId = window.setTimeout(() => {
      resolve({ text: fallbackText, usedFallback: true, note: fallbackNote });
    }, TIMEOUT_MS);
  });

  const inferencePromise = (async (): Promise<OfflineLlmResult> => {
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

      const raw = Array.isArray(output)
        ? (output[0] as { generated_text?: string })?.generated_text
        : '';
      const cleaned = raw ? raw.replace(prompt, '').trim() : '';

      if (cleaned.length > 30) {
        return { text: cleaned, usedFallback: false };
      }
      return { text: fallbackText, usedFallback: true, note: fallbackNote };
    } catch {
      return { text: fallbackText, usedFallback: true, note: fallbackNote };
    }
  })();

  const result = await Promise.race([inferencePromise, timeoutPromise]);
  if (timerId !== null) clearTimeout(timerId);
  return result;
}
