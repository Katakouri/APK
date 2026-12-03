/**
 * BA (breathing apparatus) entry-control logic.
 * Pure functions so the board UI stays thin and the rules are testable.
 */

export interface BaEntry {
  id: string;
  wearer: string;
  team: string;
  location: string;
  /** Barcode of the SCBA set (ISO Code-128B) */
  setBarcode?: string;
  /** Cylinder pressure at entry, bar */
  pressureIn: number;
  /** Entry timestamp, ms epoch */
  timeIn: number;
  mayday?: boolean;
}

export const WORKING_PRESSURE_BAR = 300;
/** Fraction of cylinder pressure reserved for exit & safety margin. */
export const SAFETY_RESERVE_RATIO = 1 / 3;
/** Nominal consumption used for due-out estimates, bar/min. */
export const CONSUMPTION_BAR_PER_MIN = 10;

/** Whistle (low-pressure alarm) threshold, bar. */
export const WHISTLE_THRESHOLD_BAR = 55;

/** Estimated working time in minutes from entry pressure. */
export function workingMinutes(pressureIn: number): number {
  const usable = pressureIn * (1 - SAFETY_RESERVE_RATIO);
  return Math.max(0, Math.floor(usable / CONSUMPTION_BAR_PER_MIN));
}

/** Timestamp (ms) by which the wearer must be out. */
export function dueOutAt(entry: Pick<BaEntry, 'pressureIn' | 'timeIn'>): number {
  return entry.timeIn + workingMinutes(entry.pressureIn) * 60_000;
}

export type BaStatus = 'ok' | 'warn' | 'overdue';

/** Board status of an entry at a moment in time. */
export function entryStatus(entry: BaEntry, now: number): BaStatus {
  const due = dueOutAt(entry);
  if (now >= due) return 'overdue';
  // Warn during the final 25% of working time.
  const total = due - entry.timeIn;
  if (now >= entry.timeIn + total * 0.75) return 'warn';
  return 'ok';
}

/** Whole-board alarm state: any MAYDAY or overdue entry escalates the board. */
export function boardAlarm(entries: BaEntry[], now: number): 'mayday' | 'overdue' | 'none' {
  if (entries.some((e) => e.mayday)) return 'mayday';
  if (entries.some((e) => entryStatus(e, now) === 'overdue')) return 'overdue';
  return 'none';
}
