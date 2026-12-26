import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ExternalLink, Laptop, Smartphone, Tablet } from 'lucide-react';
import { ColorBlindnessType, DemoThemeMode, TextZoomLevel } from '../types/checker';
import { evaluateContrast } from '../utils/contrastMath';
import { DemoAgencySite } from './DemoAgencySite';

export interface DeviceFrameSpec {
  id: 'mobile' | 'tablet' | 'desktop';
  title: string;
  width: number;
  height: number;
}

interface DeviceFrameProps {
  spec: DeviceFrameSpec;
  scalePercent: number;
  targetUrl: string;
  useDemoMode: boolean;
  refreshKey: number;
  fgColor: string;
  bgColor: string;
  accentColor: string;
  demoTheme: DemoThemeMode;
  textZoom: TextZoomLevel;
  colorBlindness: ColorBlindnessType;
  showGridOverlay: boolean;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  onScrollSync?: (e: React.UIEvent<HTMLDivElement>) => void;
  onFallbackToDemo: () => void;
}

export const DeviceFrame: React.FC<DeviceFrameProps> = ({
  spec,
  scalePercent,
  targetUrl,
  useDemoMode,
  refreshKey,
  fgColor,
  bgColor,
  accentColor,
  demoTheme,
  textZoom,
  colorBlindness,
  showGridOverlay,
  scrollContainerRef,
  onScrollSync,
  onFallbackToDemo,
}) => {
  const [iframeFailed, setIframeFailed] = useState(false);

  useEffect(() => {
    setIframeFailed(false);
  }, [targetUrl, useDemoMode, refreshKey]);

  const contrast = evaluateContrast(fgColor, bgColor);

  const baseFit =
    spec.id === 'desktop' ? 0.52 : spec.id === 'tablet' ? 0.48 : 0.68;
  const effectiveScale = Number(((baseFit * scalePercent) / 100).toFixed(3));
  const scaledWidth = Math.round(spec.width * effectiveScale);
  const scaledHeight = Math.round(spec.height * effectiveScale);

  const filterStyle =
    colorBlindness !== 'normal' ? `url(#cvd-${colorBlindness})` : undefined;

  const FrameIcon =
    spec.id === 'mobile' ? Smartphone : spec.id === 'tablet' ? Tablet : Laptop;

  return (
    <div className="flex shrink-0 flex-col items-start">
      <div className="mb-2 flex w-full flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-1.5">
          <FrameIcon className="h-3.5 w-3.5 text-blue-400" />
          <span className="text-xs font-semibold text-slate-200">{spec.title}</span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
            {spec.width} × {spec.height} px
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
              contrast.normalAA
                ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                : 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30'
            }`}
          >
            {contrast.normalAA ? (
              <CheckCircle2 className="h-2.5 w-2.5" />
            ) : (
              <AlertCircle className="h-2.5 w-2.5" />
            )}
            {contrast.normalAA ? 'WCAG AA Pass' : 'WCAG AA Fail'}
          </span>

          <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 ring-1 ring-slate-800">
            Scale {scalePercent}%
          </span>
        </div>
      </div>

      <div
        className={`relative overflow-hidden border border-slate-700/90 bg-slate-900 shadow-2xl ${
          spec.id === 'mobile'
            ? 'rounded-[28px] p-2.5'
            : spec.id === 'tablet'
            ? 'rounded-[22px] p-3'
            : 'rounded-xl p-2'
        }`}
      >
        {spec.id === 'mobile' && (
          <div className="mb-1.5 flex items-center justify-center">
            <div className="h-3 w-20 rounded-full bg-slate-950 ring-1 ring-slate-800" />
          </div>
        )}
        {spec.id === 'tablet' && (
          <div className="mb-1.5 flex items-center justify-center">
            <div className="h-2 w-2 rounded-full bg-slate-700" />
          </div>
        )}
        {spec.id === 'desktop' && (
          <div className="mb-1.5 flex items-center gap-2 rounded-t-md bg-slate-950 px-2.5 py-1.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
            </div>
            <div className="flex-1 truncate rounded bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-400">
              {useDemoMode ? 'https://agency.portfolio.io (Interactive Demo)' : targetUrl}
            </div>
          </div>
        )}

        <div
          className="relative overflow-hidden rounded-lg bg-white"
          style={{
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
            filter: filterStyle,
          }}
        >
          <div
            ref={scrollContainerRef}
            onScroll={onScrollSync}
            className="origin-top-left overflow-y-auto overflow-x-hidden"
            style={{
              width: `${spec.width}px`,
              height: `${spec.height}px`,
              transform: `scale(${effectiveScale})`,
            }}
          >
            {useDemoMode || iframeFailed ? (
              <DemoAgencySite
                key={`${spec.id}-${refreshKey}`}
                viewportWidth={spec.width}
                fgColor={fgColor}
                bgColor={bgColor}
                accentColor={accentColor}
                demoTheme={demoTheme}
                textZoom={textZoom}
              />
            ) : (
              <div className="relative h-full w-full">
                <iframe
                  key={`${targetUrl}-${refreshKey}`}
                  src={targetUrl}
                  title={`${spec.title} Live Preview`}
                  sandbox="allow-scripts allow-same-origin allow-forms"
                  onError={() => setIframeFailed(true)}
                  className="h-full w-full border-0 bg-white"
                />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs text-slate-200 shadow-lg backdrop-blur">
                  <span className="flex items-center gap-1.5 truncate">
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                    <span className="truncate">
                      Site blank due to X-Frame-Options?
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={onFallbackToDemo}
                    className="shrink-0 rounded bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-500"
                  >
                    Use Agency Demo
                  </button>
                </div>
              </div>
            )}
          </div>

          {showGridOverlay && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 grid grid-cols-12 gap-1.5 px-2"
            >
              {Array.from({ length: 12 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-full border-x border-blue-500/30 bg-blue-500/15"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
