'use client';

import { useState, useRef, useEffect } from 'react';
import { CHROMATIC, ENHARMONIC, VOICINGS } from '@/lib/data';
import { searchSong, saveSong, removeSong } from '@/app/actions';

function transposeChord(chord: string, semi: number): string {
    if (!semi) return chord;
    const m = chord.match(/^([A-G][#b]?)(.*)/);
    if (!m) return chord;
    const root = ENHARMONIC[m[1]] || m[1];
    const idx = CHROMATIC.indexOf(root);
    if (idx < 0) return chord;
    return CHROMATIC[((idx + semi) % 12 + 12) % 12] + m[2];
}

function ChordDiagram({ name }: { name: string }) {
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

function ChordToken({ chord, onTap, fontSize }: { chord: string; onTap: (c: string) => void; fontSize: number }) {
    if (!chord) return null;
    const known = !!VOICINGS[chord];
    return (
        <button onClick={() => known && onTap(chord)} style={{ background: 'none', border: 'none', padding: 0, fontFamily: 'monospace', fontWeight: 700, fontSize: Math.round(fontSize * 0.78), color: known ? 'var(--ch)' : 'var(--tx2)', cursor: known ? 'pointer' : 'default', textDecoration: known ? 'underline' : 'none', textDecorationStyle: 'dotted', textUnderlineOffset: 3, lineHeight: 1 }}>
            {chord}
        </button>
    );
}

function ChordLine({ segs, semi, onTap, fontSize }: { segs: any[]; semi: number; onTap: (c: string) => void; fontSize: number }) {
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

const SEC_STYLE: Record<string, { bg: string; tx: string }> = { verse: { bg: '#b85c0e18', tx: '#b85c0e' }, chorus: { bg: '#1a7a4218', tx: '#1a7a42' }, prechorus: { bg: '#5a2ab818', tx: '#5a2ab8' }, bridge: { bg: '#a32d2d18', tx: '#a32d2d' }, intro: { bg: '#0c447c18', tx: '#0c447c' }, outro: { bg: '#63380618', tx: '#633806' } };
function SectionBadge({ type, label }: { type: string; label: string }) { const s = SEC_STYLE[type] || SEC_STYLE.verse; return <div style={{ display: 'inline-block', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', background: s.bg, color: s.tx, padding: '3px 10px', borderRadius: 20, marginBottom: 10 }}>{label}</div>; }

function ChordModal({ chord, onClose }: { chord: string | null; onClose: () => void }) {
    useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [onClose]);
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

function SongView({ song, onBack }: { song: any; onBack: () => void }) {
    const [semi, setSemi] = useState(0), [fontSize, setFontSize] = useState(17), [activeChord, setActiveChord] = useState<string | null>(null), [autoScroll, setAutoScroll] = useState(false);
    const bodyRef = useRef<HTMLDivElement>(null), timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    useEffect(() => { if (autoScroll) { timerRef.current = setInterval(() => { bodyRef.current && (bodyRef.current.scrollTop += 1); }, 55); } else if (timerRef.current) clearInterval(timerRef.current); return () => { if (timerRef.current) clearInterval(timerRef.current); }; }, [autoScroll]);
    const allChords = [...new Set(song.sections.flatMap((s: any) => s.lines.flatMap((l: any) => l.map((sg: any) => sg.ch ? transposeChord(sg.ch, semi) : null).filter(Boolean))))];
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
                        <button onClick={() => setFontSize(f => Math.max(12, f - 1))} style={{ padding: '6px 11px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: 'var(--tx2)', lineHeight: 1, fontFamily: 'serif' }}>A</button>
                        <div style={{ width: 1, height: 24, background: 'var(--bd)' }} />
                        <button onClick={() => setFontSize(f => Math.min(26, f + 1))} style={{ padding: '6px 11px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 17, color: 'var(--tx)', lineHeight: 1, fontFamily: 'serif' }}>A</button>
                    </div>
                    <button onClick={() => setAutoScroll(v => !v)} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--bd)', background: autoScroll ? 'var(--ch)' : 'var(--chip)', color: autoScroll ? '#fff' : 'var(--tx2)', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>⏬ Auto-scroll</button>
                    {semi !== 0 && <button onClick={() => setSemi(0)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid var(--bd)', background: 'none', color: 'var(--tx2)', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>Reset</button>}
                </div>
                {allChords.length > 0 && (
                    <div style={{ paddingBottom: 10 }}>
                        <div style={{ fontSize: 10, color: 'var(--tx2)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Chords used</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                            {(allChords as string[]).map(ch => <button key={ch} onClick={() => VOICINGS[ch] && setActiveChord(ch)} style={{ padding: '3px 10px', borderRadius: 6, border: '1px solid var(--bd)', background: VOICINGS[ch] ? 'var(--chip)' : 'transparent', color: VOICINGS[ch] ? 'var(--ch)' : 'var(--tx2)', fontFamily: 'monospace', fontWeight: 700, fontSize: 12, cursor: VOICINGS[ch] ? 'pointer' : 'default' }}>{ch}</button>)}
                        </div>
                    </div>
                )}
            </div>
            <div ref={bodyRef} style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 48px' }}>
                {song.sections.map((sec: any, si: number) => (
                    <div key={si} style={{ marginBottom: 28 }}>
                        <SectionBadge type={sec.type} label={sec.label} />
                        {sec.lines.map((line: any, li: number) => <ChordLine key={li} segs={line} semi={semi} onTap={setActiveChord} fontSize={fontSize} />)}
                    </div>
                ))}
            </div>
            <ChordModal chord={activeChord} onClose={() => setActiveChord(null)} />
        </div>
    );
}

function SongCard({ song, onClick, onRemove }: { song: any; onClick: () => void; onRemove: ((id: string) => void) | null }) {
    const [hov, setHov] = useState(false);
    const diffClr = ({ Beginner: '#1a7a42', Intermediate: '#b8520a', Advanced: '#a32d2d' } as Record<string, string>)[song.difficulty] || '#888';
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

function SearchInput({ onSearch, loading }: { onSearch: (q: string) => void; loading: boolean }) {
    const [val, setVal] = useState('');
    const submit = () => { if (val.trim() && !loading) { onSearch(val.trim()); setVal(''); } };
    return (
        <div style={{ display: 'flex', gap: 8 }}>
            <input value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} placeholder='"Creep by Radiohead" or "Sweet Home Alabama"…' disabled={loading}
                style={{ flex: 1, padding: '10px 12px', background: 'var(--card)', border: '1px solid var(--bd)', borderRadius: 10, fontSize: 13, color: 'var(--tx)', fontFamily: 'inherit', outline: 'none', opacity: loading ? 0.6 : 1 }}
                onFocus={e => (e.target.style.borderColor = 'var(--ch)')} onBlur={e => (e.target.style.borderColor = 'var(--bd)')} />
            <button onClick={submit} disabled={loading || !val.trim()} style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: 'var(--ch)', color: '#fff', cursor: loading || !val.trim() ? 'not-allowed' : 'pointer', fontSize: 13, fontFamily: 'inherit', fontWeight: 600, opacity: loading || !val.trim() ? 0.5 : 1, whiteSpace: 'nowrap', flexShrink: 0 }}>
                {loading ? '…' : 'Find chords'}
            </button>
        </div>
    );
}

const GENRES = ['All', 'Folk', 'Rock', 'Soul', 'Blues', 'Pop', 'Country'];
const DIFFS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

function LibraryView({ onSelect, initialSongs }: { onSelect: (s: any) => void; initialSongs: any[] }) {
    const [songs, setSongs] = useState(initialSongs);
    const [loading, setLoading] = useState(false), [error, setError] = useState(''), [filter, setFilter] = useState(''), [genre, setGenre] = useState('All'), [diff, setDiff] = useState('All');

    const handleSearch = async (q: string) => {
        setLoading(true); setError('');
        try {
            const ql = q.toLowerCase().trim();
            const duplicate = songs.find(s =>
                s.title.toLowerCase().includes(ql) || s.artist.toLowerCase().includes(ql) ||
                ql.includes(s.title.toLowerCase()) || ql.includes(s.artist.toLowerCase())
            );
            if (duplicate) { onSelect(duplicate); return; }

            const song = await searchSong(q);
            song.id = 'ai_' + Date.now();
            await saveSong(song);
            setSongs(p => [song, ...p]);
        } catch (e: any) {
            setError(e?.message === 'API key not set' ? 'Add ANTHROPIC_API_KEY to .env.local' : 'Could not load chords — try a different search.');
        } finally { setLoading(false); }
    };

    const remove = async (id: string) => { await removeSong(id); setSongs(p => p.filter(s => s.id !== id)); };
    const filtered = songs.filter(s => { const f = filter.toLowerCase(); return (!f || s.title.toLowerCase().includes(f) || s.artist.toLowerCase().includes(f)) && (genre === 'All' || s.genre === genre) && (diff === 'All' || s.difficulty === diff); });
    const FB = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => <button onClick={onClick} style={{ fontSize: 11, padding: '4px 11px', borderRadius: 20, border: `1px solid ${active ? 'var(--ch)' : 'var(--bd)'}`, background: active ? 'var(--ch)' : 'var(--chip)', color: active ? '#fff' : 'var(--tx2)', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500 }}>{children}</button>;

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
                    onFocus={e => (e.target.style.borderColor = 'var(--ch)')} onBlur={e => (e.target.style.borderColor = 'var(--bd)')} />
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

export default function LyricalChords({ initialSongs }: { initialSongs: any[] }) {
    const [song, setSong] = useState<any>(null), [dark, setDark] = useState(false);
    const vars = dark ? '--bg:#1c1814;--card:#251f1a;--bd:#3d3630;--tx:#f0ebe2;--tx2:#9a8d7f;--chip:#2e2820;--ch:#e8924a;' : '--bg:#fffdf6;--card:#ffffff;--bd:#e6e0d2;--tx:#1a1612;--tx2:#7a6e60;--chip:#f5f1e8;--ch:#b85c0e;';
    return (
        <>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap');*{box-sizing:border-box;margin:0;padding:0;}:root{${vars}}body{background:var(--bg);}button{font-family:inherit;}input::placeholder{color:var(--tx2);opacity:0.55;}::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-thumb{background:var(--bd);border-radius:2px;}@keyframes spin{to{transform:rotate(360deg);}}`}</style>
            <div style={{ maxWidth: 700, margin: '0 auto', height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)', position: 'relative' }}>
                <button onClick={() => setDark(d => !d)} style={{ position: 'absolute', top: 16, right: 16, zIndex: 50, background: 'var(--card)', border: '1px solid var(--bd)', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: 14, lineHeight: 1, color: 'var(--tx2)' }}>{dark ? '☀️' : '🌙'}</button>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                    {song ? <SongView song={song} onBack={() => setSong(null)} /> : <LibraryView onSelect={setSong} initialSongs={initialSongs} />}
                </div>
            </div>
        </>
    );
}
