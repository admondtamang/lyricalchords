export const CHROMATIC = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const ENHARMONIC: Record<string, string> = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' };

export const VOICINGS: Record<string, number[]> = {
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

export const SEED_SONGS = [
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
];
