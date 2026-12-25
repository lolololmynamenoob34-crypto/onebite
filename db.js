import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

export function openDb(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000;');
  const dir = join(import.meta.dirname, 'migrations');
  let version = db.prepare('PRAGMA user_version').get().user_version;
  for (const file of readdirSync(dir).sort()) {
    const n = parseInt(file, 10);
    if (n <= version) continue;
    db.exec(`BEGIN; ${readFileSync(join(dir, file), 'utf8')}; PRAGMA user_version=${n}; COMMIT;`);
    version = n;
  }
  return db;
}
