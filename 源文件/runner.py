"""在独立进程里真实运行一段示例代码，记录输出和逐步执行轨迹。由 build.py 调用。"""
import sys, json, io, os, re, ast, builtins, types, tempfile, shutil, warnings

spec = json.loads(sys.stdin.read())
warnings.simplefilter('ignore')
buf = io.StringIO()
lines = iter(spec.get('stdin', '').split('\n')) if spec.get('stdin') else iter(())

def fake_input(prompt=''):
    buf.write(str(prompt))
    try:
        s = next(lines)
    except StopIteration:
        raise EOFError('EOF when reading a line') from None
    buf.write('\x01' + s + '\n\x02')      # 标记键盘输入，页面上显示成灰色
    return s

FILE = '<demo>'
MAX = spec.get('max', 260)
steps, table, index = [], [], {}
pins, last_exc = {}, {}
truncated = False

def intern(x):
    s = json.dumps(x, ensure_ascii=False)
    if s not in index:
        index[s] = len(table); table.append(x)
    return index[s]

def oid(o):
    if id(o) not in pins:
        pins[id(o)] = (o, len(pins) + 1)
    return pins[id(o)][1]

PRIM = (int, float, str, bool, type(None), complex, bytes)
def short(o):
    r = re.sub(r' at 0x[0-9A-Fa-f]+', '', repr(o))
    return r if len(r) < 60 else r[:56] + '…'
def is_cls(o): return isinstance(o, type) and o.__module__ == '__main__'

def walk(o, heap, depth=0):
    n = oid(o)
    if n in heap: return n
    if isinstance(o, PRIM):
        heap[n] = {'k': 'p', 't': type(o).__name__, 'v': short(o)}; return n
    if isinstance(o, types.FunctionType):
        heap[n] = {'k': 'f', 'v': o.__name__ + '()'}; return n
    heap[n] = None
    if depth > 7: heap[n] = {'k': 'x', 't': type(o).__name__, 'v': '…'}; return n
    w = lambda v: walk(v, heap, depth + 1)
    if type(o) in (list, tuple): h = {'k': 's', 't': type(o).__name__, 'i': [w(v) for v in list(o)[:30]]}
    elif type(o) in (set, frozenset):
        try: items = sorted(o)
        except TypeError: items = list(o)
        h = {'k': 's', 't': 'set', 'i': [w(v) for v in items[:30]]}
    elif type(o) is dict: h = {'k': 'm', 't': 'dict', 'i': [[w(k), w(v)] for k, v in list(o.items())[:30]]}
    elif is_cls(o):
        at = [(k, v) for k, v in vars(o).items() if not (k.startswith('__') and k.endswith('__') and k != '__init__')]
        h = {'k': 'c', 't': o.__name__, 'b': [b.__name__ for b in o.__bases__ if b is not object],
             'i': [[k, w(v)] for k, v in at if not callable(v) and not isinstance(v, staticmethod)],
             'm': [k for k, v in at if callable(v) or isinstance(v, staticmethod)]}
    elif type(o).__module__ == '__main__' and hasattr(o, '__dict__'):
        h = {'k': 'o', 't': type(o).__name__, 'i': [[k, w(v)] for k, v in vars(o).items()]}
    else: h = {'k': 'x', 't': type(o).__name__, 'v': short(o)}
    heap[n] = h
    return n

def classbody(f): return f.f_code.co_name != '<module>' and not f.f_code.co_flags & 1
def skip(k, v):
    if k.startswith('__') or isinstance(v, (types.ModuleType, types.FunctionType, types.BuiltinFunctionType)): return True
    if is_cls(v):
        data = [a for a, b in vars(v).items() if not a.startswith('__') and not callable(b) and not isinstance(b, staticmethod)]
        return not (data or v.__bases__ != (object,) or spec.get('classes'))
    return False

def record(frame, ev, arg=None):
    global truncated
    if len(steps) >= MAX: truncated = True; return
    fs, f = [], frame
    while f is not None:
        if f.f_code.co_filename == FILE and not classbody(f): fs.append(f)
        f = f.f_back
    fs.reverse()
    heap, st = {}, []
    for f in fs:
        vs = [[k, walk(v, heap)] for k, v in list(f.f_locals.items()) if not (f.f_code.co_name == '<module>' and skip(k, v))]
        st.append([f.f_code.co_name, vs])
    s = {'l': frame.f_lineno, 'e': ev, 'o': buf.tell()}
    if ev == 'return': s['r'] = walk(arg, heap)
    if ev == 'exception': s['x'] = (arg[0].__name__ + (': ' + str(arg[1]) if str(arg[1]) else ''))
    s['s'] = intern(st); s['h'] = intern([[n, intern(h)] for n, h in heap.items()])
    steps.append(s)

def tracer(frame, event, arg):
    if frame.f_code.co_filename != FILE or classbody(frame): return None
    if event == 'return':
        if last_exc.get(id(frame)):
            event = 'unwind'
    last_exc[id(frame)] = event == 'exception'
    if not (frame.f_code.co_name == '<module>' and event in ('call', 'return')):
        record(frame, event, arg)
    return tracer

cwd = tempfile.mkdtemp(prefix='demo_')
for name, text in spec.get('files', {}).items():
    with open(os.path.join(cwd, name), 'w', encoding='utf-8', newline='') as fp: fp.write(text)
old = os.getcwd(); os.chdir(cwd)
real_open = open
def utf8_open(file, mode='r', *a, **k):           # 示例文件统一用 UTF-8
    if 'b' not in mode and len(a) < 2: k.setdefault('encoding', 'utf-8')
    return real_open(file, mode, *a, **k)

if spec.get('win'):                               # 盘符路径的示例按 Windows 规则计算，在 macOS / Linux 上构建结果也一样
    import ntpath
    real_path, os.path = os.path, ntpath
if 'socket' in spec['code']:                      # 示例里写死的端口换成系统分配的空闲端口：并行构建不冲突，反复构建不会 Address already in use
    import socket
    ports, real_bind, real_connect = {}, socket.socket.bind, socket.socket.connect
    def bind(self, addr):
        real_bind(self, (addr[0], 0)); ports[addr[1]] = self.getsockname()[1]
    def connect(self, *a):
        if len(a) == 1 and type(a[0]) is tuple and a[0][1] in ports: a = ((a[0][0], ports[a[0][1]]),)
        real_connect(self, *a)
    socket.socket.bind, socket.socket.connect = bind, connect

G = {'__name__': '__main__', '__builtins__': builtins}
builtins.input = fake_input
err, value = None, None
out, sys.stdout = sys.stdout, buf
builtins.open = utf8_open
try:
    if spec.get('mode') == 'quick':
        tree = ast.parse(spec['code'])
        tail = tree.body.pop() if isinstance(tree.body[-1], ast.Expr) else None
        exec(compile(tree, FILE, 'exec'), G)
        if tail is not None:
            v = eval(compile(ast.Expression(tail.value), FILE, 'eval'), G)
            if v is not None: value = repr(v)
    else:
        code = compile(spec['code'], FILE, 'exec')
        if spec.get('trace'): sys.settrace(tracer)
        exec(code, G)
except BaseException as e:
    sys.settrace(None)
    err = type(e).__name__ + (': ' + str(e).replace(' (<demo>, ', ' (') if str(e) else '')
finally:
    sys.settrace(None)
    builtins.open = real_open
    if spec.get('win'): os.path = real_path
import threading
for t in threading.enumerate():
    if t is not threading.current_thread(): t.join(2)
sys.stdout = out
if spec.get('trace') and steps:
    steps.append({**steps[-1], 'e': 'end', 'o': buf.tell()})
    if not err:      # 结束时的全局变量
        heap = {}
        vs = [[k, walk(v, heap)] for k, v in G.items() if not skip(k, v)]
        steps[-1]['s'] = intern([['<module>', vs]]); steps[-1]['h'] = intern([[n, intern(h)] for n, h in heap.items()])
    steps[-1].pop('r', None); steps[-1].pop('x', None)
os.chdir(old); shutil.rmtree(cwd, ignore_errors=True)
sys.stdout.write(json.dumps({'out': buf.getvalue(), 'err': err, 'value': value,
    'trace': {'steps': steps, 'table': table, 'cut': truncated} if spec.get('trace') else None}, ensure_ascii=False))
