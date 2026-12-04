import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  generatePalette,
  hexToOklch,
  relativeLuminance,
} from '../skills/dieter-tokens/scripts/ramp.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'skills/dieter-tokens/scripts/ramp.mjs');

test('ramp generates 11 monotonic stops across diverse hues', () => {
  const stops = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
  for (const hex of ['#2563EB', '#0F766E', '#10B981', '#F59E0B', '#E11D48', '#64748B']) {
    const palette = generatePalette({ brand: hex });
    assert.deepEqual(Object.keys(palette.brand).map(Number), stops);
    assert.deepEqual(Object.keys(palette.neutral).map(Number), stops);

    let prevL = 2;
    for (const stop of stops) {
      assert.match(palette.brand[stop], /^#[0-9A-F]{6}$/);
      assert.match(palette.neutral[stop], /^#[0-9A-F]{6}$/);
      const { L } = hexToOklch(palette.brand[stop]);
      assert.ok(L < prevL, `Expected monotonic brand lightness at stop ${stop} for ${hex}`);
      prevL = L;
    }

    // Dark mode elevation must step progressively lighter: canvas < card < elevated
    assert.ok(
      relativeLuminance(palette.dark.canvas) < relativeLuminance(palette.dark.card),
      'dark card must be lighter than dark canvas'
    );
    assert.ok(
      relativeLuminance(palette.dark.card) < relativeLuminance(palette.dark.elevated),
      'dark elevated surface must be lighter than dark card'
    );

    // Core text and accent button contrasts must exceed WCAG AA (4.5:1)
    assert.ok(palette.checks.lightPrimaryTextOnCanvas >= 4.5);
    assert.ok(palette.checks.lightSecondaryTextOnCanvas >= 4.5);
    assert.ok(palette.checks.lightAccentTextOnAccent >= 4.5, `light accent contrast failed for ${hex}`);
    assert.ok(palette.checks.darkPrimaryTextOnCanvas >= 4.5);
    assert.ok(palette.checks.darkSecondaryTextOnCard >= 4.5);
    assert.ok(palette.checks.darkAccentTextOnAccent >= 4.5, `dark accent contrast failed for ${hex}`);
  }
});

test('ramp CLI supports css, tailwind, json, and --help', () => {
  const helpOut = execFileSync(process.execPath, [SCRIPT, '--help'], { encoding: 'utf8' });
  assert.match(helpOut, /Usage: node ramp\.mjs/);

  const cssOut = execFileSync(process.execPath, [SCRIPT, '--brand', '#2563EB', '--format', 'css'], {
    encoding: 'utf8',
  });
  assert.match(cssOut, /--brand-500:/);
  assert.match(cssOut, /\[data-theme="dark"\]/);

  const twOut = execFileSync(
    process.execPath,
    [SCRIPT, '--brand', '#2563EB', '--format', 'tailwind'],
    { encoding: 'utf8' }
  );
  assert.match(twOut, /@theme \{/);
  assert.match(twOut, /--color-brand-600:/);

  const jsonOut = JSON.parse(
    execFileSync(process.execPath, [SCRIPT, '--brand', '#2563EB', '--format', 'json'], {
      encoding: 'utf8',
    })
  );
  assert.equal(jsonOut.meta.inputBrand, '#2563EB');
  assert.ok(jsonOut.brand['500']);
});
