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

const CHANNELS: Array<[number, number, string, string]> = [
  // Head <-> Ajna
  [64, 47, 'Head', 'Ajna'],
  [61, 24, 'Head', 'Ajna'],
  [63, 4, 'Head', 'Ajna'],
  // Ajna <-> Throat
  [17, 62, 'Ajna', 'Throat'],
  [43, 23, 'Ajna', 'Throat'],
  [11, 56, 'Ajna', 'Throat'],
  // Throat <-> G Center
  [31, 7, 'Throat', 'G Center'],
  [8, 1, 'Throat', 'G Center'],
  [33, 13, 'Throat', 'G Center'],
  [20, 10, 'Throat', 'G Center'],
  // Throat <-> Ego/Heart
  [45, 21, 'Throat', 'Ego/Heart'],
  // Throat <-> Solar Plexus
  [12, 22, 'Throat', 'Solar Plexus'],
  [35, 36, 'Throat', 'Solar Plexus'],
  // Throat <-> Spleen
  [16, 48, 'Throat', 'Spleen'],
  [20, 57, 'Throat', 'Spleen'],
  // Throat <-> Sacral
  [20, 34, 'Throat', 'Sacral'],
  // G Center <-> Ego/Heart
  [25, 51, 'G Center', 'Ego/Heart'],
  // G Center <-> Spleen
  [10, 57, 'G Center', 'Spleen'],
  // G Center <-> Sacral
  [15, 5, 'G Center', 'Sacral'],
  [2, 14, 'G Center', 'Sacral'],
  [46, 29, 'G Center', 'Sacral'],
  [10, 34, 'G Center', 'Sacral'],
  // Ego/Heart <-> Spleen
  [26, 44, 'Ego/Heart', 'Spleen'],
  // Ego/Heart <-> Solar Plexus
  [40, 37, 'Ego/Heart', 'Solar Plexus'],
  // Sacral <-> Spleen
  [27, 50, 'Sacral', 'Spleen'],
  [34, 57, 'Sacral', 'Spleen'],
  // Sacral <-> Solar Plexus
  [59, 6, 'Sacral', 'Solar Plexus'],
  // Sacral <-> Root
  [3, 60, 'Sacral', 'Root'],
  [42, 53, 'Sacral', 'Root'],
  [9, 52, 'Sacral', 'Root'],
  // Spleen <-> Root
  [18, 58, 'Spleen', 'Root'],
  [28, 38, 'Spleen', 'Root'],
  [32, 54, 'Spleen', 'Root'],
  // Solar Plexus <-> Root
  [49, 19, 'Solar Plexus', 'Root'],
  [55, 39, 'Solar Plexus', 'Root'],
  [30, 41, 'Solar Plexus', 'Root'],
];

const MOTOR_CENTERS = new Set(['Sacral', 'Solar Plexus', 'Ego/Heart', 'Root']);

function meanNorthNodeLon(date: Date): number {
  // Julian centuries from J2000.0
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525.0;
  return normalizeDeg(125.04452 - 1934.136261 * T + 0.0020708 * T * T);
}

function getBodyLongitudes(date: Date): number[] {
  const sunLon = Astronomy.SunPosition(date).elon;
  const earthLon = normalizeDeg(sunLon + 180);
  const northNodeLon = meanNorthNodeLon(date);
  const southNodeLon = normalizeDeg(northNodeLon + 180);
  const moonLon = Astronomy.EclipticGeoMoon(date).lon;

  const bodies: Astronomy.Body[] = [
    Astronomy.Body.Mercury,
    Astronomy.Body.Venus,
    Astronomy.Body.Mars,
    Astronomy.Body.Jupiter,
    Astronomy.Body.Saturn,
    Astronomy.Body.Uranus,
    Astronomy.Body.Neptune,
    Astronomy.Body.Pluto,
  ];

  const planetLons = bodies.map(
    (body) => Astronomy.Ecliptic(Astronomy.GeoVector(body, date, true)).elon
  );

  return [sunLon, earthLon, northNodeLon, southNodeLon, moonLon, ...planetLons];
}

function isMotorConnectedToThroat(adjacency: Map<string, Set<string>>): boolean {
  if (!adjacency.has('Throat')) return false;
  const visited = new Set<string>(['Throat']);
  const queue: string[] = ['Throat'];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (MOTOR_CENTERS.has(current)) return true;
    const neighbors = adjacency.get(current);
    if (!neighbors) continue;
    for (const next of neighbors) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return false;
}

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

  const pSun = lonToGateAndLine(pSunLon);
  const dSun = lonToGateAndLine(dSunLon);

  const activeGates = new Set<number>();
  for (const lon of [...getBodyLongitudes(pDate), ...getBodyLongitudes(dDate)]) {
    activeGates.add(lonToGateAndLine(lon).gate);
  }

  // A Center is defined ONLY if at least one full channel connects to it
  const definedCentersSet = new Set<string>();
  const adjacency = new Map<string, Set<string>>();

  for (const [gateA, gateB, centerA, centerB] of CHANNELS) {
    if (activeGates.has(gateA) && activeGates.has(gateB)) {
      definedCentersSet.add(centerA);
      definedCentersSet.add(centerB);
      if (!adjacency.has(centerA)) adjacency.set(centerA, new Set());
      if (!adjacency.has(centerB)) adjacency.set(centerB, new Set());
      adjacency.get(centerA)!.add(centerB);
      adjacency.get(centerB)!.add(centerA);
    }
  }

  const definedCenters = Array.from(definedCentersSet);
  const hasSacral = definedCentersSet.has('Sacral');
  const motorToThroat = isMotorConnectedToThroat(adjacency);

  let type: HDType = 'Projector';
  let strategy = 'Wait for the invitation';

  if (definedCenters.length === 0) {
    type = 'Reflector';
    strategy = 'Wait a lunar cycle (28 days)';
  } else if (hasSacral && motorToThroat) {
    type = 'Manifesting Generator';
    strategy = 'Respond, then inform';
  } else if (hasSacral) {
    type = 'Generator';
    strategy = 'Wait to respond';
  } else if (motorToThroat) {
    type = 'Manifestor';
    strategy = 'Inform before acting';
  }

  let authority = 'Mental / Environmental';
  if (type === 'Reflector') {
    authority = 'Lunar';
  } else if (definedCentersSet.has('Solar Plexus')) {
    authority = 'Emotional (Solar Plexus)';
  } else if (hasSacral) {
    authority = 'Sacral';
  } else if (definedCentersSet.has('Spleen')) {
    authority = 'Splenic';
  } else if (definedCentersSet.has('Ego/Heart')) {
    authority = 'Ego';
  } else if (definedCentersSet.has('G Center')) {
    authority = 'Self-Projected';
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
