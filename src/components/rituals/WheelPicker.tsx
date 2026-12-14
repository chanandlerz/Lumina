import { ReactNode, useEffect, useRef, useState } from 'react';

export interface WheelOption<T extends string | number> {
  value: T;
  label: string;
}

interface WheelColumnProps<T extends string | number> {
  options: WheelOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
}

const ITEM_HEIGHT = 36; // 5 visible rows * 36px = 180px

export function WheelColumn<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
}: WheelColumnProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isUserScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<number | null>(null);

  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const [virtualIndex, setVirtualIndex] = useState(selectedIndex);

  // Sync scroll position when external value changes (e.g., day clamped for Feb)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || isUserScrollingRef.current) return;
    const targetTop = selectedIndex * ITEM_HEIGHT;
    if (Math.abs(el.scrollTop - targetTop) > 1) {
      el.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
    setVirtualIndex(selectedIndex);
  }, [selectedIndex]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;

    isUserScrollingRef.current = true;
    const rawIdx = el.scrollTop / ITEM_HEIGHT;
    const clampedIdx = Math.min(options.length - 1, Math.max(0, rawIdx));
    setVirtualIndex(clampedIdx);

    const rounded = Math.round(clampedIdx);
    const nextOption = options[rounded];
    if (nextOption && nextOption.value !== value) {
      onChange(nextOption.value);
    }

    if (scrollTimeoutRef.current !== null) {
      window.clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = window.setTimeout(() => {
      isUserScrollingRef.current = false;
    }, 140);
  };

  const handleItemClick = (idx: number) => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTo({ top: idx * ITEM_HEIGHT, behavior: 'smooth' });
    const opt = options[idx];
    if (opt && opt.value !== value) {
      onChange(opt.value);
    }
  };

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      role="listbox"
      aria-label={ariaLabel}
      className={`no-scrollbar relative h-[148px] touch-pan-y snap-y snap-mandatory overflow-y-auto overscroll-contain select-none ${className}`}
      style={{
        perspective: '900px',
        paddingTop: `${ITEM_HEIGHT * 2}px`,
        paddingBottom: `${ITEM_HEIGHT * 2}px`,
      }}
    >
      {options.map((opt, idx) => {
        const dist = idx - virtualIndex;
        const absDist = Math.abs(dist);
        const rotateX = Math.max(-55, Math.min(55, dist * -18));
        const scale = Math.max(0.82, 1 - absDist * 0.065);
        const opacity = Math.max(0.22, 1 - absDist * 0.28);
        const isCenter = absDist < 0.5;

        return (
          <button
            key={String(opt.value)}
            type="button"
            role="option"
            aria-selected={isCenter}
            onClick={() => handleItemClick(idx)}
            style={{
              height: `${ITEM_HEIGHT}px`,
              transform: `rotateX(${rotateX}deg) scale(${scale})`,
              opacity,
            }}
            className={`flex w-full snap-center items-center justify-center text-sm transition-colors duration-100 ${
              isCenter
                ? 'font-semibold text-[#241438]'
                : 'font-normal text-[#64507D]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

interface WheelPickerGroupProps {
  children: ReactNode;
  className?: string;
}

export function WheelPickerGroup({ children, className = '' }: WheelPickerGroupProps) {
  return (
    <div
      className={`relative flex w-full max-w-xs items-center justify-center overflow-hidden rounded-2xl border border-[#4C1D95]/15 bg-[#F1EAFA]/65 shadow-inner backdrop-blur-sm ${className}`}
    >
      {/* Center frosted-amethyst selection band */}
      <div className="pointer-events-none absolute inset-x-2 top-1/2 z-10 h-9 -translate-y-1/2 rounded-xl border border-[#7C3AED]/25 bg-[#7C3AED]/10" />

      {/* Top & bottom soft lilac-white fade masks */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-14 bg-gradient-to-b from-[#F8F5FC]/95 via-[#F8F5FC]/60 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-[#F8F5FC]/95 via-[#F8F5FC]/60 to-transparent" />

      <div className="relative z-0 flex w-full items-center justify-center px-2">
        {children}
      </div>
    </div>
  );
}
