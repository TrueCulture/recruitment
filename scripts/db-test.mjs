// Proves the rules in db/ (critic gate, experiment decisions, run log) on a throwaway Postgres on this machine:
// builds the database from db/0*.sql, runs db/tests/*.sql and compares every step with the "-- EXPECT {...}"
// lines in that file. The real database is never touched, so nobody has to confirm anything.
//
//   npm run test:db
import { spawnSync } from 'node:child_process';
import { chownSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const root = new URL('..', import.meta.url).pathname;

/** Folder with initdb and pg_ctl: on the PATH, or the newest Debian/Ubuntu installation. */
function postgresBin() {
  const onPath = (process.env.PATH ?? '').split(':').find((dir) => dir && existsSync(join(dir, 'initdb')));
  if (onPath) return onPath;
  const base = '/usr/lib/postgresql';
  const versions = existsSync(base) ? readdirSync(base).sort((a, b) => Number(b) - Number(a)) : [];
  return versions.map((v) => join(base, v, 'bin')).find((dir) => existsSync(join(dir, 'initdb')));
}

const bin = postgresBin();
if (!bin) {
  console.error('Geen Postgres gevonden op deze computer (initdb ontbreekt). De databaseregels zijn niet getest.');
  process.exit(2);
}

// Postgres refuses to run as root: use the postgres user that comes with the installation.
let owner = {};
if (process.getuid?.() === 0) {
  const id = (flag) => Number(spawnSync('id', [flag, 'postgres'], { encoding: 'utf8' }).stdout);
  owner = { uid: id('-u'), gid: id('-g') };
}

const dir = mkdtempSync(join(tmpdir(), 'rec-db-'));
if (owner.uid) chownSync(dir, owner.uid, owner.gid);
const data = join(dir, 'data');

function run(command, args, input) {
  return spawnSync(join(bin, command), args, {
    ...owner,
    cwd: dir,
    env: { PATH: process.env.PATH, HOME: dir, LC_ALL: 'C.UTF-8' },
    input,
    encoding: 'utf8',
    stdio: command === 'pg_ctl' ? 'ignore' : 'pipe', // the server would keep a pipe open
    maxBuffer: 64 * 1024 * 1024,
  });
}

const psql = (sql) => run('psql', ['-X', '-q', '-h', dir, '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1'], sql);

function must(result, what) {
  if (result.status !== 0) throw new Error(`${what} mislukt:\n${result.stderr ?? result.error ?? ''}`);
}

let failures = 0;
try {
  must(run('initdb', ['-D', data, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--no-sync']), 'Database aanmaken');
  must(run('pg_ctl', ['-D', data, '-w', '-l', join(dir, 'log'), '-o', `-k ${dir} -c listen_addresses= -c fsync=off -c timezone=UTC`, 'start']), 'Database starten');

  // The roles Supabase brings along.
  must(psql('create role anon; create role authenticated; create role service_role;'), 'Rollen aanmaken');
  const files = readdirSync(join(root, 'db')).filter((f) => /^\d+_.*\.sql$/.test(f)).sort();
  for (const file of files) must(psql(readFileSync(join(root, 'db', file), 'utf8')), `db/${file}`);
  console.log(`Database opgebouwd uit ${files.length} bestanden.`);

  for (const file of readdirSync(join(root, 'db/tests')).filter((f) => f.endsWith('.sql')).sort()) {
    const sql = readFileSync(join(root, 'db/tests', file), 'utf8');
    const expected = Object.assign({}, ...[...sql.matchAll(/^-- EXPECT (\{.*\})$/gm)].map((m) => JSON.parse(m[1])));
    const { stderr } = psql(sql);
    const found = stderr.match(/TESTRESULT (\{.*\})$/m);
    if (!found) {
      failures += 1;
      console.log(`\n${file}: geen uitkomst\n${stderr}`);
      continue;
    }
    const actual = JSON.parse(found[1]);
    const names = [...new Set([...Object.keys(expected), ...Object.keys(actual)])].sort();
    const wrong = names.filter((name) => !isDeepStrictEqual(actual[name], expected[name]));
    failures += wrong.length;
    console.log(`\n${file}: ${names.length - wrong.length} van ${names.length} stappen zoals verwacht`);
    for (const name of wrong) {
      console.log(`  FOUT ${name}\n    verwacht: ${JSON.stringify(expected[name])}\n    gekregen: ${JSON.stringify(actual[name])}`);
    }
  }
} catch (error) {
  failures += 1;
  console.error(error.message);
} finally {
  run('pg_ctl', ['-D', data, '-w', '-m', 'immediate', 'stop']);
  rmSync(dir, { recursive: true, force: true });
}
console.log(failures ? `\n${failures} fout(en).` : '\nAlle databaseregels kloppen.');
process.exit(failures ? 1 : 0);
