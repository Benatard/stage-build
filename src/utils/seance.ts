import type { Seance, SeanceStatus } from '@/types/domain';

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function normalizeDate(value?: string | null): string | null {
  if (!value) return null;
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : null;
}

function toMinutes(value?: string | null): number | null {
  if (!value) return null;
  const match = value.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
  return hours * 60 + minutes;
}

export type SeanceSchedule = Pick<Seance, 'date' | 'start_time' | 'end_time' | 'status'>;

export function resolveSeanceStatus(seance: SeanceSchedule, now: Date = new Date()): SeanceStatus {
  if (seance.status === 'annulee') return 'annulee';

  const date = normalizeDate(seance.date);
  if (!date) return 'planifiee';

  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  if (today < date) return 'planifiee';
  if (today > date) return 'terminee';

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const start = toMinutes(seance.start_time);
  const end = toMinutes(seance.end_time);

  if (start === null && end === null) return 'planifiee';
  if (start !== null && nowMinutes < start) return 'planifiee';
  if (end !== null && nowMinutes >= end) return 'terminee';

  return 'en_cours';
}
