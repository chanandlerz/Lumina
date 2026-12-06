import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SPREAD_DEFINITIONS, TAROT_BY_ID, TAROT_DECK } from '../../data/tarotDeck';
import { weaveOfflineNarrative } from '../../engines/offlineLlmEngine';
import { generateDeterministicSynthesis } from '../../engines/synthesisEngine';
import { performShuffleCycle, rollReversedPolarity } from '../../engines/tarotMath';
import {
  DrawnCardState,
  SpreadType,
  UnifiedNatalProfile,
} from '../../engines/types';
import { SandMode } from '../../scene/SandCanvas';

interface TarotChamberProps {
  natal: UnifiedNatalProfile;
  onSandModeChange: (mode: SandMode) => void;
  onBackToChart: () => void;
}

type ChamberStage = 'intention' | 'shuffle' | 'select' | 'reveal';

export function TarotChamber({
  natal,
  onSandModeChange,
  onBackToChart,
}: TarotChamberProps) {
  const [stage, setStage] = useState<ChamberStage>('intention');
  const [intention, setIntention] = useState('');
  const [spreadType, setSpreadType] = useState<SpreadType>('three-time');
  const [allowReversed, setAllowReversed] = useState(true);

  const [shuffleCount, setShuffleCount] = useState(0);
  const [isShuffling, setIsShuffling] = useState(false);
  const [pool, setPool] = useState<string[]>(() => TAROT_DECK.map((c) => c.id));
  const [jumperCard, setJumperCard] = useState<DrawnCardState | null>(null);
  const [selectedCards, setSelectedCards] = useState<DrawnCardState[]>([]);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  // Optional offline LLM state
  const [llmText, setLlmText] = useState<string | null>(null);
  const [llmStatus, setLlmStatus] = useState<string | null>(null);
  const [llmLoading, setLlmLoading] = useState(false);

  const spread = SPREAD_DEFINITIONS[spreadType];
  const requiredCount = spread.positions.length;

  const handleShuffle = () => {
    setIsShuffling(true);
    onSandModeChange('gather');

    window.setTimeout(() => {
      const result = performShuffleCycle(
        TAROT_DECK.map((c) => c.id),
        allowReversed
      );
      setPool(result.pool);
      if (result.jumper) {
        setJumperCard(result.jumper);
      }
      setShuffleCount((c) => c + 1);
      setIsShuffling(false);
    }, 550);
  };

  const handleProceedToSelect = () => {
    if (shuffleCount === 0) {
      const result = performShuffleCycle(
        TAROT_DECK.map((c) => c.id),
        allowReversed
      );
      setPool(result.pool);
      if (result.jumper) setJumperCard(result.jumper);
    }
    onSandModeChange('drift');
    setStage('select');
  };

  const handlePickFromFan = (cardId: string) => {
    if (selectedCards.length >= requiredCount) return;
    if (selectedCards.some((c) => c.cardId === cardId)) return;

    const nextCard: DrawnCardState = {
      cardId,
      isReversed: rollReversedPolarity(allowReversed),
      isJumper: false,
      positionIndex: selectedCards.length,
    };

    const nextSelected = [...selectedCards, nextCard];
    setSelectedCards(nextSelected);

    if (nextSelected.length === requiredCount) {
      onSandModeChange('scatter');
      window.setTimeout(() => {
        setStage('reveal');
      }, 380);
    }
  };

  const toggleFlip = (cardId: string) => {
    setFlippedIds((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
  };

  const allDrawn = useMemo(() => {
    return jumperCard ? [jumperCard, ...selectedCards] : selectedCards;
  }, [jumperCard, selectedCards]);

  const allFlipped =
    allDrawn.length > 0 && allDrawn.every((c) => flippedIds[c.cardId]);

  const synthesis = useMemo(() => {
    if (stage !== 'reveal' || !allFlipped) return null;
    return generateDeterministicSynthesis(allDrawn, spreadType, natal, intention);
  }, [stage, allFlipped, allDrawn, spreadType, natal, intention]);

  const handleWeaveOffline = async () => {
    if (!synthesis || llmLoading) return;
    setLlmLoading(true);
    const res = await weaveOfflineNarrative(synthesis, natal, intention, (status) =>
      setLlmStatus(status)
    );
    setLlmText(res.text);
    setLlmStatus(res.usedFallback ? 'Synthesized via local rules' : 'Woven offline');
    setLlmLoading(false);
  };

  const handleReset = () => {
    setStage('intention');
    setShuffleCount(0);
    setJumperCard(null);
    setSelectedCards([]);
    setFlippedIds({});
    setLlmText(null);
    setLlmStatus(null);
    onSandModeChange('drift');
  };

  // Show a thumb-friendly slice of 11 cards from the shuffled pool in the fan
  const fanCards = useMemo(() => pool.slice(0, 11), [pool]);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between px-5 py-8"
    >
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToChart}
          className="text-xs font-medium text-[#64507D] transition-colors hover:text-[#241438]"
        >
          Natal Chart
        </button>
        <span className="text-xs text-[#64507D]">Tarot Chamber</span>
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset reading"
          className="text-[#64507D] transition-colors hover:text-[#241438]"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </header>

      <AnimatePresence mode="wait">
        {stage === 'intention' && (
          <motion.div
            key="intention"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="my-auto flex flex-col gap-6 py-6"
          >
            <div className="text-center">
              <h2 className="font-serif text-3xl text-[#241438]">Set Your Intention</h2>
              <p className="mt-1.5 text-xs text-[#64507D]">
                Hold a quiet question in mind, or leave it open for a general mirror.
              </p>
            </div>

            <textarea
              rows={2}
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              placeholder="Optional: What is asking for clarity right now?"
              className="w-full resize-none rounded-2xl border border-[#4C1D95]/15 bg-[#F1EAFA]/70 p-4 text-sm text-[#241438] placeholder:text-[#64507D]/60 focus:border-[#9D6BFF] focus:outline-none"
            />

            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-[#64507D]">Choose a Spread</span>
              {(Object.keys(SPREAD_DEFINITIONS) as SpreadType[]).map((key) => {
                const def = SPREAD_DEFINITIONS[key];
                const active = spreadType === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSpreadType(key)}
                    className={`rounded-2xl border px-4 py-3 text-left transition-colors active:scale-[0.99] ${
                      active
                        ? 'border-[#9D6BFF] bg-[#F1EAFA] text-[#241438]'
                        : 'border-[#4C1D95]/10 bg-[#F8F5FC]/70 text-[#64507D]'
                    }`}
                  >
                    <div className="text-sm font-medium text-[#241438]">{def.title}</div>
                    <div className="text-xs text-[#64507D]">{def.subtitle}</div>
                  </button>
                );
              })}
            </div>

            <label className="flex items-center justify-between rounded-2xl border border-[#4C1D95]/10 bg-[#F1EAFA]/50 px-4 py-3 text-xs text-[#241438]">
              <span>Include Reversed Cards (50% polarity)</span>
              <input
                type="checkbox"
                checked={allowReversed}
                onChange={(e) => setAllowReversed(e.target.checked)}
                className="h-4 w-4 accent-[#9D6BFF]"
              />
            </label>

            <button
              type="button"
              onClick={() => setStage('shuffle')}
              className="w-full rounded-full bg-[#241438] py-3.5 text-sm font-medium text-[#F8F5FC] transition-transform active:scale-[0.98]"
            >
              Prepare the Deck
            </button>
          </motion.div>
        )}

        {stage === 'shuffle' && (
          <motion.div
            key="shuffle"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="my-auto flex flex-col items-center gap-7 py-6"
          >
            <div className="text-center">
              <h2 className="font-serif text-3xl text-[#241438]">Shuffle the Deck</h2>
              <p className="mt-1.5 text-xs text-[#64507D]">
                Tap or press the deck to shuffle with cryptographic randomness.
              </p>
            </div>

            {/* Tactile Deck Stack */}
            <div className="relative flex h-60 w-40 items-center justify-center">
              {[2, 1, 0].map((layer) => (
                <motion.button
                  key={layer}
                  type="button"
                  onClick={handleShuffle}
                  animate={
                    isShuffling
                      ? {
                          x: layer === 0 ? [-14, 14, 0] : layer === 1 ? [12, -12, 0] : 0,
                          rotate: layer === 0 ? [-4, 4, 0] : [3, -3, 0],
                        }
                      : {
                          x: layer * 2,
                          y: layer * -2,
                          rotate: layer === 1 ? -1.5 : layer === 2 ? 1.5 : 0,
                        }
                  }
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-[#4C1D95]/20 bg-[#F1EAFA] paper-grain shadow-sm active:scale-95"
                >
                  <div className="h-44 w-28 rounded-xl border border-[#4C1D95]/15 flex items-center justify-center">
                    <span className="font-serif text-lg tracking-widest text-[#64507D]">
                      LUMINA
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>

            {jumperCard && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl border border-[#9D6BFF]/40 bg-[#F1EAFA] px-4 py-2.5 text-center text-xs text-[#241438]"
              >
                A <strong>Jumper Card</strong> slipped out during the shuffle and will join your spread.
              </motion.div>
            )}

            <div className="flex w-full flex-col gap-2.5">
              <button
                type="button"
                onClick={handleShuffle}
                className="w-full rounded-full border border-[#4C1D95]/20 bg-[#F1EAFA] py-3 text-sm font-medium text-[#241438] active:scale-[0.98]"
              >
                {shuffleCount === 0 ? 'Shuffle Deck' : `Shuffle Again (${shuffleCount})`}
              </button>
              <button
                type="button"
                onClick={handleProceedToSelect}
                className="w-full rounded-full bg-[#241438] py-3.5 text-sm font-medium text-[#F8F5FC] active:scale-[0.98]"
              >
                Fan Cards to Draw ({requiredCount})
              </button>
            </div>
          </motion.div>
        )}

        {stage === 'select' && (
          <motion.div
            key="select"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-1 flex-col justify-between py-6"
          >
            <div className="text-center">
              <h2 className="font-serif text-3xl text-[#241438]">
                Draw {requiredCount - selectedCards.length} More
              </h2>
              <p className="mt-1 text-xs text-[#64507D]">
                Tap cards from the arc below to place them in your spread.
              </p>
            </div>

            {/* Spread Slots */}
            <div className="flex justify-center gap-3">
              {spread.positions.map((pos, idx) => {
                const placed = selectedCards[idx];
                return (
                  <div
                    key={pos}
                    className={`flex h-28 w-20 flex-col items-center justify-center rounded-xl border text-center transition-colors ${
                      placed
                        ? 'border-[#9D6BFF] bg-[#F1EAFA]'
                        : 'border-dashed border-[#4C1D95]/25 bg-[#F8F5FC]/50'
                    }`}
                  >
                    <span className="px-1 text-[10px] text-[#64507D]">{pos}</span>
                    {placed && (
                      <span className="mt-1 font-serif text-xs text-[#241438]">Placed</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Thumb-friendly Fanned Arc */}
            <div className="relative mx-auto flex h-44 w-full max-w-xs items-end justify-center pb-4">
              {fanCards.map((id, idx) => {
                const isPicked = selectedCards.some((c) => c.cardId === id);
                const mid = (fanCards.length - 1) / 2;
                const offset = idx - mid;
                const rotate = offset * 6;
                const translateY = Math.abs(offset) * 3.5;

                return (
                  <motion.button
                    key={id}
                    type="button"
                    disabled={isPicked}
                    onClick={() => handlePickFromFan(id)}
                    style={{
                      transform: `translateX(${offset * 18}px) translateY(${translateY}px) rotate(${rotate}deg)`,
                      zIndex: idx,
                    }}
                    whileTap={{ y: -16 }}
                    className={`absolute h-32 w-20 rounded-xl border border-[#4C1D95]/20 bg-[#F1EAFA] paper-grain shadow-sm transition-opacity ${
                      isPicked ? 'pointer-events-none opacity-0' : 'opacity-100'
                    }`}
                    aria-label={`Draw card ${idx + 1}`}
                  />
                );
              })}
            </div>
          </motion.div>
        )}

        {stage === 'reveal' && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-6 py-4"
          >
            <div className="text-center">
              <h2 className="font-serif text-3xl text-[#241438]">
                {allFlipped ? 'Your Reflection' : 'Tap Each Card to Reveal'}
              </h2>
            </div>

            {/* Cards Grid */}
            <div className="flex flex-wrap justify-center gap-3.5">
              {allDrawn.map((drawn) => {
                const card = TAROT_BY_ID[drawn.cardId];
                const isFlipped = !!flippedIds[drawn.cardId];
                const label = drawn.isJumper
                  ? 'Jumper'
                  : spread.positions[drawn.positionIndex];

                return (
                  <div key={drawn.cardId} className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] font-medium text-[#64507D]">{label}</span>
                    <div
                      onClick={() => toggleFlip(drawn.cardId)}
                      className="perspective-1200 h-44 w-28 cursor-pointer"
                    >
                      <motion.div
                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                        transition={{ type: 'spring', stiffness: 180, damping: 22 }}
                        className="preserve-3d relative h-full w-full"
                      >
                        {/* Back */}
                        <div className="backface-hidden absolute inset-0 flex items-center justify-center rounded-2xl border border-[#4C1D95]/20 bg-[#F1EAFA] paper-grain">
                          <span className="font-serif text-xs tracking-widest text-[#64507D]">
                            LUMINA
                          </span>
                        </div>

                        {/* Front */}
                        <div
                          style={{ transform: 'rotateY(180deg)' }}
                          className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#9D6BFF]/40 bg-[#F8F5FC] p-3 text-center paper-grain"
                        >
                          <span className="text-[9px] text-[#64507D]">{card.element}</span>
                          <div className={drawn.isReversed ? 'rotate-180' : ''}>
                            <div className="font-serif text-base leading-tight text-[#241438]">
                              {card.name}
                            </div>
                          </div>
                          <span className="text-[9px] font-medium text-[#9D6BFF]">
                            {drawn.isReversed ? 'Reversed' : 'Upright'}
                          </span>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Grounded Synthesis */}
            {synthesis && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-4 rounded-3xl border border-[#4C1D95]/12 bg-[#F1EAFA]/85 p-5 paper-grain"
              >
                <h3 className="font-serif text-2xl text-[#241438]">{synthesis.headline}</h3>
                <p className="text-xs leading-relaxed text-[#241438]/90">
                  {synthesis.holisticSummary}
                </p>

                <div className="space-y-3 border-t border-[#4C1D95]/10 pt-3">
                  {synthesis.cards.map((item) => (
                    <div key={item.card.id} className="space-y-1">
                      <div className="text-xs font-medium text-[#241438]">
                        {item.positionLabel} · {item.card.name}{' '}
                        {item.drawn.isReversed ? '(Reversed)' : ''}
                      </div>
                      <p className="text-xs leading-relaxed text-[#64507D]">
                        {item.coreInterpretation}
                      </p>
                      <p className="text-xs leading-relaxed text-[#241438]/85">
                        {item.natalBridge}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#4C1D95]/10 bg-[#F8F5FC]/80 p-3.5 text-xs leading-relaxed text-[#241438]">
                  {synthesis.groundedAction}
                </div>

                {/* Optional Offline LLM Narrative */}
                <div className="pt-1">
                  {!llmText ? (
                    <button
                      type="button"
                      onClick={handleWeaveOffline}
                      disabled={llmLoading}
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-[#4C1D95]/20 bg-[#F8F5FC] py-2.5 text-xs font-medium text-[#241438] transition-colors hover:bg-[#F1EAFA] disabled:opacity-60"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#9D6BFF]" />
                      {llmLoading ? llmStatus || 'Loading…' : 'Weave deeper narrative offline'}
                    </button>
                  ) : (
                    <div className="rounded-2xl border border-[#9D6BFF]/30 bg-[#F8F5FC] p-3.5 text-xs leading-relaxed text-[#241438]">
                      <div className="mb-1 text-[10px] font-medium text-[#9D6BFF]">
                        {llmStatus}
                      </div>
                      {llmText}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
