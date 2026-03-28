'use server';

import { insertSong, deleteSong } from '@/lib/db';

const SYSTEM_PROMPT = `You are a guitar chord sheet expert. Return ONLY valid JSON (no markdown, no explanation):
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

export async function searchSong(query: string): Promise<any> {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error('API key not set');

    const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
            model: 'claude-sonnet-4-5',
            max_tokens: 2000,
            system: SYSTEM_PROMPT,
            messages: [{ role: 'user', content: `Chord sheet for: ${query}` }],
        }),
    });
    if (!resp.ok) throw new Error(`API error ${resp.status}`);
    const data = await resp.json();
    const raw = data.content?.map((b: any) => b.text || '').join('').trim();
    const clean = raw.replace(/^```[\w]*\n?/, '').replace(/```$/, '').trim();
    return JSON.parse(clean);
}

export async function saveSong(song: any): Promise<void> {
    await insertSong(song);
}

export async function removeSong(id: string): Promise<void> {
    await deleteSong(id);
}
