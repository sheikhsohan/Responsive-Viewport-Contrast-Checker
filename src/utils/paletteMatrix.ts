import { PaletteColor } from '../types/checker';
import { getContrastRatio } from './contrastMath';

export type MatrixGrade = 'AAA' | 'AA' | 'AA Large' | 'FAIL';

export interface PalettePairEvaluation {
  fg: PaletteColor;
  bg: PaletteColor;
  ratio: number;
  formattedRatio: string;
  grade: MatrixGrade;
  isSelf: boolean;
}

export const DEFAULT_PALETTE: PaletteColor[] = [
  { id: 'p-1', label: 'Primary', hex: '#2563EB' },
  { id: 'p-2', label: 'Secondary', hex: '#0F172A' },
  { id: 'p-3', label: 'Surface', hex: '#F8FAFC' },
  { id: 'p-4', label: 'Text', hex: '#FFFFFF' },
  { id: 'p-5', label: 'Muted', hex: '#64748B' },
];

export function getMatrixGrade(ratio: number): MatrixGrade {
  if (ratio >= 7.0) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3.0) return 'AA Large';
  return 'FAIL';
}

export function evaluatePaletteMatrix(colors: PaletteColor[]): PalettePairEvaluation[][] {
  return colors.map((fg) =>
    colors.map((bg) => {
      const ratio = getContrastRatio(fg.hex, bg.hex);
      return {
        fg,
        bg,
        ratio,
        formattedRatio: ratio.toFixed(2),
        grade: getMatrixGrade(ratio),
        isSelf: fg.id === bg.id || fg.hex.toUpperCase() === bg.hex.toUpperCase(),
      };
    })
  );
}
