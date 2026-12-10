(function () {
    'use strict';

    // =====================================================================
    // MODULE: Initialization
    // =====================================================================
    // Start Hero Animation on window load
    window.addEventListener('load', () => {
        initHeroAnimation();
    });

    // =====================================================================
    // MODULE: Hero Video Fallback
    // =====================================================================
    const heroVideo = document.getElementById('hero-video');
    const heroFallback = document.getElementById('hero-fallback');

    if (heroVideo) {
        heroVideo.addEventListener('error', () => {
            heroVideo.style.display = 'none';
            if (heroFallback) heroFallback.style.display = 'block';
        });
        const sources = heroVideo.querySelectorAll('source');
        sources.forEach(src => {
            src.addEventListener('error', () => {
                heroVideo.style.display = 'none';
                if (heroFallback) heroFallback.style.display = 'block';
            });
        });
        setTimeout(() => {
            if (heroVideo.readyState === 0 && heroVideo.networkState >= 2) {
                heroVideo.style.display = 'none';
                if (heroFallback) heroFallback.style.display = 'block';
            }
        }, 3000);
    }

    // =====================================================================
    // MODULE: PERFORMANCE DIRECTIVE 3 — Deferred Background Image Injection
    // Only the hero env layer is in the HTML. All other env images are
    // injected asynchronously AFTER the window.load event fires.
    // =====================================================================
    gsap.registerPlugin(ScrollTrigger);

    const envLayers = {
        default: document.getElementById('env-default'),
        hero: document.getElementById('env-hero'),
        timeline: document.getElementById('env-timeline'),
        powers: document.getElementById('env-powers'),
        roster: document.getElementById('env-roster'),
        dagon: document.getElementById('env-dagon'),
        world: document.getElementById('env-world'),
    };
    const domainOverride = document.getElementById('env-domain-override');
    let currentEnv = 'default';
    let domainActive = false;

    // Deferred injection — runs once after full page load
    // NOTE: Uses CSS gradients as backgrounds since Cloudinary demo URLs are non-functional
    const deferredEnvImages = [
        { id: 'env-timeline', gradient: 'linear-gradient(180deg, #0a0a18 0%, #12081f 30%, #1a0e28 50%, #0d0818 70%, #0a0a12 100%)', alt: 'Shibuya Incident' },
        { id: 'env-powers', gradient: 'linear-gradient(180deg, #0a0a14 0%, #0f0a1a 30%, #180d24 50%, #10081c 70%, #0a0a10 100%)', alt: 'Cursed Energy' },
        { id: 'env-roster', gradient: 'linear-gradient(180deg, #080810 0%, #0c0814 30%, #14101e 50%, #0a0810 70%, #08080e 100%)', alt: 'Jujutsu High' },
        { id: 'env-world', gradient: 'linear-gradient(180deg, #0a0508 0%, #140a0e 30%, #1a0e14 50%, #120810 70%, #0a0508 100%)', alt: 'Jujutsu World' },
    ];

    window.addEventListener('load', () => {
        // Inject deferred env images after initial paint
        requestIdleCallback ? requestIdleCallback(injectDeferredBGs) : setTimeout(injectDeferredBGs, 200);
    });

    function injectDeferredBGs() {
        deferredEnvImages.forEach(cfg => {
            const layer = document.getElementById(cfg.id);
            if (!layer || layer.dataset.injected) return; // Already injected
            layer.style.background = cfg.gradient;
            layer.dataset.injected = 'true';
        });
    }

    // =====================================================================
    // MODULE: Contextual Environment Engine — ScrollTrigger Crossfade
    // =====================================================================
    function setEnvLayer(key) {
        if (domainActive) {
            // Still track the intended env so we can restore it when domain deactivates
            currentEnv = key;
            return;
        }
        if (currentEnv === key) return;
        currentEnv = key;
        Object.entries(envLayers).forEach(([k, el]) => {
            if (el) {
                gsap.to(el, { opacity: k === key ? 1 : 0, duration: 1.5, ease: 'power2.inOut' });
            }
        });
    }

    ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', onEnter: () => setEnvLayer('hero'), onEnterBack: () => setEnvLayer('hero') });
    ScrollTrigger.create({ trigger: '#story', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('timeline'), onEnterBack: () => setEnvLayer('timeline') });
    ScrollTrigger.create({ trigger: '#powers', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('powers'), onEnterBack: () => setEnvLayer('powers') });
    ScrollTrigger.create({ trigger: '#characters', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('roster'), onEnterBack: () => setEnvLayer('roster') });
    ScrollTrigger.create({ trigger: '#dagon-domain', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('dagon'), onEnterBack: () => setEnvLayer('dagon') });
    ScrollTrigger.create({ trigger: '#world', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('world'), onEnterBack: () => setEnvLayer('world') });

    // =====================================================================
    // MODULE: PERFORMANCE DIRECTIVE 2 — IntersectionObserver Canvas Manager
    // Generic factory: creates IO-gated animation loops for any canvas.
    // When target goes off-screen, cAF pauses the loop entirely.
    // =====================================================================
    function createIOAnimationLoop(targetEl, animateFn, resizeFn, onStopFn) {
        let rafId = null;
        let visible = false;

        function loop() {
            if (!visible) { rafId = null; return; }
            animateFn();
            rafId = requestAnimationFrame(loop);
        }

        function start() {
            if (rafId !== null) return; // Already running
            visible = true;
            if (resizeFn) resizeFn();
            rafId = requestAnimationFrame(loop);
        }

        function stop() {
            visible = false;
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            if (onStopFn) onStopFn();
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) { start(); }
                else { stop(); }
            });
        }, { threshold: 0 });

        observer.observe(targetEl);
        return { start, stop, observer };
    }

    // =====================================================================
    // MODULE: Global Mutating Particle System (IO-gated)
    // =====================================================================
    const globalCanvas = document.getElementById('global-particle-canvas');
    const gCtx = globalCanvas.getContext('2d');
    let globalParticles = [];
    let particleMode = 'purple';

    function resizeGlobalCanvas() {
        globalCanvas.width = window.innerWidth;
        globalCanvas.height = window.innerHeight;
    }
    resizeGlobalCanvas();
    window.addEventListener('resize', resizeGlobalCanvas);

    // Particle mode tracking via ScrollTrigger
    ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', onEnter: () => { particleMode = 'purple'; }, onEnterBack: () => { particleMode = 'purple'; } });
    ScrollTrigger.create({ trigger: '#story', start: 'top 60%', end: 'bottom 40%', onEnter: () => { particleMode = 'purple'; }, onEnterBack: () => { particleMode = 'purple'; } });
    ScrollTrigger.create({ trigger: '#powers', start: 'top 60%', end: 'bottom 40%', onEnter: () => { particleMode = 'purple'; }, onEnterBack: () => { particleMode = 'purple'; } });
    ScrollTrigger.create({ trigger: '#dagon-domain', start: 'top 60%', end: 'bottom 40%', onEnter: () => { particleMode = 'bubbles'; }, onEnterBack: () => { particleMode = 'bubbles'; } });
    ScrollTrigger.create({ trigger: '#world', start: 'top 60%', end: 'bottom 40%', onEnter: () => { particleMode = 'ash'; }, onEnterBack: () => { particleMode = 'ash'; } });

    class GlobalParticle {
        constructor() { this.reset(true); }
        reset(initial) {
            this.x = Math.random() * globalCanvas.width;
            this.size = Math.random() * 3 + 1;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.life = Math.random() * 300 + 150;
            this.maxLife = this.life;
            const mode = domainActive ? 'crimson' : particleMode;
            if (mode === 'bubbles') {
                this.y = initial ? Math.random() * globalCanvas.height : globalCanvas.height + 10;
                this.speedX = (Math.random() - 0.5) * 0.5;
                this.speedY = -(Math.random() * 1.5 + 0.5);
                this.color = `rgba(${100 + Math.random() * 100}, ${200 + Math.random() * 55}, 255, `;
                this.size = Math.random() * 5 + 2;
                this.isBubble = true;
            } else if (mode === 'ash') {
                this.y = initial ? Math.random() * globalCanvas.height : -10;
                this.speedX = (Math.random() - 0.5) * 1.5;
                this.speedY = Math.random() * 1.5 + 0.3;
                this.color = `rgba(${200 + Math.random() * 55}, ${80 + Math.random() * 80}, ${20 + Math.random() * 30}, `;
                this.size = Math.random() * 2.5 + 0.5;
                this.isBubble = false;
            } else if (mode === 'crimson') {
                this.y = initial ? Math.random() * globalCanvas.height : Math.random() * globalCanvas.height;
                this.speedX = (Math.random() - 0.5) * 1;
                this.speedY = (Math.random() - 0.5) * 1;
                this.color = `rgba(220, ${20 + Math.random() * 30}, ${20 + Math.random() * 30}, `;
                this.isBubble = false;
            } else {
                this.y = initial ? Math.random() * globalCanvas.height : Math.random() * globalCanvas.height;
                this.speedX = (Math.random() - 0.5) * 0.8;
                this.speedY = (Math.random() - 0.5) * 0.8;
                this.color = Math.random() > 0.5 ? `rgba(139, 92, 246, ` : `rgba(220, 38, 38, `;
                this.isBubble = false;
            }
        }
        update() {
            this.x += this.speedX; this.y += this.speedY; this.life--;
            if (this.isBubble) this.speedX += (Math.random() - 0.5) * 0.1;
            if (this.life <= 0 || this.x < -20 || this.x > globalCanvas.width + 20 || this.y < -20 || this.y > globalCanvas.height + 20) this.reset(false);
        }
        draw() {
            const a = this.opacity * (this.life / this.maxLife);
            if (this.isBubble) {
                gCtx.beginPath(); gCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                gCtx.strokeStyle = this.color + (a * 0.6) + ')'; gCtx.lineWidth = 1; gCtx.stroke();
                gCtx.beginPath(); gCtx.arc(this.x - this.size * 0.3, this.y - this.size * 0.3, this.size * 0.3, 0, Math.PI * 2);
                gCtx.fillStyle = this.color + (a * 0.4) + ')'; gCtx.fill();
            } else {
                gCtx.beginPath(); gCtx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
                gCtx.fillStyle = this.color + (a * 0.1) + ')'; gCtx.fill();
                gCtx.beginPath(); gCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                gCtx.fillStyle = this.color + (a * 0.6) + ')'; gCtx.fill();
            }
        }
    }

    const gpCount = Math.min(Math.floor(window.innerWidth / 25), 40);
    for (let i = 0; i < gpCount; i++) globalParticles.push(new GlobalParticle());

    // PERF: IO-gated — globalCanvas is always in viewport (position:fixed), so we
    // observe the body instead; it pauses if page becomes hidden via document visibility API.
    // We always run this one but use Page Visibility API to pause when tab is hidden.
    let globalCanvasVisible = true;
    function animateGlobalFrame() {
        gCtx.clearRect(0, 0, globalCanvas.width, globalCanvas.height);
        globalParticles.forEach(p => { p.update(); p.draw(); });
    }
    const globalLoop = createIOAnimationLoop(document.body, animateGlobalFrame, resizeGlobalCanvas);

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) globalLoop.stop();
        else globalLoop.start();
    });

    // =====================================================================
    // MODULE: Dagon Marine Life Canvas (IO-gated)
    // =====================================================================
    const dagonCanvas = document.getElementById('dagon-marine-canvas');
    const dCtx = dagonCanvas.getContext('2d');
    let marineCreatures = [];

    function resizeDagonCanvas() {
        const section = document.getElementById('dagon-domain');
        if (section) { dagonCanvas.width = section.offsetWidth; dagonCanvas.height = section.offsetHeight; }
    }
    resizeDagonCanvas();
    window.addEventListener('resize', resizeDagonCanvas);

    class MarineCreature {
        constructor(type) { this.type = type; this.reset(); }
        reset() {
            this.y = Math.random() * dagonCanvas.height;
            this.speed = this.type === 'shark' ? (Math.random() * 1.5 + 0.5) : (Math.random() * 2 + 1);
            this.direction = Math.random() > 0.5 ? 1 : -1;
            this.x = this.direction > 0 ? -60 : dagonCanvas.width + 60;
            this.size = this.type === 'shark' ? (Math.random() * 30 + 25) : (Math.random() * 8 + 4);
            this.opacity = this.type === 'shark' ? 0.15 : 0.25;
            this.parallaxOffset = Math.random() * 0.5 + 0.2;
        }
        update(scrollDelta) {
            this.x += this.speed * this.direction;
            this.y += scrollDelta * this.parallaxOffset * 0.3;
            if ((this.direction > 0 && this.x > dagonCanvas.width + 80) || (this.direction < 0 && this.x < -80)) this.reset();
        }
        draw() {
            dCtx.save(); dCtx.translate(this.x, this.y); dCtx.scale(this.direction, 1); dCtx.globalAlpha = this.opacity;
            if (this.type === 'shark') {
                dCtx.fillStyle = 'rgba(10, 60, 90, 0.6)';
                dCtx.beginPath(); dCtx.moveTo(0, 0); dCtx.quadraticCurveTo(this.size * 0.3, -this.size * 0.15, this.size * 0.7, -this.size * 0.05);
                dCtx.lineTo(this.size, 0); dCtx.quadraticCurveTo(this.size * 0.7, this.size * 0.1, this.size * 0.3, this.size * 0.12); dCtx.closePath(); dCtx.fill();
                dCtx.beginPath(); dCtx.moveTo(this.size * 0.35, -this.size * 0.1); dCtx.lineTo(this.size * 0.45, -this.size * 0.3);
                dCtx.lineTo(this.size * 0.55, -this.size * 0.08); dCtx.closePath(); dCtx.fill();
                dCtx.beginPath(); dCtx.moveTo(this.size * 0.9, -this.size * 0.02); dCtx.lineTo(this.size * 1.15, -this.size * 0.15);
                dCtx.lineTo(this.size, this.size * 0.02); dCtx.lineTo(this.size * 1.1, this.size * 0.12); dCtx.closePath(); dCtx.fill();
            } else if (this.type === 'ray') {
                const gradient = dCtx.createLinearGradient(0, -this.size * 5, 0, this.size * 5);
                gradient.addColorStop(0, 'rgba(180, 240, 255, 0.3)'); gradient.addColorStop(0.5, 'rgba(180, 240, 255, 0.1)');
                gradient.addColorStop(1, 'rgba(180, 240, 255, 0)');
                dCtx.fillStyle = gradient; dCtx.fillRect(-this.size * 0.3, -this.size * 5, this.size * 0.6, this.size * 10);
            } else {
                dCtx.fillStyle = `rgba(${100 + Math.random() * 50}, ${180 + Math.random() * 60}, ${220 + Math.random() * 35}, 0.6)`;
                dCtx.beginPath(); dCtx.ellipse(0, 0, this.size, this.size * 0.4, 0, 0, Math.PI * 2); dCtx.fill();
                dCtx.beginPath(); dCtx.moveTo(this.size * 0.8, 0); dCtx.lineTo(this.size * 1.4, -this.size * 0.3);
                dCtx.lineTo(this.size * 1.4, this.size * 0.3); dCtx.closePath(); dCtx.fill();
            }
            dCtx.restore();
        }
    }

    for (let i = 0; i < 1; i++) marineCreatures.push(new MarineCreature('shark'));
    for (let i = 0; i < 5; i++) marineCreatures.push(new MarineCreature('fish'));
    for (let i = 0; i < 2; i++) marineCreatures.push(new MarineCreature('ray'));

    let lastDagonScrollY = window.scrollY;

    // PERF: IO-gated — completely stops rAF when #dagon-domain is off-screen
    createIOAnimationLoop(document.getElementById('dagon-domain'), () => {
        dCtx.clearRect(0, 0, dagonCanvas.width, dagonCanvas.height);
        const scrollDelta = window.scrollY - lastDagonScrollY;
        lastDagonScrollY = window.scrollY;
        marineCreatures.forEach(c => { c.update(scrollDelta); c.draw(); });
    }, resizeDagonCanvas, () => {
        dCtx.clearRect(0, 0, dagonCanvas.width, dagonCanvas.height);
    });



    // =====================================================================
    // MODULE: RAF-Throttled Scroll Handler — merges progress + parallax
    // PERF: Single scroll listener, RAF-gated, prevents main-thread blocking
    // =====================================================================
    const scrollProgress = document.getElementById('scroll-progress');
    const heroVideoWrap = document.querySelector('.hero-video-wrap');
    let scrollTicking = false;

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(() => {
                // Scroll progress bar
                const pct = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
                scrollProgress.style.width = pct + '%';

                // Parallax hero
                if (window.scrollY < window.innerHeight && heroVideoWrap) {
                    heroVideoWrap.style.transform = `translateY(${window.scrollY * 0.2}px)`;
                }

                scrollTicking = false;
            });
        }
    }, { passive: true });

    // =====================================================================
    // MODULE: Hero Particle Canvas (IO-gated)
    // =====================================================================
    const heroCanvas = document.getElementById('hero-canvas');
    const ctx = heroCanvas.getContext('2d');
    let particles = [];

    function resizeCanvas() {
        heroCanvas.width = window.innerWidth;
        heroCanvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * heroCanvas.width;
            this.y = Math.random() * heroCanvas.height;
            this.size = Math.random() * 2.5 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.8;
            this.speedY = (Math.random() - 0.5) * 0.8;
            this.opacity = Math.random() * 0.6 + 0.1;
            this.color = document.body.classList.contains('domain-expanded')
                ? '220, 38, 38'
                : (Math.random() > 0.5 ? '139, 92, 246' : '220, 38, 38');
            this.life = Math.random() * 200 + 100;
            this.maxLife = this.life;
        }
        update() {
            this.x += this.speedX; this.y += this.speedY; this.life--;
            if (this.life <= 0 || this.x < -10 || this.x > heroCanvas.width + 10 || this.y < -10 || this.y > heroCanvas.height + 10) this.reset();
        }
        draw() {
            const a = this.opacity * (this.life / this.maxLife);
            ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color}, ${a})`; ctx.fill();
            ctx.beginPath(); ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color}, ${a * 0.15})`; ctx.fill();
        }
    }

    const heroParticleCount = Math.min(Math.floor(window.innerWidth / 20), 50);
    for (let i = 0; i < heroParticleCount; i++) particles.push(new Particle());

    function animateHeroFrame() {
        ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
    }

    // PERF: IO-gated — pauses entirely when hero section scrolls out of view
    createIOAnimationLoop(document.getElementById('hero'), animateHeroFrame, resizeCanvas);

    // =====================================================================
    // MODULE: Shatter Reveal + Hero Content
    // =====================================================================
    function initHeroAnimation() {
        const overlay = document.getElementById('shatter-overlay');
        const heroContent = document.getElementById('hero-content');
        const rows = 6, cols = 8;
        const pw = 100 / cols, ph = 100 / rows;
        const frags = [];

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const p = document.createElement('div');
                p.classList.add('shatter-piece');
                p.style.cssText = `width:${pw}%;height:${ph}%;left:${c * pw}%;top:${r * ph}%`;
                overlay.appendChild(p); frags.push(p);
            }
        }

        const tl = gsap.timeline();
        tl.to(frags, {
            duration: 1.2, opacity: 0, scale: 0.5,
            x: () => (Math.random() - 0.5) * 300, y: () => (Math.random() - 0.5) * 300,
            rotation: () => (Math.random() - 0.5) * 90,
            ease: 'power3.inOut',
            stagger: { amount: 0.5, from: 'center', grid: [rows, cols] },
            onComplete: () => overlay.style.display = 'none',
        }, 0.3);
        tl.to(heroContent, { opacity: 1, duration: 0.8, ease: 'power2.out' }, 0.8);
        tl.from('#hero-title', { y: 50, opacity: 0, duration: 1, ease: 'power3.out' }, 1);
        tl.to('#hero-sub-top', { opacity: 1, duration: 0.6, ease: 'power2.out' }, 1.3);
        tl.to('#hero-sub-bottom', { opacity: 1, duration: 0.6, ease: 'power2.out' }, 1.5);
        tl.to('#scroll-indicator', { opacity: 1, duration: 0.6, ease: 'power2.out' }, 1.8);
        tl.to('#side-nav', { opacity: 1, duration: 0.6, ease: 'power2.out' }, 2);
        tl.to('#top-nav', { opacity: 1, duration: 0.6, ease: 'power2.out' }, 2);
    }

    // =====================================================================
    // MODULE: Text Scramble Effect for Section Headings
    // =====================================================================
    const kanjiPool = '呪術廻戦領域展開無量空処伏魔御厨子自閉円頓裹嵌合暗翳庭蓋棺鉄囲山坐殺博徒調伏暗転倶摩天逕庭拳渋谷事変壱弐参肆宿儺五条悟虎杖悠仁伏黒恵釘崎野薔薇真人漏瑚花御陀艮';

    class TextScrambler {
        constructor(el) { this.el = el; this.finalText = el.dataset.final || el.textContent; this.isScrambling = false; this.hasScrambled = false; }
        scramble() {
            if (this.isScrambling || this.hasScrambled) return;
            this.isScrambling = true; this.hasScrambled = true;
            const chars = this.finalText.split('');
            const totalDuration = 1200, stepsPerChar = 8;
            let frame = 0;
            const maxFrames = stepsPerChar + chars.length;
            const interval = setInterval(() => {
                let output = '';
                for (let i = 0; i < chars.length; i++) {
                    if (chars[i] === ' ' || chars[i] === '\n') { output += chars[i]; continue; }
                    if (chars[i] === '&') { output += '&'; continue; }
                    const revealAt = Math.floor(i * 0.5) + stepsPerChar;
                    output += frame >= revealAt ? chars[i] : kanjiPool[Math.floor(Math.random() * kanjiPool.length)];
                }
                this.el.innerHTML = output.replace(/\n/g, '<br>');
                frame++;
                if (frame >= maxFrames) { clearInterval(interval); this.el.innerHTML = this.finalText.replace(/\n/g, '<br>'); this.isScrambling = false; }
            }, totalDuration / maxFrames);
        }
    }

    document.querySelectorAll('.scramble-heading').forEach(el => {
        const scrambler = new TextScrambler(el);
        ScrollTrigger.create({ trigger: el, start: 'top 85%', onEnter: () => scrambler.scramble() });
    });

    // =====================================================================
    // MODULE: Side Nav Section Tracking
    // =====================================================================
    const sections = ['hero', 'story', 'powers', 'characters', 'dagon-domain', 'world'];
    const navDots = document.querySelectorAll('.nav-dot');
    sections.forEach((id, i) => {
        ScrollTrigger.create({ trigger: '#' + id, start: 'top center', end: 'bottom center', onEnter: () => setActiveNav(i), onEnterBack: () => setActiveNav(i) });
    });
    function setActiveNav(i) { navDots.forEach((d, j) => d.classList.toggle('active', i === j)); }
    navDots.forEach(d => d.addEventListener('click', () => {
        document.getElementById(d.dataset.section)?.scrollIntoView({ behavior: 'smooth' });
    }));

    // =====================================================================
    // MODULE: GSAP Scroll-Triggered Reveals
    // =====================================================================
    [
        { selector: '.story-reveal', y: 60, dur: 1 },
        { selector: '.power-reveal', y: 50, dur: 0.8 },
        { selector: '.char-reveal', y: 40, dur: 0.7, scale: 0.95 },
        { selector: '.world-reveal', y: 50, dur: 0.8 },
    ].forEach(cfg => {
        ScrollTrigger.batch(cfg.selector, {
            start: 'top 88%',
            onEnter: batch => gsap.from(batch, {
                y: cfg.y, opacity: 0, scale: cfg.scale || 1, duration: cfg.dur,
                stagger: 0.1, ease: 'power3.out', overwrite: true
            })
        });
    });

    gsap.utils.toArray('.timeline-node').forEach(dot => {
        ScrollTrigger.create({ trigger: dot, start: 'top 70%', onEnter: () => dot.classList.add('active') });
    });
    gsap.utils.toArray('.section-slash').forEach(slash => {
        gsap.from(slash, { scrollTrigger: { trigger: slash, start: 'top 90%', toggleActions: 'play none none none' }, scaleX: 0, opacity: 0, duration: 1, ease: 'power3.out' });
    });

    // =====================================================================
    // MODULE: Vanilla Tilt on Character Cards
    // =====================================================================
    if (window.innerWidth > 768 && typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll('.char-card'), {
            max: 6, speed: 600, glare: false, scale: 1.01, perspective: 1200,
        });
    }

    // =====================================================================
    // MODULE: Power Card Micro-Animations
    // =====================================================================
    const blackFlashCard = document.getElementById('card-black-flash');
    const blackFlashFx = document.getElementById('black-flash-fx');
    if (blackFlashCard && blackFlashFx) {
        blackFlashCard.addEventListener('mouseenter', () => {
            gsap.timeline()
                .set(blackFlashFx, { width: 0, height: 0, opacity: 0 })
                .to(blackFlashFx, { width: 300, height: 300, opacity: 0.8, duration: 0.15, ease: 'power4.out' })
                .to(blackFlashFx, { width: 500, height: 500, opacity: 0, duration: 0.4, ease: 'power2.out' });
            gsap.to(blackFlashCard, {
                x: () => (Math.random() - 0.5) * 6, y: () => (Math.random() - 0.5) * 6,
                duration: 0.05, repeat: 5, yoyo: true, ease: 'none',
                onComplete: () => gsap.set(blackFlashCard, { x: 0, y: 0 }),
            });
        });
    }

    const domainCard = document.getElementById('card-domain-expansion');
    const domainRippleFx = document.getElementById('domain-ripple-fx');
    if (domainCard && domainRippleFx) {
        domainCard.addEventListener('mouseenter', () => {
            for (let i = 0; i < 3; i++) {
                const rip = domainRippleFx.cloneNode(true);
                rip.removeAttribute('id'); domainCard.appendChild(rip);
                gsap.timeline()
                    .set(rip, { width: 0, height: 0, opacity: 0.6 })
                    .to(rip, { width: 600, height: 600, opacity: 0, duration: 1.2, delay: i * 0.2, ease: 'power1.out', onComplete: () => rip.remove() });
            }
        });
    }

    const ceCard = document.getElementById('card-cursed-energy');
    if (ceCard) {
        ceCard.addEventListener('mouseenter', () => { ceCard.querySelectorAll('.energy-particle').forEach(p => gsap.to(p, { scale: 2, opacity: 0.9, duration: 0.4 })); });
        ceCard.addEventListener('mouseleave', () => { ceCard.querySelectorAll('.energy-particle').forEach(p => gsap.to(p, { scale: 1, opacity: 0.6, duration: 0.4 })); });
    }

    // =====================================================================
    // MODULE: Character & Grade Modal
    // =====================================================================
    const charModal = document.getElementById('char-modal');
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalContent = document.getElementById('modal-content');
    const modalEls = {
        name: document.getElementById('modal-name'), grade: document.getElementById('modal-grade'),
        desc: document.getElementById('modal-desc'), technique: document.getElementById('modal-technique'),
        domain: document.getElementById('modal-domain'), quote: document.getElementById('modal-quote'),
        quoteBlock: document.getElementById('modal-quote-block'), accentBar: document.getElementById('modal-accent-bar'),
        techniqueLabel: document.getElementById('modal-technique-label'), domainLabel: document.getElementById('modal-domain-label'),
    };

    let modalAnimating = false;

    document.querySelectorAll('.char-card, .clan-card, .grade-tier').forEach(card => {
        card.addEventListener('click', () => {
            if (modalAnimating) return;
            modalAnimating = true;
            const d = card.dataset, color = d.color || '#8b5cf6';
            modalEls.name.textContent = d.name; modalEls.grade.textContent = d.grade; modalEls.grade.style.color = color;
            modalEls.desc.textContent = d.desc; modalEls.technique.textContent = d.technique; modalEls.domain.textContent = d.domain;
            if (modalEls.techniqueLabel) modalEls.techniqueLabel.textContent = d.techniqueLabel || 'Cursed Technique';
            if (modalEls.domainLabel) modalEls.domainLabel.textContent = d.domainLabel || 'Domain Expansion';
            if (d.quote) { modalEls.quote.innerHTML = d.quote; modalEls.quoteBlock.style.display = 'block'; modalEls.quoteBlock.style.borderColor = color; }
            else { modalEls.quoteBlock.style.display = 'none'; }
            modalEls.accentBar.style.background = `linear-gradient(90deg, ${color}, transparent)`;

            // Prepare initial state before showing
            gsap.set(modalBackdrop, { opacity: 0 });
            gsap.set(modalContent, { opacity: 0, y: 40, scale: 0.97 });
            charModal.classList.add('active');
            document.body.style.overflow = 'hidden';

            // Animate open with a coordinated timeline
            const tl = gsap.timeline({ onComplete: () => { modalAnimating = false; } });
            tl.to(modalBackdrop, { opacity: 1, duration: 0.3, ease: 'power2.out' }, 0);
            tl.to(modalContent, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power3.out' }, 0.05);
        });
    });

    function closeModal() {
        if (modalAnimating || !charModal.classList.contains('active')) return;
        modalAnimating = true;
        const tl = gsap.timeline({
            onComplete: () => {
                charModal.classList.remove('active');
                document.body.style.overflow = '';
                gsap.set(modalContent, { clearProps: 'all' });
                gsap.set(modalBackdrop, { clearProps: 'all' });
                modalAnimating = false;
            }
        });
        tl.to(modalContent, { opacity: 0, y: 30, scale: 0.97, duration: 0.25, ease: 'power2.in' }, 0);
        tl.to(modalBackdrop, { opacity: 0, duration: 0.25, ease: 'power2.in' }, 0.05);
    }
    document.getElementById('modal-close')?.addEventListener('click', closeModal);
    modalBackdrop?.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && charModal.classList.contains('active')) closeModal(); });

    // =====================================================================
    // MODULE: Audio Engine
    // =====================================================================
    const audioToggle = document.getElementById('audio-toggle');
    const bgAudio = document.getElementById('bg-audio');
    let audioPlaying = false;

    if (audioToggle && bgAudio) {
        audioToggle.addEventListener('click', () => {
            if (audioPlaying) {
                bgAudio.pause(); audioToggle.classList.remove('playing'); audioPlaying = false;
            } else {
                bgAudio.volume = 0.3;
                bgAudio.play().then(() => { audioToggle.classList.add('playing'); audioPlaying = true; })
                    .catch(() => { audioToggle.style.borderColor = 'rgba(220,38,38,0.5)'; setTimeout(() => audioToggle.style.borderColor = '', 1500); });
            }
        });
    }

    // =====================================================================
    // MODULE: Domain Expansion Toggle — "Malevolent Shrine"
    // =====================================================================
    const domainToggle = document.getElementById('domain-toggle');
    const ryoikiAudio = document.getElementById('ryoiki-tenkai-audio');

    if (domainToggle) {
        domainToggle.addEventListener('click', () => {
            domainActive = !domainActive;

            if (domainActive && ryoikiAudio) {
                ryoikiAudio.currentTime = 0; ryoikiAudio.volume = 0.7;
                ryoikiAudio.play().catch(() => { });
            }

            const visualDelay = domainActive ? 300 : 0;
            setTimeout(() => {
                document.body.classList.toggle('domain-expanded', domainActive);
                domainToggle.classList.toggle('active', domainActive);
                domainToggle.textContent = domainActive ? '解域' : '領域展開';

                if (domainActive) {
                    Object.values(envLayers).forEach(el => { if (el) gsap.to(el, { opacity: 0, duration: 1, ease: 'power2.inOut' }); });
                    gsap.to(domainOverride, { opacity: 1, duration: 1.2, ease: 'power2.inOut' });
                } else {
                    gsap.to(domainOverride, { opacity: 0, duration: 1, ease: 'power2.inOut' });
                    setEnvLayer(currentEnv);
                    Object.entries(envLayers).forEach(([k, el]) => { if (el) gsap.to(el, { opacity: k === currentEnv ? 1 : 0, duration: 1.2, ease: 'power2.inOut' }); });
                }

                const flash = document.createElement('div');
                flash.style.cssText = `position:fixed;inset:0;z-index:99997;pointer-events:none;background:${domainActive ? 'rgba(220,38,38,0.3)' : 'rgba(139,92,246,0.15)'};`;
                document.body.appendChild(flash);
                gsap.to(flash, { opacity: 0, duration: 1.2, ease: 'power2.out', onComplete: () => flash.remove() });

                if (domainActive) {
                    gsap.to(document.body, {
                        x: () => (Math.random() - 0.5) * 10, y: () => (Math.random() - 0.5) * 10,
                        duration: 0.05, repeat: 8, yoyo: true, ease: 'none',
                        onComplete: () => gsap.set(document.body, { x: 0, y: 0 }),
                    });
                }

                particles.forEach(p => p.reset());
                globalParticles.forEach(p => p.reset(true));

                if (heroVideo) {
                    const source = heroVideo.querySelector('source');
                    if (source) {
                        source.src = domainActive
                            ? 'https://cdn.pixabay.com/video/2023/07/27/173482-849310046_large.mp4'
                            : 'https://cdn.pixabay.com/video/2024/02/09/200038-911362498_large.mp4';
                        heroVideo.load();
                        heroVideo.play().catch(() => { heroVideo.style.display = 'none'; if (heroFallback) heroFallback.style.display = 'block'; });
                    }
                }
            }, visualDelay);
        });
    }

    // =====================================================================
    // MODULE: Interactive Shibuya Map — RAF-throttled tooltip positioning
    // =====================================================================
    const mapTooltip = document.getElementById('map-tooltip');
    const mapTooltipTitle = document.getElementById('map-tooltip-title');
    const mapTooltipDesc = document.getElementById('map-tooltip-desc');
    const mapContainer = document.getElementById('shibuya-map-wrap');
    let mapTooltipX = 0, mapTooltipY = 0, mapTooltipTicking = false;

    document.querySelectorAll('.map-ward').forEach(ward => {
        ward.addEventListener('mouseenter', () => {
            mapTooltipTitle.textContent = ward.dataset.title;
            mapTooltipDesc.textContent = ward.dataset.desc;
            mapTooltip.classList.add('visible');
        });

        // PERF: RAF-throttled tooltip positioning
        ward.addEventListener('mousemove', (e) => {
            if (!mapContainer) return;
            mapTooltipX = e.clientX;
            mapTooltipY = e.clientY;
            if (!mapTooltipTicking) {
                mapTooltipTicking = true;
                requestAnimationFrame(() => {
                    const rect = mapContainer.getBoundingClientRect();
                    let x = mapTooltipX - rect.left + 15;
                    let y = mapTooltipY - rect.top - 10;
                    if (x + 280 > rect.width) x = mapTooltipX - rect.left - 295;
                    if (y < 0) y = 10;
                    mapTooltip.style.left = x + 'px';
                    mapTooltip.style.top = y + 'px';
                    mapTooltipTicking = false;
                });
            }
        });

        ward.addEventListener('mouseleave', () => { mapTooltip.classList.remove('visible'); });
    });

})();
