// ---------- 进度 ----------
const secKey = (n, i) => n + '-' + i;
const chDone = c => c.secs.filter((_, i) => st.sec[secKey(c.n, i)]).length;
const chQs = n => DATA.qs.filter(q => q.ch === n);
const badQs = () => DATA.qs.filter(q => st.q[q.id] && st.q[q.id].bad);
const ring = p => `<svg class="ring${p >= 1 ? ' full' : ''}" viewBox="0 0 16 16" aria-hidden="true"><circle class="a" cx="8" cy="8" r="6"/>${p > 0 ? `<circle class="b" cx="8" cy="8" r="6" stroke-dasharray="${(37.7 * p).toFixed(1)} 40"/>` : ''}</svg>`;
const PPTSET = ['p1-rev', 'p1-bit', 'p2-lolli', 'p2-shallow', 'p2-swap', 'p3-abc', 'p3-madoffg', 'p4-ref', 'p4-cf', 'p4-pc', 'p5-first2', 'p5-first0'];
const tmp = h('div');
// 从各章正文里抽出提示框
function asides(kind) {
  const r = [];
  for (const c of DATA.ch) c.secs.forEach((s, i) => { tmp.innerHTML = s.h; for (const a of $$('aside.' + kind, tmp)) r.push({ c, s, i, t: $('h4', a).lastChild.parentNode.textContent.replace($('h4 span', a).textContent, ''), html: a.outerHTML }); });
  tmp.textContent = ''; return r;
}

// ---------- 侧栏 ----------
const NAV = [['home', 'home', '总览'], ['bank', 'list', '题库'], ['mock', 'clock', '模拟测试'], ['mistakes', 'redo', '错题本'], ['traps', 'warn', '易错速查'], ['errata', 'pen', 'PPT 勘误']];
// 线上精简版在 exam/ 目录；双击本地文件打开时，两个 HTML 放在同一个文件夹
const EXAM = location.protocol === 'file:' ? 'Python考前精简版.html' : 'exam/';
function side(cur) {
  const s = $('#side'); s.textContent = '';
  const nv = (id, icon, t, n) => h('a.nv', { href: '#' + id, 'aria-current': cur === id ? 'page' : null, html: icon + `<span>${t}</span>` + (n ? `<i>${n}</i>` : '') });
  const bad = badQs().length;
  s.append(h('a.brand', { href: '#home', html: ic('logo') + 'Python 进阶复习' }),
    h('button.find', { type: 'button', onclick: palOpen, html: ic('search') + '搜索<kbd>Ctrl K</kbd>' }),
    h('a.nv.exam', { href: EXAM, html: ic('next') + '<span>考前精简版</span>' }),
    ...NAV.map(([id, i, t]) => nv(id, ic(i), t, id === 'mistakes' ? bad : id === 'mock' && st.exam && !st.exam.end ? '进行中' : 0)),
    h('h2', null, '章节'), ...DATA.ch.map(c => nv('ch' + c.n, ring(chDone(c) / c.secs.length), `${c.n}. ${c.title}`)),
    h('div.foot', null, h('a.nv', { href: GITHUB, target: '_blank', rel: 'noopener', html: ic('github') + '<span>GitHub 主页</span>' }), h('button.nv', { type: 'button', style: 'width:100%', onclick: theme, html: ic('theme') + `<span>${{ '': '跟随系统', light: '浅色', dark: '深色' }[st.theme]}外观</span>` })));
  $$('#side a').forEach(a => a.addEventListener('click', navClose));
}
function applyTheme() { const r = document.documentElement; if (st.theme) r.dataset.theme = st.theme; }
function theme() { st.theme = { '': 'light', light: 'dark', dark: '' }[st.theme]; if (!st.theme) delete document.documentElement.dataset.theme; applyTheme(); save(); side(curNav); }
function navOpen() { document.body.classList.add('nav'); $('#menu').setAttribute('aria-expanded', 'true'); $('#side a').focus(); }
function navClose() { document.body.classList.remove('nav'); $('#menu').setAttribute('aria-expanded', 'false'); }
$('#menu').onclick = navOpen; $('#veil').onclick = navClose; $('#find2').onclick = palOpen;
$('#skip').onclick = e => { e.preventDefault(); $('#main').focus(); };

// ---------- 总览 ----------
const PLAN = [
  ['第 1 天', [['ch1', '第 1 章：整除取余、循环边界、位运算、局部变量'], ['ch2-1', '第 2 章前四节：字符串的下标、切片和不可变']]],
  ['第 2 天', [['ch2-4', '第 2 章其余：列表引用与复制、元组、集合、字典'], ['bank', '题库里第 1、2 章的 PPT 原题']]],
  ['第 3 天', [['ch3', '第 3 章：栈帧、参数传递、global'], ['ch4', '第 4 章：类变量与实例变量、继承时去哪里找']]],
  ['第 4 天', [['ch5-3', '第 5 章：try / finally / assert 的执行路线'], ['mock', '做一遍 PPT 原题卷']]],
  ['第 5 天', [['ch7-2', '第 7 章：读写模式、读写指针、正则表达式'], ['ch8-2', '第 8 章：join、锁、信号量的输出顺序'], ['ch6', '第 6 章快速过一遍，属性表不用背'], ['ch9-3', '第 9 章：TCP 两端的步骤、聊天程序、str 与 bytes']]],
  ['第 6 天', [['mock', '两套随机卷，限时完成'], ['mistakes', '错题本清零'], ['traps', '把易错速查读一遍']]]
];
function pageHome() {
  const p = h('div.page.wide'), done = DATA.ch.reduce((a, c) => a + chDone(c), 0), all = DATA.ch.reduce((a, c) => a + c.secs.length, 0), ok = DATA.qs.filter(q => st.q[q.id] && st.q[q.id].ok).length;
  p.append(h('a.exambar', { href: EXAM, html: `<b>考前精简版</b><span>第 6、9 章不考，只留要背的考点、常用函数和 11 题模拟卷</span>${ic('next')}` }));
  p.append(h('div.hero', null,
    h('div', null, h('h1', null, '课堂测试考的是读代码、写结果'), h('p.lead', { html: '课程安排的第 15 讲是“课堂小测试（阅读代码分析结果）”，占总评 25%；课件里没有提到另外的期末笔试。下面这道是第 4 章 PPT 第 74 页的原题，点“下一步”看每一行怎样改变内存。' })),
    codeBlock('pc', { mode: 'step', at: 11 }),
    h('div.facts', { html: [['25%', '课堂测试占总评，出自第 0 章第 7 页'], ['读代码写结果', '第 15 讲的题型，出自第 0 章第 5 页'], [`${done} / ${all} 节`, '已标记学会的知识点'], [`${ok} / ${DATA.qs.length} 题`, '已经做对的题目']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('') }),
    h('div.row', null, h('a.bt.pri', { href: '#ch1' }, done ? '继续学习' : '从第 1 章开始'), h('a.bt', { href: '#mock' }, '做 PPT 原题卷'), h('a.bt', { href: '#bank' }, '打开题库'))));
  const nextCh = DATA.ch.find(c => chDone(c) < c.secs.length); if (done && nextCh) $('.bt.pri', p).href = `#ch${nextCh.n}-${nextCh.secs.findIndex((_, i) => !st.sec[secKey(nextCh.n, i)])}`;

  p.append(h('section.blk', null, h('h2', null, '草稿纸上怎么做'), h('p', null, '每道题都能按同一套步骤来，不要在脑子里跑。平台里的“变量表”就是标准写法，做完可以对照。'),
    h('div.steps', { html: [['先找执行起点', '<code>def</code> 和 <code>class</code> 只是定义，先跳过。找到最后那几行真正执行的代码，从那里开始。'], ['画一张变量表', '每个变量一列，每执行一行有变化就写一行。字符串先标好下标。'], ['遇到赋值先问一句', '这是让<b>名字换指向</b>（<code>a = …</code>），还是<b>改对象本身</b>（<code>a[0] = …</code>、<code>append</code>、<code>self.x = …</code>）？'], ['函数和类各画一个框', '同名变量在不同的框里互不相干。<code>self.x</code> 写进对象的框，<code>类名.x</code> 改类的框。'], ['写输出时逐字抄', '逗号带一个空格，<code>/</code> 的结果带小数点，列表里的字符串带引号，直接打印的不带。'], ['会报错就写到报错为止', '报错之前的输出照样写，最后写上错误类型，例如 <code>IndexError</code>。']].map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('') })));

  p.append(h('section.blk', null, h('h2', null, '六天复习安排'), h('p', null, '没有写死日期：具体哪天考以老师通知为准。时间不够就保住第 2 到第 4 天，PPT 原题都集中在这几章。'),
    h('div.plan', null, PLAN.map(([d, xs], i) => h('div.day', null, h('b', null, d), h('ul', null, xs.map(([to, t], j) => { const k = i + '-' + j; return h('li', null, h('label', null, h('input', { type: 'checkbox', checked: !!st.plan[k], onchange: e => { st.plan[k] = e.target.checked; save(); } }), h('span', null, t, ' ', h('a', { href: '#' + to }, '打开')))); })))))));

  p.append(h('section.blk', null, h('h2', null, '九章内容'), h('p', null, '标“重点”的小节最可能出题。第 6 章篇幅最长，但很难考成写输出。'),
    h('div.chs', { html: DATA.ch.map(c => `<a class="ch" href="#ch${c.n}">${ring(chDone(c) / c.secs.length)}<b>${c.n}. ${c.title}</b><p>${c.intro}</p><small>${c.secs.length} 节，${c.secs.filter(s => s.star).length} 个重点，${chQs(c.n).length} 道题</small></a>`).join('') })));
  p.append(h('section.blk', null, h('h2', null, '没有覆盖到的内容'), h('p', { html: '第 9 章里要联网的代码（抓网页、必应搜索、查邮箱）没有真实运行，只讲写法；TCP 和聊天程序是在本机真实运行的。第 7 章的“病毒小程序”只保留了遍历目录的部分，因为完整代码会真的改写当前目录里的 <code>.py</code> 文件。' })));
  return p;
}

// ---------- 章节 ----------
let spy;
function pageCh(n, sec, cid) {
  const c = DATA.ch[n - 1], wrap = h('div.withtoc'), p = h('div'), toc = h('div.toc');
  const meta = h('div.meta'), paint = () => { meta.innerHTML = `<span>${chDone(c)} / ${c.secs.length} 节已学会</span><a href="#bank-${n}">本章 ${chQs(n).length} 道题</a>`; $$('a[data-i]', wrap).forEach(a => { const k = !!st.sec[secKey(n, a.dataset.i)]; a.classList.toggle('ok', k); const v = $('svg', a); if (v) v.outerHTML = ic(k ? 'ok' : 'todo'); }); };
  const links = cls => c.secs.map((s, i) => h('a' + cls, { href: `#ch${n}-${i}`, 'data-i': i, html: (cls ? '' : ic('todo')) + `<span>${s.t}</span>` }));
  const sw = h('button.sw', { type: 'button', role: 'switch', 'aria-checked': String(st.guess), html: '<span></span>先猜再看答案', onclick: () => { st.guess = !st.guess; save(); const y = scrollY; render(); scrollTo(0, y); } });
  p.append(h('h1', null, `第 ${n} 章　${c.title}`), h('p.lead', { html: c.intro }), h('div.bar', null, meta, sw), h('div.chips', null, links('.x')));
  c.secs.forEach((s, i) => {
    const body = h('div.prose', { html: s.h }), k = secKey(n, i);
    const b = bt('', () => { st.sec[k] ? delete st.sec[k] : st.sec[k] = 1; save(); lab(); paint(); side(curNav); }, '', 'tick');
    const lab = () => { b.innerHTML = ic('tick') + (st.sec[k] ? '已学会' : '标记为学会'); b.classList.toggle('on', !!st.sec[k]); b.setAttribute('aria-pressed', String(!!st.sec[k])); }; lab();
    p.append(h('section.sec', { id: `ch${n}-${i}` }, h('header', null, h('h2', null, s.t), h('div.meta', null, s.p && h('span', null, s.p), s.star && h('span.tag', null, '重点'))), body, h('div.done-row', null, b)));
    $$('.code', body).forEach(e => e.replaceWith(codeBlock(e.dataset.c)));
    $$('.quick', body).forEach(quickInit);
    $$('.demo', body).forEach(demoInit);
    $$('.scroll', body).forEach(e => { e.tabIndex = 0; e.setAttribute('role', 'region'); e.setAttribute('aria-label', '表格'); });
  });
  const nx = DATA.ch[n];
  p.append(h('div.pager', null, h('a.bt', { href: '#bank-' + n }, `做本章的 ${chQs(n).length} 道题`), nx ? h('a.bt.pri', { href: '#ch' + nx.n }, `下一章：${nx.title}`) : h('a.bt.pri', { href: '#mock' }, '去做模拟测试')));
  toc.append(h('h4', null, '本章内容'), ...links('')); wrap.append(p, toc); paint();
  spy = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const i = e.target.id.split('-')[1]; $$('a', toc).forEach(a => a.classList.toggle('cur', a.dataset.i === i)); } }, { rootMargin: '-10% 0px -75% 0px' });
  requestAnimationFrame(() => {
    $$('.sec', p).forEach(e => spy && spy.observe(e));
    const t = cid ? $(`[data-cid="${cid}"]`, p) : sec != null ? document.getElementById(`ch${n}-${sec}`) : null;
    if (t) scrollTo(0, t.getBoundingClientRect().top + scrollY - (innerWidth <= 860 ? 68 : 16));
  });
  return wrap;
}

// ---------- 题库 ----------
const flt = { ch: 0, tag: '', src: '', state: '' };
const TAGS = (() => { const m = {}; for (const q of DATA.qs) for (const t of q.tags) m[t] = (m[t] || 0) + 1; return Object.entries(m).filter(x => x[1] > 2).sort((a, b) => b[1] - a[1]); })();
const isPPT = q => /^PPT/.test(q.src);
const picked = () => DATA.qs.filter(q => (!flt.ch || q.ch === flt.ch) && (!flt.tag || q.tags.includes(flt.tag)) && (!flt.src || (flt.src === 'ppt') === isPPT(q)) && (!flt.state || (flt.state === 'new' ? !st.q[q.id] : flt.state === 'bad' ? st.q[q.id] && st.q[q.id].bad : st.q[q.id] && st.q[q.id].ok)));
const item = q => h('a.it', { href: '#q-' + q.id, html: `${stat(q)}${lvl(q.lv)}<span class="t">${esc(q.t)}</span><span class="x">${esc(q.tags.join('、'))}${isPPT(q) ? '，PPT 原题' : ''}</span>` });
function listOf(qs) { const l = h('div.list'); for (const c of DATA.ch) { const a = qs.filter(q => q.ch === c.n); if (a.length) l.append(h('h3', null, `${c.n}. ${c.title}`, h('span', null, String(a.length))), ...a.map(item)); } return l; }
function pageBank(ch) {
  if (ch != null) flt.ch = ch;
  const p = h('div.page'), box = h('div'), cnt = h('span.cnt');
  const sel = (id, label, opts, key) => h('select', { id, 'aria-label': label, onchange: e => { flt[key] = key === 'ch' ? +e.target.value : e.target.value; draw(); } }, opts.map(([v, t]) => h('option', { value: v, selected: String(flt[key]) === String(v) }, t)));
  const draw = () => { const a = picked(); cnt.textContent = a.length + ' 道题'; box.textContent = ''; box.append(a.length ? listOf(a) : h('p.muted', null, '没有符合条件的题，换一个筛选条件试试。')); };
  p.append(h('h1', null, '题库'), h('p.lead', null, 'PPT 原题和同风格的仿题，答案都由 Python 3.14 真实运行得出。写下你的答案，平台逐行核对，并指出空格、引号、小数点这类丢分点。'),
    h('div.filters', null, sel('f-ch', '章节', [[0, '全部章节'], ...DATA.ch.map(c => [c.n, `${c.n}. ${c.title}`])], 'ch'), sel('f-src', '来源', [['', '全部来源'], ['ppt', '只看 PPT 原题'], ['imi', '只看仿题和改编']], 'src'), sel('f-tag', '知识点', [['', '全部知识点'], ...TAGS.map(([t, n]) => [t, `${t}（${n}）`])], 'tag'), sel('f-st', '状态', [['', '全部状态'], ['new', '没做过'], ['bad', '做错的'], ['ok', '做对的']], 'state'), cnt), box);
  draw(); return p;
}
function pageQ(id) {
  const q = Q[id]; if (!q) return pageBank();
  let L = picked(); if (!L.includes(q)) L = chQs(q.ch); const i = L.indexOf(q), p = h('div.page'), res = h('div', { style: 'display:grid;gap:18px' });
  const { parts, get } = qBody(q), act = h('div.row'), hint = h('aside.tip', { html: `<h4><span>提示</span></h4><p>${q.hint}</p>` });
  const submit = blank => {
    const a = get(); if (!blank && !a.trim()) { toast(q.opts ? '先选一个选项' : '先写下你的答案'); if (get.el) get.el.focus(); return; }
    const g = grade(q, a); if (!blank) mark(q, g.ok); else mark(q, false);
    get.show(g); hint.remove(); act.textContent = ''; res.textContent = '';
    if (!(q.opts && blank) ) res.append(diffView(q, g, blank)); res.append(qReview(q)); st0.innerHTML = stat(q); side(curNav);
    act.append(bt('重做', () => render()), L[i + 1] ? h('a.bt.pri', { href: '#q-' + L[i + 1].id }, '下一题') : h('a.bt.pri', { href: '#bank' }, '回到题库'));
  };
  const st0 = h('span.it', { style: 'padding:0;min-height:0;width:auto', html: stat(q) });
  act.append(bt('提交答案', () => submit(), '.pri'), q.hint ? bt('看提示', e => { act.before(hint); e.target.remove(); }) : '', bt('看答案', () => submit(true), '.gh'), h('span.muted.small', null, 'Ctrl + Enter 提交'));
  if (get.el) get.el.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submit(); } });
  p.append(h('div.meta', { style: 'margin-bottom:10px' }, h('a', { href: '#bank' }, '题库'), h('span', null, `${i + 1} / ${L.length}`)), h('h1', null, q.t),
    h('div.meta', { style: 'margin-top:12px' }, st0, h('span', { html: lvl(q.lv) }), h('span', null, q.src), ...q.tags.map(t => h('span.tag', null, t))),
    h('div.qz', null, parts, act, res),
    h('div.pager', null, L[i - 1] ? h('a.bt', { href: '#q-' + L[i - 1].id }, '上一题') : h('span'), L[i + 1] ? h('a.bt', { href: '#q-' + L[i + 1].id }, '下一题') : h('span')));
  return p;
}

// ---------- 错题本 ----------
function pageMistakes() {
  const p = h('div.page'), a = badQs(), was = DATA.qs.filter(q => st.q[q.id] && st.q[q.id].was && !st.q[q.id].bad);
  p.append(h('h1', null, '错题本'), h('p.lead', null, '做错或直接看了答案的题会自动放进来，重做做对后移到下面的“已改正”。'));
  if (a.length) p.append(h('div.row', { style: 'margin:24px 0 16px' }, bt('用错题组一套卷', () => startExam('错题卷', shuffle(a.map(q => q.id)).slice(0, 12)), '.pri')), listOf(a));
  else p.append(h('p.muted', { style: 'margin-top:28px' }, '现在没有错题。'), h('div.row', { style: 'margin-top:16px' }, h('a.bt.pri', { href: '#mock' }, '做一套模拟卷')));
  if (was.length) p.append(h('section.blk', null, h('h2', { style: 'margin-bottom:16px' }, '已改正'), listOf(was)));
  return p;
}

// ---------- 易错与勘误 ----------
function pageAsides(kind, title, lead) {
  const p = h('div.page'), box = h('div'); let n = 0;
  const all = kind === 'fix' ? asides('fix') : [...asides('trap'), ...asides('tip')];
  const draw = () => {
    box.textContent = '';
    for (const c of DATA.ch) { const a = all.filter(x => x.c === c && (!n || n === c.n)); if (!a.length) continue; box.append(h('section.sec', null, h('header', null, h('h2', null, `${c.n}. ${c.title}`)), h('div.prose', null, a.map(x => { const d = h('div', { html: x.html }).firstChild; d.append(h('p.small', null, h('a', { href: `#ch${x.c.n}-${x.i}` }, `回到“${x.s.t}”`))); return d; })))); }
  };
  p.append(h('h1', null, title), h('p.lead', null, lead), h('div.row', { style: 'margin-top:20px' }, seg([[0, '全部'], ...DATA.ch.filter(c => all.some(x => x.c === c)).map(c => [c.n, `第 ${c.n} 章`])], 0, v => { n = v; draw(); }, '章节')), box);
  draw(); return p;
}

// ---------- 模拟测试 ----------
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function randomPaper() {
  const want = { 1: 2, 2: 3, 3: 1, 4: 2, 5: 2 }, r = [];
  const pri = q => { const s = st.q[q.id]; return Math.random() + (!s ? .6 : s.bad ? .8 : 0) + (isPPT(q) ? .15 : 0); };
  for (const [c, n] of Object.entries(want)) r.push(...chQs(+c).map(q => [pri(q), q]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]));
  for (const c of shuffle([7, 8, 9]).slice(0, 2)) r.push(shuffle(chQs(c))[0]);
  return r.sort((a, b) => a.ch - b.ch || a.lv - b.lv).map(q => q.id);
}
function startExam(name, ids) { st.exam = { name, ids, ans: {}, start: Date.now(), end: 0 }; save(); location.hash === '#mock' ? render() : location.hash = '#mock'; scrollTo(0, 0); }
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
let tick;
function pageMock() {
  const ex = st.exam, p = h('div.page');
  if (!ex) {
    p.append(h('h1', null, '模拟测试'), h('p.lead', null, '整套做完再看结果，和课堂测试一样在纸上推，再把输出敲进来。PPT 没有写测试的题数和时长，这里的 12 题是我定的。'),
      h('div.chs', { style: 'margin-top:28px' },
        h('button.ch', { type: 'button', style: 'text-align:left', onclick: () => startExam('PPT 原题卷', PPTSET), html: `${ic('list').replace('<svg', '<svg width="16" height="16" style="margin-top:6px"')}<b>PPT 原题卷</b><p>第 1 到第 5 章课件里的 12 道代码题，题目固定。</p>` }),
        h('button.ch', { type: 'button', style: 'text-align:left', onclick: () => startExam('随机卷', randomPaper()), html: `${ic('redo').replace('<svg', '<svg width="16" height="16" style="margin-top:6px"')}<b>随机卷</b><p>按章节比例从题库抽 12 道，优先抽没做过的和做错过的。</p>` })));
    if (st.hist.length) p.append(h('section.blk', null, h('h2', { style: 'margin-bottom:12px' }, '历次成绩'), h('div.scroll', { html: `<table><thead><tr><th>试卷</th><th>得分</th><th>用时</th><th>日期</th></tr></thead><tbody>${st.hist.slice(-10).reverse().map(x => `<tr><td>${esc(x.name)}</td><td>${x.ok} / ${x.n}</td><td>${mmss(x.ms)}</td><td>${new Date(x.t).toLocaleDateString('zh-CN')}</td></tr>`).join('')}</tbody></table>` })));
    return p;
  }
  const qs = ex.ids.map(id => Q[id]).filter(Boolean), fin = !!ex.end, gs = fin ? qs.map(q => grade(q, ex.ans[q.id])) : [];
  const filled = q => ex.ans[q.id] != null && String(ex.ans[q.id]).trim() !== '';
  const pins = h('div.pins'), time = h('b'), drawPins = () => { pins.innerHTML = qs.map((q, i) => `<a href="#mock" data-n="${i}" class="${fin ? (gs[i].ok ? 'r1' : 'r0') : filled(q) ? 'f' : ''}" aria-label="第 ${i + 1} 题">${i + 1}</a>`).join(''); };
  pins.onclick = e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); const t = $('#eq' + a.dataset.n); scrollTo(0, t.getBoundingClientRect().top + scrollY - (innerWidth <= 860 ? 130 : 70)); };
  const left = () => qs.filter(q => !filled(q)).length;
  let sure = false;
  const hand = bt('交卷', () => {
    if (left() && !sure) { sure = true; hand.textContent = `还有 ${left()} 题没写，仍要交卷`; setTimeout(() => { sure = false; hand.textContent = '交卷'; }, 4000); return; }
    ex.end = Date.now(); const r = qs.map(q => grade(q, ex.ans[q.id])); qs.forEach((q, i) => mark(q, r[i].ok));
    st.hist.push({ name: ex.name, ok: r.filter(x => x.ok).length, n: qs.length, ms: ex.end - ex.start, t: ex.end }); save(); render(); scrollTo(0, 0);
  }, '.pri');
  let sure2 = false;
  const quit = bt(fin ? '换一套卷' : '放弃', () => { if (!fin && left() < qs.length && !sure2) { sure2 = true; quit.textContent = '答案会清空，确定放弃'; setTimeout(() => { sure2 = false; quit.textContent = '放弃'; }, 4000); return; } st.exam = null; save(); render(); scrollTo(0, 0); }, fin ? '' : '.gh');
  p.append(h('h1', null, ex.name));
  if (fin) {
    const ok = gs.filter(g => g.ok).length, by = {}; qs.forEach((q, i) => { const b = by[q.ch] || (by[q.ch] = [0, 0]); b[1]++; b[0] += gs[i].ok; });
    const weak = Object.entries(by).filter(([, b]) => b[0] < b[1]);
    p.append(h('div', { style: 'margin:20px 0 8px', html: `<div class="score">${ok} <small>/ ${qs.length} 题，用时 ${mmss(ex.end - ex.start)}</small></div>` }),
      h('p.lead', { style: 'margin-bottom:16px', html: weak.length ? '需要回看：' + weak.map(([c, b]) => `<a href="#ch${c}">第 ${c} 章</a>（对 ${b[0]} / ${b[1]}）`).join('，') + '。错题已经放进<a href="#mistakes">错题本</a>。' : '全对。可以再做一套随机卷。' }));
  } else p.append(h('p.lead', { style: 'margin-bottom:12px' }, '答案会自动保存，刷新页面不会丢。'));
  p.append(h('div.exbar', null, pins, fin ? null : time, fin ? null : hand, quit)); drawPins();
  qs.forEach((q, i) => {
    const { parts, get } = qBody(q, ex.ans[q.id], v => { if (fin) return; ex.ans[q.id] = v; save(); drawPins(); });
    const s = h('section.eq', { id: 'eq' + i }, h('h3', null, `第 ${i + 1} 题${fin ? '　' + q.t : ''}`), fin ? h('div.meta', { html: `<span>${esc(q.src)}</span>` }) : null, h('div.qz', null, parts)); p.append(s);
    if (fin) { get.show(gs[i]); $('.qz', s).append(diffView(q, gs[i]), qReview(q)); if (get.el) get.el.closest('div').remove(); }
  });
  if (!fin) { const up = () => { time.textContent = mmss(Date.now() - ex.start); }; up(); tick = setInterval(up, 1000); p.append(h('div.pager', null, h('span.muted.small', null, '做完了就回到顶部交卷'), bt('回到顶部', () => scrollTo(0, 0)))); }
  return p;
}

// ---------- 搜索 ----------
const IDX = [];
for (const [id, , t] of NAV) IDX.push([t, '页面', id]);
for (const c of DATA.ch) { IDX.push([`第 ${c.n} 章 ${c.title}`, '章节', 'ch' + c.n]); c.secs.forEach((s, i) => { IDX.push([s.t, `第 ${c.n} 章`, `ch${c.n}-${i}`]); for (const m of s.h.matchAll(/data-c="([^"]+)"/g)) { const k = DATA.codes[m[1]]; IDX.push([k.t || '代码', `代码，第 ${c.n} 章`, `ch${c.n}-${i}-${m[1]}`, k.code]); } }); }
for (const x of [...asides('trap'), ...asides('tip'), ...asides('fix')]) IDX.push([x.t, `提示，第 ${x.c.n} 章`, `ch${x.c.n}-${x.i}`, x.html.replace(/<[^>]+>/g, '')]);
for (const q of DATA.qs) IDX.push([q.t, `题目，第 ${q.ch} 章`, 'q-' + q.id, q.tags.join(' ') + ' ' + q.code]);
let palSel = 0, palRes = [];
function palOpen() { navClose(); const d = $('#pal'); if (!d.open) d.showModal(); $('#pal-in').value = ''; palDraw(); $('#pal-in').focus(); }
function palDraw() {
  const ws = $('#pal-in').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  palRes = !ws.length ? IDX.slice(0, NAV.length + 1).concat(IDX.filter(x => x[1] === '章节').slice(1)) : IDX.map(x => { const a = x[0].toLowerCase(), b = (x[3] || '').toLowerCase(); let s = 0; for (const w of ws) { if (a.includes(w)) s += a.startsWith(w) ? 4 : 3; else if (b.includes(w)) s += 1; else return null; } return [s, x]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 30).map(x => x[1]);
  palSel = 0; $('#pal-list').innerHTML = palRes.map((x, i) => `<button type="button" role="option" tabindex="-1" data-i="${i}" aria-selected="${!i}"><span>${esc(x[0])}</span><small>${x[1]}</small></button>`).join('') || '<p>没有找到。换个词试试，例如“切片”“global”“finally”。</p>';
}
function palMove(d) { if (!palRes.length) return; const b = $$('#pal-list button'); b[palSel].setAttribute('aria-selected', 'false'); palSel = (palSel + d + b.length) % b.length; b[palSel].setAttribute('aria-selected', 'true'); b[palSel].scrollIntoView({ block: 'nearest' }); }
function palGo(i) { const x = palRes[i]; if (!x) return; $('#pal').close(); '#' + x[2] === location.hash ? render() : location.hash = '#' + x[2]; }
$('#pal-in').oninput = palDraw;
$('#pal-in').onkeydown = e => { if (e.key === 'ArrowDown') { palMove(1); e.preventDefault(); } else if (e.key === 'ArrowUp') { palMove(-1); e.preventDefault(); } else if (e.key === 'Enter') { palGo(palSel); e.preventDefault(); } };
$('#pal-list').onclick = e => { const b = e.target.closest('button'); if (b) palGo(+b.dataset.i); };
$('#pal').onclick = e => { if (e.target === $('#pal')) $('#pal').close(); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#pal').open ? $('#pal').close() : palOpen(); } if (e.key === 'Escape') navClose(); });

// ---------- 路由 ----------
let curNav = 'home';
function render() {
  clearInterval(tick); if (spy) { spy.disconnect(); spy = null; }
  const k = decodeURIComponent(location.hash.slice(1)) || 'home', m = $('#main'); let pg, title, m1;
  if ((m1 = k.match(/^ch([1-9])(?:-(\d+))?(?:-(\w+))?$/))) { curNav = 'ch' + m1[1]; title = DATA.ch[m1[1] - 1].title; pg = () => pageCh(+m1[1], m1[2], m1[3]); }
  else if (k.startsWith('q-') && Q[k.slice(2)]) { curNav = 'bank'; title = Q[k.slice(2)].t; pg = () => pageQ(k.slice(2)); }
  else if ((m1 = k.match(/^bank(?:-(\d))?$/))) { curNav = 'bank'; title = '题库'; pg = () => pageBank(m1[1] ? +m1[1] : null); }
  else if (k === 'mock') { curNav = k; title = '模拟测试'; pg = pageMock; }
  else if (k === 'mistakes') { curNav = k; title = '错题本'; pg = pageMistakes; }
  else if (k === 'traps') { curNav = k; title = '易错速查'; pg = () => pageAsides('trap', title, '九章里所有容易丢分的地方，考前通读一遍。'); }
  else if (k === 'errata') { curNav = k; title = 'PPT 勘误'; pg = () => pageAsides('fix', title, 'PPT 的写法和 Python 3.14 实际运行结果不一致的地方。考试以老师的说法为准，拿不准就提前问。'); }
  else { curNav = 'home'; title = '总览'; pg = pageHome; }
  m.textContent = ''; m.append(pg()); $('#crumb').textContent = title; side(curNav);
}
addEventListener('hashchange', () => { scrollTo(0, 0); render(); });
applyTheme(); render();
