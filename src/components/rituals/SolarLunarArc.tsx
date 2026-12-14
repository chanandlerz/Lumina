import { ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo } from 'react';
import { Polarity } from '../../engines/types';
import { WheelColumn, WheelPickerGroup } from './WheelPicker';

interface SolarLunarArcProps {
  hour: number;
  minute: number;
  polarity: Polarity;
  onTimeChange: (hour: number, minute: number) => void;
  onPolarityChange: (polarity: Polarity) => void;
  onNext: () => void;
  onBack: () => void;
}

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, i) => ({
  value: i,
  label: String(i).padStart(2, '0'),
}));
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, i) => ({
  value: i,
  label: String(i).padStart(2, '0'),
}));

export function SolarLunarArc({
  hour,
  minute,
  polarity,
  onTimeChange,
  onPolarityChange,
  onNext,
  onBack,
}: SolarLunarArcProps) {
  const totalMinutes = hour * 60 + minute;
  const t = totalMinutes / 1439; // 0..1 across 24h

  // Semicircle from left (180 deg) to right (0 deg)
  const angle = Math.PI * (1 - t);
  const cx = 140;
  const cy = 135;
  const r = 108;
  const orbX = cx + r * Math.cos(angle);
  const orbY = cy - r * Math.sin(angle);

  // Decorative high-contrast dots along the semicircle (every 2 hours = 13 points)
  const arcDots = Array.from({ length: 13 }, (_, i) => {
    const dotAngle = Math.PI * (1 - i / 12);
    return {
      x: cx + r * Math.cos(dotAngle),
      y: cy - r * Math.sin(dotAngle),
      isCardinal: i % 3 === 0,
    };
  });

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
      className="mx-auto flex flex-1 w-full max-w-md flex-col justify-between"
    >
      <header className="flex items-center justify-between gap-2 rounded-full border border-[#9D6BFF]/25 bg-white/60 px-2 py-1.5 backdrop-blur-md shadow-[0_4px_20px_rgba(36,20,56,0.04)]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 rounded-full px-3 text-xs font-semibold text-[#241438] transition-colors hover:bg-[#F1EAFA]/80 active:scale-[0.97]"
        >
          <ChevronLeft className="h-4 w-4 stroke-[2.25]" />
          <span>Back</span>
        </button>
        <span className="pr-3 text-xs font-medium text-[#64507D]">
          2 of 3 · Birth Time
        </span>
      </header>

      <div className="my-4 flex flex-col items-center gap-4">
        <div className="text-center">
          <h2 className="font-serif text-3xl text-[#241438]">The Solar-Lunar Arc</h2>
          <p className="mt-1.5 text-xs text-[#64507D]">
            Select your exact birth hour and minute.
          </p>
        </div>

        {/* Curved Horizon Arc */}
        <div className="relative flex flex-col items-center">
          <svg
            viewBox="0 0 280 160"
            className="h-auto max-h-[145px] w-72 select-none overflow-visible"
          >
            {/* Horizon baseline */}
            <line
              x1="20"
              y1={cy}
              x2="260"
              y2={cy}
              stroke="rgba(124, 58, 237, 0.22)"
              strokeWidth="1"
            />
            {/* Semicircle track */}
            <path
              d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
              fill="none"
              stroke="rgba(124, 58, 237, 0.32)"
              strokeWidth="1.5"
              strokeDasharray="3 4"
            />

            {/* High-contrast orbital dots */}
            {arcDots.map((dot, idx) => (
              <circle
                key={idx}
                cx={dot.x}
                cy={dot.y}
                r={dot.isCardinal ? 3 : 2}
                fill={dot.isCardinal ? '#C9A227' : '#7C3AED'}
                fillOpacity={dot.isCardinal ? 0.95 : 0.75}
              />
            ))}

            {/* Animated Celestial Hand */}
            <motion.line
              x1={cx}
              y1={cy}
              animate={{ x2: orbX, y2: orbY }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              stroke="rgba(124, 58, 237, 0.35)"
              strokeWidth="1.25"
            />

            {/* Luminous Animated Orb */}
            <motion.circle
              animate={{ cx: orbX, cy: orbY }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              r="14"
              fill="#8B5CF6"
              fillOpacity="0.28"
            />
            <motion.circle
              animate={{ cx: orbX, cy: orbY }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              r="7"
              fill="#7C3AED"
              stroke="#F8F5FC"
              strokeWidth="2"
            />
          </svg>

          <div className="-mt-6 text-center">
            <div className="font-serif text-4xl text-[#241438]">{formattedTime}</div>
            <div className="mt-0.5 text-xs text-[#64507D]">{periodLabel}</div>
          </div>
        </div>

        {/* Cylindrical iOS-Style Time Wheel Picker */}
        <WheelPickerGroup className="max-w-[240px]">
          <WheelColumn
            options={HOUR_OPTIONS}
            value={hour}
            onChange={(h) => onTimeChange(h, minute)}
            ariaLabel="Birth Hour"
            className="flex-1"
          />
          <span className="z-30 px-1 font-serif text-lg font-semibold text-[#7C3AED]">
            :
          </span>
          <WheelColumn
            options={MINUTE_OPTIONS}
            value={minute}
            onChange={(m) => onTimeChange(hour, m)}
            ariaLabel="Birth Minute"
            className="flex-1"
          />
        </WheelPickerGroup>

        {/* Male / Female Polarity Toggle */}
        <div className="flex flex-col items-center gap-2">
          <span className="text-[11px] font-medium text-[#64507D]">
            Chart Polarity
          </span>
          <div className="flex rounded-full border border-[#4C1D95]/12 bg-[#F1EAFA]/80 p-1">
            {(
              [
                { value: 'yang', label: 'Male' },
                { value: 'yin', label: 'Female' },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onPolarityChange(option.value)}
                className={`rounded-full px-5 py-1.5 text-xs font-medium transition-colors ${
                  polarity === option.value
                    ? 'bg-[#241438] text-[#F8F5FC]'
                    : 'text-[#64507D] hover:text-[#241438]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex justify-center">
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
