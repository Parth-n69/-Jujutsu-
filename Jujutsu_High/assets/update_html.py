import re

file_path = r"c:\CodeWithParth\jujutsu-kaisen\index.html"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Add Vanilla Tilt to head
tilt_cdn = '<script src="https://cdnjs.cloudflare.com/ajax/libs/vanilla-tilt/1.8.1/vanilla-tilt.min.js"></script>'
content = content.replace('</head>', f'    {tilt_cdn}\n</head>')

# 2. Update Image URLs
image_map = {
    'assets/real_gojo_hollow_purple.jpg': 'https://i.pinimg.com/736x/8a/8b/56/8a8b5606d9a9f99e3f17d3d2be58c704.jpg',
    'assets/real_yuji_black_flash.jpg': 'https://i.pinimg.com/736x/91/3c/6e/913c6e4efbe239a149dffedebfcab035.jpg',
    'assets/real_megumi_mahoraga.jpg': 'https://i.pinimg.com/736x/55/7c/49/557c49b01e7cd18f50684f8ee279a544.jpg',
    'assets/real_nobara_resonance.jpg': 'https://i.pinimg.com/736x/9f/8e/31/9f8e312e09641775fcdbc9c3bba3f044.jpg',
    'assets/real_sukuna_malevolent_shrine.jpg': 'https://i.pinimg.com/736x/32/7a/b7/327ab7815cf137fc3db3e617937402c4.jpg',
    'assets/real_mahito_idle_transfiguration.jpg': 'https://i.pinimg.com/736x/b6/c9/78/b6c9780f2d80d297d27f818cc6c9540b.jpg'
}
for old, new_url in image_map.items():
    content = content.replace(old, new_url)

# 3. Add scroll speed to canvas
scroll_logic = """
        // =====================================================================
        // MODULE: Scroll Velocity
        // =====================================================================
        let scrollVelocity = 0;
        let lastScrollY = window.scrollY;
        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;
            scrollVelocity = currentScrollY - lastScrollY;
            lastScrollY = currentScrollY;
        });
        
        // Decay velocity
        setInterval(() => {
            scrollVelocity *= 0.9;
        }, 16);
"""
# Insert before canvas module
content = content.replace('// MODULE: Hero Particle Canvas', scroll_logic + '\n        // =====================================================================\n        // MODULE: Hero Particle Canvas')

# Update particle update function
old_update = """            update() {
                this.x += this.speedX; this.y += this.speedY; this.life--;
                if (this.life <= 0 || this.x < -10 || this.x > heroCanvas.width + 10 || this.y < -10 || this.y > heroCanvas.height + 10) this.reset();
            }"""
new_update = """            update() {
                this.x += this.speedX; 
                this.y += this.speedY - (scrollVelocity * 0.15); // Velocity interaction
                this.life--;
                if (this.life <= 0 || this.x < -10 || this.x > heroCanvas.width + 10 || this.y < -10 || this.y > heroCanvas.height + 10) this.reset();
            }"""
content = content.replace(old_update, new_update)

old_draw = """                const a = this.opacity * (this.life / this.maxLife);
                ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${this.color}, ${a})`; ctx.fill();
                ctx.beginPath(); ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${this.color}, ${a * 0.15})`; ctx.fill();"""
new_draw = """                const a = this.opacity * (this.life / this.maxLife);
                const stretch = Math.max(1, Math.abs(scrollVelocity) * 0.03 + 1);
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.scale(1, stretch);
                ctx.beginPath(); ctx.arc(0, 0, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${this.color}, ${a})`; ctx.fill();
                ctx.beginPath(); ctx.arc(0, 0, this.size * 3, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${this.color}, ${a * 0.15})`; ctx.fill();
                ctx.restore();"""
content = content.replace(old_draw, new_draw)

# 4. Add Scramble Text and Vanilla Tilt initialization
new_modules = """
        // =====================================================================
        // MODULE: Scramble Text Effect (ScrollTrigger)
        // =====================================================================
        const kanjiChars = '呪術廻戦伏魔御厨子無量空処領域展開特級'.split('');
        gsap.utils.toArray('h2').forEach(heading => {
            if (!heading.className.includes('-reveal')) return;
            const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT, null, false);
            const textNodes = [];
            let node;
            while(node = walker.nextNode()) {
                if(node.nodeValue.trim() !== '') textNodes.push(node);
            }
            const originals = textNodes.map(n => n.nodeValue);
            ScrollTrigger.create({
                trigger: heading, start: 'top 85%', once: true,
                onEnter: () => {
                    let iter = 0; const maxIter = 15;
                    const interval = setInterval(() => {
                        textNodes.forEach((n, idx) => {
                            const orig = originals[idx];
                            n.nodeValue = orig.split('').map((char, i) => {
                                if (char === ' ') return ' ';
                                if (i < (iter / maxIter) * orig.length) return orig[i];
                                return kanjiChars[Math.floor(Math.random() * kanjiChars.length)];
                            }).join('');
                        });
                        iter++;
                        if (iter > maxIter) clearInterval(interval);
                    }, 40);
                }
            });
        });

        // =====================================================================
        // MODULE: 3D Tilt Effect
        // =====================================================================
        if (typeof VanillaTilt !== 'undefined') {
            VanillaTilt.init(document.querySelectorAll(".char-card"), {
                max: 15,
                speed: 400,
                glare: true,
                "max-glare": 0.4,
                scale: 1.05
            });
            // Remove CSS hover transform since Vanilla Tilt handles it
            document.querySelectorAll(".char-card").forEach(c => {
                c.style.transition = 'none';
            });
        }
"""
content = content.replace('// =====================================================================\n        // MODULE: Power Card Micro-Animations', new_modules + '\n        // =====================================================================\n        // MODULE: Power Card Micro-Animations')

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)
print("Updated successfully")
