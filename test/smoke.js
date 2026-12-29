// Plays the game in a real browser, with the lyrics service faked so the result never changes.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { chromium, devices } from "playwright";

const types = { html: "text/html", js: "text/javascript", png: "image/png", webmanifest: "application/manifest+json" };
const server = createServer(async (req, res) => {
  const path = req.url === "/" ? "/index.html" : req.url;
  const body = await readFile(new URL(`../public${path}`, import.meta.url)).catch(() => null);
  res.writeHead(body ? 200 : 404, { "content-type": types[path.split(".").pop()] ?? "text/plain" });
  res.end(body);
});
await new Promise((ok) => server.listen(0, ok));

// 20 seconds of a 120 beats-a-minute click
const rate = 22050;
const wav = Buffer.alloc(44 + rate * 20 * 2);
wav.write("RIFF"); wav.writeUInt32LE(wav.length - 8, 4); wav.write("WAVEfmt ", 8); wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28);
wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write("data", 36); wav.writeUInt32LE(wav.length - 44, 40);
for (let i = 0; i < rate * 20; i++) {
  const t = (i / rate) % 0.5;
  wav.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 90 * t) * Math.exp(-t * 18) * 28000), 44 + i * 2);
}

const browser = await chromium.launch();
try {
  const context = await browser.newContext(devices["Pixel 7"]);
  const record = { trackName: "Test Song", artistName: "Nobody", duration: 20, syncedLyrics: "[00:03.00] one two three\n[00:06.00] four five" };
  let asked = 0;
  await context.route("**/lrclib.net/**", (r) => {
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-expose-headers": "retry-after" };
    // The first reply is "slow down", as the real service often says. The game must wait and ask again.
    if (r.request().method() !== "OPTIONS" && asked++ === 0) return r.fulfill({ status: 429, headers: { ...headers, "retry-after": "1" }, json: {} });
    return r.fulfill({ headers, json: [record] });
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`http://localhost:${server.address().port}/`);

  // Known words find their place among the words heard, and unrelated words are refused.
  const [times, refused] = await page.evaluate(() => {
    const heard = "uh hello there friend this is a second lime".split(" ").map((text, t) => ({ text, t }));
    return [align([{ text: "Hello there, friend" }, { text: "this is the second line" }], heard).map((l) => l.t), align([{ text: "nothing alike" }], heard)];
  });
  assert.deepEqual(times, [1, 4]);
  assert.equal(refused, null);

  // Names as they come from download sites.
  const names = ["y2mate.com - Nobody - Test Song (Official Video)-V9PVRfjEBTI-192k-1700000000.mp3", "01. Nobody - Test Song [320 kbps].mp3", "nobody-test-song.mp3"];
  assert.deepEqual(await page.evaluate((n) => n.map((f) => nameParts(f).join("|")), names), ["Nobody|Test Song", "Nobody|Test Song", "nobody test song"]);

  await page.setInputFiles("#file", { name: "Nobody - Test Song.wav", mimeType: "audio/wav", buffer: wav });
  await page.waitForSelector("#setup:not([hidden])", { timeout: 60000 });
  assert.equal(await page.evaluate(() => Math.round(song.an.bpm)), 120);
  assert.equal(await page.evaluate(() => song.lines.length), 2);

  await page.tap("#start");
  await page.waitForFunction(() => G && jnow() > 4.5, null, { timeout: 20000 });
  assert.equal(await page.textContent("#kara"), "one two three ");

  await page.tap("#pause");
  await page.waitForSelector("#over .go");
  const paused = await page.evaluate(() => jnow());
  await page.tap("#over .go");
  await page.waitForFunction(() => G.state === "play");
  assert.ok((await page.evaluate(() => jnow())) < paused - 1, "resuming should give a run-up");

  await page.reload();
  await page.waitForSelector("#mine:not([hidden])");
  assert.match(await page.textContent("#songs"), /Test Song/);
  assert.deepEqual(errors, []);
  console.log("ok: beat, lyrics, line-up, resume and saved songs");
} finally {
  await browser.close();
  server.close();
}
