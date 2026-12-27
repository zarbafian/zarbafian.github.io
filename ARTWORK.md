# Portfolio artwork

The three featured covers were made with the built-in image generation tool. The site serves 1120 × 560 WebP versions. Keep the main subject inside the center square so it also fits the compact project list on phones. Run `./deploy.sh` to copy the static files to `docs/`.

## Project icons

The smaller illustrations in `assets/covers/` use a 120 × 120 SVG viewBox and no external dependencies.

| File | Design |
| --- | --- |
| `akson.svg` | Two connected agents in amber and teal, based on the [Akson icon](https://akson.cc/favicon.svg). |
| `byom.svg` | Three diminishing gold bars follow the [Byom icon](https://byom.cc/favicon.svg) and show the scope of a mandate narrowing. |
| `cylor.svg` | The split lettering and engraved lines from the [Cylor header](https://vaein-online.github.io/cylor/) are redrawn for a square. The edges are illustrative. |
| `lyra.svg` | Four transaction paths cross and return to their original order, a reference to [Lyra’s ordering experiments](https://github.com/zarbafian/lyra). |
| `gossip-boys.svg` | Active peers send messages toward waiting peers, as in the [Gossip Boys simulator](https://github.com/zarbafian/gossip-boys). |
| `gossip.svg` | A single update reaches successive groups of peers, illustrating the [gossip library](https://github.com/zarbafian/gossip). |

## Homepage sculpture

The particle sculptures are rendered by `assets/sculpture.js` using WebGL 2. The first frame of the knot also serves as the static fallback in `assets/knot.webp`.

## Photography

Place the full-size JPEG exports in `photos/YEAR/` with names ending in `_img.jpg` or `_img.JPG`. Run `./tools/make-thumbnails.sh photos/2021` with ImageMagick to generate the matching `_thu` files for that year. The script preserves the aspect ratio, limits the long edge to 450 pixels and leaves the full-size exports untouched.

For a new year, add its link and gallery to `index.html`, then update `LINKS.md` and run `./deploy.sh`. Photo URLs use the order of the links within each gallery. Append new photos to keep earlier links stable.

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

The first input was the symbol from [Amaroo’s header](https://amaroo.com/). I used the five paths of the `lockup-symbol` SVG. The second was the previous cover at `900bd30:assets/covers/amaroo.webp`.

> Use case: style-transfer. Create a very wide 2:1 full-bleed portfolio cover. Image 1 is the exact Amaroo logo geometry to render. Image 2 provides only the lighting, glass, dark atmospheric backdrop and delicate horizontal light threads. Replace every square plate with the single emblem from image 1.
> Use all five separate tapered calligraphic strokes precisely as drawn, including the asymmetric rising left sweep, descending right sweep with an open apex, two shorter inner sweeps and long bottom arc. Keep their negative spaces, pointed ends and orientation intact. Straight-on, floating, with real sculptural depth. Shape each stroke from thick optical indigo crystal, with polished curved bevels, luminous icy periwinkle edges, translucent smoky interiors, fine silver-blue reflections, a few tiny sparkling nodes. A restrained, high-end studio macro render. Faint midnight blue mist, sparse hairline signals flowing horizontally behind it into deep black sides. Center the entire emblem at about 43% of the canvas width and 69% of its height, with clear top and bottom margins to survive a square center crop. No base, no plate, no surrounding shape, no text, no border, no watermark.

## Stillwater

`assets/covers/stillwater.webp`

Use case: illustration-story. Asset type: atmospheric fine art painting for a meditation book, wide 2:1 landscape. A small luminous ivory full moon hangs low above a calm mountain lake just before dawn. Narrow streaks of moonlight on gently rippling water, a tiny empty wooden rowboat silhouetted near the centre separates the immense negative space. Layers of silhouetted rugged pine-covered mountains receding in translucent mist on the right and left frame a soft luminous silvery blue opening in the middle of the lake. Ink-black teal shadows at the edges and pale desaturated jade, silver-blue light. Strong elegant minimalist composition with mountains on the sides, dark sky, moon slightly above centre, subtle filmic texture, dreamlike and quiet, like a contemporary reinterpretation of a sumi-e ink wash in a cinematic style. Full bleed, no text, no titles, no people, no margins, no border, no watermark.

## Kovee

`assets/covers/kovee.webp`

The first input was the symbol from [Kovee’s header](https://kovee.cc/). I used the three paths inside the `.wordmark` SVG. The second was the previous cover at `900bd30:assets/covers/kovee.webp`.

> Use case: style-transfer. Create a very wide 2:1 full-bleed portfolio cover. Image 1 is the precise Kovee symbol to render. Image 2 provides the material, lighting and background only. Replace the interlocking rings with the three distinct strokes of image 1.
> Match the first image exactly in silhouette and proportions. One smooth shallow downward dip at the top, one perfectly straight horizontal beam at the center, one upward hump at the bottom. All three end in rounded tips aligned at the left and right. Keep the two narrow gaps clear at the center. Straight-on and symmetrical. Each stroke is a thick rounded bundle of exceptionally fine copper-gold filaments twisting around transparent amber glass. Preserve the luminous orange and pale-gold highlights, specular glints, fine wire detail, and tiny orbital sparks trailing to the edges of the black velvet void from image 2. A restrained, luxurious sculptural studio render. Warm copper top, paler gold center and lower strand. The entire emblem should occupy about 40% of the frame width and 72% of its height with generous black negative space, centered for a square crop. No rings, no crossing or touching, no text, no border, no watermark.
