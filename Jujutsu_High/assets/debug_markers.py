file_path = r"c:\CodeWithParth\jujutsu-kaisen\index.html"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# Find IIFE start and end to replace only the script body
iife_start = content.find('(function () {\n        \'use strict\';')
if iife_start == -1:
    iife_start = content.find("(function () {\r\n        'use strict';")
print(f"IIFE start: {iife_start}")

# Find the closing of the IIFE
iife_end = content.rfind('    })();\n    </script>')
if iife_end == -1:
    iife_end = content.rfind('    })();\r\n    </script>')
print(f"IIFE end: {iife_end}")

if iife_start == -1 or iife_end == -1:
    # fallback: cut at <script> block
    sc_open = content.rfind('<script>\n    (function')
    if sc_open == -1:
        sc_open = content.rfind('<script>\r\n    (function')
    sc_close = content.rfind('</script>\n</body>')
    if sc_close == -1:
        sc_close = content.rfind('</script>\r\n</body>')
    print(f"Fallback - script open: {sc_open}, close: {sc_close}")
    iife_start = sc_open
    iife_end = sc_close + len('</script>')
else:
    # Include surrounding tags
    sc_open_tag = content.rfind('<script>', 0, iife_start)
    iife_start = sc_open_tag
    iife_end = iife_end + len('    })();\n    </script>')
    # Try \r\n version too
    if iife_end == iife_start:
        iife_end = content.rfind('    })();\r\n    </script>') + len('    })();\r\n    </script>')

print(f"Final range: {iife_start} to {iife_end}")
print(repr(content[iife_start:iife_start+30]))
print(repr(content[iife_end-30:iife_end]))
