# Character Videos & Stage Images

Each agent on the select screen gets its stage from `src/data/portfolioData.ts`.

## Adding or replacing a character video

1. Export the video **with transparency** (VP9 .webm with alpha, or ProRes 4444 .mov).
   Keep it short; the current one is a 10 s 720p loop.
2. Put the master in `video-sources/` (git-ignored, never deployed).
3. Run: `scripts/encode-agent-video.sh video-sources/<file> <persona-id>`
   This writes `<id>.webm`, `<id>.mp4`, `<id>-480.webm` and `<id>-480.mp4` here,
   about 3–4 MB for desktop and 2–2.5 MB for phones per 10 s clip.
4. Add a `video` entry to that persona in `portfolioData.ts` (copy the product
   designer's) and bump the `?v=` number on the URLs.

## How the page loads them

- Only the active agent's video downloads at first; phones get the 480p files.
- The other agents' videos start downloading only after the active one is fully
  buffered (skipped on Save-Data / 2G / 3G), so switching agents is instant.
- Each video is one persistent `<video>` element; switching never re-downloads.

## Current files

- **Product Designer**: `product-designer*.webm/.mp4`, thumbnail `product-designer-thumb.webp`.
- **Design Engineer**: no video yet; renders `design-engineer-stage.webp` as a coded
  "hologram". Thumbnail `design-engineer-thumb.webp`.

`portfolioConfig.videoMode` switches between `transparent` (character over the stylized
sky/platform with mouse parallax) and `fullbleed` (video fills the viewport).
