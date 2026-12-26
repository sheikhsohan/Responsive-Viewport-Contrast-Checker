export type WorkspaceTab = 'viewport' | 'contrast' | 'matrix';

export type DevicePresetGroup = 'all' | 'mobile' | 'tablet-laptop' | 'custom';

export type CanvasViewMode = 'all' | 'desktop' | 'tablet' | 'mobile';

export type ColorBlindnessType =
  | 'normal'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'achromatopsia';

export type DemoThemeMode = 'light' | 'dark';

export type TextZoomLevel = 100 | 125 | 150;

export type Orientation = 'portrait' | 'landscape';

export type TailwindBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export interface DevicePreset {
  id: string;
  name: string;
  category: 'Mobile' | 'Tablet' | 'Laptop' | 'Desktop';
  width: number;
  height: number;
  frameType: 'mobile' | 'tablet' | 'desktop';
}

export interface PaletteColor {
  id: string;
  label: string;
  hex: string;
}

export interface ContrastSuggestion {
  hex: string;
  target: 'fg' | 'bg';
  ratio: number;
}

export interface ContrastResult {
  ratio: number;
  formattedRatio: string;
  apcaLc: number;
  normalAA: boolean;
  normalAAA: boolean;
  largeAA: boolean;
  largeAAA: boolean;
  uiAA: boolean;
  suggestion: ContrastSuggestion | null;
}

export interface AuditSummary {
  textContrastPassPct: number;
  validTouchTargets: number;
  totalTouchTargets: number;
  missingAltCount: number;
  fontScalingOk: boolean;
  errors: number;
  warnings: number;
}

export interface CheckerState {
  activeTab: WorkspaceTab;
  presetGroup: DevicePresetGroup;
  canvasViewMode: CanvasViewMode;
  targetUrl: string;
  useDemoMode: boolean;
  fgColor: string;
  bgColor: string;
  accentColor: string;
  customWidth: number;
  customHeight: number;
  orientation: Orientation;
  scalePercent: number;
  colorBlindness: ColorBlindnessType;
  syncedScrolling: boolean;
  showGridOverlay: boolean;
  demoTheme: DemoThemeMode;
  textZoom: TextZoomLevel;
}
