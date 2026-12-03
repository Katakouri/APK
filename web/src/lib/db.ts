import Dexie, { type Table } from 'dexie';
import type { BaEntry } from '../modules/ba/board';

export interface Incident {
  id?: number;
  type: string;
  address: string;
  commander: string;
  startedAt: number;
  closedAt?: number;
}

export interface Report {
  id?: number;
  kind: 'incident' | 'shift' | 'readiness';
  title: string;
  createdAt: number;
  body: string;
}

export interface CrewMember {
  id?: number;
  name: string;
  platoon: 'A' | 'B' | 'C' | 'D';
  role: string;
  baQualified: boolean;
}

class FireRescueDB extends Dexie {
  incidents!: Table<Incident, number>;
  reports!: Table<Report, number>;
  crew!: Table<CrewMember, number>;
  baEntries!: Table<BaEntry & { id: string }, string>;

  constructor() {
    super('frmcc-v6');
    this.version(1).stores({
      incidents: '++id, type, startedAt, closedAt',
      reports: '++id, kind, createdAt',
      crew: '++id, platoon, name',
      baEntries: 'id, timeIn',
    });
  }
}

export const db = new FireRescueDB();
