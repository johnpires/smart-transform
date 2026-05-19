import { DetectedKind } from './transforms/types';

/**
 * Detect what kind of content a selection looks like.
 *
 * Multiple kinds can match (e.g. a long string of letters/digits can be both
 * base64 AND a generic string). The caller uses the full set to decide which
 * transformations to surface.
 *
 * Heuristics here lean toward being *generous* — false positives are fine
 * because the user picks the actual transformation. The cost of missing a
 * kind is bigger (user has to enable "show all").
 */
export function detect(rawInput: string): Set<DetectedKind> {
  const kinds = new Set<DetectedKind>();
  const input = rawInput.trim();

  if (input.length === 0) {
    return kinds;
  }

  // Everything is at least a string.
  kinds.add('string');

  // Identifier — single token that could be a variable name. Cheap check first.
  if (/^[A-Za-z_$][\w$]*$/.test(input) && input.length <= 128) {
    kinds.add('identifier');
  }

  // Pure number (integer or float, no surrounding noise).
  if (/^-?\d+(\.\d+)?$/.test(input)) {
    kinds.add('number');

    // Unix timestamp heuristic.
    // Seconds: 10 digits, roughly 2001-09-09 .. 2286-11-20
    // Milliseconds: 13 digits, same era.
    const n = Number(input);
    const isSeconds = /^-?\d{10}$/.test(input) && n > 1e9 && n < 1e10;
    const isMillis = /^-?\d{13}$/.test(input) && n > 1e12 && n < 1e13;
    if (isSeconds || isMillis) {
      kinds.add('timestamp');
    }
  }

  // UUID v1–v8 (loose: 8-4-4-4-12 hex, optionally braced).
  if (/^\{?[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\}?$/i.test(input)) {
    kinds.add('uuid');
  }

  // Hex color: #RGB, #RGBA, #RRGGBB, #RRGGBBAA.
  if (/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(input)) {
    kinds.add('hexColor');
  }

  // JWT: three base64url segments separated by dots, starts with `ey` (since
  // every standard header begins with `{"alg":...}` which base64url-encodes
  // to `eyJ`).
  if (/^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/.test(input)) {
    kinds.add('jwt');
  }

  // URL-encoded: contains %XX sequences. Don't claim it just because of a
  // single stray percent — require at least one valid escape.
  if (/%[0-9A-Fa-f]{2}/.test(input) && !/\s/.test(input)) {
    kinds.add('urlEncoded');
  }

  // JSON: starts and ends with matching braces/brackets and parses.
  // Skip the try/parse if it obviously isn't.
  if (looksLikeJson(input)) {
    try {
      JSON.parse(input);
      kinds.add('json');
    } catch {
      // Not actually valid JSON — keep it as a generic string.
    }
  }

  // base64: only valid chars, multiple of 4 in length (with padding), and at
  // least 8 chars to avoid matching every random "abcd". Allow url-safe too.
  if (
    input.length >= 8 &&
    input.length % 4 === 0 &&
    /^[A-Za-z0-9+/_-]+={0,2}$/.test(input) &&
    !/^\d+$/.test(input) // pure numbers aren't useful base64
  ) {
    kinds.add('base64');
  }

  return kinds;
}

function looksLikeJson(s: string): boolean {
  if (s.length < 2) {
    return false;
  }
  const first = s[0];
  const last = s[s.length - 1];
  return (
    (first === '{' && last === '}') ||
    (first === '[' && last === ']') ||
    (first === '"' && last === '"')
  );
}
