import { useState, useRef, useEffect } from "react";

const CHROMATIC = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const ENHARMONIC = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' };
function transposeChord(chord, semi) {
    if (!semi) return chord;
    const m = chord.match(/^([A-G][#b]?)(.*)/);
    if (!m) return chord;
    const root = ENHARMONIC[m[1]] || m[1];
    const idx = CHROMATIC.indexOf(root);
    if (idx < 0) return chord;
    return CHROMATIC[((idx + semi) % 12 + 12) % 12] + m[2];
}

const VOICINGS = {
    'Em7': [-1, 2, 2, 0, 3, 0], 'G': [3, 2, 0, 0, 0, 3], 'Dsus4': [-1, -1, 0, 2, 3, 3],
    'A7sus4': [-1, 0, 2, 0, 3, 0], 'C': [-1, 3, 2, 0, 1, 0], 'Am': [-1, 0, 2, 2, 1, 0],
    'F': [1, 1, 2, 3, 3, 1], 'D': [-1, -1, 0, 2, 3, 2], 'E': [0, 2, 2, 1, 0, 0],
    'Am7': [-1, 0, 2, 0, 1, 0], 'Fmaj7': [-1, 0, 3, 2, 1, 0], 'Dm': [-1, -1, 0, 2, 3, 1],
    'Cadd9': [-1, 3, 2, 0, 3, 0], 'Em': [0, 2, 2, 0, 0, 0], 'Bm': [-1, 2, 4, 4, 3, 2],
    'A': [-1, 0, 2, 2, 2, 0], 'E7': [0, 2, 0, 1, 0, 0], 'F#m': [2, 4, 4, 2, 2, 2],
    'F#': [2, 4, 4, 3, 2, 2], 'G7': [3, 2, 0, 0, 0, 1], 'B7': [-1, 2, 1, 2, 0, 2],
    'Dm7': [-1, -1, 0, 2, 1, 1], 'Gmaj7': [3, 2, 0, 0, 0, 2], 'Asus2': [-1, 0, 2, 2, 0, 0],
    'D7': [-1, -1, 0, 2, 1, 2], 'A7': [-1, 0, 2, 0, 2, 0], 'Cmaj7': [-1, 3, 2, 0, 0, 0],
    'Bm7': [-1, 2, 4, 2, 3, 2], 'F#7': [2, 4, 2, 3, 2, 2], 'E7b9': [0, 2, 0, 1, 3, 0],
    'Bb': [-1, 1, 3, 3, 3, 1], 'Ab': [-1, -1, 6, 5, 4, 4], 'Eb': [-1, -1, 5, 3, 4, 3],
};

const SEED_SONGS = [
    {
        id: '1', title: 'Wonderwall', artist: 'Oasis', genre: 'Rock', difficulty: 'Beginner', key: 'Em', capo: 2, bpm: 87, year: 1995,
        sections: [
            {
                type: 'verse', label: 'Verse 1', lines: [
                    [{ ch: 'Em7', ly: "Today is gonna be the day that they're " }, { ch: 'G', ly: "gonna throw it " }, { ch: 'Dsus4', ly: "back to " }, { ch: 'A7sus4', ly: "you" }],
                    [{ ch: 'Em7', ly: "By now you should've somehow " }, { ch: 'G', ly: "realized what you " }, { ch: 'Dsus4', ly: "gotta " }, { ch: 'A7sus4', ly: "do" }],
                    [{ ch: 'Em7', ly: "I don't believe that anybody " }, { ch: 'G', ly: "feels the way I " }, { ch: 'Dsus4', ly: "do about you " }, { ch: 'A7sus4', ly: "now" }],
                ]
            },
            {
                type: 'prechorus', label: 'Pre-Chorus', lines: [
                    [{ ch: 'Cadd9', ly: "And all the roads we " }, { ch: 'Em', ly: "have to walk are " }, { ch: 'Am7', ly: "winding" }],
                    [{ ch: 'Cadd9', ly: "And all the lights that " }, { ch: 'Em', ly: "lead us there are " }, { ch: 'Am7', ly: "blinding" }],
                    [{ ch: 'Cadd9', ly: "There are many things that I would " }, { ch: 'Em', ly: "like to say to you " }, { ch: 'G', ly: "but I don't know how" }],
                ]
            },
            {
                type: 'chorus', label: 'Chorus', lines: [
                    [{ ch: '', ly: "Because " }, { ch: 'Em7', ly: "maybe you're gonna be the one that " }, { ch: 'G', ly: "saves " }, { ch: 'Dsus4', ly: "me" }],
                    [{ ch: '', ly: "And after " }, { ch: 'Em7', ly: "all, you're my wonder" }, { ch: 'G', ly: "wall" }],
                ]
            },
        ]
    },
    {
        id: '2', title: 'Let Her Go', artist: 'Passenger', genre: 'Folk', difficulty: 'Beginner', key: 'C', capo: 0, bpm: 74, year: 2012,
        sections: [
            {
                type: 'verse', label: 'Verse 1', lines: [
                    [{ ch: 'C', ly: "Well you only need the light when it's " }, { ch: 'G', ly: "burning low" }],
                    [{ ch: 'Am', ly: "Only miss the sun when it starts to " }, { ch: 'F', ly: "snow" }],
                    [{ ch: 'C', ly: "Only know you love her when you " }, { ch: 'G', ly: "let her go" }],
                    [{ ch: 'Am', ly: "Only know you've been high when you're " }, { ch: 'F', ly: "feeling low" }],
                ]
            },
            {
                type: 'chorus', label: 'Chorus', lines: [
                    [{ ch: 'Am', ly: "And you let her " }, { ch: 'G', ly: "go" }],
                    [{ ch: 'F', ly: "Ooh, and you let her " }, { ch: 'G', ly: "go" }],
                    [{ ch: 'F', ly: "Only know you love her when you " }, { ch: 'G', ly: "let her go" }],
                ]
            },
        ]
    },
    {
        id: '3', title: 'Blackbird', artist: 'The Beatles', genre: 'Folk', difficulty: 'Intermediate', key: 'G', capo: 0, bpm: 96, year: 1968,
        sections: [
            {
                type: 'verse', label: 'Verse 1', lines: [
                    [{ ch: 'G', ly: "Blackbird singing in the dead of " }, { ch: 'Am7', ly: "night" }],
                    [{ ch: 'Fmaj7', ly: "Take these broken wings and learn to " }, { ch: 'C', ly: "fly" }],
                    [{ ch: 'Am7', ly: "All your " }, { ch: 'Dm', ly: "life" }],
                    [{ ch: 'C', ly: "You were only waiting for this moment to a" }, { ch: 'G', ly: "rise" }],
                ]
            },
            {
                type: 'verse', label: 'Verse 2', lines: [
                    [{ ch: 'G', ly: "Blackbird singing in the dead of " }, { ch: 'Am7', ly: "night" }],
                    [{ ch: 'Fmaj7', ly: "Take these sunken eyes and learn to " }, { ch: 'C', ly: "see" }],
                    [{ ch: 'Am7', ly: "All your " }, { ch: 'Dm', ly: "life" }],
                    [{ ch: 'C', ly: "You were only waiting for this moment to be " }, { ch: 'G', ly: "free" }],
                ]
            },
        ]
    },
    {
        id: '4', title: 'Wish You Were Here', artist: 'Pink Floyd', genre: 'Rock', difficulty: 'Intermediate', key: 'G', capo: 0, bpm: 66, year: 1975,
        sections: [
            {
                type: 'verse', label: 'Verse', lines: [
                    [{ ch: 'C', ly: "So, so you think you can " }, { ch: 'D', ly: "tell" }],
                    [{ ch: 'Am', ly: "Heaven from hell, blue skies from " }, { ch: 'G', ly: "pain" }],
                    [{ ch: 'D', ly: "Can you tell a green field from a " }, { ch: 'C', ly: "cold steel " }, { ch: 'Am', ly: "rail?" }],
                    [{ ch: 'G', ly: "A smile from a veil?" }],
                ]
            },
            {
                type: 'chorus', label: 'Chorus', lines: [
                    [{ ch: 'C', ly: "We're just two lost souls swimming in a fish" }, { ch: 'G', ly: "bowl" }],
                    [{ ch: 'D', ly: "Year after year" }],
                    [{ ch: 'Am', ly: "Running over the same old ground" }],
                    [{ ch: 'G', ly: "What have we found? The same old fears" }],
                    [{ ch: 'D', ly: "Wish you were " }, { ch: 'G', ly: "here" }],
                ]
            },
        ]
    },
    {
        id: '5', title: 'Stand By Me', artist: 'Ben E. King', genre: 'Soul', difficulty: 'Beginner', key: 'A', capo: 0, bpm: 121, year: 1961,
        sections: [
            {
                type: 'verse', label: 'Verse 1', lines: [
                    [{ ch: 'A', ly: "When the night has come and the " }, { ch: 'F#m', ly: "land is dark" }],
                    [{ ch: 'D', ly: "And the moon is the only " }, { ch: 'E', ly: "light we'll see" }],
                    [{ ch: 'A', ly: "No I won't be afraid, oh I " }, { ch: 'F#m', ly: "won't be afraid" }],
                    [{ ch: 'D', ly: "Just as long as you stand, stand by " }, { ch: 'A', ly: "me" }],
                ]
            },
            {
                type: 'chorus', label: 'Chorus', lines: [
                    [{ ch: 'A', ly: "So darling, darling, stand by " }, { ch: 'E', ly: "me, oh stand by me" }],
                    [{ ch: 'F#m', ly: "Oh stand, stand by me, " }, { ch: 'D', ly: "stand by " }, { ch: 'A', ly: "me" }],
                ]
            },
        ]
    },
    {
        id: '6', title: 'Hotel California', artist: 'Eagles', genre: 'Rock', difficulty: 'Intermediate', key: 'Bm', capo: 0, bpm: 75, year: 1977,
        sections: [
            {
                type: 'verse', label: 'Verse 1', lines: [
                    [{ ch: 'Bm', ly: "On a dark desert " }, { ch: 'F#', ly: "highway, cool wind in my " }, { ch: 'A', ly: "hair" }],
                    [{ ch: 'E', ly: "Warm smell of colitas " }, { ch: 'G', ly: "rising up through the " }, { ch: 'D', ly: "air" }],
                    [{ ch: 'Em', ly: "Up ahead in the " }, { ch: 'F#', ly: "distance, I saw a shimmering " }, { ch: 'Bm', ly: "light" }],
                ]
            },
            {
                type: 'chorus', label: 'Chorus', lines: [
                    [{ ch: 'G', ly: "Welcome to the Hotel Cali" }, { ch: 'D', ly: "fornia" }],
                    [{ ch: 'F#', ly: "Such a lovely place, such a " }, { ch: 'Bm', ly: "lovely face" }],
                    [{ ch: 'G', ly: "Plenty of room at the Hotel Cali" }, { ch: 'D', ly: "fornia" }],
                    [{ ch: 'F#', ly: "Any time of year, you can " }, { ch: 'Bm', ly: "find it here" }],
                ]
            },
        ]
    },
    {
        id: '7', title: 'House of the Rising Sun', artist: 'The Animals', genre: 'Rock', difficulty: 'Intermediate', key: 'Am', capo: 0, bpm: 76, year: 1964,
        sections: [
            {
                type: 'verse', label: 'Verse 1', lines: [
                    [{ ch: 'Am', ly: "There is a house in " }, { ch: 'C', ly: "New Or" }, { ch: 'D', ly: "leans" }],
                    [{ ch: 'F', ly: "They call the " }, { ch: 'Am', ly: "Rising Sun" }],
                    [{ ch: 'Am', ly: "And it's been the ruin of " }, { ch: 'C', ly: "many a poor " }, { ch: 'D', ly: "boy" }],
                    [{ ch: 'F', ly: "And God I " }, { ch: 'E', ly: "know I'm one" }],
                ]
            },
            {
                type: 'verse', label: 'Verse 2', lines: [
                    [{ ch: 'Am', ly: "My mother was a " }, { ch: 'C', ly: "tai" }, { ch: 'D', ly: "lor" }],
                    [{ ch: 'F', ly: "She sewed my new " }, { ch: 'Am', ly: "blue jeans" }],
                    [{ ch: 'Am', ly: "My father was a " }, { ch: 'C', ly: "gambling " }, { ch: 'D', ly: "man" }],
                    [{ ch: 'F', ly: "Down in " }, { ch: 'E', ly: "New Orleans" }],
                ]
            },
        ]
    },
    {
        id: '8', title: 'Hallelujah', artist: 'Leonard Cohen', genre: 'Folk', difficulty: 'Intermediate', key: 'C', capo: 0, bpm: 65, year: 1984,
        sections: [
            {
                type: 'verse', label: 'Verse 1', lines: [
                    [{ ch: 'C', ly: "I've heard there was a " }, { ch: 'Am', ly: "secret chord" }],
                    [{ ch: 'C', ly: "That David played and it " }, { ch: 'Am', ly: "pleased the Lord" }],
                    [{ ch: 'F', ly: "But you don't really " }, { ch: 'G', ly: "care for music, " }, { ch: 'C', ly: "do " }, { ch: 'G', ly: "ya?" }],
                    [{ ch: 'C', ly: "Well it goes like this the " }, { ch: 'F', ly: "fourth the " }, { ch: 'G', ly: "fifth" }],
                    [{ ch: 'Am', ly: "The minor fall and the " }, { ch: 'F', ly: "major lift" }],
                    [{ ch: 'G', ly: "The baffled king com" }, { ch: 'E7', ly: "posing Halle" }, { ch: 'Am', ly: "lujah" }],
                ]
            },
            {
                type: 'chorus', label: 'Chorus', lines: [
                    [{ ch: 'F', ly: "Hallelujah, " }, { ch: 'Am', ly: "hallelujah" }],
                    [{ ch: 'F', ly: "Hallelujah, halle" }, { ch: 'C', ly: "lu " }, { ch: 'G', ly: "jah" }],
                ]
            },
        ]
    },
];

async function loadDbSongs() {
    const res = await fetch('/api/songs');
    return res.ok ? res.json() : [];
}

async function saveToDb(song) {
    await fetch('/api/songs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(song) });
}

async function deleteFromDb(id) {
    await fetch(`/api/songs/${id}`, { method: 'DELETE' });
}

async function fetchSongFromClaude(query, existingSongs) {
    const q = query.toLowerCase().trim();
    const duplicate = existingSongs.find(s =>
        s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q) ||
        q.includes(s.title.toLowerCase()) || q.includes(s.artist.toLowerCase())
    );
    if (duplicate) return { song: duplicate, cached: true };

    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
    if (!apiKey || apiKey === 'your_api_key_here') throw new Error('API key not set');

    const system = `You are a guitar chord sheet expert. Return ONLY valid JSON (no markdown, no explanation):
{
  "title": "Song Title",
  "artist": "Artist Name",
  "year": 1999,
  "genre": "Rock",
  "difficulty": "Beginner",
  "key": "G",
  "capo": 0,
  "bpm": 120,
  "sections": [
    {
      "type": "verse",
      "label": "Verse 1",
      "lines": [
        [{"ch": "G", "ly": "Some lyrics here "}, {"ch": "Em", "ly": "more lyrics"}]
      ]
    }
  ]
}
Rules: type = verse|chorus|prechorus|bridge|intro|outro. Each line = array of {ch, ly} segments. ch="" when no chord change. Use real accurate chords and real lyrics. 2-4 sections. difficulty = Beginner|Intermediate|Advanced. genre = Folk|Rock|Pop|Soul|Blues|Country|Jazz. Return ONLY raw JSON.`;

    const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
            model: "claude-sonnet-4-5",
            max_tokens: 2000,
            system,
            messages: [{ role: "user", content: `Chord sheet for: ${query}` }],
        }),
    });
    if (!resp.ok) throw new Error(`API error ${resp.status}`);
    const data = await resp.json();
    const raw = data.content?.map(b => b.text || "").join("").trim();
    const clean = raw.replace(/^```[\w]*\n?/, "").replace(/```$/, "").trim();
    return { song: JSON.parse(clean), cached: false };
}

function ChordDiagram({ name }) {
    const raw = VOICINGS[name];
    const SG = 18, FG = 22, FRETS = 4, PX = 28, PY = 46, TW = 5 * SG, TH = FRETS * FG, SW = TW + PX * 2, SH = TH + PY + 20;
    if (!raw) return (
        <div style={{ textAlign: 'center', padding: '24px 20px' }}>
            <div style={{ fontSize: 22, fontFamily: 'monospace', fontWeight: 700, color: 'var(--ch)', marginBottom: 6 }}>{name}</div>
            <div style={{ fontSize: 11, color: 'var(--tx2)' }}>Diagram not available</div>
        </div>
    );
    const fretted = raw.filter(v => v > 0), minF = fretted.length ? Math.min(...fretted) : 1, base = minF > 1 ? minF : 1, showFr = base > 1;
    return (
        <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 22, color: 'var(--ch)', marginBottom: 4 }}>{name}</div>
            <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} style={{ display: 'block', margin: '0 auto' }}>
                {!showFr && <rect x={PX} y={PY} width={TW} height={3} rx={1} fill="var(--tx)" />}
                {showFr && <text x={PX - 5} y={PY + FG / 2 + 4} textAnchor="end" fontSize={9} fill="var(--tx2)" fontFamily="monospace">{base}fr</text>}
                {Array.from({ length: FRETS + 1 }).map((_, i) => <line key={i} x1={PX} y1={PY + i * FG + (showFr ? 0 : 3)} x2={PX + TW} y2={PY + i * FG + (showFr ? 0 : 3)} stroke="var(--bd)" strokeWidth={i === 0 && showFr ? 1.5 : 0.8} />)}
                {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={PX + i * SG} y1={PY + (showFr ? 0 : 3)} x2={PX + i * SG} y2={PY + TH + (showFr ? 0 : 3)} stroke="var(--tx)" strokeWidth={0.7} opacity={0.45} />)}
                {raw.map((fret, i) => { const x = PX + i * SG, y = PY - 9; if (fret === -1) return <text key={i} x={x} y={y} textAnchor="middle" fontSize={11} fill="var(--tx2)" fontFamily="sans-serif">×</text>; if (fret === 0) return <circle key={i} cx={x} cy={y - 2} r={4} fill="none" stroke="var(--tx2)" strokeWidth={1.2} />; return null; })}
                {raw.map((fret, i) => { if (fret <= 0) return null; const rel = fret - base + 1; if (rel < 1 || rel > FRETS) return null; return <circle key={i} cx={PX + i * SG} cy={PY + (rel - 0.5) * FG + (showFr ? 0 : 3)} r={7} fill="var(--ch)" />; })}
            </svg>
        </div>
    );
}

function ChordToken({ chord, onTap, fontSize }) {
    if (!chord) return null;
    const known = !!VOICINGS[chord];
    return (
        <button onClick={() => known && onTap(chord)} style={{ background: 'none', border: 'none', padding: 0, fontFamily: "monospace", fontWeight: 700, fontSize: Math.round(fontSize * 0.78), color: known ? 'var(--ch)' : 'var(--tx2)', cursor: known ? 'pointer' : 'default', textDecoration: known ? 'underline' : 'none', textDecorationStyle: 'dotted', textUnderlineOffset: 3, lineHeight: 1 }}>
            {chord}
        </button>
    );
}

function ChordLine({ segs, semi, onTap, fontSize }) {
    const chH = Math.round(fontSize * 0.78) + 6;
    return (
        <div style={{ marginBottom: 14, lineHeight: 1 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                {segs.map((s, i) => {
                    const ch = s.ch ? transposeChord(s.ch, semi) : '';
                    return (
                        <div key={i} style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                            <div style={{ height: chH, display: 'flex', alignItems: 'flex-end', paddingBottom: 2, minWidth: ch ? '2ch' : 0 }}>
                                {ch && <ChordToken chord={ch} onTap={onTap} fontSize={fontSize} />}
                            </div>
                            <div style={{ fontSize, fontFamily: "'Crimson Text','Georgia',serif", color: 'var(--tx)', lineHeight: 1.55, whiteSpace: 'pre' }}>{s.ly || '\u00A0'}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

const SEC_STYLE = { verse: { bg: '#b85c0e18', tx: '#b85c0e' }, chorus: { bg: '#1a7a4218', tx: '#1a7a42' }, prechorus: { bg: '#5a2ab818', tx: '#5a2ab8' }, bridge: { bg: '#a32d2d18', tx: '#a32d2d' }, intro: { bg: '#0c447c18', tx: '#0c447c' }, outro: { bg: '#63380618', tx: '#633806' } };
function SectionBadge({ type, label }) { const s = SEC_STYLE[type] || SEC_STYLE.verse; return <div style={{ display: 'inline-block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', background: s.bg, color: s.tx, padding: '3px 10px', borderRadius: 20, marginBottom: 10 }}>{label}</div>; }

function ChordModal({ chord, onClose }) {
    useEffect(() => { const h = e => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [onClose]);
    if (!chord) return null;
    return (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
            <div onClick={e => e.stopPropagation()} style={{ background: 'var(--bg)', border: '1px solid var(--bd)', borderRadius: 16, padding: '24px 28px', minWidth: 200, boxShadow: '0 12px 40px rgba(0,0,0,0.25)' }}>
                <ChordDiagram name={chord} />
                <button onClick={onClose} style={{ display: 'block', width: '100%', marginTop: 14, padding: '9px', background: 'var(--chip)', border: '1px solid var(--bd)', borderRadius: 8, cursor: 'pointer', fontSize: 12, color: 'var(--tx2)', fontFamily: 'inherit' }}>Close  esc</button>
            </div>
        </div>
    );
}

function SongView({ song, onBack }) {
    const [semi, setSemi] = useState(0), [fontSize, setFontSize] = useState(17), [activeChord, setActiveChord] = useState(null), [autoScroll, setAutoScroll] = useState(false);
    const bodyRef = useRef(null), timerRef = useRef(null);
    useEffect(() => { if (autoScroll) { timerRef.current = setInterval(() => { bodyRef.current && (bodyRef.current.scrollTop += 1); }, 55); } else clearInterval(timerRef.current); return () => clearInterval(timerRef.current); }, [autoScroll]);
    const allChords = [...new Set(song.sections.flatMap(s => s.lines.flatMap(l => l.map(sg => sg.ch ? transposeChord(sg.ch, semi) : null).filter(Boolean))))];
    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '16px 20px 0', flexShrink: 0, borderBottom: '1px solid var(--bd)' }}>
                <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: 'var(--tx2)', padding: '0 0 12px', display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'inherit' }}>← All songs</button>
                <h1 style={{ fontFamily: "'Crimson Text',Georgia,serif", fontSize: 28, fontWeight: 600, color: 'var(--tx)', marginBottom: 3, lineHeight: 1.1 }}>{song.title}</h1>
                <div style={{ fontSize: 14, color: 'var(--tx2)', marginBottom: 12 }}>{song.artist}</div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 12 }}>
                    {[`Key of ${transposeChord(song.key || 'C', semi)}`, ...(song.capo > 0 ? [`Capo ${song.capo}`] : []), `${song.bpm} BPM`, song.genre, song.difficulty].map(t => <span key={t} style={{ fontSize: 11, padding: '3px 9px', background: 'var(--chip)', borderRadius: 20, color: 'var(--tx2)' }}>{t}</span>)}
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--bd)', borderRadius: 8, overflow: 'hidden', background: 'var(--chip)' }}>
                        <button onClick={() => setSemi(s => s - 1)} style={{ padding: '6px 11px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, color: 'var(--tx)', lineHeight: 1 }}>−</button>
                        <div style={{ padding: '5px 10px', borderLeft: '1px solid var(--bd)', borderRight: '1px solid var(--bd)', textAlign: 'center', minWidth: 68 }}>
                            <div style={{ fontSize: 9, color: 'var(--tx2)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Transpose</div>
                            <div style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--ch)', fontSize: 13 }}>{semi > 0 ? '+' : ''}{semi}</div>
                        </div>
                        <button onClick={() => setSemi(s => s + 1)} style={{ padding: '6px 11px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, color: 'var(--tx)', lineHeight: 1 }}>+</button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--bd)', borderRadius: 8, overflow: 'hidden', background: 'var(--chip)' }}>
                        <button onClick={() => setFontSize(f => Math.max(12, f - 1))} style={{ padding: '6px 11px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: 'var(--tx2)', lineHeight: 1, fontFamily: "serif" }}>A</button>
                        <div style={{ width: 1, height: 24, background: 'var(--bd)' }} />
                        <button onClick={() => setFontSize(f => Math.min(26, f + 1))} style={{ padding: '6px 11px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 17, color: 'var(--tx)', lineHeight: 1, fontFamily: "serif" }}>A</button>
                    </div>
                    <button onClick={() => setAutoScroll(v => !v)} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--bd)', background: autoScroll ? 'var(--ch)' : 'var(--chip)', color: autoScroll ? '#fff' : 'var(--tx2)', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>⏬ Auto-scroll</button>
                    {semi !== 0 && <button onClick={() => setSemi(0)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--bd)', background: 'none', color: 'var(--tx2)', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>Reset</button>}
                </div>
                {allChords.length > 0 && (
                    <div style={{ paddingBottom: 10 }}>
                        <div style={{ fontSize: 10, color: 'var(--tx2)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Chords used</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                            {allChords.map(ch => <button key={ch} onClick={() => VOICINGS[ch] && setActiveChord(ch)} style={{ padding: '3px 10px', borderRadius: 6, border: '1px solid var(--bd)', background: VOICINGS[ch] ? 'var(--chip)' : 'transparent', color: VOICINGS[ch] ? 'var(--ch)' : 'var(--tx2)', fontFamily: 'monospace', fontWeight: 700, fontSize: 12, cursor: VOICINGS[ch] ? 'pointer' : 'default' }}>{ch}</button>)}
                        </div>
                    </div>
                )}
            </div>
            <div ref={bodyRef} style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 48px' }}>
                {song.sections.map((sec, si) => (
                    <div key={si} style={{ marginBottom: 28 }}>
                        <SectionBadge type={sec.type} label={sec.label} />
                        {sec.lines.map((line, li) => <ChordLine key={li} segs={line} semi={semi} onTap={setActiveChord} fontSize={fontSize} />)}
                    </div>
                ))}
            </div>
            <ChordModal chord={activeChord} onClose={() => setActiveChord(null)} />
        </div>
    );
}

function SongCard({ song, onClick, onRemove }) {
    const [hov, setHov] = useState(false);
    const diffClr = { Beginner: '#1a7a42', Intermediate: '#b8520a', Advanced: '#a32d2d' }[song.difficulty] || '#888';
    return (
        <div style={{ position: 'relative' }} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
            <button onClick={onClick} style={{ width: '100%', textAlign: 'left', background: 'var(--card)', border: `1px solid ${hov ? 'var(--ch)' : 'var(--bd)'}`, borderRadius: 12, padding: '14px 16px', cursor: 'pointer', transition: 'border-color 0.15s,transform 0.15s', transform: hov ? 'translateY(-1px)' : 'none', display: 'block' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--tx)', fontFamily: "'Crimson Text',Georgia,serif", marginBottom: 2, lineHeight: 1.2 }}>{song.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--tx2)', marginBottom: 8 }}>{song.artist}{song.year ? ` · ${song.year}` : ''}</div>
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                            {[song.genre, `Key of ${song.key || '?'}`, ...(song.capo > 0 ? [`Capo ${song.capo}`] : [])].filter(Boolean).map(t => <span key={t} style={{ fontSize: 10, padding: '2px 8px', background: 'var(--chip)', borderRadius: 20, color: 'var(--tx2)', fontWeight: 500 }}>{t}</span>)}
                        </div>
                    </div>
                    <span style={{ fontSize: 10, padding: '3px 9px', borderRadius: 20, flexShrink: 0, background: diffClr + '18', color: diffClr, fontWeight: 700 }}>{song.difficulty}</span>
                </div>
            </button>
            {hov && onRemove && <button onClick={e => { e.stopPropagation(); onRemove(song.id); }} style={{ position: 'absolute', top: 8, right: 8, background: 'var(--chip)', border: '1px solid var(--bd)', borderRadius: 6, width: 24, height: 24, cursor: 'pointer', fontSize: 13, color: 'var(--tx2)', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>×</button>}
        </div>
    );
}

function SearchInput({ onSearch, loading }) {
    const [val, setVal] = useState('');
    const submit = () => { if (val.trim() && !loading) { onSearch(val.trim()); setVal(''); } };
    return (
        <div style={{ display: 'flex', gap: 8 }}>
            <input value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} placeholder='"Creep by Radiohead" or "Sweet Home Alabama"…' disabled={loading}
                style={{ flex: 1, padding: '10px 12px', background: 'var(--card)', border: '1px solid var(--bd)', borderRadius: 10, fontSize: 13, color: 'var(--tx)', fontFamily: 'inherit', outline: 'none', opacity: loading ? 0.6 : 1 }}
                onFocus={e => e.target.style.borderColor = 'var(--ch)'} onBlur={e => e.target.style.borderColor = 'var(--bd)'} />
            <button onClick={submit} disabled={loading || !val.trim()} style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: 'var(--ch)', color: '#fff', cursor: loading || !val.trim() ? 'not-allowed' : 'pointer', fontSize: 13, fontFamily: 'inherit', fontWeight: 600, opacity: loading || !val.trim() ? 0.5 : 1, whiteSpace: 'nowrap', flexShrink: 0 }}>
                {loading ? '…' : 'Find chords'}
            </button>
        </div>
    );
}

const GENRES = ['All', 'Folk', 'Rock', 'Soul', 'Blues', 'Pop', 'Country'];
const DIFFS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

function LibraryView({ onSelect }) {
    const [songs, setSongs] = useState(SEED_SONGS), [loading, setLoading] = useState(false), [error, setError] = useState(''), [filter, setFilter] = useState(''), [genre, setGenre] = useState('All'), [diff, setDiff] = useState('All');
    useEffect(() => { loadDbSongs().then(dbSongs => { if (dbSongs.length) setSongs(p => [...dbSongs, ...p.filter(s => !s.id.startsWith('ai_'))]); }); }, []);
    const handleSearch = async q => {
        setLoading(true); setError('');
        try {
            const { song, cached } = await fetchSongFromClaude(q, songs);
            if (cached) { onSelect(song); return; }
            song.id = 'ai_' + Date.now();
            await saveToDb(song);
            setSongs(p => [song, ...p]);
        } catch (e) {
            setError(e.message === 'API key not set' ? 'Add your API key to .env.local' : 'Could not load chords — try a different search.');
        } finally { setLoading(false); }
    };
    const remove = async id => { await deleteFromDb(id); setSongs(p => p.filter(s => s.id !== id)); };
    const filtered = songs.filter(s => { const f = filter.toLowerCase(); return (!f || s.title.toLowerCase().includes(f) || s.artist.toLowerCase().includes(f)) && (genre === 'All' || s.genre === genre) && (diff === 'All' || s.difficulty === diff); });
    const FB = ({ active, onClick, children }) => <button onClick={onClick} style={{ fontSize: 11, padding: '4px 11px', borderRadius: 20, border: `1px solid ${active ? 'var(--ch)' : 'var(--bd)'}`, background: active ? 'var(--ch)' : 'var(--chip)', color: active ? '#fff' : 'var(--tx2)', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500 }}>{children}</button>;
    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '24px 20px 0', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 4 }}>
                    <h1 style={{ fontFamily: "'Crimson Text',Georgia,serif", fontSize: 32, fontWeight: 600, color: 'var(--tx)', lineHeight: 1 }}>Lyrical Chords</h1>
                    <span style={{ fontSize: 11, color: 'var(--tx2)' }}>for guitar</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--tx2)', marginBottom: 18 }}>Chords placed above lyrics · tap any chord to see diagram</div>
                <div style={{ background: 'var(--card)', border: '1px solid var(--bd)', borderRadius: 12, padding: '14px', marginBottom: 14 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ch)', marginBottom: 8 }}>✦ Find any song</div>
                    <SearchInput onSearch={handleSearch} loading={loading} />
                    {loading && <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--tx2)' }}><div style={{ width: 14, height: 14, border: '2px solid var(--bd)', borderTopColor: 'var(--ch)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />Fetching chords…</div>}
                    {error && <div style={{ marginTop: 8, fontSize: 12, color: '#a32d2d' }}>{error}</div>}
                </div>
                <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Filter songs…"
                    style={{ width: '100%', padding: '8px 12px', background: 'var(--chip)', border: '1px solid var(--bd)', borderRadius: 8, fontSize: 12, color: 'var(--tx)', fontFamily: 'inherit', boxSizing: 'border-box', outline: 'none', marginBottom: 8 }}
                    onFocus={e => e.target.style.borderColor = 'var(--ch)'} onBlur={e => e.target.style.borderColor = 'var(--bd)'} />
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 6 }}>{GENRES.map(g => <FB key={g} active={genre === g} onClick={() => setGenre(g)}>{g}</FB>)}</div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10, paddingBottom: 12, borderBottom: '1px solid var(--bd)' }}>{DIFFS.map(d => <FB key={d} active={diff === d} onClick={() => setDiff(d)}>{d}</FB>)}</div>
                <div style={{ fontSize: 11, color: 'var(--tx2)', marginBottom: 10 }}>{filtered.length} song{filtered.length !== 1 ? 's' : ''}</div>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px 24px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {filtered.length === 0 ? <div style={{ textAlign: 'center', padding: 48, color: 'var(--tx2)', fontSize: 14 }}>No songs found</div> : filtered.map(s => <SongCard key={s.id} song={s} onClick={() => onSelect(s)} onRemove={s.id.startsWith('ai_') ? remove : null} />)}
            </div>
        </div>
    );
}

export default function App() {
    const [song, setSong] = useState(null), [dark, setDark] = useState(false);
    const vars = dark ? `--bg:#1c1814;--card:#251f1a;--bd:#3d3630;--tx:#f0ebe2;--tx2:#9a8d7f;--chip:#2e2820;--ch:#e8924a;` : `--bg:#fffdf6;--card:#ffffff;--bd:#e6e0d2;--tx:#1a1612;--tx2:#7a6e60;--chip:#f5f1e8;--ch:#b85c0e;`;
    return (
        <>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');*{box-sizing:border-box;margin:0;padding:0;}:root{${vars}}body{background:var(--bg);}button{font-family:inherit;}input::placeholder{color:var(--tx2);opacity:0.55;}::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-thumb{background:var(--bd);border-radius:2px;}@keyframes spin{to{transform:rotate(360deg);}}`}</style>
            <div style={{ maxWidth: 700, margin: '0 auto', height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)', position: 'relative' }}>
                <button onClick={() => setDark(d => !d)} style={{ position: 'absolute', top: 16, right: 16, zIndex: 50, background: 'var(--card)', border: '1px solid var(--bd)', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: 14, lineHeight: 1, color: 'var(--tx2)' }}>{dark ? '☀️' : '🌙'}</button>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                    {song ? <SongView song={song} onBack={() => setSong(null)} /> : <LibraryView onSelect={setSong} />}
                </div>
            </div>
        </>
    );
}
