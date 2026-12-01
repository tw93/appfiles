// The reference reader: it shows what a file claims about a package and what section 9
// of SPEC.md rejects on sight. It lists and acts on nothing, so it does not follow links
// or expand wildcards, which section 9 asks of a tool before it acts. It never writes,
// moves or deletes anything, and it runs nothing from the file.

import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { MAX_FILE_BYTES, canonical, canonicalRegistration, printable, tiedToApp, validate } from './validate.mjs';

const SUPPORTED_SPEC = 0;
const PLUTIL = '/usr/bin/plutil';
const PLATFORMS = ['macos', 'windows', 'linux'];
const HERE = { darwin: 'macos', win32: 'windows', linux: 'linux' }[process.platform];
const USE_COLOR = Boolean(process.stdout.isTTY || process.env.FORCE_COLOR) && !process.env.NO_COLOR;
const paint = (code, text) => (USE_COLOR && text ? `\x1b[${code}m${text}\x1b[0m` : text);
const KIND_COLOR = {
  user: '36',
  component: '35',
  data: '33',
  config: '34',
  state: '2',
  log: '2',
  cache: '2',
  rejected: '31',
};
const MAX_ALIGN_WIDTH = 72;

const isSection = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// A hostile value can be nested too deep to stringify, so only text is shown as itself.
const brief = (value) => (typeof value === 'string' ? value : Array.isArray(value) ? '[list]' : `[${typeof value}]`);
const shownId = (id) => (Array.isArray(id) ? id.map(brief).join(', ') : brief(id));

// A package can hold a FIFO, a link out of the package or something huge at these paths.
function readRegularFile(path) {
  let stat;
  try {
    stat = lstatSync(path);
  } catch {
    return { missing: true };
  }
  if (!stat.isFile()) return { error: 'is not a regular file' };
  if (stat.size > MAX_FILE_BYTES) return { error: 'is too large' };
  try {
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(path)) };
  } catch (error) {
    return { error: error.message };
  }
}

// plutil reads what the system reads, binary plists included. With no real parser there
// is no identity, and section 9 then ignores the file.
function bundleIdentifier(app) {
  const plist = join(app, 'Contents', 'Info.plist');
  if (readRegularFile(plist).text === undefined || !existsSync(PLUTIL)) return null;
  const run = spawnSync(PLUTIL, ['-extract', 'CFBundleIdentifier', 'raw', '-o', '-', plist], { encoding: 'utf8', timeout: 5000 });
  return run.status === 0 ? run.stdout.trim() : null;
}

function bundleNames(app) {
  const plist = join(app, 'Contents', 'Info.plist');
  const names = [];
  for (const key of ['CFBundleName', 'CFBundleDisplayName']) {
    const run = spawnSync(PLUTIL, ['-extract', key, 'raw', '-o', '-', plist], { encoding: 'utf8', timeout: 5000 });
    const value = run.status === 0 ? run.stdout.trim() : '';
    if (value && !names.includes(value)) names.push(value);
  }
  return names;
}

function linksElsewhere(path) {
  try {
    return realpathSync(path) !== path;
  } catch {
    return false;
  }
}

function expand(path) {
  const xdg = { XDG_CONFIG_HOME: '.config', XDG_DATA_HOME: '.local/share', XDG_STATE_HOME: '.local/state', XDG_CACHE_HOME: '.cache' };
  return path
    .replace(/^~(?=\/)/, homedir())
    .replace(/^\$(XDG_[A-Z_]+)/, (_, name) => process.env[name] || join(homedir(), xdg[name] ?? ''))
    .replace(/^%([A-Z]+)%/, (_, name) => process.env[name] ?? '');
}

const entryErrors = (platform, field, entry, id = 'x') => {
  const section = { id, paths: [] };
  section[field] = [entry];
  return validate({ spec: SUPPORTED_SPEC, name: 'x', [platform]: section }).errors;
};

const reason = (message) => printable(message.replace(/^.*?\[\d+\]\.?(path|id|type|kind)?\s*/, ''));

// Only what this machine can answer, one lstat per entry.
function presence(platform, path) {
  if (platform !== HERE) return '';
  if (path.includes('*')) return 'wildcard not expanded';
  try {
    return lstatSync(expand(path)).isSymbolicLink() ? 'link not followed' : 'present';
  } catch {
    return 'absent';
  }
}

function resolveCliPrefix(given) {
  try {
    const real = realpathSync(given);
    const stat = lstatSync(real);
    if (stat.isFile()) {
      if (basename(dirname(real)) !== 'bin') return null;
      const prefix = dirname(dirname(real));
      const shareDir = join(prefix, 'share', 'appfiles');
      if (!existsSync(shareDir)) return null;
      return { prefix, hint: basename(real) };
    }
    if (stat.isDirectory()) {
      if (/\.app$/i.test(real) || existsSync(join(real, 'Contents', 'Info.plist')) || existsSync(join(real, 'appfiles.json'))) return null;
      const shareDir = join(real, 'share', 'appfiles');
      if (!existsSync(shareDir)) return null;
      return { prefix: real, hint: '' };
    }
  } catch {
    return null;
  }
  return null;
}

export function isCliBinaryTarget(given) {
  return !/\.json$/i.test(given) && resolveCliPrefix(given) !== null;
}

export function runInspect(given) {
  const target = realpathSync(given);
  const cliTarget = resolveCliPrefix(target);
  const looksLikeApp = !cliTarget && (/\.app$/i.test(target) || existsSync(join(target, 'Contents', 'Info.plist')));

  let file;
  let cliMeta = null;
  if (cliTarget) {
    const share = join(cliTarget.prefix, 'share');
    const appfilesDir = join(share, 'appfiles');
    if (linksElsewhere(share) || linksElsewhere(appfilesDir)) {
      console.log(`${printable(given)}: its share or share/appfiles folder is a link, ignoring the file`);
      return 1;
    }
    const cellar = /\/Cellar\/([^/]+)\/[^/]+$/.exec(cliTarget.prefix);
    const formula = cellar ? cellar[1] : null;
    let fileId = formula || cliTarget.hint;
    if (fileId && !existsSync(join(appfilesDir, `${fileId}.json`))) fileId = '';
    if (!fileId) {
      const jsonFiles = readdirSync(appfilesDir).filter((name) => name.endsWith('.json'));
      if (jsonFiles.length === 1) fileId = jsonFiles[0].slice(0, -5);
    }
    if (!fileId) {
      console.log(`${printable(given)}: no matching <id>.json in ${printable(appfilesDir)}`);
      return 1;
    }
    file = join(appfilesDir, `${fileId}.json`);
    cliMeta = { fileId, formula, platform: HERE === 'linux' ? 'linux' : 'macos' };
  } else {
    file = looksLikeApp ? join(target, 'Contents', 'Resources', 'appfiles.json') : join(target, 'appfiles.json');
  }

  // A link above the file is a way out of the package too.
  if (looksLikeApp && (linksElsewhere(join(target, 'Contents')) || linksElsewhere(dirname(file)))) {
    console.log(`${printable(given)}: its Contents or Resources folder is a link, ignoring the file`);
    return 1;
  }

  const read = readRegularFile(file);
  if (read.missing) {
    console.log(`${printable(given)}: no appfiles.json at ${printable(file)}`);
    return 1;
  }
  if (read.error) {
    console.log(`${printable(file)} ${printable(read.error)}, ignoring it`);
    return 1;
  }

  let document;
  try {
    document = JSON.parse(read.text);
  } catch (error) {
    console.error(`cannot read ${printable(file)}: ${printable(error.message)}`);
    return 2;
  }
  if (typeof document !== 'object' || document === null || typeof document.spec !== 'number') {
    console.log(`${printable(file)}: not an appfiles document, ignoring it`);
    return 1;
  }
  if (document.spec > SUPPORTED_SPEC) {
    console.log(`${printable(file)}: spec ${document.spec} is newer than this tool understands, ignoring the file`);
    return 1;
  }
  if (document.spec !== SUPPORTED_SPEC) {
    console.log(`${printable(file)}: spec ${document.spec} is not a valid version, ignoring the file`);
    return 1;
  }
  if (typeof document.name !== 'string' || document.name === '') {
    console.log(`${printable(file)}: has no name, ignoring it`);
    return 1;
  }

  // An app has one identity to check. A folder may hold every platform, and a bad section
  // must not hide behind a good one, so each is judged, this machine's first.
  const named = looksLikeApp ? ['macos'] : cliMeta ? [cliMeta.platform] : PLATFORMS.filter((name) => document[name] !== undefined);
  const present = named.filter((name) => isSection(document[name])).sort((a, b) => (b === HERE) - (a === HERE));
  if (present.length === 0) {
    console.log(`${printable(file)}: no ${looksLikeApp ? 'macos' : cliMeta ? cliMeta.platform : 'platform'} section`);
    return 1;
  }

  let identity = 'identity not checked, a folder has none to read';
  let packageNames;
  let checkTiedPlatform = null;
  if (looksLikeApp) {
    const actual = bundleIdentifier(target);
    if (actual === null) {
      console.log(`${printable(given)}: cannot read its bundle identifier, ignoring the file`);
      return 1;
    }
    if (actual !== document.macos.id) {
      console.log(`${printable(file)}: id ${printable(shownId(document.macos.id))} does not match the package ${printable(actual)}, ignoring the file`);
      return 1;
    }
    identity = 'identity matches';
    packageNames = bundleNames(target);
    checkTiedPlatform = 'macos';
  } else if (cliMeta) {
    const section = document[cliMeta.platform];
    const ids = Array.isArray(section.id) ? section.id : [section.id];
    if (!ids.includes(cliMeta.fileId)) {
      console.log(`${printable(file)}: id ${printable(shownId(section.id))} does not match the file name ${printable(cliMeta.fileId)}, ignoring the file`);
      return 1;
    }
    if (cliMeta.formula) {
      if (!ids.includes(cliMeta.formula)) {
        console.log(`${printable(file)}: id ${printable(shownId(section.id))} does not match the formula ${printable(cliMeta.formula)}, ignoring the file`);
        return 1;
      }
      identity = 'identity matches';
      packageNames = [cliMeta.formula];
      checkTiedPlatform = cliMeta.platform;
    } else {
      identity = 'identity not checked, no package manager claims this prefix';
    }
  }

  let rejected = named.length - present.length;
  const colorLabel = (label) => {
    const padded = label.padEnd(10);
    return KIND_COLOR[label] ? paint(KIND_COLOR[label], padded) : paint('36', padded);
  };
  const renderRows = (rows) => {
    const alignWidth = rows.reduce((max, row) => {
      const len = row.middle.length;
      return len <= MAX_ALIGN_WIDTH && len > max ? len : max;
    }, 0);
    for (const row of rows) {
      const middle = row.details.length > 0 && row.middle.length <= MAX_ALIGN_WIDTH ? row.middle.padEnd(alignWidth) : row.middle;
      const tail = row.details.length > 0 ? `  ${row.details.join(paint('2', ' · '))}` : '';
      console.log(`  ${colorLabel(row.left)}  ${middle}${tail}`);
    }
  };

  for (const platform of present) {
    const section = document[platform];
    const shape = validate({ spec: SUPPORTED_SPEC, name: 'x', [platform]: { id: section.id, paths: Array.isArray(section.paths) ? [] : section.paths } }).errors;
    if (shape.length > 0) {
      console.log(`${printable(document.name)}  ${platform}: ${printable(shape[0])}, ignoring this section`);
      rejected += 1;
      continue;
    }
    const where = platform === HERE ? '' : `  ${platform}, not this machine`;
    const idBadge = identity === 'identity matches' ? paint('32', `✓ ${identity}`) : paint('33', identity);
    console.log(`${paint('1', printable(document.name))}  ${paint('2', printable(shownId(section.id)))}  ${idBadge}${paint('2', where)}`);

    const pathRows = [];
    const seen = new Set();
    for (const entry of section.paths) {
      const errors = entryErrors(platform, 'paths', entry, section.id);
      const shown = printable(brief(entry?.path ?? entry));
      if (errors.length > 0) {
        rejected += 1;
        pathRows.push({ left: 'rejected', middle: shown, details: [paint('31', reason(errors[0]))] });
        continue;
      }
      const key = canonical(platform, entry.path);
      if (seen.has(key)) {
        rejected += 1;
        pathRows.push({ left: 'rejected', middle: shown, details: [paint('31', 'listed twice')] });
        continue;
      }
      seen.add(key);
      const sharedText = entry.shared_with ? `shared with ${entry.shared_with.join(', ')}` : '';
      const matchedId = cliMeta?.formula || (Array.isArray(section.id) ? section.id[0] : section.id);
      const status = presence(platform, entry.path);
      const details = [];
      if (status) details.push(status === 'present' ? paint('32', status) : paint('2', status));
      if (entry.legacy) details.push(paint('2', 'legacy'));
      if (checkTiedPlatform === platform) {
        if (entry.kind === 'user') details.push(paint('36', 'user data, unselected'));
        else if (entry.shared_with) details.push(paint('33', `${sharedText}, keep`));
        else if (!tiedToApp(platform, entry.path, matchedId, packageNames)) details.push(paint('33', 'not tied to the app'));
      } else if (sharedText) {
        details.push(paint('2', sharedText));
      }
      pathRows.push({ left: entry.kind, middle: printable(entry.path), details });
    }

    const regRows = [];
    const seenRegs = new Set();
    for (const entry of Array.isArray(section.registrations) ? section.registrations : []) {
      const errors = entryErrors(platform, 'registrations', entry);
      if (errors.length > 0) {
        rejected += 1;
        regRows.push({ left: 'rejected', middle: printable(brief(entry?.id ?? entry)), details: [paint('31', reason(errors[0]))] });
        continue;
      }
      const key = canonicalRegistration(entry.type, entry.id);
      if (seenRegs.has(key)) {
        rejected += 1;
        regRows.push({ left: 'rejected', middle: printable(brief(entry.id)), details: [paint('31', 'listed twice')] });
        continue;
      }
      seenRegs.add(key);
      regRows.push({ left: entry.type, middle: printable(entry.id), details: [] });
    }

    if (pathRows.length > 0) {
      console.log('');
      renderRows(pathRows);
    }
    if (regRows.length > 0) {
      console.log('');
      renderRows(regRows);
    }
  }
  if (rejected > 0) {
    console.log(`${rejected} entr${rejected === 1 ? 'y' : 'ies'} rejected, the valid ones stand`);
    return 1;
  }
  return 0;
}
