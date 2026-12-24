// Opens a film page. Shared by look, check and render.
import { createRequire } from "module"; import path from "path"; import fs from "fs"; import { spawnSync } from "child_process";
export const usage = (s) => { console.error("Use: " + s); process.exit(2); };
export const stop = (s) => { console.error(s); process.exit(1); };

// Playwright may be in the project, beside this skill, or installed for the whole machine.
const playwright = () => {
  const global = spawnSync("npm", ["root", "-g"], { encoding: "utf8", shell: process.platform === "win32" }).stdout?.trim();
  for (const from of [process.cwd() + "/", import.meta.dirname + "/", "/", global && path.join(global, "/")].filter(Boolean)) try { return createRequire(from)("playwright"); } catch {}
  stop("Playwright is not installed. Run:  npm i playwright && npx playwright install chromium");
};
export const open = async (dir) => {
  const file = path.resolve(dir, "index.html"); if (!fs.existsSync(file)) stop(`No index.html in ${path.resolve(dir)}`);
  const browser = await playwright().chromium.launch({ args: ["--allow-file-access-from-files", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), errors = [];
  page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => /Shader Error/.test(m.text()) && errors.push("a shader did not compile: " + (m.text().match(/ERROR: .*/) || [""])[0])); page.on("requestfailed", (r) => errors.push("did not load: " + r.url().split("/").pop()));
  await page.goto("file://" + file);
  for (let i = 0; i < 100 && errors.length === 0 && !(await page.evaluate(() => !!(window.__film && window.__render))); i++) await page.waitForTimeout(200);
  try { await page.waitForFunction(() => window.__film && window.__render, null, { timeout: 500 }); } catch { await browser.close(); stop("The page never called Film.make(). " + (errors.join("; ") || "Check that film.js runs.")); }
  await page.evaluate(() => document.fonts.ready);
  const film = await page.evaluate(() => window.__film); await page.setViewportSize({ width: film.size[0], height: film.size[1] });
  return { browser, page, film, errors };
};
