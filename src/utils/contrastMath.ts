import { ContrastResult, ContrastSuggestion } from '../types/checker';

const HEX_SHORT_REGEX = /^#?([a-fA-F0-9]{3})$/;
const HEX_FULL_REGEX = /^#?([a-fA-F0-9]{6})$/;

export function normalizeHex(input: string): string | null {
  const trimmed = input.trim();
  const fullMatch = HEX_FULL_REGEX.exec(trimmed);
  if (fullMatch) {
    return `#${fullMatch[1].toUpperCase()}`;
  }
  const shortMatch = HEX_SHORT_REGEX.exec(trimmed);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1].split('');
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return null;
}

export function isValidHexInput(input: string): boolean {
  return normalizeHex(input) !== null;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalized = normalizeHex(hex) ?? '#000000';
  const raw = normalized.slice(1);
  return {
    r: parseInt(raw.slice(0, 2), 16),
    g: parseInt(raw.slice(2, 4), 16),
    b: parseInt(raw.slice(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function linearizeChannel(channel8Bit: number): number {
  const srgb = channel8Bit / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const R = linearizeChannel(r);
  const G = linearizeChannel(g);
  const B = linearizeChannel(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getApcaContrast(fgHex: string, bgHex: string): number {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);

  const toY = ({ r, g, b }: { r: number; g: number; b: number }) =>
    0.2126729 * Math.pow(r / 255, 2.4) +
    0.7151522 * Math.pow(g / 255, 2.4) +
    0.072175 * Math.pow(b / 255, 2.4);

  const clampY = (y: number) => (y >= 0.022 ? y : y + Math.pow(0.022 - y, 1.414));

  const txtY = clampY(toY(fg));
  const bgY = clampY(toY(bg));

  if (Math.abs(bgY - txtY) < 0.0005) return 0;

  let sapc = 0;
  if (bgY > txtY) {
    sapc = (Math.pow(bgY, 0.56) - Math.pow(txtY, 0.57)) * 1.14;
    return sapc < 0.1 ? 0 : Math.round((sapc - 0.027) * 100);
  } else {
    sapc = (Math.pow(bgY, 0.65) - Math.pow(txtY, 0.62)) * 1.14;
    return sapc > -0.1 ? 0 : Math.round((sapc + 0.027) * 100);
  }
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
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h, s, l };
}

function hslToHex(h: number, s: number, l: number): string {
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  let r: number;
  let g: number;
  let b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return rgbToHex(r * 255, g * 255, b * 255);
}

export function findNearestAccessibleColor(
  fgHex: string,
  bgHex: string,
  targetRatio = 4.5
): ContrastSuggestion | null {
  const currentRatio = getContrastRatio(fgHex, bgHex);
  if (currentRatio >= targetRatio) return null;

  const fgRgb = hexToRgb(fgHex);
  const fgHsl = rgbToHsl(fgRgb.r, fgRgb.g, fgRgb.b);

  let bestCandidate: { hex: string; ratio: number; delta: number } | null = null;

  for (let i = 0; i <= 200; i++) {
    const l = i / 200;
    const candidateHex = hslToHex(fgHsl.h, fgHsl.s, l);
    const ratio = getContrastRatio(candidateHex, bgHex);
    if (ratio >= targetRatio) {
      const delta = Math.abs(l - fgHsl.l);
      if (!bestCandidate || delta < bestCandidate.delta) {
        bestCandidate = { hex: candidateHex, ratio, delta };
      }
    }
  }

  if (bestCandidate) {
    return {
      hex: bestCandidate.hex,
      target: 'fg',
      ratio: Number(bestCandidate.ratio.toFixed(2)),
    };
  }

  const whiteRatio = getContrastRatio('#FFFFFF', bgHex);
  const blackRatio = getContrastRatio('#000000', bgHex);
  if (whiteRatio >= blackRatio) {
    return { hex: '#FFFFFF', target: 'fg', ratio: Number(whiteRatio.toFixed(2)) };
  }
  return { hex: '#000000', target: 'fg', ratio: Number(blackRatio.toFixed(2)) };
}

export function evaluateContrast(fgHex: string, bgHex: string): ContrastResult {
  const ratio = getContrastRatio(fgHex, bgHex);
  const apcaLc = getApcaContrast(fgHex, bgHex);
  const suggestion = ratio < 4.5 ? findNearestAccessibleColor(fgHex, bgHex, 4.5) : null;

  return {
    ratio,
    formattedRatio: `${ratio.toFixed(2)}:1`,
    apcaLc,
    normalAA: ratio >= 4.5,
    normalAAA: ratio >= 7.0,
    largeAA: ratio >= 3.0,
    largeAAA: ratio >= 4.5,
    uiAA: ratio >= 3.0,
    suggestion,
  };
}
