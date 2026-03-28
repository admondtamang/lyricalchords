# Lyrical Chords — CLAUDE.md

> Project context for AI-assisted development. Keep this file up to date as the codebase evolves.

---

## What this app is

**Lyrical Chords** is a web-based guitar chord sheet app. It displays song lyrics with chord names positioned directly above the syllable where the chord rings — exactly like a traditional printed chord sheet. Users can tap any chord name to see an SVG fretboard diagram, transpose the entire song, and search for any song via the Claude API.

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | React 18 (single `.jsx` file, no build step needed via CDN) |
| Styling | Inline styles + CSS custom properties (no Tailwind, no CSS modules) |
| Font | Crimson Text (Google Fonts) — serif for lyrics, monospace for chords |
| AI | Anthropic `/v1/messages` API — `claude-sonnet-4-20250514` |
| State | React `useState` / `useRef` / `useEffect` only — no Redux, no Zustand |
| Backend | None — fully static, all data in-memory |

---

## File structure

```
lyrical-chords.jsx   ← entire app in one file (single default export: App)
CLAUDE.md            ← this file
```

---

## Data model

### Song
```ts
{
  id: string;           // 'ai_' prefix = AI-fetched, numeric string = seed
  title: string;
  artist: string;
  year: number;
  genre: 'Folk' | 'Rock' | 'Pop' | 'Soul' | 'Blues' | 'Country' | 'Jazz';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  key: string;          // e.g. 'Em', 'C', 'Bm'
  capo: number;         // 0 = no capo
  bpm: number;
  sections: Section[];
}
```

### Section
```ts
{
  type: 'verse' | 'chorus' | 'prechorus' | 'bridge' | 'intro' | 'outro';
  label: string;        // display name e.g. "Verse 1", "Chorus"
  lines: Segment[][];   // array of lines; each line = array of segments
}
```

### Segment
```ts
{
  ch: string;   // chord name e.g. "Em7", "Cadd9", or "" if no chord change
  ly: string;   // lyric text that follows this chord; use trailing space to pad
}
```

The chord in a segment rings at the first character of `ly`. An empty `ch` means the previous chord is still ringing — include the lyric text in `ly` as normal.

---

## Component tree

```
App
├── LibraryView          ← song list, filters, AI search panel
│   ├── SearchInput      ← controlled input + "Find chords" button
│   └── SongCard         ← clickable card; hover shows × remove button (AI songs only)
└── SongView             ← full chord sheet for a selected song
    ├── SectionBadge     ← colored label pill (verse / chorus / etc.)
    ├── ChordLine        ← renders one line: chords above, lyrics below
    │   └── ChordToken   ← monospace chord name; clickable if diagram exists
    └── ChordModal       ← modal overlay with fretboard SVG
        └── ChordDiagram ← SVG fretboard diagram from VOICINGS data
```

---

## Key constants

### `CHROMATIC` / `ENHARMONIC`
Used by `transposeChord(chord, semitones)`. Converts enharmonic equivalents (Db → C#) then shifts by `semitones` mod 12. Preserves chord quality suffix (e.g. `m7`, `sus4`).

### `VOICINGS`
```js
// Format: [lowE, A, D, G, B, highE]
// -1 = muted string, 0 = open string, N = fret number
'Em7': [-1, 2, 2, 0, 3, 0]
```
30 chords currently defined. Chords missing from `VOICINGS` still appear in the chord legend and lyrics but show "Diagram not available" in the modal. Add new voicings here to enable diagrams.

### `SEED_SONGS`
8 pre-loaded songs stored as static data — no network call needed. IDs are numeric strings (`'1'`–`'8'`). These cannot be removed by the user (remove button only appears on `ai_*` songs).

---

## AI search — `fetchSongFromClaude(query)`

Calls `POST https://api.anthropic.com/v1/messages` with a strict system prompt that forces the model to return **raw JSON only** (no markdown fences). The response is stripped of any accidental fences and parsed.

**System prompt contract:**
- Returns a single `Song` object (matches the data model above)
- `sections[].lines` is `Segment[][]`
- Chord placed on segment where it first rings
- `difficulty` ∈ `{Beginner, Intermediate, Advanced}`
- `genre` ∈ `{Folk, Rock, Pop, Soul, Blues, Country, Jazz}`

**Error handling:** Wrapped in try/catch. On failure, sets `error` state and shows a message. The song list is not modified.

**ID assignment:** After fetch, `data.id = 'ai_' + Date.now()` is set client-side before adding to state.

---

## CSS design system

All colors are CSS custom properties set on `:root` via a template literal in `App`. Two themes (light/dark) swap the values.

| Variable | Purpose |
|---|---|
| `--bg` | Page background |
| `--card` | Card / input surface |
| `--bd` | Border color |
| `--tx` | Primary text |
| `--tx2` | Muted / secondary text |
| `--chip` | Chip / badge background |
| `--ch` | Accent color (amber-orange) — chords, active states, buttons |

**Light theme:** warm cream (`#fffdf6`) background, amber-orange (`#b85c0e`) accent.
**Dark theme:** warm dark brown (`#1c1814`) background, lighter amber (`#e8924a`) accent.

Typography: `Crimson Text` serif for all lyrics and titles. `monospace` for all chord names. System sans-serif for UI labels.

---

## Section badge colors

Each section type has a fixed color pair (background tint + text):

| Type | Color |
|---|---|
| verse | amber-orange |
| chorus | green |
| prechorus | purple |
| bridge | red |
| intro | blue |
| outro | brown |

---

## Features

- **Chord sheet rendering** — chords float above the exact syllable via flexbox column stacks
- **Transpose** — `±` buttons shift all chords by semitones; key display updates live
- **Font size** — `A` / `A` buttons step between 12px–26px
- **Auto-scroll** — `setInterval` nudges `scrollTop` by 1px every 55ms; toggle on/off
- **Chord modal** — click any underlined chord name → SVG fretboard diagram
- **Chord legend** — all unique chords listed at top of song; clickable for diagrams
- **AI search** — type any song title/artist → fetches real chords + lyrics from Claude API
- **Filter bar** — text filter across title + artist; genre pills; difficulty pills
- **Remove song** — hover an AI-fetched card → `×` appears top-right
- **Dark mode** — toggle button top-right; swaps entire CSS variable set

---

## Adding more chord voicings

Add entries to the `VOICINGS` object at the top of the file:

```js
'Gsus2': [3, 0, 0, 0, 3, 3],
'Cmaj9': [-1, 3, 2, 0, 3, 0],
```

Format: `[lowE, A, D, G, B, highE]` — `-1` muted, `0` open, `N` = fret number.
Minimum fret in the array determines whether a fret number indicator appears (shown when `minFret > 1`).

---

## Adding more seed songs

Append to `SEED_SONGS` following the exact data model. IDs must be unique strings. Example minimal song:

```js
{
  id: '9',
  title: 'Knockin\' on Heaven\'s Door',
  artist: 'Bob Dylan',
  genre: 'Folk',
  difficulty: 'Beginner',
  key: 'G',
  capo: 0,
  bpm: 68,
  year: 1973,
  sections: [
    {
      type: 'verse',
      label: 'Verse 1',
      lines: [
        [
          { ch: 'G', ly: "Mama, take this badge off of " },
          { ch: 'D', ly: "me" },
        ],
        [
          { ch: 'Am7', ly: "I can't use it any" },
          { ch: 'G', ly: "more" },
        ],
      ],
    },
  ],
}
```

---

## Known limitations / future work

- **No persistence** — songs added via AI search are lost on page refresh. Add `localStorage` or a backend to persist them.
- **VOICINGS coverage** — only 30 chords have fretboard diagrams. AI-fetched songs often use chords outside this set (shows "Diagram not available").
- **Lyrics accuracy** — AI-generated lyrics are approximate; not sourced from licensed databases.
- **Single file** — entire app is one `.jsx` file for portability. Split into components when the codebase grows.
- **No playback** — no audio, metronome, or BPM click track.
- **No capo-adjusted display** — capo is shown as metadata only; chord names are not adjusted to reflect capo position.

---

## Running the app

The file is a standard React component with a default export. To run:

```bash
# Option 1 — Vite
npm create vite@latest my-app -- --template react
cp lyrical-chords.jsx my-app/src/App.jsx
cd my-app && npm install && npm run dev

# Option 2 — any React 18 project
# Replace your App.jsx with lyrical-chords.jsx
```

No additional dependencies required beyond React 18.