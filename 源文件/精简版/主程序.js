// ========== 考前精简版主程序：判分、逐步执行、演示都来自旧平台的 核心.js 和 演示.js ==========
for (const k of ['fn', 'draft']) st[k] = st[k] || {};
const PT = Object.fromEntries(DATA.pts.map(p => [p.id, p]));
// [原题, 变式, 课件页标题, 考什么]
const REAL = [
  ['p1-rev', 'v-rev', '分析程序输出结果', '每轮取个位、去个位，一轮写一行'],
  ['p1-bit', 'v-bit', '代码分析', '认出 x & (x - 1)，再数二进制里有几个 1'],
  ['p2-lolli', 'v-lolli', '代码分析', '先给字符标下标，再按 if / else 查表'],
  ['p2-swap', 'v-swap', '分析运行结果', '右边先全部算完，再一起赋值'],
  ['p4-cf', 'v-cf', '阅读代码分析结果', '同名的类变量和实例变量是两个东西'],
  ['p4-pc', 'v-pc', '阅读代码分析结果', '读的时候往上找，写的时候写在自己身上'],
  ['p5-first2', 'v-first', '代码分析', '异常在哪一层被抓住，之后哪些行照常执行'],
  ['p5-first0', '', '代码分析(2)', '断言成立，所有 except 都跳过']
];
// 课件里当堂提问结果的代码
const ASK = ['p2-boy1', 'p2-shallow', 'p2-phone', 'p4-wukong', 'p4-count', 'p5-fin', 'p8-egg', 'p8-race'];
const chOf = q => (q.src.match(/第\s?(\d)\s?章\s*第\s?(\d+)\s?页/) || []).slice(1);
const badQs = () => DATA.qs.filter(q => st.q[q.id] && st.q[q.id].bad);
const okN = ids => ids.filter(id => st.q[id] && st.q[id].ok).length;
const PRACTICE = DATA.pts.flatMap(p => p.qs);
const FN = DATA.fns.flatMap(g => g.rows), fnKey = r => r.f.join('|');
const mdq = q => `<a class="qq" href="#q-${q.id}">${stat(q)}<span>${esc(q.t)}</span></a>`;
let from = 'pts', spy = null, tick = 0;

// ---------- 侧栏 ----------
const NAV = [['home', 'home', '画重点'], ['real', 'pen', '真题'], ['points', 'list', '考点'], ['funcs', 'fn', '函数'], ['mock', 'clock', '模拟卷'], ['wrong', 'redo', '错题']];
// 线上完整版在上一级目录；双击本地文件打开时，两个 HTML 放在同一个文件夹
const FULL = location.protocol === 'file:' ? 'Python期末复习平台.html' : '../';
let curNav = 'home', curPt = '';
function side(cur = curNav, pt = curPt) {
  curNav = cur; curPt = pt;
  const s = $('#side'), y = s.scrollTop, bad = badQs().length, going = st.exam && !st.exam.end; s.textContent = '';
  s.append(h('a.brand', { href: '#home', html: ic('logo') + 'Python 考前精简' }),
    h('a.nv', { href: FULL, html: ic('prev') + '<span>返回完整版</span>' }),
    ...NAV.map(([id, i, t]) => { const n = id === 'wrong' ? bad : id === 'mock' && going ? '进行中' : ''; return h('a.nv', { href: '#' + id, 'aria-current': cur === id ? 'page' : null, html: `${ic(i)}<span>${t}</span>${n ? `<i>${n}</i>` : ''}` }); }),
    h('h2', null, '考点'), ...DATA.pts.map(x => h('a.nv.pt', { href: '#pt-' + x.id, 'data-pt': x.id, html: ring(okN(x.qs) / x.qs.length) + `<span>${x.t}</span>` })),
    sideFoot());
  $$('#side a').forEach(a => a.addEventListener('click', navClose));
  s.scrollTop = y; markPt(pt);
}
// 滚动到哪个考点，侧栏就标出哪个
function markPt(id) {
  curPt = id; const s = $('#side');
  for (const a of $$('.pt', s)) {
    if (a.dataset.pt !== id) { a.removeAttribute('aria-current'); continue; }
    a.setAttribute('aria-current', 'location');
    const r = a.getBoundingClientRect(), b = s.getBoundingClientRect();
    if (r.top < b.top + 40) s.scrollTop -= b.top + 40 - r.top; else if (r.bottom > b.bottom - 40) s.scrollTop += r.bottom - b.bottom + 40;
  }
}

// ---------- 首页：画重点 ----------
function pageHome() {
  const p = h('div.page.wide');
  p.append(h('div.hero', null,
    h('div', null, h('h1', { html: '<span>十一道题，</span><span>全是读代码写输出</span>' }),
      h('p.lead', null, '考第 1～5、7、8 章，第 6、9 章不考。不常用的函数题目会给注释，看得懂就行。下面是第 4 章 PPT 第 74 页的原题，点“下一步”看每一行改了哪个框。')),
    codeBlock('pc', { mode: 'step', at: 11 }),
    h('div.row', null, h('a.bt.pri', { href: '#real' }, '先做 8 页真题'), h('a.bt', { href: '#mock' }, '做一套 11 题'))));

  p.append(h('section.blk', null, h('h2', null, '哪些要背，哪些会读就行'),
    h('p', { html: '<mark>红色下划线</mark>是必背的重点，点一下看讲解；<span class="rd">黑字</span>考试会给注释，会读就行；<span class="sk">灰字</span>是概念，看一眼即可。' }),
    h('div.map', { html: DATA.topics.map(c => c.off ? `<div class="off"><h3>${c.n}. ${c.t}</h3><p>不考</p></div>` :
      `<div><h3>${c.n}. ${c.t}</h3><p>${c.k.map(([t, to]) => `<a href="#pt-${to}"><mark>${t}</mark></a>`).join('')}${c.r.map(t => `<a href="#reads">${t}</a>`).join('')}${c.s.map(t => `<span class="sk">${t}</span>`).join('')}</p></div>`).join('') })));

  const pr = okN(REAL.flatMap(r => [r[0], r[1]]).filter(Boolean)), nr = REAL.length * 2 - 1, f = FN.filter(r => st.fn[fnKey(r)]).length, best = st.hist.length ? Math.max(...st.hist.map(x => x.ok)) : 0;
  p.append(h('section.blk', null, h('h2', null, '按这个顺序复习'), h('p', null, '圆圈是完成的进度。'),
    h('div.chs', { html: [
      ['real', '做真题和变式', '8 页原题，每题配一道改编。错了就跳到对应考点。', pr, nr],
      ['points', `过 ${DATA.pts.length} 个考点`, '每个考点几句规则、一段代码、几道题。', okN(PRACTICE), PRACTICE.length],
      ['funcs', '背最常用的函数', '遮住含义自测，记住的打勾。', f, FN.length],
      ['mock', '限时做两套新卷', '题目都没在前面出现过，做完逐行核对。', best, 11]
    ].map(([to, t, d, a, n], i) => `<a class="ch" href="#${to}">${ring(a / n)}<b>${i + 1}. ${t}</b><p>${d}</p><small>${to === 'mock' ? (st.hist.length ? `最好成绩 ${a} / ${n}` : '还没做过') : `${a} / ${n}`}</small></a>`).join('') })));

  p.append(h('section.blk', null, h('h2', null, '草稿纸上怎么写'), h('p', null, '每道题都按同一套步骤来，不要在脑子里跑。'),
    h('div.steps', { html: [['先跳过 def 和 class', '它们只是定义。找到最后真正执行的那几行，从那里开始。'],
      ['一个变量一列，一次变化一行', '循环每走一轮就写一行。字符串先标好下标。'],
      ['看到等号先问一句', '是让<b>名字换指向</b>（<code>a = …</code>），还是<b>改对象本身</b>（<code>a[0] = …</code>、<code>append</code>、<code>self.x = …</code>）？'],
      ['类和对象各画一个框', '<code>self.x = …</code> 写进对象的框，<code>类名.x = …</code> 改类的框。'],
      ['最后检查格式', '<code>/</code> 的结果有没有 .0？列表里的字符串有没有引号？逗号处有没有空格？']].map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('') })));
  p.append(h('div.pager', null, h('span'), h('a.bt.pri', { href: '#real' }, '下一步：做真题')));
  return p;
}

// ---------- 真题 ----------
function pageReal() {
  from = 'real';
  const p = h('div.page.wide');
  p.append(h('h1', { html: '<span>8 页真题，</span><span>每题配一道变式</span>' }), h('p.lead', null, '先做原题。看完解释后马上做变式，能做对才算真会。课件没有写明哪些是真题，这 8 页是按标题“代码分析”“分析运行结果”认出来的，和老师指定的不一样时以老师为准。'));
  p.append(h('div.real', { html: REAL.map(([a, b, head, what]) => { const q = Q[a], [c, pg] = chOf(q); return `<article><div class="wh"><b>第 ${c} 章</b><span>第 ${pg} 页，${head}</span></div><div><h2>${esc(q.t)}</h2><p>${esc(what)}</p></div><div class="go"><a class="bt" href="#q-${a}">${stat(q)}原题</a>${b ? `<a class="bt" href="#q-${b}">${stat(Q[b])}变式</a>` : ''}</div></article>`; }).join('') }));
  p.append(h('section.blk', null, h('h2', null, '课件里当堂问过结果的代码'), h('p', null, '这些页面上也写着问号，最可能被改成考题。'),
    h('div.list', { html: ASK.map(id => { const q = Q[id], [c, pg] = chOf(q); return `<a class="it" href="#q-${id}">${stat(q)}<span class="t">${esc(q.t)}</span><span class="x">第 ${c} 章第 ${pg} 页</span></a>`; }).join('') })));
  p.append(h('div.pager', null, h('span'), h('a.bt.pri', { href: '#points' }, '下一步：过考点')));
  return p;
}

// ---------- 考点 ----------
function pagePoints(at) {
  from = 'pts';
  const p = h('div.page');
  p.append(h('h1', null, `${DATA.pts.length} 个考点`), h('p.lead', { html: '<mark>红色下划线</mark>标出的句子要能背出来。代码先自己写结果，再看答案。' }));
  for (const x of DATA.pts) {
    const body = h('div.prose', { html: x.h }), real = x.qs.some(q => DATA.real.includes(q));
    $$('.code', body).forEach(e => e.replaceWith(codeBlock(e.dataset.c, x.step.includes(e.dataset.c) ? { mode: 'step' } : {})));
    $$('.quick', body).forEach(quickInit); $$('.demo', body).forEach(demoInit);
    $$('.scroll', body).forEach(e => { e.tabIndex = 0; e.setAttribute('role', 'region'); e.setAttribute('aria-label', '表格'); });
    p.append(h('section.sec', { id: 'pt-' + x.id }, h('header', null, h('h2', null, x.t), h('div.meta', null, x.p && h('span', null, x.p), real && h('span.tag', null, '出过真题'))), body,
      h('div.qs', { html: `<h3>练这几题</h3>${x.qs.map(id => mdq(Q[id])).join('')}` })));
  }
  p.append(h('div.pager', null, h('span'), h('a.bt.pri', { href: '#funcs' }, '下一步：背函数')));
  spy = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) markPt(e.target.id.slice(3)); }, { rootMargin: '-12% 0px -75% 0px' });
  requestAnimationFrame(() => { $$('.sec', p).forEach(e => spy && spy.observe(e)); if (at) jump(document.getElementById('pt-' + at)); });
  return p;
}
const jump = e => { if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - (innerWidth <= 860 ? 68 : 16)); };

// ---------- 函数 ----------
let cover = false, left = false;
function pageFuncs(at) {
  const p = h('div.page.wide'), box = h('div'), cnt = h('b');
  const count = () => { cnt.textContent = `记住了 ${FN.filter(r => st.fn[fnKey(r)]).length} / ${FN.length}`; };
  const demo = r => r.d ? `<div class="dm"><code>${hl(r.d).join('\n')}</code><span class="rs${/Error$/.test(r.a) ? ' bad' : ''}">${esc(r.a)}</span></div>` : '';
  const row = (r, learn) => {
    const k = fnKey(r), e = h('div.fn', { html: `<div class="nm">${r.f.map(x => `<code>${hl(x).join('')}</code>`).join(' ')}</div><div class="mn"><p>${esc(r.m)}${/^改原/.test(r.k) ? '<em>改原来的</em>' : r.k === '同一个' ? '<em>没有复制</em>' : ''}</p>${demo(r)}</div>` });
    if (!learn) return e;
    const c = h('button.ck', { type: 'button', 'aria-label': '记住了：' + r.f.join(' '), onclick: ev => { ev.stopPropagation(); st.fn[k] ? delete st.fn[k] : st.fn[k] = 1; save(); set(); count(); } }), set = () => { c.innerHTML = ic(st.fn[k] ? 'ok' : 'todo'); c.setAttribute('aria-pressed', String(!!st.fn[k])); };
    set(); e.append(c);
    if (cover) { const m = $('.mn', e), b = h('button.pk', { type: 'button', onclick: () => { b.replaceWith(m); } }, '想好了，看含义'); m.replaceWith(b); }
    return e;
  };
  const draw = () => {
    box.textContent = ''; count();
    for (const g of DATA.fns) { const rs = g.rows.filter(r => !left || !st.fn[fnKey(r)]); if (rs.length) box.append(h('section.fg', null, h('h2', null, g.t), rs.map(r => row(r, true)))); }
    if (!box.firstChild) box.append(h('p.muted', { style: 'padding:28px 0' }, '全部记住了。'));
  };
  const sw = (t, get, set) => { const b = h('button.sw', { type: 'button', role: 'switch', 'aria-checked': String(get()), html: `<span></span>${t}`, onclick: () => { set(!get()); b.setAttribute('aria-checked', String(get())); draw(); } }); return b; };
  p.append(h('h1', { html: '<span>最常用的函数，</span><span>看到就要知道含义</span>' }), h('p.lead', { html: '每一行都带一个真实运行过的例子。标着<em class="eg">改原来的</em>的会修改原对象，除了 <code>pop</code>，返回值都是 <code>None</code>。' }),
    h('div', null, h('div.fbar', null, cnt, sw('遮住含义自测', () => cover, v => cover = v), sw('只看没记住的', () => left, v => left = v)), box));
  p.append(h('section.blk', { id: 'reads' }, h('h2', null, '会读注释就行，不用背'), h('p', null, '考试会在旁边写注释。先看熟名字，真见到了不慌。'), h('div.fg', null, DATA.reads[0].rows.map(r => row(r, false))),
    h('div.qs', { html: `<h3>练习读注释</h3>${PT.note.qs.map(id => mdq(Q[id])).join('')}` })));
  p.append(h('div.pager', null, h('span'), h('a.bt.pri', { href: '#mock' }, '下一步：做模拟卷')));
  draw(); if (at) requestAnimationFrame(() => jump($('#reads'))); return p;
}

// ---------- 单题 ----------
const REALSEQ = REAL.flatMap(r => [r[0], r[1]]).filter(Boolean);
function seqOf(id) {
  if (REALSEQ.includes(id) && (from === 'real' || !Q[id].pt)) return [REALSEQ, 'real', '真题与变式'];
  if (from === 'real' && ASK.includes(id)) return [ASK, 'real', '课件提问'];
  if (Q[id].pt) return [PT[Q[id].pt].qs, 'pt-' + Q[id].pt, PT[Q[id].pt].t];
  const k = Object.keys(DATA.papers).find(k => DATA.papers[k].includes(id)); return [DATA.papers[k], 'mock', '模拟卷'];
}
function pageQ(id) {
  const q = Q[id], [L, back, name] = seqOf(id), i = L.indexOf(id), p = h('div.page'), res = h('div.qz', { style: 'margin:0' });
  const { parts, get } = qBody(q, st.draft[id] || '', v => { st.draft[id] = v; save(); }), act = h('div.row'), ico = h('span.ico', { html: stat(q) });
  const next = L[i + 1], hint = q.hint && h('aside.tip', { html: `<h4><span>提示</span></h4><p>${q.hint}</p>` });
  const submit = blank => {
    const a = get(); if (!blank && !a.trim()) { toast(q.opts ? '先选一个选项' : '先写下你的答案'); if (get.el) get.el.focus(); return; }
    const g = grade(q, a); mark(q, !blank && g.ok); delete st.draft[id]; save(); get.show(g); if (hint) hint.remove(); act.textContent = '';
    if (!(q.opts && blank)) res.append(diffView(q, g, blank)); res.append(qReview(q)); ico.innerHTML = stat(q); side();
    if (q.pt && !g.ok) act.append(h('a.bt', { href: '#pt-' + q.pt }, '看考点：' + PT[q.pt].t));
    act.append(bt('重做', () => render()), h('a.bt.pri', { href: next ? '#q-' + next : '#' + back }, next ? '下一题' : '回到' + name));
  };
  act.append(bt('提交答案', () => submit(), '.pri'), hint ? bt('看提示', e => { act.before(hint); e.currentTarget.remove(); }) : '', bt('看答案', () => submit(true), '.gh'));
  if (get.el) get.el.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submit(); } });
  p.append(h('div.meta', { style: 'margin-bottom:10px' }, h('a', { href: '#' + back }, name), h('span', null, `${i + 1} / ${L.length}`)), h('h1', null, q.t),
    h('div.meta', { style: 'margin-top:10px' }, ico, h('span', null, q.src), q.pt && h('a', { href: '#pt-' + q.pt }, '考点：' + PT[q.pt].t)), h('div.qz', null, parts, act, res),
    h('div.pager', null, L[i - 1] ? h('a.bt', { href: '#q-' + L[i - 1] }, '上一题') : h('span'), next ? h('a.bt', { href: '#q-' + next }, '下一题') : h('span')));
  return p;
}

// ---------- 错题 ----------
const listOf = qs => h('div.list', { html: qs.map(q => `<a class="it" href="#q-${q.id}">${stat(q)}<span class="t">${esc(q.t)}</span><span class="x">${esc(q.pt ? PT[q.pt].t : q.src)}</span></a>`).join('') });
function pageWrong() {
  from = 'pts';
  const p = h('div.page'), a = badQs(), was = DATA.qs.filter(q => st.q[q.id] && st.q[q.id].was && !st.q[q.id].bad);
  p.append(h('h1', null, a.length ? `还有 ${a.length} 道错题` : '现在没有错题'), h('p.lead', null, '做错的、直接看答案的都会放进来，重做做对就移到“已改正”。'));
  if (a.length) p.append(h('div.row', { style: 'margin:20px 0 14px' }, bt('把错题组成一套卷', () => startExam('错题卷', shuffle(a.map(q => q.id)).slice(0, 11)), '.pri')), listOf(a));
  else p.append(h('div.row', { style: 'margin-top:20px' }, h('a.bt.pri', { href: '#mock' }, '去做模拟卷')));
  if (was.length) p.append(h('section.blk', null, h('h2', { style: 'margin-bottom:12px' }, '已改正'), listOf(was)));
  return p;
}

// ---------- 模拟卷 ----------
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function randomPaper() {
  const pri = q => { const s = st.q[q.id]; return Math.random() + (!s ? .6 : s.bad ? .8 : 0); }, pool = PRACTICE.map(id => Q[id]).filter(q => !q.opts);
  const r = []; for (const [n, ids] of [[2, ['div', 'loop', 'bit', 'print']], [3, ['str', 'list', 'ref', 'tuple', 'dict']], [1, ['frame', 'scope']], [2, ['objref', 'classvar', 'inherit']], [1, ['exc']], [1, ['file', 'thread']], [1, ['note']]])
    r.push(...pool.filter(q => ids.includes(q.pt)).map(q => [pri(q), q]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1].id));
  return r;
}
function startExam(name, ids) { st.exam = { name, ids, ans: {}, start: Date.now(), end: 0 }; save(); location.hash === '#mock' ? render() : location.hash = '#mock'; scrollTo(0, 0); }
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function pageMock() {
  const ex = st.exam, p = h('div.page');
  if (!ex) {
    const best = n => { const a = st.hist.filter(x => x.name === n); return a.length ? `最好 ${Math.max(...a.map(x => x.ok))} / 11` : '还没做过'; };
    p.append(h('h1', { html: '<span>每套 11 题，</span><span>和考试一样</span>' }), h('p.lead', null, '在纸上推，再把输出敲进来，交卷后逐行核对。题数按老师说的 11 道，各章的比例是我定的。'),
      h('div.chs', { style: 'margin-top:28px' }, [['仿真卷一', '全新的 11 题，前面没出现过。', DATA.papers.m1], ['仿真卷二', '全新的 11 题，稍难，含三道带注释的题。', DATA.papers.m2], ['课件原题卷', '8 段真题加 3 段课件重点代码。', DATA.papers.ppt], ['随机卷', '从练习题里抽，优先没做过的和做错的。', null]].map(([n, d, ids]) =>
        h('button.ch', { type: 'button', onclick: () => startExam(n, ids || randomPaper()), html: `${ic(ids ? 'list' : 'redo')}<b>${n}</b><p>${d}</p><small>${best(n)}</small>` }))));
    if (st.hist.length) p.append(h('section.blk', null, h('h2', { style: 'margin-bottom:12px' }, '历次成绩'), h('div.scroll', { html: `<table><thead><tr><th>试卷</th><th>得分</th><th>用时</th><th>日期</th></tr></thead><tbody>${st.hist.slice(-10).reverse().map(x => `<tr><td>${esc(x.name)}</td><td>${x.ok} / ${x.n}</td><td>${mmss(x.ms)}</td><td>${new Date(x.t).toLocaleDateString('zh-CN')}</td></tr>`).join('')}</tbody></table>` })));
    return p;
  }
  const qs = ex.ids.map(id => Q[id]).filter(Boolean), fin = !!ex.end, gs = fin ? qs.map(q => grade(q, ex.ans[q.id])) : [];
  const filled = q => ex.ans[q.id] != null && String(ex.ans[q.id]).trim() !== '', left = () => qs.filter(q => !filled(q)).length;
  const pins = h('div.pins'), time = h('b'), drawPins = () => { pins.innerHTML = qs.map((q, i) => `<a href="#mock" data-n="${i}" class="${fin ? (gs[i].ok ? 'r1' : 'r0') : filled(q) ? 'f' : ''}" aria-label="第 ${i + 1} 题">${i + 1}</a>`).join(''); };
  pins.onclick = e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); const t = $('#eq' + a.dataset.n); scrollTo(0, t.getBoundingClientRect().top + scrollY - (innerWidth <= 860 ? 130 : 70)); };
  let sure = false, sure2 = false;
  const hand = bt('交卷', () => {
    if (left() && !sure) { sure = true; hand.textContent = `还有 ${left()} 题没写，仍要交卷`; setTimeout(() => { sure = false; hand.textContent = '交卷'; }, 4000); return; }
    ex.end = Date.now(); const r = qs.map(q => grade(q, ex.ans[q.id])); qs.forEach((q, i) => mark(q, r[i].ok));
    st.hist.push({ name: ex.name, ok: r.filter(x => x.ok).length, n: qs.length, ms: ex.end - ex.start, t: ex.end }); save(); render(); scrollTo(0, 0);
  }, '.pri');
  const quit = bt(fin ? '换一套' : '放弃', () => { if (!fin && left() < qs.length && !sure2) { sure2 = true; quit.textContent = '答案会清空，确定放弃'; setTimeout(() => { sure2 = false; quit.textContent = '放弃'; }, 4000); return; } st.exam = null; save(); render(); scrollTo(0, 0); }, fin ? '' : '.gh');
  p.append(h('h1', null, ex.name));
  if (fin) {
    const weak = [...new Set(qs.filter((q, i) => !gs[i].ok).flatMap(q => q.pt ? [q.pt] : weakOf(q)))];
    p.append(h('div', { style: 'margin:16px 0 6px', html: `<div class="score">${gs.filter(g => g.ok).length} <small>/ ${qs.length} 题，用时 ${mmss(ex.end - ex.start)}</small></div>` }),
      h('p.lead', { style: 'margin-bottom:14px', html: weak.length ? '回头看这几个考点：' + weak.map(id => `<a href="#pt-${id}">${PT[id].t}</a>`).join('；') + '。' : '全对，可以换一套。' }));
  } else p.append(h('p.lead', { style: 'margin-bottom:12px' }, '答案自动保存，刷新页面不会丢。'));
  p.append(h('div.exbar', null, pins, fin ? null : time, fin ? null : hand, quit)); drawPins();
  qs.forEach((q, i) => {
    const { parts, get } = qBody(q, ex.ans[q.id], v => { if (fin) return; ex.ans[q.id] = v; save(); drawPins(); });
    const s = h('section.eq', { id: 'eq' + i }, h('h3', null, `第 ${i + 1} 题${fin ? '　' + q.t : ''}`), h('div.qz', null, parts)); p.append(s);
    if (fin) { get.show(gs[i]); $('.qz', s).append(diffView(q, gs[i]), qReview(q)); if (get.el) get.el.closest('div').remove(); }
  });
  if (!fin) { const up = () => { time.textContent = mmss(Date.now() - ex.start); }; up(); tick = setInterval(up, 1000); p.append(h('div.pager', null, h('span.muted.small', null, '做完了，回到顶部交卷'), bt('回到顶部', () => scrollTo(0, 0)))); }
  return p;
}
// 仿真卷的题没有归到考点下，按编号对应
const WEAK = { loop: ['loop'], bit: ['bit'], str: ['str', 'dict'], list: ['list', 'ref'], nest: ['ref'], dict: ['dict'], set: ['dict'], tuple: ['tuple', 'list'], scope: ['scope'], rec: ['frame'], class: ['classvar'], ref: ['objref'], inherit: ['inherit'], exc: ['exc'], file: ['file'], thread: ['thread'] };
const weakOf = q => WEAK[q.id.split('-')[1]] || [];

// ---------- 路由 ----------
function render() {
  clearInterval(tick); if (spy) { spy.disconnect(); spy = null; }
  const k = decodeURIComponent(location.hash.slice(1)) || 'home', m = $('#main'); let pg = pageHome, cur = 'home', pt = '', title = '';
  if (k.startsWith('pt-') && PT[k.slice(3)]) { pt = k.slice(3); pg = () => pagePoints(pt); cur = 'points'; }
  else if (k.startsWith('q-') && Q[k.slice(2)]) { const q = Q[k.slice(2)]; pg = () => pageQ(q.id); cur = { real: 'real', mock: 'mock' }[seqOf(q.id)[1]] || 'points'; pt = cur === 'points' ? q.pt : ''; title = q.t; }
  else if (k === 'real') { pg = pageReal; cur = k; } else if (k === 'points') { pg = () => pagePoints(); cur = k; }
  else if (k === 'funcs') { pg = () => pageFuncs(); cur = k; } else if (k === 'reads') { pg = () => pageFuncs(true); cur = 'funcs'; }
  else if (k === 'mock') { pg = pageMock; cur = k; } else if (k === 'wrong') { pg = pageWrong; cur = k; }
  m.textContent = ''; m.append(pg()); $('#crumb').textContent = title || NAV.find(n => n[0] === cur)[2]; side(cur, pt);
}
addEventListener('hashchange', () => { scrollTo(0, 0); render(); });
applyTheme(); render();
