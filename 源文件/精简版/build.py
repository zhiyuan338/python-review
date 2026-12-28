"""构建考前精简版：复用上一级 build.py 的解析与真实运行，只换内容、页面和主程序。
用法：uv run python build.py        （加 --dump 会把所有输出写到 运行结果.txt 供核对）
"""
import sys, re, json, html, pathlib
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).resolve().parent
OLD = HERE.parent
OUT = OLD.parent / 'Python考前精简版.html'

# 旧版 build.py 里“主流程”之前全是函数定义，直接拿来用，避免维护两份
ns = {'__file__': str(OLD / 'build.py'), '__name__': 'old_build'}
exec(compile((OLD / 'build.py').read_text('utf-8').split('# ---------- 主流程 ----------')[0], 'build.py', 'exec'), ns)
_inline = ns['inline']
def inline(s): return re.sub(r'==(?=\S)(.+?)(?<=\S)==(?!=)', r'<mark>\1</mark>', _inline(s))   # ==重点== → 红色下划线
def guard(s):                                                                                   # 代码里的 == 不参与
    keep = []
    def hold(m): keep.append(m.group(0)); return f'\x03{len(keep)-1}\x03'
    s = re.sub(r'`[^`]*`', lambda m: hold(m) if '==' in m.group(0) else m.group(0), s)
    s = inline(s)
    return re.sub('\x03(\\d+)\x03', lambda m: _inline(keep[int(m.group(1))]), s)
ns['inline'] = guard
jobs, CODES, errors = ns['jobs'], ns['CODES'], ns['errors']

# ---------- 考点 ----------
points = []
for blk in re.split(r'^%%% ', (HERE / '考点.md').read_text('utf-8'), flags=re.M)[1:]:
    head, body = blk.split('\n', 1)
    pid, ch, pages, title, qids = [x.strip() for x in head.split('|')]
    modes = re.findall(r'^```py.*?\bid=(\w+).*?\bmode=step', body, flags=re.M)
    c = ns['parse'](f'# x\n## {title}\n' + body, int(ch))
    points.append({'id': pid, 'ch': int(ch), 'p': ns['ppt'](ch, pages), 't': title, 'qs': qids.split(), 'secs': c['secs'], 'step': modes})

# ---------- 题目：新题全部收录，旧题库只取考点里点名的，加上真题 ----------
REAL = ['p1-rev', 'p1-bit', 'p2-lolli', 'p2-swap', 'p4-cf', 'p4-pc', 'p5-first2', 'p5-first0']
PAPERS = {'ppt': ['p1-rev', 'p1-bit', 'p2-lolli', 'p2-swap', 'p2-shallow', 'p3-abc', 'p4-ref', 'p4-cf', 'p4-pc', 'p5-first2', 'p5-first0']}
want = set(REAL + PAPERS['ppt'] + [q for p in points for q in p['qs']])
new = ns['parse_q']((HERE / '新题.md').read_text('utf-8'))
PAPERS['m1'] = [q['id'] for q in new if q['id'].startswith('m1-')]
PAPERS['m2'] = [q['id'] for q in new if q['id'].startswith('m2-')]
old_text = '\n'.join(f.read_text('utf-8') for f in sorted((OLD / '内容').glob('题库*.md')))
total_old = len(re.findall(r'^=== ', old_text, flags=re.M))
picked = ''.join(b for b in re.findall(r'^=== [\s\S]*?(?=^=== |\Z)', old_text, flags=re.M) if b[4:].split('|')[0].strip() in want)
qs = new + ns['parse_q'](picked)
ids = {q['id'] for q in qs}
assert not want - ids, want - ids
assert all(len(p) == 11 for p in PAPERS.values()), {k: len(v) for k, v in PAPERS.items()}
used = [q for p in points for q in p['qs']]; assert len(used) == len(set(used)), '题目重复归类'
for q in qs:
    q['pt'] = next((p['id'] for p in points if q['id'] in p['qs']), '')

# ---------- 函数表 ----------
def table(name, cols):
    groups, cur = [], None
    for line in (HERE / name).read_text('utf-8').splitlines():
        if not line.strip(): continue
        if line.startswith('# '): cur = {'t': line[2:], 'rows': []}; groups.append(cur); continue
        if cur is None: cur = {'t': '', 'rows': []}; groups.append(cur)
        f = [x.strip() for x in line.split(';;')] + [''] * cols
        r = {'f': f[0].split('　'), 'm': f[1], 'k': f[2] if cols == 4 else '', 'd': f[cols - 1]}
        if r['d']: jobs.append((r, {'code': r['d'], 'mode': 'quick'}, 'fn:' + r['d']))
        cur['rows'].append(r)
    return groups
fns, reads = table('函数.txt', 4), table('会读.txt', 3)

# ---------- 运行 ----------
with ThreadPoolExecutor(8) as ex: res = list(ex.map(lambda j: ns['run'](j[1]), jobs))
dump = []
for (target, spec, name), r in zip(jobs, res):
    target.update({k: r[k] for k in ('out', 'err')}); target['value'] = r['value']
    if r['trace'] and r['trace']['steps']:
        target['tr'] = r['trace']
        if r['trace']['cut']: errors.append(f'轨迹过长被截断: {name}')
    dump.append(f"##### {name}\n{spec['code'] if name[:3] not in ('fn:', 'qui') else ''}\n----- 输出\n{r['out']}{r['err'] or ''}{'=> ' + r['value'] if r['value'] else ''}\n")
n_expect = 0
for q in qs:
    if 'v' in q:
        a = ns['strip_in'](q['v']['out']).rstrip('\n')
        if q['v']['err']: a = (a + '\n' if a else '') + q['v']['err'].split(':')[0]
        q['a'] = a
        if q['_expect']:
            n_expect += 1
            if ns['unesc'](q['_expect']) != a: errors.append(f"与预期答案不符 {q['id']}:\n  预期 {ns['unesc'](q['_expect'])!r}\n  实际 {a!r}")
    elif 'opts' not in q: errors.append('没有答案: ' + q['id'])
    q.pop('_expect')
for p in points:
    ns['render_secs'](p); p['h'] = p.pop('secs')[0]['h']
for g in fns + reads:
    for r in g['rows']:
        if 'out' in r:
            out, tail = r['out'].rstrip('\n'), r['err'].split(':')[0] if r['err'] else r['value'] or ''
            r['a'] = out + ('\n' if out and tail else '') + tail
            for k in ('out', 'err', 'value'): r.pop(k)
topics = json.loads((HERE / '知识点.json').read_text('utf-8'))
pids = {p['id'] for p in points}
for c in topics:
    c['k'] = [[inline(x.rsplit('|', 1)[0]), x.rsplit('|', 1)[1]] for x in c.get('k', [])]
    c['r'] = [inline(x.split('|')[0]) for x in c.get('r', [])]; c['s'] = [inline(x) for x in c.get('s', [])]
    for _, to in c['k']: assert to in pids, to

data = {'codes': CODES, 'qs': qs, 'pts': points, 'fns': fns, 'reads': reads, 'topics': topics, 'real': REAL, 'papers': PAPERS}
js = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/').replace('\u2028', ' ')
core = (OLD / '核心.js').read_text('utf-8'); assert "'python-jinjie-fuxi'" in core
core = core.replace("'python-jinjie-fuxi'", "'python-kaoqian-jingjian'")      # 进度和旧平台分开存
page = (HERE / '页面.html').read_text('utf-8')
page = page.replace('/*CSS*/', (OLD / '样式.css').read_text('utf-8') + '\n' + (HERE / '样式.css').read_text('utf-8')).replace('/*DATA*/', js)
page = page.replace('/*JS*/', '\n'.join([core, (OLD / '演示.js').read_text('utf-8'), (HERE / '主程序.js').read_text('utf-8')]))
OUT.write_text(page, 'utf-8')
if '--dump' in sys.argv: (HERE / '运行结果.txt').write_text('\n'.join(dump), 'utf-8')
print(f'{len(points)} 个考点, {len(CODES)} 段代码, {len(qs)} 道题（旧题库 {total_old} 道）, 练习 {len(used)} 道, {sum(len(g["rows"]) for g in fns)} 个必背函数, {sum(len(g["rows"]) for g in reads)} 个会读函数, {len(jobs)} 次运行, 核对 {n_expect} 个预期答案, {len(page.encode())/1e6:.2f} MB')
for e in errors: print('!!', e)
if errors: sys.exit(1)
