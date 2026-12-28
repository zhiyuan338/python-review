"""构建复习平台：读取 内容/*.md → 真实运行每段代码 → 生成单个离线 HTML。
用法：python -X utf8 build.py          （加 --dump 会把所有输出写到 运行结果.txt 供核对）
"""
import os, sys, re, json, html, shlex, subprocess, pathlib, hashlib
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).parent
OUT = HERE.parent / 'Python期末复习平台.html'
E = html.escape
jobs, CODES, errors = [], {}, []

# ---------- 运行代码 ----------
def run(spec):
    p = subprocess.run([sys.executable, '-X', 'utf8', str(HERE / 'runner.py')], input=json.dumps(spec),
                       capture_output=True, text=True, encoding='utf-8', timeout=40,
                       env={**os.environ, 'PYTHONHASHSEED': '0'})
    if p.returncode: raise RuntimeError(p.stderr[-800:] + '\n' + spec['code'][:300])
    r = json.loads(p.stdout)
    if re.match(r'(ModuleNotFoundError|ImportError|TclError|_tkinter)', r['err'] or ''): errors.append(f"运行环境不完整: {r['err']}\n  {spec['code'][:80]!r}")
    return r

def strip_in(s): return re.sub('\x01.*?\x02', '', s, flags=re.S)
def unesc(s): return s.replace('\\n', '\n')

# ---------- 行内与块级标记 ----------
def inline(s):
    keep = []
    def hold(m): keep.append('<code>' + E(m.group(2).strip() if m.group(1) == '``' else m.group(2)) + '</code>'); return f'\x00{len(keep)-1}\x00'
    s = re.sub(r'(``|`)(.+?)\1', hold, s)
    s = E(s, quote=False)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'\[([^\]]+)\]\((#[\w-]+|https?://[^)]+)\)', r'<a href="\2">\1</a>', s)
    return re.sub('\x00(\\d+)\x00', lambda m: keep[int(m.group(1))], s)

def attrs(s):
    d = {}
    for tok in shlex.split(s, posix=True):
        k, _, v = tok.partition('='); d[k] = v if _ else True
    return d

def ppt(ch, p): return f'PPT 第{ch}章 第{p}页' if p else ''

def add_code(code, a, ch, notes, expl):
    cid = a.get('id') or f'c{len(CODES)+1}'
    assert cid not in CODES, cid
    rec = {'t': a.get('t', ''), 'p': ppt(a.get('ch', ch), a.get('p')), 'code': code, 'notes': notes, 'x': expl, 'v': []}
    CODES[cid] = rec
    if a.get('norun'): rec['static'] = a.get('out') and unesc(a['out']); return cid
    if a.get('py'): rec['py'] = 1
    ins = [unesc(x) for x in a['in'].split('||')] if 'in' in a else ['']
    calls = a['call'].split('||') if 'call' in a else ['']
    labels = a['vl'].split('||') if 'vl' in a else None
    files = {}
    if 'file' in a:
        n, _, c = a['file'].partition('::'); files[n] = unesc(c)
    combos = [(i, c) for i in ins for c in calls]
    for n, (i, c) in enumerate(combos):
        full = code + ('\n' + unesc(c) if c else '')
        v = {'n': labels[n] if labels else (c or ('输入 ' + i.replace('\n', ' ⏎ ') if i else ''))}
        if c: v['code'] = full
        rec['v'].append(v)
        jobs.append((v, {'code': full, 'stdin': i, 'files': files, 'trace': not a.get('notrace'), 'win': a.get('win', False),
                         'classes': a.get('classes', False), 'max': int(a.get('max', 260))}, cid))
    return cid

def parse(md, ch):
    """把一章 Markdown 转成 [(标题, 属性, html)]"""
    L = md.split('\n'); i = 0; secs = []; out = []; title = intro = ''
    def para(buf):
        if buf: out.append('<p>' + '<br>'.join(inline(x) for x in buf) + '</p>'); buf.clear()
    buf, stack = [], []
    while i < len(L):
        s = L[i]; t = s.strip()
        if t.startswith('```'):
            para(buf); head = t[3:].strip(); j = i + 1
            while L[j].strip() != '```': j += 1
            code = '\n'.join(L[i+1:j]); i = j + 1
            if head.startswith('py'):
                notes, ex = {}, []
                while i < len(L) and (L[i].startswith('@') or L[i].startswith('>> ')):
                    m = re.match(r'@(\d+) (.*)', L[i])
                    if m: notes[m.group(1)] = inline(m.group(2))
                    else: ex.append('<p>' + inline(L[i][3:]) + '</p>')
                    i += 1
                cid = add_code(code, attrs(head[2:]), ch, notes, ''.join(ex))
                out.append(f'<div class="code" data-c="{cid}"></div>')
            else: out.append(f'<div class="scroll"><pre class="plain">{E(code)}</pre></div>')
            continue
        if t.startswith('::: '):
            para(buf); kind, _, tt = t[4:].partition(' ')
            if kind == 'quick':
                rows = []; i += 1
                while L[i].strip() != ':::':
                    if L[i].strip():
                        c, _, n = L[i].partition(';;'); r = {}
                        jobs.append((r, {'code': c.strip(), 'mode': 'quick'}, 'quick:' + c.strip())); rows.append((c.strip(), n.strip(), r))
                    i += 1
                out.append(('quick', tt, rows)); i += 1; continue
            names = {'trap': '易错', 'tip': '考试技巧', 'fix': 'PPT 勘误', 'more': '拓展'}
            out.append(f'<aside class="{kind}"><h4><span>{names[kind]}</span>{inline(tt)}</h4>'); i += 1; continue
        if t == ':::': para(buf); out.append('</aside>'); i += 1; continue
        if re.match(r'\[\[\w+\]\]$', t): para(buf); out.append(f'<div class="demo" data-d="{t[2:-2]}"></div>'); i += 1; continue
        if s.startswith('# '): title = s[2:]; i += 1; continue
        if s.startswith('> '): intro += inline(s[2:]); i += 1; continue
        if s.startswith('## '):
            para(buf); parts = [x.strip() for x in s[3:].split('|')]; out = []
            secs.append({'t': parts[0], 'p': ppt(ch, next((x[4:] for x in parts[1:] if x.startswith('ppt ')), '')), 'star': 'star' in parts, 'h': out}); i += 1; continue
        if s.startswith('### '): para(buf); out.append(f'<h3>{inline(s[4:])}</h3>'); i += 1; continue
        if t.startswith('|'):
            para(buf); rows = []
            while i < len(L) and L[i].strip().startswith('|'):
                rows.append([c.strip().replace('¦', '|') for c in L[i].strip().strip('|').split('|')]); i += 1
            hd, bd = rows[0], rows[2:]
            out.append('<div class="scroll"><table><thead><tr>' + ''.join(f'<th>{inline(c)}</th>' for c in hd) + '</tr></thead><tbody>' +
                       ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in bd) + '</tbody></table></div>')
            for r in bd:
                if len(r) != len(hd): errors.append(f'表格列数不一致 ch{ch}: {r}')
            continue
        m = re.match(r'(- |\d+\. )', t)
        if m:
            para(buf); tag = 'ul' if t[0] == '-' else 'ol'; items = []
            while i < len(L) and (mm := re.match(r'(- |\d+\. )(.*)', L[i].strip())): items.append('<li>' + inline(mm.group(2)) + '</li>'); i += 1
            out.append(f'<{tag}>' + ''.join(items) + f'</{tag}>'); continue
        if not t: para(buf)
        else: buf.append(t)
        i += 1
    para(buf)
    return {'title': title, 'intro': intro, 'secs': secs}

def render_secs(c):
    for s in c['secs']:
        h = []
        for x in s['h']:
            if isinstance(x, tuple):
                _, tt, rows = x
                items = ''
                for code, note, r in rows:
                    ans = r['err'].split(':')[0] if r['err'] else (r['out'].rstrip('\n') if r['out'] else (r['value'] or '（无输出）'))
                    items += f'<li><code>{E(code)}</code><button class="ans" data-a="{E(ans)}">?</button>' + (f'<small>{inline(note)}</small>' if note else '') + '</li>'
                h.append(f'<div class="quick"><h4><span>速测</span>{inline(tt) or "先在心里算，再点问号"}</h4><ul>{items}</ul></div>')
            else: h.append(x)
        s['h'] = ''.join(h)

# ---------- 题库 ----------
def parse_q(md):
    qs = []
    for blk in re.split(r'^=== ', md, flags=re.M)[1:]:
        head, body = blk.split('\n', 1)
        f = [x.strip() for x in head.split('|')]
        q = {'id': f[0], 'ch': int(f[1]), 'lv': int(f[2]), 'src': f[3], 'tags': f[4].split(), 't': f[5]}
        m = re.search(r'^```(.*)\n([\s\S]*?)\n```$', body, flags=re.M)
        a = attrs(m.group(1)) if m else {}
        rest = body[:m.start()] + body[m.end():] if m else body
        q['code'] = m.group(2) if m else ''
        q['ask'] = inline(' '.join(re.findall(r'^\? (.*)$', rest, flags=re.M)))
        q['hint'] = inline(' '.join(re.findall(r'^! (.*)$', rest, flags=re.M)))
        q['x'] = ''.join('<p>' + inline(x) + '</p>' for x in re.findall(r'^> (.*)$', rest, flags=re.M))
        opts = re.findall(r'^\*(\+?) (.*)$', rest, flags=re.M)
        if opts: q['opts'] = [[unesc(o), int(bool(p))] for p, o in opts]
        if 'in' in a: q['in'] = unesc(a['in'])
        files = {}
        if 'file' in a: n, _, c = a['file'].partition('::'); files[n] = unesc(c); q['file'] = [n, files[n]]
        if q['code'] and not a.get('norun'):
            v = {'n': ''}; q['v'] = v
            jobs.append((v, {'code': q['code'], 'stdin': q.get('in', ''), 'files': files, 'trace': not a.get('notrace'), 'max': int(a.get('max', 260))}, 'Q:' + q['id']))
        q['_expect'] = a.get('expect')
        qs.append(q)
    ids = [q['id'] for q in qs]; assert len(ids) == len(set(ids)), [x for x in ids if ids.count(x) > 1]
    return qs

# ---------- 主流程 ----------
chapters = []
for n in range(1, 10):
    f = HERE / '内容' / f'ch{n}.md'
    if f.exists(): c = parse(f.read_text('utf-8'), n); c['n'] = n; chapters.append(c)
qs = []
for f in sorted((HERE / '内容').glob('题库*.md')): qs += parse_q(f.read_text('utf-8'))

with ThreadPoolExecutor(8) as ex:
    res = list(ex.map(lambda j: run(j[1]), jobs))
dump = []
for (target, spec, name), r in zip(jobs, res):
    target.update({k: r[k] for k in ('out', 'err')}); target['value'] = r['value']
    if r['trace'] and r['trace']['steps']:
        target['tr'] = r['trace']
        if r['trace']['cut']: errors.append(f'轨迹过长被截断: {name}')
    dump.append(f"##### {name}\n{spec['code'] if not name.startswith('quick') else ''}\n----- 输出\n{r['out']}{r['err'] or ''}{'=> ' + r['value'] if r['value'] else ''}\n")
for q in qs:
    if 'v' in q:
        a = strip_in(q['v']['out']).rstrip('\n')
        if q['v']['err']: a = (a + '\n' if a else '') + q['v']['err'].split(':')[0]
        q['a'] = a
        if q['_expect'] and unesc(q['_expect']) != a: errors.append(f"与 PPT 给出的答案不符 {q['id']}: {a!r}")
    elif 'opts' not in q: errors.append('没有答案: ' + q['id'])
    q.pop('_expect')
for c in chapters: render_secs(c)
for rec in CODES.values():
    for v in rec['v']:
        if v['err'] and 'SyntaxError' in v['err'] + '' and 'syntax' not in rec['t'].lower() and '错' not in rec['t']: errors.append('意外的语法错误: ' + rec['code'][:60])

data = {'ch': [{'n': c['n'], 'title': c['title'], 'intro': c['intro'], 'secs': c['secs']} for c in chapters], 'codes': CODES, 'qs': qs}
js = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/').replace(' ', ' ')
tpl = (HERE / '页面.html').read_text('utf-8')
page = tpl.replace('/*CSS*/', (HERE / '样式.css').read_text('utf-8')).replace('/*DATA*/', js)
page = page.replace('/*JS*/', '\n'.join((HERE / f).read_text('utf-8') for f in ('核心.js', '演示.js', '主程序.js')))
OUT.write_text(page, 'utf-8')
if '--dump' in sys.argv: (HERE / '运行结果.txt').write_text('\n'.join(dump), 'utf-8')
print(f'{len(chapters)} 章, {sum(len(c["secs"]) for c in chapters)} 节, {len(CODES)} 段代码, {len(qs)} 道题, {len(jobs)} 次运行, {len(page.encode())/1e6:.2f} MB')
for e in errors: print('!!', e)
if errors: sys.exit(1)
