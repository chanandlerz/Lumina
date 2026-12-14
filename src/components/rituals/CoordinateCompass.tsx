import { motion } from 'motion/react';
import { ChevronLeft, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MAJOR_CITIES } from '../../data/cities';
import { BirthLocation } from '../../engines/types';

interface CoordinateCompassProps {
  location: BirthLocation;
  onSelect: (loc: BirthLocation) => void;
  onConfirm: () => void;
  onBack: () => void;
}

export function CoordinateCompass({
  location,
  onSelect,
  onConfirm,
  onBack,
}: CoordinateCompassProps) {
  const [query, setQuery] = useState('');
  const [manualMode, setManualMode] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MAJOR_CITIES;
    return MAJOR_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }, [query]);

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
          3 of 3 · Birth Place
        </span>
      </header>

      <div className="mx-auto my-4 flex w-full max-w-sm flex-col gap-4">
        <div className="text-center">
          <h2 className="font-serif text-3xl text-[#241438]">The Coordinate Compass</h2>
          <p className="mt-1.5 text-xs text-[#64507D]">
            Lock in your birth coordinates for true solar time and rising sign.
          </p>
        </div>

        {/* Active Coordinate Pill */}
        <div className="flex items-center justify-between rounded-2xl border border-[#4C1D95]/12 bg-[#F1EAFA]/90 px-4 py-3 paper-grain">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 text-[#9D6BFF]" />
            <div>
              <div className="text-sm font-medium text-[#241438]">
                {location.name}, {location.country}
              </div>
              <div className="text-[11px] text-[#64507D]">
                {location.lat.toFixed(2)}°, {location.lon.toFixed(2)}° · UTC
                {location.tzOffset >= 0 ? `+${location.tzOffset}` : location.tzOffset}
              </div>
            </div>
          </div>
        </div>

        {/* Filter */}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter city or country…"
          className="w-full rounded-full border border-[#4C1D95]/15 bg-[#F8F5FC]/90 px-4 py-2.5 text-sm text-[#241438] placeholder:text-[#64507D]/60 focus:border-[#9D6BFF] focus:outline-none"
        />

        {/* City List or Manual Coordinates */}
        {!manualMode ? (
          <div className="no-scrollbar grid max-h-52 grid-cols-2 gap-2 overflow-y-auto pr-0.5">
            {filtered.map((city) => {
              const active = city.name === location.name;
              return (
                <button
                  key={`${city.name}-${city.country}`}
                  type="button"
                  onClick={() => onSelect(city)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition-colors active:scale-[0.98] ${
                    active
                      ? 'border-[#9D6BFF] bg-[#F1EAFA] text-[#241438]'
                      : 'border-[#4C1D95]/10 bg-[#F8F5FC]/70 text-[#64507D] hover:border-[#4C1D95]/25'
                  }`}
                >
                  <div className="text-xs font-medium text-[#241438]">{city.name}</div>
                  <div className="text-[10px] text-[#64507D]">{city.country}</div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#4C1D95]/12 bg-[#F1EAFA]/60 p-3">
            <label className="flex flex-col gap-1 text-[10px] text-[#64507D]">
              Latitude
              <input
                type="number"
                step="0.01"
                value={location.lat}
                onChange={(e) =>
                  onSelect({
                    ...location,
                    name: 'Custom',
                    country: 'Coordinates',
                    lat: Number(e.target.value) || 0,
                  })
                }
                className="rounded-lg border border-[#4C1D95]/15 bg-[#F8F5FC] px-2 py-1.5 text-xs text-[#241438]"
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-[#64507D]">
              Longitude
              <input
                type="number"
                step="0.01"
                value={location.lon}
                onChange={(e) =>
                  onSelect({
                    ...location,
                    name: 'Custom',
                    country: 'Coordinates',
                    lon: Number(e.target.value) || 0,
                  })
                }
                className="rounded-lg border border-[#4C1D95]/15 bg-[#F8F5FC] px-2 py-1.5 text-xs text-[#241438]"
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-[#64507D]">
              UTC Offset
              <input
                type="number"
                step="0.5"
                value={location.tzOffset}
                onChange={(e) =>
                  onSelect({
                    ...location,
                    name: 'Custom',
                    country: 'Coordinates',
                    tzOffset: Number(e.target.value) || 0,
                  })
                }
                className="rounded-lg border border-[#4C1D95]/15 bg-[#F8F5FC] px-2 py-1.5 text-xs text-[#241438]"
              />
            </label>
          </div>
        )}

        <button
          type="button"
          onClick={() => setManualMode((m) => !m)}
          className="self-center text-[11px] text-[#64507D] underline decoration-[#4C1D95]/25 underline-offset-4 hover:text-[#241438]"
        >
          {manualMode ? 'Search city list instead' : 'Enter coordinates manually'}
        </button>
      </div>

      <div className="flex justify-center pb-2">
        <button
          type="button"
          onClick={onConfirm}
          className="w-full max-w-xs rounded-full bg-[#241438] py-3.5 text-sm font-medium text-[#F8F5FC] transition-transform active:scale-[0.98]"
        >
          Reveal Natal Convergence
        </button>
      </div>
    </motion.section>
  );
}
