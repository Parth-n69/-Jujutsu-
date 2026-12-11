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
    // MODULE G1: Loading Screen
    // =====================================================================
    function dismissLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        const loadingFill = document.getElementById('loading-fill');
        if (!loadingScreen) return;

        if (prefersReducedMotion) {
            loadingScreen.remove();
            return;
        }

        if (loadingFill) loadingFill.style.width = '100%';
        setTimeout(() => {
            loadingScreen.classList.add('fade-out');
            setTimeout(() => loadingScreen.remove(), 360);
        }, 220);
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
    let activeDomain = 'sukuna';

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
        const scheduleIdle = window.requestIdleCallback || (cb => setTimeout(cb, 200));
        scheduleIdle.call(window, injectDeferredBGs);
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

    setEnvLayer('hero', true);

    ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', onEnter: () => setEnvLayer('hero'), onEnterBack: () => setEnvLayer('hero') });
    ScrollTrigger.create({ trigger: '#story', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('timeline'), onEnterBack: () => setEnvLayer('timeline') });
    ScrollTrigger.create({ trigger: '#powers', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('powers'), onEnterBack: () => setEnvLayer('powers') });
    ScrollTrigger.create({ trigger: '#black-flash-game', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('powers'), onEnterBack: () => setEnvLayer('powers') });
    ScrollTrigger.create({ trigger: '#characters', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('roster'), onEnterBack: () => setEnvLayer('roster') });
    ScrollTrigger.create({ trigger: '#sorcerer-quiz', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('roster'), onEnterBack: () => setEnvLayer('roster') });
    ScrollTrigger.create({ trigger: '#versus-mode', start: 'top 60%', end: 'bottom 40%', onEnter: () => setEnvLayer('roster'), onEnterBack: () => setEnvLayer('roster') });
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

    function getDomainParticleMode() {
        if (activeDomain === 'gojo') return 'void';
        if (activeDomain === 'megumi') return 'shadow';
        return 'crimson';
    }

    class GlobalParticle {
        constructor() { this.reset(true); }
        reset(initial) {
            this.x = Math.random() * viewportW;
            this.size = Math.random() * 3 + 1;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.life = Math.random() * 300 + 150;
            this.maxLife = this.life;
            const mode = domainActive ? getDomainParticleMode() : particleMode;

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
            } else if (mode === 'void') {
                this.y = Math.random() * viewportH;
                this.speedX = (Math.random() - 0.5) * 1.2;
                this.speedY = (Math.random() - 0.5) * 1.2;
                this.rgb = Math.random() > 0.4 ? 'rgb(224, 242, 254)' : 'rgb(56, 189, 248)';
                this.isBubble = false;
            } else if (mode === 'shadow') {
                this.y = initial ? Math.random() * viewportH : viewportH + 10;
                this.speedX = (Math.random() - 0.5) * 0.6;
                this.speedY = -(Math.random() * 0.9 + 0.2);
                this.rgb = Math.random() > 0.5 ? 'rgb(99, 102, 241)' : 'rgb(67, 56, 202)';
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
            if (domainActive) {
                if (activeDomain === 'gojo') {
                    this.rgb = Math.random() > 0.5 ? 'rgb(224, 242, 254)' : 'rgb(56, 189, 248)';
                } else if (activeDomain === 'megumi') {
                    this.rgb = Math.random() > 0.5 ? 'rgb(99, 102, 241)' : 'rgb(67, 56, 202)';
                } else {
                    this.rgb = 'rgb(220, 38, 38)';
                }
            } else {
                this.rgb = Math.random() > 0.5 ? 'rgb(139, 92, 246)' : 'rgb(220, 38, 38)';
            }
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
    // MODULE: Unified RAF-Throttled Scroll, Resize & Back-to-Top
    // =====================================================================
    const scrollProgress = document.getElementById('scroll-progress');
    const heroVideoWrap = document.querySelector('.hero-video-wrap');
    const backToTopBtn = document.getElementById('back-to-top');
    let scrollTicking = false;
    let resizeTicking = false;
    let radarRedrawFn = null;

    function updateScrollUI() {
        const y = window.scrollY;
        if (scrollProgress) {
            const ratio = Math.min(1, Math.max(0, y / maxScroll));
            scrollProgress.style.transform = `scaleX(${ratio})`;
        }
        if (!prefersReducedMotion && heroVideoWrap && y < viewportH) {
            heroVideoWrap.style.transform = `translate3d(0, ${y * 0.2}px, 0)`;
        }
        if (backToTopBtn) {
            backToTopBtn.classList.toggle('visible', y > 500);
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
                if (radarRedrawFn) radarRedrawFn();
                ScrollTrigger.refresh();
                updateScrollUI();
                resizeTicking = false;
            });
        }
    }, { passive: true });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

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

        dismissLoadingScreen();

        if (prefersReducedMotion) {
            if (overlay) overlay.remove();
            gsap.set(['#hero-content', '#hero-title', '#hero-sub-top', '#hero-sub-bottom', '#hero-spoiler', '#scroll-indicator', '#side-nav', '#top-nav'], { opacity: 1 });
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
            }, 0.25);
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
        tl.to('#hero-spoiler', { opacity: 1, duration: 0.5, ease: 'power2.out' }, 1.5);
        tl.to('#scroll-indicator', { opacity: 1, duration: 0.5, ease: 'power2.out' }, 1.6);
        if (window.scrollY > viewportH * 0.5) {
            gsap.set(['#side-nav', '#top-nav'], { opacity: 1 });
        } else {
            tl.to(['#side-nav', '#top-nav'], { opacity: 1, duration: 0.5, ease: 'power2.out' }, 1.7);
        }
    }

    initHeroAnimation();

    // =====================================================================
    // MODULE: Mobile Navigation Menu
    // =====================================================================
    const topNav = document.getElementById('top-nav');
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');

    function setMobileMenuOpen(open) {
        if (!mobileMenu || !mobileMenuToggle) return;
        mobileMenu.classList.toggle('hidden', !open);
        mobileMenu.classList.toggle('flex', open);
        mobileMenuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    if (mobileMenuToggle && mobileMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            const isOpen = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
            setMobileMenuOpen(!isOpen);
        });

        mobileMenu.querySelectorAll('.mobile-nav-link').forEach(link => {
            link.addEventListener('click', () => setMobileMenuOpen(false));
        });

        document.addEventListener('click', (e) => {
            if (mobileMenuToggle.getAttribute('aria-expanded') === 'true' && topNav && !topNav.contains(e.target)) {
                setMobileMenuOpen(false);
            }
        });
    }

    // =====================================================================
    // MODULE: Side Nav Section Tracking
    // =====================================================================
    const sections = ['hero', 'story', 'powers', 'black-flash-game', 'characters', 'sorcerer-quiz', 'versus-mode', 'dagon-domain', 'world'];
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
    // MODULE C: Data-Driven Character Roster + Filter Tabs
    // Fan-estimated Versus stats; TODO: verify against official databook
    // =====================================================================
    const roster = [
        {
            id: 'gojo',
            name: 'Gojo Satoru',
            roleLabel: 'Special Grade',
            grade: 'Special Grade Sorcerer',
            category: 'sorcerers',
            specialGrade: true,
            technique: 'Limitless & Six Eyes',
            domain: 'Unlimited Void (無量空処)',
            quote: '"Throughout Heaven and Earth, I alone am the honored one."',
            color: '#3b82f6',
            bgGradient: 'linear-gradient(135deg, #0a0f1a, #0d1a30, #0a1428)',
            kanji: '無',
            kanjiLabel: 'Infinity',
            image: 'assets/char_gojo.webp',
            desc: "The strongest sorcerer alive. Gojo Satoru possesses the Limitless cursed technique combined with the Six Eyes — a combination not seen in four hundred years. His power is so immense that he single-handedly shifts the balance of power in the jujutsu world. His Domain, Unlimited Void, floods the target's mind with infinite information, rendering them paralyzed.",
            stats: { power: 99, speed: 98, technique: 100, durability: 90, intelligence: 96 },
        },
        {
            id: 'yuji',
            name: 'Itadori Yuji',
            roleLabel: "Sukuna's Vessel",
            grade: 'Grade 1 Sorcerer (Pending)',
            category: 'sorcerers',
            specialGrade: false,
            technique: 'Divergent Fist / Black Flash / Shrine',
            domain: 'Innate Domain (Unawakened Name)', // TODO: verify official domain name
            quote: '"I don\'t know how I\'ll feel when I\'m dead, but I don\'t want to regret the way I lived."',
            color: '#f59e0b',
            bgGradient: 'linear-gradient(135deg, #1a1005, #201508, #1a0f05)',
            kanji: '虎',
            kanjiLabel: 'Tiger',
            image: 'assets/char_yuji.webp',
            desc: "A first-year at Tokyo Jujutsu High and the vessel of Ryomen Sukuna. Yuji possesses superhuman physical abilities, unmatched Black Flash affinity, and an unwavering moral compass.",
            stats: { power: 90, speed: 92, technique: 82, durability: 94, intelligence: 76 },
        },
        {
            id: 'megumi',
            name: 'Fushiguro Megumi',
            roleLabel: 'Ten Shadows',
            grade: 'Grade 2 Sorcerer',
            category: 'sorcerers',
            specialGrade: false,
            technique: 'Ten Shadows Technique',
            domain: 'Chimera Shadow Garden (嵌合暗翳庭)',
            quote: '"I will save people unequally. I\'ll save only those I want to save."',
            color: '#6366f1',
            bgGradient: 'linear-gradient(135deg, #08081a, #0d0d28, #0a0a20)',
            kanji: '影',
            kanjiLabel: 'Shadow',
            image: 'assets/char_megumi.webp',
            desc: "Heir to the Zenin clan's coveted Ten Shadows Technique, Megumi summons powerful shikigami from shadows. His incomplete Domain, Chimera Shadow Garden, floods the area in darkness.",
            stats: { power: 80, speed: 82, technique: 90, durability: 75, intelligence: 92 },
        },
        {
            id: 'nobara',
            name: 'Kugisaki Nobara',
            roleLabel: 'Straw Doll',
            grade: 'Grade 3 Sorcerer',
            category: 'sorcerers',
            specialGrade: false,
            technique: 'Straw Doll Technique',
            domain: '—',
            quote: '"I don\'t give a damn about \'men\' and \'women\'. I love myself when I\'m pretty and when I\'m strong."',
            color: '#ec4899',
            bgGradient: 'linear-gradient(135deg, #1a0a14, #200d18, #1a0810)',
            kanji: '釘',
            kanjiLabel: 'Nail',
            image: 'assets/char_nobara.webp',
            desc: 'A first-year at Tokyo Jujutsu High hailing from the countryside. Nobara wields hammers and nails infused with cursed energy through her Straw Doll Technique, striking directly at the soul via Resonance.',
            stats: { power: 72, speed: 74, technique: 86, durability: 68, intelligence: 84 },
        },
        {
            id: 'sukuna',
            name: 'Ryomen Sukuna',
            roleLabel: 'King of Curses',
            grade: 'King of Curses',
            category: 'curses',
            specialGrade: true,
            technique: 'Dismantle & Cleave / Shrine',
            domain: 'Malevolent Shrine (伏魔御厨子)',
            quote: '"Stand proud. You are strong."',
            color: '#dc2626',
            bgGradient: 'linear-gradient(135deg, #1a0505, #200808, #1a0808)',
            kanji: '宿',
            kanjiLabel: 'Sukuna',
            image: 'assets/char_sukuna.webp',
            desc: 'The undisputed King of Curses. Over a thousand years ago, Sukuna was a sorcerer of unmatched power whose cursed energy persisted in twenty indestructible fingers. Malevolent Shrine attacks everything within a 200-meter radius with no barrier.',
            stats: { power: 100, speed: 97, technique: 99, durability: 98, intelligence: 97 },
        },
        {
            id: 'mahito',
            name: 'Mahito',
            roleLabel: 'Cursed Spirit',
            grade: 'Special Grade Cursed Spirit',
            category: 'curses',
            specialGrade: true,
            technique: 'Idle Transfiguration',
            domain: 'Self-Embodiment of Perfection (自閉円頓裹)',
            quote: '"What is the \'soul\' to you?"',
            color: '#06b6d4',
            bgGradient: 'linear-gradient(135deg, #051a1a, #08202a, #051518)',
            kanji: '魂',
            kanjiLabel: 'Soul',
            image: 'assets/char_mahito.webp',
            desc: "Born from humanity's hatred and fear of each other, Mahito is a Special Grade Cursed Spirit capable of reshaping souls — and by extension, bodies. His Domain guarantees a lethal soul-touch on contact.",
            stats: { power: 84, speed: 86, technique: 95, durability: 88, intelligence: 88 },
        },
        {
            id: 'nanami',
            name: 'Nanami Kento',
            roleLabel: 'Ratio Sorcerer',
            grade: 'Grade 1 Sorcerer',
            category: 'sorcerers',
            specialGrade: false,
            technique: 'Ratio Technique (7:3)',
            domain: '—',
            quote: '"Being a child is not a sin."',
            color: '#eab308',
            bgGradient: 'linear-gradient(135deg, #181405, #241d08, #141005)',
            kanji: '七',
            kanjiLabel: 'Ratio',
            image: null,
            desc: 'A former salaryman turned Grade 1 sorcerer who treats jujutsu work strictly by the clock. Using his Ratio Technique, Nanami forces a critical weak point at the 7:3 division of any target, reinforced by his Overtime binding vow.',
            stats: { power: 83, speed: 80, technique: 84, durability: 82, intelligence: 91 },
        },
        {
            id: 'toji',
            name: 'Toji Fushiguro',
            roleLabel: 'Sorcerer Killer',
            grade: 'Heavenly Restriction (Special Threat)',
            category: 'sorcerers',
            specialGrade: false,
            technique: 'Zero Cursed Energy / Inverted Spear of Heaven',
            domain: '—',
            quote: '"You guys, with all your blessed talents, lost to a monkey like me who can\'t even use jujutsu."',
            color: '#64748b',
            bgGradient: 'linear-gradient(135deg, #0c1118, #151e29, #0b0f16)',
            kanji: '天',
            kanjiLabel: 'Restriction',
            image: null,
            desc: 'Born without a drop of cursed energy, Toji achieved peak superhuman physique through a complete Heavenly Restriction. Wielding Special Grade cursed tools stored in an inventory curse, he could overpower even Special Grade sorcerers.',
            stats: { power: 94, speed: 97, technique: 78, durability: 92, intelligence: 89 },
        },
        {
            id: 'geto',
            name: 'Geto Suguru',
            roleLabel: 'Curse Manipulator',
            grade: 'Special Grade Curse User',
            category: 'curses',
            specialGrade: true,
            technique: 'Cursed Spirit Manipulation',
            domain: '—',
            quote: '"No matter how many allies you have around you, when you die, you\'ll be alone."',
            color: '#a855f7',
            bgGradient: 'linear-gradient(135deg, #160924, #220d36, #12071e)',
            kanji: '呪',
            kanjiLabel: 'Swarm',
            image: null,
            desc: "Once Gojo Satoru's closest friend and fellow Special Grade sorcerer, Geto broke under the burden of absorbing curses and turned against non-sorcerers. His Cursed Spirit Manipulation lets him absorb and command thousands of curses at once.",
            stats: { power: 90, speed: 84, technique: 94, durability: 82, intelligence: 93 },
        },
        {
            id: 'yuta',
            name: 'Yuta Okkotsu',
            roleLabel: 'Queen of Curses',
            grade: 'Special Grade Sorcerer',
            category: 'sorcerers',
            specialGrade: true,
            lateArc: true,
            technique: 'Copy & Rika',
            domain: 'Authentic Mutual Love (真贋相愛)',
            quote: '"This is pure love."',
            color: '#38bdf8',
            bgGradient: 'linear-gradient(135deg, #06131f, #0a1f33, #07111c)',
            kanji: '愛',
            kanjiLabel: 'Pure Love',
            image: null,
            desc: 'One of only four modern Special Grade sorcerers, Yuta commands boundless cursed energy and fights alongside Rika. Through his Copy technique, he stores and wields copied cursed techniques inside his Domain.',
            stats: { power: 95, speed: 91, technique: 96, durability: 88, intelligence: 91 },
        },
        {
            id: 'maki',
            name: 'Maki Zenin',
            roleLabel: 'Awakened Blade',
            grade: 'Grade 4 (Special Grade Combatant)',
            category: 'sorcerers',
            specialGrade: false,
            lateArc: true,
            technique: 'Complete Heavenly Restriction / Soul Split Katana',
            domain: '—',
            quote: '"Turn everything into nothing, Mai."',
            color: '#10b981',
            bgGradient: 'linear-gradient(135deg, #051812, #09261d, #04120e)',
            kanji: '鬼',
            kanjiLabel: 'Fierce',
            image: null,
            desc: "Cast aside by the Zenin clan for lacking cursed energy, Maki trained relentlessly in cursed tools. After shedding all remaining cursed energy, she attained Toji's level of Heavenly Restriction and perceives the soul of everything around her.",
            stats: { power: 93, speed: 96, technique: 76, durability: 92, intelligence: 85 },
        },
        {
            id: 'choso',
            name: 'Choso',
            roleLabel: 'Death Painting',
            grade: 'Special Grade Cursed Womb',
            category: 'curses',
            specialGrade: true,
            technique: 'Blood Manipulation (Piercing Blood)',
            domain: '—',
            quote: '"All I wanted was for the ten of us to live together."',
            color: '#dc2626',
            bgGradient: 'linear-gradient(135deg, #1b0608, #2b0a0d, #140507)',
            kanji: '血',
            kanjiLabel: 'Blood',
            image: null,
            desc: 'Eldest of the Cursed Womb: Death Paintings, Choso combines human-curse physiology with mastery of Blood Manipulation, firing supersonic Piercing Blood without risking blood loss.',
            stats: { power: 86, speed: 84, technique: 89, durability: 85, intelligence: 82 },
        },
        {
            id: 'todo',
            name: 'Todo Aoi',
            roleLabel: '530,000 IQ',
            grade: 'Grade 1 Sorcerer',
            category: 'sorcerers',
            specialGrade: false,
            technique: 'Boogie Woogie',
            domain: '—',
            quote: '"The act of applause is an acclamation of the soul!"',
            color: '#f97316',
            bgGradient: 'linear-gradient(135deg, #1c0d04, #2a1407, #140903)',
            kanji: '拍',
            kanjiLabel: 'Applause',
            image: null,
            desc: "Kyoto Jujutsu High's powerhouse Grade 1 sorcerer and Yuji's self-proclaimed best friend. With a single clap, Boogie Woogie swaps the positions of any two targets imbued with cursed energy, creating chaotic, unreadable teamwork.",
            stats: { power: 88, speed: 87, technique: 90, durability: 88, intelligence: 95 },
        },
        {
            id: 'panda',
            name: 'Panda',
            roleLabel: 'Cursed Corpse',
            grade: 'Grade 2 Sorcerer (Semi-Grade 1 Pending)',
            category: 'sorcerers',
            specialGrade: false,
            technique: 'Abruptly-Mutated Cursed Corpse (3 Cores)',
            domain: '—',
            quote: '"Pandas are not pandas!"',
            color: '#94a3b8',
            bgGradient: 'linear-gradient(135deg, #101218, #1c2029, #0c0e14)',
            kanji: '骸',
            kanjiLabel: 'Three Cores',
            image: null,
            desc: 'Created by Principal Masamichi Yaga, Panda is a sentient cursed corpse housing three distinct soul cores — Balance (Panda), Gorilla (unblockable Drumming Beat), and his sister Triceratops core.',
            stats: { power: 79, speed: 75, technique: 74, durability: 86, intelligence: 80 },
        },
    ];

    const charGrid = document.getElementById('char-grid');
    const filterButtons = document.querySelectorAll('.roster-filter-btn');
    let activeRosterFilter = 'all';

    function createRosterCardEl(char) {
        const card = document.createElement('div');
        card.className = 'char-card rounded-2xl aspect-[3/4]';
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.dataset.char = char.id;
        card.dataset.name = char.name;
        card.dataset.grade = char.grade;
        card.dataset.technique = char.technique;
        card.dataset.domain = char.domain;
        card.dataset.quote = char.quote;
        card.dataset.color = char.color;
        card.dataset.desc = char.desc;
        if (char.lateArc) card.dataset.lateArc = 'true';

        const imgHtml = char.image
            ? `<img src="${char.image}" alt="${char.name}" width="400" height="533"
                class="w-full h-full object-cover object-top rounded-2xl" loading="lazy" decoding="async"
                onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">`
            : '';

        const fallbackDisplay = char.image ? 'none' : 'flex';

        card.innerHTML = `
            <div class="char-asset-frame rounded-2xl" style="background: ${char.bgGradient};">
                ${imgHtml}
                <div class="char-asset-fallback" style="display:${fallbackDisplay};">
                    <div class="text-[100px] md:text-[130px] font-heading leading-none" style="color:${char.color};opacity:0.22;">${char.kanji}</div>
                    <p class="text-xs tracking-[0.3em] uppercase font-display mt-1" style="color:${char.color};opacity:0.5;">${char.kanjiLabel}</p>
                </div>
            </div>
            <div class="char-card-info">
                <p class="text-[10px] uppercase tracking-[0.3em] font-display mb-1" style="color:${char.color};">${char.roleLabel}</p>
                <h3 class="font-display text-lg md:text-xl text-[var(--c-bone)]">${char.name}</h3>
            </div>
            <div class="absolute top-3 right-3 w-2 h-2 rounded-full z-10" style="background:${char.color};box-shadow:0 0 8px ${char.color}"></div>
        `;
        return card;
    }

    function bindModalTrigger(el) {
        el.addEventListener('click', () => openModalFromCard(el));
        el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModalFromCard(el);
            }
        });
    }

    function renderRoster(filter) {
        if (!charGrid) return;
        activeRosterFilter = filter;

        charGrid.querySelectorAll('.char-card').forEach(el => {
            if (el.vanillaTilt) el.vanillaTilt.destroy();
        });
        charGrid.innerHTML = '';

        const filtered = roster.filter(c => {
            if (filter === 'sorcerers') return c.category === 'sorcerers';
            if (filter === 'curses') return c.category === 'curses';
            if (filter === 'special') return c.specialGrade;
            return true;
        });

        const frag = document.createDocumentFragment();
        filtered.forEach(char => {
            const card = createRosterCardEl(char);
            bindModalTrigger(card);
            frag.appendChild(card);
        });
        charGrid.appendChild(frag);

        if (!prefersReducedMotion && viewportW > 768 && typeof VanillaTilt !== 'undefined') {
            VanillaTilt.init(charGrid.querySelectorAll('.char-card'), {
                max: 6, speed: 600, glare: false, scale: 1.01, perspective: 1200,
            });
        }
        updateScrollBounds();
        ScrollTrigger.refresh();
    }

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter || 'all';
            filterButtons.forEach(b => {
                const isActive = b === btn;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            });
            renderRoster(filter);
        });
    });

    // =====================================================================
    // MODULE: Character, Clan & Grade Modal (Accessible + Focus Trap)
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
    const modalDomainBox = modalEls.domain ? modalEls.domain.parentElement : null;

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

        if (modalDomainBox) {
            modalDomainBox.classList.remove('spoiler-content', 'revealed');
            if (d.lateArc === 'true') {
                modalDomainBox.classList.add('spoiler-content');
                modalDomainBox.setAttribute('tabindex', '0');
            } else {
                modalDomainBox.removeAttribute('tabindex');
            }
        }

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

    document.querySelectorAll('.clan-card, .grade-tier').forEach(card => {
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        bindModalTrigger(card);
    });

    renderRoster('all');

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
        if (charModal?.classList.contains('active')) {
            if (e.key === 'Escape') {
                closeModal();
                return;
            }
            if (e.key === 'Tab' && modalContent) {
                const focusables = modalContent.querySelectorAll(
                    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                );
                if (focusables.length === 0) {
                    e.preventDefault();
                    modalContent.focus();
                    return;
                }
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (focusables.length === 1) {
                    e.preventDefault();
                    first.focus();
                } else if (e.shiftKey && (document.activeElement === first || !modalContent.contains(document.activeElement))) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
            return;
        }
        if (e.key === 'Escape' && mobileMenuToggle?.getAttribute('aria-expanded') === 'true') {
            setMobileMenuOpen(false);
            mobileMenuToggle.focus();
        }
    });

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
    // MODULE A: Multiple Domain Expansions (Sukuna / Gojo / Megumi)
    // =====================================================================
    const DOMAIN_CONFIGS = {
        sukuna: {
            bodyClass: 'domain-sukuna',
            flashColor: 'rgba(220,38,38,0.3)',
            audioSrc: 'assets/domain-expansion-sukuna.mp3',
            videoSrc: 'https://cdn.pixabay.com/video/2023/07/27/173482-849310046_large.mp4',
            shake: true,
        },
        gojo: {
            bodyClass: 'domain-gojo',
            flashColor: 'rgba(224,242,254,0.35)',
            audioSrc: 'assets/gojo-domain.mp3',
            videoSrc: 'https://cdn.pixabay.com/video/2024/02/09/200038-911362498_large.mp4',
            shake: false,
        },
        megumi: {
            bodyClass: 'domain-megumi',
            flashColor: 'rgba(99,102,241,0.28)',
            audioSrc: null,
            videoSrc: 'https://cdn.pixabay.com/video/2024/02/09/200038-911362498_large.mp4',
            shake: true,
        },
    };

    const domainToggle = document.getElementById('domain-toggle');
    const domainSelect = document.getElementById('domain-select');
    const mobileDomainSelect = document.getElementById('mobile-domain-select');
    const ryoikiAudio = document.getElementById('ryoiki-tenkai-audio');
    let domainTimer = null;

    function tryPlayDomainAudio(src) {
        if (!ryoikiAudio || !src) return;
        const playIt = () => {
            if (!ryoikiAudio.getAttribute('src') || ryoikiAudio.getAttribute('src') !== src) {
                ryoikiAudio.src = src;
                ryoikiAudio.load();
            }
            ryoikiAudio.currentTime = 0;
            ryoikiAudio.volume = 0.7;
            ryoikiAudio.play().catch(() => { });
        };

        if (window.location.protocol.startsWith('http')) {
            fetch(src, { method: 'HEAD' })
                .then(res => { if (res.ok) playIt(); })
                .catch(() => { });
        } else {
            ryoikiAudio.onerror = () => { };
            playIt();
        }
    }

    function syncDomainSelects(domainKey) {
        if (domainSelect) domainSelect.value = domainKey;
        if (mobileDomainSelect) mobileDomainSelect.value = domainKey;
    }

    function applyDomainExpansion(enable, domainKey) {
        activeDomain = DOMAIN_CONFIGS[domainKey] ? domainKey : 'sukuna';
        domainActive = enable;
        syncDomainSelects(activeDomain);

        const cfg = DOMAIN_CONFIGS[activeDomain];

        if (domainTimer !== null) {
            clearTimeout(domainTimer);
            domainTimer = null;
        }

        if (enable) {
            tryPlayDomainAudio(cfg.audioSrc);
        }

        const visualDelay = (enable && !prefersReducedMotion) ? 260 : 0;
        domainTimer = setTimeout(() => {
            domainTimer = null;

            document.body.classList.remove('domain-sukuna', 'domain-gojo', 'domain-megumi');
            document.body.classList.toggle('domain-expanded', enable);
            if (enable) document.body.classList.add(cfg.bodyClass);

            if (domainToggle) {
                domainToggle.classList.toggle('active', enable);
                domainToggle.textContent = enable ? '解域' : '領域展開';
            }

            const fadeDur = prefersReducedMotion ? 0 : 1.0;
            Object.values(envLayers).forEach(el => { if (el) gsap.killTweensOf(el); });
            if (domainOverride) gsap.killTweensOf(domainOverride);

            if (enable) {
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
                flash.style.cssText = `position:fixed;inset:0;z-index:99997;pointer-events:none;background:${enable ? cfg.flashColor : 'rgba(139,92,246,0.15)'};`;
                document.body.appendChild(flash);
                gsap.to(flash, { opacity: 0, duration: 1.1, ease: 'power2.out', onComplete: () => flash.remove() });

                if (enable && cfg.shake) {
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
                const targetVideo = enable
                    ? cfg.videoSrc
                    : 'https://cdn.pixabay.com/video/2024/02/09/200038-911362498_large.mp4';
                if (source && source.src !== targetVideo) {
                    source.src = targetVideo;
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
    }

    if (domainToggle) {
        domainToggle.addEventListener('click', () => {
            applyDomainExpansion(!domainActive, activeDomain);
        });
    }

    [domainSelect, mobileDomainSelect].forEach(sel => {
        if (!sel) return;
        sel.addEventListener('change', () => {
            activeDomain = sel.value;
            syncDomainSelects(activeDomain);
            if (domainActive) {
                applyDomainExpansion(true, activeDomain);
            }
        });
    });

    // =====================================================================
    // MODULE B: Black Flash Mini-Game
    // =====================================================================
    const bfArena = document.getElementById('bf-arena');
    const bfActionBtn = document.getElementById('bf-action-btn');
    const bfShrinkRing = document.getElementById('bf-shrink-ring');
    const bfSparks = document.getElementById('bf-sparks');
    const bfStreakEl = document.getElementById('bf-streak');
    const bfBestEl = document.getElementById('bf-best');
    const bfSpeedEl = document.getElementById('bf-speed');
    const bfStatusEl = document.getElementById('bf-status');

    let bfRunning = false;
    let bfWaitingNext = false;
    let bfScale = 1;
    let bfStreak = 0;
    let bfBest = 0;
    let bfLastTs = 0;
    let bfRafId = null;
    let bfNextTimer = null;

    try {
        const storedBest = parseInt(localStorage.getItem('jjk-bf-best') || '0', 10);
        if (!Number.isNaN(storedBest) && storedBest > 0) bfBest = storedBest;
    } catch { }

    function updateBfStatsUI() {
        const mult = (1 + bfStreak * 0.14).toFixed(1);
        if (bfStreakEl) bfStreakEl.textContent = String(bfStreak);
        if (bfBestEl) bfBestEl.textContent = String(bfBest);
        if (bfSpeedEl) bfSpeedEl.textContent = `${mult}x`;
    }
    updateBfStatsUI();

    function spawnBlackFlashSparks() {
        if (!bfSparks || prefersReducedMotion) return;
        bfSparks.innerHTML = '';
        const count = 12;
        for (let i = 0; i < count; i++) {
            const spark = document.createElement('div');
            spark.className = 'bf-spark';
            const angle = (360 / count) * i + (Math.random() - 0.5) * 18;
            const dist = 60 + Math.random() * 55;
            spark.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
            bfSparks.appendChild(spark);
            gsap.fromTo(
                spark,
                { opacity: 1, y: 0, scaleY: 0.7 },
                {
                    opacity: 0,
                    y: -dist,
                    scaleY: 1.5,
                    duration: 0.42,
                    ease: 'power3.out',
                    onComplete: () => spark.remove(),
                }
            );
        }
    }

    function stopBfLoop() {
        if (bfRafId !== null) {
            cancelAnimationFrame(bfRafId);
            bfRafId = null;
        }
    }

    function startBfRound() {
        if (!bfShrinkRing) return;
        clearTimeout(bfNextTimer);
        stopBfLoop();
        bfRunning = true;
        bfWaitingNext = false;
        bfScale = 1;
        bfLastTs = 0;
        bfShrinkRing.style.opacity = '1';
        bfShrinkRing.style.transform = 'scale(1)';
        if (bfActionBtn) bfActionBtn.textContent = 'Strike!';
        if (bfStatusEl) bfStatusEl.textContent = 'Strike inside the crimson ring!';

        function step(ts) {
            if (!bfRunning) return;
            if (!bfLastTs) bfLastTs = ts;
            const dt = Math.min(0.05, (ts - bfLastTs) / 1000);
            bfLastTs = ts;

            const speedMult = Math.min(3.2, 1 + bfStreak * 0.14);
            bfScale -= dt * 0.62 * speedMult;

            if (bfScale <= 0.12) {
                bfRunning = false;
                bfShrinkRing.style.opacity = '0';
                bfStreak = 0;
                updateBfStatsUI();
                if (bfActionBtn) bfActionBtn.textContent = 'Retry';
                if (bfStatusEl) bfStatusEl.textContent = 'Too late! Focus and try again.';
                return;
            }

            bfShrinkRing.style.transform = `scale(${bfScale})`;
            bfRafId = requestAnimationFrame(step);
        }

        bfRafId = requestAnimationFrame(step);
    }

    function triggerBfStrike() {
        if (bfWaitingNext) return;
        if (!bfRunning) {
            startBfRound();
            return;
        }

        stopBfLoop();
        bfRunning = false;
        bfShrinkRing.style.opacity = '0';

        // Target ring is 78px vs 240px shrink ring => ideal scale ~0.325
        if (bfScale >= 0.22 && bfScale <= 0.43) {
            bfStreak++;
            if (bfStreak > bfBest) {
                bfBest = bfStreak;
                try { localStorage.setItem('jjk-bf-best', String(bfBest)); } catch { }
            }
            updateBfStatsUI();
            if (bfStatusEl) bfStatusEl.textContent = `BLACK FLASH! Streak ${bfStreak}`;
            if (bfArena) {
                bfArena.classList.add('bf-hit');
                setTimeout(() => bfArena.classList.remove('bf-hit'), 320);
            }
            spawnBlackFlashSparks();

            if (!prefersReducedMotion) {
                gsap.to(document.body, {
                    x: () => (Math.random() - 0.5) * 8,
                    y: () => (Math.random() - 0.5) * 8,
                    duration: 0.04,
                    repeat: 4,
                    yoyo: true,
                    ease: 'none',
                    onComplete: () => gsap.set(document.body, { clearProps: 'x,y' }),
                });
            }

            bfWaitingNext = true;
            if (bfActionBtn) bfActionBtn.textContent = 'Next...';
            bfNextTimer = setTimeout(startBfRound, 450);
        } else {
            bfStreak = 0;
            updateBfStatsUI();
            if (bfActionBtn) bfActionBtn.textContent = 'Retry';
            if (bfStatusEl) bfStatusEl.textContent = bfScale > 0.43 ? 'Too early! Wait for the ring.' : 'Too late! Missed timing.';
        }
    }

    if (bfArena && bfActionBtn) {
        bfActionBtn.addEventListener('click', triggerBfStrike);
        bfArena.addEventListener('click', triggerBfStrike);
        bfArena.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerBfStrike();
            }
        });

        const bfSection = document.getElementById('black-flash-game');
        function pauseBfIfActive() {
            if (!bfRunning) return;
            stopBfLoop();
            bfRunning = false;
            bfShrinkRing.style.opacity = '0';
            bfActionBtn.textContent = 'Start Trial';
        }
        if (bfSection && 'IntersectionObserver' in window) {
            new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) pauseBfIfActive();
                });
            }, { threshold: 0 }).observe(bfSection);
        }
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) pauseBfIfActive();
        });
    }

    // =====================================================================
    // MODULE D: "Which Sorcerer Are You?" Quiz (7 Questions)
    // =====================================================================
    const quizQuestions = [
        {
            q: 'In the middle of a chaotic battle, what is your instinct?',
            options: [
                { text: 'Overwhelm the threat single-handedly with complete confidence', scores: { gojo: 3, todo: 1 } },
                { text: 'Rush straight in to protect anyone still standing', scores: { yuji: 3, yuta: 2 } },
                { text: 'Read the terrain and spring a calculated trap', scores: { megumi: 3, nanami: 2 } },
                { text: 'Push forward on pure grit regardless of the odds', scores: { maki: 3, nobara: 2 } },
            ],
        },
        {
            q: 'Which philosophy resonates most with your sense of justice?',
            options: [
                { text: 'Give people a proper death — no one should die alone', scores: { yuji: 3, yuta: 1 } },
                { text: 'Save only the people my conscience chooses', scores: { megumi: 3 } },
                { text: 'Clock in, finish the job cleanly, protect the young', scores: { nanami: 3 } },
                { text: 'Shatter every outdated rule and stand at the top', scores: { gojo: 2, maki: 3 } },
            ],
        },
        {
            q: 'How would you shape your innate Cursed Technique?',
            options: [
                { text: 'Absolute spatial mastery that makes me untouchable', scores: { gojo: 3 } },
                { text: 'Summons, shadows, or clever positional swaps', scores: { megumi: 2, todo: 3 } },
                { text: 'Precision strikes targeting weak points or the soul', scores: { nanami: 2, nobara: 3 } },
                { text: 'Relentless close-quarters power backed by pure resolve', scores: { yuji: 2, maki: 2, yuta: 2 } },
            ],
        },
        {
            q: 'What fuels your growth when pushed past your limit?',
            options: [
                { text: 'A promise to the people who matter most to me', scores: { yuta: 3, yuji: 2 } },
                { text: 'Unshakeable pride in who I am', scores: { nobara: 3, gojo: 2 } },
                { text: 'Sheer defiance against anyone who doubted me', scores: { maki: 3 } },
                { text: 'Locked-in focus — zero wasted motion', scores: { nanami: 3, megumi: 2 } },
            ],
        },
        {
            q: 'Pick a partner for a Special Grade mission:',
            options: [
                { text: 'My best friend — we move in total sync without speaking', scores: { todo: 3, yuji: 2 } },
                { text: 'Someone calm and reliable who watches my blind spots', scores: { nanami: 2, megumi: 3 } },
                { text: 'I work best solo so nobody gets caught in my crossfire', scores: { gojo: 3, maki: 1 } },
                { text: 'A fierce teammate who matches my energy head-on', scores: { nobara: 3, yuta: 2 } },
            ],
        },
        {
            q: 'A Domain Expansion closes around you. Your first move?',
            options: [
                { text: 'Overwrite it immediately with a stronger Domain', scores: { gojo: 3, yuta: 2 } },
                { text: 'Shatter a gap in the barrier from the outside or edge', scores: { megumi: 3, maki: 2 } },
                { text: 'Wait for a split-second opening and land a Black Flash', scores: { yuji: 3, todo: 2 } },
                { text: 'Analyze the sure-hit rule and strike the caster directly', scores: { nanami: 3, nobara: 2 } },
            ],
        },
        {
            q: 'What matters most once the battle is over?',
            options: [
                { text: 'Raising a new generation stronger than the system itself', scores: { gojo: 3, nanami: 2 } },
                { text: 'Making sure my friends survive to see tomorrow', scores: { yuta: 3, yuji: 2, megumi: 1 } },
                { text: 'Living honestly with zero regrets', scores: { nobara: 3, todo: 2 } },
                { text: 'Leaving the past in ashes and carving my own path', scores: { maki: 3 } },
            ],
        },
    ];

    const quizProfiles = {
        gojo: { name: 'Gojo Satoru', kanji: '無', title: 'The Honored One', color: '#3b82f6', reason: 'You carry overwhelming confidence, big-picture vision, and zero tolerance for stagnant rules.' },
        yuji: { name: 'Itadori Yuji', kanji: '虎', title: 'The Unbreakable Vessel', color: '#f59e0b', reason: 'Fierce empathy drives every punch you throw — you step in front of danger without hesitation.' },
        megumi: { name: 'Fushiguro Megumi', kanji: '影', title: 'Shadow Strategist', color: '#6366f1', reason: 'Measured, tactical, and fiercely loyal to the few you choose to protect.' },
        nobara: { name: 'Kugisaki Nobara', kanji: '釘', title: 'Unapologetic Resonance', color: '#ec4899', reason: 'Bold, sharp, and completely true to yourself even when the odds turn lethal.' },
        nanami: { name: 'Nanami Kento', kanji: '七', title: 'Disciplined Precision', color: '#eab308', reason: 'Grounded and dependable — you cut through chaos with calm precision and quiet care.' },
        yuta: { name: 'Yuta Okkotsu', kanji: '愛', title: 'Boundless Devotion', color: '#38bdf8', reason: 'Gentle at heart yet terrifying when those you love are threatened.' },
        todo: { name: 'Todo Aoi', kanji: '拍', title: '530,000 IQ Tactician', color: '#f97316', reason: 'Loud, intuitive, and brilliant under pressure — you turn chaotic teamwork into an art.' },
        maki: { name: 'Maki Zenin', kanji: '鬼', title: 'Heavenly Defiance', color: '#10b981', reason: 'Forged by grit rather than privilege, you break every limit placed in front of you.' },
    };

    const quizBody = document.getElementById('quiz-body');
    let quizIndex = 0;
    let quizHistory = [];

    function computeQuizWinner() {
        const totals = {};
        Object.keys(quizProfiles).forEach(k => { totals[k] = 0; });
        quizHistory.forEach((optIdx, qIdx) => {
            const opt = quizQuestions[qIdx]?.options[optIdx];
            if (!opt) return;
            Object.entries(opt.scores).forEach(([k, val]) => {
                totals[k] = (totals[k] || 0) + val;
            });
        });
        return Object.entries(totals).sort((a, b) => b[1] - a[1])[0][0];
    }

    function renderQuiz() {
        if (!quizBody) return;
        if (quizIndex >= quizQuestions.length) {
            const winnerKey = computeQuizWinner();
            const profile = quizProfiles[winnerKey];
            quizBody.innerHTML = `
                <div class="text-center py-4">
                    <div class="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center font-heading text-4xl border-2"
                        style="color:${profile.color};border-color:${profile.color};background:rgba(10,10,15,0.8);box-shadow:0 0 28px ${profile.color}33;">
                        ${profile.kanji}
                    </div>
                    <p class="text-[10px] uppercase tracking-[0.3em] font-display mb-1" style="color:${profile.color};">${profile.title}</p>
                    <h3 class="font-heading text-4xl md:text-5xl text-[var(--c-bone)] mb-4">${profile.name}</h3>
                    <p class="text-[var(--c-ash)] text-sm md:text-base max-w-lg mx-auto leading-relaxed mb-8">${profile.reason}</p>
                    <div class="flex flex-wrap justify-center gap-3">
                        <button type="button" id="quiz-share-btn"
                            class="px-6 py-2.5 rounded-full border border-[var(--c-accent)] bg-[var(--c-accent)]/20 hover:bg-[var(--c-accent)]/35 text-xs font-display tracking-[0.18em] uppercase text-[var(--c-bone)] transition-colors">
                            Share / Copy Result
                        </button>
                        <button type="button" id="quiz-restart-btn"
                            class="px-6 py-2.5 rounded-full border border-white/15 hover:border-[var(--c-accent)]/60 text-xs font-display tracking-[0.18em] uppercase text-[var(--c-ash)] hover:text-[var(--c-bone)] transition-colors">
                            Retake Quiz
                        </button>
                    </div>
                </div>
            `;

            const shareBtn = document.getElementById('quiz-share-btn');
            shareBtn?.addEventListener('click', async () => {
                const shareText = `I matched with ${profile.name} (${profile.title}) on The Jujutsu Compendium!`;
                let copied = false;
                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(shareText);
                        copied = true;
                    }
                } catch { }
                if (!copied) {
                    try {
                        const tmp = document.createElement('textarea');
                        tmp.value = shareText;
                        tmp.style.cssText = 'position:fixed;opacity:0;';
                        document.body.appendChild(tmp);
                        tmp.select();
                        copied = document.execCommand('copy');
                        tmp.remove();
                    } catch { }
                }
                shareBtn.textContent = copied ? 'Copied to Clipboard!' : profile.name;
                setTimeout(() => {
                    if (document.body.contains(shareBtn)) shareBtn.textContent = 'Share / Copy Result';
                }, 2200);
            });

            document.getElementById('quiz-restart-btn')?.addEventListener('click', () => {
                quizIndex = 0;
                quizHistory = [];
                renderQuiz();
            });
            return;
        }

        const item = quizQuestions[quizIndex];
        const pct = Math.round(((quizIndex + 1) / quizQuestions.length) * 100);
        quizBody.innerHTML = `
            <div class="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] font-display text-[var(--c-ash)] mb-3">
                <span>Question ${quizIndex + 1} / ${quizQuestions.length}</span>
                <span>${pct}%</span>
            </div>
            <div class="w-full h-1 bg-white/5 rounded-full overflow-hidden mb-6">
                <div class="h-full bg-gradient-to-r from-[var(--c-accent)] to-[var(--c-crimson)] transition-all duration-300" style="width:${pct}%"></div>
            </div>
            <h3 class="font-display text-xl md:text-2xl text-[var(--c-bone)] mb-6 tracking-wide">${item.q}</h3>
            <div class="space-y-3" id="quiz-options"></div>
            ${quizIndex > 0 ? '<button type="button" id="quiz-back-btn" class="mt-6 text-xs font-display tracking-[0.18em] uppercase text-[var(--c-ash)] hover:text-[var(--c-bone)]">← Previous Question</button>' : ''}
        `;

        const optionsWrap = document.getElementById('quiz-options');
        item.options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'quiz-option';
            btn.textContent = opt.text;
            btn.addEventListener('click', () => {
                quizHistory[quizIndex] = idx;
                quizIndex++;
                renderQuiz();
            });
            optionsWrap.appendChild(btn);
        });

        document.getElementById('quiz-back-btn')?.addEventListener('click', () => {
            if (quizIndex > 0) {
                quizIndex--;
                renderQuiz();
            }
        });
    }

    renderQuiz();

    // =====================================================================
    // MODULE E: Versus Mode + Pure Canvas Radar Chart
    // =====================================================================
    const vsSelectA = document.getElementById('vs-select-a');
    const vsSelectB = document.getElementById('vs-select-b');
    const vsCanvas = document.getElementById('vs-radar-canvas');
    const vsSummary = document.getElementById('vs-stats-summary');
    const STAT_KEYS = [
        { key: 'power', label: 'Power' },
        { key: 'speed', label: 'Speed' },
        { key: 'technique', label: 'Technique' },
        { key: 'durability', label: 'Durability' },
        { key: 'intelligence', label: 'Intelligence' },
    ];

    function populateVersusSelects() {
        if (!vsSelectA || !vsSelectB) return;
        roster.forEach(c => {
            const optA = document.createElement('option');
            optA.value = c.id;
            optA.textContent = `${c.name} — ${c.roleLabel}`;
            vsSelectA.appendChild(optA);

            const optB = optA.cloneNode(true);
            vsSelectB.appendChild(optB);
        });
        vsSelectA.value = 'gojo';
        vsSelectB.value = 'sukuna';
    }

    function drawVersusRadar() {
        if (!vsCanvas || !vsSelectA || !vsSelectB) return;
        const fighterA = roster.find(c => c.id === vsSelectA.value) || roster[0];
        const fighterB = roster.find(c => c.id === vsSelectB.value) || roster[4];
        const rCtx = vsCanvas.getContext('2d');
        if (!rCtx) return;

        const size = Math.min(360, Math.max(220, viewportW - 110));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        vsCanvas.width = size * dpr;
        vsCanvas.height = size * dpr;
        vsCanvas.style.width = `${size}px`;
        vsCanvas.style.height = `${size}px`;

        rCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        rCtx.clearRect(0, 0, size, size);

        const cx = size / 2;
        const cy = size / 2 + 6;
        const radius = size * 0.32;
        const count = STAT_KEYS.length;
        const angleStep = (Math.PI * 2) / count;
        const startAngle = -Math.PI / 2;

        // Concentric pentagon rings
        for (let ring = 1; ring <= 5; ring++) {
            const r = (radius * ring) / 5;
            rCtx.beginPath();
            for (let i = 0; i < count; i++) {
                const a = startAngle + i * angleStep;
                const x = cx + Math.cos(a) * r;
                const y = cy + Math.sin(a) * r;
                if (i === 0) rCtx.moveTo(x, y);
                else rCtx.lineTo(x, y);
            }
            rCtx.closePath();
            rCtx.strokeStyle = ring === 5 ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.08)';
            rCtx.lineWidth = 1;
            rCtx.stroke();
        }

        // Axis spokes & labels
        rCtx.font = size < 280 ? '600 9.5px Oswald, sans-serif' : '600 11px Oswald, sans-serif';
        rCtx.fillStyle = '#d4d4d8';
        rCtx.textAlign = 'center';
        rCtx.textBaseline = 'middle';

        STAT_KEYS.forEach((stat, i) => {
            const a = startAngle + i * angleStep;
            const ex = cx + Math.cos(a) * radius;
            const ey = cy + Math.sin(a) * radius;
            rCtx.beginPath();
            rCtx.moveTo(cx, cy);
            rCtx.lineTo(ex, ey);
            rCtx.strokeStyle = 'rgba(255,255,255,0.1)';
            rCtx.stroke();

            const lx = cx + Math.cos(a) * (radius + 20);
            const ly = cy + Math.sin(a) * (radius + 17);
            rCtx.fillText(stat.label.toUpperCase(), lx, ly);
        });

        function drawPolygon(stats, strokeHex, fillRgba) {
            rCtx.beginPath();
            STAT_KEYS.forEach((s, i) => {
                const val = (stats[s.key] || 0) / 100;
                const a = startAngle + i * angleStep;
                const x = cx + Math.cos(a) * radius * val;
                const y = cy + Math.sin(a) * radius * val;
                if (i === 0) rCtx.moveTo(x, y);
                else rCtx.lineTo(x, y);
            });
            rCtx.closePath();
            rCtx.fillStyle = fillRgba;
            rCtx.fill();
            rCtx.strokeStyle = strokeHex;
            rCtx.lineWidth = 2;
            rCtx.stroke();

            rCtx.fillStyle = strokeHex;
            STAT_KEYS.forEach((s, i) => {
                const val = (stats[s.key] || 0) / 100;
                const a = startAngle + i * angleStep;
                const x = cx + Math.cos(a) * radius * val;
                const y = cy + Math.sin(a) * radius * val;
                rCtx.beginPath();
                rCtx.arc(x, y, 3.5, 0, Math.PI * 2);
                rCtx.fill();
            });
        }

        drawPolygon(fighterA.stats, '#a78bfa', 'rgba(139, 92, 246, 0.25)');
        drawPolygon(fighterB.stats, '#ef4444', 'rgba(220, 38, 38, 0.22)');

        if (vsSummary) {
            const totalA = STAT_KEYS.reduce((s, k) => s + fighterA.stats[k.key], 0);
            const totalB = STAT_KEYS.reduce((s, k) => s + fighterB.stats[k.key], 0);
            vsSummary.innerHTML = `
                <div class="flex items-center justify-between text-xs font-display tracking-wider pb-3 border-b border-white/10">
                    <span class="text-[#a78bfa]">${fighterA.name} (${totalA})</span>
                    <span class="text-[var(--c-ash)]">VS</span>
                    <span class="text-[#ef4444]">${fighterB.name} (${totalB})</span>
                </div>
                ${STAT_KEYS.map(s => `
                    <div>
                        <div class="flex justify-between text-[11px] font-display tracking-wider mb-1">
                            <span class="text-[#a78bfa]">${fighterA.stats[s.key]}</span>
                            <span class="text-[var(--c-ash)] uppercase">${s.label}</span>
                            <span class="text-[#ef4444]">${fighterB.stats[s.key]}</span>
                        </div>
                        <div class="grid grid-cols-2 gap-1.5 h-1.5">
                            <div class="bg-white/5 rounded-full overflow-hidden flex justify-end">
                                <div class="h-full bg-[#8b5cf6]" style="width:${fighterA.stats[s.key]}%"></div>
                            </div>
                            <div class="bg-white/5 rounded-full overflow-hidden">
                                <div class="h-full bg-[#dc2626]" style="width:${fighterB.stats[s.key]}%"></div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            `;
        }
    }

    if (vsSelectA && vsSelectB && vsCanvas) {
        populateVersusSelects();
        drawVersusRadar();
        radarRedrawFn = drawVersusRadar;
        vsSelectA.addEventListener('change', drawVersusRadar);
        vsSelectB.addEventListener('change', drawVersusRadar);
    }

    // =====================================================================
    // MODULE F: Spoiler Toggle (Persisted in localStorage)
    // =====================================================================
    const spoilerToggleBtn = document.getElementById('spoiler-toggle');
    const mobileSpoilerToggleBtn = document.getElementById('mobile-spoiler-toggle');
    let spoilersRevealed = false;

    try {
        spoilersRevealed = localStorage.getItem('jjk-spoilers-revealed') === 'true';
    } catch { }

    function applySpoilerState(revealed) {
        spoilersRevealed = revealed;
        document.body.classList.toggle('spoilers-revealed', revealed);
        const label = revealed ? 'Spoilers: Shown' : 'Spoilers: Blur';
        [spoilerToggleBtn, mobileSpoilerToggleBtn].forEach(btn => {
            if (!btn) return;
            btn.textContent = label;
            btn.setAttribute('aria-pressed', revealed ? 'true' : 'false');
        });
        try { localStorage.setItem('jjk-spoilers-revealed', revealed ? 'true' : 'false'); } catch { }
    }

    applySpoilerState(spoilersRevealed);

    [spoilerToggleBtn, mobileSpoilerToggleBtn].forEach(btn => {
        btn?.addEventListener('click', () => applySpoilerState(!spoilersRevealed));
    });

    document.addEventListener('click', (e) => {
        const block = e.target.closest('.spoiler-content');
        if (block && !spoilersRevealed) {
            block.classList.add('revealed');
        }
    });

    document.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('spoiler-content') && !spoilersRevealed) {
            e.preventDefault();
            e.target.classList.add('revealed');
        }
    });

    // =====================================================================
    // MODULE G2: Konami Code Easter Egg (Triggers Unlimited Void)
    // =====================================================================
    const KONAMI_SEQ = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
    let konamiIdx = 0;
    const easterToast = document.getElementById('easter-toast');
    let toastTimer = null;

    function showToast(msg) {
        if (!easterToast) return;
        easterToast.textContent = msg;
        easterToast.classList.add('visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => easterToast.classList.remove('visible'), 3200);
    }

    document.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();
        if (key === KONAMI_SEQ[konamiIdx]) {
            konamiIdx++;
            if (konamiIdx === KONAMI_SEQ.length) {
                konamiIdx = 0;
                applyDomainExpansion(true, 'gojo');
                showToast('領域展開 — Konami Code: Unlimited Void Activated');
            }
        } else {
            konamiIdx = key === KONAMI_SEQ[0] ? 1 : 0;
        }
    });

    // =====================================================================
    // MODULE: Interactive Shibuya Map — Hover, Tap/Click & Keyboard Tooltip
    // =====================================================================
    const mapTooltip = document.getElementById('map-tooltip');
    const mapTooltipTitle = document.getElementById('map-tooltip-title');
    const mapTooltipDesc = document.getElementById('map-tooltip-desc');
    const mapContainer = document.getElementById('shibuya-map-wrap');
    const mapWards = document.querySelectorAll('.map-ward');
    let mapTooltipX = 0, mapTooltipY = 0, mapTooltipTicking = false;
    let pinnedWard = null;

    function positionTooltipAtPoint(clientX, clientY) {
        if (!mapContainer || !mapTooltip) return;
        const rect = mapContainer.getBoundingClientRect();
        const tipW = mapTooltip.offsetWidth || 280;
        const tipH = mapTooltip.offsetHeight || 100;
        let x = clientX - rect.left + 15;
        let y = clientY - rect.top - 10;
        if (x + tipW > rect.width - 8) x = Math.max(8, clientX - rect.left - tipW - 15);
        if (y + tipH > rect.height - 8) y = Math.max(8, rect.height - tipH - 8);
        if (y < 8) y = 8;
        if (x < 8) x = 8;
        mapTooltip.style.left = x + 'px';
        mapTooltip.style.top = y + 'px';
    }

    function showWardTooltip(ward, clientX, clientY) {
        if (!mapTooltip) return;
        if (mapTooltipTitle) mapTooltipTitle.textContent = ward.dataset.title || '';
        if (mapTooltipDesc) mapTooltipDesc.textContent = ward.dataset.desc || '';
        mapWards.forEach(w => w.classList.toggle('active', w === ward));
        mapTooltip.classList.add('visible');

        if (typeof clientX === 'number' && typeof clientY === 'number') {
            positionTooltipAtPoint(clientX, clientY);
        } else {
            const wardRect = ward.getBoundingClientRect();
            positionTooltipAtPoint(wardRect.left + wardRect.width / 2, wardRect.top + wardRect.height / 2);
        }
    }

    function hideWardTooltip() {
        pinnedWard = null;
        mapWards.forEach(w => w.classList.remove('active'));
        mapTooltip?.classList.remove('visible');
    }

    mapWards.forEach(ward => {
        ward.addEventListener('mouseenter', (e) => {
            showWardTooltip(ward, e.clientX, e.clientY);
        });

        ward.addEventListener('mousemove', (e) => {
            if (!mapContainer || !mapTooltip) return;
            mapTooltipX = e.clientX;
            mapTooltipY = e.clientY;
            if (!mapTooltipTicking) {
                mapTooltipTicking = true;
                requestAnimationFrame(() => {
                    positionTooltipAtPoint(mapTooltipX, mapTooltipY);
                    mapTooltipTicking = false;
                });
            }
        });

        ward.addEventListener('mouseleave', () => {
            if (pinnedWard !== ward) {
                hideWardTooltip();
            }
        });

        ward.addEventListener('click', (e) => {
            e.stopPropagation();
            if (pinnedWard === ward) {
                hideWardTooltip();
            } else {
                pinnedWard = ward;
                showWardTooltip(ward, e.clientX || undefined, e.clientY || undefined);
            }
        });

        ward.addEventListener('focus', () => {
            showWardTooltip(ward);
        });

        ward.addEventListener('blur', () => {
            if (pinnedWard !== ward) {
                hideWardTooltip();
            }
        });

        ward.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (pinnedWard === ward) {
                    hideWardTooltip();
                } else {
                    pinnedWard = ward;
                    showWardTooltip(ward);
                }
            } else if (e.key === 'Escape') {
                hideWardTooltip();
            }
        });
    });

    document.addEventListener('click', (e) => {
        if (pinnedWard && mapContainer && !mapContainer.contains(e.target)) {
            hideWardTooltip();
        }
    });

})();
