// ---------- 交互演示：每个函数收到一个空容器 b，往里放控件和结果 ----------
// 把 JS 的数写成 Python 的样子
function pyf(x) {
  if (Number.isNaN(x)) return 'nan'; if (!Number.isFinite(x)) return x > 0 ? 'inf' : '-inf';
  if (Object.is(x, -0)) return '-0.0';
  const a = Math.abs(x);
  if (a && (a >= 1e16 || a < 1e-4)) return x.toExponential().replace(/e([+-])(\d)$/, 'e$10$2');
  const s = String(x); return /[.e]/.test(s) ? s : s + '.0';
}
const pys = s => s.includes("'") && !s.includes('"') ? `"${s}"` : `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\t/g, '\\t')}'`;
const pyv = v => typeof v === 'string' ? pys(v) : Array.isArray(v) ? '[' + v.map(pyv).join(', ') + ']' : v === true ? 'True' : v === false ? 'False' : v === null ? 'None' : String(v);
const qbox = (t, sm, cls = '') => `<span class="q ${cls}">${sm != null ? `<small>${esc(sm)}</small>` : ''}${esc(t)}</span>`;
const say = () => h('div.say', { 'aria-live': 'polite' });
const res = () => h('div.res');
const toInt = s => { s = s.trim().replace(/^−/, '-'); return /^[+-]?\d{1,9}$/.test(s) ? parseInt(s, 10) : /^0[xX][\da-fA-F]{1,7}$/.test(s) ? parseInt(s, 16) : /^0[bB][01]{1,30}$/.test(s) ? parseInt(s.slice(2), 2) : /^0[oO][0-7]{1,9}$/.test(s) ? parseInt(s.slice(2), 8) : null; };

const DEMO = {
  base: ['进制转换', '输入一个非负整数，可以带 0b、0o、0x 前缀。', b => {
    let x = '59', R = 2; const o = h('div.two'), t = say();
    const draw = () => {
      const n = toInt(x); o.textContent = ''; if (n === null || n < 0) { t.textContent = '请输入一个非负整数，例如 59、0x5A、0b1011010。'; return; }
      const D = '0123456789ABCDEF', ds = n.toString(R).toUpperCase(), pre = { 2: '0b', 8: '0o', 16: '0x' }[R]; let rows = '', m = n;
      do { rows += `<tr><td>${m} ÷ ${R}</td><td>${Math.floor(m / R)}</td><td><b>${D[m % R]}</b></td></tr>`; m = Math.floor(m / R); } while (m);
      o.append(h('div', { html: `<div class="lab">除 ${R} 取余</div><div class="scroll"><table style="max-width:300px"><thead><tr><th>算式</th><th>商</th><th>余数</th></tr></thead><tbody>${rows}</tbody></table></div><div class="small muted">余数从下往上读</div>` }),
        h('div', { html: `<div class="lab">结果</div><div class="res">${pre}${ds.toLowerCase()}</div><div class="lab" style="margin-top:14px">按权展开验证</div><div class="mono" style="font-size:14px;overflow-wrap:anywhere">${[...ds].map((d, i) => [D.indexOf(d), ds.length - 1 - i]).filter(([d]) => d).map(([d, i]) => `${d}×${R}<sup>${i}</sup>`).join(' + ') || '0'} = ${n}</div>` }));
      const bs = n.toString(2), pad = bs.padStart(Math.ceil(bs.length / 4) * 4, '0').match(/.{4}/g);
      t.innerHTML = `<div class="lab">二进制每 4 位对应 1 位十六进制</div><div class="bx2">${pad.map(g => qbox(g, parseInt(g, 2).toString(16).toUpperCase())).join('')}</div>`;
    };
    b.append(h('div.ctl', null, field('整数', x, v => { x = v; draw(); }, 12), seg([[2, '二进制'], [8, '八进制'], [16, '十六进制']], R, v => { R = v; draw(); }, '目标进制')), o, t); draw();
  }],

  ieee: ['单精度浮点数的 32 位', '改数字，或者直接点某一位把它翻转。', b => {
    const dv = new DataView(new ArrayBuffer(4)); dv.setFloat32(0, 6.5);
    const bits = h('div.bits'), t = say(), f = field('数值', '6.5', v => { const n = Number(v); if (v.trim() && !Number.isNaN(n)) { dv.setFloat32(0, n); draw(); } else t.textContent = '请输入一个数，例如 6.5 或 -0.1。'; }, 10);
    const draw = () => {
      const u = dv.getUint32(0); bits.textContent = '';
      for (let i = 31; i >= 0; i--) { const v = u >>> i & 1; bits.append(h('button.' + (i === 31 ? 'g' : i > 22 ? 'e' : v ? 'on' : 'z'), { type: 'button', 'aria-label': `第 ${i} 位，现在是 ${v}`, style: v ? 'font-weight:700' : 'opacity:.7', onclick: () => { dv.setUint32(0, (u ^ (1 << i)) >>> 0); f.input.value = String(+dv.getFloat32(0).toPrecision(9)); draw(); } }, String(v))); if (i === 31 || i === 23) bits.append(h('span.gap')); }
      const S = u >>> 31, E = u >>> 23 & 255, F = u & 0x7fffff, x = dv.getFloat32(0);
      const head = `<span style="color:var(--red)">符号位 S = ${S}</span>，<span style="color:var(--ok)">指数位 E = ${E.toString(2).padStart(8, '0')} = ${E}</span>，<span style="color:var(--acc)">小数位 F</span><br>`;
      t.innerHTML = head + (E === 255 ? '指数位全是 1，表示无穷大或者 NaN。' : E === 0 ? (F ? '指数位全是 0，是非规格化数，公式略有不同。' : '全部是 0，表示 0。') : `值 = (−1)<sup>${S}</sup> × 2<sup>${E} − 127</sup> × 1.F = ${S ? '−' : ''}2<sup>${E - 127}</sup> × ${1 + F / 8388608} = <b>${pyf(x)}</b>`);
    };
    b.append(h('div.ctl', null, f, ...[['6.5', 6.5], ['0.1', .1], ['-1', -1]].map(([s, v]) => bt(s, () => { f.input.value = s; dv.setFloat32(0, v); draw(); }))), h('div.scroll', null, bits), t); draw();
  }],

  arith: ['四种容易算错的运算', '写小数点就是 float，不写就是 int。试试负数。', b => {
    let a = '-7', c = '2'; const tb = h('div.scroll'), line = h('div.scroll'), t = say();
    const num = s => { s = s.trim().replace(/^−/, '-'); return /^[+-]?\d{1,12}$/.test(s) ? { v: Number(s), f: false } : /^[+-]?(\d+\.\d*|\.\d+|\d+(\.\d*)?[eE][+-]?\d+)$/.test(s) ? { v: Number(s), f: true } : null; };
    const draw = () => {
      const x = num(a), y = num(c); line.textContent = ''; if (!x || !y) { tb.textContent = ''; t.textContent = '请输入数字，例如 -7 或 7.0。'; return; }
      const X = a.trim(), Y = c.trim(), fl = x.f || y.f, p = v => fl ? pyf(v) : String(v), Z = 'ZeroDivisionError', neg = Y.startsWith('-') ? `(${Y})` : Y; let q, m;
      if (y.v) { m = x.v % y.v; if (m && (m < 0) !== (y.v < 0)) m += y.v; q = Math.round((x.v - m) / y.v); if (Object.is(m, -0) || (m === 0)) m = 0; if (q === 0) q = 0; }
      let pw; if (!x.v && y.v < 0) pw = Z; else if (!fl && y.v >= 0) pw = Math.abs(x.v) < 2 || y.v * Math.log10(Math.abs(x.v)) < 60 ? (BigInt(x.v) ** BigInt(y.v)).toString() : '（太大，不显示）'; else { const r = x.v ** y.v; pw = Number.isNaN(r) ? '复数' : pyf(r); }
      const r = [[`${X} / ${Y}`, y.v ? pyf(x.v / y.v) : Z, '永远是 float'], [`${X} // ${Y}`, y.v ? p(q) : Z, '向下取整（往数轴左边）'], [`${X} % ${Y}`, y.v ? p(m) : Z, '余数的符号跟除数走'], [`int(${X} / ${Y})`, y.v ? String(Math.trunc(x.v / y.v)) : Z, '砍掉小数（往 0 靠）'], [`${X.startsWith('-') ? `(${X})` : X} ** ${Y}`, pw, fl ? '有 float，结果是 float' : y.v < 0 ? '指数为负，结果是 float' : '两个 int 得 int']];
      tb.innerHTML = `<table><thead><tr><th>表达式</th><th>结果</th><th>规则</th></tr></thead><tbody>${r.map(([e, v, n]) => `<tr><td>${esc(e)}</td><td><b${v === Z ? ' class="err"' : ''}>${v}</b></td><td class="w muted">${n}</td></tr>`).join('')}</tbody></table>`;
      if (!y.v) { t.textContent = '除数是 0，前四个都会报 ZeroDivisionError。'; return; }
      const d = x.v / y.v, tr = Math.trunc(d), lo = Math.min(q, tr, 0) - 1, hi = Math.max(q, tr, 0) + 1;
      if (hi - lo <= 16) {
        const W = 560, at = v => 20 + (v - lo) / (hi - lo) * (W - 40); let s = `<line x1="10" x2="${W - 10}" y1="52" y2="52" stroke="var(--line2)"/>`;
        for (let k = lo; k <= hi; k++) s += `<line x1="${at(k)}" x2="${at(k)}" y1="48" y2="56" stroke="var(--ink3)"/><text x="${at(k)}" y="74" text-anchor="middle" font-size="13" style="fill:var(--ink3)">${k}</text>`;
        s += `<circle cx="${at(d)}" cy="52" r="5" fill="var(--ink)" stroke="none"/>`;
        if (d !== q) s += `<path d="M${at(d)} 44Q${(at(d) + at(q)) / 2} 22 ${at(q)} 44" stroke="var(--acc)"/><text x="${(at(d) + at(q)) / 2}" y="20" text-anchor="middle" font-size="13" style="fill:var(--acc)">//</text>`;
        if (d !== tr && tr !== q) s += `<path d="M${at(d)} 44Q${(at(d) + at(tr)) / 2} 22 ${at(tr)} 44" stroke="var(--red)"/><text x="${(at(d) + at(tr)) / 2}" y="20" text-anchor="middle" font-size="13" style="fill:var(--red)">int()</text>`;
        line.innerHTML = `<svg viewBox="0 0 ${W} 82" width="${W}" height="82" role="img" aria-label="数轴">${s}</svg>`;
      }
      t.innerHTML = `验算：<code>${esc(neg)} × ${p(q)} + ${p(m)} = ${p(q * y.v + m)}</code>，${tr !== q ? '// 和 int() 的方向不同，结果差 1。' : '这里 // 和 int() 结果相同，换成负数再试。'}`;
    };
    b.append(h('div.ctl', null, field('a', a, v => { a = v; draw(); }, 7), field('b', c, v => { c = v; draw(); }, 7)), tb, line, t); draw();
  }],

  chain: ['连写比较的两种读法', 'PPT 按 C 语言的方式从左往右算；Python 表示两个条件同时成立。', b => {
    const O = ['<', '<=', '>', '>=', '==', '!='], s = { a: '5', p: '>', b: '3', q: '==', c: 'True' }, o = h('div.two'), t = say();
    const val = x => x === 'True' ? 1 : x === 'False' ? 0 : /^-?\d+(\.\d+)?$/.test(x.trim()) ? +x : null, cmp = (x, p, y) => ({ '<': x < y, '<=': x <= y, '>': x > y, '>=': x >= y, '==': x === y, '!=': x !== y })[p], T = v => v ? 'True' : 'False';
    const draw = () => {
      const [x, y, z] = [s.a, s.b, s.c].map(val); if ([x, y, z].includes(null)) { t.textContent = '请输入数字，或者 True、False。'; o.textContent = ''; return; }
      const l = cmp(x, s.p, y), r = cmp(y, s.q, z), py = l && r, cc = cmp(+l, s.q, z);
      o.innerHTML = `<div class="pan"><div class="lab">Python 的实际规则</div><div class="mono small">(${esc(s.a + ' ' + s.p + ' ' + s.b)}) and (${esc(s.b + ' ' + s.q + ' ' + s.c)})<br>${T(l)} and ${T(r)}</div><div class="res">${T(py)}</div></div><div class="pan"><div class="lab">PPT 第 43 页的读法</div><div class="mono small">(${esc(s.a + ' ' + s.p + ' ' + s.b)}) ${esc(s.q)} ${esc(s.c)}<br>${T(l)} ${esc(s.q)} ${esc(s.c)}</div><div class="res muted">${T(cc)}</div></div>`;
      t.innerHTML = py === cc ? '这组数两种读法结果相同，看不出区别。' : `两种读法结果<b>不同</b>。直接运行 <code>print(${esc([s.a, s.p, s.b, s.q, s.c].join(' '))})</code>，输出的是 <b>${T(py)}</b>。`;
    };
    const f = k => field('', s[k], v => { s[k] = v; draw(); }, 5, { 'aria-label': k }), op = k => h('select', { 'aria-label': '运算符', onchange: e => { s[k] = e.target.value; draw(); } }, O.map(x => h('option', { selected: x === s[k] }, x)));
    b.append(h('div.ctl', null, f('a'), op('p'), f('b'), op('q'), f('c')), o, t); draw();
  }],

  range: ['range 会产生哪些数', '改三个参数，看看停在哪里。', b => {
    const s = { a: '1', b: '10', c: '3' }, o = h('div.bx2'), t = say();
    const draw = () => {
      const [x, y, z] = [s.a, s.b, s.c].map(toInt); o.textContent = ''; if ([x, y, z].includes(null)) { t.textContent = '三个参数都必须是整数。'; return; }
      if (!z) { t.innerHTML = '步长不能是 0，会报 <code>ValueError</code>。'; return; }
      const r = []; let k = x; while ((z > 0 ? k < y : k > y) && r.length < 61) { r.push(k); k += z; }
      o.innerHTML = r.slice(0, 60).map((v, i) => qbox(v, '第 ' + (i + 1) + ' 次', 'on')).join('') + (r.length <= 60 ? qbox(k, '停', 'off') : '<span class="q off">…</span>');
      t.innerHTML = r.length > 60 ? '次数太多，只显示前 60 个。' : r.length ? `共循环 <b>${r.length}</b> 次。下一个是 ${k}，已经${k === y ? '到达' : '越过'}终点 ${y}，所以不取。循环结束后，循环变量还留着最后的值 <b>${r[r.length - 1]}</b>。` : `一次都不执行：起点 ${x} 按步长 ${z} 走不到 ${y}。`;
    };
    b.append(h('div.ctl', null, field('start', s.a, v => { s.a = v; draw(); }, 4), field('stop', s.b, v => { s.b = v; draw(); }, 4), field('step', s.c, v => { s.c = v; draw(); }, 4), ...[['倒着数', '5', '0', '-1'], ['空循环', '5', '0', '1']].map(([n, x, y, z]) => bt(n, () => { [s.a, s.b, s.c] = [x, y, z]; $$('input', b).forEach((e, i) => e.value = [x, y, z][i]); draw(); }))), o, t); draw();
  }],

  bits: ['位运算', '上半部分看每一位怎么算，下半部分看 x & (x - 1) 怎样消掉 1。', b => {
    let x = 12, y = 10, op = '&', z = 9999, n = 0; const o = h('div.scroll'), t = say(), o2 = h('div.scroll'), t2 = say();
    const bt8 = (v, w = 8) => (v & (2 ** w - 1)).toString(2).padStart(w, '0');
    const row = (l, s, hi) => `<tr><td class="w muted">${l}</td><td><span class="bits" style="flex-wrap:nowrap">${[...s].map((c, i) => `<span class="${c === '1' ? 'on' : ''}" style="${hi === i ? 'outline:2px solid var(--red)' : ''}">${c}</span>${(s.length - 1 - i) % 4 === 0 && i < s.length - 1 ? '<span class="gap"></span>' : ''}`).join('')}</span></td></tr>`;
    const draw = () => {
      const r = { '&': x & y, '|': x | y, '^': x ^ y, '<<': x << y, '>>': x >> y, '~': ~x }[op], sh = op === '<<' || op === '>>', w = op === '<<' ? 16 : 8;
      o.innerHTML = `<table style="width:auto"><tbody>${row('a = ' + x, bt8(x, w))}${sh || op === '~' ? '' : row('b = ' + y, bt8(y, w))}${row('结果', bt8(r, w))}</tbody></table>`;
      t.innerHTML = `<code>${op === '~' ? '~' + x : `${x} ${esc(op)} ${y}`}</code> = <b>${r}</b>。${{ '&': '两个都是 1 才得 1。', '|': '有一个 1 就得 1。', '^': '相同得 0，不同得 1。', '<<': `左移 ${y} 位，相当于乘 ${2 ** y}。`, '>>': `右移 ${y} 位，相当于整除 ${2 ** y}。`, '~': '每一位翻转，数值等于 −a − 1。' }[op]}`;
    };
    const draw2 = () => { const s = bt8(z, 16), last = s.lastIndexOf('1'); o2.innerHTML = `<table style="width:auto"><tbody>${row('x = ' + z, s, last)}${z ? row('x − 1 = ' + (z - 1), bt8(z - 1, 16)) : ''}</tbody></table>`; t2.innerHTML = z ? `已经消掉 ${n} 个 1。下一次会消掉红框里最右边的 1。` : `x 变成 0，循环结束，count = <b>${n}</b>，正好是 1 的个数。`; go.disabled = !z; };
    const go = bt('x = x & (x - 1)', () => { z &= z - 1; n++; draw2(); }, '.pri');
    const set = (k, v) => { const i = toInt(v); if (i === null || i < 0 || i > 255) { t.textContent = '请输入 0 到 255 的整数。'; return; } k ? y = i : x = i; if ((op === '<<' || op === '>>') && y > 8) { t.textContent = '移位时 b 取 0 到 8。'; return; } draw(); };
    b.append(h('div.ctl', null, field('a', '12', v => set(0, v), 5), field('b', '10', v => set(1, v), 5), seg([['&', '&'], ['|', '|'], ['^', '^'], ['~', '~a'], ['<<', '<<'], ['>>', '>>']], op, v => { op = v; if ((v === '<<' || v === '>>') && y > 8) { y = 2; $$('input', b)[1].value = 2; } draw(); }, '运算')), o, t, h('div', { style: 'border-top:1px solid var(--line);padding-top:14px;display:grid;gap:12px' }, h('div.ctl', null, go, bt('回到 9999', () => { z = 9999; n = 0; draw2(); })), o2, t2)); draw(); draw2();
  }],

  strcmp: ['字符串比较', '逐个字符比编码，分出胜负就停。', b => {
    let x = 'apple', y = 'Apple'; const o = h('div.scroll'), t = say();
    const draw = () => {
      const A = [...x], B = [...y]; let i = 0; while (i < A.length && i < B.length && A[i] === B[i]) i++;
      const row = (S, n) => `<tr><td class="w muted">${n}</td><td><div class="bx2" style="flex-wrap:nowrap">${S.map((c, k) => qbox(c === ' ' ? '␣' : c, c.codePointAt(0), k === i ? 'on' : k > i ? 'off' : '')).join('') || '<span class="q off">空串</span>'}</div></td></tr>`;
      o.innerHTML = `<table style="width:auto"><tbody>${row(A, 'a')}${row(B, 'b')}</tbody></table>`;
      const end = i >= A.length && i >= B.length, lt = !end && (i >= A.length || (i < B.length && A[i].codePointAt(0) < B[i].codePointAt(0)));
      t.innerHTML = end ? '每个字符都相同，<b>a == b</b>。' : i >= A.length || i >= B.length ? `前 ${i} 个字符相同，${lt ? 'a' : 'b'} 先结束，短的更小，所以 <b>a ${lt ? '&lt;' : '&gt;'} b</b>。` : `下标 ${i} 处第一次不同：${esc(pys(A[i]))} 的编码 ${A[i].codePointAt(0)} ${lt ? '&lt;' : '&gt;'} ${esc(pys(B[i]))} 的编码 ${B[i].codePointAt(0)}，所以 <b>a ${lt ? '&lt;' : '&gt;'} b</b>，后面的不用看了。`;
    };
    const set = (p, q) => { x = p; y = q; $$('input', b).forEach((e, k) => e.value = [p, q][k]); draw(); };
    b.append(h('div.ctl', null, field('a', x, v => { x = v; draw(); }, 10), field('b', y, v => { y = v; draw(); }, 10), bt("'10' 和 '9'", () => set('10', '9')), bt('前缀', () => set('ab', 'abc'))), o, t); draw();
  }],

  slice: ['切片 s[m:n:step]', '留空表示省略。上面一行是正下标，下面一行是负下标。', b => {
    const s = { t: 'Hello all', m: '3', n: '6', k: '' }, o = h('div.scroll'), r = res(), t = say();
    const draw = () => {
      const S = [...s.t], L = S.length, g = x => x.trim() === '' ? null : toInt(x) === null ? undefined : toInt(x), m = g(s.m), n = g(s.n), k = g(s.k);
      if ([m, n, k].includes(undefined)) { t.textContent = '下标要写整数，或者留空。'; return; } if (k === 0) { r.textContent = ''; t.textContent = '步长不能是 0，会报 ValueError。'; return; }
      const st = k ?? 1, fix = (v, lo, hi) => Math.min(hi, Math.max(lo, v < 0 ? v + L : v)), a = m === null ? (st > 0 ? 0 : L - 1) : st > 0 ? fix(m, 0, L) : fix(m, -1, L - 1), z = n === null ? (st > 0 ? L : -1) : st > 0 ? fix(n, 0, L) : fix(n, -1, L - 1), I = [];
      for (let i = a; st > 0 ? i < z : i > z; i += st) I.push(i);
      o.innerHTML = `<div class="bx2" style="flex-wrap:nowrap;width:max-content">${S.map((c, i) => `<span class="q${I.includes(i) ? ' on' : ''}"><small>${i}</small>${c === ' ' ? '␣' : esc(c)}<small>${i - L}</small></span>`).join('')}</div>`;
      r.textContent = `s[${s.m}:${s.n}${s.k.trim() ? ':' + s.k : ''}]  →  ${pys(I.map(i => S[i]).join(''))}`;
      t.innerHTML = I.length ? `取了 ${I.length} 个字符，下标 ${I.length > 12 ? I.slice(0, 12).join('、') + '…' : I.join('、')}。${n !== null && st > 0 && n >= 0 && n < L ? `注意<b>不包含</b>下标 ${n}。` : ''}${(m !== null && Math.abs(m) > L) || (n !== null && Math.abs(n) > L) ? '下标越界也不报错，能取多少取多少。' : ''}` : '得到空串，不会报错。';
    };
    const F = (l, k, z) => field(l, s[k], v => { s[k] = v; draw(); }, z), set = (m, n, k) => { s.m = m; s.n = n; s.k = k; $$('input', b).forEach((e, i) => { if (i) e.value = [0, m, n, k][i]; }); draw(); };
    b.append(h('div.ctl', null, F('s', 't', 12), F('m', 'm', 3), F('n', 'n', 3), F('step', 'k', 3)), h('div.row', null, bt('s[:4]', () => set('', '4', '')), bt('s[-3:]', () => set('-3', '', '')), bt('s[::-1]', () => set('', '', '-1')), bt('s[5:100]', () => set('5', '100', ''))), o, r, t); draw();
  }],

  listplay: ['列表函数：改不改原列表，返回什么', '依次点按钮，注意“返回值”那一行。', b => {
    let L, log = []; const o = h('div.bx2'), r = h('div.pan'), nested = () => L.some(Array.isArray);
    const E = (t, m) => { throw [t, m]; }, cmp = (a, c) => a - c, so = () => { if (nested()) E('TypeError', '列表里混有列表和整数，无法比较大小'); };
    const ops = [['L.append(50)', () => { L.push(50); return null; }], ['L.append([1, 2])', () => { L.push([1, 2]); return null; }], ['L.extend([1, 2])', () => { L.push(1, 2); return null; }], ['L.insert(1, 15)', () => { L.splice(1, 0, 15); return null; }], ['L.remove(20)', () => { const i = L.indexOf(20); if (i < 0) E('ValueError', '列表里没有 20'); L.splice(i, 1); return null; }], ['L.pop()', () => L.length ? L.pop() : E('IndexError', '从空列表弹出')], ['L.pop(2)', () => L.length > 2 ? L.splice(2, 1)[0] : E('IndexError', '没有下标 2')], ['del L[1]', () => { if (L.length < 2) E('IndexError', '没有下标 1'); L.splice(1, 1); }], ['L.sort()', () => { so(); L.sort(cmp); return null; }], ['L.reverse()', () => { L.reverse(); return null; }], ['sorted(L)', () => { so(); return [...L].sort(cmp); }], ['L.index(30)', () => { const i = L.indexOf(30); return i < 0 ? E('ValueError', '列表里没有 30') : i; }], ['len(L)', () => L.length], ['L[1:3]', () => L.slice(1, 3)], ['L + [9]', () => [...L, 9]]];
    const draw = (hot) => { o.innerHTML = L.map((v, i) => qbox(pyv(v), i, hot ? 'on' : '')).join('') || '<span class="q off">空列表</span>'; r.innerHTML = log.length ? log.slice(-4).map((x, i, a) => `<div class="mono small"${i < a.length - 1 ? ' style="opacity:.55"' : ''}><b>${esc(x[0])}</b>　${x[1]}</div>`).join('') : '<span class="muted">还没有操作</span>'; };
    const run = ([n, f]) => { const was = pyv(L); let m; try { const v = f(); m = (v === undefined ? '语句，没有返回值' : `返回 <span style="color:var(--acc)">${esc(pyv(v))}</span>`) + (pyv(L) !== was ? '，<b>L 变了</b>' : '，L 没变'); } catch (e) { if (!Array.isArray(e)) throw e; m = `<span class="err">${e[0]}：${e[1]}</span>`; } log.push([n, m]); draw(pyv(L) !== was); };
    const reset = () => { L = [10, 20, 30, 40]; log = []; draw(); };
    b.append(h('div', null, h('div.lab', null, 'L'), o), h('div.row', null, ops.map(x => h('button.bt', { type: 'button', class: 'bt mono', onclick: () => run(x) }, x[0])), bt('重置', reset, '.gh')), r); reset();
  }],

  lru: ['LRU 页面置换', '和 PPT 第 59 页的表一样，每一列是访问完这个编号之后的列表，最近用过的在最上面。', b => {
    let M = '4', s = '1 2 3 4 1 2 5 1 2 3 4 5', n = 99; const o = h('div.scroll'), t = say(), rg = h('input', { type: 'range', min: 0, value: 99, 'aria-label': '第几步', style: 'flex:1 1 160px', oninput: e => { n = +e.target.value; draw(); } });
    const draw = () => {
      const m = toInt(M), P = s.trim().split(/\s+/).map(toInt); if (!m || m < 1 || m > 8 || P.includes(null) || P.length > 30) { t.textContent = 'M 取 1 到 8，序列是用空格隔开的整数，最多 30 个。'; o.textContent = ''; return; }
      rg.max = P.length; n = Math.min(n, P.length); const L = [], C = []; let f = 0;
      for (const p of P) { const i = L.indexOf(p), out = []; if (i >= 0) L.splice(i, 1); else f++; L.unshift(p); if (L.length > m) out.push(L.pop()); C.push({ p, L: [...L], hit: i >= 0, out: out[0], f }); }
      const td = (f) => C.map((c, i) => i < n ? f(c, i) : '<td></td>').join('');
      o.innerHTML = `<table style="width:auto;text-align:center"><thead><tr><th>访问</th>${C.map((c, i) => `<th style="text-align:center;padding:8px 10px;color:${i === n - 1 ? 'var(--acc)' : ''};font-size:14px">${c.p}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: m }, (_, r) => `<tr><td class="w muted" style="text-align:left">${r ? (r === m - 1 ? '最久没用' : '') : '最近用过'}</td>${td((c, i) => `<td style="padding:6px 10px;${i === n - 1 ? 'background:var(--accbg)' : ''}">${c.L[r] ?? ''}</td>`)}</tr>`).join('')}<tr><td class="w muted" style="text-align:left">缺蛋</td>${td(c => `<td style="padding:6px 10px;color:var(--red)">${c.hit ? '' : '缺'}</td>`)}</tr></tbody></table>`;
      const c = C[n - 1]; t.innerHTML = !c ? '拖动滑块，从第一次访问开始。' : `访问 ${c.p}：${c.hit ? '已经在盘子里，取出来移到最前面。' : `不在盘子里，缺蛋一次，放到最前面${c.out != null ? `；超过 ${m} 个，淘汰最后面的 <b>${c.out}</b>` : ''}。`}到现在缺蛋 <b>${c.f}</b> 次${n === P.length ? '，这就是答案' : ''}。`; rg.value = n;
    };
    b.append(h('div.ctl', null, field('M', M, v => { M = v; draw(); }, 3), field('序列', s, v => { s = v; n = 99; draw(); }, 26)), h('div.ctl', null, bt('从头开始', () => { n = 0; draw(); }), bt('下一步', () => { n++; draw(); }, '.pri'), rg), o, t); draw();
  }],

  venn: ['集合运算', '两个集合可以自己改，用逗号隔开。', b => {
    let a = '1, 3, 5', c = '2, 3, 5', op = '|'; const o = h('div.scroll'), r = res();
    const P = s => [...new Set(s.split(/[,，\s]+/).filter(Boolean).map(x => toInt(x) ?? x))], W = v => typeof v === 'number' ? v : pys(v);
    const draw = () => {
      const A = P(a), B = P(c), both = A.filter(x => B.includes(x)), oa = A.filter(x => !B.includes(x)), ob = B.filter(x => !A.includes(x));
      const on = { '|': [1, 1, 1], '&': [0, 1, 0], '-': [1, 0, 0], '^': [1, 0, 1], '<=': [0, 0, 0] }[op], R = [on[0] ? oa : [], on[1] ? both : [], on[2] ? ob : []].flat().sort((x, y) => x > y ? 1 : -1);
      const f = k => on[k] ? 'var(--accbg)' : 'var(--bg)', tx = (xs, x) => xs.slice(0, 6).map((v, i) => `<text x="${x + (i % 2 ? 16 : xs.length > 1 ? -16 : 0)}" y="${88 + Math.floor(i / 2) * 24}" text-anchor="middle" font-size="16">${esc(v)}</text>`).join('');
      const l = 'M200 41A74 74 0 1 0 200 149A74 74 0 0 1 200 41', rr = 'M200 41A74 74 0 1 1 200 149A74 74 0 0 0 200 41', mid = 'M200 41A74 74 0 0 1 200 149A74 74 0 0 1 200 41';
      o.innerHTML = `<svg viewBox="0 0 400 180" width="400" height="180" role="img" aria-label="文氏图"><path d="${l}" fill="${f(0)}"/><path d="${rr}" fill="${f(2)}"/><path d="${mid}" fill="${f(1)}"/><text x="60" y="34" font-size="14" text-anchor="middle" style="fill:var(--ink3)">odd</text><text x="340" y="34" font-size="14" text-anchor="middle" style="fill:var(--ink3)">prime</text>${tx(oa, 116)}${tx(both, 200)}${tx(ob, 284)}</svg>`;
      r.textContent = op === '<=' ? `odd <= prime  →  ${oa.length ? 'False' : 'True'}` : `odd ${op} prime  →  ${R.length ? '{' + R.map(W).join(', ') + '}' : 'set()'}`;
    };
    b.append(h('div.ctl', null, field('odd', a, v => { a = v; draw(); }, 11), field('prime', c, v => { c = v; draw(); }, 11)), seg([['|', '| 并集'], ['&', '& 交集'], ['-', '- 差集'], ['^', '^ 对称差'], ['<=', '<= 子集']], op, v => { op = v; draw(); }, '运算'), o, r); draw();
  }],

  dictplay: ['字典操作', '注意键的顺序，以及访问不存在的键会怎样。', b => {
    let D, log; const o = h('div.bx2'), r = h('div.pan'), KE = k => { throw `KeyError: '${k}'`; }, W = m => '{' + [...m].map(([k, v]) => pys(k) + ': ' + pys(v)).join(', ') + '}', K = () => [...D.keys()].map(pys).join(', ');
    const ops = [["D['x'] = 'e'", () => { D.set('x', 'e'); }], ["D['k'] = 'f'", () => { D.set('k', 'f'); }], ["D['k']", () => D.has('k') ? pys(D.get('k')) : KE('k')], ["D['z']", () => D.has('z') ? '' : KE('z')], ["del D['m']", () => { D.delete('m') || KE('m'); }], ["'k' in D", () => pyv(D.has('k'))], ["'b' in D", () => pyv(D.has('b'))], ['len(D)', () => String(D.size)], ['sorted(D)', () => '[' + [...D.keys()].sort().map(pys).join(', ') + ']'], ['D.keys()', () => `dict_keys([${K()}])`], ['D.values()', () => `dict_values([${[...D.values()].map(pys).join(', ')}])`], ['print(D)', () => W(D)]];
    const draw = k => { o.innerHTML = [...D].map(([a, v]) => qbox(pys(v), pys(a), a === k ? 'on' : '')).join('') || '<span class="q off">空字典</span>'; r.innerHTML = log.length ? log.slice(-4).map(([n, v, e], i, a) => `<div class="mono small"${i < a.length - 1 ? ' style="opacity:.55"' : ''}><b>${esc(n)}</b>　<span class="${e ? 'err' : ''}">${esc(v)}</span></div>`).join('') : '<span class="muted">还没有操作</span>'; };
    const run = ([n, f]) => { const was = new Map(D); let v, e = false; try { v = f(); if (v === undefined) v = /^del/.test(n) ? '删掉了这个键' : was.has(n[3]) ? '键已存在，只改值，位置不变' : '键不存在，加在最后'; } catch (x) { if (typeof x !== 'string') throw x; v = x; e = true; } log.push([n, v, e]); draw((n.match(/\['(\w)'\] =/) || [])[1]); };
    const reset = () => { D = new Map([['k', 'a'], ['m', 'b'], ['p', 'c'], ['n', 'b']]); log = []; draw(); };
    b.append(h('div', null, h('div.lab', null, 'D（上面是键，下面是值）'), o), h('div.row', null, ops.map(x => h('button', { type: 'button', class: 'bt mono', onclick: () => run(x) }, x[0])), bt('重置', reset, '.gh')), r); reset();
  }],

  hash: ['哈希表', 'PPT 的例子：取第 3 个字母（a = 0），除以 6 取余，得到下标。冲突时挂成链表。', b => {
    let N = ['Bellers', 'Mike', 'Alice', 'David', 'Susan'], q = 'Mike', hot = null; const o = h('div'), t = say(), H = s => (s.toLowerCase().charCodeAt(2) - 97) % 6, good = s => /^[A-Za-z]{3,12}$/.test(s);
    const draw = () => {
      const T = Array.from({ length: 6 }, () => []); N.forEach(n => T[H(n)].push(n)); const k = good(q) ? H(q) : -1;
      o.innerHTML = T.map((c, i) => `<div class="row" style="padding:5px 0;flex-wrap:nowrap;overflow-x:auto">${qbox(i, null, i === k ? 'on' : '')}${c.map(n => `<span class="muted">→</span>${qbox(n, null, n === q ? 'good' : n === hot ? 'on' : '')}`).join('') || '<span class="muted small">空</span>'}</div>`).join('');
      if (k < 0) { t.textContent = '请输入 3 到 12 个英文字母。'; return; }
      const c = q.toLowerCase()[2], i = T[k].indexOf(q); t.innerHTML = `第 3 个字母是 ${c}，编号 ${c.charCodeAt(0) - 97}，${c.charCodeAt(0) - 97} % 6 = <b>${k}</b>，直接去下标 ${k}。${i < 0 ? `那里${T[k].length ? `比较 ${T[k].length} 次后` : '是空的，马上'}知道 ${esc(q)} 不在表里。` : `比较 ${i + 1} 次就找到了。如果用列表，要从头比 ${N.indexOf(q) + 1} 次。`}`;
    };
    const f = field('名字', q, v => { q = v.trim(); hot = null; draw(); }, 12);
    b.append(h('div.ctl', null, f, bt('加入哈希表', () => { if (!good(q)) return; if (N.includes(q)) { toast('已经在表里了'); return; } N.push(q); hot = q; draw(); }, '.pri'), bt('重置', () => { N = N.slice(0, 5); draw(); }, '.gh')), o, t); draw();
  }],

  lookup: ['名字在哪里找到', '对象 g 是 GrandWizard 的实例。点一个表达式，看查找路线。', b => {
    const B = [['对象 g', ['name', 'hp', 'mp', 'spells'], 'name = "Flash"，hp = 100，mp = 0，spells = []'], ['类 GrandWizard', ['sayName'], 'sayName()'], ['类 Wizard', ['__init__', 'cast'], '__init__()，cast()'], ['类 Dude', ['__init__', 'sayName', 'punchFace'], '__init__()，sayName()，punchFace()']];
    const E = [['g.hp', 'hp'], ['g.sayName()', 'sayName'], ['g.cast("fire")', 'cast'], ['g.punchFace(d)', 'punchFace'], ['创建时的 __init__', '__init__'], ['g.fly()', 'fly']]; let cur = E[1]; const o = h('div', { style: 'display:grid;gap:6px' }), t = say();
    const draw = () => {
      const i = B.findIndex((x, k) => x[1].includes(cur[1]) && !(cur[1] === '__init__' && !k));
      o.innerHTML = B.map(([n, a, d], k) => { const s = i < 0 ? 'bad' : k < i ? '' : k === i ? 'good' : 'off'; return `<div class="q ${s}" style="text-align:left;white-space:normal;display:flex;flex-wrap:wrap;gap:2px 14px;padding:8px 12px"><b style="min-width:8.5em">${n}</b><span style="flex:1 1 200px">${esc(d)}</span><span class="small" style="font-family:var(--sans)">${i < 0 || k < i ? '没有，往上找' : k === i ? '在这里找到' : '不再看'}</span></div>`; }).join('');
      t.innerHTML = i < 0 ? `一路找到顶都没有 <code>${esc(cur[1])}</code>，报 <b>AttributeError</b>。` : `<code>${esc(cur[0])}</code> 用的是<b>${B[i][0]}</b>里的 <code>${esc(cur[1])}</code>。${cur[1] === 'sayName' ? 'Dude 里也有同名方法，但已经被子类覆盖，不会执行到。' : cur[1] === '__init__' ? 'GrandWizard 没有写构造函数，就用父类 Wizard 的，Wizard 的构造函数里又显式调用了 Dude.__init__(self)。' : i > 1 ? '子类没有写，就自动用父类的。' : ''}`;
    };
    b.append(seg(E.map(e => [e, e[0]]), cur, v => { cur = v; draw(); }, '表达式'), o, t); draw();
  }],

  draw: ['一行一行画出来', '拖动滑块，或者点“下一句”。坐标全部来自 PPT。', b => {
    const bl = '#0064FF', A = {
      car: ['小汽车', 250, 200, [['R', 50, 60, 150, 110, 'black'], ['O', 60, 100, 80, 120, 'red'], ['O', 120, 100, 140, 120, 'red'], ['R', 120, 70, 150, 90, 'green']]],
      basic: ['四种图形', 240, 180, [['R', 20, 20, 110, 80], ['R', 130, 20, 220, 80, 'red', 'red'], ['O', 20, 100, 110, 160, '', 'black', 3, '1 1'], ['O', 130, 100, 220, 160, 'blue']]],
      dora: ['哆啦A梦', 370, 460, [['O', 65, 60, 305, 290, bl, bl], ['R', 109, 290, 259, 410, bl, bl], ['P', [109, 290, 70, 278, 63, 308, 109, 321], bl], ['P', [259, 290, 305, 308, 295, 332, 259, 321], bl], ['O', 41, 271, 80, 311, 'white'], ['O', 292, 305, 332, 345, 'white'], ['O', 173, 402, 193, 422, 'white', 'white'], ['O', 90, 405, 180, 430, 'white'], ['O', 186, 405, 276, 430, 'white'], ['O', 85, 130, 285, 280, 'white', 'white'], ['O', 123, 260, 243, 372, 'white', 'white'], ['R', 110, 275, 260, 291, 'red', 'red'], ['A', 103, 275, 118, 291, 90, 180, 'red', 'red'], ['A', 252, 275, 267, 291, -90, 180, 'red', 'red'], ['O', 169, 278, 199, 308, '#CCCC00', '#CCCC00'], ['L', 171, 285, 197, 285], ['L', 169, 290, 200, 290], ['O', 179, 293, 189, 303, 'black'], ['L', 184, 300, 184, 307], ['A', 148, 290, 218, 360, 180, 180], ['L', 148, 325, 218, 325], ['O', 123, 100, 183, 170, 'white'], ['O', 183, 100, 243, 170, 'white'], ['O', 152, 138, 162, 154, 'black'], ['O', 202, 138, 212, 154, 'black'], ['O', 169, 158, 196, 185, 'red'], ['O', 184, 161, 194, 174, 'white', 'white'], ['A', 90, 60, 280, 250, 225, 90], ['L', 183, 185, 183, 250], ['L', 100, 182, 148, 189], ['L', 93, 200, 148, 200], ['L', 98, 217, 148, 211], ['L', 219, 189, 268, 182], ['L', 219, 200, 272, 200], ['L', 219, 211, 269, 218], ['T', 20, 30, '哆啦a梦', 'blue']]]
    };
    let k = 'dora', n = 36; const sv = h('div'), c = h('div.scroll'), rg = h('input', { type: 'range', min: 0, 'aria-label': '画到第几句', style: 'flex:1 1 160px', oninput: e => { n = +e.target.value; draw(); } });
    const arc = (a, b, c, d, s, e) => { const cx = (a + c) / 2, cy = (b + d) / 2, rx = (c - a) / 2, ry = (d - b) / 2, p = g => [cx + rx * Math.cos(g * Math.PI / 180), cy - ry * Math.sin(g * Math.PI / 180)], [x1, y1] = p(s), [x2, y2] = p(s + e); return `M${x1} ${y1}A${rx} ${ry} 0 ${e > 180 ? 1 : 0} 0 ${x2} ${y2}`; };
    const el = s => { const [t, x, y, z, w, f, o, lw, ds] = s, a = (f, o = 'black', lw = 1) => `fill="${f || 'none'}" stroke="${o}" stroke-width="${lw}"${ds ? ` stroke-dasharray="${ds}" stroke-linecap="butt"` : ''}`; return t === 'R' ? `<rect x="${x}" y="${y}" width="${z - x}" height="${w - y}" ${a(f, o, lw)}/>` : t === 'O' ? `<ellipse cx="${(x + z) / 2}" cy="${(y + w) / 2}" rx="${(z - x) / 2}" ry="${(w - y) / 2}" ${a(f, o, lw)}/>` : t === 'L' ? `<line x1="${x}" y1="${y}" x2="${z}" y2="${w}" ${a()}/>` : t === 'P' ? `<polygon points="${x.join(' ')}" ${a(y, y)}/>` : t === 'A' ? `<path d="${arc(x, y, z, w, f, o)}" ${a(lw, ds || 'black').replace(/ stroke-dasharray.*$/, '')}/>` : `<text x="${x}" y="${y + 8}" font-size="26" font-weight="700" style="fill:${w};font-family:LiSu,'隶书',var(--sans)">${z}</text>`; };
    const code = s => { const [t, x, y, z, w, f, o, lw, ds] = s, c = (f, o) => (f ? `, fill = '${f}'` : '') + (o ? `, outline = '${o}'` : ''); return t === 'P' ? `canvas.create_polygon([${x.join(', ')}]${c(y, y)})` : t === 'L' ? `canvas.create_line(${[x, y, z, w].join(', ')})` : t === 'T' ? `canvas.create_text(${x}, ${y}, anchor = W, text = '${z}', fill = '${w}')` : t === 'A' ? `canvas.create_arc(${[x, y, z, w].join(', ')}, start = ${f}, extent = ${o}${lw ? c(lw, ds) : ', style = ARC'})` : `canvas.create_${t === 'R' ? 'rectangle' : 'oval'}(${[x, y, z, w].join(', ')}${c(f, f && o === f ? o : '')}${lw ? `, width = ${lw}, dash = (1,1)` : ''})`; };
    const draw = () => { const [, w, g, S] = A[k]; rg.max = S.length; n = Math.min(n, S.length); rg.value = n; sv.innerHTML = `<svg class="stage" viewBox="0 0 ${w} ${g}" width="${w}" height="${g}" style="color:#111" role="img" aria-label="${A[k][0]}">${S.slice(0, n).map(el).join('')}</svg>`; c.innerHTML = `<pre class="plain">${n ? hl(code(S[n - 1]))[0] : '还没有开始画'}</pre>`; lab.textContent = `${n} / ${S.length}`; };
    const lab = h('span.small.muted');
    b.append(seg(Object.entries(A).map(([x, y]) => [x, y[0]]), k, v => { k = v; n = v === 'dora' ? 1 : 99; draw(); }, '图形'), h('div.ctl', null, bt('上一句', () => { n = Math.max(0, n - 1); draw(); }), bt('下一句', () => { n++; draw(); }, '.pri'), rg, lab), c, sv); draw();
  }],

  event: ['点一点画布', '点红色矩形和空白处，看控制台输出的顺序。', b => {
    const log = h('div.log.pan'), L = []; const put = s => { L.push(s); log.textContent = L.slice(-40).join('\n'); log.scrollTop = 1e6; };
    const sv = h('div', { html: '<svg class="stage" viewBox="0 0 300 200" width="300" height="200" style="cursor:pointer" role="img" aria-label="画布，左上角有一个红色矩形"><rect x="30" y="30" width="50" height="50" fill="red" stroke="#000" stroke-width="1"/></svg>' }), el = sv.firstChild;
    el.addEventListener('pointerdown', e => { const r = el.getBoundingClientRect(), x = Math.round((e.clientX - r.left) * 300 / r.width), y = Math.round((e.clientY - r.top) * 200 / r.height); put(`>>> 点击 event.x = ${x}, event.y = ${y}`); if (e.target.tagName === 'rect') put('rect has been clicked!'); put('canvas has been clicked!'); });
    b.append(h('div.two', null, sv, h('div', null, h('div.lab', null, '控制台'), log)), h('div.row', null, bt('清空', () => { L.length = 0; log.textContent = ''; }))); log.textContent = '（还没有点击）';
  }],

  paint: ['多色画笔', '按住左键拖动来画。点颜色块换颜色，点 Erase 清除笔迹。', b => {
    const W = 500, H = 300, c = h('canvas.stage', { width: W, height: H, style: 'touch-action:none;cursor:crosshair', 'aria-label': '画板' }), g = c.getContext('2d'), t = say(); let col = 'black', pts = 0, down = false;
    const base = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); [['black', 20], ['red', 80], ['blue', 140]].forEach(([x, l]) => { g.fillStyle = x; g.fillRect(l, 20, 40, 40); }); g.fillStyle = '#000'; g.font = '34px sans-serif'; g.textBaseline = 'top'; g.fillText('Erase', 200, 28); pts = 0; };
    const info = () => { t.innerHTML = `全局变量 <code>color = '${col}'</code>，带标签 <code>'drawings'</code> 的小圆有 <b>${pts}</b> 个。`; };
    const xy = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    c.onpointerdown = e => { const [x, y] = xy(e); down = true; c.setPointerCapture(e.pointerId); if (y >= 20 && y <= 64) { if (x >= 20 && x <= 60) col = 'black'; else if (x >= 80 && x <= 120) col = 'red'; else if (x >= 140 && x <= 180) col = 'blue'; else if (x >= 200 && x <= 290) base(); } info(); };
    c.onpointermove = e => { if (!down) return; for (const v of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) { const [x, y] = xy(v); g.fillStyle = col; g.beginPath(); g.arc(x + 1.5, y + 1.5, 1.8, 0, 7); g.fill(); pts++; } info(); };
    c.onpointerup = c.onpointercancel = () => { down = false; }; b.append(c, t); base(); info();
  }],

  ball: ['弹球：每个节拍发生了什么', '用“走一拍”看变量怎样变化，或者点“自动”直接玩，左右方向键移动球拍。', b => {
    const W = 300, H = 400, RY = 360, RW = 60, RH = 20, BS = 16; let s, T = 0, note = ''; const sv = h('div'), tb = h('div.scroll'), t = say();
    const reset = () => { stop(); s = { x: 200, y: 300, vx: 7, vy: 10, r: 190, n: 0, lose: false }; note = '初始状态。小球正往右下方走。'; draw(); };
    const step = () => {
      if (s.lose) return; s.n++; const m = [];
      if (s.x <= 0 || s.x >= W - BS) { s.vx = -s.vx; m.push(`碰到${s.x <= 0 ? '左' : '右'}墙，xSpeed 取反`); }
      if (s.y + BS >= RY && (s.x < s.r || s.x > s.r + RW)) { s.lose = true; m.push('到了球拍的高度，但不在球拍范围里，输了'); } else if (s.y <= 0 || (s.y + BS >= RY && s.x > s.r && s.x <= s.r + RW)) { s.vy = -s.vy; m.push(s.y <= 0 ? '碰到上墙，ySpeed 取反' : '碰到球拍，ySpeed 取反'); }
      if (!s.lose) { s.x += s.vx; s.y += s.vy; } note = `第 ${s.n} 拍：${m.length ? m.join('；') + '。' : '没有碰撞。'}${s.lose ? '' : `ballX += ${s.vx}，ballY += ${s.vy}。`}`; if (s.lose) stop(); draw();
    };
    const mv = d => { s.r = d < 0 ? (s.r >= 10 ? s.r - 10 : 0) : s.r <= W - RW - 10 ? s.r + 10 : W - RW; draw(); };
    const stop = () => { clearInterval(T); T = 0; auto.textContent = '自动'; }, auto = bt('自动', () => { if (T) return stop(); if (s.lose) reset(); auto.textContent = '暂停'; T = setInterval(() => b.isConnected ? step() : stop(), 100); });
    const draw = () => {
      sv.innerHTML = `<svg class="stage" viewBox="0 0 ${W} ${H}" width="240" height="320" role="img" aria-label="弹球游戏"><line x1="0" x2="${W}" y1="${RY}" y2="${RY}" stroke="#ddd" stroke-dasharray="4 4"/><circle cx="${s.x + BS / 2}" cy="${s.y + BS / 2}" r="${BS / 2}" fill="red" stroke="none"/><rect x="${s.r}" y="${RY}" width="${RW}" height="${RH}" fill="#5050C8" stroke="none"/>${s.lose ? '<text x="50" y="210" font-size="40" font-weight="700" style="fill:red">game over!</text>' : ''}</svg>`;
      tb.innerHTML = `<table><tbody>${[['ballX, ballY', `${s.x}, ${s.y}`], ['xSpeed, ySpeed', `${s.vx}, ${s.vy}`], ['racketX', s.r], ['ballX 的右边界', `300 − 16 = ${W - BS}`], ['ballY + 16 ≥ 360', s.y + BS >= RY ? 'True' : 'False'], ['isLose', s.lose ? 'True' : 'False']].map(([a, v]) => `<tr><td>${a}</td><td><b>${v}</b></td></tr>`).join('')}</tbody></table>`; t.textContent = note;
    };
    b.tabIndex = -1; b.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { mv(-1); e.preventDefault(); } if (e.key === 'ArrowRight') { mv(1); e.preventDefault(); } });
    b.append(h('div.ctl', null, bt('走一拍', () => { stop(); step(); }, '.pri'), auto, bt('球拍左移', () => mv(-1)), bt('球拍右移', () => mv(1)), bt('重来', reset, '.gh')), t, h('div.two', null, sv, tb)); reset();
  }],

  layout: ['三种布局管理器', '切换选项，看控件被放到哪里。', b => {
    let m = 'pack'; const side = ['TOP', 'TOP', 'TOP'], g = { s: '' }, pl = { w: 300, rx: .5 }; const ctl = h('div.ctl'), o = h('div.scroll'), c = h('div.scroll'), t = say();
    const box = (x, y, w, hh, s, hot) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="3" fill="${hot ? '#e8e7fb' : '#f2f2f4'}" stroke="${hot ? '#5450cf' : '#b9b9c0'}"/><text x="${x + w / 2}" y="${y + hh / 2 + 5}" text-anchor="middle" font-size="13" style="fill:#222">${s}</text>`;
    const svgw = (w, hh, s) => `<svg class="stage" viewBox="0 0 ${w} ${hh}" width="${w}" height="${hh}" role="img" aria-label="窗口">${s}</svg>`, pre = s => c.innerHTML = `<pre class="plain">${hl(s).join('\n')}</pre>`;
    const draw = () => {
      if (m === 'pack') {
        let [x, y, w, k] = [0, 0, 300, 180], s = ''; const B = [['按钮 1', 72, 34], ['按钮 2', 72, 34], ['按钮 3', 72, 34]];
        B.forEach(([n, bw, bh], i) => { const d = side[i]; let X, Y; if (d === 'TOP' || d === 'BOTTOM') { X = x + (w - bw) / 2; Y = d === 'TOP' ? y : y + k - bh; if (d === 'TOP') y += bh; k -= bh; } else { Y = y + (k - bh) / 2; X = d === 'LEFT' ? x : x + w - bw; if (d === 'LEFT') x += bw; w -= bw; } s += box(X, Y, bw, bh, n, 1); });
        o.innerHTML = svgw(300, 180, s); pre(side.map((d, i) => `btn${i + 1}.pack(side = ${d})`).join('\n')); t.innerHTML = '按调用 <code>pack</code> 的先后顺序，每个控件占掉剩余空间的一整条边，然后在那条边上居中。不写 side 就是 TOP。';
      } else if (m === 'grid') {
        const cw = [130, 90, 100], rh = 44; let s = ''; for (let r = 0; r < 3; r++) for (let k = 0, x = 0; k < 3; x += cw[k++]) s += `<rect x="${x}" y="${r * rh}" width="${cw[k]}" height="${rh}" fill="none" stroke="#ddd" stroke-dasharray="3 3"/>`;
        const put = (r, k, w, n, hot) => { const x = cw.slice(0, k).reduce((a, v) => a + v, 0), st = hot ? g.s : '', X = st === 'W' ? x : st === 'E' ? x + cw[k] - w : x + (cw[k] - w) / 2, ww = st === 'WE' ? cw[k] : w; return box(st === 'WE' ? x : X, r * rh + 8, ww, 28, n, hot); };
        o.innerHTML = svgw(320, 132, s + put(0, 1, 70, 'Entry') + put(0, 2, 40, 'feet', 1) + put(1, 0, 118, 'is equivalent to') + put(1, 1, 54, '结果') + put(1, 2, 56, 'meters') + put(2, 2, 84, 'Calculate')); pre(`ttk.Label(frame, text = "feet").grid(row = 0, column = 2${g.s ? `, sticky = ${g.s === 'WE' ? 'W+E' : g.s}` : ''})`); t.innerHTML = '同一列的宽度由最宽的控件决定。控件默认在格子里居中，用 <code>sticky</code> 靠边；同时写 W+E 会拉满整格。行号和列号都从 0 开始。';
      } else {
        const W = pl.w, bw = 66; o.innerHTML = svgw(400, 120, `<rect x="0.5" y="0.5" width="${W - 1}" height="119" fill="#fff" stroke="#999"/>${box(40, 14, bw, 30, 'x = 40')}${box(W * pl.rx, 66, bw, 30, 'relx', 1)}<rect x="${W}" y="0" width="${400 - W}" height="120" fill="#eee" stroke="none"/>`); pre(`label1.place(x = 40, y = 14)\nlabel2.place(relx = ${pl.rx}, y = 66)`); t.innerHTML = `窗口宽 ${W}，relx = ${pl.rx}，所以左上角的 x 是 ${W} × ${pl.rx} = <b>${Math.round(W * pl.rx)}</b>。改窗口宽度时，绝对坐标不动，相对坐标跟着变。`;
      }
    };
    const ui = () => { ctl.textContent = ''; if (m === 'pack') side.forEach((d, i) => ctl.append(h('label.f', null, `按钮 ${i + 1}`, h('select', { onchange: e => { side[i] = e.target.value; draw(); } }, ['TOP', 'BOTTOM', 'LEFT', 'RIGHT'].map(x => h('option', { selected: x === d }, x)))))); else if (m === 'grid') ctl.append(h('span.small.muted', null, 'feet 标签的 sticky'), seg([['', '不写'], ['W', 'W'], ['E', 'E'], ['WE', 'W+E']], g.s, v => { g.s = v; draw(); }, 'sticky')); else ctl.append(h('label.f', null, '窗口宽度', h('input', { type: 'range', min: 180, max: 400, value: pl.w, oninput: e => { pl.w = +e.target.value; draw(); } })), h('label.f', null, 'relx', h('input', { type: 'range', min: 0, max: 1, step: .1, value: pl.rx, oninput: e => { pl.rx = +e.target.value; draw(); } }))); draw(); };
    b.append(seg([['pack', 'pack'], ['grid', 'grid'], ['place', 'place']], m, v => { m = v; ui(); }, '布局'), ctl, c, o, t); ui();
  }],

  riddle: ['猜谜语', '界面和 PPT 的程序一样，右边是程序内部的变量。', b => {
    const Qs = ['一片绿草地(打一植物)', '来了一群羊(打一水果)', '又来了一群狼(打一水果)', '猪说："加油啊！"(打一食品)'], A = ['梅花', '草莓', '杨梅', '朱古力']; let i = 0, r = ''; const ti = h('div', { style: 'font-size:20px;font-weight:600' }), inp = h('input', { type: 'text', 'aria-label': '谜底', id: 'riddle-in' }), re = h('div', { style: 'color:var(--red);min-height:1.7em;font-weight:600' }), v = h('div.scroll');
    const draw = () => { ti.textContent = Qs[i]; re.textContent = r; v.innerHTML = `<table><tbody>${[['index', i], ['riddle_content.get()', pys(Qs[i])], ['result_content.get()', pys(r)], ['len(strRiddles)', 4]].map(([a, x]) => `<tr><td>${a}</td><td>${esc(x)}</td></tr>`).join('')}</tbody></table>`; };
    b.append(h('div.two', null, h('div.pan', { style: 'display:grid;gap:10px;align-content:start' }, ti, inp, h('div.row', null, bt('提交', () => { r = inp.value === A[i] ? '答对了！' : '答错了！答案是：' + A[i]; draw(); }, '.pri'), bt('下一题', () => { i = (i + 1) % 4; inp.value = ''; r = ''; draw(); })), re), v)); draw();
  }],

  widgets: ['控件和动态变量', '操作左边的控件，右边的变量立刻跟着变。', b => {
    const s = { t: 0, p: 1, c: '客户号', a: '10086' }, v = h('div.scroll'), O = ['客户号', '资金账号', '深A股东', '沪A股东'], acc = h('input', { type: 'password', value: s.a, size: 12, style: 'border:1px solid var(--line2);border-radius:7px;min-height:38px;padding:6px 10px;background:var(--bg);font-size:16px', 'aria-label': '客户号', autocomplete: 'off', oninput: e => { s.a = e.target.value; draw(); } });
    const draw = () => { acc.type = s.p ? 'password' : 'text'; v.innerHTML = `<table><tbody>${[['trading_type.get()', s.t], ['protect_variable.get()', s.p], ['comboAccountType.get()', pys(s.c)], ['comboAccountType.current()', O.indexOf(s.c)], ["comboAccount['show']", s.p ? "'*'" : "''"]].map(([a, x]) => `<tr><td>${esc(a)}</td><td><b>${esc(x)}</b></td></tr>`).join('')}</tbody></table>`; };
    const rad = (n, x) => h('label.f', null, h('input', { type: 'radio', name: 'trading', checked: s.t === x, onchange: () => { s.t = x; draw(); } }), n);
    b.append(h('div.two', null, h('div.pan', { style: 'display:grid;gap:12px;align-content:start' }, h('div.ctl', null, rad('普通交易', 0), rad('信用交易', 1)), h('label.f', null, '账号类型', h('select', { onchange: e => { s.c = e.target.value; draw(); } }, O.map(x => h('option', null, x)))), h('label.f', null, '客户号', acc), h('label.f', null, h('input', { type: 'checkbox', checked: true, onchange: e => { s.p = +e.target.checked; draw(); } }), '保护账号')), v), h('div.say', { html: '两个单选按钮共用一个 <code>variable</code>，靠不同的 <code>value</code> 区分，所以选中一个，另一个自动取消。' })); draw();
  }],

  path: ['绝对路径和相对路径', '当前工作目录可以换，相对路径从这里算起。', b => {
    const TR = { 'E:': { Asia: { Korea: {}, China: { 南京: {}, 北京: { 北大: {}, 清华: { 紫荆: { '6#': 0, '7#': 0, '8#': 0 }, 东区: {}, 西北: {} }, 人大: {} }, 西安: {} }, Japan: {} }, Europe: {}, Africa: {} } }; let cwd = 'E:\\Asia\\China\\北京\\清华\\紫荆', p = '8#'; const o = h('div.scroll'), t = say();
    const node = a => { let n = TR; for (const x of a) { if (!n || !Object.hasOwn(n, x)) return undefined; n = n[x]; } return n; };
    const draw = () => {
      const s = p.trim().replace(/\//g, '\\'), abs = /^[A-Za-z]:/.test(s), A = abs ? [] : cwd.split('\\'); for (const x of s.split('\\')) { if (!x || x === '.') continue; if (x === '..') { if (A.length > 1) A.pop(); } else A.push(x); }
      const n = s ? node(A) : undefined, cw = cwd.split('\\'); let R = '';
      const walk = (nd, a, d) => { for (const k of Object.keys(nd)) { const q = [...a, k], onP = n !== undefined && A.slice(0, q.length).join() === q.join() && q.length <= A.length, isC = q.join() === cw.join(), inC = cw.slice(0, q.length).join() === q.join(); if (d < 2 || inC || cw.slice(0, d).join() === a.join() || onP || A.slice(0, d).join() === a.join()) R += `<div style="padding-left:${d * 22}px;line-height:1.85"><span class="mono" style="font-size:14px;${onP ? 'color:var(--acc);font-weight:600' : ''}">${k}</span>${isC ? ' <span class="tag">当前工作目录</span>' : ''}</div>`; if (nd[k]) walk(nd[k], q, d + 1); } }; walk(TR, [], 0); o.innerHTML = R;
      const full = A.join('\\') + (A.length === 1 ? '\\' : ''), base = s.split('\\').pop(), dir = s.includes('\\') ? (s.slice(0, s.lastIndexOf('\\')) || '\\').replace(/^([A-Za-z]:)$/, '$1\\') : '';
      t.innerHTML = !s ? '输入一个路径。' : `${abs ? '从盘符开始，是<b>绝对路径</b>' : '不从盘符开始，是<b>相对路径</b>'}。<br><code>os.path.abspath</code> → <code>${esc(full)}</code><br><code>os.path.exists</code> → <b>${n === undefined ? 'False' : 'True'}</b>，<code>isfile</code> → <b>${n === 0 ? 'True' : 'False'}</b>，<code>isdir</code> → <b>${n ? 'True' : 'False'}</b><br><code>basename</code> → ${base ? `<code>${esc(base)}</code>` : '空串'}，<code>dirname</code> → ${dir ? `<code>${esc(dir)}</code>` : '空串'}`;
    };
    const f = field('路径', p, v => { p = v; draw(); }, 24), set = v => () => { p = v; f.input.value = v; draw(); };
    b.append(h('div.ctl', null, h('label.f', null, '当前工作目录', h('select', { onchange: e => { cwd = e.target.value; draw(); } }, ['E:\\Asia\\China\\北京\\清华\\紫荆', 'E:\\Asia\\China\\北京', 'E:\\Asia'].map(x => h('option', null, x)))), f), h('div.row', null, bt('8#', set('8#')), bt('..\\东区', set('..\\东区')), bt('..\\..\\人大', set('..\\..\\人大')), bt('.', set('.')), bt('E:\\Asia\\Japan', set('E:\\Asia\\Japan'))), h('div.two', null, o, t)); draw();
  }],

  filemode: ['三种打开模式', '文件里原来有一行 old。换一种模式，看打开、写入、关闭之后还剩什么。', b => {
    let ex = true, m = 'w'; const o = h('div.two'), t = say(), c = h('div.scroll');
    const draw = () => {
      const was = ex ? 'old\n' : null, err = m === 'r' ? (ex ? 'io.UnsupportedOperation: not writable' : "FileNotFoundError: [Errno 2] No such file or directory: 'a.txt'") : '', now = m === 'w' ? 'new\n' : m === 'a' ? (was || '') + 'new\n' : was;
      const F = (n, s) => `<div class="pan"><div class="lab">${n}</div>${s === null ? '<span class="muted">文件不存在</span>' : `<pre>${esc(s).replace(/\n/g, '<span class="muted">\\n</span>\n').trimEnd()}</pre>`}</div>`;
      c.innerHTML = `<pre class="plain">${hl(`f = open('a.txt', '${m}')\nf.write('new\\n')\nf.close()`).join('\n')}</pre>`; o.innerHTML = F('执行前的 a.txt', was) + F('执行后的 a.txt', now);
      t.innerHTML = err ? `<span class="err">${esc(err)}</span><br>${ex ? "'r' 只能读，一调用 write 就报错，文件内容没有变。" : "'r' 要求文件已经存在，第 1 行就报错。"}` : m === 'w' ? (ex ? "'w' 在<b>打开的瞬间</b>就把原内容清空，old 没了。" : '文件不存在，自动创建。') : ex ? "'a' 保留原内容，从末尾接着写。" : "文件不存在，自动创建，效果和 'w' 一样。";
    };
    b.append(h('div.ctl', null, seg([['r', "'r' 读"], ['w', "'w' 写"], ['a', "'a' 追加"]], m, v => { m = v; draw(); }, '模式'), h('label.f', null, h('input', { type: 'checkbox', checked: true, onchange: e => { ex = e.target.checked; draw(); } }), 'a.txt 已经存在')), c, o, t); draw();
  }],

  filepos: ['读写指针在哪里', '每次读取都从指针处开始，读完指针停在新位置。', b => {
    const S = 'one\ntwo\nthree\n'; let p, log, L; const o = h('div.scroll'), r = h('div.pan');
    const draw = (a, z) => { o.innerHTML = `<div class="bx2" style="flex-wrap:nowrap;width:max-content;padding-top:2px">${[...S].map((c, i) => `<span class="q${i >= a && i < z ? ' on' : i < p ? ' off' : ''}" style="${i === p ? 'box-shadow:-5px 0 0 -2px var(--red)' : ''}"><small>${i}</small>${c === '\n' ? '\\n' : c}</span>`).join('')}<span class="q" style="${p === S.length ? 'box-shadow:-5px 0 0 -2px var(--red);' : ''}border-style:dashed"><small>${S.length}</small>末尾</span></div><div class="small muted" style="margin-top:6px">红线是读写指针，现在在 ${p}</div>`; r.innerHTML = log.length ? log.slice(-4).map(([n, v], i, a) => `<div class="mono small"${i < a.length - 1 ? ' style="opacity:.55"' : ''}><b>${esc(n)}</b>　${esc(v)}</div>`).join('') : '<span class="muted">还没有操作</span>'; };
    const rd = (n, to) => { const a = p, s = S.slice(p, to); p = Math.max(p, Math.min(S.length, to)); log.push([n, s ? pys(s) : "''（已经到末尾，读不到东西）"]); draw(a, p); }, line = () => { const i = S.indexOf('\n', p); return i < 0 ? S.length : i + 1; };
    const reset = () => { p = 0; log = []; draw(0, 0); };
    b.append(h('div.row', null, bt('f.read()', () => rd('f.read()', S.length)), bt('f.read(2)', () => rd('f.read(2)', p + 2)), bt('f.readline()', () => rd('f.readline()', line())), bt('for line in f', () => { const a = p, x = []; while (p < S.length) { const z = line(); x.push(pys(S.slice(p, z))); p = z; } log.push(['for line in f', x.length ? x.join('、') : '一次也不循环']); draw(a, p); }), bt('f.seek(0)', () => { p = 0; log.push(['f.seek(0)', '指针回到开头']); draw(0, 0); }), bt('f.tell()', () => { log.push(['f.tell()', String(p)]); draw(0, 0); }), bt('重新打开', reset, '.gh')), o, r); reset();
  }],

  regex: ['正则表达式试验台', '改模式或文本，匹配到的部分会高亮，下面是 re.findall 的结果。', b => {
    let p = '-?\\d+\\.?\\d*', s = 'Tuesday 19.1 Wed 7.4 TEMP: 22.8 -1.8 <-- my data'; const o = h('div.pan', { style: 'font:15px/1.9 var(--mono);overflow-wrap:anywhere' }), r = res(), t = say(); r.style.fontSize = '15px';
    const PS = [['实数', '-?\\d+\\.?\\d*', s], ['变量名', '^[a-zA-Z_]\\w*$', 'S_H_E'], ['手机号（PPT）', '1[3|4|5|8]\\d{9}', '13812345678 1|123456789'], ['手机号（修正）', '1[3458]\\d{9}', '13812345678 1|123456789'], ['QQ 号（PPT）', '^\\d{5, 12}$', '123456'], ['QQ 号（修正）', '^\\d{5,12}$', '123456'], ['整行单词', '[a-zA-Z]+', 'I like it.']];
    const conv = x => { let y = '', c = false; for (let i = 0; i < x.length; i++) { const e = x.slice(i, i + 2), w = 'A-Za-z0-9_\\u4e00-\\u9fff'; if (x[i] === '\\') { y += e === '\\w' ? (c ? w : `[${w}]`) : e === '\\W' && !c ? `[^${w}]` : e === '\\A' ? '^' : e === '\\Z' ? '$' : e; i++; } else { if (x[i] === '[' && !c) c = true; else if (x[i] === ']' && c) c = false; y += x[i]; } } return y; };
    const draw = () => {
      let R; try { R = new RegExp(conv(p), 'g'); } catch { o.textContent = s; r.textContent = ''; t.innerHTML = '模式写错了，Python 会报 <code>re.error</code>。检查括号是否配对。'; return; }
      const M = [...s.matchAll(R)].slice(0, 200); let x = '', l = 0; for (const m of M) { x += esc(s.slice(l, m.index)) + (m[0] ? `<span style="background:var(--accbg);color:var(--acc);border-radius:3px;box-shadow:0 0 0 1px var(--accline)">${esc(m[0])}</span>` : ''); l = m.index + m[0].length; } o.innerHTML = x + esc(s.slice(l)) || '&nbsp;';
      const g = M.length && M[0].length > 2 ? M.map(m => '(' + m.slice(1).map(v => pys(v || '')).join(', ') + ')') : M.map(m => pys(m.length === 2 ? m[1] || '' : m[0])); r.textContent = '[' + g.join(', ') + ']'; t.innerHTML = M.length ? `共 ${M.length} 处匹配，结果都是<b>字符串</b>。${M[0].length > 1 ? '模式里有圆括号，findall 只返回括号里的内容。' : ''}` : '没有匹配，返回空列表。';
    };
    const F = field('模式', p, v => { p = v; draw(); }, 22), G = field('文本', s, v => { s = v; draw(); }, 40); G.style.flex = '1 1 280px'; G.input.style.flex = '1';
    b.append(h('div.row', null, PS.map(([n, a, c]) => bt(n, () => { p = a; s = c; F.input.value = a; G.input.value = c; draw(); }))), h('div.ctl', null, F, G), o, r, t); draw();
  }],

  state: ['进程的三种状态', '点按钮触发一次状态转换，灰掉的表示现在不可能发生。', b => {
    let s = 'ready', L = []; const N = { run: ['运行', 190, 46], ready: ['就绪', 330, 166], block: ['阻塞', 50, 166] }, E = [['获得 CPU', 'ready', 'run', '调度程序选中它，开始占用 CPU。'], ['时间片用完', 'run', 'ready', 'CPU 给了别人，但它随时可以继续运行。'], ['等待输入', 'run', 'block', '要等键盘输入，就算 CPU 空着也没法继续。'], ['输入完成', 'block', 'ready', '等的事情发生了，但还要排队等 CPU，<b>不会直接变成运行</b>。']]; const o = h('div.scroll'), row = h('div.row'), t = say();
    const draw = m => {
      const A = [['M316 148 L222 76', 'ready', 'run', 300, 104], ['M192 78 L286 152', 'run', 'ready', 190, 134], ['M160 70 L72 142', 'run', 'block', 82, 98], ['M86 178 L286 178', 'block', 'ready', 186, 200]];
      o.innerHTML = `<svg viewBox="-20 0 420 216" width="420" height="216" role="img" aria-label="进程状态图，现在是${N[s][0]}"><defs><marker id="mk" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0.5 8 4 0 7.5z" fill="var(--ink3)" stroke="none"/></marker></defs>${A.map(([d, a]) => `<path d="${d}" stroke="${a === s ? 'var(--ink)' : 'var(--line2)'}" marker-end="url(#mk)"/>`).join('')}${A.map((a, i) => `<text x="${[318, 178, 60, 186][i]}" y="${[106, 124, 100, 202][i]}" font-size="13" text-anchor="${['start', 'middle', 'middle', 'middle'][i]}" style="fill:var(--ink3)">${i === 1 ? '' : E[i][0]}</text>`).join('')}<text x="176" y="118" font-size="13" text-anchor="middle" style="fill:var(--ink3)">时间片用完</text>${Object.entries(N).map(([k, [n, x, y]]) => `<rect x="${x - 36}" y="${y - 22}" width="72" height="44" rx="8" fill="${k === s ? 'var(--accbg)' : 'var(--bg)'}" stroke="${k === s ? 'var(--acc)' : 'var(--line2)'}"/><text x="${x}" y="${y + 6}" font-size="16" text-anchor="middle" style="fill:${k === s ? 'var(--acc)' : 'var(--ink)'}">${n}</text>`).join('')}</svg>`;
      row.textContent = ''; E.forEach(([n, a, z, d]) => { const x = bt(n, () => { s = z; draw(d); }); x.disabled = a !== s; row.append(x); }); t.innerHTML = m || '刚创建好，一切就绪，只差 CPU。';
    };
    b.append(row, o, t); draw();
  }],

  race: ['自己当调度器：能得到几种结果', '决定每一步让哪个线程执行。试着做出 2 和 3。', b => {
    const found = new Set(), th = (n, t, d) => ({ name: n, ops: [{ c: `${t} = count`, run: s => { s[t] = s.count; } }, { c: n === '线程 1' ? `${t} += ${d}` : `${t} = ${t} + ${d}`, run: s => { s[t] += d; } }, { c: `count = ${t}`, run: s => { s.count = s[t]; } }] });
    const lock = (x, i) => ({ ...x, ops: [{ c: 'lock.acquire()', can: s => s.lock === 0, run: s => { s.lock = i; } }, ...x.ops, { c: 'lock.release()', run: s => { s.lock = 0; } }] });
    threads(b, [{ n: '不加锁', init: () => ({ count: 1, tmp1: '', tmp2: '' }), t: () => [th('线程 1', 'tmp1', 1), th('线程 2', 'tmp2', 2)], end: s => { found.add(s.count); return `count = <b>${s.count}</b>。${s.count === 4 ? '一个线程完整执行后另一个才读，结果正确。' : '两个线程都读到了旧的 1，后写回的覆盖了先写回的。'}已经做出的结果：${[...found].sort().join('、')}（一共有 2、3、4 三种）。`; } },
      { n: '加互斥锁', init: () => ({ count: 1, tmp1: '', tmp2: '', lock: 0 }), t: () => [lock(th('线程 1', 'tmp1', 1), 1), lock(th('线程 2', 'tmp2', 2), 2)], end: s => `count = <b>${s.count}</b>。加锁后，读、改、写不会被另一个线程插进来，怎么安排都是 4。` }], s => Object.entries(s).filter(([k]) => k[0] !== '_').map(([k, v]) => [k, k === 'lock' ? (v ? `被线程 ${v} 占用` : '空闲') : v === '' ? '（未赋值）' : v]));
  }],

  sem: ['信号量保证先后', '先让烹饪线程走一步试试。', b => {
    const mk = v => ({ n: `S 初值 ${v}`, init: () => ({ S: v, _o: [] }), t: () => [{ name: '点餐线程', ops: [{ c: 'print("1_点餐")', run: s => { s._o.push('1_点餐'); } }, { c: 'S.release()', run: s => { s.S++; } }] }, { name: '烹饪线程', ops: [{ c: 'S.acquire()', can: s => s.S > 0, run: s => { s.S--; } }, { c: 'print("2_烹饪")', run: s => { s._o.push('2_烹饪'); } }] }], end: s => s._o[0][0] === '1' ? (v ? '这次碰巧先点餐。初值是 1 时，烹饪线程不用等，顺序没有保证。重来一次，先走烹饪线程。' : '无论怎么安排，都是先点餐后烹饪。因为 S = 0 时，acquire 会把烹饪线程挡住。') : '还没点餐就烹饪了。初值是 1，acquire 直接通过，信号量没有起到作用。' });
    threads(b, [mk(0), mk(1)], s => [['S', s.S]]);
  }],

  pcsim: ['生产者与消费者', '生产者放 1 到 5，消费者取 5 次。比较有没有信号量的区别。', b => {
    const P = (p, v) => ({ name: '生产者', loop: 'for i in range(1,6):', times: 5, ops: [...(p ? [{ c: 'BufferNum.acquire()', can: s => s.BufferNum > 0, run: s => { s.BufferNum--; } }] : []), { c: 'buffer = i', run: (s, i) => { s.buffer = i + 1; } }, ...(p ? [{ c: 'DataNum.release()', run: s => { s.DataNum++; } }] : [])] }), C = p => ({ name: '消费者', loop: 'for i in range(5):', times: 5, ops: [...(p ? [{ c: 'DataNum.acquire()', can: s => s.DataNum > 0, run: s => { s.DataNum--; } }] : []), { c: 'print(buffer)', run: s => { s._o.push(s.buffer); } }, ...(p ? [{ c: 'BufferNum.release()', run: s => { s.BufferNum++; } }] : [])] }), V = s => [['buffer', s.buffer], ...(s.DataNum != null ? [['BufferNum（空位）', s.BufferNum], ['DataNum（数据）', s.DataNum]] : [])];
    threads(b, [{ n: '有信号量', init: () => ({ buffer: 0, BufferNum: 1, DataNum: 0, _o: [] }), t: () => [P(1), C(1)], end: () => '输出一定是 1 2 3 4 5，放一个取一个。' }, { n: '没有同步', init: () => ({ buffer: 0, _o: [] }), t: () => [P(0), C(0)], end: s => s._o.join() === '1,2,3,4,5' ? '这次碰巧正确，换一种安排就不对了。' : '有的数据被覆盖丢失，有的被重复取出。' }, { n: '初值都是 0', init: () => ({ buffer: 0, BufferNum: 0, DataNum: 0, _o: [] }), t: () => [P(1), C(1)], end: () => '' }], V);
  }],

  ip: ['IPv4 地址的 32 位', '改地址，或者直接点某一位把它翻转。', b => {
    let a = [166, 111, 4, 118]; const o = h('div.two'), t = say();
    const f = field('地址', a.join('.'), v => {
      const p = v.trim().split('.'), bad = p.find(x => !/^\d{1,3}$/.test(x) || +x > 255); if (p.length === 4 && bad === undefined) { a = p.map(Number); return draw(); }
      o.textContent = ''; t.innerHTML = p.length !== 4 ? 'IPv4 地址要有 <b>4</b> 段，用点隔开。' : `“${esc(bad)}”不行，每一段是 8 位二进制，只能是 <b>0～255</b> 的整数。`;
    }, 16), set = v => { f.input.value = v; a = v.split('.').map(Number); draw(); };
    const draw = () => {
      o.textContent = '';
      a.forEach((n, i) => { const bits = h('div.bits'); for (let k = 7; k >= 0; k--) { const v = n >> k & 1; bits.append(h('button.' + (v ? 'on' : 'z'), { type: 'button', 'aria-label': `第 ${i + 1} 段，权是 ${2 ** k}，现在是 ${v}`, onclick: () => { a[i] ^= 1 << k; f.input.value = a.join('.'); draw(); } }, String(v))); }
        o.append(h('div', null, h('div.lab', null, `第 ${i + 1} 段 = ${n}`), bits, h('div.small.muted.mono', { style: 'margin-top:4px' }, [7, 6, 5, 4, 3, 2, 1, 0].filter(k => n >> k & 1).map(k => 2 ** k).join(' + ') || '0'))); });
      t.innerHTML = (a[0] === 127 ? '127 开头的是<b>本机地址</b>，数据不会离开这台计算机。' : a.every(x => x === 255) ? '32 位全是 1，每一段都到了最大值 255。' : '四段合起来正好 32 位。') + `<br>写成一串：<span class="mono" style="overflow-wrap:anywhere">${a.map(x => x.toString(2).padStart(8, '0')).join(' ')}</span>`;
    };
    b.append(h('div.ctl', null, f, ...['166.111.4.118', '127.0.0.1', '255.255.255.255'].map(v => bt(v, () => set(v)))), o, t); draw();
  }],

  tcp: ['一次完整的 TCP 对话', '自己决定哪一端先走。试试先让客户端 connect，再试试让服务器先走到 accept。', b => {
    const put = (k, c, d) => ({ c: `${c}.sendall(b'${d}')`, run: s => { s[k] = d; } }), get = (k, c, w) => ({ c: `buf = ${c}.recv(50)`, can: s => s[k], wait: w, run: s => { s['_' + k] = s[k]; s[k] = ''; } }), show = (n, k) => ({ c: `print("${n}: " + buf.decode())`, run: s => { s._o.push(`${n}: ${s['_' + k]}`); } });
    const S0 = [{ c: 'sock = socket.socket(…)', run: () => { } }, { c: 'sock.bind(("localhost", 6789))', run: s => { s.state = '已绑定端口 6789'; } }, { c: 'sock.listen(1)', run: s => { s.state = '监听中'; s._l = 1; } }, { c: 'connection, address = sock.accept()', can: s => s._c, wait: '还没有客户端连接，所以停在这里等。', run: s => { s.state = '已接受连接，得到 connection'; } }];
    const C0 = [{ c: 'sock = socket.socket(…)', run: () => { } }, { c: 'sock.connect(("localhost", 6789))', err: s => s._l ? '' : '<b>ConnectionRefusedError</b>：服务器还没有执行 listen，连接被拒绝。真实程序到这里就终止了，这里让你等服务器准备好后再试。', run: s => { s._c = 1; } }];
    const inS = get('toS', 'connection', '客户端还没有发来数据。'), inC = get('toC', 'sock', '服务器还没有回话。'), outC = put('toS', 'sock', 'hi'), outS = put('toC', 'connection', 'hello'), E = [{ c: 'connection.close()', run: s => { s.state = '已关闭 connection'; } }], F = [{ c: 'sock.close()', run: () => { } }];
    const mk = (n, c, end) => ({ n, who: '程序', init: () => ({ state: '还没有准备好', toS: '', toC: '', _o: [] }), t: () => [{ name: '服务器', ops: [...S0, inS, show('Client', 'toS'), outS, ...E] }, { name: '客户端', ops: [...C0, ...c, ...F] }], end: () => end });
    threads(b, [mk('客户端先发后收', [outC, inC, show('Server', 'toC')], '不管怎么安排，都是先显示 Client 那句，再显示 Server 那句，因为客户端要等服务器回话。'), mk('两端都先收', [inC, show('Server', 'toC'), outC], '')], s => [['服务器状态', s.state], ['发给服务器、还没收的数据', s.toS || '（空）'], ['发给客户端、还没收的数据', s.toC || '（空）']]);
  }],

  recv: ['recv 按字节切', '发送方一次发出整句话，接收方反复调用 recv。改内容或者每次的字节数试试。', b => {
    let s = '你好，server', n = '4'; const o = h('div.scroll'), t = say(), enc = new TextEncoder(), dec = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
    const byt = a => { const q = a.includes(39) && !a.includes(34) ? '"' : "'"; return 'b' + q + [...a].map(x => x === 92 ? '\\\\' : x === 39 && q === "'" ? "\\'" : x > 31 && x < 127 ? String.fromCharCode(x) : '\\x' + x.toString(16).padStart(2, '0')).join('') + q; };
    const draw = () => {
      const k = toInt(n), B = enc.encode(s); o.textContent = ''; if (!k || k < 1) { t.textContent = '字节数要写一个正整数，例如 4 或 50。'; return; }
      if (!B.length) { t.innerHTML = "空字符串编码后是 <code>b''</code>，sendall 什么也没发出去，接收方<b>一直停在 recv</b>。"; return; }
      const R = []; let bad = 0; for (let i = 0; i < B.length; i += k) { const c = B.slice(i, i + k); let d; try { d = pys(dec.decode(c)); } catch { d = null; bad++; } R.push(`<tr><td>${R.length + 1}</td><td>${esc(byt(c))}</td><td>${c.length}</td><td>${d === null ? '<span class="err">UnicodeDecodeError</span>' : esc(d)}</td></tr>`); }
      o.innerHTML = `<table><thead><tr><th>第几次</th><th>recv(${k}) 返回</th><th>字节数</th><th>decode 的结果</th></tr></thead><tbody>${R.join('')}</tbody></table>`;
      t.innerHTML = `<code>len(str)</code> = ${[...s].length}，<code>len(bytes)</code> = ${B.length}，共收 <b>${R.length}</b> 次。` + (bad ? '有的汉字被从中间切断，单独解码会报错。' : R.length > 1 ? '这次切口没有落在汉字中间，每段都能解码。' : '一次就收完了。') + "之后如果对方关闭连接，再 recv 得到 <code>b''</code>；没有关闭就一直等。";
    };
    const F = field('发送的字符串', s, v => { s = v; draw(); }, 18), G = field('每次最多', n, v => { n = v; draw(); }, 4), set = (a, c) => () => { s = a; n = c; F.input.value = a; G.input.value = c; draw(); };
    b.append(h('div.ctl', null, F, G), h('div.row', null, bt('中文被切断', set('你好，server', '4')), bt('切口刚好', set('你好，server', '3')), bt('纯英文', set('HelloWorld', '4')), bt('空字符串', set('', '50'))), o, t); draw();
  }],

  url: ['拆开一个 URL', '改网址，看每一部分是什么。', b => {
    let u = 'http://www.tsinghua.edu.cn/docs/cindex.html'; const o = h('div.bx2'), t = say(), P = { http: 80, https: 443, ftp: 21 };
    const draw = () => {
      const m = u.trim().match(/^([A-Za-z][\w+.-]*):\/\/([^\/:?#]+)(?::(\d+))?(\/[^?#]*)?(?:\?([^#]*))?/); o.textContent = '';
      if (!m) { t.innerHTML = /^[\w-]+(\.[\w-]+)+/.test(u.trim()) ? '<span class="err">ValueError: unknown url type</span><br>缺少协议。浏览器会自动补上，<code>urlopen</code> 不会。' : '这不是完整的网址，例如 http://www.tsinghua.edu.cn/。'; return; }
      const sc = m[1].toLowerCase(), path = m[4] || '', i = path.lastIndexOf('/') + 1, dir = path.slice(0, i), file = path.slice(i), port = m[3] || P[sc];
      const q = (m[5] || '').split('&').filter(Boolean).map(x => x.split('=').map(y => { try { return decodeURIComponent(y.replace(/\+/g, ' ')); } catch { return y; } }));
      o.innerHTML = [[m[1], '协议'], [m[2], '主机'], [m[3] || (port ? `(${port})` : '(未知)'), m[3] ? '端口' : '端口（默认）', m[3] ? '' : 'off'], [dir || '(无)', '路径', dir ? '' : 'off'], [file || '(无)', '文件名', file ? '' : 'off'], ...(m[5] != null ? [[m[5], '参数']] : [])].map(([x, n, c]) => qbox(x, n, c || '')).join('');
      t.innerHTML = (m[3] ? `写明了端口 ${m[3]}` + (+m[3] === P[sc] ? `，正好是 ${sc} 的默认端口，可以省略。` : '。') : port ? `没写端口，用 ${esc(sc)} 的默认端口 <b>${port}</b>。` : '没写端口，这里不知道这个协议的默认端口。') + (+m[3] > 65535 ? '<span class="err">端口最大是 65535。</span>' : '') + (m[2] === 'localhost' || m[2] === '127.0.0.1' ? '主机就是<b>本机</b>。' : '') + (q.length ? `<br>参数相当于字典 <code>{${q.map(([k, v]) => esc(pys(k) + ': ' + pys(v || ''))).join(', ')}}</code>。` : '');
    };
    const f = field('网址', u, v => { u = v; draw(); }, 48), set = v => () => { u = v; f.input.value = v; draw(); }; f.style.flex = '1 1 100%'; f.input.style.cssText = 'flex:1;min-width:0';
    b.append(h('div.ctl', null, f), h('div.row', null, bt('PPT 的例子', set('http://www.tsinghua.edu.cn:80/docs/cindex.html')), bt('https', set('https://www.cs.tsinghua.edu.cn/info/1132/3612.htm')), bt('带参数', set('http://cn.bing.com/search?q=%E6%B8%85%E5%8D%8E+python')), bt('本机', set('http://localhost:8000/')), bt('漏写协议', set('www.tsinghua.edu.cn'))), o, t); draw();
  }]
};

// 线程模拟器：每个线程是一串操作，由用户或随机数决定下一步谁走。can：不满足就阻塞；wait：阻塞时的说明；err：返回文字表示这一步会报错
function threads(b, vs, vars) {
  let k = 0, s, T, pc, msg; const ctl = h('div.row'), cols = h('div.two'), info = h('div.two'), t = say();
  const tot = x => x.ops.length * (x.times || 1), done = i => pc[i] >= tot(T[i]), op = i => T[i].ops[pc[i] % T[i].ops.length], can = i => !done(i) && (!op(i).can || op(i).can(s)), err = i => op(i).err ? op(i).err(s) : '', W = () => vs[k].who || '线程';
  const reset = () => { s = vs[k].init(); T = vs[k].t(); pc = T.map(() => 0); msg = `点某个${W()}的“走一步”。`; draw(); };
  const step = i => { const o = op(i); if (!can(i)) { msg = `${T[i].name}在 <code>${esc(o.c)}</code> 这里<b>被阻塞</b>，${o.wait || '要等另一个线程释放。'}`; return draw(); } if (err(i)) { msg = `<span class="err">${err(i)}</span>`; return draw(); } o.run(s, Math.floor(pc[i] / T[i].ops.length)); pc[i]++; msg = `${T[i].name}执行了 <code>${esc(o.c)}</code>。`; draw(); };
  const rnd = () => { let g = 0; while (g++ < 200) { const a = T.map((_, i) => i).filter(i => can(i) && !err(i)); if (!a.length) break; const i = a[Math.floor(Math.random() * a.length)]; op(i).run(s, Math.floor(pc[i] / T[i].ops.length)); pc[i]++; } msg = ''; draw(); };
  function draw() {
    const all = T.every((_, i) => done(i)), dead = !all && !T.some((_, i) => can(i));
    cols.textContent = ''; T.forEach((x, i) => { const n = x.ops.length, at = pc[i] % n, stuck = !done(i) && !can(i); cols.append(h('div.pan', { style: 'padding:10px' }, h('div.row', { style: 'margin-bottom:8px;justify-content:space-between' }, h('b', { style: 'font-size:14.5px' }, x.name + (done(i) ? '（结束）' : stuck ? '（阻塞）' : '')), bt('走一步', () => step(i), done(i) ? '' : '.pri')), h('div', { html: (x.loop ? `<div class="op muted">${esc(x.loop)}${done(i) ? '' : `  <small># 第 ${Math.floor(pc[i] / n) + 1} 次</small>`}</div>` : '') + x.ops.map((o, j) => `<div class="op${done(i) || j < at ? ' past' : j === at ? (stuck ? ' stop' : ' now') : ''}">${x.loop ? '    ' : ''}${esc(o.c)}</div>`).join('') }))); $('button', cols.lastChild).disabled = done(i); });
    info.innerHTML = `<div class="scroll"><table><tbody>${vars(s).map(([a, v]) => `<tr><td>${esc(a)}</td><td><b>${esc(v)}</b></td></tr>`).join('')}</tbody></table></div>` + (s._o ? `<div><div class="lab">输出</div><div class="mono">${s._o.map(esc).join(typeof s._o[0] === 'number' ? ' ' : '<br>') || '<span class="muted">（还没有）</span>'}</div></div>` : '');
    t.innerHTML = all ? `两个${W()}都结束了。` + vs[k].end(s) : dead ? `<span class="err">两个${W()}都在等对方，谁也走不了，这就是<b>死锁</b>。</span>` : msg;
  }
  ctl.append(seg(vs.map((v, i) => [i, v.n]), 0, v => { k = v; reset(); }, '方案'), bt('随机走完', rnd), bt('重来', reset, '.gh')); b.append(ctl, cols, info, t); reset();
}

function demoInit(el) {
  const d = DEMO[el.dataset.d]; if (!d) return;
  const b = h('div.bd'); el.append(h('header', null, h('h4', null, h('span', null, '演示'), d[0]), h('p', null, d[1])), b); d[2](b);
}
