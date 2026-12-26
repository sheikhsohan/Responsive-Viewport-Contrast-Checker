import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ClipboardCopy,
  History,
  Maximize2,
  MonitorSmartphone,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { AuditSummary, CheckerState, Orientation } from '../types/checker';
import { evaluateContrast, normalizeHex } from '../utils/contrastMath';
import {
  DEVICE_PRESETS,
  TAILWIND_BREAKPOINTS,
  getTailwindBreakpoint,
} from '../utils/urlState';

interface ControlsSidebarProps {
  state: CheckerState;
  recentUrls: string[];
  auditSummary: AuditSummary;
  onUpdateState: (patch: Partial<CheckerState>) => void;
  onUrlLoad: (url: string) => void;
  onSelectPreset: (width: number, height: number, frameType: 'mobile' | 'tablet' | 'desktop') => void;
}

export const ControlsSidebar: React.FC<ControlsSidebarProps> = ({
  state,
  recentUrls,
  auditSummary,
  onUpdateState,
  onUrlLoad,
  onSelectPreset,
}) => {
  const [fgDraft, setFgDraft] = useState(state.fgColor);
  const [bgDraft, setBgDraft] = useState(state.bgColor);
  const [fgError, setFgError] = useState<string | null>(null);
  const [bgError, setBgError] = useState<string | null>(null);
  const [urlDraft, setUrlDraft] = useState(state.targetUrl);
  const [copiedSuggestion, setCopiedSuggestion] = useState(false);

  useEffect(() => {
    setFgDraft(state.fgColor);
    setFgError(null);
  }, [state.fgColor]);

  useEffect(() => {
    setBgDraft(state.bgColor);
    setBgError(null);
  }, [state.bgColor]);

  useEffect(() => {
    setUrlDraft(state.targetUrl);
  }, [state.targetUrl]);

  const contrast = useMemo(
    () => evaluateContrast(state.fgColor, state.bgColor),
    [state.fgColor, state.bgColor]
  );

  const activeBreakpoint = useMemo(
    () => getTailwindBreakpoint(state.customWidth),
    [state.customWidth]
  );

  const handleHexChange = (target: 'fg' | 'bg', rawValue: string) => {
    if (target === 'fg') {
      setFgDraft(rawValue);
      const normalized = normalizeHex(rawValue);
      if (normalized) {
        setFgError(null);
        onUpdateState({ fgColor: normalized });
      } else {
        setFgError('Use #RGB or #RRGGBB');
      }
    } else {
      setBgDraft(rawValue);
      const normalized = normalizeHex(rawValue);
      if (normalized) {
        setBgError(null);
        onUpdateState({ bgColor: normalized });
      } else {
        setBgError('Use #RGB or #RRGGBB');
      }
    }
  };

  const handleSwapColors = () => {
    onUpdateState({
      fgColor: state.bgColor,
      bgColor: state.fgColor,
    });
  };

  const handleApplySuggestion = () => {
    if (!contrast.suggestion) return;
    if (contrast.suggestion.target === 'fg') {
      onUpdateState({ fgColor: contrast.suggestion.hex });
    } else {
      onUpdateState({ bgColor: contrast.suggestion.hex });
    }
  };

  const handleCopySuggestion = async () => {
    if (!contrast.suggestion) return;
    try {
      await navigator.clipboard.writeText(contrast.suggestion.hex);
      setCopiedSuggestion(true);
      setTimeout(() => setCopiedSuggestion(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleOrientationChange = (nextOrientation: Orientation) => {
    if (nextOrientation === state.orientation) return;
    onUpdateState({
      orientation: nextOrientation,
      customWidth: state.customHeight,
      customHeight: state.customWidth,
    });
  };

  const isContrastFocused = state.activeTab === 'contrast';

  return (
    <aside className="flex h-full w-full flex-col gap-4 overflow-y-auto border-b border-slate-800 bg-slate-900/70 p-4 lg:w-[32%] lg:min-w-[340px] lg:max-w-[460px] lg:border-b-0 lg:border-r">
      <section
        className={`rounded-xl border bg-slate-950/80 p-4 transition-all ${
          isContrastFocused
            ? 'border-blue-500/80 ring-1 ring-blue-500/40'
            : 'border-slate-800'
        }`}
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-blue-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Color Contrast Tester (WCAG 2.1 / 3.0)
            </h2>
          </div>
          <button
            type="button"
            onClick={handleSwapColors}
            title="Swap Foreground & Background"
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:border-blue-500/60 hover:text-white"
          >
            <ArrowLeftRight className="h-3 w-3" />
            <span>Swap</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-400">
              Foreground (Text)
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900 p-1.5">
              <input
                type="color"
                aria-label="Foreground Color Picker"
                value={state.fgColor}
                onChange={(e) => handleHexChange('fg', e.target.value)}
                className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <input
                type="text"
                aria-label="Foreground HEX"
                value={fgDraft}
                onChange={(e) => handleHexChange('fg', e.target.value)}
                maxLength={7}
                className="w-full bg-transparent font-mono text-xs uppercase text-slate-100 outline-none"
              />
            </div>
            {fgError && <p className="mt-1 text-[10px] text-rose-400">{fgError}</p>}
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-400">
              Background
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900 p-1.5">
              <input
                type="color"
                aria-label="Background Color Picker"
                value={state.bgColor}
                onChange={(e) => handleHexChange('bg', e.target.value)}
                className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <input
                type="text"
                aria-label="Background HEX"
                value={bgDraft}
                onChange={(e) => handleHexChange('bg', e.target.value)}
                maxLength={7}
                className="w-full bg-transparent font-mono text-xs uppercase text-slate-100 outline-none"
              />
            </div>
            {bgError && <p className="mt-1 text-[10px] text-rose-400">{bgError}</p>}
          </div>
        </div>

        <div
          className="mt-3 flex items-center justify-between rounded-lg border border-slate-700/60 px-3.5 py-3 transition-colors"
          style={{ backgroundColor: state.bgColor, color: state.fgColor }}
        >
          <div>
            <p className="text-[11px] font-medium opacity-85">Live Sample Preview</p>
            <p className="text-sm font-bold">Aa Bb Cc — UI Contrast</p>
          </div>
          <div className="text-right">
            <div className="font-mono text-xl font-extrabold leading-none">
              {contrast.formattedRatio}
            </div>
            <div className="mt-1 text-[10px] font-medium opacity-85">
              APCA Lc {Math.abs(contrast.apcaLc)}
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <CriterionBadge label="Normal Text (AA ≥ 4.5)" pass={contrast.normalAA} />
          <CriterionBadge label="Normal Text (AAA ≥ 7.0)" pass={contrast.normalAAA} />
          <CriterionBadge
            label={`Large Text (AA ≥ 3.0${contrast.largeAAA ? ' / AAA' : ''})`}
            pass={contrast.largeAA}
          />
          <CriterionBadge label="UI & Icons (≥ 3.0)" pass={contrast.uiAA} />
        </div>

        {contrast.suggestion && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <div className="text-[11px] text-amber-100">
                Nearest AA:{' '}
                <span className="inline-flex items-center gap-1 font-mono font-semibold">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-white/40"
                    style={{ backgroundColor: contrast.suggestion.hex }}
                  />
                  {contrast.suggestion.hex}
                </span>{' '}
                <span className="text-amber-300">({contrast.suggestion.ratio}:1)</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleApplySuggestion}
                className="rounded bg-amber-500 px-2 py-0.5 text-[11px] font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={handleCopySuggestion}
                title="Copy suggested HEX"
                className="inline-flex items-center gap-1 rounded border border-amber-400/40 bg-slate-900/70 px-1.5 py-0.5 text-[11px] text-amber-200 hover:bg-slate-800"
              >
                {copiedSuggestion ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <ClipboardCopy className="h-3 w-3" />
                )}
              </button>
            </div>
          </div>
        )}
      </section>

      <section
        className={`rounded-xl border bg-slate-950/80 p-4 transition-all ${
          state.activeTab === 'viewport'
            ? 'border-slate-700'
            : 'border-slate-800'
        }`}
      >
        <div className="mb-3 flex items-center gap-2">
          <MonitorSmartphone className="h-4 w-4 text-blue-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Responsive Viewport Settings
          </h2>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUrlLoad(urlDraft);
          }}
          className="space-y-2"
        >
          <div className="flex gap-1.5">
            <input
              type="text"
              aria-label="Sidebar Target URL"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="https://agency.portfolio.io"
              className="flex-1 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500"
            >
              Load
            </button>
          </div>

          <div className="flex items-center gap-2">
            <History className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <select
              aria-label="Recent URLs"
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  setUrlDraft(e.target.value);
                  onUrlLoad(e.target.value);
                }
              }}
              className="w-full rounded-md border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 outline-none focus:border-blue-500"
            >
              <option value="" disabled>
                Recent URLs ({recentUrls.length}/5)
              </option>
              {recentUrls.map((url) => (
                <option key={url} value={url}>
                  {url}
                </option>
              ))}
            </select>
          </div>
        </form>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <div>
            <label className="mb-1 block text-[11px] text-slate-400">Width (px)</label>
            <input
              type="number"
              min={240}
              max={3840}
              value={state.customWidth}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (!Number.isNaN(val)) {
                  onUpdateState({
                    customWidth: Math.max(240, Math.min(3840, val)),
                    presetGroup: 'custom',
                  });
                }
              }}
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900 px-2 py-1.5 font-mono text-xs text-slate-100 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-slate-400">Height (px)</label>
            <input
              type="number"
              min={240}
              max={2400}
              value={state.customHeight}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (!Number.isNaN(val)) {
                  onUpdateState({
                    customHeight: Math.max(240, Math.min(2400, val)),
                    presetGroup: 'custom',
                  });
                }
              }}
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900 px-2 py-1.5 font-mono text-xs text-slate-100 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-slate-400">Orientation</label>
            <div className="grid grid-cols-2 rounded-lg border border-slate-700/80 bg-slate-900 p-0.5">
              <button
                type="button"
                onClick={() => handleOrientationChange('portrait')}
                className={`rounded py-1 text-[10px] font-medium ${
                  state.orientation === 'portrait'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Port
              </button>
              <button
                type="button"
                onClick={() => handleOrientationChange('landscape')}
                className={`rounded py-1 text-[10px] font-medium ${
                  state.orientation === 'landscape'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Land
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1 text-slate-400">
              <Maximize2 className="h-3 w-3" />
              Scale / Zoom
            </span>
            <span className="font-mono font-semibold text-blue-400">
              {state.scalePercent}%
            </span>
          </div>
          <input
            type="range"
            min={25}
            max={100}
            step={5}
            value={state.scalePercent}
            onChange={(e) => onUpdateState({ scalePercent: Number(e.target.value) })}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-blue-600"
          />
        </div>

        <div className="mt-3">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Tailwind Breakpoint</span>
            <span className="rounded bg-blue-600/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-blue-300 ring-1 ring-blue-500/40">
              {activeBreakpoint.label}
            </span>
          </div>
          <div className="flex flex-wrap gap-1">
            {TAILWIND_BREAKPOINTS.map((bp) => {
              const isActive = bp.name === activeBreakpoint.name;
              return (
                <span
                  key={bp.name}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] transition ${
                    isActive
                      ? 'bg-[#2563eb] font-bold text-white shadow-sm'
                      : 'border border-slate-800 bg-slate-900 text-slate-500'
                  }`}
                >
                  {bp.name}
                  {bp.minWidth > 0 ? `: ${bp.minWidth}px` : ''}
                </span>
              );
            })}
          </div>
        </div>

        <div className="mt-3">
          <p className="mb-1.5 text-[11px] font-medium text-slate-400">
            Quick Device Presets
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {DEVICE_PRESETS.map((preset) => {
              const isSelected =
                state.customWidth === preset.width && state.customHeight === preset.height;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    onSelectPreset(preset.width, preset.height, preset.frameType)
                  }
                  className={`flex flex-col items-start rounded-lg border px-2.5 py-1.5 text-left transition ${
                    isSelected
                      ? 'border-blue-500 bg-blue-600/15 text-blue-200'
                      : 'border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-1 text-[11px] font-medium">
                    <Smartphone className="h-3 w-3 shrink-0 text-slate-400" />
                    <span className="truncate">{preset.name}</span>
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {preset.width}×{preset.height}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Accessibility &amp; CSS Audit Summary
            </h2>
          </div>
          <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-slate-400 ring-1 ring-slate-800">
            {state.useDemoMode ? 'Live Demo DOM' : 'Heuristic'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <AuditPill
            label="Text Contrast"
            value={`${auditSummary.textContrastPassPct}% Pass`}
            status={auditSummary.textContrastPassPct >= 80 ? 'good' : 'warn'}
          />
          <AuditPill
            label="Touch Targets"
            value={`${auditSummary.validTouchTargets}/${auditSummary.totalTouchTargets} Valid`}
            status={
              auditSummary.validTouchTargets === auditSummary.totalTouchTargets
                ? 'good'
                : 'warn'
            }
          />
          <AuditPill
            label="Missing Alt Text"
            value={`${auditSummary.missingAltCount} Issues`}
            status={auditSummary.missingAltCount === 0 ? 'good' : 'warn'}
          />
          <AuditPill
            label="Font Scaling"
            value={auditSummary.fontScalingOk ? `${state.textZoom}% OK` : 'Overflow Risk'}
            status={auditSummary.fontScalingOk ? 'good' : 'warn'}
          />
        </div>
      </section>
    </aside>
  );
};

const CriterionBadge: React.FC<{ label: string; pass: boolean }> = ({ label, pass }) => (
  <div
    className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11px] ${
      pass
        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
        : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
    }`}
  >
    <span className="truncate pr-1">{label}</span>
    <span
      className={`inline-flex shrink-0 items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold ${
        pass ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
      }`}
    >
      {pass ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
      {pass ? 'PASS' : 'FAIL'}
    </span>
  </div>
);

const AuditPill: React.FC<{
  label: string;
  value: string;
  status: 'good' | 'warn';
}> = ({ label, value, status }) => (
  <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2">
    <div>
      <p className="text-[10px] text-slate-400">{label}</p>
      <p className="text-xs font-semibold text-slate-100">{value}</p>
    </div>
    {status === 'good' ? (
      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
    ) : (
      <AlertTriangle className="h-4 w-4 text-amber-400" />
    )}
  </div>
);
