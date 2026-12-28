// ---------- 工具 ----------
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// h('div.cls', {属性}, 子节点…)：建元素的小工具
function h(tag, props, ...kids) {
  const [t, ...cls] = tag.split('.'), e = document.createElement(t || 'div');
  if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked' || k === 'disabled') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  add(e, kids);
  return e;
}
function add(e, kids) { for (const k of [].concat(kids)) { if (k == null || k === false) continue; Array.isArray(k) ? add(e, k) : e.append(k); } return e; }
const svg = (inner, vb = '0 0 16 16', extra = '') => `<svg viewBox="${vb}" ${extra} aria-hidden="true">${inner}</svg>`;
const IC = {
  fn: '<path d="M6 3C4 3 5 7.6 3 8c2 .4 1 5 3 5M10 3c2 0 1 4.6 3 5-2 .4-1 5-3 5"/>',
  github: '<path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" fill="currentColor" stroke="none"/>',
  home: '<path d="M2.5 7 8 2.5 13.5 7v6.5h-4V10h-3v3.5h-4z"/>', list: '<path d="M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.01M2.5 8h.01M2.5 12h.01"/>',
  clock: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>', redo: '<path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5v3h-3"/>', warn: '<path d="M8 2.5 14 13H2zM8 6.5v3M8 11.3h.01"/>',
  pen: '<path d="m3 13 .7-3L10.5 3.2l2.3 2.3L6 12.3z"/>', search: '<circle cx="7" cy="7" r="4.2"/><path d="m10.2 10.2 3.3 3.3"/>', theme: '<circle cx="8" cy="8" r="5.5"/><path d="M8 2.5v11a5.5 5.5 0 0 0 0-11z" fill="currentColor" stroke="none"/>',
  copy: '<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5v-1A1.5 1.5 0 0 0 9 3H4a1.5 1.5 0 0 0-1.5 1.5v5A1.5 1.5 0 0 0 4 11h1.5"/>',
  first: '<path d="M4 3.5v9M12 3.5 6.5 8l5.5 4.5z"/>', prev: '<path d="M10 3.5 5 8l5 4.5"/>', next: '<path d="m6 3.5 5 4.5-5 4.5"/>', last: '<path d="M12 3.5v9M4 3.5 9.5 8 4 12.5z"/>',
  play: '<path d="M5 3.2v9.6L12.5 8z"/>', pause: '<path d="M5.5 3.5v9M10.5 3.5v9"/>', todo: '<circle cx="8" cy="8" r="5.5"/>', ok: '<circle cx="8" cy="8" r="6.2" fill="currentColor"/><path d="m5.3 8.2 1.9 1.9 3.6-3.9" stroke="var(--bg)"/>',
  no: '<circle cx="8" cy="8" r="6.2" fill="currentColor"/><path d="m5.9 5.9 4.2 4.2m0-4.2-4.2 4.2" stroke="var(--bg)"/>', tick: '<path d="m3 8.5 3.2 3.2L13 4.8"/>', logo: '<rect x="1.8" y="1.8" width="12.4" height="12.4" rx="3"/><path d="m5 6 2 2-2 2M8.8 10.2H11"/>'
};
const ic = n => svg(IC[n]);
const GITHUB = 'https://github.com/zhiyuan338';
function bt(label, fn, cls = '', icon) { return h('button.bt' + cls, { type: 'button', onclick: fn, html: (icon ? ic(icon) : '') + esc(label) }); }
// 分段选择
function seg(opts, val, fn, label) {
  const box = h('div.seg', { role: 'group', 'aria-label': label });
  const set = v => $$('button', box).forEach((b, i) => b.setAttribute('aria-pressed', String(opts[i][0] === v)));
  for (const [v, t] of opts) box.append(h('button', { type: 'button', onclick: () => { set(v); fn(v); } }, t));
  set(val); box.set = set; return box;
}
function field(label, value, fn, size = 8, attrs = {}) {
  const i = h('input', { type: 'text', value, size, spellcheck: 'false', autocomplete: 'off', oninput: e => fn(e.target.value), ...attrs });
  const l = h('label.f', null, label, i); l.input = i; return l;
}
let toastT; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 1800); }

// ---------- 数据与进度 ----------
const DATA = JSON.parse($('#data').textContent);
const Q = Object.fromEntries(DATA.qs.map(q => [q.id, q]));
const KEY = 'python-jinjie-fuxi';
const st = { sec: {}, q: {}, guess: true, theme: '', exam: null, hist: [] };
try { Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { }
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { } }

// ---------- Python 代码着色 ----------
const KW = 'and|as|assert|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|not|or|pass|raise|return|try|while|with|True|False|None';
const TOK = new RegExp(`(#[^\\n]*)|((?:[rbfRBF]{1,2})?(?:'''[\\s\\S]*?'''|"""[\\s\\S]*?"""|'(?:\\\\.|[^'\\\\\\n])*'|"(?:\\\\.|[^"\\\\\\n])*"))|((?<![\\w.])(?:0[xX][\\da-fA-F]+|0[bB][01]+|0[oO][0-7]+|\\d+\\.?\\d*(?:[eE][+-]?\\d+)?[jJ]?))|((?<=\\b(?:def|class)\\s+)\\w+)|\\b(${KW})\\b|([A-Za-z_\\u4e00-\\u9fff]\\w*)`, 'g');
function hl(code) {
  let out = '', last = 0;
  for (const m of code.matchAll(TOK)) {
    const c = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : m[4] ? 'd' : m[5] ? 'k' : '';
    out += esc(code.slice(last, m.index));
    out += c ? m[0].split('\n').map(x => `<span class="${c}">${esc(x)}</span>`).join('\n') : esc(m[0]);
    last = m.index + m[0].length;
  }
  return (out + esc(code.slice(last))).split('\n');
}
const codeHTML = code => `<pre>${hl(code).map(l => `<span class="ln">${l || ' '}</span>`).join('')}</pre>`;
const outHTML = s => esc(s).replace(/\x01([\s\S]*?)\n?\x02/g, '<i class="in">$1</i>\n');
function outPanel(v, title = '输出') {
  const o = v.out.replace(/\n$/, '');
  return h('div.out', { html: `<h5>${title}</h5><pre>${outHTML(o)}${v.err ? `${o ? '\n' : ''}<span class="err">${esc(v.err)}</span>` : ''}${!o && !v.err ? '<span class="muted">（没有输出）</span>' : ''}</pre>${/\x01/.test(o) ? '<div class="muted small" style="margin-top:6px">带虚线的灰字是键盘输入的内容</div>' : ''}` });
}

// ---------- 逐步执行 ----------
function model(v) {
  const tr = v.tr, T = tr.table, S = tr.steps, cache = new Map();
  const heap = i => { const k = S[i].h; if (!cache.has(k)) cache.set(k, new Map(T[k])); return cache.get(k); };
  const obj = (id, i) => T[heap(i).get(id)];
  const stack = i => T[S[i].s];
  function rep(id, i, d = 0) {
    const o = obj(id, i); if (!o) return '…';
    if (d > 4) return '…';
    const r = x => rep(x, i, d + 1);
    switch (o.k) {
      case 'p': case 'x': case 'f': return o.v;
      case 's': { const a = o.i.map(r).join(', '); return o.t === 'list' ? `[${a}]` : o.t === 'tuple' ? (o.i.length === 1 ? `(${a},)` : `(${a})`) : o.i.length ? `{${a}}` : 'set()'; }
      case 'm': return '{' + o.i.map(([k, x]) => r(k) + ': ' + r(x)).join(', ') + '}';
      case 'c': return '类 ' + o.t;
      default: return o.t + ' 对象';
    }
  }
  // 比较第 i-1 步和第 i 步的变量
  function diff(i) {
    const res = []; if (!i) return res;
    const A = stack(i - 1), B = stack(i);
    B.forEach(([f, vs], d) => {
      const same = A[d] && A[d][0] === f && !(S[i].e === 'call' && d === B.length - 1);
      const old = new Map(same ? A[d][1] : []);
      for (const [n, id] of vs) {
        const o = obj(id, i); if (!o || o.k === 'f') continue;
        const now = rep(id, i), was = old.has(n) ? rep(old.get(n), i - 1) : null;
        if (was === null || old.get(n) !== id || was !== now) {
          if (was === null && o.k === 'c') continue;
          res.push({ f, d, n, id, now, was, moved: old.get(n) !== id });
        }
      }
    });
    return res;
  }
  return { S, T, heap, obj, stack, rep, diff };
}
const fname = f => f === '<module>' ? '全局变量' : f + '()';
const clip = (s, n = 46) => s.length > n ? s.slice(0, n) + '…' : s;

function stepper(v, code, notes = {}, py = false) {
  const M = model(v), { S } = M, N = S.length;
  let i = 0, view = py ? 'py' : 'prog', timer = 0;
  const src = h('div.src', { html: codeHTML(code) }), lns = $$('.ln', src);
  const msg = h('div.st-msg', { 'aria-live': 'polite' }), mem = h('div.mem'), out = h('div.out');
  const range = h('input', { type: 'range', min: 0, max: N - 1, value: 0, 'aria-label': '执行进度', oninput: e => go(+e.target.value) }), cnt = h('output');
  const b = (n, label, f, c = '') => h('button.ib' + c, { type: 'button', 'aria-label': label, title: label, onclick: f, html: ic(n) });
  const bPrev = b('prev', '上一步', () => go(i - 1)), bNext = b('next', '下一步', () => go(i + 1), '.pri'), bPlay = b('play', '自动播放', play);
  const root = h('div.st', { tabindex: -1, onkeydown: e => { if (e.target === range) return; if (e.key === 'ArrowRight') { go(i + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(i - 1); e.preventDefault(); } } },
    h('div.st-bar', null, h('div.row', null, b('first', '回到开头', () => go(0)), bPrev, bNext, bPlay, b('last', '跳到结尾', () => go(N - 1))), range, cnt,
      seg([['prog', '程序员视角'], ['py', 'Python 视角']], view, x => { view = x; fit(); }, '内存视角')),
    msg, h('div.st-grid', null, src, mem), out);
  function play() {
    if (timer) return stop();
    if (i === N - 1) go(0);
    bPlay.innerHTML = ic('pause'); timer = setInterval(() => { if (!root.isConnected || i >= N - 1) return stop(); go(i + 1, true); }, 1100);
  }
  function stop() { clearInterval(timer); timer = 0; bPlay.innerHTML = ic('play'); }
  function go(n, auto) { if (!auto && timer) stop(); i = Math.max(0, Math.min(N - 1, n)); draw(); }

  function talk() {
    const s = S[i], fr = M.stack(i), top = fr[fr.length - 1][0], ch = M.diff(i);
    const c = x => `<code>${esc(clip(x))}</code>`;
    let a = '', t = '';
    if (s.e !== 'call') {
      a = ch.filter(x => x.now !== x.was || x.moved).slice(0, 4).map(x => {
        const n = c(x.n) + (x.d < fr.length - 1 || fr.length === 1 ? '' : '');
        return x.was === null ? `${n} = ${c(x.now)}` : x.now === x.was ? `${n} 指向了另一个对象` : `${n}：${c(x.was)} → ${c(x.now)}`;
      }).join('，');
      const po = S[i - 1] ? v.out.slice(S[i - 1].o, s.o).replace(/\x01[\s\S]*?\x02/g, '') : '';
      if (po.trim()) a += (a ? '；' : '') + `输出了 ${c(po.replace(/\n$/, '').replace(/\n/g, '⏎'))}`;
      if (a) a = `刚才：${a}。<br>`;
    }
    if (s.e === 'line') t = `接下来执行第 <b>${s.l}</b> 行。`;
    else if (s.e === 'call') { const ps = fr[fr.length - 1][1].map(([n, id]) => c(n + ' = ' + M.rep(id, i))).join('，'); t = `调用 <b>${esc(top)}()</b>，新建一个栈帧${ps ? `，形参：${ps}` : ''}。`; }
    else if (s.e === 'return') { const r = M.rep(s.r, i); t = r === 'None' ? `<b>${esc(top)}()</b> 执行完毕（返回 None），它的栈帧马上释放。` : `<b>${esc(top)}()</b> 返回 ${c(r)}，它的栈帧马上释放。`; }
    else if (s.e === 'exception') t = `<span class="bad">第 ${s.l} 行发生异常：${esc(s.x)}。开始寻找匹配的 except。</span>`;
    else if (s.e === 'unwind') t = `<span class="bad"><b>${esc(top)}()</b> 里没有能处理它的 except，栈帧释放，异常继续传给调用者。</span>`;
    else t = v.err ? `<span class="bad">程序因为 ${esc(v.err)} 终止。</span>` : '程序运行结束。';
    const nt = s.e === 'line' && notes[s.l] ? `<span class="note">${notes[s.l]}</span>` : '';
    return a + t + nt;
  }
  function draw() {
    const s = S[i], pl = i ? S[i - 1].l : 0;
    lns.forEach((e, k) => { const on = k + 1 === s.l && s.e !== 'end'; e.className = 'ln' + (on ? (s.e === 'exception' || s.e === 'unwind' ? ' boom' : ' now') : k + 1 === pl ? ' was' : ''); });
    const cur = lns[s.l - 1]; if (cur && src.scrollHeight > src.clientHeight + 4) { const y = cur.offsetTop - src.offsetTop; if (y < src.scrollTop + 30 || y > src.scrollTop + src.clientHeight - 60) src.scrollTop = y - src.clientHeight / 2; }
    range.value = i; cnt.textContent = `${i + 1} / ${N}`; bPrev.disabled = !i; bNext.disabled = i === N - 1;
    msg.innerHTML = talk(); memory(mem, M, i, view === 'py');
    const o = v.out.slice(0, s.o); out.innerHTML = `<h5>到目前为止的输出</h5><pre>${outHTML(o.replace(/\n$/, '')) || '<span class="muted">（还没有）</span>'}${s.e === 'end' && v.err ? `\n<span class="err">${esc(v.err)}</span>` : ''}</pre>`;
  }
  // 预先量出整个过程需要的宽和高：放不下就改成上下排列，并固定高度，播放时不跳动
  function fit() {
    if (!mem.clientWidth) return draw();
    root.classList.remove('tall'); mem.style.minHeight = ''; let w = 0, hh = 0; const k = Math.max(1, Math.ceil(N / 50));
    for (let j = 0; j < N + k; j += k) { memory(mem, M, Math.min(j, N - 1), view === 'py', true); w = Math.max(w, mem.firstChild.offsetWidth); hh = Math.max(hh, mem.firstChild.offsetHeight); }
    if (w > mem.clientWidth - 28) root.classList.add('tall');
    mem.style.minHeight = Math.min(hh + 30, 620) + 'px'; draw();
  }
  let rw = 0; const ro = new ResizeObserver(() => { if (root.clientWidth !== rw) { rw = root.clientWidth; fit(); } }); ro.observe(root);
  draw(); root.go = go; return root;
}

const TY = { list: '列表', tuple: '元组', set: '集合', dict: '字典', int: 'int', float: 'float', str: 'str', bool: 'bool', NoneType: 'None' };
function memory(box, M, i, py, quiet) {
  const heap = M.heap(i), prev = i ? M.heap(i - 1) : new Map(), fr = M.stack(i), hot = new Set(M.diff(i).filter(x => x.moved).map(x => x.d + '|' + x.n)), s = M.S[i];
  const isBox = id => { const o = M.obj(id, i); return o && (py ? o.k !== 'f' : !'pfx'.includes(o.k)); };
  const refs = new Map(), ref = id => refs.set(id, (refs.get(id) || 0) + 1);
  const val = id => {
    const o = M.obj(id, i); if (!o) return '…';
    if (isBox(id)) { ref(id); return `<span class="dot" data-to="${id}" title="${esc(clip(M.rep(id, i), 80))}"></span>`; }
    return `<span class="${o.t === 'str' ? 'sv' : o.t === 'int' || o.t === 'float' ? 'nv2' : o.k === 'f' ? 'muted' : 'kv'}">${esc(o.v)}</span>`;
  };
  const kids = o => o.k === 's' ? o.i : o.k === 'm' ? o.i.flat() : o.k === 'c' || o.k === 'o' ? o.i.map(x => x[1]) : [];
  // 栈帧
  const row = (d, [n, id]) => `<div class="vr${hot.has(d + '|' + n) ? ' hot' : ''}"><span>${esc(n)}</span>${val(id)}</div>`;
  const frame = ([f, vs], d) => `<div class="frame${d === fr.length - 1 && d ? ' top' : d && d < fr.length - 1 ? ' dim' : ''}"><b>${esc(fname(f))}</b>${vs.map(x => row(d, x)).join('') || '<em>没有变量</em>'}${s.e === 'return' && d === fr.length - 1 && d ? `<div class="vr ret"><span>返回值</span>${val(s.r)}</div>` : ''}</div>`;
  const fs = fr.map(frame);
  const left = `<div class="fr"><h6>全局变量区</h6>${fs[0]}${fs.length > 1 ? `<h6>栈（上面的是当前函数）</h6>${fs.slice(1).reverse().join('')}` : ''}</div>`;
  // 堆：按引用深度分列
  const cols = [], seen = new Set(); let lv = [];
  for (const [, vs] of fr) for (const [, id] of vs) if (isBox(id) && !seen.has(id)) { seen.add(id); lv.push(id); }
  if (s.e === 'return' && isBox(s.r) && !seen.has(s.r) && fr.length > 1) { seen.add(s.r); lv.push(s.r); }
  while (lv.length) { cols.push(lv); const nx = []; for (const id of lv) for (const k of kids(M.obj(id, i))) if (isBox(k) && !seen.has(k)) { seen.add(k); nx.push(k); } lv = nx; }
  const body = id => {
    const o = M.obj(id, i), po = prev.has(id) ? M.T[prev.get(id)] : null, chg = po && prev.get(id) !== heap.get(id);
    const pk = po ? (o.k === 's' ? po.i : new Map(po.k === 'm' || po.k === 'o' || po.k === 'c' ? po.i : [])) : null;
    let t = TY[o.t] || o.t, b = '';
    if (o.k === 's') b = o.i.length ? `<div class="cells">${o.i.map((x, n) => `<div class="cell${chg && pk[n] !== x ? ' hot' : ''}">${o.t === 'set' ? '' : `<i>${n}</i>`}${val(x)}</div>`).join('')}</div>` : '<div class="pv muted">空</div>';
    else if (o.k === 'm') b = o.i.map(([k, x]) => `<div class="vr${chg && pk.get(k) !== x ? ' hot' : ''}">${val(k)}${val(x)}</div>`).join('') || '<div class="pv muted">空</div>';
    else if (o.k === 'o' || o.k === 'c') {
      t = o.k === 'c' ? '类 ' + o.t + (o.b.length ? `（父类 ${o.b.join('、')}）` : '') : o.t + ' 对象';
      b = o.i.map(([n, x]) => `<div class="vr${chg && pk.get(n) !== x ? ' hot' : ''}"><span>${esc(n)}</span>${val(x)}</div>`).join('') || (o.k === 'o' ? '<div class="pv muted">还没有属性</div>' : '');
      if (o.k === 'c' && o.m.length) b += `<div class="mt">${o.m.map(x => esc(x) + '()').join('<br>')}</div>`;
      if (!b) b = '<div class="pv muted">空</div>';
    } else b = `<div class="pv ${o.t === 'str' ? 'sv' : 'nv2'}">${esc(o.v)}</div>`;
    return { id, chg, t, b };
  };
  const hs = cols.map(c => c.map(body));
  const right = hs.map(c => `<div>${c.map(x => `<div class="ob${x.chg ? ' hot' : ''}" data-id="${x.id}"><b>${esc(x.t)}${py ? `<i>被引用 ${refs.get(x.id) || 0} 次</i>` : ''}</b><div class="bx">${x.b}</div></div>`).join('')}</div>`).join('');
  box.innerHTML = `<div class="mem-in">${left}${right ? `<div><h6 style="margin-bottom:10px">堆（数据对象）</h6><div class="hp">${right}</div></div>` : ''}<svg class="ar"></svg></div>`;
  if (!quiet) arrows(box);
}
function arrows(box) {
  const w = $('.mem-in', box), sv = w && $('svg.ar', w); if (!sv) return;
  const R = w.getBoundingClientRect(); if (!R.width) return;
  let p = '';
  for (const d of $$('[data-to]', w)) {
    const t = $(`[data-id="${d.dataset.to}"] .bx`, w); if (!t) continue;
    const a = d.getBoundingClientRect(), b = t.getBoundingClientRect(), hot = d.closest('.hot') && !d.closest('.ob:not(.hot)') ? ' hot' : '';
    const x1 = a.left + a.width / 2 - R.left, y1 = a.top + a.height / 2 - R.top, fwd = b.left - R.left > x1 + 8;
    const x2 = fwd ? b.left - R.left - 1 : b.right - R.left + 1, y2 = b.top - R.top + Math.min(14, b.height / 2), k = fwd ? Math.max(18, (x2 - x1) / 2) : 34;
    p += `<path class="${hot}" d="M${x1} ${y1}C${x1 + k} ${y1} ${fwd ? x2 - k : x2 + k} ${y2} ${x2} ${y2}"/><path class="tip${hot}" d="M${x2} ${y2}l${fwd ? -7 : 7} -3.5v7z"/>`;
  }
  sv.innerHTML = p;
}

// ---------- 变量表 ----------
function traceTable(v, code) {
  const M = model(v), { S } = M, lines = code.split('\n'), rows = [], cols = new Map(), cur = [];
  for (let i = 1; i < S.length; i++) {
    const p = S[i - 1], d0 = M.stack(i - 1).length - 1; if (p.e === 'line') cur[d0] = p.l;
    const out = v.out.slice(p.o, S[i].o), ch = M.diff(i), by = new Map();
    for (const x of ch) { const o = M.obj(x.id, i); if (o.k === 'c' || o.k === 'f') continue; const l = x.d > d0 ? -S[i].l : cur[x.d]; if (!by.has(l)) by.set(l, []); by.get(l).push(x); }
    if (out && !by.has(p.l)) by.set(p.l, []);
    const now = {}; M.stack(i).forEach(([f, vs], d) => vs.forEach(([n, id]) => now[d + f + n] = M.rep(id, i)));
    for (const [l, xs] of by) {
      const hot = {}; for (const x of xs) { const k = x.d + x.f + x.n; if (!cols.has(k)) cols.set(k, x); hot[k] = 1; }
      rows.push({ l: Math.abs(l), call: l < 0, hot, now, out: l === p.l || by.size === 1 ? out : '', f: xs[0] && xs[0].f });
    }
  }
  const multi = [...cols.values()].some(c => c.d), err = v.err;
  const lay = c => { const ds = [...new Set([...cols.values()].filter(x => x.f === c.f).map(x => x.d))].sort((a, b) => a - b); return ds.length > 1 ? `(第${ds.indexOf(c.d) + 1}层)` : ''; };
  const head = [...cols.values()].map(c => `<th>${multi ? `<span class="muted">${c.d ? esc(c.f) + lay(c) : '全局'}.</span>` : ''}${esc(c.n)}</th>`).join('');
  const body = rows.map(r => `<tr><td class="muted">${r.l}</td><td>${r.call ? `<span class="muted">调用 ${esc(r.f)}()</span>` : `<pre>${hl(clip(lines[r.l - 1].trim(), 40))}</pre>`}</td>${[...cols.keys()].map(k => `<td class="${r.hot[k] ? 'new' : 'same'}">${k in r.now ? esc(clip(r.now[k], 34)) : ''}</td>`).join('')}<td>${outHTML(r.out.replace(/\n$/, '')).replace(/\n/g, '<span class="muted">⏎</span>')}</td></tr>`).join('');
  return h('div', { html: `<div class="ex" style="border:0"><p>每执行一行，只要有变量变化或者有输出，就写一行。<b>这就是考试时该在草稿纸上画的表。</b></p></div><div class="tt" tabindex="0" role="region" aria-label="变量表"><table><thead><tr><th>行号</th><th>执行的语句</th>${head}<th>输出</th></tr></thead><tbody>${body}</tbody></table></div>${err ? `<div class="ex err">最后因为 ${esc(err)} 终止。</div>` : ''}` });
}

// ---------- 代码块 ----------
function copyBtn(get) {
  return h('button.ib', { type: 'button', 'aria-label': '复制代码', title: '复制代码', html: ic('copy'), onclick: async () => { try { await navigator.clipboard.writeText(get()); toast('已复制'); } catch { toast('复制失败，请手动选择代码'); } } });
}
function codeBlock(cid, opt = {}) {
  const c = DATA.codes[cid], root = h('div.cb', { 'data-cid': cid }), body = h('div');
  let k = 0, mode = opt.mode || 'code', open = !st.guess;
  const V = () => c.v[k] || {}, src = () => V().code || c.code, hasTr = c.v.some(v => v.tr && v.tr.steps.length > 2);
  const tabs = hasTr && seg([['code', '代码'], ['step', '逐步执行'], ['table', '变量表']], mode, m => { mode = m; draw(); }, '查看方式');
  root.append(h('header', null, h('h4', null, c.t || '代码', c.p && h('small', null, c.p)), tabs, copyBtn(src)));
  if (c.v.length > 1) root.append(h('div.vars', null, c.v.some(v => v.code) && !c.v.some(v => /^输入/.test(v.n)) ? '试不同的调用' : '试不同的情况', seg(c.v.map((v, i) => [i, v.n]), 0, i => { k = i; if (st.guess && mode === 'code') open = false; draw(); }, '选择情况')));
  root.append(body);
  const notes = () => { const n = Object.entries(c.notes); return n.length ? h('ol', { html: n.map(([l, t]) => `<li><span>第 ${l} 行</span><div>${t}</div></li>`).join('') }) : null; };
  const expl = () => c.x || Object.keys(c.notes).length ? h('div.ex', { html: c.x }, notes()) : null;
  function draw() {
    body.textContent = ''; const v = V();
    if (mode === 'step' && v.tr) { const s = stepper(v, src(), c.notes, !!c.py); body.append(s); if (opt.at) { s.go(opt.at); opt.at = 0; } if (c.x) body.append(h('div.ex', { html: c.x })); return; }
    if (mode === 'table' && v.tr) { body.append(traceTable(v, src())); return; }
    body.append(h('div.src', { html: codeHTML(src()), tabindex: 0, role: 'region', 'aria-label': '代码' }));
    if (!c.v.length) { if (c.static) body.append(outPanel({ out: c.static })); const e = expl(); if (e) body.append(e); return; }
    if (open) { body.append(outPanel(v)); const e = expl(); if (e) body.append(e); }
    else body.append(h('div.ask', null, '先在心里写出结果，再对答案', bt('显示输出', () => { open = true; draw(); })));
  }
  draw(); return root;
}
function quickInit(el) {
  const show = li => { const b = $('.ans', li); if (li.classList.contains('open')) return; b.textContent = b.dataset.a; if (/Error$/.test(b.dataset.a)) b.classList.add('bad'); li.classList.add('open'); };
  $$('li', el).forEach(li => { const b = $('.ans', li); b.setAttribute('aria-label', '显示答案'); b.onclick = () => { show(li); b.removeAttribute('aria-label'); }; if (!st.guess) show(li); const c = $('code', li); c.innerHTML = hl(c.textContent).join('\n'); });
  if (st.guess) $('h4', el).append(bt('全部显示', () => $$('li', el).forEach(show)));
}

// ---------- 判分 ----------
const norm = s => s.normalize('NFKC').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/。/g, '.').replace(/\s+$/, '');
const linesOf = s => { const a = s.replace(/\r/g, '').split('\n').map(x => x.replace(/\s+$/, '')); while (a.length && !a[a.length - 1]) a.pop(); return a; };
const isErr = s => /^[A-Z]\w*Error$/.test(s);
function same(e, g) { if (isErr(e)) return new RegExp('^' + e + '\\b', 'i').test(norm(g).trim()) || (e === 'FileNotFoundError' && /^(IO|OS)Error/i.test(g.trim())); return norm(e) === norm(g); }
function why(e, g) {
  const a = norm(e), b = norm(g), sp = s => s.replace(/\s+/g, ''), qt = s => s.replace(/['"]/g, '');
  if (isErr(e)) return /error|报错|错误/i.test(g) ? '错误类型不对' : '这里应该报错';
  if (isErr(b.split(':')[0])) return '这里不会报错';
  if (sp(a) === sp(b)) return '空格不对';
  if (a.toLowerCase() === b.toLowerCase()) return '大小写不对';
  if (qt(a) === qt(b)) return a.length < b.length ? '直接打印字符串时不带引号' : '容器里的字符串要带引号';
  if (sp(qt(a)) === sp(qt(b))) return '引号和空格不对';
  if (a !== '' && b !== '' && !isNaN(a) && +a === +b) return /\./.test(a) ? '结果是 float，要写小数点' : '结果是 int，没有小数点';
  const f = s => s.replace(/(\d)\.0\b/g, '$1'); if (f(a) === f(b)) return '注意 int 和 float 的区别（有没有 .0）';
  const br = s => s.replace(/[[\](){}]/g, ''); if (br(a) === br(b)) return '括号类型不对：列表 []，元组 ()，集合和字典 {}';
  if (sp(a).replace(/,/g, '') === sp(b).replace(/,/g, '')) return '逗号不对';
  return '';
}
function grade(q, ans) {
  if (q.opts) { const k = q.opts.findIndex(o => o[1]); return { ok: +ans === k && ans !== '' && ans != null, pick: ans, k }; }
  const E = linesOf(q.a), G = linesOf(ans || ''), n = E.length, m = G.length, rows = [];
  if (n === m) E.forEach((e, i) => rows.push([e, G[i], same(e, G[i])]));
  else { // 行数不同：用最长公共子序列对齐
    const L = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = same(E[i], G[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && same(E[i], G[j])) rows.push([E[i++], G[j++], true]);
      else if (i < n && j < m && L[i + 1][j + 1] === L[i][j]) rows.push([E[i++], G[j++], false]);
      else if (j >= m || (i < n && L[i + 1][j] >= L[i][j + 1])) rows.push([E[i++], null, false]);
      else rows.push([null, G[j++], false]);
    }
  }
  return { ok: rows.length > 0 && rows.every(r => r[2]), rows, n, m };
}
const sps = s => s === null ? null : esc(s).replace(/^ +| +$| {2,}/g, x => `<span class="sp">${'·'.repeat(x.length)}</span>`);
function diffView(q, g, blank) {
  if (q.opts) return h('div.diff.' + (g.ok ? 'good' : 'bad'), null, h('div.hd', { style: 'border:0' }, g.ok ? '选对了' : blank ? '正确选项已标出' : '选错了，正确选项已标出'));
  const bad = g.rows.filter(r => !r[2]).length;
  let t = g.ok ? '完全正确' : blank ? '参考答案' : `有 ${bad} 行不对` + (g.m < g.n ? `，少写了 ${g.n - g.m} 行` : g.m > g.n ? `，多写了 ${g.m - g.n} 行` : '');
  if (blank) return h('div.diff', null, h('div.hd', null, t), h('div.out', { style: 'border:0', html: `<pre>${esc(q.a)}</pre>` }));
  return h('div.diff.' + (g.ok ? 'good' : 'bad'), null, h('div.hd', null, t), h('div.scroll', { html: `<table><thead><tr><th></th><th>正确答案</th><th>你的答案</th></tr></thead><tbody>${g.rows.map(([e, m, ok], i) => `<tr class="${ok ? 'r1' : 'r0'}"><td class="muted">${i + 1}</td><td>${e === null ? '<span class="none">没有这一行</span>' : sps(e) || '<span class="none">空行</span>'}</td><td>${m === null ? '<span class="none">漏写</span>' : sps(m) || '<span class="none">空行</span>'}${!ok && e !== null && m !== null && why(e, m) ? `<small>${why(e, m)}</small>` : ''}</td></tr>`).join('')}</tbody></table>` }));
}
function mark(q, ok) { const r = st.q[q.id] || (st.q[q.id] = { n: 0 }); r.n++; r.ok = ok; if (!ok) r.bad = true; else if (r.bad) { r.bad = false; r.was = true; } save(); }

// 题目主体：代码、输入、作答区
function qBody(q, val, onInput) {
  const parts = [];
  if (q.code) parts.push(h('div.cb', null, h('header', null, h('h4', null, '阅读代码'), copyBtn(() => q.code)), h('div.src', { html: codeHTML(q.code), tabindex: 0, role: 'region', 'aria-label': '代码' })));
  if (q.in) parts.push(h('div', null, h('div.lab', null, '运行时从键盘依次输入'), h('div.scroll', null, h('pre.plain', null, q.in))));
  if (q.file) parts.push(h('div', null, h('div.lab', null, `文件 ${q.file[0]} 的内容`), h('div.scroll', null, h('pre.plain', null, q.file[1].replace(/\n$/, '')))));
  const ask = q.ask || (q.opts ? '' : '写出程序的输出结果。'); if (ask) parts.push(h('p.ask2', { html: ask }));
  let get;
  if (q.opts) {
    const box = h('div', { role: 'radiogroup', 'aria-label': '选项' }); q.opts.forEach(([t], i) => box.append(h('label.opt', null, h('input', { type: 'radio', name: 'o-' + q.id, value: i, checked: val !== '' && val != null && +val === i, onchange: () => onInput && onInput(String(i)) }), h('span', null, t))));
    parts.push(box); get = () => { const c = $('input:checked', box); return c ? c.value : ''; };
    get.show = g => $$('.opt', box).forEach((e, i) => { $('input', e).disabled = true; e.classList.toggle('r1', i === g.k); e.classList.toggle('r0', String(i) === g.pick && i !== g.k); });
  } else {
    const ta = h('textarea', { id: 'a-' + q.id, spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', rows: 4, value: val || '', placeholder: '一行输出写一行', oninput: e => { grow(e.target); onInput && onInput(e.target.value); } });
    const grow = t => { t.style.height = 'auto'; t.style.height = Math.max(112, t.scrollHeight + 2) + 'px'; }; setTimeout(() => ta.isConnected && grow(ta));
    parts.push(h('div', null, h('label.lab', { for: 'a-' + q.id, style: 'display:block' }, '你的答案'), ta)); get = () => ta.value; get.show = () => { ta.readOnly = true; }; get.el = ta;
  }
  return { parts, get };
}
function qReview(q) {
  const box = h('div', { style: 'display:grid;gap:18px' });
  box.append(h('div.ex', { style: 'border:1px solid var(--line);border-radius:10px', html: '<div class="lab">解释</div>' + q.x }));
  if (q.v && q.v.tr && q.v.tr.steps.length > 2) {
    let m = ''; const slot = h('div'), s = seg([['step', '逐步执行'], ['table', '变量表']], '', x => { m = m === x ? '' : x; if (!m) s.set(''); slot.textContent = ''; if (m === 'step') slot.append(h('div.cb', null, stepper(q.v, q.code))); if (m === 'table') slot.append(h('div.cb', null, traceTable(q.v, q.code))); }, '查看执行过程');
    box.append(h('div.row', null, h('span.small.muted', null, '看执行过程'), s), slot);
  } else if (q.v && /\x01/.test(q.v.out)) box.append(h('div.cb', null, outPanel(q.v, '屏幕上看到的完整内容')));
  return box;
}
const lvl = n => `<span class="lv" title="难度 ${n} / 3" role="img" aria-label="难度 ${n}">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const stat = q => { const r = st.q[q.id]; return !r ? `<span title="没做过">${ic('todo')}</span>` : r.ok ? `<span class="ok" title="做对了">${ic('ok')}</span>` : `<span class="no" title="做错了">${ic('no')}</span>`; };

// ---------- 侧栏和外观（两个版本共用，各自提供 side() 和 curNav） ----------
const ring = p => `<svg class="ring${p >= 1 ? ' full' : ''}" viewBox="0 0 16 16" aria-hidden="true"><circle class="a" cx="8" cy="8" r="6"/>${p > 0 ? `<circle class="b" cx="8" cy="8" r="6" stroke-dasharray="${(37.7 * p).toFixed(1)} 40"/>` : ''}</svg>`;
const sideFoot = () => h('div.foot', null, h('a.nv', { href: GITHUB, target: '_blank', rel: 'noopener', html: ic('github') + '<span>GitHub 主页</span>' }), h('button.nv', { type: 'button', style: 'width:100%', onclick: theme, html: ic('theme') + `<span>${{ '': '跟随系统', light: '浅色', dark: '深色' }[st.theme]}外观</span>` }));
function applyTheme() { const r = document.documentElement; if (st.theme) r.dataset.theme = st.theme; }
function theme() { st.theme = { '': 'light', light: 'dark', dark: '' }[st.theme]; if (!st.theme) delete document.documentElement.dataset.theme; applyTheme(); save(); side(curNav); }
function navOpen() { document.body.classList.add('nav'); $('#menu').setAttribute('aria-expanded', 'true'); $('#side a').focus(); }
function navClose() { document.body.classList.remove('nav'); $('#menu').setAttribute('aria-expanded', 'false'); }
$('#menu').onclick = navOpen; $('#veil').onclick = navClose;
$('#skip').onclick = e => { e.preventDefault(); $('#main').focus(); };
addEventListener('keydown', e => { if (e.key === 'Escape') navClose(); });
