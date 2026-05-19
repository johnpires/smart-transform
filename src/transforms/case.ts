import { Transformation } from './types';

/**
 * Split any cased string into its parts. Handles camelCase, snake_case,
 * kebab-case, PascalCase, CONSTANT_CASE, "spaced words", and mixtures.
 */
function tokenize(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2') // camelCase -> camel Case
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2') // HTTPServer -> HTTP Server
    .split(/[\s_\-./]+/)
    .filter(Boolean)
    .map((s) => s.toLowerCase());
}

export const toCamelCase: Transformation = {
  id: 'case.camel',
  label: 'Case → camelCase',
  group: 'Case',
  match: (_, kinds) => kinds.has('string'),
  run: (input) => {
    const parts = tokenize(input);
    if (parts.length === 0) {
      return input;
    }
    return parts[0] + parts.slice(1).map(capitalize).join('');
  },
};

export const toPascalCase: Transformation = {
  id: 'case.pascal',
  label: 'Case → PascalCase',
  group: 'Case',
  match: (_, kinds) => kinds.has('string'),
  run: (input) => tokenize(input).map(capitalize).join(''),
};

export const toSnakeCase: Transformation = {
  id: 'case.snake',
  label: 'Case → snake_case',
  group: 'Case',
  match: (_, kinds) => kinds.has('string'),
  run: (input) => tokenize(input).join('_'),
};

export const toKebabCase: Transformation = {
  id: 'case.kebab',
  label: 'Case → kebab-case',
  group: 'Case',
  match: (_, kinds) => kinds.has('string'),
  run: (input) => tokenize(input).join('-'),
};

export const toConstantCase: Transformation = {
  id: 'case.constant',
  label: 'Case → CONSTANT_CASE',
  group: 'Case',
  match: (_, kinds) => kinds.has('string'),
  run: (input) => tokenize(input).join('_').toUpperCase(),
};

export const toTitleCase: Transformation = {
  id: 'case.title',
  label: 'Case → Title Case',
  group: 'Case',
  match: (_, kinds) => kinds.has('string'),
  run: (input) => tokenize(input).map(capitalize).join(' '),
};

export const toSlug: Transformation = {
  id: 'case.slug',
  label: 'Case → url-slug',
  detail: 'strip accents + kebab-case',
  group: 'Case',
  match: (_, kinds) => kinds.has('string'),
  run: (input) => {
    const noAccents = input.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return tokenize(noAccents).join('-');
  },
};

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
