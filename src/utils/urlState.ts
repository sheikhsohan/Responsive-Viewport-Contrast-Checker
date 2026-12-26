import {
  CanvasViewMode,
  CheckerState,
  ColorBlindnessType,
  DemoThemeMode,
  DevicePreset,
  DevicePresetGroup,
  Orientation,
  TailwindBreakpoint,
  TextZoomLevel,
  WorkspaceTab,
} from '../types/checker';
import { normalizeHex } from './contrastMath';

export const DEMO_URL = 'https://agency.portfolio.io';

export const STORAGE_KEYS = {
  STATE: 'rvcc_checker_state_v1',
  RECENT_URLS: 'rvcc_recent_urls_v1',
  PALETTE: 'rvcc_palette_matrix_v1',
} as const;

export const DEVICE_PRESETS: DevicePreset[] = [
  {
    id: 'iphone-14',
    name: 'Mobile — iPhone 14',
    category: 'Mobile',
    width: 390,
    height: 844,
    frameType: 'mobile',
  },
  {
    id: 'android-std',
    name: 'Mobile — Android',
    category: 'Mobile',
    width: 360,
    height: 800,
    frameType: 'mobile',
  },
  {
    id: 'ipad-air',
    name: 'Tablet — iPad Air',
    category: 'Tablet',
    width: 820,
    height: 1180,
    frameType: 'tablet',
  },
  {
    id: 'ipad-mini',
    name: 'Tablet — iPad Mini',
    category: 'Tablet',
    width: 768,
    height: 1024,
    frameType: 'tablet',
  },
  {
    id: 'macbook-air',
    name: 'Laptop — MacBook Air',
    category: 'Laptop',
    width: 1280,
    height: 800,
    frameType: 'desktop',
  },
  {
    id: 'desktop-std',
    name: 'Desktop — Standard',
    category: 'Desktop',
    width: 1920,
    height: 1080,
    frameType: 'desktop',
  },
];

export const TAILWIND_BREAKPOINTS: {
  name: TailwindBreakpoint;
  minWidth: number;
  label: string;
}[] = [
  { name: 'xs', minWidth: 0, label: 'xs (<640px)' },
  { name: 'sm', minWidth: 640, label: 'sm: 640px' },
  { name: 'md', minWidth: 768, label: 'md: 768px' },
  { name: 'lg', minWidth: 1024, label: 'lg: 1024px' },
  { name: 'xl', minWidth: 1280, label: 'xl: 1280px' },
  { name: '2xl', minWidth: 1536, label: '2xl: 1536px' },
];

export function getTailwindBreakpoint(width: number): {
  name: TailwindBreakpoint;
  minWidth: number;
  label: string;
} {
  if (width >= 1536) return TAILWIND_BREAKPOINTS[5];
  if (width >= 1280) return TAILWIND_BREAKPOINTS[4];
  if (width >= 1024) return TAILWIND_BREAKPOINTS[3];
  if (width >= 768) return TAILWIND_BREAKPOINTS[2];
  if (width >= 640) return TAILWIND_BREAKPOINTS[1];
  return TAILWIND_BREAKPOINTS[0];
}

export const DEFAULT_CHECKER_STATE: CheckerState = {
  activeTab: 'viewport',
  presetGroup: 'all',
  canvasViewMode: 'all',
  targetUrl: DEMO_URL,
  useDemoMode: true,
  fgColor: '#FFFFFF',
  bgColor: '#2563EB',
  accentColor: '#38BDF8',
  customWidth: 1280,
  customHeight: 800,
  orientation: 'landscape',
  scalePercent: 100,
  colorBlindness: 'normal',
  syncedScrolling: true,
  showGridOverlay: false,
  demoTheme: 'light',
  textZoom: 100,
};

export function serializeStateToQuery(state: CheckerState): string {
  const params = new URLSearchParams();
  params.set('fg', state.fgColor.replace('#', '').toLowerCase());
  params.set('bg', state.bgColor.replace('#', '').toLowerCase());
  params.set('accent', state.accentColor.replace('#', '').toLowerCase());
  params.set('w', String(state.customWidth));
  params.set('h', String(state.customHeight));
  params.set('ori', state.orientation);
  params.set('scale', String(state.scalePercent));
  params.set('cb', state.colorBlindness);
  params.set('view', state.canvasViewMode);
  params.set('preset', state.presetGroup);
  params.set('tab', state.activeTab);
  params.set('theme', state.demoTheme);
  params.set('zoom', String(state.textZoom));
  params.set('grid', state.showGridOverlay ? '1' : '0');
  params.set('sync', state.syncedScrolling ? '1' : '0');
  params.set('demo', state.useDemoMode ? '1' : '0');
  params.set('url', state.targetUrl);
  return params.toString();
}

export function deserializeStateFromQuery(search: string): Partial<CheckerState> {
  if (!search) return {};
  const params = new URLSearchParams(search);
  const parsed: Partial<CheckerState> = {};

  const fg = params.get('fg');
  if (fg) {
    const norm = normalizeHex(fg);
    if (norm) parsed.fgColor = norm;
  }

  const bg = params.get('bg');
  if (bg) {
    const norm = normalizeHex(bg);
    if (norm) parsed.bgColor = norm;
  }

  const accent = params.get('accent');
  if (accent) {
    const norm = normalizeHex(accent);
    if (norm) parsed.accentColor = norm;
  }

  const w = Number(params.get('w'));
  if (!Number.isNaN(w) && w >= 240 && w <= 3840) {
    parsed.customWidth = Math.round(w);
  }

  const h = Number(params.get('h'));
  if (!Number.isNaN(h) && h >= 240 && h <= 2400) {
    parsed.customHeight = Math.round(h);
  }

  const ori = params.get('ori');
  if (ori === 'portrait' || ori === 'landscape') {
    parsed.orientation = ori as Orientation;
  }

  const scale = Number(params.get('scale'));
  if (!Number.isNaN(scale) && scale >= 25 && scale <= 100) {
    parsed.scalePercent = Math.round(scale);
  }

  const cb = params.get('cb');
  if (
    cb === 'normal' ||
    cb === 'protanopia' ||
    cb === 'deuteranopia' ||
    cb === 'tritanopia' ||
    cb === 'achromatopsia'
  ) {
    parsed.colorBlindness = cb as ColorBlindnessType;
  }

  const view = params.get('view');
  if (view === 'all' || view === 'desktop' || view === 'tablet' || view === 'mobile') {
    parsed.canvasViewMode = view as CanvasViewMode;
  }

  const preset = params.get('preset');
  if (
    preset === 'all' ||
    preset === 'mobile' ||
    preset === 'tablet-laptop' ||
    preset === 'custom'
  ) {
    parsed.presetGroup = preset as DevicePresetGroup;
  }

  const tab = params.get('tab');
  if (tab === 'viewport' || tab === 'contrast' || tab === 'matrix') {
    parsed.activeTab = tab as WorkspaceTab;
  }

  const theme = params.get('theme');
  if (theme === 'light' || theme === 'dark') {
    parsed.demoTheme = theme as DemoThemeMode;
  }

  const zoom = Number(params.get('zoom'));
  if (zoom === 100 || zoom === 125 || zoom === 150) {
    parsed.textZoom = zoom as TextZoomLevel;
  }

  const grid = params.get('grid');
  if (grid === '1' || grid === '0') {
    parsed.showGridOverlay = grid === '1';
  }

  const sync = params.get('sync');
  if (sync === '1' || sync === '0') {
    parsed.syncedScrolling = sync === '1';
  }

  const demo = params.get('demo');
  if (demo === '1' || demo === '0') {
    parsed.useDemoMode = demo === '1';
  }

  const url = params.get('url');
  if (url) {
    parsed.targetUrl = url;
  }

  return parsed;
}

export function loadRecentUrls(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECENT_URLS);
    if (!raw) return [DEMO_URL];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.filter((u): u is string => typeof u === 'string').slice(0, 5);
    }
  } catch {
    // ignore storage errors
  }
  return [DEMO_URL];
}

export function saveRecentUrl(url: string): string[] {
  const cleaned = url.trim();
  if (!cleaned) return loadRecentUrls();
  const current = loadRecentUrls().filter((u) => u !== cleaned);
  const next = [cleaned, ...current].slice(0, 5);
  try {
    localStorage.setItem(STORAGE_KEYS.RECENT_URLS, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}
