#!/usr/bin/env node
import { pathToFileURL } from 'node:url';

const HELP = `Usage: node contrast.mjs --fg <color> --bg <color> [options]

Evaluates WCAG 2.1 contrast ratio for foreground/background color pairs,
optionally alpha-compositing a scrim overlay over the background first.

Options:
  --fg <color>      Foreground color (hex, rgb(), rgba()) [required]
  --bg <color>      Background color (hex, rgb(), rgba()) [required]
  --scrim <color>   Optional overlay/scrim composited over --bg (e.g. "rgba(0,0,0,0.75)")
  --json            Emit machine-readable JSON
  --strict          Exit with code 1 if AA Normal (4.5:1) fails
  --help            Show this help message
`;

export function parseColor(input) {
  const str = String(input).trim();
  if (str.startsWith('#')) {
    const clean = str.slice(1);
    if (/^[0-9a-fA-F]{3}$/.test(clean)) {
      return {
        r: parseInt(clean[0] + clean[0], 16) / 255,
        g: parseInt(clean[1] + clean[1], 16) / 255,
        b: parseInt(clean[2] + clean[2], 16) / 255,
        a: 1,
      };
    }
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return {
        r: parseInt(clean.slice(0, 2), 16) / 255,
        g: parseInt(clean.slice(2, 4), 16) / 255,
        b: parseInt(clean.slice(4, 6), 16) / 255,
        a: 1,
      };
    }
    if (/^[0-9a-fA-F]{8}$/.test(clean)) {
      return {
        r: parseInt(clean.slice(0, 2), 16) / 255,
        g: parseInt(clean.slice(2, 4), 16) / 255,
        b: parseInt(clean.slice(4, 6), 16) / 255,
        a: parseInt(clean.slice(6, 8), 16) / 255,
      };
    }
    throw new Error(`Invalid hex color: "${input}"`);
  }

  const rgbMatch = str.match(
    /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
  );
  if (rgbMatch) {
    let alpha = 1;
    if (rgbMatch[4] !== undefined) {
      alpha = rgbMatch[4].endsWith('%')
        ? parseFloat(rgbMatch[4]) / 100
        : parseFloat(rgbMatch[4]);
    }
    return {
      r: Math.min(1, Math.max(0, parseFloat(rgbMatch[1]) / 255)),
      g: Math.min(1, Math.max(0, parseFloat(rgbMatch[2]) / 255)),
      b: Math.min(1, Math.max(0, parseFloat(rgbMatch[3]) / 255)),
      a: Math.min(1, Math.max(0, alpha)),
    };
  }

  throw new Error(`Unsupported color format: "${input}"`);
}

export function compositeOver(top, bottom) {
  const a = top.a + bottom.a * (1 - top.a);
  if (a === 0) return { r: 0, g: 0, b: 0, a: 0 };
  return {
    r: (top.r * top.a + bottom.r * bottom.a * (1 - top.a)) / a,
    g: (top.g * top.a + bottom.g * bottom.a * (1 - top.a)) / a,
    b: (top.b * top.a + bottom.b * bottom.a * (1 - top.a)) / a,
    a,
  };
}

function toHex({ r, g, b }) {
  return `#${[r, g, b]
    .map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

function srgbToLinear(v) {
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function luminance({ r, g, b }) {
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

export function evaluateContrast({ fg, bg, scrim = null }) {
  const bgColor = parseColor(bg);
  const opaqueBg = bgColor.a < 1 ? compositeOver(bgColor, { r: 1, g: 1, b: 1, a: 1 }) : bgColor;
  const effectiveBg = scrim ? compositeOver(parseColor(scrim), opaqueBg) : opaqueBg;
  const fgColor = parseColor(fg);
  const effectiveFg = fgColor.a < 1 ? compositeOver(fgColor, effectiveBg) : fgColor;

  const lFg = luminance(effectiveFg);
  const lBg = luminance(effectiveBg);
  const ratio = Number(((Math.max(lFg, lBg) + 0.05) / (Math.min(lFg, lBg) + 0.05)).toFixed(2));

  return {
    fg,
    bg,
    scrim,
    effectiveFg: toHex(effectiveFg),
    effectiveBg: toHex(effectiveBg),
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3.0,
    aaaNormal: ratio >= 7.0,
    aaaLarge: ratio >= 4.5,
  };
}

function parseArgs(argv) {
  const opts = { fg: null, bg: null, scrim: null, json: false, strict: false, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--fg') opts.fg = argv[++i];
    else if (arg === '--bg') opts.bg = argv[++i];
    else if (arg === '--scrim') opts.scrim = argv[++i];
    else if (arg === '--json') opts.json = true;
    else if (arg === '--strict') opts.strict = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return opts;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help || !opts.fg || !opts.bg) {
      process.stdout.write(HELP);
      process.exit(opts.help ? 0 : 1);
    }
    const result = evaluateContrast(opts);
    if (opts.json) {
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    } else {
      const badge = (ok) => (ok ? 'PASS' : 'FAIL');
      process.stdout.write(
        [
          `Contrast Ratio: ${result.ratio}:1 (${result.effectiveFg} on ${result.effectiveBg})`,
          result.scrim ? `  Scrim applied: ${result.scrim} over ${result.bg}` : null,
          `  WCAG AA Normal (>= 4.5:1): ${badge(result.aaNormal)}`,
          `  WCAG AA Large/UI (>= 3.0:1): ${badge(result.aaLarge)}`,
          `  WCAG AAA Normal (>= 7.0:1): ${badge(result.aaaNormal)}`,
        ]
          .filter(Boolean)
          .join('\n') + '\n'
      );
    }
    if (opts.strict && !result.aaNormal) {
      process.exit(1);
    }
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    process.exit(1);
  }
}
