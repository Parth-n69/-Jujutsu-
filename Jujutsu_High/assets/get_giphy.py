import urllib.request, re

def get_giphy(query):
    try:
        url = 'https://giphy.com/search/' + query.replace(' ', '-')
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        html = urllib.request.urlopen(req).read().decode('utf-8')
        matches = re.findall(r'https://media[0-9]\.giphy\.com/media/[a-zA-Z0-9]+/giphy\.gif', html)
        if matches: return matches[0]
    except Exception as e:
        return str(e)
    return "None"

print("Gojo:", get_giphy("gojo domain expansion"))
print("Sukuna:", get_giphy("sukuna domain expansion"))
