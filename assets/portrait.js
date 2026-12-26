(() => {
    const portrait = document.querySelector('.portrait video');
    const controls = document.querySelector('.portrait-controls');
    const toggle = controls.querySelector('.icon-button');
    const choices = controls.querySelectorAll('[data-mask]');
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

    for (const button of choices) {
        button.addEventListener('click', () => {
            if (button.getAttribute('aria-pressed') === 'true') return;
            for (const choice of choices) choice.setAttribute('aria-pressed', choice === button);
            const path = 'photos/portraits/' + button.dataset.mask;
            portrait.poster = path + '.webp';
            portrait.src = path + '.mp4';
            syncPlayback();
        });
    }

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
    controls.hidden = false;
    observer.observe(portrait);
})();
