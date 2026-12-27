// Three parametric surfaces, drawn as light-emitting particles.
(() => {
    const stage = document.querySelector('.sculpture');
    const canvas = stage.querySelector('canvas');
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) return;

    const vertex = `#version 300 es
    precision highp float;
    uniform float time, scale;
    uniform vec2 rotation;
    uniform int figure;
    out vec3 tint;
    out float glow;
    const float TAU = 6.2831853;

    float random(float n) {
        uint h = uint(n);
        h ^= h >> 16;
        h *= 0x7feb352du;
        h ^= h >> 15;
        return float(h * 0x846ca68bu) / 4294967295.0;
    }

    mat2 turn(float a) {
        float c = cos(a), s = sin(a);
        return mat2(c, s, -s, c);
    }

    vec3 knot(float u, float v) {
        vec3 axis = vec3(sin(u) + 2.0*sin(2.0*u),
                         cos(u) - 2.0*cos(2.0*u), -1.56*sin(3.0*u));
        vec3 direction = normalize(vec3(cos(u) + 4.0*cos(2.0*u),
                                      -sin(u) + 4.0*sin(2.0*u), -4.68*cos(3.0*u)));
        vec3 side = normalize(vec3(-direction.y, direction.x, 0));
        vec3 normal = cross(side, direction);
        vec2 ring = turn(2.0*u + 0.25*time) * vec2(cos(v)*1.36, sin(v)*0.8);
        vec3 p = (axis + ring.x*side + ring.y*normal) * 0.289;
        p.xy = turn(2.05) * p.xy;
        p.yz = turn(-0.10) * p.yz;
        return p;
    }

    vec3 ripple(float u, float v) {
        float r = v / TAU;
        float h = sin(4.0*u + time - 6.0*r)*0.19 + cos(2.0*u + 4.0*r - 0.4*time)*0.25;
        vec3 p = vec3(r*cos(u), r*sin(u), h*r);
        p.yz = turn(1.05) * p.yz;
        return p * 1.22;
    }

    vec3 shell(float u, float v) {
        float a = 0.5*v;
        float r = 0.88 + 0.12*sin(5.0*u + time + 6.0*a)*sin(a);
        return vec3(cos(u)*sin(a), sin(u)*sin(a), cos(a))*r;
    }

    void main() {
        int id = gl_VertexID;
        glow = 0.0;
        float seed = float(id);
        float a = random(seed+43.0);
        float b = random(seed+593.0);
        float c = random(seed+3491.0);
        vec3 p;
        float size;
        float intensity;
        if (id < 160000) {
            float strand = float(id / 2000);
            float u = (float(id % 2000) + random(strand)) * (TAU/2000.0);
            float v = strand * (TAU/80.0);
            if (figure == 0) p = knot(u, v + u + time*0.18);
            else if (figure == 1) p = ripple(u, v);
            else p = shell(u, v);
            // A few loose particles break up the edges of the woven surface.
            float scatter = 0.001 + 0.36*pow(a, 10.0);
            p += scatter * vec3(b-0.5, c-0.5, a-0.5);
            size = 1.36 + 0.44*b;
            intensity = (0.41 + 0.44*c) * (0.26 + 1.56*pow(random(strand),1.6));
            if (a > 0.993) {
                intensity *= 2.0;
                size *= 1.7;
            }
        } else if (id < 166000) {
            float angle = (seed - 160000.0) * (TAU/3000.0) + time*0.18;
            bool outer = id < 163000;
            p = vec3(cos(angle)*1.58, sin(angle)*1.28, 0);
            p.yz = turn(outer ? 1.27 : -1.15)*p.yz;
            p.xy = turn(outer ? -0.44 : 0.26)*p.xy;
            size = 1.0;
            intensity = 0.67;
            if (id % 499 == 0) {
                glow = 1.0;
                size = 33.0;
                intensity = 2.6;
            }
        } else {
            p = vec3((a-0.5)*4.1, (b-0.5)*2.75, c-0.5);
            size = 1.35 + random(seed+91.0)*1.45;
            intensity = (0.19+0.78*c)*(0.72+0.28*sin(seed+time));
        }
        p.xz = turn(rotation.x + 0.26*sin(0.41*time))*p.xz;
        p.yz = turn(rotation.y + 0.16*sin(0.57*time))*p.yz;
        p.xy = turn(0.11*sin(time*0.36))*p.xy;
        float depth = smoothstep(-0.95, 0.94, p.z);
        vec3 light = mix(vec3(0.32,0.08,0.97), vec3(0.67,0.83,1), depth);
        tint = light * intensity * (0.50 + depth);
        gl_Position = vec4(p.x/2.0, -p.y/1.36, 0, 1);
        gl_PointSize = max(1.0, size * scale * (0.82 + 0.34*depth));
    }`;
    const fragment = `#version 300 es
    precision mediump float;
    in vec3 tint;
    in float glow;
    out vec4 color;
    void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float falloff = 1.0 - smoothstep(0.0, 1.0, r);
        if (glow > 0.5) falloff = 1.0 - smoothstep(0.1, 0.17, r) + 0.6*exp(-5.0*r);
        color = vec4(tint * falloff, 1.0);
    }`;

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.warn(gl.getShaderInfoLog(shader));
            return;
        }
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const uniform = name => gl.getUniformLocation(program, name);
    const time = uniform('time');
    const rotation = uniform('rotation');
    const scale = uniform('scale');
    const figure = uniform('figure');

    const names = ['Torus knot', 'Wave field', 'Harmonic sphere'];
    const slugs = names.map(name => name.toLowerCase().replaceAll(' ', '-'));
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const play = stage.querySelector('[data-play]');
    let index = 0, clock = 0, x = 0, y = 0;
    let playing = !motion.matches, visible = false;
    let frame, previous, drag;

    function draw() {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1i(figure, index);
        gl.uniform1f(time, clock);
        gl.uniform2f(rotation, x, y);
        gl.drawArrays(gl.POINTS, 0, 168000);
    }

    function animate(now) {
        const elapsed = now - previous;
        if (elapsed >= 1000 / 30) {
            previous = now;
            clock += Math.min(elapsed, 100) * 0.00042;
            draw();
        }
        frame = requestAnimationFrame(animate);
    }

    function updatePlayback() {
        cancelAnimationFrame(frame);
        if (playing && visible && !drag && !document.hidden && !document.querySelector('dialog[open]') && !gl.isContextLost()) {
            previous = performance.now();
            frame = requestAnimationFrame(animate);
        }
        play.setAttribute('aria-label', playing ? 'Pause motion' : 'Play motion');
        play.classList.toggle('paused', !playing);
    }

    function resize() {
        const width = Math.min(1900, Math.round(canvas.clientWidth * Math.max(1.6, devicePixelRatio)));
        canvas.width = width;
        canvas.height = Math.round(width * 0.68);
        gl.viewport(0, 0, width, canvas.height);
        gl.uniform1f(scale, width / 850);
        draw();
    }

    function rotate(dx, dy) {
        x += dx;
        y += dy;
        draw();
    }

    function readSculpture() {
        const [section, name] = location.hash.split('/');
        if (section && section !== '#home') return;
        const next = Math.max(0, slugs.indexOf(name));
        if (index === next) return;
        index = next;
        x = y = clock = 0;
        stage.querySelector('[data-number]').textContent = '0' + (index + 1);
        stage.querySelector('[data-name]').textContent = names[index];
        draw();
    }
    window.addEventListener('hashchange', readSculpture);
    readSculpture();
    for (const button of stage.querySelectorAll('[data-step]')) {
        button.addEventListener('click', () => {
            const next = (index + Number(button.dataset.step) + names.length) % names.length;
            history.pushState(null, '', '#home/' + slugs[next]);
            readSculpture();
        });
    }
    play.addEventListener('click', () => {
        playing = !playing;
        updatePlayback();
    });
    motion.addEventListener('change', () => {
        playing = !motion.matches;
        updatePlayback();
    });
    canvas.tabIndex = 0;
    canvas.addEventListener('keydown', event => {
        const delta = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] };
        if (delta[event.key]) {
            event.preventDefault();
            rotate(...delta[event.key]);
        }
    });
    canvas.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        canvas.setPointerCapture(event.pointerId);
        drag = { x: event.clientX, y: event.clientY };
        updatePlayback();
    });
    canvas.addEventListener('pointermove', event => {
        if (drag && canvas.hasPointerCapture(event.pointerId)) {
            rotate((drag.x - event.clientX) * 0.007, (drag.y - event.clientY) * 0.007);
            drag.x = event.clientX;
            drag.y = event.clientY;
        }
    });
    canvas.addEventListener('lostpointercapture', () => {
        drag = null;
        updatePlayback();
    });
    canvas.addEventListener('webglcontextlost', () => {
        cancelAnimationFrame(frame);
        stage.classList.remove('ready');
    });

    const dialogs = new MutationObserver(updatePlayback);
    document.querySelectorAll('dialog').forEach(dialog => dialogs.observe(dialog, { attributeFilter: ['open'] }));
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        updatePlayback();
    }).observe(stage);
    document.addEventListener('visibilitychange', updatePlayback);
    resize();
    updatePlayback();
    stage.classList.add('ready');
})();
