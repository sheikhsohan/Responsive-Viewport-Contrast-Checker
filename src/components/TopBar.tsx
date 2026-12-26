import React, { useEffect, useState } from 'react';
import {
  Check,
  Download,
  FileCode2,
  FileJson,
  Globe,
  Layers,
  Link2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { DevicePresetGroup, WorkspaceTab } from '../types/checker';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  presetGroup: DevicePresetGroup;
  onPresetGroupChange: (group: DevicePresetGroup) => void;
  accentColor: string;
  onAccentChange: (hex: string) => void;
  targetUrl: string;
  onUrlSubmit: (url: string) => void;
  onLoadDemoUrl: () => void;
  onCopyShareLink: () => void;
  shareCopied: boolean;
  onReset: () => void;
  onExportReport: (format: 'html' | 'json') => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onTabChange,
  presetGroup,
  onPresetGroupChange,
  accentColor,
  onAccentChange,
  targetUrl,
  onUrlSubmit,
  onLoadDemoUrl,
  onCopyShareLink,
  shareCopied,
  onReset,
  onExportReport,
}) => {
  const [urlDraft, setUrlDraft] = useState(targetUrl);
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    setUrlDraft(targetUrl);
  }, [targetUrl]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUrlSubmit(urlDraft);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20 text-blue-400 ring-1 ring-blue-500/40">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-slate-100 sm:text-base">
                Responsive Viewport &amp; Contrast Checker
              </h1>
              <p className="hidden text-[11px] text-slate-400 xl:block">
                WCAG 2.1 / 3.0 Audit &amp; Multi-Device Studio
              </p>
            </div>
          </div>

          <nav
            aria-label="Workspace Mode"
            className="flex items-center rounded-lg border border-slate-800 bg-slate-900 p-0.5"
          >
            {(
              [
                { id: 'viewport', label: 'Viewport Tester' },
                { id: 'contrast', label: 'Contrast Checker (WCAG)' },
                { id: 'matrix', label: 'Palette Matrix' },
              ] as { id: WorkspaceTab; label: string }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#2563eb] text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-center gap-2 xl:max-w-2xl">
          <select
            aria-label="Device Preset Group"
            value={presetGroup}
            onChange={(e) => onPresetGroupChange(e.target.value as DevicePresetGroup)}
            className="rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 outline-none transition focus:border-blue-500"
          >
            <option value="all">Mobile, Tablet &amp; Desktop</option>
            <option value="mobile">Mobile Only</option>
            <option value="tablet-laptop">Tablet &amp; Laptop</option>
            <option value="custom">Custom</option>
          </select>

          <label
            title={`Accent Color (${accentColor})`}
            className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900 transition hover:border-slate-600"
          >
            <span
              className="h-4 w-4 rounded-full ring-2 ring-white/20"
              style={{ backgroundColor: accentColor }}
            />
            <input
              type="color"
              aria-label="Accent Color Picker"
              value={accentColor}
              onChange={(e) => onAccentChange(e.target.value.toUpperCase())}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={onLoadDemoUrl}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-blue-300 transition hover:border-blue-500/60 hover:bg-slate-800"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span>Load Demo URL</span>
          </button>

          <form onSubmit={handleSubmit} className="relative min-w-[200px] flex-1">
            <Globe className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              aria-label="Target URL"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="https://agency.portfolio.io"
              className="w-full rounded-lg border border-slate-700/80 bg-slate-900 py-1.5 pl-8 pr-14 text-xs text-slate-100 placeholder-slate-500 outline-none transition focus:border-blue-500"
            />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-200 hover:bg-slate-700"
            >
              Go
            </button>
          </form>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCopyShareLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
          >
            {shareCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5 text-slate-400" />
                <span className="hidden sm:inline">Copy Share Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Reset all settings"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
            <span className="hidden md:inline">Reset</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setExportOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-500"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Audit Report</span>
            </button>

            {exportOpen && (
              <div
                onMouseLeave={() => setExportOpen(false)}
                className="absolute right-0 mt-1.5 w-48 rounded-lg border border-slate-700 bg-slate-900 p-1 shadow-xl"
              >
                <button
                  type="button"
                  onClick={() => {
                    onExportReport('html');
                    setExportOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-slate-800"
                >
                  <FileCode2 className="h-3.5 w-3.5 text-blue-400" />
                  <span>Download HTML Report</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onExportReport('json');
                    setExportOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-slate-200 hover:bg-slate-800"
                >
                  <FileJson className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Download JSON Data</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
