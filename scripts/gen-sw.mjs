// Erzeugt sw.js mit der Liste aller App-Dateien und einer Version aus deren Inhalt.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const root = process.argv[2];
const files = [];
const walk = (d) => { for (const f of fs.readdirSync(path.join(root, d))) { const p = path.join(d, f); const st = fs.statSync(path.join(root, p)); if (st.isDirectory()) { if (!['.git', 'tests', 'scripts', 'node_modules', '.github'].includes(f)) walk(p); } else if (/\.(html|js|mjs|css|woff2|png|webmanifest)$/.test(f) && f !== 'sw.js') files.push(p.split(path.sep).join('/')); } };
walk('.');
files.sort();
const h = crypto.createHash('sha1'); for (const f of files) h.update(f).update(fs.readFileSync(path.join(root, f)));
const version = h.digest('hex').slice(0, 10);
const tpl = fs.readFileSync(path.join(root, 'scripts/sw.template.js'), 'utf8');
fs.writeFileSync(path.join(root, 'sw.js'), tpl.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(['./', ...files.map((f) => './' + f.replace(/^\.\//, ''))], null, 1)));
console.log('sw.js', version, files.length, 'Dateien');
