# Mae's HSK — چینی برای فارسی‌زبانان

An offline, standalone app for learning Chinese (HSK levels 1–6) **through
Persian (Farsi)**, with English as an optional intermediary language. The
interface is Persian and right-to-left; every level is a separate pack, so a
learner can work on level 3 or level 4 alone.

It runs as an Android app (APK), as a desktop app for Windows and macOS, and as
an installable web app (PWA) everywhere else. It needs no network: word lists,
audio, stroke data and the Chinese keyboard all ship with it.

## What is in the app

| Module | What it does |
| --- | --- |
| Flashcards | Spaced repetition (FSRS). Chinese → Persian and Persian → Chinese are separate cards with separate schedules; English can be shown alongside. |
| Word list | Every word of the level; search by characters, pinyin, Persian or English. |
| Word page | Recording, pinyin, Persian and English meaning, part of speech, usage note, example sentence, stroke-order animation and tracing practice. |
| Quiz | Meaning, word, listening, typing and sentence-building rounds. |
| Handwriting | The official per-level handwriting and recognition character lists with stroke-by-stroke practice. |
| Dialogues | Scripted conversations with audio; in role-play the learner types the Chinese line and is checked against accepted answers. |
| Pinyin keyboard | Built in: type `nihao`, pick 你好. No Chinese keyboard needed on the device. |
| Dictionary / phrase finder | Persian ⇄ Chinese lookup, word-by-word breakdown of Chinese sentences, example-sentence search. |
| Grammar | The official grammar points of the level explained in Persian for Persian speakers, with examples. |
| Backup | Export / import of all progress as a file. |

## Which HSK?

Two standards are selectable; the level packs are separate for each.

- **New HSK (3.0)** — the exam syllabus published in November 2025, examined from
  December 2026: 300 / 200 / 500 / 1,000 / 1,600 / 1,800 new words for levels 1–6
  (5,400 in total). This is the default. Levels 7–9 share one 5,600-word list in
  the syllabus and are not built yet.
- **Old HSK (2.0)** — the 2012 revision: 150 / 151 / 300 / 600 / 1,300 / 2,500
  words (5,000 in total), for learners using older textbooks.

A word that is in both standards is one entry with one review history.

## Content status

This table is generated from the built data (`python3 tools/status_md.py`).
"With Persian" counts words that have a Persian meaning, note and example
sentence; "Reviewed" counts those that also passed the independent second pass.

<!-- status:start -->
| Level | Words | With Persian | Reviewed | Human audio | Dialogues | Grammar lessons |
| --- | --- | --- | --- | --- | --- | --- |
| New HSK 1 | 300 | 300 | 300 | 278 | 10 | 70 |
| New HSK 2 | 200 | 200 | 200 | 175 | 10 | 78 |
| New HSK 3 | 500 | 500 | 500 | 455 | 10 | 96 |
| New HSK 4 | 1,000 | 1,000 | 1,000 | 836 | 10 | 95 |
| New HSK 5 | 1,600 | 1,600 | 1,600 | 1,355 | 10 | 70 |
| New HSK 6 | 1,800 | 1,800 | 1,800 | 1,374 | 10 | 50 |
| Old HSK 1 | 150 | 150 | 150 | 143 | | |
| Old HSK 2 | 151 | 151 | 151 | 139 | | |
| Old HSK 3 | 300 | 300 | 300 | 285 | | |
| Old HSK 4 | 600 | 600 | 600 | 560 | | |
| Old HSK 5 | 1,300 | 1,183 | 1,183 | 1,186 | | |
| Old HSK 6 | 2,500 | 837 | 837 | 2,123 | | |
<!-- status:end -->

- Old HSK dialogues and grammar reuse the new-HSK content of the same level number.
- Levels 1-2 and level 6 were written by the strongest model (about 5% and 8% of
  entries corrected in review). Levels 3-5 were written by a cheaper model and
  reviewed by a stronger one, which corrected 20-30% of entries, some of them
  real sense errors. The review fixed what it found, but levels 3-5 deserve a
  second review pass and are where a native proofread matters most.
- No entry has been checked by a person yet. `data/content/NATIVE_CHECK.md`
  lists the items the authors and reviewers were least sure of.
- Words without Persian yet show their English gloss instead.
- Words without a human recording use the device's own Mandarin voice when one
  is installed.

### How the Persian content is made

There is no open Chinese–Persian HSK dictionary to build on, so the Persian
content is written for this app, by language models, in two independent passes:

1. an author writes glosses, notes and example sentences from the official
   reading and part of speech of each word (`tools/content/WORD_GUIDE.md`);
2. automatic checks flag orthography problems, pinyin that disagrees with the
   characters, and example sentences that use words above the level;
3. a second, independent reviewer checks every entry and writes corrections
   (`tools/content/VERIFY_GUIDE.md`); corrections are kept as patches under
   `data/content/staging/` with the reason for each change.

This catches most errors but **it is not a substitute for a native-speaker
proofread**. Entries carry a quality flag (`q`: 0 unreviewed, 1 reviewed by the
second pass, 2 confirmed by a human). Treat the content as a carefully checked
draft until a Persian-speaking Chinese teacher has gone through it.

## Installing

The installers are on the
[Releases page](https://github.com/Death7310/Mae-s-HSK/releases/latest). That
link always shows the newest release. The files download as they are, and no
GitHub account is needed.

| Device | File |
| --- | --- |
| Android phone or tablet | `mae-hsk-<n>.apk` |
| Windows laptop, desktop or tablet | `mae-hsk-0.1.<n>-windows.exe` (about 170 MB) |
| Mac (MacBook, iMac, Mac mini) | `mae-hsk-0.1.<n>-mac.dmg` (about 280 MB) |
| iPhone, iPad, Chromebook, Linux | the web version, below |

The two "Source code" files that GitHub lists next to them are not needed.

A release is published on purpose (*Publishing a release*), not on every
change. Every build also leaves its files on its own page under *Actions* →
*Build app* → the run → *Artifacts*. Those are for trying a build before it is
released: they need a GitHub login and are deleted after 30 days. From there
the three installers download as the files themselves. `mae-hsk-web`, and
everything in runs older than number 13, arrives as a `.zip` that has to be
extracted first (on Windows: right-click → *Extract All*); the installer or
folder is inside.

Progress is stored on each device separately. To move it, use *Settings → Back
up progress* on one device and *Restore* on the other; the backup file is the
same on every platform.

**Android** — copy the APK to the phone or tablet and open it (allow "install
unknown apps"). How builds are signed, and what that means for updating:
*Signing the Android app*.

**Windows** (Windows 10 or 11, 64-bit) — run the `.exe`. It installs for the
current user without administrator rights, adds *Mae's HSK* to the Start menu
and the desktop, and opens the app. Because the installer is not signed with a
purchased certificate, Windows shows "Windows protected your PC" the first
time: choose *More info*, then *Run anyway*. To update, run a newer installer;
progress is kept. It works by touch on Windows tablets; Windows 11 tablets with
an ARM processor run it through Windows' built-in emulation.

**Mac** (macOS 13 Ventura or later, Intel and Apple silicon; roughly Macs from
2017–2018 on, older ones use the web version) — open the `.dmg` and drag
*Mae's HSK* to *Applications*. The app is not notarised by Apple (that needs a
paid Apple Developer membership), so macOS refuses the first launch of every
installed version:

- macOS 15 and later: open the app once, close the warning, then go to *System
  Settings → Privacy & Security* and choose *Open Anyway*.
- macOS 14 and earlier: Control-click the app in *Applications*, choose *Open*,
  then *Open* again.

To update, drag a newer version to *Applications* and replace the old one;
progress is kept.

**Web (iPhone, iPad and everything else)** — host the `mae-hsk-web` folder
(an artifact of every build, see above) on any static web server (GitHub Pages works), open it once, then "Add to Home
Screen" / "Install". In *Settings → Offline use*, download the audio of your
level. This also works on Windows and Mac, in Chrome, Edge or Safari, without
the warnings above.

## Repository layout

```
app/                 the app (Preact + TypeScript + Vite; PWA; Capacitor for Android)
  src/               code: pages/, ui/, lib/, store/, i18n/
  public/data/       generated data packs (built by tools/build_data.py)
  public/audio/      recordings (built by tools/build_audio.py)
  tests/             unit tests (vitest) and an end-to-end smoke test (Playwright)
desktop/             the Windows and macOS app (Electron): main.js, packaging, end-to-end test
data/
  raw/               downloaded open datasets (tools/fetch_sources.py)
  content/           authored content: words/, dialogues/, grammar/, staging/
tools/               the data pipeline (Python) and authoring guides
  economy/           token-economy method, context guard and usage ledger
CLAUDE.md            standing rules for Claude Code sessions on this repository
.claude/             Claude Code settings (the context-warning hook)
```

## Working on it

```bash
cd app
npm ci
npm run dev            # development server
npm test               # unit tests
npm run build          # production PWA in app/dist
node tests/e2e/smoke.mjs   # end-to-end test against the build (needs Playwright)
npm run build:native   # bundle for the Android app
```

Rebuilding data (Python 3.11+, `pip install pypinyin`):

```bash
python3 tools/fetch_sources.py     # download the open datasets into data/raw
python3 tools/make_batches.py      # split the word list into authoring batches
python3 tools/check_content.py     # automatic checks on authored batches
python3 tools/merge_content.py     # staging -> data/content/words
python3 tools/build_audio.py PATH/TO/audio-cmn/64k
python3 tools/build_data.py        # everything -> app/public/data
```

The desktop app wraps the same bundle as the Android app:

```bash
cd app && npm run build:native     # the bundle (app/dist)
cd ../desktop
npm ci
npm start              # the app in a window
npm test               # end-to-end test (Linux without a display: xvfb-run -a npm test)
npm run dist           # the installer for the system you are on, in desktop/dist
```

### Continuing the Persian content

Authoring is resumable at any time; nothing depends on a particular session.

1. `python3 tools/content_status.py` shows what is authored and reviewed;
   `python3 tools/content_status.py --pending hsk3-L6` prints the batches of a
   group that still need work, as JSON.
2. Authors follow `tools/content/WORD_GUIDE.md` and write
   `data/content/staging/<batch>.gen.json`; reviewers follow
   `tools/content/VERIFY_GUIDE.md` and write `<batch>.ver.json` (corrections only).
   `tools/workflows/` holds the orchestration scripts used to run these two
   passes with language-model agents (one author and one independent reviewer per
   batch), and the equivalents for dialogues and grammar.
3. `python3 tools/merge_content.py && python3 tools/build_data.py && python3 tools/status_md.py`
   publishes the result into the app and refreshes the table above.

### Working on it with Claude Code

The repository carries its own rules for AI-assisted sessions, so they apply in
every session without being repeated:

- [`CLAUDE.md`](CLAUDE.md) holds the standing rules, including the token-economy
  rules. Claude Code loads it at the start of every session.
- [`tools/economy/README.md`](tools/economy/README.md) is the method behind those
  rules: what costs tokens, how to size multi-agent workflows (Ultracode), when
  a conversation is too long, and a ledger of what sessions actually cost.
- A hook in `.claude/settings.json` runs `tools/economy/context_guard.py` on
  every prompt and warns when the conversation has grown long enough that a new
  session is cheaper.

### The desktop app

`desktop/main.js` opens one window and serves the bundle to it from the app's
own files under the address `app://mae-hsk/`. The page has no access to
Node.js, the network or other files, and links that leave the app open in the
system browser.

- **Do not change the address or the data folder.** Progress is stored per
  address, in `%APPDATA%\mae-hsk` on Windows and
  `~/Library/Application Support/mae-hsk` on a Mac. A different scheme, host or
  folder makes every installed copy start empty.
- **Nothing is signed with a purchased certificate.** The Mac app carries an
  "ad hoc" signature, which Apple-silicon Macs need to run anything at all; it
  does not satisfy Gatekeeper. Removing the first-launch warnings takes an
  Apple Developer ID with notarisation (macOS) and a code-signing certificate
  (Windows). electron-builder reads both from environment variables; for the
  Mac, `identity` and `hardenedRuntime` in `desktop/electron-builder.yml` have
  to be removed as well.
- **No automatic updates.** A newer installer replaces the app and keeps the
  progress.
- CI installs each build the way a user would (silent install on Windows, copy
  out of the disk image on macOS, both processor halves of the Mac app) and
  runs `desktop/test/smoke.mjs` on the installed copy before uploading it.
  `desktop/test/update.mjs` then checks that progress is in the fixed data
  folder and is still there after the installer runs a second time.

### Publishing a release

On GitHub: *Actions* → *Build app* → *Run workflow*, choose the branch, tick
*Publish the installers on the public Releases page*, then *Run workflow*. The
run builds and tests everything as usual (about 15 minutes). If every job
passes, the `release` job publishes release `v0.1.<n>` with the three
installers; `<n>` is the run number, the same one the file names carry.

- A push never publishes. Only a run started this way does.
- The repository is public, so a release is public as soon as it is published.
  To take one back, delete it on the Releases page, and its tag under *Tags*.
- Nothing is published if a test fails, or if the APK is not signed with the
  project key (next section).
- A release run that is cancelled or fails while publishing can leave a draft
  release behind (visible only to the owner). Delete the draft on the Releases
  page, then start a new run; running the same one again is refused.
- The link to give to people is
  `https://github.com/Death7310/Mae-s-HSK/releases/latest`: it always opens the
  newest release.

### Signing the Android app

Android installs an update over an app only when both are signed with the same
key. CI signs every APK with the project key, `app/signing/mae-hsk.p12`
(`app/signing/sign-apk.sh`), and checks the result against
`app/signing/cert-sha256.txt`.

- The key file is encrypted (AES-256) with a 32-character random password. The
  password is not in the repository: it is the repository secret
  `ANDROID_KEYSTORE_PASSWORD` (*Settings → Secrets and variables → Actions*).
- Without the secret (a fork, or before it is set) the build still succeeds and
  shows a warning; that APK is signed with a key made for that one build and
  does not install over other builds.
- Keep a copy of the password outside GitHub, because a secret cannot be read
  back. If it is lost, a new key has to be made and every user reinstalls once.
- The first build signed with the project key does not install over an older
  build: back up (*Settings → Back up progress*), uninstall, install, restore.

## Sources and licences

| Source | Used for | Licence |
| --- | --- | --- |
| [ofou/hsk](https://github.com/ofou/hsk) | 2025 HSK syllabus: words, official pinyin and parts of speech, character lists | MIT (data mirror of the official query system) |
| [glxxyz/hskhsk.com](https://github.com/glxxyz/hskhsk.com) | HSK 2.0 lists, 2012 revision | MIT |
| [drkameleon/complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) | frequency ranks, classifiers, CC-CEDICT readings | MIT |
| [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict) | English reference glosses | CC BY-SA 4.0 |
| [hugolpz/audio-cmn](https://github.com/hugolpz/audio-cmn) | word recordings (Yue Tan, Shtooka) and syllable recordings (Chen Wang) | CC BY-SA |
| [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) via hanzi-writer-data | stroke-order data | Arphic Public License |
| [Hanzi Writer](https://github.com/chanind/hanzi-writer), [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs), [Preact](https://preactjs.com) | stroke animation, scheduling, UI | MIT |
| [Vazirmatn](https://github.com/rastikerdar/vazirmatn) | Persian typeface | SIL OFL 1.1 |

Because CC BY-SA material is bundled (CC-CEDICT, audio-cmn), the app's data
must stay under a compatible share-alike licence and keep the attributions
shown on the About screen.

**Deliberately not included:** commercial textbooks and their audio (e.g. *HSK
Standard Course*), and the official sample papers — they are copyrighted and
not redistributable, even though copies circulate online.

## Known limits

- **Persian content needs a native proofread** (see above).
- **No machine translation.** The "translator" is an offline dictionary and
  phrase finder. Real Persian ⇄ Chinese sentence translation needs a
  translation model pack (hundreds of megabytes) that has not been evaluated or
  bundled yet.
- **About 18% of words have no human recording** (mostly modern vocabulary:
  手机, 超市 …). They fall back to the device voice.
- **Updating needs the signing secret.** Until the repository secret
  `ANDROID_KEYSTORE_PASSWORD` is set, each build is signed with a throw-away
  key and does not install over another build (see *Signing the Android app*).
  The APK is a debug build and is not on an app store.
- **The Windows and Mac apps show a security warning on first launch**
  because they are not signed with purchased certificates (see *Installing*).
  They do not update themselves.
- **Words without a recording need a Chinese system voice** on the desktop
  too. macOS comes with Mandarin voices. Windows has one only after Chinese is
  added as a language (*Settings → Time & language → Language & region*);
  until then those words stay silent.
- Levels 7–9 and a tone-pair listening trainer are not built yet.
