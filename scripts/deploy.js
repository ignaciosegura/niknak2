// Deploys the contents of ./src to SFTP_REMOTE_DIR.
//  - uploads only changed files (different size, or local mtime newer than remote)
//  - deletes remote files/folders that no longer exist locally (orphans)
// Run with: npm run deploy   (reads credentials from .env)

import { readdir, stat, readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import SftpClient from 'ssh2-sftp-client';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');

// Never uploaded, never counted as local files.
const IGNORED_LOCAL = new Set(['.DS_Store', '.gitkeep', 'Thumbs.db']);

// Remote top-level entries the deploy must never delete (managed by the host).
// .well-known holds SSL/Let's Encrypt validation files.
const PROTECTED_REMOTE = new Set(['.well-known', 'cgi-bin']);

function fail(msg) {
  console.error(`\nDeploy aborted: ${msg}`);
  process.exit(1);
}

function env(name, required = true) {
  const v = process.env[name]?.trim();
  if (required && !v) fail(`missing ${name} (see .env.example)`);
  return v;
}

function validateRemoteDir(dir) {
  if (!dir.startsWith('/')) fail('SFTP_REMOTE_DIR must be an absolute path');
  const parts = dir.split('/').filter(Boolean);
  if (parts.includes('..') || parts.includes('.') || parts.includes('~')) {
    fail('SFTP_REMOTE_DIR must not contain ".", ".." or "~"');
  }
  // Guards against "/", "/home", "/home/user" and similar: the site directory
  // is always nested deeper than a home directory.
  if (parts.length < 3) fail(`SFTP_REMOTE_DIR "${dir}" is too shallow to be a site directory`);
  return '/' + parts.join('/');
}

// Map of relative posix path -> { type: 'file'|'dir', size, mtime }
async function walkLocal(dir, rel = '') {
  const out = new Map();
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (IGNORED_LOCAL.has(entry.name)) continue;
    const relPath = rel ? `${rel}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.set(relPath, { type: 'dir' });
      for (const [k, v] of await walkLocal(full, relPath)) out.set(k, v);
    } else if (entry.isFile()) {
      const s = await stat(full);
      out.set(relPath, { type: 'file', size: s.size, mtime: s.mtimeMs });
    }
  }
  return out;
}

async function walkRemote(sftp, dir, rel = '') {
  const out = new Map();
  for (const item of await sftp.list(path.posix.join(dir, rel))) {
    const relPath = rel ? `${rel}/${item.name}` : item.name;
    if (item.type === 'd') {
      out.set(relPath, { type: 'dir' });
      for (const [k, v] of await walkRemote(sftp, dir, relPath)) out.set(k, v);
    } else if (item.type === '-') {
      out.set(relPath, { type: 'file', size: item.size, mtime: item.modifyTime });
    }
    // symlinks and others are left alone
  }
  return out;
}

const isProtected = (rel) => PROTECTED_REMOTE.has(rel.split('/')[0]);

async function main() {
  const remoteDir = validateRemoteDir(env('SFTP_REMOTE_DIR'));

  const config = {
    host: env('SFTP_HOST'),
    port: Number(env('SFTP_PORT', false) || 22),
    username: env('SFTP_USER'),
  };
  const keyPath = env('SFTP_PRIVATE_KEY_PATH', false);
  if (keyPath) {
    config.privateKey = await readFile(keyPath.replace(/^~(?=\/)/, homedir()));
    const pass = env('SFTP_PASSPHRASE', false);
    if (pass) config.passphrase = pass;
  } else {
    config.password = env('SFTP_PASSWORD');
  }
  const fingerprint = env('SFTP_HOST_FINGERPRINT', false);
  if (fingerprint) {
    config.hostHash = 'sha256';
    config.hostVerifier = (hash) => hash.toLowerCase() === fingerprint.toLowerCase();
  }

  const local = await walkLocal(ROOT);
  if (![...local.values()].some((v) => v.type === 'file')) {
    fail('src/ contains no files; refusing to deploy (it would delete everything remote)');
  }

  const sftp = new SftpClient();
  await sftp.connect(config);
  try {
    if (!(await sftp.exists(remoteDir))) await sftp.mkdir(remoteDir, true);
    const remote = await walkRemote(sftp, remoteDir);

    // 1. Create missing directories (parents first thanks to sorted order).
    const localDirs = [...local].filter(([, v]) => v.type === 'dir').map(([k]) => k).sort();
    for (const rel of localDirs) {
      if (remote.get(rel)?.type !== 'dir') await sftp.mkdir(path.posix.join(remoteDir, rel), true);
    }

    // 2. Upload new/changed files.
    let uploaded = 0;
    let skipped = 0;
    for (const [rel, info] of local) {
      if (info.type !== 'file') continue;
      const r = remote.get(rel);
      const unchanged = r?.type === 'file' && r.size === info.size && info.mtime <= r.mtime;
      if (unchanged) {
        skipped++;
        continue;
      }
      console.log(`  upload  ${rel}`);
      await sftp.fastPut(path.join(ROOT, rel), path.posix.join(remoteDir, rel));
      uploaded++;
    }

    // 3. Delete orphans: files first, then directories, deepest first.
    const orphans = [...remote].filter(([rel]) => !local.has(rel) && !isProtected(rel));
    const orphanFiles = orphans.filter(([, v]) => v.type === 'file');
    const orphanDirs = orphans
      .filter(([, v]) => v.type === 'dir')
      .sort((a, b) => b[0].split('/').length - a[0].split('/').length);
    for (const [rel] of orphanFiles) {
      console.log(`  delete  ${rel}`);
      await sftp.delete(path.posix.join(remoteDir, rel));
    }
    for (const [rel] of orphanDirs) {
      console.log(`  rmdir   ${rel}`);
      await sftp.rmdir(path.posix.join(remoteDir, rel), false);
    }

    console.log(
      `\nDone: ${uploaded} uploaded, ${skipped} unchanged, ${orphanFiles.length + orphanDirs.length} deleted.`,
    );
    console.log(
      '\nREMINDER: flush SiteGround Dynamic Cache for BOTH niknak.es and niknakstudio.com\n' +
        '(Site Tools -> Speed -> Caching), or visitors may keep getting the old page.',
    );
  } finally {
    await sftp.end();
  }
}

main().catch((err) => fail(err.message));
