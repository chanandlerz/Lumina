import { motion } from 'motion/react';
import { useRef } from 'react';
import { Polarity } from '../../engines/types';

interface SolarLunarArcProps {
  hour: number;
  minute: number;
  polarity: Polarity;
  onTimeChange: (hour: number, minute: number) => void;
  onPolarityChange: (polarity: Polarity) => void;
  onNext: () => void;
  onBack: () => void;
}

export function SolarLunarArc({
  hour,
  minute,
  polarity,
  onTimeChange,
  onPolarityChange,
  onNext,
  onBack,
}: SolarLunarArcProps) {
  const arcRef = useRef<SVGSVGElement>(null);

  const totalMinutes = hour * 60 + minute;
  const t = totalMinutes / 1439; // 0..1 across 24h

  // Semicircle from left (180 deg) to right (0 deg)
  const angle = Math.PI * (1 - t);
  const cx = 140;
  const cy = 135;
  const r = 108;
  const orbX = cx + r * Math.cos(angle);
  const orbY = cy - r * Math.sin(angle);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const svg = arcRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 280;
    const y = ((clientY - rect.top) / rect.height) * 160;

    let rawAngle = Math.atan2(cy - y, x - cx);
    if (rawAngle < 0) rawAngle = x < cx ? Math.PI : 0;
    const clampedAngle = Math.min(Math.PI, Math.max(0, rawAngle));
    const ratio = 1 - clampedAngle / Math.PI;
    const mins = Math.round(ratio * 1439);
    const h = Math.floor(mins / 60);
    const m = Math.floor((mins % 60) / 5) * 5; // 5-minute tactile snaps
    onTimeChange(h, m);
  };

  const formattedTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const periodLabel =
    hour < 5
      ? 'Deep Night'
      : hour < 11
      ? 'Morning Light'
      : hour < 16
      ? 'High Sun'
      : hour < 20
      ? 'Dusk'
      : 'Nightfall';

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
        <span className="text-xs text-[#64507D]">2 of 3 · Birth Time</span>
        <span className="w-8" />
      </header>

      <div className="flex flex-col items-center gap-7">
        <div className="text-center">
          <h2 className="font-serif text-3xl text-[#241438]">The Solar-Lunar Arc</h2>
          <p className="mt-1.5 text-xs text-[#64507D]">
            Drag the orb along the horizon to set your birth hour.
          </p>
        </div>

        {/* Curved Horizon Arc */}
        <div className="relative flex flex-col items-center">
          <svg
            ref={arcRef}
            viewBox="0 0 280 160"
            className="h-44 w-72 touch-none select-none overflow-visible"
            onPointerDown={(e) => {
              (e.currentTarget as unknown as HTMLElement).setPointerCapture(e.pointerId);
              updateFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (e.buttons > 0) updateFromPointer(e.clientX, e.clientY);
            }}
          >
            {/* Horizon baseline */}
            <line
              x1="20"
              y1={cy}
              x2="260"
              y2={cy}
              stroke="rgba(76, 29, 149, 0.14)"
              strokeWidth="1"
            />
            {/* Semicircle track */}
            <path
              d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
              fill="none"
              stroke="rgba(76, 29, 149, 0.22)"
              strokeWidth="1.5"
              strokeDasharray="3 4"
            />
            {/* Luminous Orb */}
            <circle
              cx={orbX}
              cy={orbY}
              r="14"
              fill="#D8B4FE"
              fillOpacity="0.45"
            />
            <circle
              cx={orbX}
              cy={orbY}
              r="7"
              fill="#9D6BFF"
              stroke="#F8F5FC"
              strokeWidth="2"
            />
          </svg>

          <div className="-mt-6 text-center">
            <div className="font-serif text-4xl text-[#241438]">{formattedTime}</div>
            <div className="mt-0.5 text-xs text-[#64507D]">{periodLabel}</div>
          </div>
        </div>

        {/* Yin / Yang Polarity Toggle */}
        <div className="flex flex-col items-center gap-2">
          <span className="text-[11px] text-[#64507D]">
            Chart Polarity (for BaZi &amp; Zi Wei)
          </span>
          <div className="flex rounded-full border border-[#4C1D95]/12 bg-[#F1EAFA]/80 p-1">
            {(['yin', 'yang'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPolarityChange(p)}
                className={`rounded-full px-5 py-1.5 text-xs font-medium capitalize transition-colors ${
                  polarity === p
                    ? 'bg-[#241438] text-[#F8F5FC]'
                    : 'text-[#64507D] hover:text-[#241438]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <p className="max-w-xs text-center text-[11px] leading-relaxed text-[#64507D]/85">
            Used in BaZi and Zi Wei Dou Shu to determine the forward or reverse direction of your 10-year life cycles—traditionally aligned with biological/energetic polarity.
          </p>
        </div>
      </div>

      <div className="flex justify-center pb-2">
        <button
          type="button"
          onClick={onNext}
          className="w-full max-w-xs rounded-full bg-[#241438] py-3.5 text-sm font-medium text-[#F8F5FC] transition-transform active:scale-[0.98]"
        >
          Continue to Location
        </button>
      </div>
    </motion.section>
  );
}
