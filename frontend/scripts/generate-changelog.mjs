import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Repository history is collected at build time, never by the browser.
export function generateChangelog(root, output, repository) {
  let top;
  const git = (...args) => execFileSync('git', ['-C', root, ...args], {
    encoding: 'utf8', timeout: 10000, maxBuffer: 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
  try { top = git('rev-parse', '--show-toplevel'); } catch { /* source archive */ }
  if (!top || realpathSync(top) !== realpathSync(root)) {
    const snapshot = JSON.parse(readFileSync(output, 'utf8'));
    if (snapshot.schemaVersion !== 1 || snapshot.repository !== repository || !Array.isArray(snapshot.entries)) {
      throw new Error('The bundled changelog is missing or invalid. Generate it from a Git checkout.');
    }
    snapshot.historyKind = 'snapshot';
    writeFileSync(output, `${JSON.stringify(snapshot, null, 2)}\n`);
    console.info('Changelog: using the bundled history snapshot (Git checkout unavailable).');
    return snapshot;
  }
  const rows = git('log', '-30', '--date-order', '--format=%H%x00%cI%x00%s');
  const entries = rows ? rows.split('\n').map(row => {
    const [sha, date, subject = ''] = row.split('\0');
    return { sha, date, subject: subject.replace(/\s*\[skip ci\]\s*/gi, ' ').trim() };
  }) : [];
  const data = {
    schemaVersion: 1, repository, sourceRevision: git('rev-parse', 'HEAD'),
    historyKind: 'git', historyLimited: git('rev-parse', '--is-shallow-repository') === 'true', entries,
  };
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, `${JSON.stringify(data, null, 2)}\n`);
  return data;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const output = fileURLToPath(new URL('../src/generated/changelog.json', import.meta.url));
  generateChangelog(root, output, 'aluminumBath/AI-PTCG');
}
