import { Transformation } from './types';

interface DecodedJwt {
  header: unknown;
  payload: unknown;
  signature: string;
}

function decodeBase64Url(segment: string): string {
  // Re-add padding so Node's base64 decoder is happy.
  const padded = segment + '='.repeat((4 - (segment.length % 4)) % 4);
  const standard = padded.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(standard, 'base64').toString('utf8');
}

function decodeJwt(token: string): DecodedJwt {
  const parts = token.trim().split('.');
  if (parts.length !== 3) {
    throw new Error('JWT must have exactly three parts separated by dots.');
  }
  const [headerSeg, payloadSeg, signature] = parts;
  let header: unknown;
  let payload: unknown;
  try {
    header = JSON.parse(decodeBase64Url(headerSeg));
  } catch {
    throw new Error('JWT header is not valid JSON.');
  }
  try {
    payload = JSON.parse(decodeBase64Url(payloadSeg));
  } catch {
    throw new Error('JWT payload is not valid JSON.');
  }
  return { header, payload, signature };
}

export const jwtDecode: Transformation = {
  id: 'jwt.decode',
  label: 'JWT — decode (full)',
  detail: 'header + payload + signature',
  group: 'JWT',
  match: (_, kinds) => kinds.has('jwt'),
  run: (input) => {
    const decoded = decodeJwt(input);
    const expHint = decodeExpHint(decoded.payload);
    return JSON.stringify(
      {
        header: decoded.header,
        payload: decoded.payload,
        signature: decoded.signature,
        ...(expHint ? { _smartTransform: expHint } : {}),
      },
      null,
      2,
    );
  },
  resultLanguage: 'json',
  alwaysOpenInNewDocument: true,
};

export const jwtPayload: Transformation = {
  id: 'jwt.payload',
  label: 'JWT — decode payload only',
  detail: 'just the claims',
  group: 'JWT',
  match: (_, kinds) => kinds.has('jwt'),
  run: (input) => {
    const decoded = decodeJwt(input);
    return JSON.stringify(decoded.payload, null, 2);
  },
  resultLanguage: 'json',
  alwaysOpenInNewDocument: true,
};

function decodeExpHint(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object') {
    return undefined;
  }
  const obj = payload as Record<string, unknown>;
  const exp = obj.exp;
  if (typeof exp !== 'number') {
    return undefined;
  }
  const expDate = new Date(exp * 1000);
  const now = Date.now();
  const diffMs = expDate.getTime() - now;
  const status =
    diffMs < 0
      ? `EXPIRED ${humanize(-diffMs)} ago`
      : `expires in ${humanize(diffMs)}`;
  return `exp = ${expDate.toISOString()} (${status})`;
}

function humanize(ms: number): string {
  const s = Math.floor(ms / 1000);
  if (s < 60) {
    return `${s}s`;
  }
  const m = Math.floor(s / 60);
  if (m < 60) {
    return `${m}m`;
  }
  const h = Math.floor(m / 60);
  if (h < 48) {
    return `${h}h`;
  }
  const d = Math.floor(h / 24);
  return `${d}d`;
}
