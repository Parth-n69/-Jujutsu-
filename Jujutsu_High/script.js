(function () {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.registerPlugin(ScrollTrigger);

    // =====================================================================
    // MODULE: Cached Viewport & Scroll Bounds
    // =====================================================================
    let viewportW = window.innerWidth;
    let viewportH = window.innerHeight;
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - viewportH);

    function updateScrollBounds() {
        viewportW = window.innerWidth;
        viewportH = window.innerHeight;
        maxScroll = Math.max(1, document.documentElement.scrollHeight - viewportH);
    }

    // =====================================================================
    // MODULE: Hero Video Fallback & Viewport-Gated Playback
    // =====================================================================
    const heroVideo = document.getElementById('hero-video');
    const heroFallback = document.getElementById('hero-fallback');
    let heroVideoFailed = false;
    let heroInView = true;

    function showHeroFallback() {
        heroVideoFailed = true;
        if (heroVideo) heroVideo.style.display = 'none';
        if (heroFallback) heroFallback.style.display = 'block';
    }

    function hideHeroFallback() {
        heroVideoFailed = false;
        if (heroVideo) heroVideo.style.display = 'block';
        if (heroFallback) heroFallback.style.display = 'none';
    }

    if (heroVideo) {
        heroVideo.addEventListener('error', showHeroFallback);
        heroVideo.querySelectorAll('source').forEach(src => {
            src.addEventListener('error', showHeroFallback);
        });

        setTimeout(() => {
            if (heroVideo.readyState === 0 && heroVideo.networkState >= 2) {
                showHeroFallback();
            }
        }, 3000);

        const heroSection = document.getElementById('hero');
        if (heroSection && 'IntersectionObserver' in window) {
            const videoObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    heroInView = entry.isIntersecting;
                    if (heroVideoFailed) return;
                    if (heroInView) {
                        heroVideo.play().catch(() => { });
                    } else {
                        heroVideo.pause();
                    }
                });
            }, { threshold: 0 });
            videoObserver.observe(heroSection);
        }
    }

    // =====================================================================
    // MODULE: Deferred Background Gradients & Contextual Environment Engine
    // =====================================================================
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

    const deferredEnvImages = [
        { id: 'env-timeline', gradient: 'linear-gradient(180deg, #0a0a18 0%, #12081f 30%, #1a0e28 50%, #0d0818 70%, #0a0a12 100%)' },
        { id: 'env-powers', gradient: 'linear-gradient(180deg, #0a0a14 0%, #0f0a1a 30%, #180d24 50%, #10081c 70%, #0a0a10 100%)' },
        { id: 'env-roster', gradient: 'linear-gradient(180deg, #080810 0%, #0c0814 30%, #14101e 50%, #0a0810 70%, #08080e 100%)' },
        { id: 'env-world', gradient: 'linear-gradient(180deg, #0a0508 0%, #140a0e 30%, #1a0e14 50%, #120810 70%, #0a0508 100%)' },
    ];

    function injectDeferredBGs() {
        deferredEnvImages.forEach(cfg => {
            const layer = document.getElementById(cfg.id);
            if (!layer || layer.dataset.injected) return;
            layer.style.background = cfg.gradient;
            layer.dataset.injected = 'true';
        });
    }

    window.addEventListener('load', () => {
        updateScrollBounds();
        ScrollTrigger.refresh();
        if ('requestIdleCallback' in window) {
            requestIdleCallback(injectDeferredBGs);
        } else {
            setTimeout(injectDeferredBGs, 200);
        }
    });

    function setEnvLayer(key, immediate) {
        if (domainActive) {
            currentEnv = key;
            return;
        }
        if (currentEnv === key && !immediate) return;
        currentEnv = key;
        const duration = (immediate || prefersReducedMotion) ? 0 : 1.5;
        Object.entries(envLayers).forEach(([k, el]) => {
            if (!el) return;
            gsap.killTweensOf(el);
            gsap.to(el, { opacity: k === key ? 1 : 0, duration, ease: 'power2.inOut' });
        });
    }

    // Activate hero environment immediately on load
    setEnvLayer('hero', true);

    ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', onEnter: () => setEnvLayer('hero'), onEnterBack: () => setEnvLayer('hero') });
    ScrollTrigger.create({ trigger: '#story', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('timeline'), onEnterBack: () => setEnvLayer('timeline') });
    ScrollTrigger.create({ trigger: '#powers', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('powers'), onEnterBack: () => setEnvLayer('powers') });
    ScrollTrigger.create({ trigger: '#characters', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('roster'), onEnterBack: () => setEnvLayer('roster') });
    ScrollTrigger.create({ trigger: '#dagon-domain', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('dagon'), onEnterBack: () => setEnvLayer('dagon') });
    ScrollTrigger.create({ trigger: '#world', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('world'), onEnterBack: () => setEnvLayer('world') });

    // =====================================================================
    // MODULE: IntersectionObserver + Page Visibility Canvas Loop Manager
    // =====================================================================
    const registeredLoops = [];

    function createIOAnimationLoop(targetEl, animateFn, resizeFn, onStartFn, onStopFn) {
        if (prefersReducedMotion || !targetEl) {
            return { start() { }, stop() { }, resize() { }, isVisible: () => false };
        }

        let rafId = null;
        let inViewport = false;

        function loop() {
            if (!inViewport || document.hidden) {
                rafId = null;
                return;
            }
            animateFn();
            rafId = requestAnimationFrame(loop);
        }

        function start() {
            inViewport = true;
            if (document.hidden || rafId !== null) return;
            if (resizeFn) resizeFn();
            if (onStartFn) onStartFn();
            rafId = requestAnimationFrame(loop);
        }

        function stop() {
            inViewport = false;
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            if (onStopFn) onStopFn();
        }

        function handleVisibility() {
            if (document.hidden) {
                if (rafId !== null) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                }
            } else if (inViewport && rafId === null) {
                if (onStartFn) onStartFn();
                rafId = requestAnimationFrame(loop);
            }
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) start();
                else stop();
            });
        }, { threshold: 0 });

        observer.observe(targetEl);

        const handle = {
            start,
            stop,
            resize: () => { if (inViewport && resizeFn) resizeFn(); },
            handleVisibility,
            isVisible: () => inViewport,
            observer,
        };
        registeredLoops.push(handle);
        return handle;
    }

    document.addEventListener('visibilitychange', () => {
        registeredLoops.forEach(l => l.handleVisibility());
    });

    // =====================================================================
    // MODULE: Global Mutating Particle System (IO + Visibility Gated)
    // =====================================================================
    const globalCanvas = document.getElementById('global-particle-canvas');
    const gCtx = globalCanvas ? globalCanvas.getContext('2d') : null;
    let globalParticles = [];
    let particleMode = 'purple';

    function resizeGlobalCanvas() {
        if (!globalCanvas) return;
        globalCanvas.width = viewportW;
        globalCanvas.height = viewportH;
    }

    ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', onEnter: () => { particleMode = 'purple'; }, onEnterBack: () => { particleMode = 'purple'; } });
    ScrollTrigger.create({ trigger: '#story', start: 'top 60%', end: 'bottom 40%', onEnter: () => { particleMode = 'purple'; }, onEnterBack: () => { particleMode = 'purple'; } });
    ScrollTrigger.create({ trigger: '#powers', start: 'top 60%', end: 'bottom 40%', onEnter: () => { particleMode = 'purple'; }, onEnterBack: () => { particleMode = 'purple'; } });
    ScrollTrigger.create({ trigger: '#dagon-domain', start: 'top 60%', end: 'bottom 40%', onEnter: () => { particleMode = 'bubbles'; }, onEnterBack: () => { particleMode = 'bubbles'; } });
    ScrollTrigger.create({ trigger: '#world', start: 'top 60%', end: 'bottom 40%', onEnter: () => { particleMode = 'ash'; }, onEnterBack: () => { particleMode = 'ash'; } });

    class GlobalParticle {
        constructor() { this.reset(true); }
        reset(initial) {
            this.x = Math.random() * viewportW;
            this.size = Math.random() * 3 + 1;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.life = Math.random() * 300 + 150;
            this.maxLife = this.life;
            const mode = domainActive ? 'crimson' : particleMode;

            if (mode === 'bubbles') {
                this.y = initial ? Math.random() * viewportH : viewportH + 10;
                this.speedX = (Math.random() - 0.5) * 0.5;
                this.speedY = -(Math.random() * 1.5 + 0.5);
                this.rgb = `rgb(${100 + Math.floor(Math.random() * 100)}, ${200 + Math.floor(Math.random() * 55)}, 255)`;
                this.size = Math.random() * 5 + 2;
                this.isBubble = true;
            } else if (mode === 'ash') {
                this.y = initial ? Math.random() * viewportH : -10;
                this.speedX = (Math.random() - 0.5) * 1.5;
                this.speedY = Math.random() * 1.5 + 0.3;
                this.rgb = `rgb(${200 + Math.floor(Math.random() * 55)}, ${80 + Math.floor(Math.random() * 80)}, ${20 + Math.floor(Math.random() * 30)})`;
                this.size = Math.random() * 2.5 + 0.5;
                this.isBubble = false;
            } else if (mode === 'crimson') {
                this.y = Math.random() * viewportH;
                this.speedX = (Math.random() - 0.5) * 1;
                this.speedY = (Math.random() - 0.5) * 1;
                this.rgb = `rgb(220, ${20 + Math.floor(Math.random() * 30)}, ${20 + Math.floor(Math.random() * 30)})`;
                this.isBubble = false;
            } else {
                this.y = Math.random() * viewportH;
                this.speedX = (Math.random() - 0.5) * 0.8;
                this.speedY = (Math.random() - 0.5) * 0.8;
                this.rgb = Math.random() > 0.5 ? 'rgb(139, 92, 246)' : 'rgb(220, 38, 38)';
                this.isBubble = false;
            }
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.life--;
            if (this.isBubble) this.speedX += (Math.random() - 0.5) * 0.1;
            if (this.life <= 0 || this.x < -20 || this.x > viewportW + 20 || this.y < -20 || this.y > viewportH + 20) {
                this.reset(false);
            }
        }
        draw() {
            const a = this.opacity * (this.life / this.maxLife);
            if (this.isBubble) {
                gCtx.strokeStyle = this.rgb;
                gCtx.globalAlpha = a * 0.6;
                gCtx.lineWidth = 1;
                gCtx.beginPath();
                gCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                gCtx.stroke();

                gCtx.fillStyle = this.rgb;
                gCtx.globalAlpha = a * 0.4;
                gCtx.beginPath();
                gCtx.arc(this.x - this.size * 0.3, this.y - this.size * 0.3, this.size * 0.3, 0, Math.PI * 2);
                gCtx.fill();
            } else {
                gCtx.fillStyle = this.rgb;
                gCtx.globalAlpha = a * 0.1;
                gCtx.beginPath();
                gCtx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
                gCtx.fill();

                gCtx.globalAlpha = a * 0.6;
                gCtx.beginPath();
                gCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                gCtx.fill();
            }
        }
    }

    if (globalCanvas && gCtx && !prefersReducedMotion) {
        resizeGlobalCanvas();
        const gpCount = Math.min(Math.floor(viewportW / 25), 40);
        for (let i = 0; i < gpCount; i++) globalParticles.push(new GlobalParticle());

        createIOAnimationLoop(document.body, () => {
            gCtx.clearRect(0, 0, globalCanvas.width, globalCanvas.height);
            for (let i = 0; i < globalParticles.length; i++) {
                globalParticles[i].update();
                globalParticles[i].draw();
            }
            gCtx.globalAlpha = 1;
        }, resizeGlobalCanvas);
    }

    // =====================================================================
    // MODULE: Dagon Marine Life Canvas (IO-Gated)
    // =====================================================================
    const dagonSection = document.getElementById('dagon-domain');
    const dagonCanvas = document.getElementById('dagon-marine-canvas');
    const dCtx = dagonCanvas ? dagonCanvas.getContext('2d') : null;
    let marineCreatures = [];
    let lastDagonScrollY = window.scrollY;

    function resizeDagonCanvas() {
        if (!dagonCanvas || !dagonSection) return;
        dagonCanvas.width = dagonSection.offsetWidth;
        dagonCanvas.height = dagonSection.offsetHeight;
    }

    class MarineCreature {
        constructor(type) { this.type = type; this.reset(); }
        reset() {
            const h = dagonCanvas ? dagonCanvas.height : 600;
            const w = dagonCanvas ? dagonCanvas.width : viewportW;
            this.y = Math.random() * h;
            this.speed = this.type === 'shark' ? (Math.random() * 1.5 + 0.5) : (Math.random() * 2 + 1);
            this.direction = Math.random() > 0.5 ? 1 : -1;
            this.x = this.direction > 0 ? -60 : w + 60;
            this.size = this.type === 'shark' ? (Math.random() * 30 + 25) : (Math.random() * 8 + 4);
            this.opacity = this.type === 'shark' ? 0.15 : 0.25;
            this.parallaxOffset = Math.random() * 0.5 + 0.2;
            this.color = this.type === 'fish'
                ? `rgba(${100 + Math.floor(Math.random() * 50)}, ${180 + Math.floor(Math.random() * 60)}, ${220 + Math.floor(Math.random() * 35)}, 0.6)`
                : null;
        }
        update(scrollDelta) {
            this.x += this.speed * this.direction;
            this.y += scrollDelta * this.parallaxOffset * 0.3;
            const h = dagonCanvas.height;
            if (this.y < -40) this.y = h + 20;
            else if (this.y > h + 40) this.y = -20;

            if ((this.direction > 0 && this.x > dagonCanvas.width + 80) || (this.direction < 0 && this.x < -80)) {
                this.reset();
            }
        }
        draw() {
            dCtx.save();
            dCtx.translate(this.x, this.y);
            dCtx.scale(this.direction, 1);
            dCtx.globalAlpha = this.opacity;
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
                gradient.addColorStop(0, 'rgba(180, 240, 255, 0.3)');
                gradient.addColorStop(0.5, 'rgba(180, 240, 255, 0.1)');
                gradient.addColorStop(1, 'rgba(180, 240, 255, 0)');
                dCtx.fillStyle = gradient;
                dCtx.fillRect(-this.size * 0.3, -this.size * 5, this.size * 0.6, this.size * 10);
            } else {
                dCtx.fillStyle = this.color;
                dCtx.beginPath(); dCtx.ellipse(0, 0, this.size, this.size * 0.4, 0, 0, Math.PI * 2); dCtx.fill();
                dCtx.beginPath(); dCtx.moveTo(this.size * 0.8, 0); dCtx.lineTo(this.size * 1.4, -this.size * 0.3);
                dCtx.lineTo(this.size * 1.4, this.size * 0.3); dCtx.closePath(); dCtx.fill();
            }
            dCtx.restore();
        }
    }

    if (dagonCanvas && dCtx && dagonSection && !prefersReducedMotion) {
        resizeDagonCanvas();
        for (let i = 0; i < 1; i++) marineCreatures.push(new MarineCreature('shark'));
        for (let i = 0; i < 5; i++) marineCreatures.push(new MarineCreature('fish'));
        for (let i = 0; i < 2; i++) marineCreatures.push(new MarineCreature('ray'));

        createIOAnimationLoop(
            dagonSection,
            () => {
                dCtx.clearRect(0, 0, dagonCanvas.width, dagonCanvas.height);
                const rawDelta = window.scrollY - lastDagonScrollY;
                lastDagonScrollY = window.scrollY;
                const scrollDelta = Math.max(-40, Math.min(40, rawDelta));
                for (let i = 0; i < marineCreatures.length; i++) {
                    marineCreatures[i].update(scrollDelta);
                    marineCreatures[i].draw();
                }
            },
            resizeDagonCanvas,
            () => { lastDagonScrollY = window.scrollY; },
            () => { dCtx.clearRect(0, 0, dagonCanvas.width, dagonCanvas.height); }
        );
    }

    // =====================================================================
    // MODULE: Hero Particle Canvas (IO-Gated)
    // =====================================================================
    const heroCanvas = document.getElementById('hero-canvas');
    const ctx = heroCanvas ? heroCanvas.getContext('2d') : null;
    let particles = [];

    function resizeHeroCanvas() {
        if (!heroCanvas) return;
        heroCanvas.width = viewportW;
        heroCanvas.height = viewportH;
    }

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * viewportW;
            this.y = Math.random() * viewportH;
            this.size = Math.random() * 2.5 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.8;
            this.speedY = (Math.random() - 0.5) * 0.8;
            this.opacity = Math.random() * 0.6 + 0.1;
            this.rgb = domainActive
                ? 'rgb(220, 38, 38)'
                : (Math.random() > 0.5 ? 'rgb(139, 92, 246)' : 'rgb(220, 38, 38)');
            this.life = Math.random() * 200 + 100;
            this.maxLife = this.life;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.life--;
            if (this.life <= 0 || this.x < -10 || this.x > viewportW + 10 || this.y < -10 || this.y > viewportH + 10) {
                this.reset();
            }
        }
        draw() {
            const a = this.opacity * (this.life / this.maxLife);
            ctx.fillStyle = this.rgb;
            ctx.globalAlpha = a;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = a * 0.15;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    if (heroCanvas && ctx && !prefersReducedMotion) {
        resizeHeroCanvas();
        const heroParticleCount = Math.min(Math.floor(viewportW / 20), 50);
        for (let i = 0; i < heroParticleCount; i++) particles.push(new Particle());

        createIOAnimationLoop(document.getElementById('hero'), () => {
            ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();
            }
            ctx.globalAlpha = 1;
        }, resizeHeroCanvas);
    }

    // =====================================================================
    // MODULE: Unified RAF-Throttled Scroll & Resize Handlers
    // =====================================================================
    const scrollProgress = document.getElementById('scroll-progress');
    const heroVideoWrap = document.querySelector('.hero-video-wrap');
    let scrollTicking = false;
    let resizeTicking = false;

    function updateScrollUI() {
        const y = window.scrollY;
        if (scrollProgress) {
            const ratio = Math.min(1, Math.max(0, y / maxScroll));
            scrollProgress.style.transform = `scaleX(${ratio})`;
        }
        if (!prefersReducedMotion && heroVideoWrap && y < viewportH) {
            heroVideoWrap.style.transform = `translate3d(0, ${y * 0.2}px, 0)`;
        }
    }

    updateScrollUI();

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(() => {
                updateScrollUI();
                scrollTicking = false;
            });
        }
    }, { passive: true });

    window.addEventListener('resize', () => {
        if (!resizeTicking) {
            resizeTicking = true;
            requestAnimationFrame(() => {
                updateScrollBounds();
                registeredLoops.forEach(l => l.resize());
                ScrollTrigger.refresh();
                updateScrollUI();
                resizeTicking = false;
            });
        }
    }, { passive: true });

    // =====================================================================
    // MODULE: Text Scramble Effect (HTML-structure safe)
    // =====================================================================
    const kanjiPool = '呪術廻戦領域展開無量空処伏魔御厨子自閉円頓裹嵌合暗翳庭蓋棺鉄囲山坐殺博徒調伏暗転倶摩天逕庭拳渋谷事変壱弐参肆宿儺五条悟虎杖悠仁伏黒恵釘崎野薔薇真人漏瑚花御陀艮';

    class TextScrambler {
        constructor(el) {
            this.el = el;
            this.isScrambling = false;
            this.hasScrambled = false;
            this.segments = [];

            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
            let node;
            while ((node = walker.nextNode())) {
                if (node.nodeValue.trim().length > 0) {
                    this.segments.push({ node, original: node.nodeValue });
                }
            }
        }
        scramble() {
            if (prefersReducedMotion || this.isScrambling || this.hasScrambled || this.segments.length === 0) return;
            this.isScrambling = true;
            this.hasScrambled = true;

            const totalChars = this.segments.reduce((sum, seg) => sum + seg.original.length, 0);
            const totalDuration = 1100;
            const stepsPerChar = 8;
            const maxFrames = stepsPerChar + totalChars;
            let frame = 0;

            const interval = setInterval(() => {
                let globalIdx = 0;
                for (let s = 0; s < this.segments.length; s++) {
                    const orig = this.segments[s].original;
                    let out = '';
                    for (let i = 0; i < orig.length; i++) {
                        const ch = orig[i];
                        if (ch === ' ' || ch === '\n' || ch === '\r' || ch === '\t' || ch === '&') {
                            out += ch;
                        } else {
                            const revealAt = Math.floor(globalIdx * 0.5) + stepsPerChar;
                            out += frame >= revealAt ? ch : kanjiPool[Math.floor(Math.random() * kanjiPool.length)];
                        }
                        globalIdx++;
                    }
                    this.segments[s].node.nodeValue = out;
                }
                frame++;
                if (frame >= maxFrames) {
                    clearInterval(interval);
                    for (let s = 0; s < this.segments.length; s++) {
                        this.segments[s].node.nodeValue = this.segments[s].original;
                    }
                    this.isScrambling = false;
                }
            }, totalDuration / maxFrames);
        }
    }

    document.querySelectorAll('.scramble-heading').forEach(el => {
        const scrambler = new TextScrambler(el);
        if (!prefersReducedMotion) {
            ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => scrambler.scramble() });
        }
    });

    // =====================================================================
    // MODULE: Shatter Reveal + Hero Content
    // =====================================================================
    function initHeroAnimation() {
        const overlay = document.getElementById('shatter-overlay');
        const heroContent = document.getElementById('hero-content');
        const heroTitle = document.getElementById('hero-title');

        if (prefersReducedMotion) {
            if (overlay) overlay.remove();
            gsap.set(['#hero-content', '#hero-title', '#hero-sub-top', '#hero-sub-bottom', '#scroll-indicator', '#side-nav', '#top-nav'], { opacity: 1 });
            return;
        }

        const heroScrambler = heroTitle ? new TextScrambler(heroTitle) : null;
        const rows = 6, cols = 8;
        const pw = 100 / cols, ph = 100 / rows;
        const frags = [];

        if (overlay) {
            const fragDoc = document.createDocumentFragment();
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const p = document.createElement('div');
                    p.classList.add('shatter-piece');
                    p.style.cssText = `width:${pw}%;height:${ph}%;left:${c * pw}%;top:${r * ph}%`;
                    fragDoc.appendChild(p);
                    frags.push(p);
                }
            }
            overlay.appendChild(fragDoc);
        }

        const tl = gsap.timeline();
        if (frags.length) {
            tl.to(frags, {
                duration: 1.1, opacity: 0, scale: 0.5,
                x: () => (Math.random() - 0.5) * 300, y: () => (Math.random() - 0.5) * 300,
                rotation: () => (Math.random() - 0.5) * 90,
                ease: 'power3.inOut',
                stagger: { amount: 0.45, from: 'center', grid: [rows, cols] },
                onComplete: () => overlay.remove(),
            }, 0.2);
        }
        if (heroContent) tl.to(heroContent, { opacity: 1, duration: 0.7, ease: 'power2.out' }, 0.7);
        if (heroTitle) {
            tl.from(heroTitle, {
                y: 50, opacity: 0, duration: 0.9, ease: 'power3.out',
                onStart: () => { if (heroScrambler) heroScrambler.scramble(); },
            }, 0.9);
        }
        tl.to('#hero-sub-top', { opacity: 1, duration: 0.5, ease: 'power2.out' }, 1.2);
        tl.to('#hero-sub-bottom', { opacity: 1, duration: 0.5, ease: 'power2.out' }, 1.4);
        tl.to('#scroll-indicator', { opacity: 1, duration: 0.5, ease: 'power2.out' }, 1.6);
        if (window.scrollY > viewportH * 0.5) {
            gsap.set(['#side-nav', '#top-nav'], { opacity: 1 });
        } else {
            tl.to(['#side-nav', '#top-nav'], { opacity: 1, duration: 0.5, ease: 'power2.out' }, 1.7);
        }
    }

    initHeroAnimation();

    // =====================================================================
    // MODULE: Side Nav Section Tracking
    // =====================================================================
    const sections = ['hero', 'story', 'powers', 'characters', 'dagon-domain', 'world'];
    const navDots = document.querySelectorAll('.nav-dot');

    function setActiveNav(i) {
        navDots.forEach((d, j) => d.classList.toggle('active', i === j));
    }

    sections.forEach((id, i) => {
        ScrollTrigger.create({
            trigger: '#' + id,
            start: 'top center',
            end: 'bottom center',
            onEnter: () => setActiveNav(i),
            onEnterBack: () => setActiveNav(i),
        });
    });

    navDots.forEach(d => d.addEventListener('click', () => {
        document.getElementById(d.dataset.section)?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }));

    // =====================================================================
    // MODULE: GSAP Scroll-Triggered Reveals (Flash-Free)
    // =====================================================================
    if (!prefersReducedMotion) {
        [
            { selector: '.story-reveal', y: 60, dur: 0.9 },
            { selector: '.power-reveal', y: 50, dur: 0.8 },
            { selector: '.char-reveal', y: 40, dur: 0.7, scale: 0.95 },
            { selector: '.world-reveal', y: 50, dur: 0.8 },
        ].forEach(cfg => {
            const belowFold = [];
            document.querySelectorAll(cfg.selector).forEach(el => {
                if (el.getBoundingClientRect().top > viewportH * 0.9) {
                    belowFold.push(el);
                }
            });
            if (!belowFold.length) return;

            gsap.set(belowFold, { y: cfg.y, opacity: 0, scale: cfg.scale || 1 });
            ScrollTrigger.batch(belowFold, {
                start: 'top 88%',
                once: true,
                onEnter: batch => gsap.to(batch, {
                    y: 0, opacity: 1, scale: 1, duration: cfg.dur,
                    stagger: 0.1, ease: 'power3.out', overwrite: true,
                    clearProps: 'transform,opacity',
                }),
            });
        });

        gsap.utils.toArray('.timeline-node').forEach(dot => {
            ScrollTrigger.create({ trigger: dot, start: 'top 70%', once: true, onEnter: () => dot.classList.add('active') });
        });

        gsap.utils.toArray('.section-slash').forEach(slash => {
            if (slash.getBoundingClientRect().top > viewportH * 0.92) {
                gsap.from(slash, {
                    scrollTrigger: { trigger: slash, start: 'top 90%', once: true },
                    scaleX: 0, opacity: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform,opacity',
                });
            }
        });
    } else {
        document.querySelectorAll('.timeline-node').forEach(dot => dot.classList.add('active'));
    }

    // =====================================================================
    // MODULE: Vanilla Tilt on Character Cards
    // =====================================================================
    if (!prefersReducedMotion && viewportW > 768 && typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll('.char-card'), {
            max: 6, speed: 600, glare: false, scale: 1.01, perspective: 1200,
        });
    }

    // =====================================================================
    // MODULE: Power Card Micro-Animations (GPU-Composited)
    // =====================================================================
    if (!prefersReducedMotion) {
        const blackFlashCard = document.getElementById('card-black-flash');
        const blackFlashFx = document.getElementById('black-flash-fx');
        if (blackFlashCard && blackFlashFx) {
            blackFlashCard.addEventListener('mouseenter', () => {
                gsap.killTweensOf(blackFlashFx);
                gsap.killTweensOf(blackFlashCard);
                gsap.timeline()
                    .set(blackFlashFx, { scale: 0, opacity: 0 })
                    .to(blackFlashFx, { scale: 0.6, opacity: 0.8, duration: 0.15, ease: 'power4.out' })
                    .to(blackFlashFx, { scale: 1, opacity: 0, duration: 0.4, ease: 'power2.out' });
                gsap.to(blackFlashCard, {
                    x: () => (Math.random() - 0.5) * 6, y: () => (Math.random() - 0.5) * 6,
                    duration: 0.05, repeat: 5, yoyo: true, ease: 'none',
                    onComplete: () => gsap.set(blackFlashCard, { clearProps: 'x,y' }),
                });
            });
        }

        const domainCard = document.getElementById('card-domain-expansion');
        const domainRippleFx = document.getElementById('domain-ripple-fx');
        let activeRipples = 0;
        if (domainCard && domainRippleFx) {
            domainCard.addEventListener('mouseenter', () => {
                if (activeRipples >= 6) return;
                for (let i = 0; i < 3; i++) {
                    const rip = domainRippleFx.cloneNode(true);
                    rip.removeAttribute('id');
                    domainCard.appendChild(rip);
                    activeRipples++;
                    gsap.timeline()
                        .set(rip, { scale: 0, opacity: 0.6 })
                        .to(rip, {
                            scale: 1, opacity: 0, duration: 1.2, delay: i * 0.2, ease: 'power1.out',
                            onComplete: () => {
                                rip.remove();
                                activeRipples = Math.max(0, activeRipples - 1);
                            },
                        });
                }
            });
        }

        const ceCard = document.getElementById('card-cursed-energy');
        if (ceCard) {
            const ceParticles = ceCard.querySelectorAll('.energy-particle');
            ceCard.addEventListener('mouseenter', () => { gsap.to(ceParticles, { scale: 2, opacity: 0.9, duration: 0.4, overwrite: true }); });
            ceCard.addEventListener('mouseleave', () => { gsap.to(ceParticles, { scale: 1, opacity: 0.6, duration: 0.4, overwrite: true }); });
        }
    }

    // =====================================================================
    // MODULE: Character, Clan & Grade Modal (Accessible)
    // =====================================================================
    const charModal = document.getElementById('char-modal');
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalContent = document.getElementById('modal-content');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalEls = {
        name: document.getElementById('modal-name'),
        grade: document.getElementById('modal-grade'),
        desc: document.getElementById('modal-desc'),
        technique: document.getElementById('modal-technique'),
        domain: document.getElementById('modal-domain'),
        quote: document.getElementById('modal-quote'),
        quoteBlock: document.getElementById('modal-quote-block'),
        accentBar: document.getElementById('modal-accent-bar'),
        techniqueLabel: document.getElementById('modal-technique-label'),
        domainLabel: document.getElementById('modal-domain-label'),
    };

    let modalAnimating = false;
    let lastFocusedEl = null;

    function openModalFromCard(card) {
        if (modalAnimating || !charModal) return;
        modalAnimating = true;
        lastFocusedEl = document.activeElement;

        const d = card.dataset;
        const color = d.color || '#8b5cf6';
        modalEls.name.textContent = d.name || '';
        modalEls.grade.textContent = d.grade || '';
        modalEls.grade.style.color = color;
        modalEls.desc.textContent = d.desc || '';
        modalEls.technique.textContent = d.technique || '';
        modalEls.domain.textContent = d.domain || '';
        if (modalEls.techniqueLabel) modalEls.techniqueLabel.textContent = d.techniqueLabel || 'Cursed Technique';
        if (modalEls.domainLabel) modalEls.domainLabel.textContent = d.domainLabel || 'Domain Expansion';
        if (d.quote) {
            modalEls.quote.textContent = d.quote;
            modalEls.quoteBlock.style.display = 'block';
            modalEls.quoteBlock.style.borderColor = color;
        } else {
            modalEls.quoteBlock.style.display = 'none';
        }
        modalEls.accentBar.style.background = `linear-gradient(90deg, ${color}, transparent)`;

        charModal.classList.add('active');
        document.body.style.overflow = 'hidden';

        if (prefersReducedMotion) {
            gsap.set(modalBackdrop, { opacity: 1 });
            gsap.set(modalContent, { opacity: 1, y: 0, scale: 1 });
            modalAnimating = false;
            modalCloseBtn?.focus();
            return;
        }

        gsap.set(modalBackdrop, { opacity: 0 });
        gsap.set(modalContent, { opacity: 0, y: 40, scale: 0.97 });

        const tl = gsap.timeline({
            onComplete: () => {
                modalAnimating = false;
                modalCloseBtn?.focus();
            },
        });
        tl.to(modalBackdrop, { opacity: 1, duration: 0.3, ease: 'power2.out' }, 0);
        tl.to(modalContent, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power3.out' }, 0.05);
    }

    document.querySelectorAll('.char-card, .clan-card, .grade-tier').forEach(card => {
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.addEventListener('click', () => openModalFromCard(card));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModalFromCard(card);
            }
        });
    });

    function closeModal() {
        if (modalAnimating || !charModal || !charModal.classList.contains('active')) return;
        modalAnimating = true;

        const finishClose = () => {
            charModal.classList.remove('active');
            document.body.style.overflow = '';
            gsap.set([modalContent, modalBackdrop], { clearProps: 'all' });
            modalAnimating = false;
            if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
                lastFocusedEl.focus();
                lastFocusedEl = null;
            }
        };

        if (prefersReducedMotion) {
            finishClose();
            return;
        }

        const tl = gsap.timeline({ onComplete: finishClose });
        tl.to(modalContent, { opacity: 0, y: 30, scale: 0.97, duration: 0.25, ease: 'power2.in' }, 0);
        tl.to(modalBackdrop, { opacity: 0, duration: 0.25, ease: 'power2.in' }, 0.05);
    }

    modalCloseBtn?.addEventListener('click', closeModal);
    modalBackdrop?.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && charModal?.classList.contains('active')) closeModal();
    });

    // =====================================================================
    // MODULE: Audio Engine
    // =====================================================================
    const audioToggle = document.getElementById('audio-toggle');
    const bgAudio = document.getElementById('bg-audio');
    let audioPlaying = false;

    if (audioToggle && bgAudio) {
        bgAudio.addEventListener('ended', () => {
            audioToggle.classList.remove('playing');
            audioPlaying = false;
        });

        audioToggle.addEventListener('click', () => {
            if (audioPlaying) {
                bgAudio.pause();
                audioToggle.classList.remove('playing');
                audioPlaying = false;
            } else {
                bgAudio.volume = 0.3;
                bgAudio.play()
                    .then(() => {
                        audioToggle.classList.add('playing');
                        audioPlaying = true;
                    })
                    .catch(() => {
                        audioToggle.style.borderColor = 'rgba(220,38,38,0.5)';
                        setTimeout(() => { audioToggle.style.borderColor = ''; }, 1500);
                    });
            }
        });
    }

    // =====================================================================
    // MODULE: Domain Expansion Toggle — "Malevolent Shrine"
    // =====================================================================
    const domainToggle = document.getElementById('domain-toggle');
    const ryoikiAudio = document.getElementById('ryoiki-tenkai-audio');
    let domainTimer = null;

    if (domainToggle) {
        domainToggle.addEventListener('click', () => {
            domainActive = !domainActive;
            const activeTarget = domainActive;

            if (domainTimer !== null) {
                clearTimeout(domainTimer);
                domainTimer = null;
            }

            if (activeTarget && ryoikiAudio) {
                ryoikiAudio.currentTime = 0;
                ryoikiAudio.volume = 0.7;
                ryoikiAudio.play().catch(() => { });
            }

            const visualDelay = (activeTarget && !prefersReducedMotion) ? 300 : 0;
            domainTimer = setTimeout(() => {
                domainTimer = null;
                document.body.classList.toggle('domain-expanded', activeTarget);
                domainToggle.classList.toggle('active', activeTarget);
                domainToggle.textContent = activeTarget ? '解域' : '領域展開';

                const fadeDur = prefersReducedMotion ? 0 : 1.1;
                Object.values(envLayers).forEach(el => { if (el) gsap.killTweensOf(el); });
                if (domainOverride) gsap.killTweensOf(domainOverride);

                if (activeTarget) {
                    Object.values(envLayers).forEach(el => {
                        if (el) gsap.to(el, { opacity: 0, duration: fadeDur, ease: 'power2.inOut' });
                    });
                    if (domainOverride) gsap.to(domainOverride, { opacity: 1, duration: fadeDur, ease: 'power2.inOut' });
                } else {
                    if (domainOverride) gsap.to(domainOverride, { opacity: 0, duration: fadeDur, ease: 'power2.inOut' });
                    Object.entries(envLayers).forEach(([k, el]) => {
                        if (el) gsap.to(el, { opacity: k === currentEnv ? 1 : 0, duration: fadeDur, ease: 'power2.inOut' });
                    });
                }

                if (!prefersReducedMotion) {
                    const flash = document.createElement('div');
                    flash.style.cssText = `position:fixed;inset:0;z-index:99997;pointer-events:none;background:${activeTarget ? 'rgba(220,38,38,0.3)' : 'rgba(139,92,246,0.15)'};`;
                    document.body.appendChild(flash);
                    gsap.to(flash, { opacity: 0, duration: 1.2, ease: 'power2.out', onComplete: () => flash.remove() });

                    if (activeTarget) {
                        gsap.to(document.body, {
                            x: () => (Math.random() - 0.5) * 10, y: () => (Math.random() - 0.5) * 10,
                            duration: 0.05, repeat: 8, yoyo: true, ease: 'none',
                            onComplete: () => gsap.set(document.body, { clearProps: 'x,y' }),
                        });
                    }
                }

                for (let i = 0; i < particles.length; i++) particles[i].reset();
                for (let i = 0; i < globalParticles.length; i++) globalParticles[i].reset(true);

                if (heroVideo) {
                    const source = heroVideo.querySelector('source');
                    if (source) {
                        source.src = activeTarget
                            ? 'https://cdn.pixabay.com/video/2023/07/27/173482-849310046_large.mp4'
                            : 'https://cdn.pixabay.com/video/2024/02/09/200038-911362498_large.mp4';
                        hideHeroFallback();
                        heroVideo.load();
                        if (heroInView) {
                            heroVideo.play().catch((err) => {
                                if (err && err.name !== 'AbortError') showHeroFallback();
                            });
                        }
                    }
                }
            }, visualDelay);
        });
    }

    // =====================================================================
    // MODULE: Interactive Shibuya Map — RAF-Throttled Tooltip
    // =====================================================================
    const mapTooltip = document.getElementById('map-tooltip');
    const mapTooltipTitle = document.getElementById('map-tooltip-title');
    const mapTooltipDesc = document.getElementById('map-tooltip-desc');
    const mapContainer = document.getElementById('shibuya-map-wrap');
    let mapTooltipX = 0, mapTooltipY = 0, mapTooltipTicking = false;

    document.querySelectorAll('.map-ward').forEach(ward => {
        ward.addEventListener('mouseenter', () => {
            if (mapTooltipTitle) mapTooltipTitle.textContent = ward.dataset.title || '';
            if (mapTooltipDesc) mapTooltipDesc.textContent = ward.dataset.desc || '';
            mapTooltip?.classList.add('visible');
        });

        ward.addEventListener('mousemove', (e) => {
            if (!mapContainer || !mapTooltip) return;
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

        ward.addEventListener('mouseleave', () => {
            mapTooltip?.classList.remove('visible');
        });
    });

})();
