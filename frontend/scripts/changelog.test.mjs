import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generateChangelog } from './generate-changelog.mjs';

test('history reflects real Git commits without bodies or author information', () => {
  const root = mkdtempSync(join(tmpdir(), 'app-changelog-'));
  try {
    const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' }).trim();
    git('init', '-q'); git('config', 'user.name', 'Fixture'); git('config', 'user.email', 'fixture@example.invalid');
    writeFileSync(join(root, 'file'), 'one'); git('add', 'file');
    git('commit', '-qm', 'feat: show <safe> & quoted "text" [skip ci]\n\nPrivate body is excluded.');
    const output = join(root, 'generated', 'changelog.json');
    const data = generateChangelog(root, output, 'owner/app');
    assert.equal(data.sourceRevision, git('rev-parse', 'HEAD'));
    assert.equal(data.entries[0].subject, 'feat: show <safe> & quoted "text"');
    assert.equal(data.historyLimited, false);
    assert.equal(data.entries.length, 1);
    assert.equal(readFileSync(output, 'utf8').includes('Private body'), false);
    assert.equal(readFileSync(output, 'utf8').includes('fixture@example'), false);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('source archives retain an honest, offline snapshot; invalid snapshots fail', () => {
  const root = mkdtempSync(join(tmpdir(), 'app-archive-'));
  const output = join(root, 'changelog.json');
  try {
    const snapshot = { schemaVersion: 1, repository: 'owner/app', sourceRevision: 'a'.repeat(40), historyKind: 'snapshot', entries: [] };
    writeFileSync(output, JSON.stringify(snapshot));
    assert.deepEqual(generateChangelog(root, output, 'owner/app'), snapshot);
    assert.throws(() => generateChangelog(root, output, 'other/app'), /invalid/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('an archive nested inside a different checkout does not expose that checkout history', () => {
  const root = mkdtempSync(join(tmpdir(), 'parent-repo-'));
  try {
    execFileSync('git', ['-C', root, 'init', '-q']);
    const nested = join(root, 'archive'); mkdirSync(nested);
    const output = join(nested, 'changelog.json');
    const snapshot = { schemaVersion: 1, repository: 'owner/app', sourceRevision: 'b'.repeat(40), historyKind: 'snapshot', entries: [] };
    writeFileSync(output, JSON.stringify(snapshot));
    assert.deepEqual(generateChangelog(nested, output, 'owner/app'), snapshot);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
