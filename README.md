<div align="center">

# 📱 Responsive Viewport & Contrast Checker

**A client-side WCAG 2.1 / 3.0 Contrast Auditor & Multi-Device Responsive Testing Studio for Web Developers, UI/UX Designers, and IT Agencies.**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![WCAG](https://img.shields.io/badge/WCAG-2.1_%2F_3.0-10B981?style=for-the-badge)](https://www.w3.org/WAI/standards-guidelines/wcag/)

[Features](#-key-features) • [Tech Stack](#-tech-stack) • [Project Structure](#-project-structure) • [Quick Start](#-quick-start) • [Developer](#-developer)

</div>

---

## ✨ Key Features

### 🎨 Color Contrast Tester (WCAG 2.1 & 3.0 APCA)
- **Official W3C Luminance Math:** Real-time contrast ratio calculation (`0.2126 * R + 0.7152 * G + 0.0722 * B` with sRGB linearization) plus informational **WCAG 3.0 APCA (`Lc`)** scoring.
- **Full HEX Validation:** Supports `#RGB` and `#RRGGBB` inputs with live color pickers, one-click color swap, and graceful inline validation.
- **Live Criteria Badges:** Instant `PASS` / `FAIL` evaluation for Normal Text (`AA ≥ 4.5:1`, `AAA ≥ 7.0:1`), Large Text (`AA ≥ 3.0:1`, `AAA ≥ 4.5:1`), and UI Components & Icons (`≥ 3.0:1`).
- **Smart Auto-Suggestion:** Automatically computes the nearest accessible AA alternative color with one-click **Apply** and **Copy to Clipboard**.

### 📐 Multi-Device Responsive Viewport Studio
- **Side-by-Side Device Frames:** Realistic **iPhone 14 (`390×844`)**, **iPad Air (`820×1180`)**, and **MacBook Browser (`1280×800`)** frames with live dimension tags, scale indicators, and WCAG status badges.
- **Interactive IT Agency Demo Fallback:** Built-in responsive landing page (`https://agency.portfolio.io`) that adapts its layout, palette, light/dark mode, and text zoom in real time—plus instant fallback for external sites blocked by `X-Frame-Options`.
- **Tailwind Breakpoint Ruler:** Live horizontal pixel ruler highlighting `xs`, `sm (640px)`, `md (768px)`, `lg (1024px)`, `xl (1280px)`, and `2xl (1536px)`.
- **Quick Device Presets & Controls:** Custom `W × H` inputs, Portrait/Landscape orientation swap, `25%–100%` scale slider, and recent URL history (`localStorage`).

### 🔬 Accessibility & Visual Simulation Tools
- **Color Blindness Simulator:** Pure client-side SVG `<feColorMatrix>` filters for **Protanopia**, **Deuteranopia**, **Tritanopia**, and **Achromatopsia**.
- **Typography Stress Testing:** Toggle **Light / Dark Demo Mode** and test text scaling at **100% | 125% | 150%**.
- **Synced Proportional Scrolling & 12-Col Grid:** Scroll the Desktop frame to proportionally scroll Tablet and Mobile frames, and overlay a 12-column responsive guide grid.
- **Brand Palette Contrast Matrix:** Add/edit up to 5 brand tokens and inspect every foreground/background pair in an interactive `N × N` matrix.

### 🔗 Persistence, Sharing & Export
- **URL Query Serialization:** Share exact workspace configurations (`fg`, `bg`, `w`, `h`, `cb`, `zoom`, etc.) via **Copy Share Link**.
- **Zero-Backend Storage:** Automatically saves state, palette colors, and the last 5 tested URLs in `localStorage`.
- **One-Click Exports:** Export a **PNG multi-device snapshot**, a styled **HTML Audit Report**, or structured **JSON Audit Data**.

---

## 🛠 Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | React 19 (Functional Components & Hooks) |
| **Language** | TypeScript (Strict Mode) |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) |
| **Icons** | Lucide React |
| **Build Tool** | Vite 6 |
| **Architecture** | 100% Client-Side (No Backend Required) |

---

## 📁 Project Structure

```text
src/
├── types/
│   └── checker.ts               # Strict TypeScript interfaces & state types
├── utils/
│   ├── contrastMath.ts          # W3C WCAG 2.1 luminance, APCA Lc & AA auto-suggester
│   ├── paletteMatrix.ts         # N×N brand palette contrast matrix evaluator
│   └── urlState.ts              # URL query serialization, presets & localStorage helpers
├── components/
│   ├── TopBar.tsx               # Fixed top navigation, presets, URL bar & report export
│   ├── ControlsSidebar.tsx      # WCAG contrast tester, viewport settings & audit summary
│   ├── LiveCanvas.tsx           # Breakpoint ruler, CVD filters, toolbar & PNG export
│   ├── DeviceFrame.tsx          # Hardware bezels, synced scroll & iframe/demo switcher
│   ├── DemoAgencySite.tsx       # Built-in responsive IT Agency interactive demo
│   └── PaletteMatrixModal.tsx   # Up to 5-color interactive contrast matrix modal
├── App.tsx                      # Root workspace state, persistence & report generation
├── main.tsx                     # Application entry point
└── index.css                    # Tailwind CSS v4 base configuration
```

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser.

### 3. Type-Check & Build for Production
```bash
npm run build
npm run preview
```

---

## 🔗 URL Query Parameters

You can pre-configure the workspace directly via URL query parameters:

| Parameter | Example | Description |
| :--- | :--- | :--- |
| `fg` | `ffffff` | Foreground HEX color (without `#`) |
| `bg` | `2563eb` | Background HEX color (without `#`) |
| `w` / `h` | `390` / `844` | Custom viewport width & height (`px`) |
| `cb` | `protanopia` | Color vision simulation mode |
| `zoom` | `125` | Typography stress zoom (`100`, `125`, `150`) |
| `theme` | `dark` | Demo site theme (`light` or `dark`) |

Example:
```text
?fg=ffffff&bg=2563eb&w=390&h=844&cb=normal
```

---

## 👨‍💻 Developer

<div align="left">

**Md Hadiuzzaman (Sohan)**  
🌐 Portfolio: **[hadiuzzamansohan.pages.dev](https://hadiuzzamansohan.pages.dev)**

[![Portfolio](https://img.shields.io/badge/Visit_Portfolio-hadiuzzamansohan.pages.dev-2563EB?style=for-the-badge&logo=cloudflarepages&logoColor=white)](https://hadiuzzamansohan.pages.dev)

</div>

---

<div align="center">
<sub>Built with precision for accessible, responsive web craftsmanship.</sub>
</div>