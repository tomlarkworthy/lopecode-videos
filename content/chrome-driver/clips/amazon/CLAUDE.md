# amazon: Lopecode Chrome Driver finds a telescope

`amazon.mp4`, 65 s, 1080p30, cut from `../chromedriveramazon.mov` (171 s, recorded 2026-12-20).
The recording is not in git (122 MB) and shows a delivery name and postcode: do not publish it.

    bun render.ts            # writes amazon.mp4, about 1 minute
    bun render.ts --stills   # one picture per segment in build/stills

- `edit.ts` is the cut: source times, speeds, camera, subtitles, pencil marks, and the rectangles to blur.
- `page.html` draws one frame on a canvas. The local ffmpeg has no `drawtext` or `subtitles` filter.
- `music.ts` synthesises the pad, so there is no licence. It is set to -27 LUFS.

Typing mistakes cut out: "Use the Chrom" and its deletion (20.3-26.2 s), "ok addi" (126.05-126.8 s).
Window drags cut out: 101.4-112.4 s and after 160 s. If you move a segment into one of these, the
address moves too: check the blur rectangles frame by frame.

The recording has a variable frame rate. `render.ts` makes a 60 fps copy first, because a seek in the
original lands on the next change and shows text early.
