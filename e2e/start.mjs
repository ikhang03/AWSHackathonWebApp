// Starts the app for e2e on a fresh database: delete the e2e DB, then run `npm run dev`.
// Playwright kills the whole process tree when the run ends.
import { rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

rmSync('backend/data/e2e.db', { force: true });
rmSync('backend/data/e2e.db-journal', { force: true });

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const child = spawn('npm run dev', {
  cwd: repoRoot,
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, SHOP_DB: 'data/e2e.db' },
});

child.on('exit', (code) => process.exit(code ?? 0));
