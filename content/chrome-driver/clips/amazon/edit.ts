// The cut. Times are seconds in ../chromedriveramazon.mov; positions are points on the 1728x1117 screen.
export type Mark = { kind: 'circle' | 'underline'; box: [number, number, number, number]; at: number; until?: number; note?: string; noteAt?: [number, number] };
export type Seg = {
  card?: 'title' | 'end'; dur?: number;           // a drawn card
  hold?: number;                                  // freeze this source time for `dur`
  a?: number; b?: number; speed?: number;         // or play a..b
  cam?: [number, number, number, number]; text?: string; marks?: Mark[];
};
export const FULL: [number, number, number, number] = [0, 33, 1728, 1084];
const ASK: Seg['cam'] = [130, 440, 604, 299], REPLY: Seg['cam'] = [110, 800, 640, 317], WIDE: Seg['cam'] = [130, 110, 1598, 791];
const ask = 'Ask in plain words.', search = 'Claude searches Amazon in the tab you have open.', read = 'It opens a match and reads the page.';

export const cut: Seg[] = [
  { card: 'title', dur: 2.6 },
  { a: 4.6, b: 8.3, speed: 1, cam: [1000, 33, 728, 360], text: 'Press the disk button to share a tab with your AI.',
    marks: [{ kind: 'circle', box: [1564, 82, 30, 28], at: 0.7, until: 3.25 }] },
  { hold: 11, dur: 3.4, cam: [1180, 110, 548, 271], text: 'It can use only the sites you allow.',
    marks: [{ kind: 'circle', box: [1366, 168, 146, 22], at: 0.7, note: 'only this site', noteAt: [1440, 234] }] },
  // Typing: the false start "Use the Chrom", its deletion and the pauses are cut out.
  { a: 14.6, b: 16.8, speed: 1.8, cam: ASK, text: ask },
  { a: 16.8, b: 17.9, speed: 2.3, cam: ASK, text: ask },
  { a: 19.5, b: 20.3, speed: 2.3, cam: ASK, text: ask },
  { a: 26.2, b: 28.2, speed: 2.3, cam: ASK, text: ask },
  { a: 29.3, b: 32.7, speed: 2.3, cam: ASK, text: ask },
  { a: 34.7, b: 37.2, speed: 2.3, cam: ASK, text: ask },
  { a: 41.0, b: 45.3, speed: 2.3, cam: ASK, text: ask },
  { a: 47.2, b: 47.8, speed: 1, cam: ASK, text: ask },
  { a: 48.6, b: 61.9, speed: 8, cam: WIDE, text: search },
  { a: 61.9, b: 70.9, speed: 5, cam: WIDE, text: search },
  { a: 70.9, b: 79.6, speed: 4, cam: WIDE, text: search },
  { a: 79.6, b: 94.8, speed: 7, cam: WIDE, text: read },
  { a: 94.8, b: 101.4, speed: 2.5, cam: WIDE, text: read },
  { a: 112.4, b: 114, speed: 1, cam: WIDE, text: 'Then it explains its pick.' },
  { hold: 116, dur: 3.2, cam: [110, 480, 640, 317], text: 'Then it explains its pick.',
    marks: [{ kind: 'underline', box: [141, 494, 390, 18], at: 0.8 }] },
  // Typing: "ok addi" and its correction are cut out.
  { a: 124.3, b: 126.05, speed: 1.5, cam: REPLY, text: 'Happy with it? Say so.' },
  { a: 126.8, b: 129.6, speed: 1.5, cam: REPLY, text: 'Happy with it? Say so.' },
  { a: 130.2, b: 136.9, speed: 6, cam: WIDE, text: 'It presses the button for you.' },
  { hold: 137.2, dur: 2, cam: [880, 440, 600, 297], text: 'It presses the button for you.',
    marks: [{ kind: 'circle', box: [1099, 624, 220, 32], at: 0.7 }] },
  { hold: 137.65, dur: 4.2, cam: [1140, 130, 588, 291], text: 'It uses the Chrome DevTools Protocol: real clicks and accurate screenshots.',
    marks: [{ kind: 'circle', box: [1428, 234, 222, 30], at: 0.7, note: 'a real click', noteAt: [1506, 206] }] },
  { a: 137.7, b: 145.4, speed: 5, cam: WIDE, text: 'Amazon offers insurance. Claude says no.' },
  { hold: 145.6, dur: 2.8, cam: [100, 240, 640, 317], text: 'Amazon offers insurance. Claude says no.',
    marks: [{ kind: 'underline', box: [141, 328, 525, 18], at: 0.7 }] },
  { a: 146.1, b: 149.6, speed: 1.8, cam: WIDE, text: 'The telescope is in the basket.' },
  { hold: 149.8, dur: 1.8, cam: [864, 300, 600, 297], text: 'The telescope is in the basket.',
    marks: [{ kind: 'circle', box: [1000, 410, 190, 30], at: 0.5 }] },
  { hold: 166, dur: 3.6, cam: [50, 300, 620, 307], text: 'It stops before checkout. You place the order.',
    marks: [{ kind: 'circle', box: [436, 407, 135, 18], at: 0.8 }] },
  { hold: 168, dur: 3.4, cam: [1180, 450, 548, 271], text: 'It works with any agent: it is a remote MCP server.',
    marks: [{ kind: 'circle', box: [1374, 579, 206, 20], at: 0.7 }] },
  { hold: 168, dur: 3.2, cam: [1180, 730, 548, 271], text: 'It works with any agent: it is a remote MCP server.',
    marks: [{ kind: 'underline', box: [1387, 797, 58, 16], at: 0.5 }, { kind: 'underline', box: [1387, 874, 84, 16], at: 1.0 }, { kind: 'underline', box: [1387, 932, 82, 16], at: 1.5 }] },
  { card: 'end', dur: 4 },
];

// Delivery name, postcode and account name: [from, to, x, y, w, h].
export const blur = [
  [0, 62.3, 1008, 208, 114, 36], [0, 7.98, 1608, 208, 120, 36],
  [61.8, 102, 1008, 264, 114, 36],
  [102, 137.05, 872, 264, 122, 36], [136.9, 138.3, 1085, 502, 215, 30], [145.9, 147.3, 1085, 502, 215, 30],
  [146.8, 999, 872, 264, 122, 36],
];
