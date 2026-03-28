import { getSongs } from '@/lib/db';
import { SEED_SONGS } from '@/lib/data';
import LyricalChords from '@/components/LyricalChords';

export default async function Page() {
    const dbSongs = await getSongs();
    const initialSongs = [...dbSongs, ...SEED_SONGS];
    return <LyricalChords initialSongs={initialSongs} />;
}
