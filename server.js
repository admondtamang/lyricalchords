import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new Database(join(__dirname, 'songs.db'));

db.exec(`
  create table if not exists songs (
    id text primary key,
    title text not null,
    artist text not null,
    data text not null,
    created_at integer default (unixepoch())
  )
`);

const get = db.prepare('select data from songs order by created_at desc');
const insert = db.prepare('insert or replace into songs (id, title, artist, data) values (?, ?, ?, ?)');
const remove = db.prepare('delete from songs where id = ?');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/songs', (_req, res) => {
  const rows = get.all().map(r => JSON.parse(r.data));
  res.json(rows);
});

app.post('/api/songs', (req, res) => {
  const song = req.body;
  insert.run(song.id, song.title, song.artist, JSON.stringify(song));
  res.json({ ok: true });
});

app.delete('/api/songs/:id', (req, res) => {
  remove.run(req.params.id);
  res.json({ ok: true });
});

app.listen(3001, () => console.log('API running on http://localhost:3001'));
