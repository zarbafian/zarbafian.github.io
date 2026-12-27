(() => {
    const root = document.documentElement;
    const theme = document.querySelector('.theme');
    const navigation = document.querySelector('nav');
    const menu = document.querySelector('.menu');
    const links = [...navigation.querySelectorAll('a')];
    const sections = links.map(link => document.querySelector(link.hash));
    const header = document.querySelector('header');

    function syncTheme() {
        const light = root.dataset.theme === 'light';
        theme.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
        document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
    }

    syncTheme();
    theme.addEventListener('click', () => {
        const light = root.dataset.theme !== 'light';
        root.dataset.theme = light ? 'light' : 'dark';
        try {
            localStorage.setItem('darkMode', light ? 'disabled' : 'enabled');
        } catch {}
        syncTheme();
    });

    function showMenu(open) {
        menu.setAttribute('aria-expanded', open);
        navigation.classList.toggle('open', open);
    }

    menu.addEventListener('click', event => {
        const open = !navigation.classList.contains('open');
        showMenu(open);
        if (open && event.detail === 0) links[0].focus();
    });
    document.addEventListener('click', event => {
        if (!menu.contains(event.target)) showMenu(false);
    });
    header.addEventListener('focusout', event => {
        if (!header.contains(event.relatedTarget)) showMenu(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && navigation.classList.contains('open')) {
            showMenu(false);
            menu.focus();
        }
    });

    let active = 0;
    function trackSection() {
        const atEnd = window.scrollY + innerHeight >= root.scrollHeight - 2;
        const threshold = header.offsetHeight + innerHeight * 0.23;
        const index = atEnd ? links.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
        if (active === index) return;
        links[active]?.removeAttribute('aria-current');
        active = index;
        links[active]?.setAttribute('aria-current', 'location');
    }
    window.addEventListener('scroll', trackSection, { passive: true });
    new ResizeObserver(trackSection).observe(document.body);

    const controlledBy = link => document.getElementById(link.getAttribute('aria-controls'));
    const lists = document.querySelectorAll('.more');
    function expandList(control, expanded) {
        const id = control.closest('section').id;
        controlledBy(control).hidden = !expanded;
        control.setAttribute('aria-expanded', expanded);
        control.href = '#' + id + (expanded ? '' : '/all');
        if (id === 'projects') {
            document.getElementById('projects-title').textContent = expanded ? 'All projects' : 'Selected projects';
        }
    }
    lists.forEach(control => expandList(control, false));

    const resume = document.getElementById('resume');
    resume.querySelector('summary').addEventListener('click', event => {
        event.preventDefault();
        location.hash = resume.open ? 'about' : 'resume';
    });

    const contact = document.getElementById('contact');
    const viewer = document.getElementById('viewer');
    const image = viewer.querySelector('img');
    const count = viewer.querySelector('span');
    const years = [...document.querySelectorAll('.series a')];
    const photos = new Map();
    let current;

    function selectSeries(selected) {
        for (const year of years) {
            if (year === selected) year.setAttribute('aria-current', 'true');
            else year.removeAttribute('aria-current');
            controlledBy(year).hidden = year !== selected;
        }
    }

    function showPhoto(photo) {
        current = photo;
        image.src = photo.source;
        image.alt = photo.link.querySelector('img').alt;
        count.textContent = photo.year.textContent + '  ·  ' + (photo.index + 1) + ' / ' + photo.series.length;
        if (!viewer.open) viewer.showModal();
    }

    // A gallery visit takes one history entry, even after swiping through several photos.
    function stepPhoto(delta) {
        const { series, index } = current;
        const next = series[(index + delta + series.length) % series.length];
        history.replaceState(history.state, '', next.hash);
        showPhoto(photos.get(next.hash));
    }

    let returnHash;
    function dialogLink(link, dialog, hash) {
        link.href = hash;
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            returnHash = location.hash;
            history.pushState({ dialog: dialog.id, returnHash }, '', hash);
            if (dialog === viewer) showPhoto(photos.get(hash));
            else dialog.showModal();
        });
    }

    // Keep the original image and mail links usable without JavaScript.
    dialogLink(document.querySelector('[data-dialog="contact"]'), contact, '#contact');
    for (const year of years) {
        const series = [...controlledBy(year).children];
        series.forEach((link, index) => {
            const hash = year.hash + '/' + (index + 1);
            photos.set(hash, { year, series, index, link, source: link.href });
            dialogLink(link, viewer, hash);
        });
    }
    selectSeries(years[0]);

    for (const dialog of [contact, viewer]) {
        dialog.addEventListener('click', event => {
            if (event.target !== dialog) return;
            const rect = dialog.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
        });
        dialog.addEventListener('close', () => {
            // Back/Forward can also close a dialog. Only change history on a user dismissal.
            if (dialog.open || location.hash !== (dialog === viewer ? current.link.hash : '#contact')) return;
            if (history.state?.dialog === dialog.id) history.back();
            else history.replaceState(null, '', dialog === viewer ? current.year.hash : '#home');
        });
    }

    function followLink(event) {
        const hash = location.hash;
        const path = hash.slice(1).replace(/^photography\+(\d{4})$/, 'photography/$1');
        const [section, detail] = path.split('/');
        const target = path ? document.getElementById(path) : null;
        const photo = photos.get(hash);
        if (viewer.open && !photo) viewer.close();
        if (contact.open && hash !== '#contact') contact.close();

        // Let the browser restore the position behind a dismissed overlay.
        const returning = event && returnHash === hash;
        returnHash = history.state?.returnHash;
        const reveal = element => {
            if (!returning) element.scrollIntoView({ behavior: event ? 'auto' : 'instant' });
        };

        for (const control of lists) {
            const group = control.closest('section');
            const extra = controlledBy(control);
            if (section !== group.id && target !== extra && hash) continue;
            const expanded = detail === 'all' || extra.contains(target);
            expandList(control, expanded);
            if (expanded || detail) reveal(target && target !== extra ? target : group);
        }

        if (section === 'resume' || section === 'about' || !hash) {
            resume.open = section === 'resume';
            if (resume.open) reveal(target || resume);
        }

        if (section === 'photography' || section.startsWith('series-') || !hash) {
            const selected = years.find(year => year.hash === '#photography/' + detail ||
                year.getAttribute('aria-controls') === path);
            selectSeries(selected || years[0]);
            if (hash && hash !== '#photography') reveal(document.getElementById('photography'));
        }

        if (section === 'home' && detail) reveal(document.querySelector('.sculpture'));
        if (section === 'about' && detail) reveal(document.getElementById('about'));
        if (photo) showPhoto(photo);
        if (hash === '#contact' && !contact.open) contact.showModal();
    }

    root.classList.add('enhanced');
    window.addEventListener('hashchange', followLink);
    followLink();

    const email = document.querySelector('#contact .email');
    const message = document.querySelector('#contact .message');
    document.getElementById('copy-email').addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(email.textContent.trim());
            message.textContent = 'Email copied';
        } catch {
            window.getSelection().selectAllChildren(email);
            message.textContent = 'Email selected for copying';
        }
    });
    contact.addEventListener('close', () => message.textContent = '');

    for (const button of viewer.querySelectorAll('[data-photo]')) {
        button.addEventListener('click', () => stepPhoto(Number(button.dataset.photo)));
    }
    viewer.addEventListener('keydown', event => {
        if (event.key === 'ArrowRight') stepPhoto(1);
        if (event.key === 'ArrowLeft') stepPhoto(-1);
    });
    let startX;
    image.addEventListener('touchstart', event => {
        startX = event.touches.length === 1 ? event.touches[0].clientX : null;
    }, { passive: true });
    image.addEventListener('touchend', event => {
        if (startX === null) return;
        const distance = event.changedTouches[0].clientX - startX;
        if (Math.abs(distance) > 55) stepPhoto(-Math.sign(distance));
    });
})();
