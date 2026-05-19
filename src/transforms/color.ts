import { Transformation } from './types';

function parseHex(input: string): { r: number; g: number; b: number; a: number } {
  let hex = input.trim().replace(/^#/, '');
  if (hex.length === 3 || hex.length === 4) {
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (hex.length !== 6 && hex.length !== 8) {
    throw new Error('Invalid hex color.');
  }
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
  return { r, g, b, a };
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
    }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export const hexToRgb: Transformation = {
  id: 'color.hexToRgb',
  label: 'Color → rgb()',
  group: 'Color',
  match: (_, kinds) => kinds.has('hexColor'),
  run: (input) => {
    const { r, g, b, a } = parseHex(input);
    if (a === 1) {
      return `rgb(${r}, ${g}, ${b})`;
    }
    return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
  },
};

export const hexToHsl: Transformation = {
  id: 'color.hexToHsl',
  label: 'Color → hsl()',
  group: 'Color',
  match: (_, kinds) => kinds.has('hexColor'),
  run: (input) => {
    const { r, g, b, a } = parseHex(input);
    const { h, s, l } = rgbToHsl(r, g, b);
    if (a === 1) {
      return `hsl(${h}, ${s}%, ${l}%)`;
    }
    return `hsla(${h}, ${s}%, ${l}%, ${a.toFixed(3)})`;
  },
};
