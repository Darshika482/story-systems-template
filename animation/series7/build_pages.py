#!/usr/bin/env python3
"""Season 7 pages. Reads series7/packages.json and rewrites two pages from it:
  captions.html          the caption cards of the cases that are ready to post, newest season first
  series2/casebook.html  the answers to every case
Run it from the animation folder after changing packages.json."""
import html, json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
P = json.load(open(os.path.join(HERE, 'packages.json'))); TAGS = P['hashtags']; FIRST = 242; TIMES = P['posting']
e = lambda s: html.escape(s, quote=True)

def block(i, label, text):
    return (f'<div class="block"><div class="block-head"><span class="block-label">{e(label)}</span><button type="button" class="copy" data-target="b{i}" aria-label="Copy {e(label)}">Copy</button></div>'
            f'<pre id="b{i}">{e(text)}</pre></div>')

def card(c):
    n = c['n']; b = FIRST + 7 * (n - 1); pins = c['pins']
    return '\n'.join([
        f'<article class="card" id="s7-e0{n}" data-name="case {n}: {e(c["title"].lower())} season 7: the only witness {e(c["search"])}">',
        f'<header><p class="series">Season 7: The Only Witness</p><h2>Case {n}: {e(c["title"])}</h2>',
        f'<p class="posting"><strong>Posting:</strong> {e(TIMES)}</p></header>',
        '<section><h3>Instagram</h3>', block(b, 'Caption and hashtags', c['ig'] + '\n\n' + TAGS + (' ' + c['moretags'] if c.get('moretags') else '')),
        '</section><section><h3>YouTube Shorts</h3>', block(b + 1, 'Title', c['ytTitle']), block(b + 2, 'Description', c['ytDesc']), block(b + 3, 'Tags', c['ytTags']),
        '</section><section>', '<h3>Pinned comments</h3>', '<p class="note">Pin option 1 on day one. The next evening, like every right answer and pin option 3. Reply only to questions and the funny ones, and never post the same reply twice: Instagram does not allow repeated comments.</p>',
        block(b + 4, 'Option 1: day one', pins[0]), block(b + 5, 'Option 2: the hint', pins[1]), block(b + 6, 'Option 3: the answer (a day later)', pins[2]), '</section></article>'])

ready = [c for c in P['cases'] if c.get('ready')]
f = os.path.join(ROOT, 'captions.html'); s = open(f).read()
a = s.index('<section class="season" data-season="s7">'); z = s.index('</article></section>', a) + len('</article></section>')
s = s[:a] + '<section class="season" data-season="s7"><h2 class="season-title">Season 7: The Only Witness</h2>' + '\n'.join(card(c) for c in ready) + '</section>' + s[z:]
a = s.index('<div class="toc-group" data-season="s7">'); z = s.index('</ul></div>', a) + len('</ul></div>')
s = s[:a] + '<div class="toc-group" data-season="s7"><p class="toc-season">Season 7: The Only Witness</p><ul>' + ''.join(f'<li data-for="s7-e0{c["n"]}"><a href="#s7-e0{c["n"]}">Case {c["n"]}: {e(c["title"])}</a></li>' for c in ready) + '</ul></div>' + s[z:]
def newest_first(s, start, end):
    """Put the seasons in the order 7, 6 ... 1, wherever they are now."""
    ids = re.findall(re.escape(start) + r'(s\d+)"', s); seg = {}; lo, hi = len(s), 0
    for i in ids:
        a = s.index(f'{start}{i}"'); z = s.index(end, a) + len(end); seg[i] = s[a:z]; lo, hi = min(lo, a), max(hi, z)
    assert sum(map(len, seg.values())) == len(re.sub(r'(?<=>)\s+(?=' + re.escape(start) + ')', '', s[lo:hi])), 'something sits between two seasons'
    return s[:lo] + ''.join(seg[i] for i in sorted(seg, key=lambda i: -int(i[1:]))) + s[hi:]
s = newest_first(s, '<section class="season" data-season="', '</article></section>')
s = newest_first(s, '<div class="toc-group" data-season="', '</ul></div>')
links = ''.join(f'<li><a href="#s7-e0{c["n"]}">Case {c["n"]}: {e(c["title"])}</a></li>' for c in ready[-6:][::-1])
a = s.index('<div class="intro">'); z = s.index('</div>', a) + len('</div>')
s = s[:a] + ('<div class="intro">\n<p><strong>When to post:</strong> ' + e(TIMES[0].upper() + TIMES[1:]) + ' Older cards show the time they were first planned for.</p>\n'
    '<p>Each block has a Copy button that copies exactly that text. Where a video was sent more than once, this page has the latest version. Anything labelled <span class="new">new</span> was written for this page and was not in an earlier package.</p>\n'
    '<p><strong>Hashtags:</strong> Instagram allows five per post. Season 7 captions have exactly five. Older cards list more, so use only the first five from those.</p>\n'
    f'<p class="newest"><strong>Newest videos</strong></p>\n<ul class="newest">{links}</ul>\n</div>') + s[z:]
total = len(re.findall(r'<article class="card"', s)); s, k = re.subn(r'\b\d+ videos\b', f'{total} videos', s); open(f, 'w').write(s)

f = os.path.join(ROOT, 'series2/casebook.html'); s = open(f).read(); W = []
for c in P['cases']:
    w = {'id': f'witness-{c["n"]}', 'n': str(c['n']), 'title': c['title'], 'status': ['done', 'Ready to post'] if c.get('ready') else ['script', 'Script written'], 'meta': c['meta'], 'who': c['who'], 'whoRole': c['whoRole'], 'clue': c['clue'], 'why': c['why']}
    if c.get('ready'): w.update(hint=c['pins'][1], pinned=c['pins'][2], ig=c['ig'] + '\n\n' + TAGS + (' ' + c['moretags'] if c.get('moretags') else ''), ytTitle=c['ytTitle'], ytDesc=c['ytDesc'], ytTags=c['ytTags'])
    W.append(w)
a = s.index('const WITNESS = ['); z = s.index('\n];', a) + 3; s = s[:a] + 'const WITNESS = ' + json.dumps(W, ensure_ascii=False, indent=1) + ';' + s[z:]; open(f, 'w').write(s)
print(f'{len(ready)} caption cards, {total} videos on the page ({k} counts updated), {len(W)} answers')
