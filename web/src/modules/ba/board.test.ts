import { describe, expect, it } from 'vitest';
import { boardAlarm, dueOutAt, entryStatus, workingMinutes, type BaEntry } from './board';

const base: BaEntry = {
  id: '1',
  wearer: 'Khaled',
  team: 'Alpha',
  location: 'Sector 1',
  pressureIn: 300,
  timeIn: 1_000_000,
};

describe('BA entry control', () => {
  it('estimates working time with a one-third reserve', () => {
    // 300 bar → 200 usable → 20 min at 10 bar/min
    expect(workingMinutes(300)).toBe(20);
    expect(workingMinutes(0)).toBe(0);
  });

  it('computes due-out from entry pressure and time', () => {
    expect(dueOutAt(base)).toBe(base.timeIn + 20 * 60_000);
  });

  it('flags entries ok → warn → overdue across the window', () => {
    expect(entryStatus(base, base.timeIn + 60_000)).toBe('ok');
    expect(entryStatus(base, base.timeIn + 16 * 60_000)).toBe('warn');
    expect(entryStatus(base, base.timeIn + 21 * 60_000)).toBe('overdue');
  });

  it('escalates board alarm: mayday > overdue > none', () => {
    const now = base.timeIn + 60_000;
    expect(boardAlarm([base], now)).toBe('none');
    expect(boardAlarm([base], base.timeIn + 30 * 60_000)).toBe('overdue');
    expect(boardAlarm([{ ...base, mayday: true }], now)).toBe('mayday');
  });
});
