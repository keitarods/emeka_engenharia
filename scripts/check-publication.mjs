import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { scanBuffer, scanText } from './security/scanner.mjs';

// Só caminho/categoria são registrados; nenhum trecho ou valor suspeito é impresso.
const args = new Set(process.argv.slice(2));
const supported = new Set(['--staged', '--history', '--build']);
if ([...args].some(arg => !supported.has(arg))) throw Error('Opção de verificação desconhecida.');
const git = (...args) => { try { return execFileSync('git', args, { maxBuffer: 120 * 1024 * 1024, stdio: ['pipe', 'pipe', 'pipe'] }); } catch { throw new Error('Falha ao ler o Git; detalhes e conteúdo foram omitidos.'); } };
const findings = []; let checked = 0; let historicBlobs = 0;
function check(file, bytes, options) {
  checked++;
  for (const category of scanBuffer(file, bytes, options)) findings.push({ file, category });
}
function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}
const staged = args.has('--staged');
const index = git('ls-files', '--stage', '-z').toString().split('\0').filter(Boolean).map(line => {
  const [info, file] = line.split('\t'); const [mode, hash, stage] = info.split(' '); return { mode, hash, stage, file };
});
if (index.some(entry => entry.stage !== '0')) throw Error('Resolva os conflitos do índice antes de publicar.');
if (staged) {
  for (const { file, mode, hash } of index) check(file, git('cat-file', 'blob', hash), { mode });
} else {
  const files = new Set([...git('ls-files', '--cached', '--others', '--exclude-standard', '-z').toString().split('\0').filter(Boolean), ...walk('public')]);
  for (const file of files) {
    if (!existsSync(file)) continue;
    const stat = lstatSync(file);
    if (stat.isSymbolicLink()) { findings.push({ file, category: 'symlink' }); continue; }
    if (stat.isFile()) check(file, readFileSync(file));
  }
}
if (args.has('--history')) {
  for (const category of scanText(git('log', '--all', '--format=%B').toString())) findings.push({ file: 'history:commit-messages', category });
  const seen = new Set();
  for (const rev of git('rev-list', '--all').toString().trim().split('\n').filter(Boolean)) {
    for (const row of git('ls-tree', '-r', '-z', rev).toString().split('\0').filter(Boolean)) {
      const [info, file] = row.split('\t'); const [mode, type, hash] = info.split(' ');
      if (type !== 'blob' || seen.has(`${hash}:${file}`)) continue;
      seen.add(`${hash}:${file}`); historicBlobs++;
      checked++;
      for (const category of scanBuffer(file, git('cat-file', 'blob', hash), { mode })) findings.push({ file: `history:${file}`, category });
    }
  }
}
if (args.has('--build')) {
  if (!existsSync('.next/BUILD_ID')) throw Error('Execute npm run build antes de examinar o bundle público.');
  for (const file of walk('.next/static')) check(file, readFileSync(file), { build: true });
}
const unique = [...new Map(findings.map(finding => [`${finding.file}:${finding.category}`, finding])).values()];
console.log(JSON.stringify({ mode: staged ? 'index' : 'worktree', checked, historicBlobs, findings: unique }, null, 2));
if (unique.length) process.exitCode = 1;
