#!/usr/bin/env node
// One heavy test suite at a time on this machine, whichever session starts it.
//   node suite.js [--min-free 6] [--wait 90] <label> -- <command> [args...]
// The turn is a listening localhost port, so it is given back even when the holder is killed: there is
// no lock file to go stale. A killed run also takes its command down with it. Then it waits for free
// memory, runs the command and passes its exit code on. Exit 75 = gave up waiting, nothing was run.
import net from 'node:net';
import os from 'node:os';
import { spawn } from 'node:child_process';

const PORT = Number(process.env.SUITE_PORT || 47831);
const argv = process.argv.slice(2);
const cut = argv.indexOf('--');
const head = cut < 0 ? [] : argv.slice(0, cut);
const command = cut < 0 ? [] : argv.slice(cut + 1);
const option = (name, fallback) => {
  const i = head.indexOf(name);
  return i < 0 ? fallback : Number(head.splice(i, 2)[1]);
};
const minFree = option('--min-free', 6);
const waitMinutes = option('--wait', 90);
const label = head.join(' ');
if (!label || command.length === 0 || !(minFree >= 0) || !(waitMinutes > 0)) {
  console.error('usage: node suite.js [--min-free GB] [--wait minutes] <label> -- <command> [args...]');
  process.exit(64);
}

const say = (text) => console.error(`[suite ${new Date().toTimeString().slice(0, 8)}] ${text}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const freeGb = () => os.freemem() / 1024 ** 3;
const deadline = Date.now() + waitMinutes * 60_000;

/** A server holding the turn, or null when another run has it. */
const tryTurn = () =>
  new Promise((resolve, reject) => {
    const since = new Date().toTimeString().slice(0, 5);
    const server = net.createServer((s) => {
      s.on('error', () => {});
      s.end(`${label} (pid ${process.pid}, since ${since})`);
    });
    server.once('error', (e) => (e.code === 'EADDRINUSE' ? resolve(null) : reject(e)));
    server.listen({ port: PORT, host: '127.0.0.1', exclusive: true }, () => resolve(server));
  });

const holder = () =>
  new Promise((resolve) => {
    let text = '';
    const s = net.connect(PORT, '127.0.0.1');
    s.setTimeout(2000, () => s.destroy());
    s.on('data', (d) => (text += d));
    s.on('error', () => {});
    s.on('close', () => resolve(text || 'another run'));
  });

const giveUp = (why) => {
  say(`gave up after ${waitMinutes} min: ${why}. The command was NOT run.`);
  process.exit(75);
};

(async () => {
  let server, told = 0;
  while (!(server = await tryTurn())) {
    const who = await holder();
    if (Date.now() > deadline) giveUp(`waiting for ${who}`);
    if (Date.now() - told > 60_000) { say(`waiting for ${who}`); told = Date.now(); }
    await sleep(2000);
  }
  told = 0;
  while (freeGb() < minFree) {
    if (Date.now() > deadline) giveUp(`only ${freeGb().toFixed(1)} GB of memory free`);
    if (Date.now() - told > 60_000) { say(`waiting for memory: ${freeGb().toFixed(1)} GB free, need ${minFree}`); told = Date.now(); }
    await sleep(5000);
  }

  const started = Date.now();
  let low = freeGb();
  const meter = setInterval(() => (low = Math.min(low, freeGb())), 2000);
  say(`running ${label} (${low.toFixed(1)} GB free)`);
  // npm and npx are .cmd files on Windows and need a shell; everything else runs without one.
  const shell = process.platform === 'win32' && /^(npm|npx)$/.test(command[0]);
  const args = shell ? command.slice(1).map((a) => (/[\s&|<>^"]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a)) : command.slice(1);
  const child = spawn(command[0], args, { stdio: 'inherit', shell });
  // Killing this process does not kill the command on Windows. A small watcher outlives us and does it,
  // so a stopped run cannot keep its memory while the next one takes the turn.
  if (process.platform === 'win32' && child.pid) {
    const watch = `const alive = (p) => { try { process.kill(p, 0); return true; } catch { return false; } };
      setInterval(() => {
        if (!alive(${child.pid})) process.exit();
        if (alive(${process.pid})) return;
        require('node:child_process').spawnSync('taskkill', ['/PID', '${child.pid}', '/T', '/F']);
        process.exit();
      }, 1000);`;
    spawn(process.execPath, ['-e', watch], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  }
  child.on('error', (e) => { say(`could not start: ${e.message}`); process.exit(127); });
  child.on('exit', (code, signal) => {
    clearInterval(meter);
    say(`${label} ended with ${signal ?? code} after ${Math.round((Date.now() - started) / 1000)} s, lowest free memory ${low.toFixed(1)} GB`);
    server.close();
    process.exit(code ?? 1);
  });
})();
