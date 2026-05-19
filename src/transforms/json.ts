import { Transformation } from './types';

export const jsonPrettify: Transformation = {
  id: 'json.prettify',
  label: 'JSON — prettify',
  detail: 'indent with 2 spaces',
  group: 'JSON',
  match: (_, kinds) => kinds.has('json'),
  run: (input) => JSON.stringify(JSON.parse(input), null, 2),
  resultLanguage: 'json',
};

export const jsonMinify: Transformation = {
  id: 'json.minify',
  label: 'JSON — minify',
  detail: 'collapse to one line',
  group: 'JSON',
  match: (_, kinds) => kinds.has('json'),
  run: (input) => JSON.stringify(JSON.parse(input)),
  resultLanguage: 'json',
};

export const jsonEscape: Transformation = {
  id: 'json.escape',
  label: 'JSON — escape as string',
  detail: 'wrap as a JSON string literal',
  group: 'JSON',
  match: (_, kinds) => kinds.has('string'),
  run: (input) => JSON.stringify(input),
};

export const jsonUnescape: Transformation = {
  id: 'json.unescape',
  label: 'JSON — unescape from string',
  detail: 'unwrap a quoted JSON string',
  group: 'JSON',
  match: (input) => /^".*"$/s.test(input.trim()),
  run: (input) => {
    const parsed = JSON.parse(input);
    if (typeof parsed !== 'string') {
      throw new Error('Selection is not a quoted JSON string.');
    }
    return parsed;
  },
};
