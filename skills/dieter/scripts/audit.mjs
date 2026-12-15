#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const HELP = `Usage: node audit.mjs [options] <files-or-dirs...>

Deterministic CSS/UI static scanner checking Dieter's 9 Principles,
motion/craft standards, and accessibility guardrails.

Options:
  --scope <scope>   Filter rules: all | spacing | type | color | states | motion | a11y (default: "all")
  --json            Emit machine-readable JSON
  --help            Show this help message
`;

const SUPPORTED_EXTS = new Set(['.css', '.scss', '.html', '.jsx', '.tsx', '.vue', '.svelte']);
const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage']);

function stripBlockCommentsPreserveLines(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ' '));
}

function collectFiles(targets) {
  const files = [];
  for (const target of targets) {
    const resolved = path.resolve(target);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Path not found: ${target}`);
    }
    const stat = fs.statSync(resolved);
    if (stat.isFile()) {
      if (SUPPORTED_EXTS.has(path.extname(resolved).toLowerCase())) {
        files.push(resolved);
      }
      continue;
    }
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (IGNORED_DIRS.has(entry.name)) continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.isFile() && SUPPORTED_EXTS.has(path.extname(entry.name).toLowerCase())) {
          files.push(full);
        }
      }
    };
    walk(resolved);
  }
  return files.sort();
}

function parseDurationsMs(text) {
  const results = [];
  const regex = /(?<![\w-])(\d+(?:\.\d+)?)(ms|s)\b/g;
  let m;
  while ((m = regex.exec(text)) !== null) {
    const val = parseFloat(m[1]);
    const ms = m[2] === 's' ? val * 1000 : val;
    results.push({ raw: `${m[1]}${m[2]}`, ms });
  }
  return results;
}

export function scanContent(content, filePath = '<input>') {
  const cleaned = stripBlockCommentsPreserveLines(content);
  const lines = cleaned.split('\n');
  const findings = [];

  const push = (rule, scope, severity, line, message, fix) => {
    findings.push({ file: filePath, line, rule, scope, severity, message, fix });
  };

  let hasMotion = false;
  let firstMotionLine = 0;
  const hasReducedMotion = /prefers-reduced-motion/.test(cleaned);
  const hasFocusVisible = /:focus-visible\b/.test(cleaned);
  const hasHoverMedia = /@media[^{]*hover\s*:\s*hover/.test(cleaned);

  // Track brace depth for :hover, heading, and @media (hover: hover) blocks
  let hoverMediaDepth = -1;
  let hoverBlockDepth = -1;
  let headingBlockDepth = -1;
  let headingIsLarge = false;
  let braceDepth = 0;

  // Track interactive control stylesheet presence
  const isStyleFile = ['.css', '.scss'].includes(path.extname(filePath).toLowerCase());
  const interactiveSelectorLine =
    lines.findIndex((l) =>
      /(?:^|[\s,])(?:button|\.btn\b|\.button\b|input\b|select\b|textarea\b|\[role=["']button["']\])/.test(
        l
      )
    ) + 1;

  for (let idx = 0; idx < lines.length; idx += 1) {
    const lineNo = idx + 1;
    const line = lines[idx];

    // Update block tracking before scanning declarations
    if (/@media[^{]*hover\s*:\s*hover/.test(line) && line.includes('{')) {
      hoverMediaDepth = braceDepth + 1;
    }
    if (/:hover\b/.test(line) && line.includes('{')) {
      hoverBlockDepth = braceDepth + 1;
    }
    if (/(?:^|[\s,])(?:h1|h2|\.heading|\.display|\.title)\b[^{]*\{/.test(line)) {
      headingBlockDepth = braceDepth + 1;
      headingIsLarge = /(?:^|[\s,])(?:h1|h2|\.display)\b/.test(line);
    }

    const opens = (line.match(/\{/g) || []).length;
    const closes = (line.match(/\}/g) || []).length;
    const nextDepth = Math.max(0, braceDepth + opens - closes);

    // 1. spacing/off-4px-grid
    const spacingMatch = line.match(
      /\b(?:margin|padding|gap|row-gap|column-gap)(?:-(?:top|right|bottom|left|inline|block|inline-start|inline-end|block-start|block-end))?\s*:\s*([^;}{]+)/i
    );
    if (spacingMatch) {
      const valueStr = spacingMatch[1];
      if (!/calc\(|var\(/i.test(valueStr)) {
        const pxMatches = [...valueStr.matchAll(/(?<![\w.-])(-?\d+(?:\.\d+)?)px\b/g)];
        for (const pm of pxMatches) {
          const px = Math.abs(parseFloat(pm[1]));
          if (px > 2 && px % 4 !== 0) {
            const nearest = Math.round(px / 4) * 4;
            push(
              'spacing/off-4px-grid',
              'spacing',
              'P2',
              lineNo,
              `Spacing value "${pm[0]}" is off the 4px grid.`,
              `Round to a 4px multiple (e.g. ${nearest}px) or use a --space-* token.`
            );
          }
        }
      }
    }

    // 2. motion/transition-all
    if (
      /\btransition(?:-property)?\s*:\s*[^;}{]*\ball\b/i.test(line) ||
      /\btransition-all\b/.test(line)
    ) {
      hasMotion = true;
      if (!firstMotionLine) firstMotionLine = lineNo;
      push(
        'motion/transition-all',
        'motion',
        'P1',
        lineNo,
        'Avoid "transition: all" — it animates unintended layout and paint properties.',
        'List explicit compositor properties (e.g. transition: transform 180ms var(--ease-out), opacity 180ms var(--ease-out)).'
      );
    }

    // 3. motion/ease-in-ui (excluding ease-in-out)
    if (
      /\b(?:transition|animation)(?:-(?:timing-function))?\s*:[^;}{]*\bease-in(?!-out)\b/i.test(
        line
      ) ||
      /\bease-in\b(?!-out)/.test(line) && /\b(?:transition|animate|duration-)/.test(line)
    ) {
      hasMotion = true;
      if (!firstMotionLine) firstMotionLine = lineNo;
      push(
        'motion/ease-in-ui',
        'motion',
        'P1',
        lineNo,
        'UI motion uses "ease-in", which delays the opening frames and feels sluggish.',
        'Use strong ease-out (cubic-bezier(0.23, 1, 0.32, 1)) with a shorter exit duration (180-200ms).'
      );
    }

    // 4. motion/scale-zero
    if (/\bscale(?:3d)?\(\s*0(?:\s*[,)])/i.test(line) || /\bscale-0\b/.test(line)) {
      hasMotion = true;
      if (!firstMotionLine) firstMotionLine = lineNo;
      push(
        'motion/scale-zero',
        'motion',
        'P1',
        lineNo,
        'Element animates from scale(0), appearing abruptly from nothing.',
        'Start entrances from scale(0.95) combined with opacity: 0.'
      );
    }

    // 5. motion/slow-ui-duration & motion tracking
    const isMotionLine =
      /\b(?:transition|animation)(?:-(?:duration))?\s*:/i.test(line) ||
      /@keyframes\b/.test(line);
    if (isMotionLine) {
      hasMotion = true;
      if (!firstMotionLine) firstMotionLine = lineNo;
      if (!/@keyframes\b/.test(line)) {
        for (const { raw, ms } of parseDurationsMs(line)) {
          if (ms > 300) {
            push(
              'motion/slow-ui-duration',
              'motion',
              'P2',
              lineNo,
              `Motion duration "${raw}" exceeds the 300ms UI budget.`,
              'Keep standard UI transitions in 150-250ms (modals, drawers, sheets, and toasts are documented exceptions up to 400-500ms).'
            );
          }
        }
      }
    }

    // 6. motion/layout-property
    const transPropMatch = line.match(/\btransition(?:-property)?\s*:\s*([^;}{]+)/i);
    if (transPropMatch) {
      const layoutProps = transPropMatch[1].match(
        /\b(?:width|height|top|left|right|bottom|margin|padding)\b/gi
      );
      if (layoutProps) {
        hasMotion = true;
        if (!firstMotionLine) firstMotionLine = lineNo;
        const unique = [...new Set(layoutProps.map((p) => p.toLowerCase()))].join(', ');
        push(
          'motion/layout-property',
          'motion',
          'P1',
          lineNo,
          `Transition animates layout-triggering property (${unique}).`,
          'Animate compositor properties (transform, opacity, clip-path) instead.'
        );
      }
    }

    // 8. motion/ungated-hover-transform
    const inHoverBlock = hoverBlockDepth !== -1 && (braceDepth >= hoverBlockDepth || nextDepth >= hoverBlockDepth);
    const inHoverMedia = hoverMediaDepth !== -1 && (braceDepth >= hoverMediaDepth || nextDepth >= hoverMediaDepth);
    if (
      inHoverBlock &&
      !inHoverMedia &&
      !hasHoverMedia &&
      /\btransform\s*:/i.test(line)
    ) {
      hasMotion = true;
      if (!firstMotionLine) firstMotionLine = lineNo;
      push(
        'motion/ungated-hover-transform',
        'motion',
        'P2',
        lineNo,
        ':hover applies transform without @media (hover: hover) and (pointer: fine).',
        'Wrap hover motion in @media (hover: hover) and (pointer: fine) to avoid sticky touch hovers.'
      );
    }

    // 9. a11y/outline-none
    if (/\boutline\s*:\s*(?:none|0)\b/i.test(line) && !hasFocusVisible) {
      push(
        'a11y/outline-none',
        'a11y',
        'P0',
        lineNo,
        'Removes focus outline with no :focus-visible replacement in file.',
        'Keep native focus or provide a high-contrast :focus-visible ring (e.g. outline: 2px solid var(--accent); outline-offset: 2px).'
      );
    }

    // 11. overlay/heavy-blur
    const blurMatch = line.match(/\b(?:backdrop-)?filter\s*:[^;}{]*blur\(\s*(\d+(?:\.\d+)?)px\s*\)/i);
    if (blurMatch && parseFloat(blurMatch[1]) > 20) {
      push(
        'overlay/heavy-blur',
        'color',
        'P2',
        lineNo,
        `Blur radius "${blurMatch[1]}px" exceeds 20px performance cap.`,
        'Cap blur() at <= 20px and pair with an eased directional gradient scrim for legibility.'
      );
    }

    // 12. type/loose-display-tracking
    const inHeadingBlock =
      headingBlockDepth !== -1 && (braceDepth >= headingBlockDepth || nextDepth >= headingBlockDepth);
    if (inHeadingBlock) {
      const sizePx = line.match(/\bfont-size\s*:\s*(\d+(?:\.\d+)?)px/i);
      const sizeRem = line.match(/\bfont-size\s*:\s*(\d+(?:\.\d+)?)rem/i);
      if ((sizePx && parseFloat(sizePx[1]) >= 24) || (sizeRem && parseFloat(sizeRem[1]) >= 1.5)) {
        headingIsLarge = true;
      }
      const trackingMatch = line.match(/\bletter-spacing\s*:\s*([+]?\d*\.?\d+)(em|px|%)/i);
      if (headingIsLarge && trackingMatch && parseFloat(trackingMatch[1]) > 0) {
        push(
          'type/loose-display-tracking',
          'type',
          'P2',
          lineNo,
          `Large heading uses positive letter-spacing ("${trackingMatch[1]}${trackingMatch[2]}").`,
          'Tighten large heading tracking to -0.02em to -0.03em with 1.1-1.2 line-height.'
        );
      }
    }

    // Close tracked blocks if depth dropped below them
    braceDepth = nextDepth;
    if (hoverBlockDepth !== -1 && braceDepth < hoverBlockDepth) hoverBlockDepth = -1;
    if (hoverMediaDepth !== -1 && braceDepth < hoverMediaDepth) hoverMediaDepth = -1;
    if (headingBlockDepth !== -1 && braceDepth < headingBlockDepth) {
      headingBlockDepth = -1;
      headingIsLarge = false;
    }
  }

  // 7. motion/missing-reduced-motion
  if (isStyleFile && hasMotion && !hasReducedMotion) {
    push(
      'motion/missing-reduced-motion',
      'motion',
      'P1',
      firstMotionLine || 1,
      'Stylesheet defines motion without @media (prefers-reduced-motion: reduce).',
      'Add a prefers-reduced-motion block that preserves state comprehension via opacity/color while dropping spatial movement.'
    );
  }

  // 10. states/missing-focus-visible
  if (isStyleFile && interactiveSelectorLine > 0 && !hasFocusVisible) {
    push(
      'states/missing-focus-visible',
      'states',
      'P1',
      interactiveSelectorLine,
      'Interactive controls styled without explicit :focus-visible state.',
      'Add a high-contrast :focus-visible ring for keyboard and assistive-technology navigation.'
    );
  }

  return findings;
}

export function auditPaths(targets, { scope = 'all' } = {}) {
  const files = collectFiles(targets);
  let findings = [];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    findings = findings.concat(scanContent(content, file));
  }
  if (scope !== 'all') {
    findings = findings.filter((f) => f.scope === scope);
  }
  const bySeverity = { P0: 0, P1: 0, P2: 0, P3: 0 };
  for (const f of findings) {
    bySeverity[f.severity] = (bySeverity[f.severity] || 0) + 1;
  }
  return {
    scannedFiles: files.length,
    scope,
    totalFindings: findings.length,
    bySeverity,
    findings,
  };
}

function parseArgs(argv) {
  const opts = { scope: 'all', json: false, help: false, targets: [] };
  const validScopes = new Set(['all', 'spacing', 'type', 'color', 'states', 'motion', 'a11y']);
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--scope') {
      const val = argv[++i];
      if (!validScopes.has(val)) throw new Error(`Invalid scope: "${val}"`);
      opts.scope = val;
    } else if (arg.startsWith('--')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      opts.targets.push(arg);
    }
  }
  return opts;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help || opts.targets.length === 0) {
      process.stdout.write(HELP);
      process.exit(opts.help ? 0 : 1);
    }
    const report = auditPaths(opts.targets, { scope: opts.scope });
    if (opts.json) {
      process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    } else {
      process.stdout.write(
        `Dieter Audit: scanned ${report.scannedFiles} file(s), found ${report.totalFindings} issue(s) [P0:${report.bySeverity.P0} P1:${report.bySeverity.P1} P2:${report.bySeverity.P2} P3:${report.bySeverity.P3}]\n`
      );
      for (const f of report.findings) {
        process.stdout.write(
          `  [${f.severity}] ${f.rule} (${f.file}:${f.line})\n    ${f.message}\n    Fix: ${f.fix}\n`
        );
      }
    }
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    process.exit(1);
  }
}
