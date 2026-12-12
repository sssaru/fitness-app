import fs from 'node:fs';
const [,, protoDir, outDir] = process.argv;
// Body map
let body = fs.readFileSync(protoDir + '/body.svg', 'utf8');
body = body.replace(/fill="\{\{f\.(\w+)\}\}" stroke="\{\{s\.\1\}\}"/g, 'class="m" data-m="$1"');
body = body.replace(/<svg width="330" height="388"/, '<svg class="bodymap"');
if (/\{\{/.test(body)) throw new Error('holes left in body');
fs.writeFileSync(outDir + '/core/../ui/bodymap-svg.js', '// Generiert aus dem Prototyp (Muskel-Map)\nexport const BODY_SVG = ' + JSON.stringify(body) + ';\n');
// Animations
const a = fs.readFileSync(protoDir + '/Anim.html', 'utf8');
const css = a.match(/<style>([\s\S]*?)<\/style>/)[1].split('\n').filter(l => l.trim() && !l.startsWith('body')).join('\n');
const svg = {};
const re = /<sc-if value="\{\{is\.(\w+)\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g;
let m; while ((m = re.exec(a))) svg[m[1]] = m[2];
const script = a.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1];
const rules = JSON.parse(script.match(/const rules = (\[.*?\]);/)[1]);
const cues = JSON.parse(script.match(/const C = (\{.*?\});\n/)[1]);
for (const k of Object.keys(svg)) if (/\{\{/.test(svg[k])) throw new Error('hole in ' + k);
fs.writeFileSync(outDir + '/ui/anim-data.js', '// Generiert aus dem Prototyp (Übungsanimationen)\nexport const ANIM_CSS = ' + JSON.stringify(css) + ';\nexport const ANIM_SVG = ' + JSON.stringify(svg) + ';\nexport const ANIM_RULES = ' + JSON.stringify(rules) + ';\nexport const ANIM_CUES = ' + JSON.stringify(cues) + ';\n');
console.log(Object.keys(svg).length, 'anims', rules.length, 'rules');
