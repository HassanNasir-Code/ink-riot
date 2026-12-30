# Ink Riot

A black and white manga rhythm game with bursts of colour. Drop in a song, and the game reads its beat, finds the lyrics and lights up each word as it's sung.

Play it at https://ink-riot.vercel.app

## What it does

- **Tiles** (four falling lanes) or **Circles** (tap as the ring closes), on easy, normal or hard
- Reads the beat from MP3, M4A, WAV or FLAC files, entirely in the browser
- Finds lyrics on [LRCLIB](https://lrclib.net), with word-by-word timing where it exists
- Lines up untimed lyrics, or transcribes the song, with Whisper running in the browser
- Three original songs, written by the game's own synth
- Remembers your last eight songs on your device

Songs never leave the device. Only the song's name, artist and length are sent, to look up the lyrics.

## Run it

There is nothing to build. The game is the `public` folder.

```
npm start
```

## Test it

```
npm install
npx playwright install chromium
npm test
```

## Where things are

| File | What's in it |
| --- | --- |
| `public/index.html` | The screens and styles |
| `public/art.js` | Drawing, the synth, beat reading and note charts |
| `public/play.js` | Lyrics, saved songs, the song screen and the game itself |
| `test/smoke.js` | Plays the game in a real browser and checks the main paths |

## How well it listens

Measured on real, freely licensed songs in December 2026:

- **Tempo:** the listed speed on 79 of 92 songs, and half or double it on 6 more ([Kevin MacLeod's catalogue](https://incompetech.com)). The settings were tuned on 44 of them; on the other 48 it got 41.
- **Lining up untimed lyrics:** 77% of lines within half a second of their published timing, across 11 songs by Jonathan Coulton and Josh Woodward. It takes a minute or two per song.

## Before sharing it widely

Song lyrics belong to their rights holders. Showing them to the public needs a licence, so treat this as a personal project until that's sorted.

## The iPhone app

`app/` wraps the same game as an iPhone app with [Capacitor](https://capacitorjs.com). `app/build.js` copies `public/`, packs in the fonts, libraries and speech model, and changes a few words. The app never contacts the internet: lyrics come from the song file, from pasting, or from listening on the phone. It leaves out the LRCLIB search because those lyrics aren't licensed for use in a store app.

```
cd app
npm ci              # needs Node 24
npm run build       # makes www/ and updates the Xcode project
npm test            # plays the packed app with the internet cut off
```

Every push builds it on a Mac, tests it in Safari's engine and runs it in an iPhone simulator (`.github/workflows/ios.yml`). To open it yourself, use `app/ios/App/App.xcodeproj` in Xcode 26 or later.
