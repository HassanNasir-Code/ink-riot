// Plays the packed app (www/) with the internet cut off. Usage: node test.js [chromium|webkit] [spoken recording]
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import * as playwright from "playwright";

const [engine = "chromium", recording] = process.argv.slice(2);
const types = { html: "text/html", js: "text/javascript", mjs: "text/javascript", css: "text/css", json: "application/json", wasm: "application/wasm", woff2: "font/woff2", wav: "audio/wav", txt: "text/plain" };
const missing = [];
const server = createServer(async (req, res) => {
  const path = req.url === "/" ? "/index.html" : req.url;
  const body = await readFile(new URL(`www${path}`, import.meta.url)).catch(() => null);
  if (!body) missing.push(path);
  res.writeHead(body ? 200 : 404, { "content-type": types[path.split(".").pop()] ?? "application/octet-stream" });
  res.end(body);
});
await new Promise((ok) => server.listen(0, ok));
const home = `http://localhost:${server.address().port}`;
const browser = await playwright[engine].launch();
try {
  const context = await browser.newContext(playwright.devices["iPhone 15"]);
  const outside = [];
  await context.route((u) => !u.href.startsWith(home) && /^http/.test(u.protocol), (r) => (outside.push(r.request().url()), r.abort()));
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(home);
  assert.ok(await page.evaluate(async () => (await document.fonts.load("20px 'Dela Gothic One'")).length), "the lettering should be packed in");

  await page.tap("#tracks button");
  await page.waitForSelector("#setup:not([hidden])");
  assert.ok(await page.isHidden("#find"), "the online lyrics search should not be in the app");
  await page.tap("#start");
  await page.waitForFunction(() => G && jnow() > 2, null, { timeout: 60000 });
  await page.screenshot({ path: `shot-${engine}.png` });

  await page.goto(`${home}/privacy.html`);
  await page.tap(".back");
  await page.waitForSelector("#title:not([hidden])");

  if (recording) {
    await page.setInputFiles("#file", { name: "Nobody - Test Song.wav", mimeType: "audio/wav", buffer: await readFile(recording) });
    await page.waitForSelector("#setup:not([hidden])", { timeout: 120000 });
    assert.equal(await page.textContent("#s-title"), "Test Song");
    await page.waitForFunction(() => song.lines.length || /didn't work|No words/.test(song.lyr), null, { timeout: 600000 });
    const words = await page.evaluate(() => song.lines.map((l) => l.text).join(" "));
    assert.match(words, /umbrella/i, `heard: ${words} (${await page.evaluate(() => song.lyr)})`);
    console.log("heard:", words);
  }
  assert.deepEqual({ outside, missing, errors }, { outside: [], missing: [], errors: [] });
  console.log(`ok (${engine}): the packed app plays${recording ? ", listens" : ""} and contacts nothing outside`);
} finally {
  await browser.close();
  server.close();
}
