import { useState } from 'react';
import { ZiWeiPalaceData, ZiWeiProfile } from '../../engines/types';

interface ZiWeiChartProps {
  ziwei: ZiWeiProfile;
}

// Standard 4x4 Zi Wei Dou Shu outer ring grid mapped by iztro palace.index (0 = Yin .. 11 = Chou)
const GRID_CELLS: Array<{ row: number; col: number; index: number }> = [
  { row: 1, col: 1, index: 3 },  // Si
  { row: 1, col: 2, index: 4 },  // Wu
  { row: 1, col: 3, index: 5 },  // Wei
  { row: 1, col: 4, index: 6 },  // Shen
  { row: 2, col: 1, index: 2 },  // Chen
  { row: 2, col: 4, index: 7 },  // You
  { row: 3, col: 1, index: 1 },  // Mao
  { row: 3, col: 4, index: 8 },  // Xu
  { row: 4, col: 1, index: 0 },  // Yin
  { row: 4, col: 2, index: 11 }, // Chou
  { row: 4, col: 3, index: 10 }, // Zi
  { row: 4, col: 4, index: 9 },  // Hai
];

const PALACE_MEANINGS: Record<string, string> = {
  soul: 'Core identity, innate temperament, and how you meet the world.',
  siblings: 'Relationships with siblings, close peers, and collaborative equals.',
  spouse: 'Romantic partnerships, marriage dynamics, and relational mirroring.',
  children: 'Creativity, offspring, mentorship, and what you nurture into being.',
  wealth: 'Financial flow, resourcefulness, and how you generate value.',
  health: 'Physical constitution, stress patterns, and daily vitality.',
  surface: 'Travel, public persona, external opportunities, and movement.',
  friends: 'Social networks, allies, and wider community dynamics.',
  career: 'Vocation, public contribution, and long-term professional path.',
  property: 'Home environment, real estate, and inner emotional sanctuary.',
  spirit: 'Mental landscape, spiritual inclinations, and inner contentment.',
  parents: 'Ancestry, authority figures, and foundational support systems.',
};

function getPalaceMeaning(name: string): string {
  const key = name.toLowerCase();
  for (const [k, desc] of Object.entries(PALACE_MEANINGS)) {
    if (key.includes(k)) return desc;
  }
  return 'Tap any palace to inspect its stars, earthly branch, and decadal cycle.';
}

export function ZiWeiChart({ ziwei }: ZiWeiChartProps) {
  const lifePalace = ziwei.palaces.find((p) => p.isLifePalace) ?? ziwei.palaces[0];
  const [selected, setSelected] = useState<ZiWeiPalaceData | null>(lifePalace ?? null);

  if (!ziwei.palaces || ziwei.palaces.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3">
      {/* 4x4 Outer Ring Grid */}
      <div className="grid grid-cols-4 grid-rows-4 gap-1.5">
        {GRID_CELLS.map(({ row, col, index }) => {
          const palace = ziwei.palaces.find((p) => p.index === index);
          if (!palace) return null;

          const isSelected = selected?.index === palace.index;
          const isLife = palace.isLifePalace;
          const isBody = palace.isBodyPalace;

          return (
            <button
              key={palace.index}
              type="button"
              onClick={() => setSelected(palace)}
              style={{ gridRow: row, gridColumn: col }}
              className={`flex min-h-[68px] flex-col justify-between rounded-xl border p-1.5 text-left transition-all ${
                isSelected
                  ? 'border-[#7C3AED] bg-[#EDE4FA] shadow-sm'
                  : isLife
                  ? 'border-[#7C3AED]/60 bg-[#F8F5FC]'
                  : 'border-[#4C1D95]/12 bg-[#F8F5FC]/75 hover:border-[#7C3AED]/40'
              }`}
            >
              <div className="flex items-start justify-between gap-0.5">
                <span className="truncate text-[9px] font-semibold uppercase tracking-tight text-[#241438]">
                  {palace.name}
                </span>
                <span className="shrink-0 text-[8px] text-[#64507D]">
                  {palace.earthlyBranch}
                </span>
              </div>

              {/* Major Stars */}
              <div className="my-0.5 flex flex-col gap-0.5">
                {palace.majorStars.length === 0 ? (
                  <span className="text-[8px] italic text-[#64507D]/70">Empty</span>
                ) : (
                  palace.majorStars.slice(0, 2).map((s) => (
                    <div key={s.name} className="flex items-center gap-0.5">
                      <span className="truncate text-[9px] font-medium text-[#4C1D95]">
                        {s.name}
                      </span>
                      {s.mutagen && (
                        <span className="shrink-0 rounded bg-[#C9A227]/20 px-1 text-[7px] font-bold text-[#8A6D14]">
                          {s.mutagen}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Badges */}
              <div className="flex items-center gap-1">
                {isLife && (
                  <span className="rounded bg-[#7C3AED] px-1 py-0.2 text-[7px] font-semibold text-white">
                    LIFE
                  </span>
                )}
                {isBody && (
                  <span className="rounded bg-[#C9A227] px-1 py-0.2 text-[7px] font-semibold text-white">
                    BODY
                  </span>
                )}
              </div>
            </button>
          );
        })}

        {/* Center 2x2 Summary */}
        <div
          style={{ gridRow: '2 / 4', gridColumn: '2 / 4' }}
          className="flex flex-col items-center justify-center rounded-xl border border-[#C9A227]/30 bg-[#F8F5FC]/90 p-2 text-center"
        >
          <span className="text-[9px] uppercase tracking-wider text-[#64507D]">
            {ziwei.fiveElementsBureau}
          </span>
          <div className="mt-1 font-serif text-sm font-medium text-[#241438]">
            Life: {ziwei.lifePalaceBranch}
          </div>
          <div className="text-[10px] text-[#64507D]">
            Body: {ziwei.bodyPalaceBranch}
          </div>
          <div className="mt-1.5 text-[9px] text-[#7C3AED]">
            Soul: {ziwei.soulStar}
          </div>
        </div>
      </div>

      {/* Selected Palace Detail Drawer */}
      {selected && (
        <div className="rounded-2xl border border-[#4C1D95]/12 bg-[#F8F5FC]/90 p-3.5 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-serif text-base font-medium text-[#241438]">
                {selected.name} Palace
              </span>
              <span className="rounded-full bg-[#F1EAFA] px-2 py-0.5 text-[10px] text-[#64507D]">
                {selected.heavenlyStem} {selected.earthlyBranch}
              </span>
            </div>
            {selected.decadalRange && (
              <span className="text-[10px] text-[#64507D]">
                Ages {selected.decadalRange}
              </span>
            )}
          </div>

          <p className="mt-1.5 text-[11px] leading-relaxed text-[#64507D]">
            {getPalaceMeaning(selected.name)}
          </p>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {selected.majorStars.length === 0 ? (
              <span className="rounded-full border border-[#4C1D95]/15 bg-[#F1EAFA]/60 px-2.5 py-0.5 text-[10px] italic text-[#64507D]">
                Empty Palace (no major stars)
              </span>
            ) : (
              selected.majorStars.map((s) => (
                <span
                  key={s.name}
                  className="rounded-full border border-[#7C3AED]/25 bg-[#EDE4FA] px-2.5 py-0.5 text-[10px] font-medium text-[#4C1D95]"
                >
                  {s.name}
                  {s.mutagen ? ` · ${s.mutagen}` : ''}
                </span>
              ))
            )}
            {selected.minorStars.slice(0, 6).map((s) => (
              <span
                key={s.name}
                className="rounded-full border border-[#4C1D95]/10 bg-white/80 px-2 py-0.5 text-[10px] text-[#64507D]"
              >
                {s.name}
                {s.mutagen ? ` · ${s.mutagen}` : ''}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
