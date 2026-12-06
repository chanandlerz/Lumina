import { motion } from 'motion/react';
import { useRef, useState } from 'react';

interface TemporalAstrolabeProps {
  year: number;
  month: number;
  day: number;
  onChange: (year: number, month: number, day: number) => void;
  onNext: () => void;
  onBack: () => void;
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function TemporalAstrolabe({
  year,
  month,
  day,
  onChange,
  onNext,
  onBack,
}: TemporalAstrolabeProps) {
  const [activeRing, setActiveRing] = useState<'year' | 'month' | 'day'>('year');
  const dialRef = useRef<HTMLDivElement>(null);
  const lastAngleRef = useRef<number | null>(null);

  const handlePointer = (clientX: number, clientY: number, isStart: boolean) => {
    const el = dialRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const angle = Math.atan2(clientY - cy, clientX - cx) * (180 / Math.PI);

    if (isStart || lastAngleRef.current === null) {
      lastAngleRef.current = angle;
      return;
    }

    let delta = angle - lastAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;

    if (Math.abs(delta) >= 12) {
      const step = delta > 0 ? 1 : -1;
      lastAngleRef.current = angle;

      if (activeRing === 'year') {
        const nextYear = Math.min(2025, Math.max(1940, year + step));
        const maxD = daysInMonth(nextYear, month);
        onChange(nextYear, month, Math.min(day, maxD));
      } else if (activeRing === 'month') {
        const nextMonth = ((month - 1 + step + 12) % 12) + 1;
        const maxD = daysInMonth(year, nextMonth);
        onChange(year, nextMonth, Math.min(day, maxD));
      } else {
        const maxD = daysInMonth(year, month);
        const nextDay = ((day - 1 + step + maxD) % maxD) + 1;
        onChange(year, month, nextDay);
      }
    }
  };

  const yearAngle = ((year - 1940) / 85) * 360;
  const monthAngle = ((month - 1) / 12) * 360;
  const dayAngle = ((day - 1) / daysInMonth(year, month)) * 360;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="flex min-h-dvh w-full flex-col justify-between px-6 py-10"
    >
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="text-xs font-medium text-[#64507D] transition-colors hover:text-[#241438]"
        >
          Back
        </button>
        <span className="text-xs text-[#64507D]">1 of 3 · Birth Date</span>
        <span className="w-8" />
      </header>

      <div className="flex flex-col items-center gap-6">
        <div className="text-center">
          <h2 className="font-serif text-3xl text-[#241438]">The Temporal Astrolabe</h2>
          <p className="mt-1.5 text-xs text-[#64507D]">
            Select a ring below, then trace your thumb around the dial.
          </p>
        </div>

        {/* Concentric Celestial Rings */}
        <div
          ref={dialRef}
          onPointerDown={(e) => {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            handlePointer(e.clientX, e.clientY, true);
          }}
          onPointerMove={(e) => {
            if (e.buttons > 0) handlePointer(e.clientX, e.clientY, false);
          }}
          onPointerUp={() => {
            lastAngleRef.current = null;
          }}
          className="relative flex h-68 w-68 touch-none select-none items-center justify-center"
        >
          {/* Outer Ring: Year */}
          <div
            onClick={() => setActiveRing('year')}
            className={`absolute inset-0 rounded-full border transition-colors ${
              activeRing === 'year'
                ? 'border-[#9D6BFF] bg-[#F1EAFA]/60'
                : 'border-[#4C1D95]/15 bg-[#F1EAFA]/25'
            }`}
          >
            <div
              style={{ transform: `rotate(${yearAngle}deg)` }}
              className="absolute inset-0 transition-transform duration-150"
            >
              <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#9D6BFF]" />
            </div>
          </div>

          {/* Middle Ring: Month */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              setActiveRing('month');
            }}
            className={`absolute inset-8 rounded-full border transition-colors ${
              activeRing === 'month'
                ? 'border-[#9D6BFF] bg-[#F1EAFA]/75'
                : 'border-[#4C1D95]/15 bg-[#F8F5FC]/50'
            }`}
          >
            <div
              style={{ transform: `rotate(${monthAngle}deg)` }}
              className="absolute inset-0 transition-transform duration-150"
            >
              <span className="absolute -top-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#241438]" />
            </div>
          </div>

          {/* Inner Ring: Day */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              setActiveRing('day');
            }}
            className={`absolute inset-16 rounded-full border transition-colors ${
              activeRing === 'day'
                ? 'border-[#9D6BFF] bg-[#F8F5FC]'
                : 'border-[#4C1D95]/15 bg-[#F8F5FC]/80'
            }`}
          >
            <div
              style={{ transform: `rotate(${dayAngle}deg)` }}
              className="absolute inset-0 transition-transform duration-150"
            >
              <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#9D6BFF]" />
            </div>
          </div>

          {/* Center Readout */}
          <div className="pointer-events-none z-10 flex flex-col items-center text-center">
            <span className="font-serif text-3xl text-[#241438]">
              {MONTHS[month - 1]} {day}
            </span>
            <span className="text-sm font-medium text-[#64507D]">{year}</span>
          </div>
        </div>

        {/* Ring Selector + Fine Stepper */}
        <div className="flex items-center gap-2 rounded-full border border-[#4C1D95]/12 bg-[#F1EAFA]/80 p-1">
          {(['year', 'month', 'day'] as const).map((ring) => (
            <button
              key={ring}
              type="button"
              onClick={() => setActiveRing(ring)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize transition-colors ${
                activeRing === ring
                  ? 'bg-[#241438] text-[#F8F5FC]'
                  : 'text-[#64507D] hover:text-[#241438]'
              }`}
            >
              {ring}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center pb-2">
        <button
          type="button"
          onClick={onNext}
          className="w-full max-w-xs rounded-full bg-[#241438] py-3.5 text-sm font-medium text-[#F8F5FC] transition-transform active:scale-[0.98]"
        >
          Continue to Birth Time
        </button>
      </div>
    </motion.section>
  );
}
