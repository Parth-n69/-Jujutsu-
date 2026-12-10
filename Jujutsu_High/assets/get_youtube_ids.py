import urllib.request, urllib.parse, re

def search_yt(query):
    req = urllib.request.Request('https://html.duckduckgo.com/html/?q=' + urllib.parse.quote('site:youtube.com ' + query), headers={'User-Agent': 'Mozilla/5.0'})
    try:
        html = urllib.request.urlopen(req).read().decode('utf-8')
        links = re.findall(r'href="(https://www\.youtube\.com/watch\?v=[a-zA-Z0-9_-]+)"', html)
        return links[:2]
    except Exception as e:
        return str(e)

print("Gojo:", search_yt("Gojo domain expansion loop live wallpaper"))
print("Sukuna:", search_yt("Sukuna Malevolent Shrine domain expansion loop live wallpaper"))
