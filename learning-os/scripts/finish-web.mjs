import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

/** Prepares the exported site for GitHub Pages: deep links, no Jekyll, and the offline file list. */
const DIST = 'dist';
const walk = (folder) => readdirSync(folder).flatMap((name) => {
  const path = join(folder, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});
const SKIP = /(^|\/)(sw\.js|404\.html|metadata\.json|\.nojekyll)$|^licenses\/|\.map$/;

// The page may talk to this project's own server only, or to none when no server is configured.
if (existsSync('.env')) process.loadEnvFile('.env');
const server = process.env.EXPO_PUBLIC_SUPABASE_URL ? ` ${new URL(process.env.EXPO_PUBLIC_SUPABASE_URL).origin}` : '';
const page = readFileSync(`${DIST}/index.html`, 'utf8');
if (!page.includes(' https://*.supabase.co')) throw new Error('The content security policy was not found.');
writeFileSync(`${DIST}/index.html`, page.replace(' https://*.supabase.co', server));

copyFileSync(`${DIST}/index.html`, `${DIST}/404.html`);
writeFileSync(`${DIST}/.nojekyll`, '');
const files = walk(DIST).map((path) => relative(DIST, path).replaceAll('\\', '/')).filter((path) => !SKIP.test(path)).sort();
const hash = createHash('sha256');
files.forEach((path) => hash.update(path).update(readFileSync(join(DIST, path))));
const version = `learning-os-${hash.digest('hex').slice(0, 12)}`;
const list = files.map((path) => JSON.stringify(path === 'index.html' ? '' : encodeURI(path))).join(', ');
const worker = readFileSync(`${DIST}/sw.js`, 'utf8').replace('__VERSION__', version).replace('/* __FILES__ */', list);
writeFileSync(`${DIST}/sw.js`, worker);
process.stdout.write(`${version}: ${files.length} files\n`);
