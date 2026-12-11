import { motion } from 'motion/react';
import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { UnifiedNatalProfile } from '../../engines/types';
import { ZiWeiChart } from './ZiWeiChart';

interface NatalConvergenceProps {
  profile: UnifiedNatalProfile;
  onProceedToTarot: () => void;
  onEditBirth: () => void;
}

type SystemTab = 'bazi' | 'ziwei' | 'astrology' | 'humandesign';

const TABS: { id: SystemTab; label: string }[] = [
  { id: 'bazi', label: 'Saju / BaZi' },
  { id: 'ziwei', label: 'Zi Wei' },
  { id: 'astrology', label: 'Astrology' },
  { id: 'humandesign', label: 'Human Design' },
];

export function NatalConvergence({
  profile,
  onProceedToTarot,
  onEditBirth,
}: NatalConvergenceProps) {
  const [tab, setTab] = useState<SystemTab>('bazi');

  const { bazi, ziwei, astrology, humanDesign, birth } = profile;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between px-5 py-10"
    >
      <header className="flex items-center justify-between gap-2 rounded-full border border-[#9D6BFF]/25 bg-white/60 px-2 py-1.5 backdrop-blur-md shadow-[0_4px_20px_rgba(36,20,56,0.04)]">
        <button
          type="button"
          onClick={onEditBirth}
          className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 rounded-full px-3 text-xs font-semibold text-[#241438] transition-colors hover:bg-[#F1EAFA]/80 active:scale-[0.97]"
        >
          <ChevronLeft className="h-4 w-4 stroke-[2.25]" />
          <span>Adjust</span>
        </button>
        <span className="pr-3 text-xs font-medium text-[#64507D]">
          {birth.year}.{String(birth.month).padStart(2, '0')}.{String(birth.day).padStart(2, '0')} ·{' '}
          {String(birth.hour).padStart(2, '0')}:{String(birth.minute).padStart(2, '0')}
        </span>
      </header>

      <div className="my-6 flex flex-col gap-5">
        <div className="text-center">
          <h2 className="font-serif text-3xl text-[#241438]">Natal Convergence</h2>
        </div>

        {/* Horizontal Tabs */}
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-full border border-[#4C1D95]/12 bg-[#F1EAFA]/80 p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex-1 whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium transition-colors ${
                tab === t.id
                  ? 'bg-[#241438] text-[#F8F5FC]'
                  : 'text-[#64507D] hover:text-[#241438]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content Card */}
        <div className="rounded-3xl border border-[#4C1D95]/12 bg-[#F1EAFA]/85 p-5 paper-grain">
          {tab === 'bazi' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between border-b border-[#4C1D95]/10 pb-3">
                <div>
                  <div className="text-xs text-[#64507D]">Day Master</div>
                  <div className="font-serif text-2xl text-[#241438]">{bazi.dayMaster}</div>
                </div>
                <span className="rounded-full border border-[#4C1D95]/15 bg-[#F8F5FC] px-3 py-1 text-xs text-[#241438]">
                  {bazi.strength} {bazi.dayMasterElement}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {bazi.pillars.map((p) => (
                  <div
                    key={p.label}
                    className="rounded-2xl border border-[#4C1D95]/10 bg-[#F8F5FC]/80 py-2.5"
                  >
                    <div className="text-[10px] text-[#64507D]">{p.label}</div>
                    <div className="mt-1 font-serif text-xl text-[#241438]">
                      {p.stem}
                      {p.branch}
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#64507D]">{p.element}</div>
                  </div>
                ))}
              </div>

              <p className="text-xs leading-relaxed text-[#64507D]">
                <strong className="font-medium text-[#241438]">Ten Gods:</strong> {bazi.tenGodsSummary}
              </p>
            </div>
          )}

          {tab === 'ziwei' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between border-b border-[#4C1D95]/10 pb-3">
                <div>
                  <div className="text-xs text-[#64507D]">Ming Gong (Life Palace)</div>
                  <div className="font-serif text-xl text-[#241438]">
                    {ziwei.lifePalaceBranch} · {ziwei.fiveElementsBureau}
                  </div>
                </div>
                {ziwei.isEmptyLifePalace && (
                  <span className="rounded-full border border-[#7C3AED]/25 bg-[#F8F5FC] px-2.5 py-0.5 text-[10px] font-medium text-[#7C3AED]">
                    Empty Life Palace
                  </span>
                )}
              </div>

              <ZiWeiChart ziwei={ziwei} />

              <div className="space-y-2 text-xs leading-relaxed text-[#64507D]">
                <p>
                  <strong className="font-medium text-[#241438]">Core Theme:</strong> {ziwei.palaceTheme}
                </p>
                <p>
                  <strong className="font-medium text-[#241438]">Practice:</strong> {ziwei.lifeFocus}
                </p>
              </div>
            </div>
          )}

          {tab === 'astrology' && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-2">
                {[astrology.sun, astrology.moon, astrology.rising].map((p) => (
                  <div
                    key={p.body}
                    className="rounded-2xl border border-[#4C1D95]/10 bg-[#F8F5FC]/85 p-3 text-center"
                  >
                    <div className="text-[10px] text-[#64507D]">{p.body}</div>
                    <div className="mt-0.5 font-serif text-lg text-[#241438]">{p.sign}</div>
                    <div className="text-[10px] text-[#64507D]">{p.degree}°</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[astrology.mercury, astrology.venus, astrology.mars].map((p) => (
                  <div
                    key={p.body}
                    className="rounded-xl border border-[#4C1D95]/10 bg-[#F8F5FC]/60 px-2.5 py-2 text-center"
                  >
                    <div className="text-[10px] text-[#64507D]">{p.body}</div>
                    <div className="text-xs font-medium text-[#241438]">{p.sign}</div>
                  </div>
                ))}
              </div>

              <p className="text-xs text-[#64507D]">
                Dominant temperament:{' '}
                <span className="font-medium text-[#241438]">
                  {astrology.dominantElement} · {astrology.dominantModality}
                </span>
              </p>
            </div>
          )}

          {tab === 'humandesign' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between border-b border-[#4C1D95]/10 pb-3">
                <div>
                  <div className="text-xs text-[#64507D]">Energy Type</div>
                  <div className="font-serif text-2xl text-[#241438]">{humanDesign.type}</div>
                </div>
                <span className="rounded-full border border-[#4C1D95]/15 bg-[#F8F5FC] px-3 py-1 text-xs text-[#241438]">
                  Profile {humanDesign.profile}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-2xl border border-[#4C1D95]/10 bg-[#F8F5FC]/80 p-3">
                  <div className="text-[10px] text-[#64507D]">Strategy</div>
                  <div className="mt-0.5 font-medium text-[#241438]">{humanDesign.strategy}</div>
                </div>
                <div className="rounded-2xl border border-[#4C1D95]/10 bg-[#F8F5FC]/80 p-3">
                  <div className="text-[10px] text-[#64507D]">Inner Authority</div>
                  <div className="mt-0.5 font-medium text-[#241438]">{humanDesign.authority}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {humanDesign.definedCenters.map((center) => (
                  <span
                    key={center}
                    className="rounded-full border border-[#4C1D95]/12 bg-[#F8F5FC]/70 px-2.5 py-1 text-[11px] text-[#64507D]"
                  >
                    {center}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-center pb-2">
        <button
          type="button"
          onClick={onProceedToTarot}
          className="w-full rounded-full bg-[#241438] py-3.5 text-sm font-medium text-[#F8F5FC] transition-transform active:scale-[0.98]"
        >
          Enter the Tarot Chamber
        </button>
      </div>
    </motion.section>
  );
}
