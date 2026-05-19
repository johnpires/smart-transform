import { Transformation } from './types';

export const base64Encode: Transformation = {
  id: 'base64.encode',
  label: 'Base64 — encode',
  detail: 'text → base64',
  group: 'Encode/Decode',
  match: (_input, kinds) => kinds.has('string') && !kinds.has('base64'),
  run: (input) => Buffer.from(input, 'utf8').toString('base64'),
};

export const base64Decode: Transformation = {
  id: 'base64.decode',
  label: 'Base64 — decode',
  detail: 'base64 → text',
  group: 'Encode/Decode',
  match: (_input, kinds) => kinds.has('base64'),
  run: (input) => {
    const trimmed = input.trim();
    const buf = Buffer.from(trimmed, 'base64');
    const text = buf.toString('utf8');
    // Round-trip sanity: if re-encoding doesn't produce the original (ignoring
    // padding), the input wasn't really base64 of text. Show what we got
    // anyway — it's still useful for the user to see.
    return text;
  },
};

export const base64UrlEncode: Transformation = {
  id: 'base64.urlEncode',
  label: 'Base64 URL-safe — encode',
  detail: 'text → base64url (no padding)',
  group: 'Encode/Decode',
  match: (_input, kinds) => kinds.has('string'),
  run: (input) =>
    Buffer.from(input, 'utf8')
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, ''),
};
