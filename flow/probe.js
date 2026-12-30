#!/usr/bin/env node
// Browser probes on a budget: at most 2 headless browsers on this machine, whichever session starts them,
// one web server for all of them, and nothing left running afterwards.
//   node probe.js [--combos pairs|all|vi-375-classic,...] [--server "<cmd with {port}>" | --app <url>]
//                 [--out <dir>] [--timeout 300] [--first-fail] <label> -- <command {locale} {width} {look}> [+ <command>]
// Each command gets PROBE_APP, PROBE_CDP, PROBE_LOOK in its environment and exits non-zero on a failure.
// `pairs` (the default) is 4 runs in which every two settings meet: each locale at each width, in each look.
// Exit 0 = all passed, 1 = something failed, 75 = gave up waiting, nothing was run.
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const SLOTS = [47841, 47842]; // one listening port per browser allowed on the machine
const SUITE = 47831; // suite.js's turn: a probe beside a full suite times out at random
const COMBOS = {
  pairs: ['vi-375-classic', 'vi-1440-modern', 'en-375-modern', 'en-1440-classic'],
  all: ['vi', 'en'].flatMap((l) => ['375', '1440'].flatMap((w) => ['classic', 'modern'].map((k) => `${l}-${w}-${k}`))),
};

const argv = process.argv.slice(2);
const cut = argv.indexOf('--');
const head = cut < 0 ? [] : argv.slice(0, cut);
const take = (name, fallback) => {
  const i = head.indexOf(name);
  return i < 0 ? fallback : head.splice(i, 2)[1];
};
const flag = (name) => head.includes(name) && Boolean(head.splice(head.indexOf(name), 1));
const combos = take('--combos', 'pairs');
const serverCommand = take('--server', '');
const appUrl = take('--app', '');
const out = path.resolve(take('--out', path.join(os.tmpdir(), 'probe')));
const timeoutS = Number(take('--timeout', 300));
const waitMinutes = Number(take('--wait', 60));
const firstFail = flag('--first-fail');
const label = head.join(' ');
const commands = [[]];
for (const a of cut < 0 ? [] : argv.slice(cut + 1)) a === '+' ? commands.push([]) : commands.at(-1).push(a);
const list = COMBOS[combos] ?? combos.split(',');
if (!label || commands.some((c) => c.length === 0) || !(serverCommand || appUrl) || !list.every((c) => /^\w+-\d+-\w+$/.test(c))) {
  console.error('usage: node probe.js [--combos pairs|all|vi-375-classic,...] [--server "<cmd {port}>" | --app <url>] [--out dir] [--timeout s] [--first-fail] <label> -- <command {locale} {width} {look}> [+ <command>]');
  process.exit(64);
}

const say = (text) => console.error(`[probe ${new Date().toTimeString().slice(0, 8)}] ${text}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const deadline = Date.now() + waitMinutes * 60_000;
const hold = (port) =>
  new Promise((resolve, reject) => {
    const s = net.createServer((c) => c.on('error', () => {}).end(`${label} (pid ${process.pid})`));
    s.once('error', (e) => (e.code === 'EADDRINUSE' ? resolve(null) : reject(e)));
    s.listen({ port, host: '127.0.0.1', exclusive: true }, () => resolve(s));
  });
/** Who holds a port ("LF-9 (pid 1, since 09:00)"), or null when it is free. */
const holder = (port) =>
  new Promise((resolve) => {
    let text = '';
    const s = net.connect(port, '127.0.0.1');
    s.setTimeout(1500, () => s.destroy());
    s.on('data', (d) => (text += d));
    s.on('error', () => resolve(null));
    s.on('close', () => resolve(text || 'another run'));
  });
const freePort = () =>
  new Promise((resolve) => {
    const s = net.createServer().listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
const reachable = (url) =>
  new Promise((resolve) => {
    http.get(url, (r) => (r.resume(), resolve(r.statusCode < 500))).on('error', () => resolve(false));
  });

// Everything started here is recorded, ended with its whole tree, and then looked for again.
const started = new Set();
const endTree = (pid) =>
  process.platform === 'win32'
    ? spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' })
    : (() => { try { process.kill(pid, 'SIGKILL'); } catch { /* gone */ } })();
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
/** Stopping this process does not stop its children on Windows: a small watcher outlives it and does. */
function guard(pid) {
  started.add(pid);
  if (process.platform !== 'win32') return;
  const code = `const alive=(p)=>{try{process.kill(p,0);return true}catch{return false}};setInterval(()=>{if(!alive(${pid}))process.exit();if(alive(${process.pid}))return;require('node:child_process').spawnSync('taskkill',['/PID','${pid}','/T','/F']);process.exit()},1000)`;
  spawn(process.execPath, ['-e', code], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
}
const chrome = () =>
  process.env.CHROME ||
  ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));

async function until(check, seconds, what) {
  const end = Date.now() + seconds * 1000;
  while (!(await check())) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await sleep(200);
  }
}

/** A place for one browser. A single run may go beside a full suite; a whole pass waits for it to end. */
async function takeSlot(single) {
  let told = 0;
  for (;;) {
    let why = null;
    const suite = single ? null : await holder(SUITE);
    if (suite) why = `the full suite "${suite}"`;
    else if (os.freemem() / 1024 ** 3 < 3) why = `memory: ${(os.freemem() / 1024 ** 3).toFixed(1)} GB free`;
    else {
      for (const port of SLOTS) {
        const s = await hold(port);
        if (s) return s;
      }
      why = `both browser places: ${await holder(SLOTS[0])}, ${await holder(SLOTS[1])}`;
    }
    if (Date.now() > deadline) return null;
    if (Date.now() - told > 60_000) { say(`waiting for ${why}`); told = Date.now(); }
    await sleep(1500);
  }
}

function run(command, env, log) {
  return new Promise((resolve) => {
    const file = fs.openSync(log, 'w');
    const child = spawn(command[0], command.slice(1), { env, stdio: ['ignore', file, file] });
    if (child.pid) guard(child.pid);
    let late = false;
    const timer = setTimeout(() => { late = true; endTree(child.pid); }, timeoutS * 1000);
    const done = (code) => { clearTimeout(timer); started.delete(child.pid); fs.closeSync(file); resolve(late ? `timeout ${timeoutS} s` : code); };
    child.on('error', (e) => done(e.message));
    child.on('exit', done);
  });
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const jobs = commands.flatMap((command) => list.map((combo) => ({ command, combo })));
  const results = [];
  // A run stopped from outside cannot delete its browser profile; the next one does, a day later.
  for (const d of fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith('probe-chrome-')).map((n) => path.join(os.tmpdir(), n)))
    try { if (Date.now() - fs.statSync(d).mtimeMs > 86_400_000) fs.rmSync(d, { recursive: true, force: true }); } catch { /* in use */ }
  const first = await takeSlot(jobs.length === 1);
  if (!first) { say(`gave up after ${waitMinutes} min. Nothing was run.`); process.exit(75); }
  const began = Date.now();

  let app = appUrl, server;
  if (serverCommand) {
    const port = await freePort();
    app = `http://localhost:${port}`;
    const [bin, ...args] = serverCommand.replaceAll('{port}', port).split(' ');
    const log = fs.openSync(path.join(out, 'server.log'), 'w');
    server = spawn(bin, args, { stdio: ['ignore', log, log], env: { ...process.env, PROBE: '1' } });
    if (server.pid) guard(server.pid);
    await until(() => reachable(app), 90, `the web server (${path.join(out, 'server.log')})`);
  }

  let stop = false;
  const work = async (slot) => {
    if (!slot) return;
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-chrome-'));
    const port = await freePort();
    const browser = spawn(chrome(), ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
    guard(browser.pid);
    try {
      await until(() => reachable(`http://127.0.0.1:${port}/json/version`), 30, 'the browser');
      for (let job; !stop && (job = jobs.shift()); ) {
        const [locale, width, look] = job.combo.split('-');
        const fill = (s) => s.replaceAll('{locale}', locale).replaceAll('{width}', width).replaceAll('{look}', look);
        const name = path.basename(job.command.find((a) => /\.(py|m?js|ts)$/.test(a)) ?? job.command[0]).replace(/\.\w+$/, '');
        const log = path.join(out, `${name}-${job.combo}.log`);
        const t = Date.now();
        const code = await run(job.command.map(fill), { ...process.env, PROBE_APP: app, PROBE_CDP: `http://127.0.0.1:${port}`, PROBE_LOOK: look, PYTHONUTF8: '1' }, log);
        const text = fs.readFileSync(log, 'utf8');
        results.push({ name, combo: job.combo, code, seconds: Math.round((Date.now() - t) / 1000), log,
          passed: (text.match(/^PASS/gm) ?? []).length, failed: text.match(/^(FAIL.*|\w*Error: .*)$/gm) ?? [] });
        if (code !== 0 && firstFail) stop = true;
      }
    } finally {
      endTree(browser.pid);
      started.delete(browser.pid);
      await sleep(300);
      try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the OS clears temp */ }
      slot.close();
    }
  };

  let crashed = null;
  try {
    // The second browser joins only when its place is free; it is never waited for.
    const more = jobs.length > 1 ? [await hold(SLOTS[0]), await hold(SLOTS[1])].filter(Boolean) : [];
    await Promise.all([first, ...more].slice(0, jobs.length).map(work));
  } catch (e) { crashed = e; }
  if (server?.pid) { endTree(server.pid); started.delete(server.pid); }
  for (const pid of started) endTree(pid);
  await sleep(200);

  results.sort((a, b) => (a.name + a.combo).localeCompare(b.name + b.combo));
  for (const r of results) {
    // A run that exits 0 without one PASS line checked nothing.
    r.ok = r.code === 0 && r.passed > 0;
    console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.name} ${r.combo}  ${r.passed} checks, ${r.seconds} s${r.ok ? '' : `, exit ${r.code}  ${r.log}`}`);
    if (!r.ok) for (const f of r.failed.slice(0, 8)) console.log(`       ${f.slice(0, 260)}`);
  }
  if (crashed) console.log(`FAIL ${crashed.message}`);
  const left = [...started].filter(alive).length;
  const bad = results.filter((r) => !r.ok).length + (crashed ? 1 : 0);
  console.log(`${label}: ${results.length - results.filter((r) => !r.ok).length}/${results.length} runs passed${jobs.length ? `, ${jobs.length} not run` : ''}, ${Math.round((Date.now() - began) / 1000)} s, left running: ${left}`);
  process.exit(bad || jobs.length || left ? 1 : 0);
})();
