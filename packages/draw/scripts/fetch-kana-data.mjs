// Downloads kana stroke reference data (KanjiVG-derived, CC BY-SA 3.0)
// from https://github.com/karimghezali/fude-kana-data into data/kana/.
// Add codepoints to KANA to teach more characters.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = 'https://raw.githubusercontent.com/karimghezali/fude-kana-data/main/kana-data';
const KANA = ['03042', '03044', '03046', '03048', '0304a']; // あ い う え お

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'kana');

await mkdir(outDir, { recursive: true });
for (const code of KANA) {
  const res = await fetch(`${BASE}/${code}.json`);
  if (!res.ok) throw new Error(`${code}: HTTP ${res.status}`);
  const json = await res.json();
  await writeFile(join(outDir, `${code}.json`), `${JSON.stringify(json, null, 2)}\n`);
  console.log(`saved ${json.character} (${code}.json), ${json.strokeCount} strokes`);
}
