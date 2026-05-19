import { randomUUID } from 'crypto';
import { Transformation } from './types';

export const uuidGenerate: Transformation = {
  id: 'uuid.generate',
  label: 'UUID → generate new v4',
  detail: 'replaces selection with a fresh UUID',
  group: 'Other',
  match: (_, kinds) => kinds.has('string') || kinds.has('uuid'),
  run: () => randomUUID(),
};

export const uuidInfo: Transformation = {
  id: 'uuid.info',
  label: 'UUID → show version + variant',
  group: 'Other',
  match: (_, kinds) => kinds.has('uuid'),
  run: (input) => {
    const cleaned = input.trim().replace(/^\{|\}$/g, '');
    const versionChar = cleaned.charAt(14);
    const variantChar = cleaned.charAt(19).toLowerCase();
    const variant =
      variantChar === '8' || variantChar === '9' || variantChar === 'a' || variantChar === 'b'
        ? 'RFC 4122'
        : 'non-standard';
    return `UUID v${versionChar} (${variant})`;
  },
};
