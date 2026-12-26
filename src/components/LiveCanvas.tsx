import React, { useMemo, useRef, useState } from 'react';
import {
  Camera,
  Columns3,
  Eye,
  Laptop,
  Link2,
  Moon,
  RefreshCw,
  Smartphone,
  Sun,
  Tablet,
} from 'lucide-react';
import {
  AuditSummary,
  CanvasViewMode,
  CheckerState,
  ColorBlindnessType,
  TextZoomLevel,
} from '../types/checker';
import { evaluateContrast } from '../utils/contrastMath';
import { TAILWIND_BREAKPOINTS, getTailwindBreakpoint } from '../utils/urlState';
import { DeviceFrame, DeviceFrameSpec } from './DeviceFrame';

interface LiveCanvasProps {
  state: CheckerState;
  auditSummary: AuditSummary;
  onUpdateState: (patch: Partial<CheckerState>) => void;
  onFallbackToDemo: () => void;
}

export const LiveCanvas: React.FC<LiveCanvasProps> = ({
  state,
  auditSummary,
  onUpdateState,
  onFallbackToDemo,
}) => {
  const [refreshKey, setRefreshKey] = useState(0);
  const [exportingPng, setExportingPng] = useState(false);

  const desktopScrollRef = useRef<HTMLDivElement>(null);
  const tabletScrollRef = useRef<HTMLDivElement>(null);
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const isSyncingRef = useRef(false);

  const contrast = useMemo(
    () => evaluateContrast(state.fgColor, state.bgColor),
    [state.fgColor, state.bgColor]
  );

  const visibleFrames: DeviceFrameSpec[] = useMemo(() => {
    const mobileSpec: DeviceFrameSpec = {
      id: 'mobile',
      title: 'Mobile Portrait',
      width:
        state.presetGroup === 'custom' && state.customWidth < 640
          ? state.customWidth
          : 390,
      height:
        state.presetGroup === 'custom' && state.customWidth < 640
          ? state.customHeight
          : 844,
    };

    const tabletSpec: DeviceFrameSpec = {
      id: 'tablet',
      title: 'Tablet',
      width:
        state.presetGroup === 'custom' &&
        state.customWidth >= 640 &&
        state.customWidth < 1024
          ? state.customWidth
          : 820,
      height:
        state.presetGroup === 'custom' &&
        state.customWidth >= 640 &&
        state.customWidth < 1024
          ? state.customHeight
          : 1180,
    };

    const desktopSpec: DeviceFrameSpec = {
      id: 'desktop',
      title: 'Desktop Preview',
      width:
        state.presetGroup === 'custom' && state.customWidth >= 1024
          ? state.customWidth
          : 1280,
      height:
        state.presetGroup === 'custom' && state.customWidth >= 1024
          ? state.customHeight
          : 800,
    };

    if (state.canvasViewMode === 'mobile') return [mobileSpec];
    if (state.canvasViewMode === 'tablet') return [tabletSpec];
    if (state.canvasViewMode === 'desktop') return [desktopSpec];

    if (state.presetGroup === 'mobile') return [mobileSpec];
    if (state.presetGroup === 'tablet-laptop') return [tabletSpec, desktopSpec];
    if (state.presetGroup === 'custom') {
      if (state.customWidth < 640) return [mobileSpec];
      if (state.customWidth < 1024) return [tabletSpec];
      return [desktopSpec];
    }
    return [mobileSpec, tabletSpec, desktopSpec];
  }, [state.canvasViewMode, state.presetGroup, state.customWidth, state.customHeight]);

  const handleSyncedScroll =
    (sourceId: 'desktop' | 'tablet' | 'mobile') =>
    (e: React.UIEvent<HTMLDivElement>) => {
      if (!state.syncedScrolling || isSyncingRef.current) return;
      const source = e.currentTarget;
      const maxScroll = source.scrollHeight - source.clientHeight;
      if (maxScroll <= 0) return;

      const ratio = source.scrollTop / maxScroll;
      isSyncingRef.current = true;

      const targets = [
        { id: 'desktop', ref: desktopScrollRef.current },
        { id: 'tablet', ref: tabletScrollRef.current },
        { id: 'mobile', ref: mobileScrollRef.current },
      ];

      targets.forEach((t) => {
        if (t.id !== sourceId && t.ref) {
          const targetMax = t.ref.scrollHeight - t.ref.clientHeight;
          if (targetMax > 0) {
            t.ref.scrollTop = ratio * targetMax;
          }
        }
      });

      requestAnimationFrame(() => {
        isSyncingRef.current = false;
      });
    };

  const handleExportPng = () => {
    setExportingPng(true);
    try {
      const canvas = document.createElement('canvas');
      const width = 1440;
      const height = 820;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, width, 64);
      ctx.strokeStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(0, 64);
      ctx.lineTo(width, 64);
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('Responsive Viewport & Contrast Audit Snapshot', 28, 39);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px monospace';
      ctx.fillText(
        `${state.targetUrl}  |  WCAG ${contrast.formattedRatio} (${
          contrast.normalAA ? 'AA PASS' : 'AA FAIL'
        })  |  CVD: ${state.colorBlindness}`,
        560,
        38
      );

      const gap = 28;
      const startX = 32;
      let cursorX = startX;
      const frameY = 104;

      visibleFrames.forEach((frame) => {
        const cardW =
          frame.id === 'mobile' ? 250 : frame.id === 'tablet' ? 370 : 660;
        const cardH = 620;

        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(`${frame.title} (${frame.width}×${frame.height})`, cursorX, frameY - 12);

        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cursorX, frameY, cardW, cardH, 16);
        ctx.fill();
        ctx.stroke();

        const innerX = cursorX + 12;
        const innerY = frameY + 28;
        const innerW = cardW - 24;
        const innerH = cardH - 42;
        ctx.fillStyle = state.demoTheme === 'dark' ? '#020617' : '#ffffff';
        ctx.fillRect(innerX, innerY, innerW, innerH);

        ctx.fillStyle = state.bgColor;
        ctx.beginPath();
        ctx.roundRect(innerX + 14, innerY + 20, innerW - 28, 175, 12);
        ctx.fill();

        ctx.fillStyle = state.fgColor;
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('NovaStack.io', innerX + 28, innerY + 56);
        ctx.font = '13px sans-serif';
        ctx.fillText('WCAG Contrast Verified UI', innerX + 28, innerY + 86);

        ctx.fillStyle = state.accentColor;
        ctx.beginPath();
        ctx.roundRect(innerX + 28, innerY + 120, 140, 34, 8);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('Start Consultation', innerX + 42, innerY + 141);

        const cols = frame.id === 'mobile' ? 1 : frame.id === 'tablet' ? 2 : 3;
        const colW = (innerW - 28 - (cols - 1) * 10) / cols;
        for (let c = 0; c < cols; c++) {
          const bx = innerX + 14 + c * (colW + 10);
          ctx.fillStyle = state.demoTheme === 'dark' ? '#1e293b' : '#f1f5f9';
          ctx.beginPath();
          ctx.roundRect(bx, innerY + 215, colW, 130, 8);
          ctx.fill();
        }

        cursorX += cardW + gap;
      });

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, height - 48, width, 48);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '13px monospace';
      const bp = getTailwindBreakpoint(state.customWidth);
      ctx.fillText(
        `Audit completed: ${auditSummary.errors} errors, ${auditSummary.warnings} warnings | ${
          contrast.normalAA ? 'WCAG 2.1 Compliant' : 'WCAG Review Required'
        } | Breakpoint: ${bp.name} (${state.customWidth}px)`,
        28,
        height - 19
      );

      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `viewport-contrast-snapshot-${Date.now()}.png`;
      a.click();
    } finally {
      setTimeout(() => setExportingPng(false), 300);
    }
  };

  const activeBreakpoint = getTailwindBreakpoint(state.customWidth);

  return (
    <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-slate-950">
      <svg className="sr-only" aria-hidden="true">
        <defs>
          <filter id="cvd-protanopia">
            <feColorMatrix
              type="matrix"
              values="0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="cvd-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.625 0.375 0 0 0  0.700 0.300 0 0 0  0 0.300 0.700 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="cvd-tritanopia">
            <feColorMatrix
              type="matrix"
              values="0.950 0.050 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="cvd-achromatopsia">
            <feColorMatrix
              type="matrix"
              values="0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/60 px-4 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                state.useDemoMode ? 'bg-emerald-400' : 'bg-blue-400'
              }`}
            />
            <span className="max-w-[200px] truncate font-mono text-[11px] text-slate-300">
              {state.targetUrl}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setRefreshKey((k) => k + 1)}
            title="Refresh frames"
            className="rounded-lg border border-slate-700/80 bg-slate-900 p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>

          <div
            aria-label="Canvas View Mode"
            className="flex items-center rounded-lg border border-slate-800 bg-slate-950 p-0.5"
          >
            {(
              [
                { id: 'all', icon: Columns3, title: 'All 3 Side-by-Side' },
                { id: 'desktop', icon: Laptop, title: 'Desktop only' },
                { id: 'tablet', icon: Tablet, title: 'Tablet only' },
                { id: 'mobile', icon: Smartphone, title: 'Mobile only' },
              ] as { id: CanvasViewMode; icon: React.ElementType; title: string }[]
            ).map((item) => {
              const Icon = item.icon;
              const active = state.canvasViewMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.title}
                  onClick={() => onUpdateState({ canvasViewMode: item.id })}
                  className={`rounded-md p-1.5 transition ${
                    active
                      ? 'bg-[#2563eb] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-2 py-1">
            <Eye className="h-3.5 w-3.5 text-blue-400" />
            <select
              aria-label="Color Blindness Simulator"
              value={state.colorBlindness}
              onChange={(e) =>
                onUpdateState({ colorBlindness: e.target.value as ColorBlindnessType })
              }
              className="bg-transparent text-xs text-slate-200 outline-none"
            >
              <option value="normal" className="bg-slate-900">
                Normal Vision
              </option>
              <option value="protanopia" className="bg-slate-900">
                Protanopia
              </option>
              <option value="deuteranopia" className="bg-slate-900">
                Deuteranopia
              </option>
              <option value="tritanopia" className="bg-slate-900">
                Tritanopia
              </option>
              <option value="achromatopsia" className="bg-slate-900">
                Achromatopsia
              </option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => onUpdateState({ syncedScrolling: !state.syncedScrolling })}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              state.syncedScrolling
                ? 'border-blue-500/60 bg-blue-600/20 text-blue-300'
                : 'border-slate-700/80 bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            <span>Sync Scroll</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateState({ showGridOverlay: !state.showGridOverlay })}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              state.showGridOverlay
                ? 'border-blue-500/60 bg-blue-600/20 text-blue-300'
                : 'border-slate-700/80 bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" />
            <span>12-Col Grid</span>
          </button>

          <div className="flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900 p-0.5">
            <button
              type="button"
              title="Toggle Light / Dark Demo Mode"
              onClick={() =>
                onUpdateState({
                  demoTheme: state.demoTheme === 'light' ? 'dark' : 'light',
                })
              }
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800"
            >
              {state.demoTheme === 'light' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-blue-400" />
                  <span>Dark</span>
                </>
              )}
            </button>
            <div className="h-4 w-px bg-slate-700" />
            {([100, 125, 150] as TextZoomLevel[]).map((zoom) => (
              <button
                key={zoom}
                type="button"
                onClick={() => onUpdateState({ textZoom: zoom })}
                className={`rounded px-1.5 py-1 font-mono text-[10px] font-semibold ${
                  state.textZoom === zoom
                    ? 'bg-[#2563eb] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {zoom}%
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportPng}
            disabled={exportingPng}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-blue-500/60 hover:bg-slate-800 disabled:opacity-50"
          >
            <Camera className="h-3.5 w-3.5 text-blue-400" />
            <span>{exportingPng ? 'Capturing...' : 'Screenshot PNG'}</span>
          </button>
        </div>
      </div>

      <div className="border-b border-slate-800/80 bg-slate-950 px-4 py-1.5">
        <div className="relative h-6 w-full overflow-hidden rounded border border-slate-800/80 bg-slate-900/50">
          <div className="absolute inset-0 flex">
            {Array.from({ length: 20 }).map((_, idx) => {
              const px = idx * 100;
              const pct = (px / 1920) * 100;
              return (
                <div
                  key={px}
                  style={{ left: `${pct}%` }}
                  className="absolute bottom-0 top-0 border-l border-slate-800"
                >
                  {idx % 2 === 0 && (
                    <span className="ml-1 font-mono text-[9px] text-slate-500">
                      {px}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {TAILWIND_BREAKPOINTS.filter((b) => b.minWidth > 0).map((bp) => {
            const pct = Math.min(97, (bp.minWidth / 1920) * 100);
            const isCurrent = bp.name === activeBreakpoint.name;
            return (
              <div
                key={bp.name}
                style={{ left: `${pct}%` }}
                className="absolute bottom-0 top-0 flex items-end border-l border-blue-500/60"
              >
                <span
                  className={`ml-1 mb-0.5 rounded px-1 font-mono text-[9px] font-bold ${
                    isCurrent
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800/90 text-blue-300'
                  }`}
                >
                  {bp.name} {bp.minWidth}
                </span>
              </div>
            );
          })}

          <div
            style={{ left: `${Math.min(99, (state.customWidth / 1920) * 100)}%` }}
            className="absolute bottom-0 top-0 w-0.5 bg-emerald-400 shadow-[0_0_8px_#34d399]"
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] p-6">
        <div className="flex min-w-max items-start gap-8">
          {visibleFrames.map((spec) => {
            const scrollRef =
              spec.id === 'desktop'
                ? desktopScrollRef
                : spec.id === 'tablet'
                ? tabletScrollRef
                : mobileScrollRef;

            return (
              <DeviceFrame
                key={spec.id}
                spec={spec}
                scalePercent={state.scalePercent}
                targetUrl={state.targetUrl}
                useDemoMode={state.useDemoMode}
                refreshKey={refreshKey}
                fgColor={state.fgColor}
                bgColor={state.bgColor}
                accentColor={state.accentColor}
                demoTheme={state.demoTheme}
                textZoom={state.textZoom}
                colorBlindness={state.colorBlindness}
                showGridOverlay={state.showGridOverlay}
                scrollContainerRef={scrollRef}
                onScrollSync={handleSyncedScroll(spec.id)}
                onFallbackToDemo={onFallbackToDemo}
              />
            );
          })}
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-900/90 px-4 py-2 text-xs text-slate-300">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span>
            Audit completed:{' '}
            <strong className={auditSummary.errors > 0 ? 'text-rose-400' : 'text-emerald-400'}>
              {auditSummary.errors} errors
            </strong>
            ,{' '}
            <strong className="text-amber-400">
              {auditSummary.warnings} warnings
            </strong>
          </span>
          <span className="text-slate-600">|</span>
          <span className={contrast.normalAA ? 'text-emerald-300' : 'text-rose-300'}>
            {contrast.normalAA ? 'WCAG 2.1 Compliant' : 'WCAG Contrast Review Needed'}
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-blue-300">
            Breakpoint: {activeBreakpoint.name} ({state.customWidth}px)
          </span>
        </div>

        <div className="font-mono text-[11px] text-slate-400">
          {state.colorBlindness !== 'normal'
            ? `Simulation: ${state.colorBlindness}`
            : 'Vision: Normal'}{' '}
          • Zoom: {state.textZoom}%
        </div>
      </footer>
    </main>
  );
};
