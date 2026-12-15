import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INSTALL = path.join(ROOT, 'install.sh');
const EXPECTED_SKILLS = ['dieter'];
const RETIRED_SKILLS = [
  'dieter-audit',
  'dieter-interact',
  'dieter-layout',
  'dieter-motion',
  'dieter-stress',
  'dieter-tokens',
];

test('install.sh supports dry-run, install, idempotency, conflict protection, and uninstall', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dieter-install-'));
  const t1 = path.join(tmp, 'agents/skills');
  const t2 = path.join(tmp, 'gemini/skills');
  const targets = `${t1},${t2}`;

  try {
    // 1. Dry-run creates nothing
    const dryOut = execFileSync(INSTALL, ['--dry-run', '--targets', targets], {
      encoding: 'utf8',
    });
    assert.match(dryOut, /\[dry-run\] link/);
    assert.equal(fs.existsSync(t1), false);

    // 2. Real install links the unified dieter skill and cleans up retired dieter-* links
    fs.mkdirSync(t1, { recursive: true });
    for (const old of RETIRED_SKILLS) {
      fs.symlinkSync(path.join(ROOT, 'skills', old), path.join(t1, old));
    }
    execFileSync(INSTALL, ['--targets', targets], { encoding: 'utf8' });
    for (const old of RETIRED_SKILLS) {
      assert.equal(fs.existsSync(path.join(t1, old)), false);
      assert.throws(() => fs.lstatSync(path.join(t1, old)));
    }
    for (const target of [t1, t2]) {
      for (const skill of EXPECTED_SKILLS) {
        const dest = path.join(target, skill);
        assert.equal(fs.lstatSync(dest).isSymbolicLink(), true);
        assert.equal(fs.readlinkSync(dest), path.join(ROOT, 'skills', skill));
      }
    }

    // 3. Re-running is idempotent
    const idemOut = execFileSync(INSTALL, ['--targets', targets], { encoding: 'utf8' });
    assert.match(idemOut, /\[ok\]/);

    // 4. Uninstall cleanly removes managed symlinks
    execFileSync(INSTALL, ['--uninstall', '--targets', targets], { encoding: 'utf8' });
    for (const target of [t1, t2]) {
      for (const skill of EXPECTED_SKILLS) {
        assert.equal(fs.existsSync(path.join(target, skill)), false);
      }
    }

    // 5. Refuses to clobber non-symlink directory without --force
    const blocker = path.join(t1, 'dieter');
    fs.mkdirSync(blocker, { recursive: true });
    assert.throws(() => {
      execFileSync(INSTALL, ['--targets', t1], { stdio: 'pipe' });
    });

    // 6. --force replaces non-symlink directory
    execFileSync(INSTALL, ['--force', '--targets', t1], { encoding: 'utf8' });
    assert.equal(fs.lstatSync(blocker).isSymbolicLink(), true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
