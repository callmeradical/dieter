import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { scanContent, auditPaths } from '../skills/dieter-audit/scripts/audit.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'skills/dieter-audit/scripts/audit.mjs');

const BAD_CSS = `
.card {
  padding: 10px 14px;
  transition: all 450ms ease-in;
  backdrop-filter: blur(28px);
}

.modal-enter {
  transform: scale(0);
  transition: width 220ms ease-out;
}

.btn {
  outline: none;
}

.btn:hover {
  transform: translateY(-2px);
}

h1 {
  font-size: 32px;
  letter-spacing: 0.05em;
}
`;

const GOOD_CSS = `
/* Comments like transition: all 500ms ease-in; scale(0); padding: 13px; are ignored */
.card {
  padding: 16px 24px;
  margin-top: 8px;
  border-width: 1px;
  backdrop-filter: blur(12px);
}

.btn {
  padding: 12px 16px;
  transition: transform 150ms cubic-bezier(0.23, 1, 0.32, 1), opacity 150ms ease;
}

.btn:active {
  transform: scale(0.97);
}

.btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

@media (hover: hover) and (pointer: fine) {
  .btn:hover {
    transform: translateY(-1px);
  }
}

h1 {
  font-size: 32px;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

@media (prefers-reduced-motion: reduce) {
  .btn {
    transition: opacity 150ms ease;
  }
}
`;

test('audit catches all 12 rules on bad CSS fixture', () => {
  const findings = scanContent(BAD_CSS, 'bad.css');
  const rules = new Set(findings.map((f) => f.rule));
  const expected = [
    'spacing/off-4px-grid',
    'motion/transition-all',
    'motion/ease-in-ui',
    'motion/scale-zero',
    'motion/slow-ui-duration',
    'motion/layout-property',
    'motion/missing-reduced-motion',
    'motion/ungated-hover-transform',
    'a11y/outline-none',
    'states/missing-focus-visible',
    'overlay/heavy-blur',
    'type/loose-display-tracking',
  ];
  for (const rule of expected) {
    assert.ok(rules.has(rule), `Expected rule "${rule}" to fire. Fired: ${[...rules].join(', ')}`);
  }
});

test('audit returns 0 findings on compliant Dieter CSS fixture', () => {
  const findings = scanContent(GOOD_CSS, 'good.css');
  assert.deepEqual(findings, []);
});

test('audit CLI supports --scope, --json, and --help', () => {
  const helpOut = execFileSync(process.execPath, [SCRIPT, '--help'], { encoding: 'utf8' });
  assert.match(helpOut, /Usage: node audit\.mjs/);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dieter-audit-'));
  try {
    const badPath = path.join(tmp, 'bad.css');
    fs.writeFileSync(badPath, BAD_CSS);

    const spacingOnly = auditPaths([tmp], { scope: 'spacing' });
    assert.ok(spacingOnly.totalFindings >= 2);
    assert.ok(spacingOnly.findings.every((f) => f.scope === 'spacing'));

    const jsonOut = JSON.parse(
      execFileSync(process.execPath, [SCRIPT, '--json', '--scope', 'motion', badPath], {
        encoding: 'utf8',
      })
    );
    assert.equal(jsonOut.scope, 'motion');
    assert.ok(jsonOut.totalFindings >= 5);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
