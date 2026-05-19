import { Transformation } from './types';

function parseTimestamp(input: string): Date {
  const trimmed = input.trim();
  const n = Number(trimmed);
  if (!Number.isFinite(n)) {
    throw new Error('Selection is not a numeric timestamp.');
  }
  // 13 digits → milliseconds; 10 digits → seconds.
  const ms = trimmed.replace('-', '').length >= 13 ? n : n * 1000;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) {
    throw new Error('Timestamp is out of range.');
  }
  return d;
}

export const timestampToIso: Transformation = {
  id: 'time.toIso',
  label: 'Timestamp → ISO 8601',
  detail: 'Unix epoch → 2026-05-18T...',
  group: 'Time',
  match: (_, kinds) => kinds.has('timestamp'),
  run: (input) => parseTimestamp(input).toISOString(),
};

export const timestampToLocal: Transformation = {
  id: 'time.toLocal',
  label: 'Timestamp → local string',
  detail: 'Unix epoch → human local time',
  group: 'Time',
  match: (_, kinds) => kinds.has('timestamp'),
  run: (input) => parseTimestamp(input).toString(),
};

export const timestampToRelative: Transformation = {
  id: 'time.toRelative',
  label: 'Timestamp → relative',
  detail: '"3 hours ago" / "in 2 days"',
  group: 'Time',
  match: (_, kinds) => kinds.has('timestamp'),
  run: (input) => {
    const d = parseTimestamp(input);
    const diffMs = d.getTime() - Date.now();
    return relative(diffMs);
  },
};

export const isoToTimestamp: Transformation = {
  id: 'time.fromIso',
  label: 'ISO date → Unix timestamp (s)',
  detail: '2026-05-18 → 1779235200',
  group: 'Time',
  match: (input) =>
    /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/.test(
      input.trim(),
    ),
  run: (input) => {
    const d = new Date(input.trim());
    if (Number.isNaN(d.getTime())) {
      throw new Error('Could not parse as a date.');
    }
    return String(Math.floor(d.getTime() / 1000));
  },
};

function relative(diffMs: number): string {
  const future = diffMs >= 0;
  const abs = Math.abs(diffMs);
  const s = Math.floor(abs / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);

  let amount: string;
  if (s < 60) {
    amount = `${s} second${s === 1 ? '' : 's'}`;
  } else if (m < 60) {
    amount = `${m} minute${m === 1 ? '' : 's'}`;
  } else if (h < 48) {
    amount = `${h} hour${h === 1 ? '' : 's'}`;
  } else if (d < 60) {
    amount = `${d} day${d === 1 ? '' : 's'}`;
  } else {
    const months = Math.floor(d / 30);
    amount = `${months} month${months === 1 ? '' : 's'}`;
  }
  return future ? `in ${amount}` : `${amount} ago`;
}
