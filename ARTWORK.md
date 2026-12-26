# Portfolio artwork

The three featured covers use the built-in image generation tool. The original prompts are below. The site serves 1120 × 560 WebP versions of the results. Run `./deploy.sh` to copy these and the other static files to `docs/`.

The other projects use SVG line drawings. The particle sculptures are rendered by `assets/sculpture.js` using WebGL 2. The first frame of the knot also serves as the static fallback in `assets/knot.webp`.

## Portraits

The About portrait defaults to Orbit. The layers button cycles through Orbit, Strips and Tiles. Tap the portrait itself to pause or resume playback. Each pattern loops independently and has a matching still frame for reduced motion. The homepage uses the static image in `photos/avatar.webp`.

`tools/render-portraits.mjs` aligns the original photograph with `photos/portrait.webp`, the existing AI edit derived from `pz2.png`. It renders the masks at 30 fps and checks the edited area of every frame. Only fully covered pixels count.

To regenerate the clips and posters, run these commands at the repository root with Node.js, ImageMagick and GStreamer with the x264 encoder installed. The original JPEG stays outside the site.

```sh
node tools/render-portraits.mjs /path/to/IMG_2695.jpg photos/portraits
./deploy.sh
```

The animations show different parts of the original photograph over time. The masks are a visual effect and do not keep those details private.

## Amaroo

`assets/covers/amaroo.webp`

Use case: stylized-concept. Asset type: very wide landscape 2:1, full bleed fine art 3D render, cover for a blockchain protocol.
Black void with soft indigo mist and thin atmospheric traces of light. Centred, a stunning sculptural precisely aligned exploded stack of THREE thick floating metallic smoked-glass square plates with soft chamfered corners in isometric view, hovering one above the other with gaps, seen from slightly above, horizontal composition. Glass refracts radiant icy periwinkle and violet-blue light, especially along beveled edges. Surface of upper plate is dark clear glass, tiny silver engraved dot matrix and a few sparkling star-like connection points, a thin lattice of signal lines can be seen through the material. Tastefully sparse, tactile, extremely high quality, optically detailed macro design render. A few fine blue-white paths of light extend horizontally from the glowing middle layer out to both sides through black. Centered object occupies about half width and 75% of height. Very deep midnight dark negative space around the sculpture, especially above. Elegant, restrained. No lettering, no text, no symbols, no logos, no watermark, no UI, no borders.

## Stillwater

`assets/covers/stillwater.webp`

Use case: illustration-story. Asset type: atmospheric fine art painting for a meditation book, wide 2:1 landscape. A small luminous ivory full moon hangs low above a calm mountain lake just before dawn. Narrow streaks of moonlight on gently rippling water, a tiny empty wooden rowboat silhouetted near the centre separates the immense negative space. Layers of silhouetted rugged pine-covered mountains receding in translucent mist on the right and left frame a soft luminous silvery blue opening in the middle of the lake. Ink-black teal shadows at the edges and pale desaturated jade, silver-blue light. Strong elegant minimalist composition with mountains on the sides, dark sky, moon slightly above centre, subtle filmic texture, dreamlike and quiet, like a contemporary reinterpretation of a sumi-e ink wash in a cinematic style. Full bleed, no text, no titles, no people, no margins, no border, no watermark.

## Kovee

`assets/covers/kovee.webp`

Use case: stylized-concept. Asset type: very wide landscape 2:1 fine art 3D render, full bleed.
A pair of interlocking sculptural toroidal rings, obliquely leaning together like a chain link, suspended in a black velvet void. Each thick, gracefully twisting ribbed ring is constructed from hundreds of hairline-thin strands of copper and gold wire around the circumference with bright glowing orange highlights, gaps between strands and transparent amber glass. A few dispersing sparks and loose orbital strands trail to the edges. They define a simple striking silhouette. Like a long exposure of flowing molten copper light. Deep blacks, warm orange and pale gold specular reflections and a delicate orange haze. Center the object and leave dark negative space on all sides. The luminous pair occupies 60% of width and 75% of height. Breathtaking, sophisticated, minimalist, precision-crafted tech editorial art, studio macro, dramatic cinematic contrast. No typography, no icons, no text, no borders, no watermark.
