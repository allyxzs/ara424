import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
let child, base;

async function freePort() {
  const srv = createServer();
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
  const { port } = srv.address();
  await new Promise((resolve) => srv.close(resolve));
  return port;
}

before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  const env = { ...process.env, PORT: String(port) };
  delete env.BRAVE_SEARCH_API_KEY;
  child = spawn(process.execPath, ['server.js'], { cwd: root, env, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(`${base}/api/health`)).ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('servidor não subiu');
});

after(() => child?.kill());

test('GET / serve o painel', async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /ARA 424/);
});

test('GET /api/health sem chave Brave indica busca ao vivo desligada', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, liveSearch: false });
});

test('POST /api/research rejeita alegação curta', async () => {
  const res = await fetch(`${base}/api/research`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ claim: 'curta' }),
  });
  assert.equal(res.status, 400);
});

test('POST /api/research sem chave retorna 503 honesto (demo continua)', async () => {
  const res = await fetch(`${base}/api/research`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ claim: 'Uma alegação longa o bastante para testar' }),
  });
  assert.equal(res.status, 503);
  assert.match((await res.json()).error, /BRAVE_SEARCH_API_KEY/);
});

test('rota inexistente retorna 404', async () => {
  assert.equal((await fetch(`${base}/nao-existe`)).status, 404);
});
