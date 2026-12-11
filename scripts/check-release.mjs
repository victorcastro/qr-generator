#!/usr/bin/env node
// Release gate shared by CI and deploy.
//   --base <ref>   PR mode: package.json version must be greater than the one on <ref>.
//   --no-tag       Deploy mode: tag v<version> must not exist yet (the version was bumped).
// Always: CHANGELOG.md must have a "## [<version>]" entry.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);

const errors = [];
const sh = (cmd) => execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;
if (!SEMVER.test(version)) errors.push(`package.json version "${version}" is not MAJOR.MINOR.PATCH.`);

const cmp = (a, b) => {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
  return 0;
};

// CHANGELOG entry
const changelog = readFileSync('CHANGELOG.md', 'utf8');
const escaped = version.replace(/\./g, '\\.');
if (!new RegExp(`^## \\[${escaped}\\]`, 'm').test(changelog)) {
  errors.push(`CHANGELOG.md has no "## [${version}]" entry.`);
}

// PR: version bumped against base branch
const base = value('--base');
if (base) {
  let baseVersion = null;
  try {
    baseVersion = JSON.parse(sh(`git show ${base}:package.json`)).version;
  } catch {
    console.log(`No package.json on ${base}; skipping bump check.`);
  }
  if (baseVersion && SEMVER.test(baseVersion) && cmp(version, baseVersion) <= 0) {
    errors.push(`package.json version ${version} must be greater than ${baseVersion} on ${base}.`);
  }
}

// Deploy: tag must not exist yet
if (flag('--no-tag')) {
  const exists = sh(`git tag --list v${version}`) !== '';
  if (exists) errors.push(`Tag v${version} already exists: bump package.json and add a CHANGELOG entry.`);
}

if (errors.length) {
  for (const e of errors) console.error(`::error::${e}`);
  process.exit(1);
}
console.log(`Release gate passed for v${version}.`);
