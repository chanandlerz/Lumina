import { ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo } from 'react';
import { WheelColumn, WheelPickerGroup } from './WheelPicker';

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

const YEARS = Array.from({ length: 87 }, (_, i) => 1940 + i); // 1940..2026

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
  const maxDays = daysInMonth(year, month);
  const days = Array.from({ length: maxDays }, (_, i) => i + 1);

  const yearAngle = ((year - 1940) / 86) * 360;
  const monthAngle = ((month - 1) / 12) * 360;
  const dayAngle = ((day - 1) / maxDays) * 360;

  const dayOptions = useMemo(
    () => days.map((d) => ({ value: d, label: String(d).padStart(2, '0') })),
    [maxDays]
  );
  const monthOptions = useMemo(
    () => MONTHS.map((m, idx) => ({ value: idx + 1, label: m })),
    []
  );
  const yearOptions = useMemo(
    () => YEARS.map((y) => ({ value: y, label: String(y) })),
    []
  );

  const handleYearChange = (nextYear: number) => {
    const maxD = daysInMonth(nextYear, month);
    onChange(nextYear, month, Math.min(day, maxD));
  };

  const handleMonthChange = (nextMonth: number) => {
    const maxD = daysInMonth(year, nextMonth);
    onChange(year, nextMonth, Math.min(day, maxD));
  };

  const handleDayChange = (nextDay: number) => {
    onChange(year, month, nextDay);
  };

  // 12 outer orbital dots around the dial
  const orbitalDots = Array.from({ length: 12 }, (_, i) => i * 30);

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
          1 of 3 · Birth Date
        </span>
      </header>

      <div className="my-4 flex flex-col items-center gap-4">
        <div className="text-center">
          <h2 className="font-serif text-3xl text-[#241438]">The Temporal Astrolabe</h2>
          <p className="mt-1.5 text-xs text-[#64507D]">
            Enter your exact birth date to align the celestial rings.
          </p>
        </div>

        {/* Concentric Celestial Rings */}
        <div className="relative flex h-64 w-64 select-none items-center justify-center">
          {/* High-contrast dotted orbital ring */}
          {orbitalDots.map((deg, idx) => {
            const isCardinal = idx % 3 === 0;
            return (
              <div
                key={deg}
                style={{ transform: `rotate(${deg}deg)` }}
                className="pointer-events-none absolute -inset-2.5"
              >
                <span
                  className={`absolute left-1/2 top-0 -translate-x-1/2 rounded-full ${
                    isCardinal
                      ? 'h-2 w-2 bg-[#C9A227] shadow-[0_0_6px_rgba(201,162,39,0.55)]'
                      : 'h-1.5 w-1.5 bg-[#7C3AED]/70'
                  }`}
                />
              </div>
            );
          })}

          {/* Outer Ring: Year */}
          <div className="absolute inset-0 rounded-full border border-[#7C3AED]/30 bg-[#F1EAFA]/50">
            <motion.div
              animate={{ rotate: yearAngle }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              className="absolute inset-0"
            >
              <span className="absolute -top-1.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-[#F8F5FC] bg-[#7C3AED] shadow-sm" />
            </motion.div>
          </div>

          {/* Middle Ring: Month */}
          <div className="absolute inset-7 rounded-full border border-[#8B5CF6]/30 bg-[#F8F5FC]/60">
            <motion.div
              animate={{ rotate: monthAngle }}
              transition={{ type: 'spring', stiffness: 130, damping: 18 }}
              className="absolute inset-0"
            >
              <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[#F8F5FC] bg-[#C9A227] shadow-sm" />
            </motion.div>
          </div>

          {/* Inner Ring: Day */}
          <div className="absolute inset-14 rounded-full border border-[#7C3AED]/25 bg-[#F8F5FC]/90">
            <motion.div
              animate={{ rotate: dayAngle }}
              transition={{ type: 'spring', stiffness: 140, damping: 18 }}
              className="absolute inset-0"
            >
              <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-[#F8F5FC] bg-[#241438]" />
            </motion.div>
          </div>

          {/* Center Readout */}
          <div className="pointer-events-none z-10 flex flex-col items-center text-center">
            <span className="font-serif text-3xl text-[#241438]">
              {MONTHS[month - 1]} {day}
            </span>
            <span className="text-sm font-medium text-[#64507D]">{year}</span>
          </div>
        </div>

        {/* Cylindrical iOS-Style Date Wheel Picker */}
        <WheelPickerGroup>
          <WheelColumn
            options={dayOptions}
            value={day}
            onChange={handleDayChange}
            ariaLabel="Birth Day"
            className="flex-1"
          />
          <WheelColumn
            options={monthOptions}
            value={month}
            onChange={handleMonthChange}
            ariaLabel="Birth Month"
            className="flex-1"
          />
          <WheelColumn
            options={yearOptions}
            value={year}
            onChange={handleYearChange}
            ariaLabel="Birth Year"
            className="flex-1"
          />
        </WheelPickerGroup>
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
