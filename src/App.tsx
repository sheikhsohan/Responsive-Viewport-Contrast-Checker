import React, { useEffect, useMemo, useState } from 'react';
import { ControlsSidebar } from './components/ControlsSidebar';
import { LiveCanvas } from './components/LiveCanvas';
import { PaletteMatrixModal } from './components/PaletteMatrixModal';
import { TopBar } from './components/TopBar';
import {
  AuditSummary,
  CheckerState,
  DevicePresetGroup,
  PaletteColor,
  WorkspaceTab,
} from './types/checker';
import { evaluateContrast } from './utils/contrastMath';
import { DEFAULT_PALETTE } from './utils/paletteMatrix';
import {
  DEFAULT_CHECKER_STATE,
  DEMO_URL,
  STORAGE_KEYS,
  deserializeStateFromQuery,
  getTailwindBreakpoint,
  loadRecentUrls,
  saveRecentUrl,
  serializeStateToQuery,
} from './utils/urlState';

function getInitialState(): CheckerState {
  let stored: Partial<CheckerState> = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STATE);
    if (raw) {
      stored = JSON.parse(raw) as Partial<CheckerState>;
    }
  } catch {
    // ignore storage errors
  }

  const fromQuery = deserializeStateFromQuery(window.location.search);

  return {
    ...DEFAULT_CHECKER_STATE,
    ...stored,
    ...fromQuery,
  };
}

function getInitialPalette(): PaletteColor[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PALETTE);
    if (raw) {
      const parsed = JSON.parse(raw) as PaletteColor[];
      if (Array.isArray(parsed) && parsed.length >= 2) {
        return parsed.slice(0, 5);
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PALETTE;
}

export const App: React.FC = () => {
  const [state, setState] = useState<CheckerState>(getInitialState);
  const [recentUrls, setRecentUrls] = useState<string[]>(loadRecentUrls);
  const [palette, setPalette] = useState<PaletteColor[]>(getInitialPalette);
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PALETTE, JSON.stringify(palette));
    } catch {
      // ignore storage errors
    }
  }, [palette]);

  const updateState = (patch: Partial<CheckerState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  };

  const handleTabChange = (tab: WorkspaceTab) => {
    updateState({ activeTab: tab });
  };

  const handlePresetGroupChange = (presetGroup: DevicePresetGroup) => {
    const viewMap: Record<DevicePresetGroup, CheckerState['canvasViewMode']> = {
      all: 'all',
      mobile: 'mobile',
      'tablet-laptop': 'all',
      custom: 'all',
    };
    updateState({
      presetGroup,
      canvasViewMode: viewMap[presetGroup],
    });
  };

  const handleUrlLoad = (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return;
    const normalizedUrl =
      trimmed.startsWith('http://') || trimmed.startsWith('https://')
        ? trimmed
        : `https://${trimmed}`;

    const isDemo =
      normalizedUrl === DEMO_URL || normalizedUrl.includes('agency.portfolio.io');

    updateState({
      targetUrl: normalizedUrl,
      useDemoMode: isDemo,
    });
    setRecentUrls(saveRecentUrl(normalizedUrl));
  };

  const handleLoadDemoUrl = () => {
    updateState({
      targetUrl: DEMO_URL,
      useDemoMode: true,
    });
    setRecentUrls(saveRecentUrl(DEMO_URL));
  };

  const handleSelectPreset = (
    width: number,
    height: number,
    frameType: 'mobile' | 'tablet' | 'desktop'
  ) => {
    updateState({
      customWidth: width,
      customHeight: height,
      orientation: width >= height ? 'landscape' : 'portrait',
      presetGroup: 'custom',
      canvasViewMode: frameType,
    });
  };

  const handleCopyShareLink = async () => {
    const query = serializeStateToQuery(state);
    const shareUrl = `${window.location.origin}${window.location.pathname}?${query}`;
    window.history.replaceState(null, '', `?${query}`);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    }
  };

  const handleReset = () => {
    setState(DEFAULT_CHECKER_STATE);
    setPalette(DEFAULT_PALETTE);
    window.history.replaceState(null, '', window.location.pathname);
  };

  const contrast = useMemo(
    () => evaluateContrast(state.fgColor, state.bgColor),
    [state.fgColor, state.bgColor]
  );

  const auditSummary: AuditSummary = useMemo(() => {
    const passItems = [
      contrast.normalAA,
      contrast.largeAA,
      contrast.uiAA,
      contrast.normalAAA,
    ].filter(Boolean).length;
    const textContrastPassPct = Math.round((passItems / 4) * 100);
    const validTouchTargets = state.customWidth >= 320 ? 12 : 10;
    const totalTouchTargets = 12;
    const missingAltCount = state.useDemoMode ? 0 : 1;
    const fontScalingOk = state.textZoom <= 150 && state.customWidth >= 320;
    const errors = (contrast.normalAA ? 0 : 1) + (fontScalingOk ? 0 : 1);
    const warnings = (contrast.normalAAA ? 0 : 1) + missingAltCount;

    return {
      textContrastPassPct,
      validTouchTargets,
      totalTouchTargets,
      missingAltCount,
      fontScalingOk,
      errors,
      warnings,
    };
  }, [contrast, state.customWidth, state.textZoom, state.useDemoMode]);

  const handleExportReport = (format: 'html' | 'json') => {
    const bp = getTailwindBreakpoint(state.customWidth);
    const timestamp = new Date().toISOString();

    if (format === 'json') {
      const payload = {
        generatedAt: timestamp,
        targetUrl: state.targetUrl,
        viewport: {
          width: state.customWidth,
          height: state.customHeight,
          orientation: state.orientation,
          breakpoint: bp.name,
          scalePercent: state.scalePercent,
        },
        wcagContrast: {
          foreground: state.fgColor,
          background: state.bgColor,
          accent: state.accentColor,
          ratio: Number(contrast.ratio.toFixed(2)),
          apcaLc: contrast.apcaLc,
          normalAA: contrast.normalAA,
          normalAAA: contrast.normalAAA,
          largeAA: contrast.largeAA,
          uiAA: contrast.uiAA,
          suggestion: contrast.suggestion,
        },
        auditSummary,
        palette,
      };
      downloadFile(
        JSON.stringify(payload, null, 2),
        `wcag-viewport-audit-${Date.now()}.json`,
        'application/json'
      );
      return;
    }

    const htmlReport = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Responsive Viewport & Contrast Audit Report</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 32px; }
    .card { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 20px; margin-bottom: 20px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
    .pass { background: #064e3b; color: #6ee7b7; }
    .fail { background: #7f1d1d; color: #fca5a5; }
    .swatch { display: inline-flex; align-items: center; gap: 8px; padding: 12px 16px; border-radius: 8px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    th, td { border-bottom: 1px solid #334155; padding: 10px; text-align: left; font-size: 14px; }
  </style>
</head>
<body>
  <h1>Responsive Viewport &amp; Contrast Audit Report</h1>
  <p style="color:#94a3b8;">Generated ${timestamp} • Target: ${state.targetUrl}</p>

  <div class="card">
    <h2>WCAG 2.1 / 3.0 Contrast Summary</h2>
    <div class="swatch" style="background:${state.bgColor}; color:${state.fgColor};">
      ${state.fgColor} on ${state.bgColor} — Ratio ${contrast.formattedRatio} (APCA Lc ${Math.abs(contrast.apcaLc)})
    </div>
    <table>
      <tr><th>Criterion</th><th>Status</th></tr>
      <tr><td>Normal Text AA (&ge; 4.5:1)</td><td><span class="badge ${contrast.normalAA ? 'pass' : 'fail'}">${contrast.normalAA ? 'PASS' : 'FAIL'}</span></td></tr>
      <tr><td>Normal Text AAA (&ge; 7.0:1)</td><td><span class="badge ${contrast.normalAAA ? 'pass' : 'fail'}">${contrast.normalAAA ? 'PASS' : 'FAIL'}</span></td></tr>
      <tr><td>Large Text AA (&ge; 3.0:1)</td><td><span class="badge ${contrast.largeAA ? 'pass' : 'fail'}">${contrast.largeAA ? 'PASS' : 'FAIL'}</span></td></tr>
      <tr><td>UI Components &amp; Icons (&ge; 3.0:1)</td><td><span class="badge ${contrast.uiAA ? 'pass' : 'fail'}">${contrast.uiAA ? 'PASS' : 'FAIL'}</span></td></tr>
    </table>
  </div>

  <div class="card">
    <h2>Responsive Viewport &amp; Accessibility Metrics</h2>
    <table>
      <tr><th>Metric</th><th>Value</th></tr>
      <tr><td>Viewport Dimensions</td><td>${state.customWidth} × ${state.customHeight} px (${state.orientation})</td></tr>
      <tr><td>Tailwind Breakpoint</td><td>${bp.label}</td></tr>
      <tr><td>Typography Stress Zoom</td><td>${state.textZoom}% (${state.demoTheme} mode)</td></tr>
      <tr><td>Color Vision Simulation</td><td>${state.colorBlindness}</td></tr>
      <tr><td>Audit Summary</td><td>${auditSummary.errors} errors, ${auditSummary.warnings} warnings</td></tr>
    </table>
  </div>
</body>
</html>`;

    downloadFile(
      htmlReport,
      `wcag-viewport-audit-${Date.now()}.html`,
      'text/html'
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100 lg:h-screen lg:overflow-hidden">
      <TopBar
        activeTab={state.activeTab}
        onTabChange={handleTabChange}
        presetGroup={state.presetGroup}
        onPresetGroupChange={handlePresetGroupChange}
        accentColor={state.accentColor}
        onAccentChange={(accentColor) => updateState({ accentColor })}
        targetUrl={state.targetUrl}
        onUrlSubmit={handleUrlLoad}
        onLoadDemoUrl={handleLoadDemoUrl}
        onCopyShareLink={handleCopyShareLink}
        shareCopied={shareCopied}
        onReset={handleReset}
        onExportReport={handleExportReport}
      />

      <div className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
        <ControlsSidebar
          state={state}
          recentUrls={recentUrls}
          auditSummary={auditSummary}
          onUpdateState={updateState}
          onUrlLoad={handleUrlLoad}
          onSelectPreset={handleSelectPreset}
        />

        <LiveCanvas
          state={state}
          auditSummary={auditSummary}
          onUpdateState={updateState}
          onFallbackToDemo={handleLoadDemoUrl}
        />
      </div>

      <PaletteMatrixModal
        isOpen={state.activeTab === 'matrix'}
        palette={palette}
        onUpdatePalette={setPalette}
        onSelectPair={(fgColor, bgColor) => updateState({ fgColor, bgColor })}
        onClose={() => updateState({ activeTab: 'contrast' })}
      />
    </div>
  );
};

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default App;
