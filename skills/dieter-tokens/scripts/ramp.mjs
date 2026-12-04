#!/usr/bin/env node
import { pathToFileURL } from 'node:url';

const HELP = `Usage: node ramp.mjs --brand <hex> [options]

Generates an OKLCH 50-950 brand tonal ramp, harmonized tinted neutral scale,
light/dark elevation surface tokens, semantic feedback colors, and WCAG 2.1
contrast checks.

Options:
  --brand <hex>          Primary brand color in hex (e.g. "#2563EB") [required]
  --neutral-tint <num>   Neutral chroma tint 0..0.04 (default: 0.012)
  --name <prefix>        Token prefix for brand ramp (default: "brand")
  --format <fmt>         Output format: css | tailwind | json (default: "css")
  --help                 Show this help message
`;

const BRAND_STOPS = [
  { stop: 50, L: 0.97, cScale: 0.14 },
  { stop: 100, L: 0.93, cScale: 0.28 },
  { stop: 200, L: 0.86, cScale: 0.48 },
  { stop: 300, L: 0.76, cScale: 0.72 },
  { stop: 400, L: 0.65, cScale: 0.92 },
  { stop: 500, L: 0.56, cScale: 1.0 },
  { stop: 600, L: 0.48, cScale: 0.96 },
  { stop: 700, L: 0.40, cScale: 0.86 },
  { stop: 800, L: 0.33, cScale: 0.72 },
  { stop: 900, L: 0.27, cScale: 0.56 },
  { stop: 950, L: 0.20, cScale: 0.42 },
];

const NEUTRAL_STOPS = [
  { stop: 50, L: 0.985, cScale: 0.35 },
  { stop: 100, L: 0.96, cScale: 0.55 },
  { stop: 200, L: 0.91, cScale: 0.75 },
  { stop: 300, L: 0.84, cScale: 0.85 },
  { stop: 400, L: 0.71, cScale: 0.95 },
  { stop: 500, L: 0.56, cScale: 1.0 },
  { stop: 600, L: 0.45, cScale: 0.95 },
  { stop: 700, L: 0.36, cScale: 0.88 },
  { stop: 800, L: 0.27, cScale: 0.8 },
  { stop: 900, L: 0.20, cScale: 0.7 },
  { stop: 950, L: 0.145, cScale: 0.55 },
];

export function parseHex(hex) {
  const clean = String(hex).trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid hex color: "${hex}"`);
  }
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  return {
    r: parseInt(full.slice(0, 2), 16) / 255,
    g: parseInt(full.slice(2, 4), 16) / 255,
    b: parseInt(full.slice(4, 6), 16) / 255,
  };
}

function srgbToLinear(v) {
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(v) {
  const clamped = Math.min(1, Math.max(0, v));
  return clamped <= 0.0031308
    ? 12.92 * clamped
    : 1.055 * clamped ** (1 / 2.4) - 0.055;
}

function linearRgbToOklab({ r, g, b }) {
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  return {
    L: 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  };
}

function oklabToLinearRgb({ L, a, b }) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return {
    r: +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  };
}

function inSrgbGamut({ r, g, b }) {
  const eps = 1e-6;
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && b >= -eps && b <= 1 + eps;
}

export function hexToOklch(hex) {
  const srgb = parseHex(hex);
  const lin = {
    r: srgbToLinear(srgb.r),
    g: srgbToLinear(srgb.g),
    b: srgbToLinear(srgb.b),
  };
  const { L, a, b } = linearRgbToOklab(lin);
  const C = Math.hypot(a, b);
  let H = (Math.atan2(b, a) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { L, C, H };
}

export function oklchToHex(L, targetC, H) {
  const rad = (H * Math.PI) / 180;
  const cosH = Math.cos(rad);
  const sinH = Math.sin(rad);

  let low = 0;
  let high = Math.max(0, targetC);
  let best = oklabToLinearRgb({ L, a: high * cosH, b: high * sinH });

  if (!inSrgbGamut(best)) {
    for (let i = 0; i < 24; i += 1) {
      const mid = (low + high) / 2;
      const cand = oklabToLinearRgb({ L, a: mid * cosH, b: mid * sinH });
      if (inSrgbGamut(cand)) {
        low = mid;
        best = cand;
      } else {
        high = mid;
      }
    }
  }

  const r = Math.round(linearToSrgb(best.r) * 255);
  const g = Math.round(linearToSrgb(best.g) * 255);
  const b = Math.round(linearToSrgb(best.b) * 255);
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

export function relativeLuminance(hex) {
  const { r, g, b } = parseHex(hex);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

export function contrastRatio(hexA, hexB) {
  const lA = relativeLuminance(hexA);
  const lB = relativeLuminance(hexB);
  const lighter = Math.max(lA, lB);
  const darker = Math.min(lA, lB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function generatePalette({ brand, neutralTint = 0.012, name = 'brand' }) {
  const base = hexToOklch(brand);
  const isAchromatic = base.C < 0.005;
  const effectiveNeutralTint = isAchromatic
    ? 0
    : Math.min(0.04, Math.max(0, Number(neutralTint)));

  const brandRamp = {};
  let closestStop = 500;
  let minDiff = Infinity;

  for (const { stop, L, cScale } of BRAND_STOPS) {
    const hex = oklchToHex(L, base.C * cScale, base.H);
    brandRamp[stop] = hex;
    const diff = Math.abs(L - base.L);
    if (diff < minDiff) {
      minDiff = diff;
      closestStop = stop;
    }
  }

  const neutralRamp = {};
  for (const { stop, L, cScale } of NEUTRAL_STOPS) {
    neutralRamp[stop] = oklchToHex(L, effectiveNeutralTint * cScale, base.H);
  }

  const darkCanvas = oklchToHex(0.175, effectiveNeutralTint * 0.65, base.H);
  const darkCard = oklchToHex(0.22, effectiveNeutralTint * 0.75, base.H);
  const darkElevated = oklchToHex(0.27, effectiveNeutralTint * 0.85, base.H);

  const semantic = {
    success: {
      light: { fg: '#15803D', bg: '#F0FDF4', border: '#BBF7D0' },
      dark: { fg: '#4ADE80', bg: '#052E16', border: 'rgba(74, 222, 128, 0.24)' },
    },
    error: {
      light: { fg: '#B91C1C', bg: '#FEF2F2', border: '#FECACA' },
      dark: { fg: '#F87171', bg: '#450A0A', border: 'rgba(248, 113, 113, 0.24)' },
    },
    warning: {
      light: { fg: '#B45309', bg: '#FFFBEB', border: '#FDE68A' },
      dark: { fg: '#FBBF24', bg: '#451A03', border: 'rgba(251, 191, 36, 0.24)' },
    },
    info: {
      light: { fg: '#1D4ED8', bg: '#EFF6FF', border: '#BFDBFE' },
      dark: { fg: '#60A5FA', bg: '#172554', border: 'rgba(96, 165, 250, 0.24)' },
    },
  };

  const pickAccessibleAccent = (preferredStops) => {
    for (const stop of preferredStops) {
      const bg = brandRamp[stop];
      const whiteRatio = contrastRatio('#FFFFFF', bg);
      const darkRatio = contrastRatio(neutralRamp[950], bg);
      if (whiteRatio >= 4.5 || darkRatio >= 4.5) {
        return {
          stop,
          bg,
          fg: whiteRatio >= darkRatio ? '#FFFFFF' : neutralRamp[950],
        };
      }
    }
    const bg = brandRamp[preferredStops[0]];
    const whiteRatio = contrastRatio('#FFFFFF', bg);
    const darkRatio = contrastRatio(neutralRamp[950], bg);
    return {
      stop: preferredStops[0],
      bg,
      fg: whiteRatio >= darkRatio ? '#FFFFFF' : neutralRamp[950],
    };
  };

  const lightAccent = pickAccessibleAccent([600, 700, 500, 800]);
  const darkAccent = pickAccessibleAccent([500, 400, 600, 300]);

  const light = {
    canvas: '#FFFFFF',
    subtle: neutralRamp[50],
    card: '#FFFFFF',
    elevated: '#FFFFFF',
    borderSubtle: neutralRamp[200],
    borderStrong: neutralRamp[300],
    textPrimary: neutralRamp[950],
    textSecondary: neutralRamp[600],
    accent: lightAccent.bg,
    accentHover: brandRamp[Math.min(900, lightAccent.stop + 100)] || brandRamp[700],
    accentActive: brandRamp[Math.min(950, lightAccent.stop + 200)] || brandRamp[800],
    accentText: lightAccent.fg,
    shadowSm: '0 1px 2px rgba(0, 0, 0, 0.05)',
    shadowMd: '0 4px 12px -2px rgba(0, 0, 0, 0.08), 0 2px 4px -2px rgba(0, 0, 0, 0.04)',
    shadowLg: '0 12px 28px -4px rgba(0, 0, 0, 0.10), 0 4px 10px -4px rgba(0, 0, 0, 0.05)',
  };

  const dark = {
    canvas: darkCanvas,
    card: darkCard,
    elevated: darkElevated,
    borderSubtle: 'rgba(255, 255, 255, 0.08)',
    borderStrong: 'rgba(255, 255, 255, 0.14)',
    textPrimary: neutralRamp[50],
    textSecondary: neutralRamp[400],
    accent: darkAccent.bg,
    accentHover: brandRamp[Math.max(100, darkAccent.stop - 100)] || brandRamp[400],
    accentActive: brandRamp[Math.min(900, darkAccent.stop + 100)] || brandRamp[600],
    accentText: darkAccent.fg,
  };

  const checks = {
    lightPrimaryTextOnCanvas: contrastRatio(light.textPrimary, light.canvas),
    lightSecondaryTextOnCanvas: contrastRatio(light.textSecondary, light.canvas),
    lightAccentTextOnAccent: contrastRatio(light.accentText, light.accent),
    darkPrimaryTextOnCanvas: contrastRatio(dark.textPrimary, dark.canvas),
    darkSecondaryTextOnCard: contrastRatio(dark.textSecondary, dark.card),
    darkAccentTextOnAccent: contrastRatio(dark.accentText, dark.accent),
  };

  return {
    meta: {
      name,
      inputBrand: brand.toUpperCase().startsWith('#') ? brand.toUpperCase() : `#${brand.toUpperCase()}`,
      closestStop,
      oklch: {
        L: Number(base.L.toFixed(4)),
        C: Number(base.C.toFixed(4)),
        H: Number(base.H.toFixed(2)),
      },
      neutralTint: effectiveNeutralTint,
    },
    brand: brandRamp,
    neutral: neutralRamp,
    light,
    dark,
    semantic,
    checks,
  };
}

function formatCss(palette) {
  const p = palette.meta.name;
  const lines = [
    `/* Dieter Token System — Anchor: ${palette.meta.inputBrand} (closest stop: ${palette.meta.closestStop}) */`,
    `:root {`,
    `  /* Brand Tonal Ramp (${p}) */`,
    ...Object.entries(palette.brand).map(([k, v]) => `  --${p}-${k}: ${v};`),
    `  --${p}-anchor: ${palette.meta.inputBrand};`,
    ``,
    `  /* Harmonized Neutral Scale (80-90% UI surface area) */`,
    ...Object.entries(palette.neutral).map(([k, v]) => `  --neutral-${k}: ${v};`),
    ``,
    `  /* Light Mode Surfaces & Diffused Shadows */`,
    `  --surface-canvas: ${palette.light.canvas};`,
    `  --surface-subtle: ${palette.light.subtle};`,
    `  --surface-card: ${palette.light.card};`,
    `  --surface-elevated: ${palette.light.elevated};`,
    `  --border-subtle: ${palette.light.borderSubtle};`,
    `  --border-strong: ${palette.light.borderStrong};`,
    `  --text-primary: ${palette.light.textPrimary}; /* ${palette.checks.lightPrimaryTextOnCanvas}:1 on canvas */`,
    `  --text-secondary: ${palette.light.textSecondary}; /* ${palette.checks.lightSecondaryTextOnCanvas}:1 on canvas */`,
    `  --accent: ${palette.light.accent};`,
    `  --accent-hover: ${palette.light.accentHover};`,
    `  --accent-active: ${palette.light.accentActive};`,
    `  --accent-text: ${palette.light.accentText}; /* ${palette.checks.lightAccentTextOnAccent}:1 on accent */`,
    `  --shadow-sm: ${palette.light.shadowSm};`,
    `  --shadow-md: ${palette.light.shadowMd};`,
    `  --shadow-lg: ${palette.light.shadowLg};`,
    ``,
    `  /* Semantic Feedback (always pair with icon or label) */`,
    `  --success-fg: ${palette.semantic.success.light.fg};`,
    `  --success-bg: ${palette.semantic.success.light.bg};`,
    `  --success-border: ${palette.semantic.success.light.border};`,
    `  --error-fg: ${palette.semantic.error.light.fg};`,
    `  --error-bg: ${palette.semantic.error.light.bg};`,
    `  --error-border: ${palette.semantic.error.light.border};`,
    `  --warning-fg: ${palette.semantic.warning.light.fg};`,
    `  --warning-bg: ${palette.semantic.warning.light.bg};`,
    `  --warning-border: ${palette.semantic.warning.light.border};`,
    `  --info-fg: ${palette.semantic.info.light.fg};`,
    `  --info-bg: ${palette.semantic.info.light.bg};`,
    `  --info-border: ${palette.semantic.info.light.border};`,
    `}`,
    ``,
    `[data-theme="dark"] {`,
    `  /* Dark Mode Depth: progressively lighter surfaces + 1px low-opacity borders */`,
    `  --surface-canvas: ${palette.dark.canvas};`,
    `  --surface-subtle: ${palette.dark.canvas};`,
    `  --surface-card: ${palette.dark.card};`,
    `  --surface-elevated: ${palette.dark.elevated};`,
    `  --border-subtle: ${palette.dark.borderSubtle};`,
    `  --border-strong: ${palette.dark.borderStrong};`,
    `  --text-primary: ${palette.dark.textPrimary}; /* ${palette.checks.darkPrimaryTextOnCanvas}:1 on canvas */`,
    `  --text-secondary: ${palette.dark.textSecondary}; /* ${palette.checks.darkSecondaryTextOnCard}:1 on card */`,
    `  --accent: ${palette.dark.accent};`,
    `  --accent-hover: ${palette.dark.accentHover};`,
    `  --accent-active: ${palette.dark.accentActive};`,
    `  --accent-text: ${palette.dark.accentText}; /* ${palette.checks.darkAccentTextOnAccent}:1 on accent */`,
    `  --shadow-sm: none;`,
    `  --shadow-md: none;`,
    `  --shadow-lg: none;`,
    `  --success-fg: ${palette.semantic.success.dark.fg};`,
    `  --success-bg: ${palette.semantic.success.dark.bg};`,
    `  --success-border: ${palette.semantic.success.dark.border};`,
    `  --error-fg: ${palette.semantic.error.dark.fg};`,
    `  --error-bg: ${palette.semantic.error.dark.bg};`,
    `  --error-border: ${palette.semantic.error.dark.border};`,
    `  --warning-fg: ${palette.semantic.warning.dark.fg};`,
    `  --warning-bg: ${palette.semantic.warning.dark.bg};`,
    `  --warning-border: ${palette.semantic.warning.dark.border};`,
    `  --info-fg: ${palette.semantic.info.dark.fg};`,
    `  --info-bg: ${palette.semantic.info.dark.bg};`,
    `  --info-border: ${palette.semantic.info.dark.border};`,
    `}`,
  ];
  return lines.join('\n');
}

function formatTailwind(palette) {
  const p = palette.meta.name;
  const lines = [
    `/* Tailwind v4 @theme — Anchor: ${palette.meta.inputBrand} */`,
    `@theme {`,
    ...Object.entries(palette.brand).map(([k, v]) => `  --color-${p}-${k}: ${v};`),
    ...Object.entries(palette.neutral).map(([k, v]) => `  --color-neutral-${k}: ${v};`),
    `  --color-surface-canvas-dark: ${palette.dark.canvas};`,
    `  --color-surface-card-dark: ${palette.dark.card};`,
    `  --color-surface-elevated-dark: ${palette.dark.elevated};`,
    `}`,
  ];
  return lines.join('\n');
}

function parseArgs(argv) {
  const opts = { brand: null, neutralTint: 0.012, name: 'brand', format: 'css', help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--brand') opts.brand = argv[++i];
    else if (arg === '--neutral-tint') opts.neutralTint = Number(argv[++i]);
    else if (arg === '--name') opts.name = argv[++i];
    else if (arg === '--format') opts.format = argv[++i];
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return opts;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help || !opts.brand) {
      process.stdout.write(HELP);
      process.exit(opts.help ? 0 : 1);
    }
    const palette = generatePalette(opts);
    if (opts.format === 'json') {
      process.stdout.write(`${JSON.stringify(palette, null, 2)}\n`);
    } else if (opts.format === 'tailwind') {
      process.stdout.write(`${formatTailwind(palette)}\n`);
    } else if (opts.format === 'css') {
      process.stdout.write(`${formatCss(palette)}\n`);
    } else {
      throw new Error(`Unsupported format: "${opts.format}". Use css, tailwind, or json.`);
    }
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    process.exit(1);
  }
}
