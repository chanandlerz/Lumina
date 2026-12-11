import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { TarotCardBack } from './TarotCardBack';
import { getRwsImageUrl } from '../../data/rwsArtwork';
import { SPREAD_DEFINITIONS, TAROT_BY_ID, TAROT_DECK } from '../../data/tarotDeck';
import { buildFullReadingPrompt } from '../../engines/promptBuilder';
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

const BREATHING_STAGES = [
  'Gathering your natal pillars and planetary placements…',
  'Aligning card archetypes with your inner authority…',
  'Weaving your reflection…',
];

export function TarotChamber({
  natal,
  onSandModeChange,
  onBackToChart,
}: TarotChamberProps) {
  const [stage, setStage] = useState<ChamberStage>('intention');
  const [intention, setIntention] = useState('');
  const [spreadType, setSpreadType] = useState<SpreadType>('three-time');
  const [allowReversed, setAllowReversed] = useState(true);

  const [hasShuffled, setHasShuffled] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  const [pool, setPool] = useState<string[]>(() => TAROT_DECK.map((c) => c.id));
  const [jumperCard, setJumperCard] = useState<DrawnCardState | null>(null);
  const [selectedCards, setSelectedCards] = useState<DrawnCardState[]>([]);
  const [elevatedId, setElevatedId] = useState<string | null>(null);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  // Copy-prompt state
  const [copiedToast, setCopiedToast] = useState(false);
  const [showPromptPreview, setShowPromptPreview] = useState(false);
  const synthesisRef = useRef<HTMLDivElement>(null);

  const cardBackElement = natal.bazi.dayMasterElement || natal.astrology.sun.element;

  const spread = SPREAD_DEFINITIONS[spreadType];
  const requiredCount = spread.positions.length;

  const handleShuffle = () => {
    if (isShuffling) return;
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
      setHasShuffled(true);
      setIsShuffling(false);
    }, 550);
  };

  const handleProceedToSelect = () => {
    if (!hasShuffled) {
      const result = performShuffleCycle(
        TAROT_DECK.map((c) => c.id),
        allowReversed
      );
      setPool(result.pool);
      if (result.jumper) setJumperCard(result.jumper);
    }
    setElevatedId(null);
    onSandModeChange('drift');
    setStage('select');
  };

  const commitCard = (cardId: string) => {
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
    setElevatedId(null);

    if (nextSelected.length === requiredCount) {
      onSandModeChange('scatter');
      window.setTimeout(() => {
        setStage('reveal');
      }, 380);
    }
  };

  const handleFanCardTap = (cardId: string) => {
    if (elevatedId === cardId) {
      commitCard(cardId);
    } else {
      setElevatedId(cardId);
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

  const fullPrompt = useMemo(() => {
    if (stage !== 'reveal' || !allFlipped) return '';
    return buildFullReadingPrompt(natal, spread, allDrawn, intention);
  }, [stage, allFlipped, natal, spread, allDrawn, intention]);

  const handleCopyPrompt = async () => {
    if (!fullPrompt) return;
    try {
      await navigator.clipboard.writeText(fullPrompt);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2600);
    } catch {
      setShowPromptPreview(true);
    }
  };

  const handleReset = () => {
    setStage('intention');
    setHasShuffled(false);
    setJumperCard(null);
    setSelectedCards([]);
    setElevatedId(null);
    setFlippedIds({});
    setCopiedToast(false);
    setShowPromptPreview(false);
    onSandModeChange('drift');
  };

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
              className="w-full resize-none rounded-2xl border border-[#4C1D95]/15 bg-[#F1EAFA]/75 p-4 text-sm text-[#241438] placeholder:text-[#64507D]/60 focus:border-[#9D6BFF] focus:outline-none"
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
                        : 'border-[#4C1D95]/10 bg-[#FAF8FE]/70 text-[#64507D]'
                    }`}
                  >
                    <div className="text-sm font-medium text-[#241438]">{def.title}</div>
                    <div className="text-xs text-[#64507D]">{def.subtitle}</div>
                  </button>
                );
              })}
            </div>

            <label className="flex items-center justify-between rounded-2xl border border-[#4C1D95]/10 bg-[#F1EAFA]/55 px-4 py-3 text-xs text-[#241438]">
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
            className="my-auto flex flex-col items-center gap-6 py-4"
          >
            <div className="text-center">
              <h2 className="font-serif text-3xl text-[#241438]">Shuffle the Deck</h2>
              <p className="mt-1.5 text-xs text-[#64507D]">
                Press &amp; hold, or stroke across the deck to shuffle.
              </p>
            </div>

            {/* Reading Cloth Surface */}
            <div className="reading-cloth relative flex w-full flex-col items-center justify-center rounded-3xl border border-[#4C1D95]/15 p-8 shadow-inner">
              <div className="pointer-events-none absolute inset-2.5 rounded-2xl border border-dashed border-[#4C1D95]/15" />

              <div
                onPointerDown={handleShuffle}
                onPointerMove={(e) => {
                  if (e.buttons > 0) handleShuffle();
                }}
                className="relative flex h-56 w-36 cursor-pointer touch-none items-center justify-center"
              >
                {[2, 1, 0].map((layer) => (
                  <motion.div
                    key={layer}
                    animate={
                      isShuffling
                        ? {
                            x: layer === 0 ? [-16, 16, 0] : layer === 1 ? [14, -14, 0] : 0,
                            rotate: layer === 0 ? [-5, 5, 0] : [4, -4, 0],
                          }
                        : {
                            x: layer * 2,
                            y: layer * -2,
                            rotate: layer === 1 ? -1.5 : layer === 2 ? 1.5 : 0,
                          }
                    }
                    transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                    className="absolute inset-0 shadow-sm"
                  >
                    <TarotCardBack
                      element={cardBackElement}
                      active={isShuffling && layer === 0}
                      className="h-full w-full"
                    />
                  </motion.div>
                ))}
              </div>
            </div>

            {jumperCard && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl border border-[#9D6BFF]/40 bg-[#F1EAFA] px-4 py-2.5 text-center text-xs text-[#241438]"
              >
                A <strong>Jumper Card</strong> slipped out during the shuffle and will join your spread.
              </motion.div>
            )}

            <AnimatePresence>
              {hasShuffled && (
                <motion.button
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  type="button"
                  onClick={handleProceedToSelect}
                  className="w-full rounded-full bg-[#241438] py-3.5 text-sm font-medium text-[#F8F5FC] active:scale-[0.98]"
                >
                  Spread the Deck
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {stage === 'select' && (
          <motion.div
            key="select"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-1 flex-col justify-between py-4"
          >
            <div className="text-center">
              <h2 className="font-serif text-3xl text-[#241438]">
                Draw {requiredCount - selectedCards.length} More
              </h2>
              <p className="mt-1 text-xs text-[#64507D]">
                {elevatedId
                  ? 'Tap the elevated card again or drag upward to place it.'
                  : 'Tap a card once to feel it, then tap again to place.'}
              </p>
            </div>

            {/* Spread Slots on Reading Cloth */}
            <div className="reading-cloth relative flex justify-center gap-3 rounded-3xl border border-[#4C1D95]/15 px-4 py-6">
              <div className="pointer-events-none absolute inset-2 rounded-2xl border border-dashed border-[#4C1D95]/15" />
              {spread.positions.map((pos, idx) => {
                const placed = selectedCards[idx];
                return (
                  <div
                    key={pos}
                    className={`relative z-10 flex h-28 w-20 flex-col items-center justify-center rounded-xl border text-center transition-colors ${
                      placed
                        ? 'border-[#9D6BFF] bg-[#F8F5FC]'
                        : 'border-dashed border-[#4C1D95]/25 bg-[#FAF8FE]/50'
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

            {/* Two-step Thumb-friendly Fanned Arc */}
            <div className="relative mx-auto flex h-48 w-full max-w-xs items-end justify-center pb-4">
              {fanCards.map((id, idx) => {
                const isPicked = selectedCards.some((c) => c.cardId === id);
                const isElevated = elevatedId === id;
                const mid = (fanCards.length - 1) / 2;
                const offset = idx - mid;
                const rotate = offset * 6;
                const translateY = Math.abs(offset) * 3.5 - (isElevated ? 26 : 0);

                return (
                  <motion.button
                    key={id}
                    type="button"
                    disabled={isPicked}
                    onClick={() => handleFanCardTap(id)}
                    drag={isElevated ? 'y' : false}
                    dragConstraints={{ top: -80, bottom: 0 }}
                    onDragEnd={(_, info) => {
                      if (info.offset.y < -35) commitCard(id);
                    }}
                    animate={{
                      x: offset * 18,
                      y: translateY,
                      rotate: isElevated ? 0 : rotate,
                      scale: isElevated ? 1.06 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                    style={{ zIndex: isElevated ? 40 : idx }}
                    className={`absolute h-32 w-20 rounded-xl shadow-sm transition-opacity ${
                      isElevated ? 'ring-2 ring-[#9D6BFF]/60' : ''
                    } ${isPicked ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
                    aria-label={`Select card ${idx + 1}`}
                  >
                    <TarotCardBack
                      element={cardBackElement}
                      active={isElevated}
                      className="h-full w-full"
                    />
                  </motion.button>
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
            style={{ overflowAnchor: 'none' }}
          >
            <div className="text-center">
              <h2 className="font-serif text-3xl text-[#241438]">
                {allFlipped ? 'Your Reflection' : 'Tap Each Card to Reveal'}
              </h2>
            </div>

            {/* Cards on Reading Cloth */}
            <div className="reading-cloth relative flex flex-wrap justify-center gap-3.5 rounded-3xl border border-[#4C1D95]/15 px-4 py-6">
              <div className="pointer-events-none absolute inset-2 rounded-2xl border border-dashed border-[#4C1D95]/15" />
              {allDrawn.map((drawn) => {
                const card = TAROT_BY_ID[drawn.cardId];
                const isFlipped = !!flippedIds[drawn.cardId];
                const label = drawn.isJumper
                  ? 'Jumper'
                  : spread.positions[drawn.positionIndex];
                const imgUrl = getRwsImageUrl(card.id);
                const hasImgError = !!imgErrors[card.id];

                return (
                  <div key={drawn.cardId} className="relative z-10 flex flex-col items-center gap-1.5">
                    <span className="text-[10px] font-medium text-[#64507D]">{label}</span>
                    <div
                      onClick={() => toggleFlip(drawn.cardId)}
                      className="perspective-1200 h-48 w-28 cursor-pointer"
                    >
                      <motion.div
                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                        transition={{ type: 'spring', stiffness: 180, damping: 22 }}
                        className="preserve-3d relative h-full w-full"
                      >
                        {/* Back */}
                        <div className="backface-hidden absolute inset-0">
                          <TarotCardBack
                            element={cardBackElement}
                            className="h-full w-full"
                          />
                        </div>

                        {/* Front with 1909 RWS Artwork */}
                        <div
                          style={{ transform: 'rotateY(180deg)' }}
                          className="backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-[#9D6BFF]/45 bg-[#FAF8FE] p-1.5 text-center paper-grain"
                        >
                          <div className="relative flex-1 overflow-hidden rounded-xl border border-[#4C1D95]/15 bg-[#F1EAFA]">
                            {!hasImgError && imgUrl ? (
                              <img
                                src={imgUrl}
                                alt={card.name}
                                loading="lazy"
                                onError={() =>
                                  setImgErrors((prev) => ({ ...prev, [card.id]: true }))
                                }
                                className={`h-full w-full object-cover transition-transform duration-300 ${
                                  drawn.isReversed ? 'rotate-180' : ''
                                }`}
                              />
                            ) : (
                              <div
                                className={`flex h-full w-full items-center justify-center p-2 ${
                                  drawn.isReversed ? 'rotate-180' : ''
                                }`}
                              >
                                <span className="font-serif text-sm text-[#241438]">
                                  {card.name}
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="pt-1">
                            <div className="truncate font-serif text-xs text-[#241438]">
                              {card.name}
                            </div>
                            <div className="text-[9px] font-medium text-[#9D6BFF]">
                              {drawn.isReversed ? 'Reversed' : 'Upright'}
                            </div>
                          </div>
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
                ref={synthesisRef}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ overflowAnchor: 'none' }}
                className="flex flex-col gap-4 rounded-3xl border border-[#4C1D95]/12 bg-[#F1EAFA]/90 p-5 paper-grain"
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

                <div className="rounded-2xl border border-[#4C1D95]/10 bg-[#FAF8FE]/85 p-3.5 text-xs leading-relaxed text-[#241438]">
                  {synthesis.groundedAction}
                </div>

                {/* Copy Complete Context Prompt for AI */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyPrompt}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#241438] py-3 text-xs font-medium text-[#F8F5FC] shadow-sm transition-transform hover:bg-[#331D4F] active:scale-[0.98]"
                    >
                      {copiedToast ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#D8B4FE]" />
                          Copied to clipboard!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#D8B4FE]" />
                          Copy Full Reading Prompt for AI
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPromptPreview((v) => !v)}
                      aria-label={showPromptPreview ? 'Hide prompt preview' : 'Preview prompt'}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#4C1D95]/20 bg-[#FAF8FE] text-[#64507D] transition-colors hover:text-[#241438]"
                    >
                      {showPromptPreview ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <p className="text-center text-[11px] text-[#64507D]">
                    Paste into ChatGPT, Claude, or Gemini for a deep, zero-missing-context synthesis.
                  </p>

                  {showPromptPreview && fullPrompt && (
                    <div className="max-h-60 overflow-y-auto rounded-2xl border border-[#4C1D95]/15 bg-[#FAF8FE] p-3.5 text-[11px] leading-relaxed whitespace-pre-wrap text-[#241438]">
                      {fullPrompt}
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
