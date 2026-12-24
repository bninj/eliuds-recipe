// Small tests for the water.   node tests/run.mjs [drops|leaks]
// drops: six liquid moves that must all come out seamless. leaks: six faults that must all be caught.
import fs from "fs"; import { spawn, spawnSync } from "child_process"; import path from "path"; import os from "os";
const here = import.meta.dirname, tool = path.join(here, "../skills/eliuds-bottle-of-water/scripts/seamless.mjs"), only = process.argv[2];
const JOBS = [
  ...["a dot is a button is a card", "one is four is one", "a bar is the page", "typing, followed", "bars are words", "words pour into words"].map((name, i) => ({ set: "drops", name, i, want: null })),
  ...[["a cut", "No cuts"], ["stop and start", "No stop and start"], ["full speed at once", "Nothing starts at full speed"], ["an empty picture", "Never an empty picture"], ["a crossfade", "Never two pictures"], ["missing water", "The water never vanishes"]].map(([name, want], i) => ({ set: "leaks", name, i, want })),
].filter((j) => !only || j.set === only);
const run = (j) => new Promise((done) => { let out = ""; const p = spawn(process.execPath, [tool, path.join(here, j.set), "--from", String(j.i * 3), "--to", String(j.i * 3 + 2.98)]); p.stdout.on("data", (b) => (out += b)); p.stderr.on("data", (b) => (out += b)); p.on("close", () => done(out)); });
let next = 0, bad = 0; await Promise.all(Array.from({ length: Math.max(1, Math.min(4, os.cpus().length)) }, async () => {
  while (next < JOBS.length) { const j = JOBS[next++], out = await run(j), looks = out.split("\n").filter((l) => l.startsWith("LOOK")), good = out.includes("Moving for") && (j.want ? looks.some((l) => l.includes(j.want)) : !looks.length); if (!good) bad++; console.log(`${good ? "pass" : "FAIL"}  ${j.set}: ${j.name}${good ? (j.want ? " was caught" : "") : "\n" + out.replace(/^/gm, "        ")}`); }
}));
if (!only) { const junk = path.join(os.tmpdir(), `not-a-film-${process.pid}.mp4`); fs.writeFileSync(junk, "not a film"); const r = spawnSync(process.execPath, [tool, junk], { encoding: "utf8" }), good = r.status !== 0 && !/Seamless/.test(r.stdout); fs.rmSync(junk); if (!good) bad++; console.log(`${good ? "pass" : "FAIL"}  a broken video is never called seamless`); }
console.log(bad ? `\n${bad} failed.` : "\nAll passed."); process.exit(bad ? 1 : 0);
