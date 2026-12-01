'use strict';

// In-app updates from GitHub releases. The Linux AppImage replaces itself and restarts; other builds
// (Windows installer/portable, running from source) get the release page opened instead.
const fs = require('node:fs');
const crypto = require('node:crypto');

const REPO = 'DevGnott/ChessDesktopMini';
const API_URL = `https://api.github.com/repos/${REPO}/releases/latest`;
const DOWNLOAD_HOSTS = new Set(['github.com', 'objects.githubusercontent.com', 'release-assets.githubusercontent.com']);

function parseVersion(version) {
  const match = String(version ?? '').trim().replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)/);
  return match ? match.slice(1).map(Number) : null;
}

function isNewer(latest, current) {
  const a = parseVersion(latest);
  const b = parseVersion(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return false;
}

// The x64 AppImage of a release (the only build that can update itself).
function pickAppImage(assets) {
  return (assets ?? []).find((a) => /\.AppImage$/i.test(a.name ?? '') && !/arm64|aarch64/i.test(a.name)) ?? null;
}

async function checkForUpdate(currentVersion, userAgent) {
  let response;
  try {
    response = await fetch(API_URL, { headers: { 'User-Agent': userAgent, Accept: 'application/vnd.github+json' } });
  } catch {
    throw new Error('No connection to GitHub.');
  }
  if (response.status === 404) return { current: currentVersion, latest: null, newer: false };
  if (!response.ok) throw new Error(`GitHub answered with ${response.status}. Try again later.`);
  const release = await response.json();
  const latest = String(release.tag_name ?? '').replace(/^v/i, '');
  const asset = pickAppImage(release.assets);
  return {
    current: currentVersion,
    latest,
    newer: isNewer(latest, currentVersion),
    pageUrl: String(release.html_url ?? ''),
    asset: asset && { name: asset.name, url: asset.browser_download_url, size: asset.size, digest: asset.digest ?? null }
  };
}

const allowedUrl = (raw) => {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && DOWNLOAD_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
};

// Downloads the AppImage next to target, checks size and SHA-256 (when GitHub provides it), then
// atomically replaces target. Linux keeps the running AppImage mounted, so replacing it is safe.
async function downloadAppImage(asset, target, userAgent, onProgress = () => {}) {
  if (!allowedUrl(asset.url)) throw new Error('Unexpected download location.');
  const response = await fetch(asset.url, { headers: { 'User-Agent': userAgent } });
  if (!response.ok || !response.body || !allowedUrl(response.url)) throw new Error(`Download failed (${response.status}).`);
  const total = Number(response.headers.get('content-length')) || asset.size || 0;
  const tmp = `${target}.update-${process.pid}`;
  const out = fs.createWriteStream(tmp, { mode: 0o755 });
  const hash = crypto.createHash('sha256');
  let done = 0;
  try {
    for await (const chunk of response.body) {
      hash.update(chunk);
      done += chunk.length;
      if (!out.write(chunk)) await new Promise((resolve) => out.once('drain', resolve));
      onProgress(total ? Math.min(done / total, 1) : 0);
    }
    await new Promise((resolve, reject) => out.end((error) => (error ? reject(error) : resolve())));
    if (asset.size && done !== asset.size) throw new Error('The download is incomplete.');
    if (String(asset.digest).startsWith('sha256:') && hash.digest('hex') !== asset.digest.slice(7)) {
      throw new Error('The download is corrupted (checksum mismatch).');
    }
    fs.chmodSync(tmp, 0o755);
    fs.renameSync(tmp, target);
  } catch (error) {
    out.destroy();
    fs.rmSync(tmp, { force: true });
    throw error.code === 'EACCES' ? new Error('No permission to replace the app file.') : error;
  }
}

module.exports = { checkForUpdate, downloadAppImage, isNewer, pickAppImage, parseVersion };
