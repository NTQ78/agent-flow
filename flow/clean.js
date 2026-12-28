// Frees the disk a finished card still holds: test builds, headless browser profiles, copied
// node_modules and big test logs. Everything else in the card's folder (notes, scripts, shots) stays.
//
//   node ~/.claude/flow/clean.js <project> <folder> [<folder> ...]            show what would go
//   node ~/.claude/flow/clean.js <project> <folder> [<folder> ...] --delete   delete it, for good
//
// It works only on direct children of D:\Agent-Projects\<project>\ (CONVENTIONS section 1), so a repo or a
// release package is out of reach. A folder that holds a link is kept, because a link may lead into
// a shared tree; a folder with an open file is kept, because something still runs from it; a build
// with notes lying in it is kept, because notes cannot be rebuilt.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.env.AGENT_PROJECTS ?? 'D:\\Agent-Projects';
const BIG_LOG = 20 * 1024 * 1024;
const args = process.argv.slice(2);
const go = args.includes('--delete');
const [project, ...names] = args.filter((a) => a !== '--delete');
const NOTES = /\.(md|sql|py|docx|xlsx|pdf|png)$/i;
const plain = /^(?!\.+$)[\w.-]+$/;

if (!project || !names.length || ![project, ...names].every((n) => plain.test(n))) {
  console.error('usage: clean.js <project> <folder> [<folder> ...] [--delete]');
  process.exit(2);
}

const isLink = (p) => fs.lstatSync(p).isSymbolicLink(); // true for a Windows junction too
const mb = (bytes) => `${Math.round(bytes / 1024 / 1024)} MB`;

function kindOf(dir, entries) {
  const has = (test) => entries.some((e) => test(e.name));
  if (path.basename(dir) === 'node_modules') return 'node_modules';
  if (has((n) => n.endsWith('.deps.json')) && has((n) => n.endsWith('.dll'))) return 'build';
  if (has((n) => n === 'Local State') && has((n) => n === 'Default')) return 'browser profile';
  return null;
}

function measure(dir) {
  let bytes = 0;
  let link = null;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isSymbolicLink()) link ??= p;
    else if (e.isDirectory()) {
      const inner = measure(p);
      bytes += inner.bytes;
      link ??= inner.link;
    } else bytes += fs.statSync(p).size;
  }
  return { bytes, link };
}

function find(dir, found, top = false) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const kind = top ? null : kindOf(dir, entries); // the card's own folder is never one of these
  if (kind) {
    const note = kind === 'build' && entries.find((e) => e.isFile() && NOTES.test(e.name));
    found.push({ path: dir, kind, note: note?.name, ...measure(dir) });
    return found;
  }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isSymbolicLink() || e.name === '.git') continue;
    if (e.isDirectory()) find(p, found);
    else if (/\.(log|trx)$/i.test(e.name)) {
      const { size } = fs.statSync(p);
      if (size >= BIG_LOG) found.push({ path: p, kind: 'test log', bytes: size, link: null });
    }
  }
  return found;
}

let freed = 0;
let kept = 0;
for (const name of names) {
  const base = path.join(ROOT, project, name);
  if (!fs.existsSync(base)) {
    console.log(`${name}: no folder`);
    continue;
  }
  if (isLink(base)) {
    console.log(`${name}: is a link, kept`);
    kept++;
    continue;
  }
  for (const f of find(base, [], true)) {
    const label = `${f.kind}, ${mb(f.bytes)}, ${path.relative(path.join(ROOT, project), f.path)}`;
    if (f.link || f.note) {
      console.log(`kept (holds ${f.link ? 'a link' : f.note}): ${label}`);
      kept++;
      continue;
    }
    if (go) {
      // Windows refuses to rename a folder with an open file in it, so nothing is half deleted.
      const doomed = `${f.path}.deleting-${process.pid}`;
      try {
        fs.renameSync(f.path, doomed);
      } catch (e) {
        console.log(`kept (in use, ${e.code}): ${label}`);
        kept++;
        continue;
      }
      fs.rmSync(doomed, { recursive: true, force: true, maxRetries: 3 });
    }
    freed += f.bytes;
    console.log(`${go ? 'deleted' : 'would delete'}: ${label}`);
  }
}
console.log(`${go ? 'freed' : 'would free'} ${mb(freed)}${kept ? `, kept ${kept}` : ''}`);
