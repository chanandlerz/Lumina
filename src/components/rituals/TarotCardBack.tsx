import { motion } from 'motion/react';

interface TarotCardBackProps {
  element?: string;
  active?: boolean;
  className?: string;
}

const ELEMENT_FOIL: Record<string, string> = {
  Wood: 'rgba(110, 158, 138, 0.36)',
  Fire: 'rgba(212, 132, 154, 0.36)',
  Earth: 'rgba(196, 164, 112, 0.36)',
  Metal: 'rgba(148, 163, 184, 0.38)',
  Water: 'rgba(124, 140, 214, 0.38)',
  Air: 'rgba(124, 58, 237, 0.28)',
};

export function TarotCardBack({
  element,
  active = false,
  className = '',
}: TarotCardBackProps) {
  const foil = (element && ELEMENT_FOIL[element]) || 'rgba(124, 58, 237, 0.28)';

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-[#4C1D95]/15 p-1.5 paper-grain ${className}`}
      style={{
        background: 'radial-gradient(circle at 50% 50%, #F6F1FE 0%, #ECE2FC 100%)',
      }}
    >
      {/* Inner cream-white border & double-hairline frame */}
      <div
        className="relative flex h-full w-full items-center justify-center rounded-lg border border-[#FCF9FF] p-1"
        style={{ boxShadow: `inset 0 0 0 1px ${foil}` }}
      >
        <div
          className="relative flex h-full w-full items-center justify-center rounded-md border"
          style={{ borderColor: foil }}
        >
          {/* 180-degree rotationally symmetrical inline SVG astrolabe */}
          <svg
            viewBox="0 0 120 180"
            className="h-full w-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Symmetrical corner botanical wisteria tendrils & starlight */}
            <path
              d="M10 24 C10 14, 14 10, 24 10 M14 18 C18 18, 18 14, 18 10"
              stroke={foil}
              strokeWidth="0.9"
              strokeLinecap="round"
            />
            <path
              d="M110 24 C110 14, 106 10, 96 10 M106 18 C102 18, 102 14, 102 10"
              stroke={foil}
              strokeWidth="0.9"
              strokeLinecap="round"
            />
            <path
              d="M10 156 C10 166, 14 170, 24 170 M14 162 C18 162, 18 166, 18 170"
              stroke={foil}
              strokeWidth="0.9"
              strokeLinecap="round"
            />
            <path
              d="M110 156 C110 166, 106 170, 96 170 M106 162 C102 162, 102 166, 102 170"
              stroke={foil}
              strokeWidth="0.9"
              strokeLinecap="round"
            />

            {/* Mirrored Crescent Moons (top & bottom axes) */}
            <path
              d="M55 24 A6 6 0 1 0 65 24 A4.8 4.8 0 1 1 55 24 Z"
              fill={foil}
            />
            <path
              d="M55 156 A6 6 0 1 1 65 156 A4.8 4.8 0 1 0 55 156 Z"
              fill={foil}
            />

            {/* Concentric Astrolabe Rings */}
            <circle cx="60" cy="90" r="34" stroke={foil} strokeWidth="0.8" />
            <circle
              cx="60"
              cy="90"
              r="26"
              stroke={foil}
              strokeWidth="0.7"
              strokeDasharray="2 3"
            />
            <circle cx="60" cy="90" r="14" stroke={foil} strokeWidth="0.8" />

            {/* 8-Point Compass Star */}
            <path
              d="M60 52 L63 87 L98 90 L63 93 L60 128 L57 93 L22 90 L57 87 Z"
              stroke={foil}
              strokeWidth="0.85"
            />
            <path
              d="M42 72 L58 88 L78 72 L62 90 L78 108 L58 92 L42 108 L58 90 Z"
              stroke={foil}
              strokeWidth="0.6"
            />

            {/* Symmetrical Constellation Dots */}
            <circle cx="60" cy="40" r="1.3" fill={foil} />
            <circle cx="60" cy="140" r="1.3" fill={foil} />
            <circle cx="26" cy="90" r="1.2" fill={foil} />
            <circle cx="94" cy="90" r="1.2" fill={foil} />
            <circle cx="60" cy="90" r="2" fill={foil} />
          </svg>

          {/* Iridescent Pearl Shimmer */}
          <motion.div
            aria-hidden="true"
            animate={
              active
                ? { x: ['-120%', '140%'], opacity: [0, 0.55, 0] }
                : { x: '-120%', opacity: 0 }
            }
            transition={{
              duration: 1.6,
              repeat: active ? Infinity : 0,
              repeatDelay: 1.2,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(115deg, transparent 25%, rgba(255,255,255,0.65) 50%, transparent 75%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
