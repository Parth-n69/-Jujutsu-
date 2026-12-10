import urllib.request
import re

urls = {
    "Gojo": "https://moewalls.com/anime/gojo-satoru-unlimited-void-jujutsu-kaisen-live-wallpaper/",
    "Sukuna": "https://moewalls.com/anime/sukuna-malevolent-shrine-live-wallpaper/"
}

req_headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}

for name, url in urls.items():
    try:
        req = urllib.request.Request(url, headers=req_headers)
        html = urllib.request.urlopen(req).read().decode('utf-8')
        matches = re.findall(r'https://[^"]+\.mp4', html)
        if matches:
            print(f"{name}: {matches[0]}")
        else:
            print(f"{name}: No MP4 found")
    except Exception as e:
        print(f"{name}: Error {e}")
