// Writes the file list and a content hash into sw.js, so any change becomes a new app version.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const root = new URL('../public/', import.meta.url);
const skip = /^(sw\.js|fonts\/LICENSE\.txt|icons\/screen-.*|img\/share\.jpg)$/;
const files = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter(d => d.isFile())
  .map(d => (d.parentPath + '/' + d.name).replaceAll('\\', '/').split('/public/').pop().replace(/^\/+/, '').replaceAll('//', '/'))
  .filter(f => !skip.test(f)).sort();
const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(new URL(f, root)));
const version = hash.digest('hex').slice(0, 10);
const list = ['/', ...files.filter(f => f !== 'index.html').map(f => '/' + f)];
const sw = new URL('sw.js', root);
writeFileSync(sw, readFileSync(sw, 'utf8')
  .replace(/^const VERSION = .*$/m, `const VERSION = '${version}';`)
  .replace(/^const FILES = .*$/m, `const FILES = ${JSON.stringify(list)};`));
console.log(`version ${version}, ${list.length} files`);
