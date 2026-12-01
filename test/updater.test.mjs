import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const { isNewer, pickAppImage, downloadAppImage } = createRequire(import.meta.url)('../src/updater.js');

test('version comparison', () => {
  assert.equal(isNewer('v1.5.0', '1.4.1'), true);
  assert.equal(isNewer('1.4.1', '1.4.1'), false);
  assert.equal(isNewer('1.10.0', '1.9.9'), true);
  assert.equal(isNewer('1.2.1', '1.4.1'), false);
  assert.equal(isNewer('garbage', '1.0.0'), false);
});

test('picks the x64 AppImage asset', () => {
  const assets = [{ name: 'Setup-1.5.0.exe' }, { name: 'Chess-Desktop-Mini-1.5.0-arm64.AppImage' }, { name: 'Chess-Desktop-Mini-1.5.0.AppImage' }];
  assert.equal(pickAppImage(assets).name, 'Chess-Desktop-Mini-1.5.0.AppImage');
  assert.equal(pickAppImage([{ name: 'x.exe' }]), null);
});

function fakeFetch(bytes) {
  return async () => ({
    ok: true, status: 200, url: 'https://objects.githubusercontent.com/x',
    headers: new Headers({ 'content-length': String(bytes.length) }),
    body: new ReadableStream({ start(c) { c.enqueue(bytes); c.close(); } })
  });
}

test('download replaces the app only when size and checksum match', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cdm-upd-'));
  const target = path.join(dir, 'app.AppImage');
  fs.writeFileSync(target, 'old');
  const bytes = new TextEncoder().encode('new app image');
  const sha = crypto.createHash('sha256').update(bytes).digest('hex');
  const realFetch = globalThis.fetch;
  try {
    globalThis.fetch = fakeFetch(bytes);
    const asset = { url: 'https://github.com/x/y.AppImage', size: bytes.length, digest: `sha256:${'0'.repeat(64)}` };
    await assert.rejects(downloadAppImage(asset, target, 'test'), /checksum/);
    assert.equal(fs.readFileSync(target, 'utf8'), 'old');
    assert.deepEqual(fs.readdirSync(dir), ['app.AppImage']); // temp file cleaned up
    await assert.rejects(downloadAppImage({ ...asset, url: 'https://evil.example/x' }, target, 'test'), /Unexpected/);

    const progress = [];
    await downloadAppImage({ ...asset, digest: `sha256:${sha}` }, target, 'test', (p) => progress.push(p));
    assert.equal(fs.readFileSync(target, 'utf8'), 'new app image');
    assert.equal(progress.at(-1), 1);
    assert.ok(fs.statSync(target).mode & 0o100, 'executable');
  } finally {
    globalThis.fetch = realFetch;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
