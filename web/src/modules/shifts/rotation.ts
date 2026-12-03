/**
 * 4-platoon continental rotation (8-day cycle):
 *   2 day shifts → 2 night shifts → 4 days off
 * Day shift: 07:00–19:00, Night shift: 19:00–07:00 (next day).
 */

export type Platoon = 'A' | 'B' | 'C' | 'D';
export type ShiftKind = 'day' | 'night' | 'off';

export const PLATOONS: Platoon[] = ['A', 'B', 'C', 'D'];

/** Cycle pattern per platoon. Index = day within the 8-day cycle. */
const CYCLE: Record<Platoon, ShiftKind[]> = {
  A: ['day', 'day', 'night', 'night', 'off', 'off', 'off', 'off'],
  B: ['off', 'off', 'day', 'day', 'night', 'night', 'off', 'off'],
  C: ['off', 'off', 'off', 'off', 'day', 'day', 'night', 'night'],
  D: ['night', 'night', 'off', 'off', 'off', 'off', 'day', 'day'],
};

export const DAY_START_HOUR = 7;
export const NIGHT_START_HOUR = 19;
export const CYCLE_LENGTH = 8;

/**
 * Reference anchor: 2026-01-05 07:00 local = start of platoon A's day shift
 * (cycle day 0). All calculations derive from this anchor.
 */
export const CYCLE_ANCHOR = new Date(2026, 0, 5, DAY_START_HOUR, 0, 0, 0);

export interface ShiftWindow {
  platoon: Platoon;
  kind: Exclude<ShiftKind, 'off'>;
  start: Date;
  end: Date;
  /** 0-based day within the 8-day cycle */
  cycleDay: number;
}

const HOURS_12 = 12 * 60 * 60 * 1000;

function daysSinceAnchor(at: Date): number {
  return Math.floor((at.getTime() - CYCLE_ANCHOR.getTime()) / (24 * 60 * 60 * 1000));
}

/** Shift kind a platoon is rostered for on a given calendar date. */
export function rosterFor(platoon: Platoon, date: Date): ShiftKind {
  const day = ((daysSinceAnchor(date) % CYCLE_LENGTH) + CYCLE_LENGTH) % CYCLE_LENGTH;
  return CYCLE[platoon][day];
}

/** All platoons rostered for a given date, grouped by kind. */
export function rosterForDate(date: Date): Record<ShiftKind, Platoon[]> {
  const result: Record<ShiftKind, Platoon[]> = { day: [], night: [], off: [] };
  for (const p of PLATOONS) result[rosterFor(p, date)].push(p);
  return result;
}

/** The shift currently in progress at `at`, if any platoon is working. */
export function currentShift(at: Date = new Date()): ShiftWindow | null {
  const hour = at.getHours();
  const inDay = hour >= DAY_START_HOUR && hour < NIGHT_START_HOUR;

  if (inDay) {
    const start = new Date(at);
    start.setHours(DAY_START_HOUR, 0, 0, 0);
    const platoons = rosterForDate(start).day;
    if (!platoons.length) return null;
    return {
      platoon: platoons[0],
      kind: 'day',
      start,
      end: new Date(start.getTime() + HOURS_12),
      cycleDay: ((daysSinceAnchor(start) % CYCLE_LENGTH) + CYCLE_LENGTH) % CYCLE_LENGTH,
    };
  }

  // Night shift: after 19:00 belongs to today; before 07:00 belongs to yesterday.
  const start = new Date(at);
  start.setHours(NIGHT_START_HOUR, 0, 0, 0);
  if (hour < DAY_START_HOUR) start.setDate(start.getDate() - 1);
  const platoons = rosterForDate(start).night;
  if (!platoons.length) return null;
  return {
    platoon: platoons[0],
    kind: 'night',
    start,
    end: new Date(start.getTime() + HOURS_12),
    cycleDay: ((daysSinceAnchor(start) % CYCLE_LENGTH) + CYCLE_LENGTH) % CYCLE_LENGTH,
  };
}

/** The next shift that starts strictly after `at`. */
export function nextShift(at: Date = new Date()): ShiftWindow {
  // Probe forward in 12-hour steps; worst case the next start is < 24h away.
  for (let i = 0; i < 3; i++) {
    const probe = new Date(at.getTime() + i * HOURS_12);
    for (const kind of ['day', 'night'] as const) {
      const start = new Date(probe);
      start.setHours(kind === 'day' ? DAY_START_HOUR : NIGHT_START_HOUR, 0, 0, 0);
      if (start.getTime() <= at.getTime()) continue;
      const platoons = rosterForDate(start)[kind];
      if (!platoons.length) continue;
      return {
        platoon: platoons[0],
        kind,
        start,
        end: new Date(start.getTime() + HOURS_12),
        cycleDay: ((daysSinceAnchor(start) % CYCLE_LENGTH) + CYCLE_LENGTH) % CYCLE_LENGTH,
      };
    }
  }
  // Unreachable with a 4-platoon continental pattern, but keep TS happy.
  throw new Error('No upcoming shift found within 36 hours');
}

/** N-day roster starting at `from` (midnight), for the roster grid. */
export function rosterRange(from: Date, days: number): { date: Date; roster: Record<ShiftKind, Platoon[]> }[] {
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(from);
    date.setDate(date.getDate() + i);
    return { date, roster: rosterForDate(date) };
  });
}
