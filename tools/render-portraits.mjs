// Offline renderer. The original JPEG is an input, never a site asset.
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [photo, output] = process.argv.slice(2);
if (!photo || !output) throw new Error('Usage: node tools/render-portraits.mjs IMG_2695.jpg OUTPUT_DIRECTORY');
mkdirSync(output, { recursive: true });

const fps = 30;
const tau = Math.PI * 2;
const { sin, cos, abs, sqrt, min, max, floor } = Math;
const clamp = n => max(0, min(1, n));

function load(file, width, height) {
    const pixels = execFileSync('magick', [file, '-depth', '8', 'rgb:-'], {maxBuffer: 4 * 1024 * 1024});
    if (pixels.length !== width * height * 3) throw new Error('Unexpected dimensions for ' + file);
    return (x, y, buffer, index) => {
        const col = floor(x), row = floor(y);
        if (col < 0 || row < 0 || col + 1 >= width || row + 1 >= height) throw new Error('Outside source');
        const i = 3 * (row * width + col);
        const j = i + 3 * width;
        const u = x - col, v = y - row;
        for (let c = 0; c < 3; c++) {
            const top = pixels[i+c] * (1-u) + pixels[i+c+3] * u;
            const bottom = pixels[j+c] * (1-u) + pixels[j+c+3] * u;
            buffer[index+c] = Math.round(top * (1-v) + bottom * v);
        }
    };
}

const edited = load('photos/portrait.webp', 900, 900);
const original = load(photo, 501, 551);

function register(size) {
    const base = Buffer.alloc(size * size * 3);
    const cover = Buffer.alloc(base.length);
    // Similarity transform fitted to the two eye centres, nose and mouth.
    // Use only the square shared by both frames, and keep both faces still.
    const a = 2.176, b = -0.126, norm = a*a + b*b;
    for (let i = 0; i < size * size; i++) {
        const x = 116 + 782 * (i % size + 0.5) / size;
        const y = 6 + 782 * (floor(i / size) + 0.5) / size;
        edited(x, y, cover, i*3);
        const dx = x - 60, dy = y + 33;
        original((a*dx + b*dy) / norm, (a*dy - b*dx) / norm, base, i*3);
    }
    return {base, cover};
}

// Each mask returns the signed distance inside a cutout in the edited layer.
// Blending across one pixel softens the edge without moving either photograph.
function bands(t) {
    const phase = tau*t;
    const angle = Math.PI*t - 0.14*sin(phase);
    const c = cos(angle), s = sin(angle);
    const drift = 0.044*sin(Math.PI*t*3);
    const rows = [
        [0, 0.020], [0.122, 0.069], [0.213, 0.016],
        [0.293, 0.052], [0.435, 0.065], [0.58, 0.092]
    ].map(([centre, width], i) => [
        centre + 0.016*sin(i*1.7)*sin(phase*2+i),
        width * 0.93 * (1 + 0.23*sin(phase + i*2.5)) / 2
    ]);
    return (x, y) => {
        const p = abs((y-0.5)*c - (x-0.5)*s - drift);
        const row = p < .06 ? 0 : p < .18 ? 1 : p < .25 ? 2 : p < .37 ? 3 : p < .50 ? 4 : 5;
        return rows[row][1] - abs(p - rows[row][0]);
    };
}

function orbit(t) {
    const angle = tau*t;
    const cx = 0.44 + 0.095*sin(angle), cy = 0.45 - 0.07*cos(angle);
    const step = 0.212 + 0.021*sin(angle);
    const c = cos(-angle), s = sin(-angle);
    return (x, y) => {
        const dx = x-cx, dy = y-cy;
        const r = sqrt(dx*dx + dy*dy);
        const zone = r / step - 2*t + 0.62;
        const f = zone - floor(zone);
        const cut = step * (0.176 - abs(f - 0.28));
        const trace = step * (0.024 - abs(f - 0.57));
        const gap = (dx*c + dy*s) + r*0.83;
        return max(min(cut, gap), trace);
    };
}

function tiles(t) {
    const scale = 3.95;
    const sides = new Map();
    for (let v = -5; v <= 5; v++) {
        for (let u = -5; u <= 5; u++) {
            const wave = sin(tau*t + u*1.45 + v*.83 + 0.64*sin(u*8 + v*3));
            sides.set(16*v+u, 0.274 + 0.19*wave);
        }
    }
    return (x, y) => {
        const a = (x+y-1)*scale, b = (x-y)*scale;
        const u = floor(a+0.5), v = floor(b+0.5);
        return (sides.get(16*v+u) - max(abs(a-u), abs(b-v))) / (scale*Math.SQRT2);
    };
}

function compose({base, cover}, size, cutout) {
    const pixels = Buffer.allocUnsafe(cover.length);
    let opaque = 0;
    for (let i = 0; i < size*size; i++) {
        const x = (i%size + 0.5)/size, y = (floor(i/size) + 0.5)/size;
        const mask = clamp(0.5 - size * cutout(x,y));
        if (mask === 1) opaque++;
        for (let j = i*3; j < i*3+3; j++) {
            pixels[j] = Math.round(base[j] + mask*(cover[j]-base[j]));
        }
    }
    return {pixels, coverage: opaque / (size * size)};
}

async function render(name, shape, seconds, size = 576) {
    const layers = register(size);
    const count = seconds * fps;
    const video = spawn('gst-launch-1.0', [
        '-q', 'fdsrc', '!', 'rawvideoparse', 'format=rgb', 'width='+size, 'height='+size,
        'framerate='+fps+'/1', '!', 'videoconvert', '!', 'video/x-raw,format=I420',
        '!', 'x264enc', 'threads=4', 'pass=qual', 'quantizer=23', 'speed-preset=slow', 'key-int-max=120',
        '!', 'mp4mux', 'faststart=true', '!', 'filesink', 'location='+join(output,name+'.mp4')
    ], {stdio: ['pipe', 'ignore', 'inherit']});
    const finished = once(video, 'close');
    let minimum = 1;
    for (let frame = 0; frame < count; frame++) {
        const {pixels, coverage} = compose(layers, size, shape(frame / count));
        // Conservative margin for the rounded corners. Partial pixels never count.
        if (coverage < 0.52) throw new Error(name+' frame '+frame+' only covers '+coverage);
        minimum = min(minimum, coverage);
        if (frame === 0) {
            execFileSync('magick', ['-size',size+'x'+size,'-depth','8','rgb:-','-quality','91',join(output,name+'.webp')], {input:pixels});
        }
        if (!video.stdin.write(pixels)) await once(video.stdin, 'drain');
    }
    video.stdin.end();
    const [code] = await finished;
    if (code !== 0) throw new Error('Encoding failed for '+name);
    console.log(name, count+' frames, minimum fully opaque coverage '+(100*minimum).toFixed(2)+'%');
}

await render('bands', bands, 16);
await render('orbit', orbit, 12);
await render('tiles', tiles, 10);
