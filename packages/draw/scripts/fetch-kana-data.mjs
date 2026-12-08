// Downloads kana stroke reference data (KanjiVG-derived, CC BY-SA 3.0)
// from https://github.com/karimghezali/fude-kana-data into data/kana.json.
// Edit KANA to teach more characters (currently: all 46 basic hiragana).

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = 'https://raw.githubusercontent.com/karimghezali/fude-kana-data/main/kana-data';

const KANA = [
  ...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん',
];

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');

await mkdir(outDir, { recursive: true });
const all = [];
for (const character of KANA) {
  const code = character.codePointAt(0).toString(16).padStart(5, '0');
  const res = await fetch(`${BASE}/${code}.json`);
  if (!res.ok) throw new Error(`${character} (${code}): HTTP ${res.status}`);
  all.push(await res.json());
}
await writeFile(join(outDir, 'kana.json'), `${JSON.stringify(all, null, 2)}\n`);
console.log(`saved ${all.length} kana to data/kana.json`);
