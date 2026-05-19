import { createHash } from 'crypto';
import { Transformation } from './types';

function hash(algo: 'md5' | 'sha1' | 'sha256' | 'sha512') {
  return (input: string) => createHash(algo).update(input, 'utf8').digest('hex');
}

export const md5: Transformation = {
  id: 'hash.md5',
  label: 'Hash → MD5',
  group: 'Hash',
  match: (_, kinds) => kinds.has('string'),
  run: hash('md5'),
};

export const sha1: Transformation = {
  id: 'hash.sha1',
  label: 'Hash → SHA-1',
  group: 'Hash',
  match: (_, kinds) => kinds.has('string'),
  run: hash('sha1'),
};

export const sha256: Transformation = {
  id: 'hash.sha256',
  label: 'Hash → SHA-256',
  group: 'Hash',
  match: (_, kinds) => kinds.has('string'),
  run: hash('sha256'),
};

export const sha512: Transformation = {
  id: 'hash.sha512',
  label: 'Hash → SHA-512',
  group: 'Hash',
  match: (_, kinds) => kinds.has('string'),
  run: hash('sha512'),
};
