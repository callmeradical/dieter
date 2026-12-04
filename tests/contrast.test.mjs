import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluateContrast } from '../skills/dieter-tokens/scripts/contrast.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'skills/dieter-tokens/scripts/contrast.mjs');

test('contrast evaluates known WCAG 2.1 reference pairs', () => {
  const max = evaluateContrast({ fg: '#000000', bg: '#FFFFFF' });
  assert.equal(max.ratio, 21);
  assert.equal(max.aaNormal, true);
  assert.equal(max.aaaNormal, true);

  const borderlinePass = evaluateContrast({ fg: '#767676', bg: '#FFFFFF' });
  assert.ok(borderlinePass.ratio >= 4.5 && borderlinePass.ratio <= 4.6);
  assert.equal(borderlinePass.aaNormal, true);
  assert.equal(borderlinePass.aaaNormal, false);

  const fail = evaluateContrast({ fg: '#999999', bg: '#FFFFFF' });
  assert.equal(fail.aaNormal, false);
  assert.equal(fail.aaLarge, false);
});

test('contrast alpha-composites scrims over worst-case white backgrounds', () => {
  const strongScrim = evaluateContrast({
    fg: '#FFFFFF',
    bg: '#FFFFFF',
    scrim: 'rgba(0, 0, 0, 0.75)',
  });
  assert.equal(strongScrim.effectiveBg, '#404040');
  assert.ok(strongScrim.ratio >= 10, `Expected >=10:1 with 0.75 black scrim, got ${strongScrim.ratio}`);
  assert.equal(strongScrim.aaNormal, true);

  const weakScrim = evaluateContrast({
    fg: '#FFFFFF',
    bg: '#FFFFFF',
    scrim: 'rgba(0, 0, 0, 0.25)',
  });
  assert.equal(weakScrim.aaNormal, false);
});

test('contrast CLI outputs JSON, respects --strict, and prints --help', () => {
  const helpOut = execFileSync(process.execPath, [SCRIPT, '--help'], { encoding: 'utf8' });
  assert.match(helpOut, /Usage: node contrast\.mjs/);

  const jsonOut = JSON.parse(
    execFileSync(
      process.execPath,
      [SCRIPT, '--fg', '#FFFFFF', '--bg', '#FFFFFF', '--scrim', 'rgba(0,0,0,0.75)', '--json'],
      { encoding: 'utf8' }
    )
  );
  assert.equal(jsonOut.aaNormal, true);

  assert.throws(() => {
    execFileSync(
      process.execPath,
      [SCRIPT, '--fg', '#AAAAAA', '--bg', '#FFFFFF', '--strict'],
      { stdio: 'pipe' }
    );
  });
});
