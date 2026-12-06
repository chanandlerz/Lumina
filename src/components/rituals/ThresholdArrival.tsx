import { motion } from 'motion/react';
import { useRef, useState } from 'react';

interface ThresholdArrivalProps {
  onEnter: () => void;
}

export function ThresholdArrival({ onEnter }: ThresholdArrivalProps) {
  const [holding, setHolding] = useState(false);
  const timerRef = useRef<number | null>(null);

  const startHold = () => {
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      onEnter();
    }, 650);
  };

  const cancelHold = () => {
    setHolding(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex min-h-dvh w-full flex-col items-center justify-between px-6 py-16 text-center"
    >
      <div className="pt-8">
        <p className="text-xs tracking-[0.22em] text-[#64507D] uppercase">
          Natal &amp; Tarot Reflection
        </p>
      </div>

      <div className="flex flex-col items-center gap-5">
        <h1 className="font-serif text-6xl font-normal tracking-tight text-[#241438] sm:text-7xl">
          Lumina
        </h1>
        <p className="max-w-xs text-sm leading-relaxed text-[#64507D]">
          A quiet chamber for self-observation—weaving your birth chart with the cards you draw.
        </p>
      </div>

      <div className="flex flex-col items-center gap-5 py-8">
        <button
          type="button"
          onPointerDown={startHold}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          onClick={() => {
            // Also allow single tap for accessibility
            if (!holding) onEnter();
          }}
          aria-label="Hold to begin"
          className="group relative flex h-28 w-28 items-center justify-center rounded-full border border-[#4C1D95]/15 bg-[#F1EAFA]/85 px-6 py-4 paper-grain transition-transform duration-200 active:scale-95"
        >
          <motion.span
            animate={{
              scale: holding ? 1.18 : 1,
              opacity: holding ? 0.55 : 0.25,
            }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 rounded-full border border-[#9D6BFF]"
          />
          <span className="text-center text-xs font-medium leading-snug tracking-wide text-[#241438]">
            {holding ? 'Entering…' : 'Hold to begin'}
          </span>
        </button>
        <span className="text-[11px] text-[#64507D]/80">
          Or tap once to enter
        </span>
      </div>
    </motion.section>
  );
}
