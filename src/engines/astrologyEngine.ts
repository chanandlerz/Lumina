import * as Astronomy from 'astronomy-engine';
import { AstrologyProfile, BirthData, PlanetPlacement } from './types';

const SIGNS = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
] as const;

const SIGN_ELEMENT: Record<string, 'Fire' | 'Earth' | 'Air' | 'Water'> = {
  Aries: 'Fire',
  Leo: 'Fire',
  Sagittarius: 'Fire',
  Taurus: 'Earth',
  Virgo: 'Earth',
  Capricorn: 'Earth',
  Gemini: 'Air',
  Libra: 'Air',
  Aquarius: 'Air',
  Cancer: 'Water',
  Scorpio: 'Water',
  Pisces: 'Water',
};

const SIGN_MODALITY: Record<string, 'Cardinal' | 'Fixed' | 'Mutable'> = {
  Aries: 'Cardinal',
  Cancer: 'Cardinal',
  Libra: 'Cardinal',
  Capricorn: 'Cardinal',
  Taurus: 'Fixed',
  Leo: 'Fixed',
  Scorpio: 'Fixed',
  Aquarius: 'Fixed',
  Gemini: 'Mutable',
  Virgo: 'Mutable',
  Sagittarius: 'Mutable',
  Pisces: 'Mutable',
};

export function toUtcDate(birth: BirthData): Date {
  const utcMs =
    Date.UTC(birth.year, birth.month - 1, birth.day, birth.hour, birth.minute, 0) -
    birth.location.tzOffset * 3600 * 1000;
  return new Date(utcMs);
}

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function toPlacement(body: string, lon: number): PlanetPlacement {
  const norm = normalizeDeg(lon);
  const signIdx = Math.floor(norm / 30);
  const sign = SIGNS[signIdx];
  const degree = Math.floor(norm % 30);
  return {
    body,
    sign,
    degree,
    element: SIGN_ELEMENT[sign],
  };
}

function calculateAscendantLon(date: Date, latDeg: number, lonDeg: number): number {
  const gmstHours = Astronomy.SiderealTime(date);
  const lstHours = gmstHours + lonDeg / 15;
  const lstRad = normalizeDeg(lstHours * 15) * (Math.PI / 180);
  const epsDeg = Astronomy.e_tilt(Astronomy.MakeTime(date)).tobl;
  const epsRad = epsDeg * (Math.PI / 180);
  const latRad = latDeg * (Math.PI / 180);

  const y = Math.cos(lstRad);
  const x = -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  const ascRad = Math.atan2(y, x);
  return normalizeDeg((ascRad * 180) / Math.PI);
}

export function calculateAstrology(birth: BirthData): AstrologyProfile {
  const date = toUtcDate(birth);

  const sunLon = Astronomy.SunPosition(date).elon;
  const moonLon = Astronomy.EclipticGeoMoon(date).lon;
  const mercuryLon = Astronomy.Ecliptic(
    Astronomy.GeoVector(Astronomy.Body.Mercury, date, true)
  ).elon;
  const venusLon = Astronomy.Ecliptic(
    Astronomy.GeoVector(Astronomy.Body.Venus, date, true)
  ).elon;
  const marsLon = Astronomy.Ecliptic(
    Astronomy.GeoVector(Astronomy.Body.Mars, date, true)
  ).elon;
  const ascLon = calculateAscendantLon(date, birth.location.lat, birth.location.lon);

  const sun = toPlacement('Sun', sunLon);
  const moon = toPlacement('Moon', moonLon);
  const rising = toPlacement('Rising', ascLon);
  const mercury = toPlacement('Mercury', mercuryLon);
  const venus = toPlacement('Venus', venusLon);
  const mars = toPlacement('Mars', marsLon);

  const placements = [sun, moon, rising, mercury, venus, mars];

  const elementCounts: Record<'Fire' | 'Earth' | 'Air' | 'Water', number> = {
    Fire: 0,
    Earth: 0,
    Air: 0,
    Water: 0,
  };
  const modalityCounts: Record<'Cardinal' | 'Fixed' | 'Mutable', number> = {
    Cardinal: 0,
    Fixed: 0,
    Mutable: 0,
  };

  placements.forEach((p) => {
    elementCounts[p.element] += 1;
    modalityCounts[SIGN_MODALITY[p.sign]] += 1;
  });

  const dominantElement = (Object.entries(elementCounts).sort((a, b) => b[1] - a[1])[0][0] ||
    'Air') as 'Fire' | 'Earth' | 'Air' | 'Water';
  const dominantModality = (Object.entries(modalityCounts).sort((a, b) => b[1] - a[1])[0][0] ||
    'Cardinal') as 'Cardinal' | 'Fixed' | 'Mutable';

  return {
    sun,
    moon,
    rising,
    mercury,
    venus,
    mars,
    dominantElement,
    dominantModality,
  };
}
