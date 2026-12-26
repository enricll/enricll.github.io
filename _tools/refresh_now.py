"""Run before Jekyll. Optional LASTFM_API_KEY and playwright + chromium for HLTB."""
import json, os, re
from pathlib import Path
from datetime import datetime
from urllib.request import Request, urlopen
from urllib.parse import urlencode, urljoin, urlsplit
from xml.etree import ElementTree

path = Path(__file__).resolve().parents[1] / '_data' / 'now.json'

def fetch(url):
    with urlopen(Request(url, headers={'User-Agent':'enricllonch.com/now'}), timeout=15) as result:
        return result.read(2000000)

def film():
    for item in ElementTree.fromstring(fetch('https://letterboxd.com/enric/rss/')).iter('item'):
        name = item.findtext('{*}filmTitle')
        date = item.findtext('{*}watchedDate')
        if name and date and '/film/' in item.findtext('link',''):
            return name, datetime.fromisoformat(date).strftime('%d.%m.%Y'), item.findtext('link')
    raise ValueError()

def album():
    params = urlencode(dict(method='user.gettopalbums',user='enricll',period='7day',limit=1,format='json',
                            api_key=os.environ['LASTFM_API_KEY']))
    top = json.loads(fetch('https://ws.audioscrobbler.com/2.0/?'+params))['topalbums']['album'][0]
    return top['name'], top['artist']['name'], top['url']

def game():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(locale='en-US')
        page.goto('https://howlongtobeat.com/user/diaugupul', wait_until='domcontentloaded')
        section = page.get_by_text('Recently Completed',exact=True).first
        section.wait_for(timeout=15000)
        link = section.locator('xpath=following::a[contains(@href,"/game/") and normalize-space(.)!=""][1]')
        name = link.inner_text().strip()
        url = urljoin(page.url,link.get_attribute('href'))
        recent = page.locator('body').inner_text().split('Recently Completed',1)[1]
        date = re.search(r'([A-Z][a-z]+ \d+)(?:st|nd|rd|th)?, (\d{4})',recent.split(name,1)[1][:120])
        return name, datetime.strptime(' '.join(date.groups()),'%B %d %Y').strftime('%d.%m.%Y'), url

def refresh():
    items = json.loads(path.read_text('utf8'))
    sources = {'album':(album,'www.last.fm'),'film':(film,'letterboxd.com'),'game':(game,'howlongtobeat.com')}
    for row in items:
        kind = row['kind']
        read, host = sources[kind]
        try:
            title, detail, url = read()
            if not title or not detail or not url.startswith('https://'+host+'/') or urlsplit(url).hostname != host:
                raise ValueError()
            if kind != 'album' and datetime.strptime(detail,'%d.%m.%Y') < datetime.strptime(row['detail'],'%d.%m.%Y'):
                continue
            row.update(title=title,detail=detail,url=url)
            if kind == 'album':
                row['label'] = 'Disc més escoltat · 7 dies'
        except Exception as error:
            print(kind, type(error).__name__, '— es conserva el valor anterior')
    if items != json.loads(path.read_text('utf8')):
        tmp = path.with_suffix('.tmp')
        tmp.write_text(json.dumps(items,ensure_ascii=False,indent=2)+'\n','utf8')
        tmp.replace(path)

if __name__ == '__main__':
    refresh()
