import * as Astronomy from 'astronomy-engine';
import { toUtcDate } from './astrologyEngine';
import { BirthData, HDType, HumanDesignProfile } from './types';

// 64-Gate Mandala starting at Gate 41 (Aquarius ~2° = 302° ecliptic)
const MANDALA_GATES = [
  41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3,
  27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56,
  31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50,
  28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60,
];

function lonToGateAndLine(lon: number): { gate: number; line: number } {
  const offset = (((lon - 302) % 360) + 360) % 360;
  const gateWidth = 360 / 64; // 5.625 deg
  const gateIdx = Math.floor(offset / gateWidth);
  const withinGate = offset - gateIdx * gateWidth;
  const line = Math.floor((withinGate / gateWidth) * 6) + 1;
  return {
    gate: MANDALA_GATES[gateIdx % 64],
    line: Math.min(6, Math.max(1, line)),
  };
}

const SACRAL_GATES = new Set([5, 14, 29, 59, 9, 3, 42, 27, 34]);
const EMOTIONAL_GATES = new Set([6, 37, 22, 36, 30, 55, 49]);
const SPLENIC_GATES = new Set([48, 57, 44, 50, 32, 28, 18]);
const THROAT_GATES = new Set([62, 23, 56, 35, 12, 45, 33, 8, 31, 20, 16]);
const G_GATES = new Set([1, 13, 25, 46, 2, 15, 10, 7]);
const AJNA_GATES = new Set([47, 24, 4, 17, 43, 11]);
const ROOT_GATES = new Set([53, 60, 52, 19, 39, 41, 58, 38, 54]);

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function signedAngleDiff(a: number, b: number): number {
  let d = normalizeDeg(a) - normalizeDeg(b);
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

/**
 * Numerically solve for the exact Design timestamp when the Sun was
 * 88.000 degrees earlier in ecliptic longitude than at birth.
 */
function solveDesignDate(pDate: Date, pSunLon: number): Date {
  const targetLon = normalizeDeg(pSunLon - 88.0);
  // Initial guess: ~88.5 days prior
  let tMs = pDate.getTime() - 88.5 * 24 * 3600 * 1000;
  const meanMotionDegPerMs = 360 / (365.2422 * 24 * 3600 * 1000);

  for (let i = 0; i < 8; i++) {
    const lon = Astronomy.SunPosition(new Date(tMs)).elon;
    const err = signedAngleDiff(targetLon, lon);
    if (Math.abs(err) < 1e-6) break;
    tMs += err / meanMotionDegPerMs;
  }

  return new Date(tMs);
}

export function calculateHumanDesign(birth: BirthData): HumanDesignProfile {
  const pDate = toUtcDate(birth);
  const pSunLon = Astronomy.SunPosition(pDate).elon;
  const dDate = solveDesignDate(pDate, pSunLon);
  const dSunLon = Astronomy.SunPosition(dDate).elon;
  const pMoonLon = Astronomy.EclipticGeoMoon(pDate).lon;
  const dMoonLon = Astronomy.EclipticGeoMoon(dDate).lon;
  const pMercLon = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Mercury, pDate, true)).elon;
  const pVenusLon = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Venus, pDate, true)).elon;
  const pMarsLon = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Mars, pDate, true)).elon;
  const dMarsLon = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Mars, dDate, true)).elon;

  const pSun = lonToGateAndLine(pSunLon);
  const dSun = lonToGateAndLine(dSunLon);

  const activeGates = new Set<number>([
    pSun.gate,
    dSun.gate,
    lonToGateAndLine(pMoonLon).gate,
    lonToGateAndLine(dMoonLon).gate,
    lonToGateAndLine(pMercLon).gate,
    lonToGateAndLine(pVenusLon).gate,
    lonToGateAndLine(pMarsLon).gate,
    lonToGateAndLine(dMarsLon).gate,
  ]);

  const definedCenters: string[] = [];
  if ([...activeGates].some((g) => SACRAL_GATES.has(g))) definedCenters.push('Sacral');
  if ([...activeGates].some((g) => EMOTIONAL_GATES.has(g))) definedCenters.push('Solar Plexus');
  if ([...activeGates].some((g) => SPLENIC_GATES.has(g))) definedCenters.push('Spleen');
  if ([...activeGates].some((g) => THROAT_GATES.has(g))) definedCenters.push('Throat');
  if ([...activeGates].some((g) => G_GATES.has(g))) definedCenters.push('G Center');
  if ([...activeGates].some((g) => AJNA_GATES.has(g))) definedCenters.push('Ajna');
  if ([...activeGates].some((g) => ROOT_GATES.has(g))) definedCenters.push('Root');

  const hasSacral = definedCenters.includes('Sacral');
  const hasThroat = definedCenters.includes('Throat');
  const hasMotor =
    hasSacral || definedCenters.includes('Solar Plexus') || definedCenters.includes('Root');

  let type: HDType = 'Projector';
  let strategy = 'Wait for the invitation';

  if (definedCenters.length <= 1) {
    type = 'Reflector';
    strategy = 'Wait a lunar cycle (28 days)';
  } else if (hasSacral && hasThroat) {
    type = 'Manifesting Generator';
    strategy = 'Respond, then inform';
  } else if (hasSacral) {
    type = 'Generator';
    strategy = 'Wait to respond';
  } else if (hasThroat && hasMotor) {
    type = 'Manifestor';
    strategy = 'Inform before acting';
  }

  let authority = 'Self-Projected / Mental';
  if (definedCenters.includes('Solar Plexus')) {
    authority = 'Emotional (Solar Plexus)';
  } else if (hasSacral) {
    authority = 'Sacral';
  } else if (definedCenters.includes('Spleen')) {
    authority = 'Splenic';
  } else if (type === 'Reflector') {
    authority = 'Lunar';
  }

  const profile = `${pSun.line}/${dSun.line}`;
  const incarnationCross = `Gates ${pSun.gate}/${dSun.gate}`;

  return {
    type,
    strategy,
    authority,
    profile,
    definedCenters: definedCenters.length > 0 ? definedCenters : ['Open / Reflective'],
    incarnationCross,
  };
}
