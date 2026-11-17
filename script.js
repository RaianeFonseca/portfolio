/* Resolv Contabilidade — script.js
   Sem bibliotecas externas: tudo nativo para carregar rápido. */

(function () {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smallScreen = window.matchMedia('(max-width: 760px)').matches;
    const saveData = navigator.connection && navigator.connection.saveData;

    /* ---------- Vídeos: escolhe a versão certa e só baixa quando precisa ---------- */
    const pickSrc = (v) => (smallScreen ? v.dataset.srcSm : v.dataset.srcLg);

    const loadVideo = (v) => {
        if (v.dataset.loaded) return;
        v.dataset.loaded = '1';
        v.src = pickSrc(v);
        v.preload = 'auto';
        v.load();
    };

    const heroVideo = document.getElementById('heroVideo');
    const raianeVideo = document.getElementById('raianeVideo');
    const ctaVideo = document.getElementById('ctaVideo');
    const loopVideos = [heroVideo, raianeVideo, ctaVideo].filter(Boolean);

    // Com "economia de dados" ou movimento reduzido, fica só a imagem (poster).
    const videosOn = !saveData && !reduceMotion;

    if (videosOn) {
        // Hero: começa logo depois que a página aparece, sem travar o primeiro carregamento.
        if (heroVideo) {
            const startHero = () => { loadVideo(heroVideo); heroVideo.play().catch(() => {}); };
            if (document.readyState === 'complete') startHero();
            else window.addEventListener('load', startHero, { once: true });
        }

        // Demais vídeos: carregam ao se aproximar da tela; pausam quando saem dela.
        const io = new IntersectionObserver((entries) => {
            entries.forEach(({ target: v, isIntersecting }) => {
                if (isIntersecting) {
                    loadVideo(v);
                    v.play().catch(() => {});
                } else if (!v.paused) {
                    v.pause();
                }
            });
        }, { rootMargin: '400px 0px' });
        [raianeVideo, ctaVideo].filter(Boolean).forEach((v) => io.observe(v));
    } else if (raianeVideo) {
        raianeVideo.poster = 'assets/media/raiane-poster-end.webp';
    }

    /* ---------- Cabeçalho e menu ---------- */
    const header = document.getElementById('header');
    const navLinks = [...document.querySelectorAll('.nav-links a')];
    const onScrollHeader = () => header.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScrollHeader, { passive: true });
    onScrollHeader();

    const toggle = document.getElementById('menuToggle');
    const setMenu = (open) => {
        root.classList.toggle('menu-open', open);
        toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    navLinks.forEach((a) => a.addEventListener('click', () => setMenu(false)));

    // Destaca o item do menu da seção visível
    const sectionsById = navLinks
        .map((a) => document.querySelector(a.getAttribute('href')))
        .filter(Boolean);
    const navIO = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
            if (!e.isIntersecting) return;
            navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sectionsById.forEach((s) => navIO.observe(s));

    /* ---------- Entrada suave dos blocos ---------- */
    if (!reduceMotion && 'IntersectionObserver' in window) {
        const items = document.querySelectorAll('.section-head, .diferenciais article, .servico, .passos li, .depoimentos blockquote, .raiane-photo, .raiane-text, .form');
        const revealIO = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
            });
        }, { rootMargin: '0px 0px -8% 0px' });
        items.forEach((el) => { el.classList.add('reveal'); revealIO.observe(el); });
    }

    /* ---------- Formulário: envia pelo WhatsApp ---------- */
    const form = document.getElementById('contactForm');
    const note = document.getElementById('formNote');
    const tel = document.getElementById('telefone');

    tel.addEventListener('input', () => {
        let v = tel.value.replace(/\D/g, '').slice(0, 11);
        if (v.length > 6) v = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
        else if (v.length > 2) v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
        tel.value = v;
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(form));
        const nome = form.elements.nome;
        nome.classList.toggle('invalid', !d.nome.trim());
        if (!d.nome.trim()) {
            note.textContent = 'Preencha seu nome para continuar.';
            note.classList.add('erro');
            nome.focus();
            return;
        }
        note.classList.remove('erro');
        note.textContent = 'Abrindo o WhatsApp…';

        const linhas = [
            `Olá, Raiane! Meu nome é ${d.nome.trim()}.`,
            d.servico && `Tenho interesse em: ${d.servico}.`,
            d.mensagem.trim(),
            d.email.trim() && `E-mail: ${d.email.trim()}`,
            d.telefone.trim() && `Telefone: ${d.telefone.trim()}`,
        ].filter(Boolean);

        window.open('https://wa.me/5511988367690?text=' + encodeURIComponent(linhas.join('\n')), '_blank', 'noopener');
        setTimeout(() => { note.textContent = 'Ao enviar, o WhatsApp abre com a sua mensagem já escrita.'; }, 4000);
    });

    const ano = document.getElementById('ano');
    if (ano) ano.textContent = new Date().getFullYear();
})();
