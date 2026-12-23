// Turn a word into outlines, for solid letters on the stage.   node outline.mjs <font.ttf|otf|woff> "word" > name.js
// Needs opentype.js (npm i opentype.js). It cannot read .woff2: use the .woff, .ttf or .otf file of the same font.
import { createRequire } from "module"; import fs from "fs"; import { usage, stop } from "./browser.mjs";
const [file, word, track = "-20"] = process.argv.slice(2); if (!file || !word) usage('node outline.mjs <font.ttf> "word" [tracking] > name.js');
let ot; for (const from of [process.cwd() + "/", import.meta.dirname + "/"]) try { ot = createRequire(from)("opentype.js"); break; } catch {} if (!ot) stop("opentype.js is not installed. Run:  npm i opentype.js");
const raw = fs.readFileSync(file), font = (ot.default || ot).parse(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), k = 1000 / font.unitsPerEm, glyphs = font.stringToGlyphs(word); let x = 0;
const out = glyphs.map((g, i) => { const at = x; x += g.advanceWidth * k + +track + (glyphs[i + 1] ? font.getKerningValue(g, glyphs[i + 1]) * k : 0); return { c: word[i], x: Math.round(at), w: Math.round(g.advanceWidth * k), d: g.getPath(0, 0, 1000).toPathData(1) }; });
console.log(`// "${word}", drawn from ${font.names.fullName?.en || "a font"}. 1000 units to the em. x: where each letter starts.\nwindow.NAME = ${JSON.stringify({ w: Math.round(x - +track), letters: out }, null, 1)};`);
