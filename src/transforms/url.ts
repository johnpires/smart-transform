import { Transformation } from './types';

export const urlEncode: Transformation = {
  id: 'url.encode',
  label: 'URL — encode',
  detail: 'text → percent-encoded',
  group: 'Encode/Decode',
  match: (_input, kinds) => kinds.has('string') && !kinds.has('urlEncoded'),
  run: (input) => encodeURIComponent(input),
};

export const urlDecode: Transformation = {
  id: 'url.decode',
  label: 'URL — decode',
  detail: '%-encoded → text',
  group: 'Encode/Decode',
  match: (_input, kinds) => kinds.has('urlEncoded'),
  run: (input) => {
    try {
      return decodeURIComponent(input);
    } catch {
      // decodeURIComponent throws on malformed input — fall back to a
      // forgiving decode that leaves bad sequences alone instead of failing.
      return input.replace(/%[0-9A-Fa-f]{2}/g, (m) => {
        try {
          return decodeURIComponent(m);
        } catch {
          return m;
        }
      });
    }
  },
};

export const htmlEscape: Transformation = {
  id: 'html.escape',
  label: 'HTML — escape',
  detail: 'text → HTML entities',
  group: 'Encode/Decode',
  match: (_input, kinds) => kinds.has('string'),
  run: (input) =>
    input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;'),
};

export const htmlUnescape: Transformation = {
  id: 'html.unescape',
  label: 'HTML — unescape',
  detail: 'HTML entities → text',
  group: 'Encode/Decode',
  match: (input) => /&(?:amp|lt|gt|quot|#39|#\d+|#x[0-9a-f]+);/i.test(input),
  run: (input) =>
    input
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
      .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16))),
};
