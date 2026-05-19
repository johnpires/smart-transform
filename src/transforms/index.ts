import { Transformation } from './types';
import { base64Encode, base64Decode, base64UrlEncode } from './base64';
import { urlEncode, urlDecode, htmlEscape, htmlUnescape } from './url';
import {
  toCamelCase,
  toPascalCase,
  toSnakeCase,
  toKebabCase,
  toConstantCase,
  toTitleCase,
  toSlug,
} from './case';
import { jsonPrettify, jsonMinify, jsonEscape, jsonUnescape } from './json';
import { jwtDecode, jwtPayload } from './jwt';
import { md5, sha1, sha256, sha512 } from './hash';
import {
  timestampToIso,
  timestampToLocal,
  timestampToRelative,
  isoToTimestamp,
} from './timestamp';
import { hexToRgb, hexToHsl } from './color';
import { uuidGenerate, uuidInfo } from './uuid';

/**
 * Master registry. Order here is also the default sort order in the picker
 * (after grouping by detection-relevance). Most-likely-useful first.
 */
export const allTransformations: Transformation[] = [
  // JWT goes first — when present, it's almost always what the user wants.
  jwtPayload,
  jwtDecode,

  // JSON
  jsonPrettify,
  jsonMinify,
  jsonEscape,
  jsonUnescape,

  // Encode/decode
  base64Decode,
  base64Encode,
  base64UrlEncode,
  urlDecode,
  urlEncode,
  htmlEscape,
  htmlUnescape,

  // Time
  timestampToIso,
  timestampToLocal,
  timestampToRelative,
  isoToTimestamp,

  // Case
  toCamelCase,
  toPascalCase,
  toSnakeCase,
  toKebabCase,
  toConstantCase,
  toTitleCase,
  toSlug,

  // Hash
  sha256,
  md5,
  sha1,
  sha512,

  // Color
  hexToRgb,
  hexToHsl,

  // UUID
  uuidInfo,
  uuidGenerate,
];
