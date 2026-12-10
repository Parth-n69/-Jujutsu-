file_path = r"c:\CodeWithParth\jujutsu-kaisen\index.html"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# The script block starts at 77626 and ends at 108036
START = 77626
END = 108036

new_script = '''<script>
    (function () {
        'use strict';

        // ===== Loading Screen =====
        const loadingFill = document.getElementById('loading-fill');
        const loadingScreen = document.getElementById('loading-screen');
        let loadProgress = 0;
        function simulateLoading() {
            const interval = setInterval(() => {
                loadProgress += Math.random() * 15 + 5;
                if (loadProgress >= 100) {
                    loadProgress = 100; loadingFill.style.width = '100%'; clearInterval(interval);
                    setTimeout(() => { gsap.to(loadingScreen, { opacity: 0, duration: 0.8, ease: 'power2.inOut', onComplete: () => { loadingScreen.style.display = 'none'; initHeroAnimation(); } }); }, 400);
                } else { loadingFill.style.width = loadProgress + '%'; }
            }, 120);
        }
        window.addEventListener('load', simulateLoading);

        // ===== Hero Video Fallback =====
        const heroVideo = document.getElementById('hero-video');
        const heroFallback = document.getElementById('hero-fallback');
        if (heroVideo) {
            const showFallback = () => { heroVideo.style.display = 'none'; if (heroFallback) heroFallback.style.display = 'block'; };
            heroVideo.addEventListener('error', showFallback);
            heroVideo.querySelectorAll('source').forEach(s => s.addEventListener('error', showFallback));
            setTimeout(() => { if (heroVideo.readyState === 0) showFallback(); }, 3000);
        }

        // ===== Custom Cursor =====
        const cursor = document.getElementById('custom-cursor');
        if (cursor && window.innerWidth > 768) {
            let mouseX = 0, mouseY = 0, cursorX = 0, cursorY = 0;
            document.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; });
            (function animCursor() { cursorX += (mouseX-cursorX)*0.15; cursorY += (mouseY-cursorY)*0.15; cursor.style.left=(cursorX-10)+'px'; cursor.style.top=(cursorY-10)+'px'; requestAnimationFrame(animCursor); })();
            document.querySelectorAll('a,button,.char-card,.power-card,.nav-dot,.grade-tier,.clan-crest,.clan-card,.map-ward').forEach(el => { el.addEventListener('mouseenter', () => cursor.classList.add('active')); el.addEventListener('mouseleave', () => cursor.classList.remove('active')); });
        }

        // ===== Scroll Progress =====
        const scrollProgress = document.getElementById('scroll-progress');
        window.addEventListener('scroll', () => { if (scrollProgress) scrollProgress.style.width = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100 + '%'; });

        // ===== Scroll Velocity =====
        let scrollVelocity = 0, lastScrollY = window.scrollY;
        window.addEventListener('scroll', () => { scrollVelocity = window.scrollY - lastScrollY; lastScrollY = window.scrollY; });
        setInterval(() => { scrollVelocity *= 0.9; }, 16);

        // ===== Hero Particle Canvas =====
        const heroCanvas = document.getElementById('hero-canvas');
        const ctx = heroCanvas.getContext('2d');
        let particles = [], animFrameId;
        function resizeCanvas() { heroCanvas.width = window.innerWidth; heroCanvas.height = window.innerHeight; }
        resizeCanvas(); window.addEventListener('resize', resizeCanvas);

        class Particle {
            constructor() { this.reset(); }
            reset() {
                this.x = Math.random() * heroCanvas.width; this.y = Math.random() * heroCanvas.height;
                this.size = Math.random() * 2.5 + 0.5; this.speedX = (Math.random() - 0.5) * 0.8; this.speedY = (Math.random() - 0.5) * 0.8;
                this.opacity = Math.random() * 0.6 + 0.1;
                this.color = document.body.classList.contains('domain-expanded') ? '56, 189, 248' : (Math.random() > 0.5 ? '139, 92, 246' : '220, 38, 38');
                this.life = Math.random() * 200 + 100; this.maxLife = this.life;
            }
            update() { this.x += this.speedX; this.y += this.speedY - (scrollVelocity * 0.15); this.life--; if (this.life <= 0 || this.x < -10 || this.x > heroCanvas.width + 10 || this.y < -10 || this.y > heroCanvas.height + 10) this.reset(); }
            draw() {
                const a = this.opacity * (this.life / this.maxLife), stretch = Math.max(1, Math.abs(scrollVelocity) * 0.03 + 1);
                ctx.save(); ctx.translate(this.x, this.y); ctx.scale(1, stretch);
                ctx.beginPath(); ctx.arc(0, 0, this.size, 0, Math.PI * 2); ctx.fillStyle = `rgba(${this.color}, ${a})`; ctx.fill();
                ctx.beginPath(); ctx.arc(0, 0, this.size * 3, 0, Math.PI * 2); ctx.fillStyle = `rgba(${this.color}, ${a * 0.15})`; ctx.fill();
                ctx.restore();
            }
        }
        function initParticles() { particles = []; const count = Math.min(Math.floor(window.innerWidth / 8), 120); for (let i = 0; i < count; i++) particles.push(new Particle()); }
        function animateParticles() {
            ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
            particles.forEach(p => { p.update(); p.draw(); });
            for (let i = 0; i < particles.length; i++) { for (let j = i+1; j < particles.length; j++) { const dx=particles[i].x-particles[j].x, dy=particles[i].y-particles[j].y, dist=Math.sqrt(dx*dx+dy*dy); if (dist < 100) { ctx.strokeStyle=`rgba(139,92,246,${(1-dist/100)*0.08})`; ctx.lineWidth=0.5; ctx.beginPath(); ctx.moveTo(particles[i].x,particles[i].y); ctx.lineTo(particles[j].x,particles[j].y); ctx.stroke(); } } }
            animFrameId = requestAnimationFrame(animateParticles);
        }
        initParticles(); animateParticles();
        ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', onLeave: () => cancelAnimationFrame(animFrameId), onEnterBack: () => animateParticles() });

        // ===== Shatter Reveal =====
        function initHeroAnimation() {
            const overlay = document.getElementById('shatter-overlay'), heroContent = document.getElementById('hero-content');
            const rows=6, cols=8, pw=100/cols, ph=100/rows, frags=[];
            for (let r=0;r<rows;r++) for (let c=0;c<cols;c++) { const p=document.createElement('div'); p.classList.add('shatter-piece'); p.style.cssText=`width:${pw}%;height:${ph}%;left:${c*pw}%;top:${r*ph}%`; overlay.appendChild(p); frags.push(p); }
            const tl = gsap.timeline();
            tl.to(frags, { duration:1.2,opacity:0,scale:0.5,x:()=>(Math.random()-.5)*300,y:()=>(Math.random()-.5)*300,rotation:()=>(Math.random()-.5)*90,ease:'power3.inOut',stagger:{amount:0.5,from:'center',grid:[rows,cols]},onComplete:()=>overlay.style.display='none' }, 0.3);
            tl.to(heroContent, { opacity:1,duration:0.8,ease:'power2.out' }, 0.8);
            tl.from('#hero-title', { y:50,opacity:0,duration:1,ease:'power3.out' }, 1);
            tl.to('#hero-sub-top', { opacity:1,duration:0.6,ease:'power2.out' }, 1.3);
            tl.to('#hero-sub-bottom', { opacity:1,duration:0.6,ease:'power2.out' }, 1.5);
            tl.to('#scroll-indicator', { opacity:1,duration:0.6,ease:'power2.out' }, 1.8);
            tl.to('#side-nav', { opacity:1,duration:0.6,ease:'power2.out' }, 2);
            tl.to('#top-nav', { opacity:1,duration:0.6,ease:'power2.out' }, 2);
        }

        // ===== Side Nav =====
        const sections=['hero','story','powers','characters','world'], navDots=document.querySelectorAll('.nav-dot');
        sections.forEach((id,i) => { ScrollTrigger.create({ trigger:'#'+id,start:'top center',end:'bottom center',onEnter:()=>navDots.forEach((d,j)=>d.classList.toggle('active',i===j)),onEnterBack:()=>navDots.forEach((d,j)=>d.classList.toggle('active',i===j)) }); });
        navDots.forEach(d => d.addEventListener('click', () => document.getElementById(d.dataset.section)?.scrollIntoView({behavior:'smooth'})));

        // ===== GSAP Reveals =====
        gsap.registerPlugin(ScrollTrigger);
        [{selector:'.story-reveal',y:60,dur:1,delay:0.05},{selector:'.power-reveal',y:50,dur:0.8,delay:0.08},{selector:'.char-reveal',y:40,dur:0.7,delay:0.06,scale:0.95},{selector:'.world-reveal',y:50,dur:0.8,delay:0.06}].forEach(cfg => {
            gsap.utils.toArray(cfg.selector).forEach((el,i) => gsap.from(el, { scrollTrigger:{trigger:el,start:'top 88%',toggleActions:'play none none none'},y:cfg.y,opacity:0,scale:cfg.scale||1,duration:cfg.dur,delay:i*cfg.delay,ease:'power3.out' }));
        });
        gsap.utils.toArray('.timeline-node').forEach(dot => ScrollTrigger.create({ trigger:dot,start:'top 70%',onEnter:()=>dot.classList.add('active') }));
        gsap.utils.toArray('.section-slash').forEach(slash => gsap.from(slash, { scrollTrigger:{trigger:slash,start:'top 90%',toggleActions:'play none none none'},scaleX:0,opacity:0,duration:1,ease:'power3.out' }));

        // ===== Scramble Text =====
        const kanjiChars='呪術廻戦伏魔御厨子無量空処領域展開特級'.split('');
        gsap.utils.toArray('h2').forEach(heading => {
            if (!heading.className.includes('-reveal')) return;
            const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT,null,false), textNodes=[]; let node;
            while(node=walker.nextNode()) { if(node.nodeValue.trim()) textNodes.push(node); }
            const originals=textNodes.map(n=>n.nodeValue);
            ScrollTrigger.create({ trigger:heading,start:'top 85%',once:true, onEnter:() => { let iter=0; const maxIter=15, iv=setInterval(()=>{ textNodes.forEach((n,idx)=>{ const orig=originals[idx]; n.nodeValue=orig.split('').map((char,i)=>{ if(char===' ')return ' '; if(i<(iter/maxIter)*orig.length)return orig[i]; return kanjiChars[Math.floor(Math.random()*kanjiChars.length)]; }).join(''); }); iter++; if(iter>maxIter)clearInterval(iv); },40); } });
        });

        // ===== 3D Tilt =====
        if (typeof VanillaTilt !== 'undefined') VanillaTilt.init(document.querySelectorAll('.char-card'), { max:12,speed:400,glare:true,'max-glare':0.3,scale:1.04 });

        // ===== Power Cards =====
        const blackFlashCard=document.getElementById('card-black-flash'), blackFlashFx=document.getElementById('black-flash-fx');
        if (blackFlashCard && blackFlashFx) { blackFlashCard.addEventListener('mouseenter', () => { gsap.timeline().set(blackFlashFx,{width:0,height:0,opacity:0}).to(blackFlashFx,{width:300,height:300,opacity:0.8,duration:0.15,ease:'power4.out'}).to(blackFlashFx,{width:500,height:500,opacity:0,duration:0.4,ease:'power2.out'}); gsap.to(blackFlashCard,{x:()=>(Math.random()-.5)*6,y:()=>(Math.random()-.5)*6,duration:0.05,repeat:5,yoyo:true,ease:'none',onComplete:()=>gsap.set(blackFlashCard,{x:0,y:0})}); }); }
        const domainCard=document.getElementById('card-domain-expansion'), domainRippleFx=document.getElementById('domain-ripple-fx');
        if (domainCard && domainRippleFx) { domainCard.addEventListener('mouseenter', () => { for(let i=0;i<3;i++){const rip=domainRippleFx.cloneNode(true); rip.removeAttribute('id'); domainCard.appendChild(rip); gsap.timeline().set(rip,{width:0,height:0,opacity:0.6}).to(rip,{width:600,height:600,opacity:0,duration:1.2,delay:i*0.2,ease:'power1.out',onComplete:()=>rip.remove()}); } }); }
        const ceCard=document.getElementById('card-cursed-energy');
        if (ceCard) { ceCard.addEventListener('mouseenter',()=>ceCard.querySelectorAll('.energy-particle').forEach(p=>gsap.to(p,{scale:2,opacity:0.9,duration:0.4}))); ceCard.addEventListener('mouseleave',()=>ceCard.querySelectorAll('.energy-particle').forEach(p=>gsap.to(p,{scale:1,opacity:0.6,duration:0.4}))); }

        // ===== Unified Modal System =====
        const charModal=document.getElementById('char-modal');
        const modalBackdropEl=document.getElementById('modal-backdrop');
        const modalContentEl=document.getElementById('modal-content');
        const mName=document.getElementById('modal-name'), mGrade=document.getElementById('modal-grade'), mDesc=document.getElementById('modal-desc');
        const mTechnique=document.getElementById('modal-technique'), mDomain=document.getElementById('modal-domain');
        const mQuote=document.getElementById('modal-quote'), mQuoteBlock=document.getElementById('modal-quote-block'), mAccentBar=document.getElementById('modal-accent-bar');

        function openModal(data) {
            if (!charModal || !mName) return;
            mName.textContent=data.name; mGrade.textContent=data.grade; mGrade.style.color=data.color||'#8b5cf6';
            mDesc.textContent=data.desc; mTechnique.textContent=data.technique;
            const domainLabel=mDomain?mDomain.previousElementSibling:null;
            if(domainLabel) domainLabel.textContent=data.domainLabel||'Domain Expansion';
            mDomain.textContent=data.domain;
            if(mQuoteBlock){ if(data.quote){mQuoteBlock.style.display='block';mQuoteBlock.style.borderColor=data.color||'#8b5cf6';if(mQuote)mQuote.innerHTML=data.quote;}else{mQuoteBlock.style.display='none';} }
            if(mAccentBar) mAccentBar.style.background=`linear-gradient(90deg, ${data.color||'#8b5cf6'}, transparent)`;
            charModal.classList.add('active'); document.body.style.overflow='hidden';
            if(modalContentEl) gsap.from(modalContentEl,{y:60,scale:0.95,duration:0.5,ease:'power3.out'});
        }
        function closeModal() {
            if(!charModal)return;
            if(modalContentEl){gsap.to(modalContentEl,{y:40,opacity:0,duration:0.3,ease:'power2.in',onComplete:()=>{charModal.classList.remove('active');document.body.style.overflow='';gsap.set(modalContentEl,{y:0,opacity:1});}});}
            else{charModal.classList.remove('active');document.body.style.overflow='';}
        }
        document.querySelectorAll('.char-card').forEach(card => card.addEventListener('click', () => openModal({ name:card.dataset.name,grade:card.dataset.grade,color:card.dataset.color,desc:card.dataset.desc,technique:card.dataset.technique,domainLabel:'Domain Expansion',domain:card.dataset.domain,quote:card.dataset.quote })));
        document.querySelectorAll('.clan-card').forEach(card => card.addEventListener('click', () => openModal({ name:card.dataset.clan,grade:'Big Three Sorcerer Families',color:card.dataset.color||'#8b5cf6',desc:card.dataset.desc,technique:card.dataset.technique,domainLabel:'Key Members',domain:card.dataset.members,quote:null })));
        document.getElementById('modal-close')?.addEventListener('click', closeModal);
        modalBackdropEl?.addEventListener('click', closeModal);
        document.addEventListener('keydown', e=>{ if(e.key==='Escape'&&charModal?.classList.contains('active'))closeModal(); });

        // ===== Audio Engine =====
        const audioToggle=document.getElementById('audio-toggle'), bgAudio=document.getElementById('bg-audio');
        let audioPlaying=false;
        if(audioToggle&&bgAudio){ audioToggle.addEventListener('click',()=>{ if(audioPlaying){bgAudio.pause();audioToggle.classList.remove('playing');audioPlaying=false;}else{bgAudio.volume=0.3;bgAudio.play().then(()=>{audioToggle.classList.add('playing');audioPlaying=true;}).catch(()=>{audioToggle.style.borderColor='rgba(220,38,38,0.5)';setTimeout(()=>audioToggle.style.borderColor='',1500);});} }); }

        // ===== Domain Expansion Toggle =====
        const domainToggleBtn=document.getElementById('domain-toggle');
        let domainActive=false;
        if(domainToggleBtn){ domainToggleBtn.addEventListener('click',()=>{
            domainActive=!domainActive; document.body.classList.toggle('domain-expanded',domainActive); domainToggleBtn.classList.toggle('active',domainActive);
            domainToggleBtn.textContent=domainActive?'無量空処':'領域展開';
            const flash=document.createElement('div'); flash.style.cssText=`position:fixed;inset:0;z-index:99997;pointer-events:none;background:${domainActive?'rgba(56,189,248,0.12)':'rgba(139,92,246,0.12)'}`;
            document.body.appendChild(flash); gsap.to(flash,{opacity:0,duration:0.8,ease:'power2.out',onComplete:()=>flash.remove()});
            initParticles();
            if(heroVideo){const newSrc=domainActive?'assets/jjk_malevolent_shrine.mp4':'assets/jjk_hero_loop.mp4';const source=heroVideo.querySelector('source');if(source){source.src=newSrc;heroVideo.load();heroVideo.play().catch(()=>{if(heroFallback){heroVideo.style.display='none';heroFallback.style.display='block';}});}}
        }); }

        // ===== Parallax Hero =====
        window.addEventListener('scroll', () => { if (window.scrollY < window.innerHeight) { const vid=document.querySelector('.hero-video-wrap'); if(vid)vid.style.transform=`translateY(${window.scrollY*0.2}px)`; } });

    })();
    </script>
</body>
</html>'''

# Build new content
new_content = content[:START] + new_script

with open(file_path, "w", encoding="utf-8") as f:
    f.write(new_content)

print(f"Done. File size: {len(new_content)} bytes, lines: {new_content.count(chr(10))}")
