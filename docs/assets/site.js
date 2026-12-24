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

    for (const control of document.querySelectorAll('.more')) {
        const extra = document.getElementById(control.getAttribute('aria-controls'));
        extra.hidden = true;
        control.addEventListener('click', () => {
            extra.hidden = !extra.hidden;
            control.setAttribute('aria-expanded', !extra.hidden);
            if (extra.id === 'other-projects') {
                document.getElementById('projects-title').textContent = extra.hidden ? 'Selected projects' : 'All projects';
            }
            if (!extra.hidden) control.closest('section').scrollIntoView();
        });
    }

    for (const link of document.querySelectorAll('[data-dialog]')) {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            document.getElementById(link.dataset.dialog).showModal();
        });
    }
    for (const dialog of document.querySelectorAll('dialog')) {
        dialog.addEventListener('click', event => {
            if (event.target !== dialog) return;
            const rect = dialog.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
        });
    }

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
    document.getElementById('contact').addEventListener('close', () => message.textContent = '');

    const years = document.querySelectorAll('.series button');
    function selectSeries(button) {
        for (const year of years) {
            year.setAttribute('aria-pressed', year === button);
            document.getElementById(year.getAttribute('aria-controls')).hidden = year !== button;
        }
    }
    selectSeries(years[0]);
    years.forEach(button => button.addEventListener('click', () => selectSeries(button)));

    const viewer = document.getElementById('viewer');
    const image = viewer.querySelector('img');
    const count = viewer.querySelector('span');
    let series, current;
    function showPhoto(index) {
        current = (index + series.length) % series.length;
        const photo = series[current];
        image.src = photo.href;
        image.alt = photo.querySelector('img').alt;
        const year = photo.parentElement.id.split('-')[1];
        count.textContent = year + '  ·  ' + (current + 1) + ' / ' + series.length;
    }

    for (const link of document.querySelectorAll('.photos a')) {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            series = [...link.parentElement.children];
            showPhoto(series.indexOf(link));
            viewer.showModal();
        });
    }
    for (const button of viewer.querySelectorAll('[data-photo]')) {
        button.addEventListener('click', () => showPhoto(current + Number(button.dataset.photo)));
    }
    viewer.addEventListener('keydown', event => {
        if (event.key === 'ArrowRight') showPhoto(current + 1);
        if (event.key === 'ArrowLeft') showPhoto(current - 1);
    });
    let startX;
    image.addEventListener('touchstart', event => {
        startX = event.touches.length === 1 ? event.touches[0].clientX : null;
    }, { passive: true });
    image.addEventListener('touchend', event => {
        if (startX === null) return;
        const distance = event.changedTouches[0].clientX - startX;
        if (Math.abs(distance) > 55) showPhoto(current - Math.sign(distance));
    });
    root.classList.add('enhanced');
})();
