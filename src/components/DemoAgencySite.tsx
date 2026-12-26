import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Layers,
  Menu,
  Shield,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { DemoThemeMode, TextZoomLevel } from '../types/checker';

interface DemoAgencySiteProps {
  viewportWidth: number;
  fgColor: string;
  bgColor: string;
  accentColor: string;
  demoTheme: DemoThemeMode;
  textZoom: TextZoomLevel;
}

export const DemoAgencySite: React.FC<DemoAgencySiteProps> = ({
  viewportWidth,
  fgColor,
  bgColor,
  accentColor,
  demoTheme,
  textZoom,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState('');

  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;
  const isDark = demoTheme === 'dark';
  const zoomFactor = textZoom / 100;

  const surfaceClass = isDark
    ? 'bg-slate-950 text-slate-100'
    : 'bg-white text-slate-900';
  const mutedTextClass = isDark ? 'text-slate-400' : 'text-slate-600';
  const cardClass = isDark
    ? 'border-slate-800 bg-slate-900/80'
    : 'border-slate-200 bg-slate-50';

  return (
    <div
      className={`min-h-full w-full transition-colors ${surfaceClass}`}
      style={{ fontSize: `${16 * zoomFactor}px` }}
    >
      <header
        className={`sticky top-0 z-10 border-b px-4 py-3 backdrop-blur-md ${
          isDark
            ? 'border-slate-800/90 bg-slate-950/90'
            : 'border-slate-200 bg-white/90'
        }`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg shadow-sm"
              style={{ backgroundColor: bgColor, color: fgColor }}
            >
              <Layers className="h-4 w-4" />
            </span>
            <span className="text-[1em] font-bold tracking-tight">
              NovaStack<span style={{ color: accentColor }}>.io</span>
            </span>
          </div>

          {isMobile ? (
            <button
              type="button"
              aria-label="Toggle Menu"
              onClick={() => setMenuOpen((o) => !o)}
              className={`flex h-11 w-11 items-center justify-center rounded-lg border ${
                isDark ? 'border-slate-700 text-slate-200' : 'border-slate-300 text-slate-700'
              }`}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          ) : (
            <nav className="flex items-center gap-5 text-[0.875em] font-medium">
              <a href="#services" onClick={(e) => e.preventDefault()} className={mutedTextClass}>
                Services
              </a>
              <a href="#work" onClick={(e) => e.preventDefault()} className={mutedTextClass}>
                Case Studies
              </a>
              <a href="#audit" onClick={(e) => e.preventDefault()} className={mutedTextClass}>
                Accessibility
              </a>
              <button
                type="button"
                className="min-h-[44px] rounded-lg px-4 py-2 font-semibold shadow-sm transition hover:opacity-90"
                style={{ backgroundColor: bgColor, color: fgColor }}
              >
                Book Audit
              </button>
            </nav>
          )}
        </div>

        {isMobile && menuOpen && (
          <div
            className={`mt-3 flex flex-col gap-2 rounded-lg border p-3 text-[0.875em] ${cardClass}`}
          >
            <a href="#services" onClick={(e) => e.preventDefault()} className="py-1.5 font-medium">
              Services
            </a>
            <a href="#work" onClick={(e) => e.preventDefault()} className="py-1.5 font-medium">
              Case Studies
            </a>
            <button
              type="button"
              className="mt-1 min-h-[44px] rounded-lg px-3 py-2 font-semibold"
              style={{ backgroundColor: bgColor, color: fgColor }}
            >
              Book Audit
            </button>
          </div>
        )}
      </header>

      <section className="px-4 py-8">
        <div
          className="mx-auto max-w-5xl rounded-2xl p-6 shadow-lg sm:p-8"
          style={{ backgroundColor: bgColor, color: fgColor }}
        >
          <div className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1 text-[0.75em] font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            <span>IT Agency &amp; Design Systems Partner</span>
          </div>

          <h2
            className={`mt-4 font-extrabold leading-tight tracking-tight ${
              isMobile ? 'text-[1.65em]' : isTablet ? 'text-[2.1em]' : 'text-[2.5em]'
            }`}
          >
            Digital products engineered for speed, scale &amp; WCAG clarity.
          </h2>

          <p className="mt-3 max-w-2xl text-[0.95em] leading-relaxed opacity-90">
            We partner with SaaS founders and enterprise engineering teams to ship
            accessible, responsive web platforms without visual compromise.
          </p>

          <div className={`mt-6 flex gap-3 ${isMobile ? 'flex-col' : 'flex-row items-center'}`}>
            <button
              type="button"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[0.875em] font-bold shadow-md transition hover:opacity-95"
              style={{ backgroundColor: accentColor, color: '#0F172A' }}
            >
              <span>Start Free Consultation</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-current/35 px-5 py-2.5 text-[0.875em] font-semibold transition hover:bg-white/10"
            >
              Explore Case Studies
            </button>
          </div>
        </div>
      </section>

      <section id="services" className="mx-auto max-w-5xl px-4 py-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[1.15em] font-bold">Core Engineering Services</h3>
          <span className={`text-[0.75em] font-medium ${mutedTextClass}`}>
            {isMobile ? 'Mobile Stack' : isTablet ? '2-Col Tablet' : '3-Col Desktop'}
          </span>
        </div>

        <div
          className={`grid gap-4 ${
            isMobile ? 'grid-cols-1' : isTablet ? 'grid-cols-2' : 'grid-cols-3'
          }`}
        >
          {[
            {
              icon: Code2,
              title: 'Frontend Architecture',
              desc: 'Strict TypeScript, React 18 design systems, and Core Web Vitals optimization.',
            },
            {
              icon: Shield,
              title: 'WCAG 2.1 Compliance',
              desc: 'Automated color contrast verification, keyboard navigation, and screen-reader audits.',
            },
            {
              icon: Zap,
              title: 'Cloud & Edge Delivery',
              desc: 'Sub-100ms global response times with zero-downtime CI/CD pipelines.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className={`rounded-xl border p-4 transition ${cardClass}`}
              >
                <div
                  className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ backgroundColor: bgColor, color: fgColor }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h4 className="text-[1em] font-bold">{item.title}</h4>
                <p className={`mt-1.5 text-[0.85em] leading-relaxed ${mutedTextClass}`}>
                  {item.desc}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section id="work" className="mx-auto max-w-5xl px-4 py-6">
        <div
          className={`grid gap-4 rounded-2xl border p-5 ${cardClass} ${
            isMobile ? 'grid-cols-1' : 'grid-cols-2 items-center'
          }`}
        >
          <div>
            <span
              className="inline-block rounded px-2 py-0.5 text-[0.7em] font-bold uppercase tracking-wider"
              style={{ backgroundColor: accentColor, color: '#0F172A' }}
            >
              Verified Results
            </span>
            <h3 className="mt-2 text-[1.2em] font-bold">
              99.4% Accessibility Score Across 40+ Enterprise Launches
            </h3>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { k: '100', v: 'Lighthouse' },
                { k: '4.9/5', v: 'Client NPS' },
                { k: '0ms', v: 'CLS Shift' },
              ].map((stat) => (
                <div
                  key={stat.v}
                  className={`rounded-lg border p-2.5 text-center ${
                    isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="text-[1.1em] font-extrabold" style={{ color: accentColor }}>
                    {stat.k}
                  </div>
                  <div className={`text-[0.7em] ${mutedTextClass}`}>{stat.v}</div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email.trim()) setSubmitted(true);
            }}
            className={`rounded-xl border p-4 ${
              isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-white'
            }`}
          >
            <h4 className="text-[0.95em] font-bold">Request a Technical UX Audit</h4>
            <p className={`mt-1 text-[0.8em] ${mutedTextClass}`}>
              Receive a responsive &amp; contrast breakdown within 24 hours.
            </p>

            {submitted ? (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-500/15 p-3 text-[0.85em] font-medium text-emerald-500">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Audit request queued for {email}</span>
              </div>
            ) : (
              <div className="mt-3 flex flex-col gap-2">
                <input
                  type="email"
                  required
                  aria-label="Work email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="cto@company.com"
                  className={`min-h-[44px] rounded-lg border px-3 text-[0.85em] outline-none ${
                    isDark
                      ? 'border-slate-700 bg-slate-900 text-white'
                      : 'border-slate-300 bg-slate-50 text-slate-900'
                  }`}
                />
                <button
                  type="submit"
                  className="min-h-[44px] rounded-lg px-4 py-2 text-[0.85em] font-semibold transition hover:opacity-95"
                  style={{ backgroundColor: bgColor, color: fgColor }}
                >
                  Send Request
                </button>
              </div>
            )}
          </form>
        </div>
      </section>

      <footer
        className={`border-t px-4 py-4 text-center text-[0.75em] ${
          isDark ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-500'
        }`}
      >
        © 2026 NovaStack Digital Agency — Demo Viewport ({viewportWidth}px • Zoom {textZoom}%)
      </footer>
    </div>
  );
};
