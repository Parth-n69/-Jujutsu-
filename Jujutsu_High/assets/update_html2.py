import re

file_path = r"c:\CodeWithParth\jujutsu-kaisen\index.html"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update .domain-expanded css
old_domain_css = """        /* Domain Expansion Mode */
        .domain-expanded {
            --c-void: #0f0505;
            --c-abyss: #140808;
            --c-charcoal: #2e1a1a;
            --c-slate: #3e1616;
            --c-purple: #dc2626;
            --c-purple-deep: #991b1b;
            --c-purple-glow: #ef4444;
            --c-accent: #dc2626;
            --c-accent-glow: #ef4444;
            --domain-active: 1;
        }"""
new_domain_css = """        /* Domain Expansion Mode (Unlimited Void) */
        .domain-expanded {
            --c-void: #020617;
            --c-abyss: #0f172a;
            --c-charcoal: #1e293b;
            --c-slate: #334155;
            --c-purple: #38bdf8;
            --c-purple-deep: #0284c7;
            --c-purple-glow: #7dd3fc;
            --c-accent: #38bdf8;
            --c-accent-glow: #7dd3fc;
            --c-crimson: #ffffff;
            --c-crimson-deep: #e2e8f0;
            --c-crimson-glow: #ffffff;
            --domain-active: 1;
        }"""
content = content.replace(old_domain_css, new_domain_css)

# 2. Fix audio src
old_audio = """<source src="assets/jjk_ambient_ost.mp3" type="audio/mpeg">"""
new_audio = """<source src="https://cdn.pixabay.com/download/audio/2022/01/21/audio_17da86b530.mp3?filename=dark-ambient-12612.mp3" type="audio/mpeg">"""
content = content.replace(old_audio, new_audio)

# 3. Jujutsu World description & image map replacing SVG
old_map_section = """            <!-- ============ INTERACTIVE SHIBUYA MAP ============ -->
            <div class="mb-24">
                <h3 class="font-display text-2xl md:text-3xl tracking-wider text-center text-[var(--c-bone)] mb-4 world-reveal">SHIBUYA INCIDENT — BATTLE MAP</h3>
                <p class="text-[var(--c-ash)] text-sm text-center max-w-lg mx-auto mb-10 world-reveal">Hover over each ward to see which battles unfolded during the October 31st catastrophe.</p>

                <div class="relative max-w-3xl mx-auto world-reveal shibuya-map">"""
# I need to replace the entire map SVG with an image.
# It's easier to use a regex to replace everything from <!-- ============ INTERACTIVE SHIBUYA MAP ============ --> up to <!-- ============ BIG THREE FAMILIES ============ -->
new_map_section = """            <!-- ============ WHAT IS THE JUJUTSU WORLD ============ -->
            <div class="mb-24 text-center max-w-3xl mx-auto world-reveal">
                <h3 class="font-display text-2xl md:text-3xl tracking-wider text-[var(--c-bone)] mb-6">WHAT IS THE JUJUTSU WORLD?</h3>
                <p class="text-[var(--c-ash)] text-sm md:text-base leading-relaxed">
                    The Jujutsu World is a hidden society of sorcerers operating in the shadows of modern Japan. Their solemn duty is to exorcise <strong>Curses</strong> — grotesque, monstrous manifestations of cursed energy born from humanity's negative emotions. The society is strictly governed by Jujutsu Headquarters and dominated by the Big Three Sorcerer Families, operating primarily out of the Tokyo and Kyoto Jujutsu High schools.
                </p>
            </div>

            <!-- ============ SHIBUYA INCIDENT MAP ============ -->
            <div class="mb-24">
                <h3 class="font-display text-2xl md:text-3xl tracking-wider text-center text-[var(--c-bone)] mb-4 world-reveal">SHIBUYA INCIDENT — BATTLE MAP</h3>
                <p class="text-[var(--c-ash)] text-sm text-center max-w-lg mx-auto mb-10 world-reveal">The devastating catastrophe of October 31st that irrevocably fractured the jujutsu world.</p>

                <div class="relative max-w-4xl mx-auto world-reveal rounded-2xl overflow-hidden border border-[var(--c-accent)]/20 shadow-[0_0_40px_rgba(139,92,246,0.15)] group">
                    <!-- Real MAPPA anime still of Shibuya -->
                    <img src="https://i.pinimg.com/736x/8f/c9/00/8fc90013d5deee4a7541f53139b4f655.jpg" alt="Shibuya Incident Anime Map" class="w-full h-auto object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out">
                    <div class="absolute inset-0 bg-gradient-to-t from-[var(--c-void)] via-transparent to-transparent opacity-80 pointer-events-none"></div>
                </div>
            </div>

            <!-- ============ BIG THREE FAMILIES ============ -->"""

content = re.sub(r'<!-- ============ INTERACTIVE SHIBUYA MAP ============ -->.*?<!-- ============ BIG THREE FAMILIES ============ -->', new_map_section, content, flags=re.DOTALL)

# 4. Big Three Clans - add data attributes and cursor
old_gojo = '<div class="bg-[var(--c-abyss)]/80 border border-[#3b82f6]/10 rounded-2xl p-8 text-center world-reveal group hover:border-[#3b82f6]/30 transition-all duration-500">'
new_gojo = '<div class="bg-[var(--c-abyss)]/80 border border-[#3b82f6]/10 rounded-2xl p-8 text-center world-reveal group hover:border-[#3b82f6]/30 transition-all duration-500 cursor-pointer clan-card" data-clan="Gojo Clan" data-technique="Limitless & Six Eyes" data-members="Satoru Gojo (Current Head)" data-desc="The Gojo clan is one of the Big Three Sorcerer Families, descended from Michizane Sugawara. They hold immense political power, almost entirely due to the existence of Satoru Gojo, the first in 400 years to inherit both the Limitless and the Six Eyes.">'
content = content.replace(old_gojo, new_gojo)

old_zenin = '<div class="bg-[var(--c-abyss)]/80 border border-[#6366f1]/10 rounded-2xl p-8 text-center world-reveal group hover:border-[#6366f1]/30 transition-all duration-500">'
new_zenin = '<div class="bg-[var(--c-abyss)]/80 border border-[#6366f1]/10 rounded-2xl p-8 text-center world-reveal group hover:border-[#6366f1]/30 transition-all duration-500 cursor-pointer clan-card" data-clan="Zenin Clan" data-technique="Ten Shadows Technique, Projection Sorcery" data-members="Megumi Fushiguro, Maki Zenin, Mai Zenin, Naobito Zenin" data-desc="A ruthless family obsessed with cursed technique supremacy. They rigidly value power and inherited techniques above all else, often ostracizing or abusing members who lack cursed energy (like Maki) or powerful innate techniques.">'
content = content.replace(old_zenin, new_zenin)

old_kamo = '<div class="bg-[var(--c-abyss)]/80 border border-[var(--c-crimson)]/10 rounded-2xl p-8 text-center world-reveal group hover:border-[var(--c-crimson)]/30 transition-all duration-500">'
new_kamo = '<div class="bg-[var(--c-abyss)]/80 border border-[var(--c-crimson)]/10 rounded-2xl p-8 text-center world-reveal group hover:border-[var(--c-crimson)]/30 transition-all duration-500 cursor-pointer clan-card" data-clan="Kamo Clan" data-technique="Blood Manipulation" data-members="Noritoshi Kamo (Student), Noritoshi Kamo (Ancestor), Choso" data-desc="Masters of Blood Manipulation, the Kamo control their blood as a weapon. They value bloodlines deeply. Their history is heavily stained by the evil sorcerer Noritoshi Kamo from the Meiji Era, who created the Cursed Womb: Death Paintings.">'
content = content.replace(old_kamo, new_kamo)

# 5. Add JS logic for Audio, Domain Toggle, and Clan Modals
js_logic = """
        // =====================================================================
        // MODULE: Interactive Audio & Domain Toggle & Clan Modals
        // =====================================================================
        const audioBtn = document.getElementById('audio-toggle');
        const bgAudio = document.getElementById('bg-audio');
        if(audioBtn && bgAudio) {
            audioBtn.addEventListener('click', () => {
                if (bgAudio.paused) {
                    bgAudio.volume = 0.4;
                    bgAudio.play();
                    audioBtn.classList.add('playing');
                } else {
                    bgAudio.pause();
                    audioBtn.classList.remove('playing');
                }
            });
        }

        const domainToggle = document.getElementById('domain-toggle');
        if (domainToggle) {
            domainToggle.addEventListener('click', () => {
                document.body.classList.toggle('domain-expanded');
                domainToggle.classList.toggle('active');
                if (document.body.classList.contains('domain-expanded')) {
                    domainToggle.innerHTML = '無量空処 (Unlimited Void)';
                } else {
                    domainToggle.innerHTML = '領域展開 (Domain Expansion)';
                }
            });
        }

        // Reuse char-modal for clans
        const charModal = document.getElementById('char-modal');
        const modalBackdrop = document.getElementById('modal-backdrop');
        const modalClose = document.getElementById('modal-close');
        
        const modalGrade = document.getElementById('modal-grade');
        const modalName = document.getElementById('modal-name');
        const modalDesc = document.getElementById('modal-desc');
        const modalTechnique = document.getElementById('modal-technique');
        const modalDomain = document.getElementById('modal-domain');
        const modalQuoteBlock = document.getElementById('modal-quote-block');
        const modalAccentBar = document.getElementById('modal-accent-bar');
        
        document.querySelectorAll('.clan-card').forEach(card => {
            card.addEventListener('click', () => {
                modalName.innerText = card.dataset.clan;
                modalGrade.innerText = 'The Big Three Families';
                modalDesc.innerText = card.dataset.desc;
                modalTechnique.innerText = card.dataset.technique;
                
                // Change "Domain Expansion" label to "Key Members" for clans
                modalDomain.previousElementSibling.innerText = 'Key Members';
                modalDomain.innerText = card.dataset.members;
                
                modalQuoteBlock.style.display = 'none'; // hide quote for clans
                
                let color = '#8b5cf6';
                if(card.dataset.clan.includes('Gojo')) color = '#3b82f6';
                if(card.dataset.clan.includes('Zenin')) color = '#6366f1';
                if(card.dataset.clan.includes('Kamo')) color = '#dc2626';
                
                modalAccentBar.style.background = color;
                charModal.classList.add('active');
            });
        });
        
        // Character card click logic (if not already handled, or just append)
        document.querySelectorAll('.char-card').forEach(card => {
            card.addEventListener('click', () => {
                modalName.innerText = card.dataset.name;
                modalGrade.innerText = card.dataset.grade;
                modalDesc.innerText = card.dataset.desc;
                modalTechnique.innerText = card.dataset.technique;
                
                modalDomain.previousElementSibling.innerText = 'Domain Expansion';
                modalDomain.innerText = card.dataset.domain;
                
                modalQuoteBlock.style.display = 'block';
                document.getElementById('modal-quote').innerText = card.dataset.quote;
                
                modalAccentBar.style.background = card.dataset.color || '#8b5cf6';
                charModal.classList.add('active');
            });
        });

        if (modalClose && modalBackdrop) {
            const closeModal = () => charModal.classList.remove('active');
            modalClose.addEventListener('click', closeModal);
            modalBackdrop.addEventListener('click', closeModal);
        }
"""
content = content.replace('// MODULE: Custom Cursor (Desktop)', js_logic + '\n        // =====================================================================\n        // MODULE: Custom Cursor (Desktop)')

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)
print("Updated successfully")
