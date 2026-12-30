// Only in test builds: opens a spoken recording the way a player would, waits for the words, then plays an original.
(async () => {
  const log = (...a) => console.log("SELFTEST", ...a);
  const until = async (what, f, ms) => {
    const end = performance.now() + ms;
    while (!f()) {
      if (performance.now() > end) throw new Error(`timed out: ${what}`);
      await new Promise((r) => setTimeout(r, 200));
    }
  };
  addEventListener("error", (e) => log("page error", e.message));
  try {
    log("start", navigator.userAgent, "native", !!window.Capacitor?.nativePromise);
    await document.fonts.load("20px 'Dela Gothic One'");
    if (!document.fonts.check("20px 'Dela Gothic One'")) throw new Error("font missing");
    const wav = await (await fetch("/selftest.wav")).blob();
    await takeFile(new File([wav], "Nobody - Test Song.wav"));
    if (!song) throw new Error(`song refused: ${$("say").textContent}`);
    log("opened", song.artist, "/", song.title, Math.round(song.an.bpm), "bpm");
    const t0 = performance.now();
    await until("listening", () => song.lines.length || /didn't work|No words/.test(song.lyr), 600000);
    log("listened for", Math.round((performance.now() - t0) / 1000), "s:", song.lyr, "|", song.lines.map((l) => l.text).join(" "));
    if (!/umbrella/i.test(song.lines.map((l) => l.text).join(" "))) throw new Error("wrong words");
    $("tracks").querySelector("button").click();
    $("start").click();
    await until("sound", () => G && jnow() > 6, 60000);
    log("ok");
  } catch (e) {
    log("FAIL", String(e));
  }
})();
