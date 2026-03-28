import { createClient } from '@libsql/client';

const db = createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
});

// Runs once on first import — idempotent
const ready = db.execute(`
    create table if not exists songs (
        id text primary key,
        title text not null,
        artist text not null,
        data text not null,
        created_at integer default (unixepoch())
    )
`);

export async function getSongs(): Promise<any[]> {
    await ready;
    const result = await db.execute('select data from songs order by created_at desc');
    return result.rows.map(r => JSON.parse(r.data as string));
}

export async function insertSong(song: any): Promise<void> {
    await ready;
    await db.execute({
        sql: 'insert or replace into songs (id, title, artist, data) values (?, ?, ?, ?)',
        args: [song.id, song.title, song.artist, JSON.stringify(song)],
    });
}

export async function deleteSong(id: string): Promise<void> {
    await ready;
    await db.execute({ sql: 'delete from songs where id = ?', args: [id] });
}
