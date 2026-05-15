/*
 * Portfolio interactions - Vanilla JavaScript ES6+
 * Structure modulaire, performances et accessibilité.
 */
const Portfolio = (() => {
    const selectors = {
        navLinks: '.nav-links a',
        themeToggle: '#theme-toggle',
        scrollReveal: '.animated',
        filterButtons: '.filter-button',
        projectCards: '.project-card',
        projectModal: '#project-modal',
        modalBackdrop: '#modal-backdrop',
        modalClose: '.modal-close',
        projectDetailButton: '.project-card .details-button',
        contactForm: '#contact-form',
        formStatus: '#form-status',
        menuToggle: '#menu-toggle',
        navWrapper: '.nav-links',
    };

    const state = {
        theme: 'light',
        sections: [],
    };

    const WHATSAPP_NUMBER = '2250779098808'; // Remplacez par votre numéro WhatsApp international sans le +.
    const WHATSAPP_MESSAGE = 'Bonjour, je viens de voir votre portfolio et je souhaite vous contacter.';
    const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

    const cache = {};

    const setTheme = (theme) => {
        document.documentElement.dataset.theme = theme;
        state.theme = theme;
        cache.themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
        cache.themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Mode clair' : 'Mode sombre');

        try {
            localStorage.setItem('portfolioTheme', theme);
        } catch (error) {
            console.warn('LocalStorage indisponible :', error);
        }
    };

    const loadTheme = () => {
        const savedTheme = localStorage.getItem('portfolioTheme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setTheme(savedTheme || (prefersDark ? 'dark' : 'light'));
    };

    const toggleTheme = () => {
        setTheme(state.theme === 'dark' ? 'light' : 'dark');
    };

    const isInViewport = (element) => {
        const rect = element.getBoundingClientRect();
        return rect.top < window.innerHeight * 0.9 && rect.bottom > 0;
    };

    const handleReveal = () => {
        cache.animatedElements.forEach((element) => {
            if (element.classList.contains('visible')) return;
            if (isInViewport(element)) {
                element.classList.add('visible');
            }
        });
    };

    const handleNavHighlight = () => {
        const scrollPosition = window.scrollY + window.innerHeight * 0.3;

        state.sections.forEach((section) => {
            const top = section.offsetTop;
            const bottom = top + section.offsetHeight;
            const link = document.querySelector(`.nav-links a[href="#${section.id}"]`);

            if (!link) return;

            if (scrollPosition >= top && scrollPosition < bottom) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            } else {
                link.classList.remove('active');
                link.removeAttribute('aria-current');
            }
        });
    };

    // Basculer le menu de navigation mobile et mettre à jour l’état ARIA.
    const toggleMenu = () => {
        if (!cache.navWrapper || !cache.menuToggle) return;

        const isOpen = cache.navWrapper.classList.toggle('is-open');
        cache.menuToggle.setAttribute('aria-expanded', isOpen.toString());
    };

    const smoothScroll = (event) => {
        const anchor = event.currentTarget;
        const target = document.querySelector(anchor.hash);
        if (!target) return;

        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', anchor.hash);
        cache.navWrapper?.classList.remove('is-open');
        cache.menuToggle?.setAttribute('aria-expanded', 'false');
    };

    const initNavigation = () => {
        cache.navLinks.forEach((link) => link.addEventListener('click', smoothScroll));
        cache.themeToggle?.addEventListener('click', toggleTheme);
        cache.menuToggle?.addEventListener('click', toggleMenu);
    };

    const animateProgressBars = () => {
        const progressBars = document.querySelectorAll('.progress-fill');
        progressBars.forEach((bar) => {
            const value = bar.dataset.value;
            bar.style.width = `${value}%`;
        });
    };

    const initSectionData = () => {
        state.sections = [...document.querySelectorAll('section[id]')];
    };

    const openModal = (event) => {
        const card = event.currentTarget.closest('.project-card');
        const modalId = card?.dataset.project;
        const modal = document.querySelector(selectors.projectModal);
        const modalTitle = modal?.querySelector('.modal-title');
        const modalDesc = modal?.querySelector('.modal-description');
        const modalTags = modal?.querySelector('.modal-tags');
        const modalNotes = modal?.querySelector('.modal-notes');
        const projectData = JSON.parse(card?.dataset.details || '{}');

        if (!modal || !projectData.title) return;

        modalTitle.textContent = projectData.title;
        modalDesc.textContent = projectData.description;
        modalTags.innerHTML = projectData.tech
            .map((tech) => `<span class="project-tag">${tech}</span>`)
            .join('');
        modalNotes.innerHTML = projectData.features
            .map((feature) => `<li>${feature}</li>`)
            .join('');

        modal.classList.add('active');
        cache.modalBackdrop.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
        cache.modalBackdrop.classList.remove('active');
        cache.projectModal?.classList.remove('active');
        document.body.style.overflow = '';
    };

    const handleProjectFilters = (event) => {
        const filter = event.currentTarget.dataset.filter;
        cache.filterButtons.forEach((button) => button.classList.toggle('active', button === event.currentTarget));
        cache.projectCards.forEach((card) => {
            const categories = card.dataset.category.split(',');
            card.style.display = filter === 'all' || categories.includes(filter) ? '' : 'none';
        });
    };

    const initModal = () => {
        cache.projectDetailButtons.forEach((button) => button.addEventListener('click', openModal));
        cache.modalClose?.addEventListener('click', closeModal);
        cache.modalBackdrop?.addEventListener('click', (event) => {
            if (event.target === cache.modalBackdrop) closeModal();
        });
    };

    const validateEmail = (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const handleContactSubmit = (event) => {
        event.preventDefault();
        if (!cache.formStatus) return;

        const formData = new FormData(cache.contactForm);
        const name = formData.get('name')?.toString().trim();
        const email = formData.get('email')?.toString().trim();
        const message = formData.get('message')?.toString().trim();

        if (!name || !email || !message) {
            cache.formStatus.textContent = 'Tous les champs sont requis pour envoyer votre message.';
            return;
        }

        if (!validateEmail(email)) {
            cache.formStatus.textContent = 'Merci de saisir une adresse e-mail valide.';
            return;
        }

        cache.formStatus.textContent = 'Message envoyé ! Je vous répondrai très bientôt.';
        cache.contactForm.reset();
        window.setTimeout(() => { cache.formStatus.textContent = ''; }, 5000);
    };

    // Crée le CTA WhatsApp flottant et ajoute un lien dans chaque footer.
    const initWhatsAppIntegration = () => {
        const whatsappButton = document.createElement('a');
        whatsappButton.href = WHATSAPP_URL;
        whatsappButton.target = '_blank';
        whatsappButton.rel = 'noreferrer noopener';
        whatsappButton.className = 'whatsapp-float';
        whatsappButton.setAttribute('aria-label', 'Discuter sur WhatsApp');
        whatsappButton.innerHTML = `
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.1-.472-.149-.672.15-.199.297-.768.967-.941 1.165-.173.199-.346.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.787-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.174.2-.298.3-.497.099-.199.05-.373-.025-.522-.074-.149-.672-1.62-.92-2.218-.242-.579-.487-.5-.672-.51-.173-.01-.373-.012-.572-.012-.199 0-.522.074-.797.372-.273.297-1.04 1.016-1.04 2.478 0 1.462 1.065 2.877 1.213 3.074.149.199 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.007-1.413.248-.694.248-1.288.173-1.413-.074-.124-.272-.199-.57-.348m-5.421 7.637h-.001c-4.97 0-8.26-4.11-8.269-4.13-.009-.02-1.67-2.486-1.67-4.778 0-2.292 1.177-3.422 1.596-3.888.415-.461.92-.574 1.223-.574.316 0 .616.004.885.004.287 0 .676-.108 1.042.809.37.926 1.19 3.203 1.295 3.436.099.223.16.485.033.785-.13.302-.186.489-.37.75-.186.255-.392.57-.55.767-.184.228-.37.48-.168.927.199.447.881 1.456 1.896 2.36 1.296 1.176 2.38 1.57 2.798 1.746.42.174.667.147.915-.088.248-.236 1.01-.943 1.29-1.266.275-.323.552-.295.922-.175.37.12 2.327.869 2.727 1.026.398.155.667.233.765.363.099.13.099.755.073.917-.026.162-.1.255-.372.412-.272.155-1.61.626-2.952.626"></path>
            </svg>
        `;

        document.body.appendChild(whatsappButton);
        window.requestAnimationFrame(() => whatsappButton.classList.add('visible'));

        document.querySelectorAll('.footer-links').forEach((footerLinks) => {
            const whatsappFooterLink = document.createElement('a');
            whatsappFooterLink.href = WHATSAPP_URL;
            whatsappFooterLink.target = '_blank';
            whatsappFooterLink.rel = 'noreferrer noopener';
            whatsappFooterLink.textContent = 'WhatsApp';
            footerLinks.appendChild(whatsappFooterLink);
        });
    };

    const buildCache = () => {
        cache.navLinks = [...document.querySelectorAll(selectors.navLinks)];
        cache.themeToggle = document.querySelector(selectors.themeToggle);
        cache.animatedElements = [...document.querySelectorAll(selectors.scrollReveal)];
        cache.filterButtons = [...document.querySelectorAll(selectors.filterButtons)];
        cache.projectCards = [...document.querySelectorAll(selectors.projectCards)];
        cache.projectModal = document.querySelector(selectors.projectModal);
        cache.modalBackdrop = document.querySelector(selectors.modalBackdrop);
        cache.modalClose = document.querySelector(selectors.modalClose);
        cache.projectDetailButtons = [...document.querySelectorAll(selectors.projectDetailButton)];
        cache.contactForm = document.querySelector(selectors.contactForm);
        cache.formStatus = document.querySelector(selectors.formStatus);
        cache.menuToggle = document.querySelector(selectors.menuToggle);
        cache.navWrapper = document.querySelector(selectors.navWrapper);

        if (cache.menuToggle) {
            cache.menuToggle.setAttribute('aria-expanded', 'false');
        }
    };

    const initEvents = () => {
        window.addEventListener('scroll', () => {
            handleReveal();
            handleNavHighlight();
        }, { passive: true });

        handleReveal();
        handleNavHighlight();

        cache.filterButtons.forEach((button) => button.addEventListener('click', handleProjectFilters));
        initModal();
        cache.contactForm?.addEventListener('submit', handleContactSubmit);
    };

    const initTyping = () => {
        const typedElement = document.querySelector('[data-typed]');
        if (!typedElement) return;

        const text = typedElement.dataset.typed;
        typedElement.textContent = '';
        let index = 0;

        const typeNext = () => {
            if (index >= text.length) return;
            typedElement.textContent += text.charAt(index);
            index += 1;
            window.setTimeout(typeNext, 60);
        };

        window.setTimeout(typeNext, 400);
    };

    const init = () => {
        buildCache();
        loadTheme();
        initNavigation();
        initSectionData();
        animateProgressBars();
        initEvents();
        initTyping();
        initWhatsAppIntegration();
    };

    return { init };
})();

document.addEventListener('DOMContentLoaded', Portfolio.init);
