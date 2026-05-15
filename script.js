/**
 * Portfolio JavaScript - Vanilla ES6+
 * Améliore l'expérience utilisateur sans dépendre de bibliothèques externes.
 */
const portfolioApp = (() => {
    const settings = {
        themeKey: 'portfolioTheme',
        revealThreshold: 0.18,
        revealRootMargin: '0px 0px -15% 0px',
        typingDelay: 65,
        typingPause: 900,
        scrollThrottle: 100,
    };

    const elements = {
        html: document.documentElement,
        body: document.body,
        navLinks: [...document.querySelectorAll('.nav-links a')],
        sections: [...document.querySelectorAll('main .section, .profile-card')],
        themeToggle: document.querySelector('#theme-toggle'),
        heroText: document.querySelector('.subtitle'),
        videoIframe: document.querySelector('.video-container iframe'),
    };

    const state = {
        activeSection: '',
        typingIndex: 0,
        typingText: '',
        scrollTimer: null,
    };

    const supportsIntersectionObserver = 'IntersectionObserver' in window;

    const isDarkMode = () => elements.html.classList.contains('dark-mode');

    const applyTheme = (theme) => {
        const darkModeEnabled = theme === 'dark';
        elements.html.classList.toggle('dark-mode', darkModeEnabled);

        if (elements.themeToggle) {
            elements.themeToggle.textContent = darkModeEnabled ? '☀️' : '🌙';
            elements.themeToggle.setAttribute(
                'aria-label',
                darkModeEnabled ? 'Désactiver le mode sombre' : 'Activer le mode sombre'
            );
        }

        try {
            localStorage.setItem(settings.themeKey, theme);
        } catch (error) {
            // localStorage peut échouer dans certains environnements privés.
            console.warn('Impossible de sauvegarder le thème', error);
        }
    };

    const loadTheme = () => {
        const savedTheme = localStorage.getItem(settings.themeKey);
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const theme = savedTheme || (prefersDark ? 'dark' : 'light');
        applyTheme(theme);
    };

    const toggleTheme = () => {
        applyTheme(isDarkMode() ? 'light' : 'dark');
    };

    const smoothScrollTo = (anchor) => {
        const target = document.querySelector(anchor.hash);
        if (!target) return;

        const behavior = { behavior: 'smooth', block: 'start' };
        target.scrollIntoView(behavior);
        history.replaceState(null, '', anchor.hash);
    };

    const onNavLinkClick = (event) => {
        event.preventDefault();
        smoothScrollTo(event.currentTarget);
    };

    const updateActiveSection = () => {
        const viewportCenter = window.scrollY + window.innerHeight * 0.35;

        elements.sections.forEach((section) => {
            const sectionTop = section.offsetTop;
            const sectionBottom = sectionTop + section.offsetHeight;
            const sectionId = section.id;

            if (!sectionId) return;

            if (viewportCenter >= sectionTop && viewportCenter < sectionBottom) {
                state.activeSection = sectionId;
            }
        });

        elements.navLinks.forEach((link) => {
            const isActive = link.hash === `#${state.activeSection}`;
            link.classList.toggle('active', isActive);
            link.setAttribute('aria-current', isActive ? 'page' : 'false');
        });
    };

    const revealSections = () => {
        if (!supportsIntersectionObserver) {
            elements.sections.forEach((section) => section.classList.add('visible'));
            return;
        }

        const observer = new IntersectionObserver(
            (entries, observerInstance) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('visible');
                    observerInstance.unobserve(entry.target);
                });
            },
            {
                threshold: settings.revealThreshold,
                rootMargin: settings.revealRootMargin,
            }
        );

        elements.sections.forEach((section) => {
            section.classList.add('reveal');
            observer.observe(section);
        });
    };

    const initTypewriter = () => {
        if (!elements.heroText) return;

        const typedValue = elements.heroText.dataset.typed?.trim();
        if (!typedValue) return;

        state.typingText = typedValue;
        elements.heroText.textContent = '';

        const typeCharacter = () => {
            if (state.typingIndex >= state.typingText.length) {
                elements.heroText.classList.add('ready');
                return;
            }

            elements.heroText.textContent += state.typingText[state.typingIndex];
            state.typingIndex += 1;
            setTimeout(typeCharacter, settings.typingDelay);
        };

        window.setTimeout(typeCharacter, 400);
    };

    const initLazyVideo = () => {
        if (!elements.videoIframe) return;
        const iframeSrc = elements.videoIframe.dataset.src;
        if (!iframeSrc) return;

        if (!supportsIntersectionObserver) {
            elements.videoIframe.src = iframeSrc;
            return;
        }

        const observer = new IntersectionObserver(
            (entries, observerInstance) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    elements.videoIframe.src = iframeSrc;
                    observerInstance.unobserve(entry.target);
                });
            },
            { threshold: 0.4 }
        );

        observer.observe(elements.videoIframe);
    };

    const initNavigation = () => {
        elements.navLinks.forEach((link) => link.addEventListener('click', onNavLinkClick));
        elements.themeToggle?.addEventListener('click', toggleTheme);
    };

    const initScrollEvents = () => {
        const runScrollUpdates = () => {
            updateActiveSection();
            state.scrollTimer = null;
        };

        window.addEventListener('scroll', () => {
            if (state.scrollTimer !== null) return;
            state.scrollTimer = window.setTimeout(runScrollUpdates, settings.scrollThrottle);
        }, { passive: true });

        updateActiveSection();
    };

    const init = () => {
        loadTheme();
        initNavigation();
        revealSections();
        initScrollEvents();
        initTypewriter();
        initLazyVideo();
    };

    return { init };
})();

document.addEventListener('DOMContentLoaded', portfolioApp.init);
