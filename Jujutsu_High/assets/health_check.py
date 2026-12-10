f = open(r"c:\CodeWithParth\jujutsu-kaisen\index.html", "r", encoding="utf-8")
c = f.read()
f.close()

checks = {
    "Loading screen": "loading-screen" in c,
    "Hero canvas": "hero-canvas" in c,
    "Shatter overlay": "shatter-overlay" in c,
    "Audio toggle": "audio-toggle" in c,
    "Domain toggle": "domain-toggle" in c,
    "Char modal": "char-modal" in c,
    "Clan cards": "clan-card" in c,
    "Wiki images": "wikia.nocookie" in c,
    "GSAP CDN": "gsap.min.js" in c,
    "ScrollTrigger CDN": "ScrollTrigger.min.js" in c,
    "VanillaTilt CDN": "vanilla-tilt" in c,
    "Domain Expanded CSS": "domain-expanded" in c,
    "openModal fn": "function openModal" in c,
    "closeModal fn": "function closeModal" in c,
    "initParticles fn": "function initParticles" in c,
    "Single IIFE close": c.count("})();") == 1,
    "No duplicate charModal": c.count("const charModal") == 1,
    "No duplicate domainToggle": c.count("const domainToggleBtn") == 1,
    "No duplicate bgAudio": c.count("const bgAudio") == 1,
    "No duplicate scrollVelocity": c.count("let scrollVelocity") == 1,
}

print("=== SITE HEALTH CHECK ===")
all_pass = True
for k, v in checks.items():
    status = "OK" if v else "FAIL"
    if not v:
        all_pass = False
    print("  [" + status + "] " + k)

print("")
if all_pass:
    print("All checks passed! Site is ready.")
else:
    print("Some checks failed - review needed.")
print("File: " + str(len(c)) + " bytes, " + str(len(c.splitlines())) + " lines")
