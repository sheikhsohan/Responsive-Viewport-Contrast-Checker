import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Grid, Plus, Trash2, X } from 'lucide-react';
import { PaletteColor } from '../types/checker';
import { normalizeHex } from '../utils/contrastMath';
import { evaluatePaletteMatrix } from '../utils/paletteMatrix';

interface PaletteMatrixModalProps {
  isOpen: boolean;
  palette: PaletteColor[];
  onUpdatePalette: (colors: PaletteColor[]) => void;
  onSelectPair: (fgHex: string, bgHex: string) => void;
  onClose: () => void;
}

export const PaletteMatrixModal: React.FC<PaletteMatrixModalProps> = ({
  isOpen,
  palette,
  onUpdatePalette,
  onSelectPair,
  onClose,
}) => {
  const [hexErrors, setHexErrors] = useState<Record<string, string>>({});

  const matrix = useMemo(() => evaluatePaletteMatrix(palette), [palette]);

  if (!isOpen) return null;

  const handleLabelChange = (id: string, label: string) => {
    onUpdatePalette(
      palette.map((c) => (c.id === id ? { ...c, label } : c))
    );
  };

  const handleHexChange = (id: string, raw: string) => {
    const normalized = normalizeHex(raw);
    if (normalized) {
      setHexErrors((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      onUpdatePalette(
        palette.map((c) => (c.id === id ? { ...c, hex: normalized } : c))
      );
    } else {
      setHexErrors((prev) => ({ ...prev, [id]: 'Invalid HEX' }));
    }
  };

  const handleAddColor = () => {
    if (palette.length >= 5) return;
    const id = `p-${Date.now()}`;
    onUpdatePalette([
      ...palette,
      { id, label: `Brand ${palette.length + 1}`, hex: '#10B981' },
    ]);
  };

  const handleRemoveColor = (id: string) => {
    if (palette.length <= 2) return;
    onUpdatePalette(palette.filter((c) => c.id !== id));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Palette Contrast Matrix"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/20 text-blue-400">
              <Grid className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 sm:text-base">
                Brand Palette Contrast Matrix
              </h2>
              <p className="text-xs text-slate-400">
                Evaluate all foreground/background combinations (up to 5 brand colors). Click any cell to preview.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Palette Matrix"
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 transition hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          <div className="mb-5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Brand Tokens ({palette.length}/5)
              </span>
              {palette.length < 5 && (
                <button
                  type="button"
                  onClick={handleAddColor}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#2563eb] px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-blue-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Color</span>
                </button>
              )}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {palette.map((color) => (
                <div
                  key={color.id}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-2.5"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-1">
                    <input
                      type="text"
                      aria-label="Color Token Name"
                      value={color.label}
                      onChange={(e) => handleLabelChange(color.id, e.target.value)}
                      className="w-full bg-transparent text-xs font-semibold text-slate-200 outline-none"
                    />
                    {palette.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveColor(color.id)}
                        title="Remove color"
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 p-1">
                    <input
                      type="color"
                      aria-label={`${color.label} Color Picker`}
                      value={color.hex}
                      onChange={(e) => handleHexChange(color.id, e.target.value)}
                      className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      aria-label={`${color.label} HEX`}
                      defaultValue={color.hex}
                      key={color.hex}
                      onBlur={(e) => handleHexChange(color.id, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleHexChange(color.id, e.currentTarget.value);
                        }
                      }}
                      className="w-full bg-transparent font-mono text-xs uppercase text-slate-100 outline-none"
                    />
                  </div>
                  {hexErrors[color.id] && (
                    <p className="mt-1 text-[10px] text-rose-400">
                      {hexErrors[color.id]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80">
                  <th className="p-3 font-semibold text-slate-400">
                    FG ↓ / BG →
                  </th>
                  {palette.map((bg) => (
                    <th key={bg.id} className="p-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-4 w-4 rounded border border-white/20"
                          style={{ backgroundColor: bg.hex }}
                        />
                        <div>
                          <div className="font-semibold text-slate-200">{bg.label}</div>
                          <div className="font-mono text-[10px] text-slate-400">
                            {bg.hex}
                          </div>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrix.map((row, rowIdx) => {
                  const fg = palette[rowIdx];
                  return (
                    <tr
                      key={fg.id}
                      className="border-b border-slate-800/70 last:border-b-0"
                    >
                      <th className="bg-slate-900/40 p-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-4 w-4 rounded border border-white/20"
                            style={{ backgroundColor: fg.hex }}
                          />
                          <div>
                            <div className="font-semibold text-slate-200">
                              {fg.label}
                            </div>
                            <div className="font-mono text-[10px] text-slate-400">
                              {fg.hex}
                            </div>
                          </div>
                        </div>
                      </th>

                      {row.map((cell) => (
                        <td key={`${cell.fg.id}-${cell.bg.id}`} className="p-2">
                          {cell.isSelf ? (
                            <div className="flex h-16 items-center justify-center rounded-lg border border-slate-800/60 bg-slate-900/30 font-mono text-[11px] text-slate-600">
                              1.00:1
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                onSelectPair(cell.fg.hex, cell.bg.hex);
                                onClose();
                              }}
                              className="group flex h-16 w-full flex-col items-center justify-center gap-1 rounded-lg border border-slate-800 p-2 transition hover:scale-[1.02] hover:border-blue-400"
                              style={{
                                backgroundColor: cell.bg.hex,
                                color: cell.fg.hex,
                              }}
                            >
                              <div className="flex items-center gap-1 font-mono text-xs font-extrabold">
                                <span>{cell.formattedRatio}:1</span>
                                <ArrowUpRight className="h-3 w-3 opacity-0 transition group-hover:opacity-100" />
                              </div>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  cell.grade === 'AAA' || cell.grade === 'AA'
                                    ? 'bg-emerald-950/85 text-emerald-300'
                                    : cell.grade === 'AA Large'
                                    ? 'bg-amber-950/85 text-amber-300'
                                    : 'bg-rose-950/90 text-rose-300'
                                }`}
                              >
                                {cell.grade}
                              </span>
                            </button>
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
