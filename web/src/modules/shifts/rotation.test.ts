import { describe, expect, it } from 'vitest';
import {
  CYCLE_ANCHOR,
  PLATOONS,
  currentShift,
  nextShift,
  rosterFor,
  rosterForDate,
} from './rotation';

describe('4-platoon continental rotation', () => {
  it('gives platoon A a day shift on the anchor date', () => {
    expect(rosterFor('A', CYCLE_ANCHOR)).toBe('day');
  });

  it('covers each kind with exactly one platoon per date', () => {
    const roster = rosterForDate(new Date(2026, 0, 7));
    expect(roster.day).toHaveLength(1);
    expect(roster.night).toHaveLength(1);
    expect(roster.off).toHaveLength(2);
  });

  it('cycles each platoon through 2 days, 2 nights, 4 off', () => {
    const kinds = Array.from({ length: 8 }, (_, i) => {
      const d = new Date(CYCLE_ANCHOR);
      d.setDate(d.getDate() + i);
      return rosterFor('C', d);
    });
    expect(kinds.filter((k) => k === 'day')).toHaveLength(2);
    expect(kinds.filter((k) => k === 'night')).toHaveLength(2);
    expect(kinds.filter((k) => k === 'off')).toHaveLength(4);
  });

  it('repeats identically every 8 days for all platoons', () => {
    for (const p of PLATOONS) {
      for (let i = 0; i < 8; i++) {
        const a = new Date(CYCLE_ANCHOR);
        a.setDate(a.getDate() + i);
        const b = new Date(CYCLE_ANCHOR);
        b.setDate(b.getDate() + i + 8);
        expect(rosterFor(p, a)).toBe(rosterFor(p, b));
      }
    }
  });

  it('detects the day shift in progress at midday', () => {
    const s = currentShift(new Date(2026, 0, 5, 12, 0));
    expect(s).not.toBeNull();
    expect(s!.platoon).toBe('A');
    expect(s!.kind).toBe('day');
    expect(s!.start.getHours()).toBe(7);
    expect(s!.end.getHours()).toBe(19);
  });

  it('attributes post-midnight hours to the night shift that started yesterday', () => {
    // Anchor night (Jan 5 19:00) is platoon D per the cycle table.
    const s = currentShift(new Date(2026, 0, 6, 2, 30));
    expect(s).not.toBeNull();
    expect(s!.kind).toBe('night');
    expect(s!.platoon).toBe('D');
    expect(s!.start.getDate()).toBe(5);
  });

  it('nextShift returns a future start with a valid platoon', () => {
    const at = new Date(2026, 0, 5, 12, 0);
    const n = nextShift(at);
    expect(n.start.getTime()).toBeGreaterThan(at.getTime());
    expect(PLATOONS).toContain(n.platoon);
    expect(n.end.getTime() - n.start.getTime()).toBe(12 * 60 * 60 * 1000);
  });
});
