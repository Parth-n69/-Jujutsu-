import urllib.request, re

req = urllib.request.Request('https://gifdb.com/gojo-domain-expansion', headers={'User-Agent': 'Mozilla/5.0'})
try:
    html = urllib.request.urlopen(req).read().decode('utf-8')
    links = re.findall(r'https://gifdb\.com/images/high/[^\"]+\.gif', html)
    print('Gojo GIFs:', links[:3])
except Exception as e:
    print('Error:', e)

req2 = urllib.request.Request('https://gifdb.com/sukuna', headers={'User-Agent': 'Mozilla/5.0'})
try:
    html2 = urllib.request.urlopen(req2).read().decode('utf-8')
    links2 = re.findall(r'https://gifdb\.com/images/high/[^\"]+\.gif', html2)
    print('Sukuna GIFs:', links2[:3])
except Exception as e:
    print('Error:', e)
