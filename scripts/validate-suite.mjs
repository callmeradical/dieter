#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS_DIR = path.join(ROOT, 'skills');
const MAX_DESCRIPTION_WORDS = 35;
const MAX_SKILL_LINES = 180;

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return null;
  const fields = {};
  for (const rawLine of match[1].split('\n')) {
    const idx = rawLine.indexOf(':');
    if (idx === -1) continue;
    const key = rawLine.slice(0, idx).trim();
    const value = rawLine.slice(idx + 1).trim();
    fields[key] = value;
  }
  return fields;
}

function extractRelativeLinks(markdown) {
  const links = [];
  const regex = /\[[^\]]+\]\(([^)]+)\)/g;
  let m;
  while ((m = regex.exec(markdown)) !== null) {
    const href = m[1].split('#')[0].trim();
    if (!href || /^(?:https?:|mailto:|file:|#)/.test(href)) continue;
    links.push(href);
  }
  return links;
}

function findFiles(dir, ext) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...findFiles(full, ext));
    else if (entry.isFile() && full.endsWith(ext)) results.push(full);
  }
  return results.sort();
}

const errors = [];
let totalDescWords = 0;

if (!fs.existsSync(SKILLS_DIR)) {
  errors.push('Missing skills/ directory.');
} else {
  const skillDirs = fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  if (skillDirs.length === 0) {
    errors.push('No skill directories found under skills/.');
  }

  for (const dirName of skillDirs) {
    const skillPath = path.join(SKILLS_DIR, dirName);
    const skillMd = path.join(skillPath, 'SKILL.md');
    if (!fs.existsSync(skillMd)) {
      errors.push(`skills/${dirName}: missing SKILL.md`);
      continue;
    }

    const content = fs.readFileSync(skillMd, 'utf8');
    const lines = content.split('\n').length;
    if (lines > MAX_SKILL_LINES) {
      errors.push(
        `skills/${dirName}/SKILL.md: ${lines} lines exceeds progressive-disclosure limit (${MAX_SKILL_LINES})`
      );
    }

    const fm = parseFrontmatter(content);
    if (!fm) {
      errors.push(`skills/${dirName}/SKILL.md: missing YAML frontmatter`);
      continue;
    }
    if (!fm.name || fm.name !== dirName) {
      errors.push(`skills/${dirName}/SKILL.md: frontmatter name "${fm.name}" must match directory "${dirName}"`);
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fm.name || '')) {
      errors.push(`skills/${dirName}/SKILL.md: name "${fm.name}" must be lowercase hyphenated`);
    }
    if (!fm.description) {
      errors.push(`skills/${dirName}/SKILL.md: missing description`);
    } else {
      const words = fm.description.split(/\s+/).filter(Boolean).length;
      const disabled = fm['disable-model-invocation'] === 'true';
      if (!disabled) {
        totalDescWords += words;
        if (words > MAX_DESCRIPTION_WORDS) {
          errors.push(
            `skills/${dirName}/SKILL.md: description has ${words} words (limit ${MAX_DESCRIPTION_WORDS})`
          );
        }
      }
      process.stdout.write(
        `  [skill] ${dirName.padEnd(16)} ${String(lines).padStart(3)} lines | ${String(words).padStart(2)} desc words\n`
      );
    }

    // Validate all relative markdown links inside SKILL.md and references/*.md
    const mdFiles = findFiles(skillPath, '.md');
    for (const mdFile of mdFiles) {
      const mdContent = fs.readFileSync(mdFile, 'utf8');
      for (const href of extractRelativeLinks(mdContent)) {
        const resolved = path.resolve(path.dirname(mdFile), href);
        if (!fs.existsSync(resolved)) {
          errors.push(
            `${path.relative(ROOT, mdFile)}: broken relative link "${href}"`
          );
        }
      }
    }
  }
}

// Syntax-check all .mjs files in scripts/, skills/, and tests/
const mjsFiles = [
  ...findFiles(path.join(ROOT, 'scripts'), '.mjs'),
  ...findFiles(SKILLS_DIR, '.mjs'),
  ...findFiles(path.join(ROOT, 'tests'), '.mjs'),
];

for (const file of mjsFiles) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (err) {
    errors.push(`${path.relative(ROOT, file)}: syntax check failed — ${err.stderr?.toString().trim()}`);
  }
}

process.stdout.write(
  `\nSummary: ${mjsFiles.length} ESM file(s) checked | total model-invoked context load: ${totalDescWords} words\n`
);

if (errors.length > 0) {
  process.stderr.write('\nValidation failed:\n');
  for (const e of errors) process.stderr.write(`  - ${e}\n`);
  process.exit(1);
}

process.stdout.write('Suite validation passed.\n');
