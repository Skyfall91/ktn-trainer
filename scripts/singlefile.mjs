// Fasst dist/ zu einer einzigen Datei zusammen, die per Doppelklick läuft (kein Server nötig).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const assets = readdirSync(new URL('assets/', dist));
const read = (ext) => {
  const files = assets.filter((f) => f.endsWith(ext));
  if (files.length !== 1) throw new Error(`Genau eine ${ext}-Datei erwartet, gefunden: ${files.length}`);
  return readFileSync(new URL(`assets/${files[0]}`, dist), 'utf8');
};
const js = read('.js').replace(/<\/script/gi, '<\\/script');
const css = read('.css');
const html = readFileSync(new URL('index.html', dist), 'utf8')
  .replace(/\s*<script type="module"[^>]*><\/script>/, '')
  .replace(/\s*<link rel="stylesheet"[^>]*>/, () => `\n    <style>${css}</style>`)
  .replace(/\s*<link rel="icon"[^>]*>/, '')
  .replace('</body>', () => `<script type="module">${js}</script>\n  </body>`);
writeFileSync(new URL('../KTN-Trainer.html', import.meta.url), html);
console.log(`KTN-Trainer.html: ${Math.round(html.length / 1024)} kB`);
