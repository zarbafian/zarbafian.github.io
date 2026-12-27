(() => {
    const portrait = document.querySelector('.portrait video');
    const controls = document.querySelector('.portrait-controls');
    const toggle = controls.querySelector('.portrait-toggle');
    const cycle = controls.querySelector('.portrait-mask');
    const masks = [
        { name: 'Orbit', file: 'orbit' },
        { name: 'Strips', file: 'bands' },
        { name: 'Tiles', file: 'tiles' }
    ];
    let index = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let playing = !reduced.matches;

    function setPlaying(value) {
        playing = value;
        toggle.classList.toggle('paused', !playing);
        toggle.setAttribute('aria-label', playing ? 'Pause portrait animation' : 'Play portrait animation');
    }

    function syncPlayback() {
        const active = !document.hidden && !document.querySelector('dialog[open]');
        if (active && visible && playing) {
            portrait.play().catch(error => {
                // Changing masks or scrolling away interrupts a pending play request.
                if (error.name !== 'AbortError') setPlaying(false);
            });
        } else {
            portrait.pause();
        }
    }

    function updateMaskLabel() {
        const next = masks[(index + 1) % masks.length];
        cycle.title = 'Change portrait mask from ' + masks[index].name + ' to ' + next.name;
        cycle.setAttribute('aria-label', cycle.title);
    }

    function readMask() {
        const [section, name] = location.hash.split('/');
        if (section && section !== '#about') return;
        const next = Math.max(0, masks.findIndex(mask => mask.name.toLowerCase() === name));
        if (index === next) return;
        index = next;
        const path = 'photos/portraits/' + masks[index].file;
        portrait.poster = path + '.webp';
        portrait.src = path + '.mp4';
        updateMaskLabel();
        syncPlayback();
    }

    window.addEventListener('hashchange', readMask);
    readMask();
    cycle.addEventListener('click', () => {
        const next = masks[(index + 1) % masks.length];
        history.pushState(null, '', '#about/' + next.name.toLowerCase());
        readMask();
    });

    toggle.addEventListener('click', () => {
        setPlaying(!playing);
        syncPlayback();
    });
    reduced.addEventListener('change', () => {
        setPlaying(!reduced.matches);
        syncPlayback();
    });
    const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncPlayback();
    });
    const dialogs = new MutationObserver(syncPlayback);
    document.querySelectorAll('dialog').forEach(dialog => dialogs.observe(dialog, { attributeFilter: ['open'] }));
    document.addEventListener('visibilitychange', syncPlayback);
    setPlaying(playing);
    updateMaskLabel();
    controls.hidden = false;
    observer.observe(portrait);
})();
