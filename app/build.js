// Makes www/, the copy of the game that goes inside the iPhone app: same code, with every library, font and the
// speech model packed in, so the app never needs the internet. SELFTEST=1 adds a script that plays the app by itself.
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";

process.chdir(import.meta.dirname);
const TF = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/";
const MODEL = "onnx-community/whisper-base_timestamped";
const HF = `https://huggingface.co/${MODEL}/resolve/608c49e61301901684bc36cac8f74b95ff6b5a8e/`;
const FILES = [
  ["lib/transformers.min.js", TF + "dist/transformers.min.js", "aa5002b70e789798da263f5f99c62bd3e8fcd0c119258a493c40c180648365fa"],
  ["lib/ort-wasm-simd-threaded.jsep.mjs", TF + "dist/ort-wasm-simd-threaded.jsep.mjs", "08fb86ec433c78bfb032c5d84a68b8e8e5a8d81268fa39e24314179a5767a5b9"],
  ["lib/ort-wasm-simd-threaded.jsep.wasm", TF + "dist/ort-wasm-simd-threaded.jsep.wasm", "c46655e8a94afc45338d4cb2b840475f88e5012d524509916e505079c00bfa39"],
  ...Object.entries({
    "config.json": "f4d0608f7d918166da7edb3e188de5ef1bfe70d9802e785d271fd88111e9cf4b",
    "generation_config.json": "61070cf8de25b1e9256e8e102ded49d8d24a8369ed36ef84fdf21549e68125a0",
    "preprocessor_config.json": "a6a76d28c93edb273669eb9e0b0636a2bddbb1272c3261e47b7ca6dfdbac1b8d",
    "tokenizer.json": "27fc476bfe7f17299480be2273fc0608e4d5a99aba2ab5dec5374b4482d1a566",
    "tokenizer_config.json": "2e036e4dbacfdeb7242c7d4ec4149f4a16e86026048f94d1637e3a8ee9c6a573",
    "onnx/encoder_model_quantized.onnx": "2714484ebe1bae7c1646e8eadb768bb9d415cf11763466d21f23039a29c62e6f",
    "onnx/decoder_model_merged_quantized.onnx": "cf9a8d5bcddc0917a0078135b484cedcaf44f28909cd91910abd29dced9171db",
  }).map(([f, sum]) => [`models/${MODEL}/${f}`, HF + f, sum]),
];

const write = async (path, body) => {
  await mkdir(path.replace(/\/[^/]*$/, ""), { recursive: true });
  await writeFile(path, body);
};
const good = (body, sum) => body && createHash("sha256").update(body).digest("hex") === sum;

await rm("www", { recursive: true, force: true });
await cp("../public", "www", { recursive: true });

// big files are kept in vendor/ between builds, and refused if they are not exactly the ones tested
for (const [path, url, sum] of FILES) {
  let body = await readFile(`vendor/${path}`).catch(() => null);
  if (!good(body, sum)) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    body = Buffer.from(await r.arrayBuffer());
    if (!good(body, sum)) throw new Error(`${url} is not the file that was tested`);
    await write(`vendor/${path}`, body);
  }
  await write(`www/${path}`, body);
}

let css = "";
for (const [font, weights] of [["dela-gothic-one", [400]], ["zen-kaku-gothic-new", [500, 700, 900]]])
  for (const w of weights) {
    css += (await readFile(`node_modules/@fontsource/${font}/${w}.css`, "utf8")).replaceAll("./files/", "/lib/fonts/");
    for (const f of await readdir(`node_modules/@fontsource/${font}/files`))
      if (f.includes(`-${w}-`) && f.endsWith(".woff2")) await cp(`node_modules/@fontsource/${font}/files/${f}`, `www/lib/fonts/${f}`);
  }
await write("www/lib/fonts.css", css);

let notes = "Speech recognition: Whisper base by OpenAI, and Transformers.js by Hugging Face, both under the Apache License 2.0 (https://www.apache.org/licenses/LICENSE-2.0). ONNX Runtime by Microsoft, MIT License.\n";
for (const p of ["@capacitor/ios", "@capacitor/haptics", "@fontsource/dela-gothic-one", "@fontsource/zen-kaku-gothic-new"])
  notes += `\n\n==== ${p} ====\n${await readFile(`node_modules/${p}/LICENSE`, "utf8")}`;
await write("www/lib/licences.txt", notes);

// a few words differ in the app
const edit = async (file, changes) => {
  let s = await readFile(file, "utf8");
  for (const [from, to] of changes) {
    if (s.split(from).length !== 2) throw new Error(`${file} no longer has exactly one: ${from}`);
    s = s.replace(from, () => to);
  }
  await writeFile(file, s);
};
const FONTS = "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap";
await edit("www/index.html", [
  [`<link rel="stylesheet" href="${FONTS}">`, '<link rel="stylesheet" href="/lib/fonts.css"><script>window.INK_APP=true</script>'],
  ['accept="audio/*,video/mp4,', 'accept="audio/*,'],
  ["Drop your song here", "Pick a song from your files"],
  ["The game reads the beat and finds the lyrics.", "The game reads the beat and writes down the words, all on your phone."],
  ["</body>", process.env.SELFTEST ? '<script src="/selftest.js"></script></body>' : "</body>"],
]);
await edit("www/privacy.html", [
  [`<link rel="stylesheet" href="${FONTS}">`, '<link rel="stylesheet" href="/lib/fonts.css">'],
  ["<!--licences-->", '<p><a href="/lib/licences.txt">Full licence texts</a></p>'],
]);
if (process.env.SELFTEST) {
  await cp("selftest.js", "www/selftest.js");
  await cp(process.env.SELFTEST, "www/selftest.wav");
}
console.log("www/ is ready");
