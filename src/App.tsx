import { AnimatePresence, MotionConfig } from 'motion/react';
import { useMemo, useState } from 'react';
import { CoordinateCompass } from './components/rituals/CoordinateCompass';
import { NatalConvergence } from './components/rituals/NatalConvergence';
import { SolarLunarArc } from './components/rituals/SolarLunarArc';
import { TarotChamber } from './components/rituals/TarotChamber';
import { TemporalAstrolabe } from './components/rituals/TemporalAstrolabe';
import { ThresholdArrival } from './components/rituals/ThresholdArrival';
import { MAJOR_CITIES } from './data/cities';
import { calculateUnifiedNatalProfile } from './engines/natalEngine';
import { BirthData, Polarity } from './engines/types';
import { SandCanvas, SandMode } from './scene/SandCanvas';

type AppStep = 'threshold' | 'date' | 'time' | 'location' | 'convergence' | 'tarot';

export function App() {
  const [step, setStep] = useState<AppStep>('threshold');
  const [sandMode, setSandMode] = useState<SandMode>('drift');

  const [birth, setBirth] = useState<BirthData>({
    year: 1996,
    month: 6,
    day: 15,
    hour: 9,
    minute: 30,
    polarity: 'yin',
    location: MAJOR_CITIES[0],
  });

  const natalProfile = useMemo(() => {
    if (step !== 'convergence' && step !== 'tarot') return null;
    return calculateUnifiedNatalProfile(birth);
  }, [birth, step]);

  // Subtle warmth shift during Solar-Lunar arc (noon = 1, midnight = 0)
  const warmth =
    step === 'time'
      ? Math.sin(((birth.hour * 60 + birth.minute) / 1440) * Math.PI)
      : 0;

  const activeSandMode: SandMode =
    step === 'date' || step === 'time' || step === 'location'
      ? 'concentric'
      : step === 'tarot'
      ? sandMode
      : 'drift';

  return (
    <MotionConfig reducedMotion="user">
      <main className="fluid-lilac-bg relative flex min-h-dvh w-full flex-col overflow-x-hidden text-[#241438]">
        <SandCanvas mode={activeSandMode} warmth={warmth} />

        <div className="relative z-10 flex flex-1 flex-col px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <AnimatePresence mode="wait">
            {step === 'threshold' && (
              <ThresholdArrival key="threshold" onEnter={() => setStep('date')} />
            )}

            {step === 'date' && (
              <TemporalAstrolabe
                key="date"
                year={birth.year}
                month={birth.month}
                day={birth.day}
                onChange={(year, month, day) =>
                  setBirth((prev) => ({ ...prev, year, month, day }))
                }
                onNext={() => setStep('time')}
                onBack={() => setStep('threshold')}
              />
            )}

            {step === 'time' && (
              <SolarLunarArc
                key="time"
                hour={birth.hour}
                minute={birth.minute}
                polarity={birth.polarity}
                onTimeChange={(hour, minute) =>
                  setBirth((prev) => ({ ...prev, hour, minute }))
                }
                onPolarityChange={(polarity: Polarity) =>
                  setBirth((prev) => ({ ...prev, polarity }))
                }
                onNext={() => setStep('location')}
                onBack={() => setStep('date')}
              />
            )}

            {step === 'location' && (
              <CoordinateCompass
                key="location"
                location={birth.location}
                onSelect={(location) => setBirth((prev) => ({ ...prev, location }))}
                onConfirm={() => setStep('convergence')}
                onBack={() => setStep('time')}
              />
            )}

            {step === 'convergence' && natalProfile && (
              <NatalConvergence
                key="convergence"
                profile={natalProfile}
                onProceedToTarot={() => setStep('tarot')}
                onEditBirth={() => setStep('date')}
              />
            )}

            {step === 'tarot' && natalProfile && (
              <TarotChamber
                key="tarot"
                natal={natalProfile}
                onSandModeChange={setSandMode}
                onBackToChart={() => setStep('convergence')}
              />
            )}
          </AnimatePresence>
        </div>
      </main>
    </MotionConfig>
  );
}

export default App;
