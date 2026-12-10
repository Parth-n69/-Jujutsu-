import urllib.request
import re

url1 = 'https://tenor.com/view/satoru-gojo-domain-expansion-infinite-void-unlimited-void-gif-20536484'
url2 = 'https://tenor.com/search/sukuna-malevolent-shrine-gifs'

html1 = urllib.request.urlopen(url1).read().decode('utf-8')
match1 = re.search(r'content="(https://media\.tenor\.com/[^"]+\.gif)"', html1)
if match1:
    print('Gojo:', match1.group(1))

html2 = urllib.request.urlopen(url2).read().decode('utf-8')
match2 = re.search(r'src="(https://media\.tenor\.com/[^"]+\.gif)"', html2)
if match2:
    print('Sukuna:', match2.group(1))
