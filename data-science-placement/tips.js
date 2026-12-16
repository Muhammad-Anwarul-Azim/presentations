/* Hover details for the second meeting deck (deck/v2/), written 14 December 2026.

   Every company, course, skill, tool and role on the slides shows its details in a dark panel when the pointer rests
   on it. A click on a company pins its panel, which lists every posting of the company, each a link to its job page,
   and its website; a click outside the panel, the close mark or Escape lets it go (instructor, 14 December 2026). The details come from window.TIPS, which
   scripts/deck2_tips.py writes to tips_data.js. The panel has the look of the treemap's panel on slide 1 (parts/tree.md):
   Gray 100, white type at 22 px, the second lines in Gray 30, a soft shadow, square corners. It sits inside the slide,
   so it grows and shrinks with the slide. Names are found when the pointer reaches them, so the parts need no changes;
   an element that is not visible in the present state of its slide shows nothing.
   On the slide "Bangladesh at the top venues" each square is a paper; its card (data-kind "paper") gives the venue, the
   title and the authors in the paper's order, each beside his or her affiliations, and a click keeps it open so that
   each name opens the author's Google Scholar page. On the slide of the leading universities the cards (data-kind
   "hist") show the papers by year as a bar chart (instructor, 16 December 2026; both written by scripts/deck2_research.py).
*/
(function () {
  if (window.__tips) return;
  window.__tips = true;
  const D = window.TIPS;
  if (!D) return;

  const css = `
.reveal .tip{position:absolute;z-index:200;display:none;pointer-events:none;max-width:600px;padding:16px 24px 16px;
  background:#161616;color:#fff;font-size:22px;line-height:30px;font-weight:400;text-align:left;
  box-shadow:0 2px 6px rgba(0,0,0,.3);white-space:normal}
.reveal .tip .t{font-weight:600}
.reveal .tip .m{color:#c6c6c6}
.reveal .tip .s{margin-top:8px}
.reveal .tip .l{margin-top:12px;padding-top:12px;border-top:1px solid #393939;color:#78a9ff}
.reveal .tip .r{display:flex;gap:16px}
.reveal .tip .r span:first-child{flex:1}
.reveal .tip .r span:last-child{color:#c6c6c6;white-space:nowrap}
.reveal .tip .r.pp{margin-top:8px}
.reveal .tip-link{cursor:pointer}
.reveal .tip-link:hover{text-decoration:underline;text-decoration-color:#0f62fe;text-decoration-thickness:2px;
  text-underline-offset:4px}
.reveal .tip-on{cursor:default}
.reveal .tip.pin{pointer-events:auto;box-shadow:0 4px 16px rgba(0,0,0,.45)}
.reveal .tip a{color:#78a9ff;text-decoration:none}
.reveal .tip a:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.reveal .tip a.p{color:#fff}
.reveal .tip a.p:hover{color:#a6c8ff}
.reveal .tip .x{position:absolute;right:12px;top:8px;display:none;width:32px;height:32px;line-height:32px;text-align:center;
  color:#c6c6c6;cursor:pointer;font-size:28px}
.reveal .tip .x:hover{color:#fff}
.reveal .tip.pin .x{display:block}
.reveal .tip.pin .t{padding-right:40px}
.reveal .tip .hint{margin-top:12px;color:#c6c6c6}
.reveal .tip.wide{max-width:760px;max-height:680px;overflow-y:auto;line-height:28px}
.reveal .tip.wide .r span:last-child{padding-left:16px}
.reveal .tip.pin .hint{display:none}
.reveal .tip[data-kind="paper"]{width:960px;max-width:960px;max-height:none;overflow:visible;padding:0 32px 24px;
  line-height:28px}
.reveal .tip .fb{height:4px;margin:0 -32px 20px}
.reveal .tip .vy{font-weight:600}
.reveal .tip.pin .vy{padding-right:40px}
.reveal .tip .pt{margin-top:8px;font-size:28px;line-height:36px}
.reveal .tip .pt a{color:#fff}
.reveal .tip .pt a:hover{color:#a6c8ff}
.reveal .tip .ag{display:grid;grid-template-columns:max-content 1fr;column-gap:32px;row-gap:16px;margin-top:24px;
  padding-top:24px;border-top:1px solid #393939;max-height:400px;overflow-y:auto;overscroll-behavior:contain}
.reveal .tip .ag .an{color:#fff;white-space:nowrap}
.reveal .tip .ag .an.bd{font-weight:600}
.reveal .tip .ag .an:hover{color:#a6c8ff}
.reveal .tip .ag .af{color:#c6c6c6}
.reveal .tip .ag .af .bd{color:#fff}
.reveal .tip .ag .gap{grid-column:1/-1;color:#c6c6c6}
.reveal .tip:not(.pin) .ag .mid{display:none}
.reveal .tip.pin .ag .gap{display:none}
.reveal .tip[data-kind="paper"] .hint{margin-top:24px}
.reveal .tip[data-kind="hist"]{max-width:none}
.reveal .tip .hg{display:flex;gap:24px;margin-top:24px;
  background:linear-gradient(#6f6f6f,#6f6f6f) 0 calc(100% - 36px)/100% 1px no-repeat}
.reveal .tip .hc{width:48px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}
.reveal .tip .hv{line-height:28px;margin-bottom:4px;font-variant-numeric:tabular-nums;white-space:nowrap}
.reveal .tip .hb{width:48px;background:#78a9ff}
.reveal .tip .hy{line-height:28px;margin-top:8px;color:#c6c6c6;white-space:nowrap}`;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const txt = (el) => el.textContent.replace(/\s+/g, ' ').trim();
  const list = (a, n) => a.length <= n ? a.join(', ') : a.slice(0, n).join(', ') + ' and ' + (a.length - n) + ' more';
  const host = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  const ROLES = ['AI or ML engineer', 'Data analyst', 'Data engineer', 'Data scientist'];
  const LV = { 'senior': 'senior', 'mid level': 'mid level', 'junior': 'junior' };

  // ------------------------------------------------------------ panels, one function per kind of name
  function company(name) {
    const c = D.co[D.alias[name] || name];
    if (!c) return null;
    let h = `<div class="t">${esc(c.full)}</div>`;
    if (c.what) h += `<div class="m">${esc(c.what)} · ${esc(c.sector)}</div>`;
    if (c.note) h += `<div class="m">${esc(c.note)}</div>`;
    const n = c.posts.length;
    h += `<div class="s">${n === 1 ? 'One posting' : n + ' postings'} among the 63:</div>`;
    c.posts.forEach((p) => {
      const t = p[3] ? `<a class="p" href="${esc(p[3])}" target="_blank" rel="noopener">${esc(p[0])}</a>` : esc(p[0]);
      h += `<div class="r"><span>${t}</span><span>${esc(p[2] ? p[2] : p[1])}</span></div>`;
    });
    if (c.url) h += `<div class="l"><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(host(c.url))} ↗</a></div>`;
    else if (name !== 'Name not given') h += `<div class="l" style="color:#c6c6c6">No website could be confirmed.</div>`;
    h += `<div class="hint">Click the name to keep this card open.</div>`;
    return { html: h, pin: true };
  }

  function postings(name) {                         // the bar of a data science course: its postings, each a link
    const c = D.dc && D.dc[name];
    if (!c) return null;
    let h = `<div class="t">${esc(name)}</div><div class="m">${esc(c.note)}</div><div class="s"></div>`;
    c.posts.forEach((p) => {
      const t = p[2] ? `<a class="p" href="${esc(p[2])}" target="_blank" rel="noopener">${esc(p[0])}</a>` : esc(p[0]);
      h += `<div class="r"><span>${t}</span><span>${esc(p[1])}</span></div>`;
    });
    h += `<div class="hint">Click the bar to keep this card open.</div>`;
    return { html: h, pin: true, wide: true };
  }

  function course(name) {
    name = name.replace(/^\d+(–\d+)?\s+/, '').replace(/\s*trimester \d+$/, '').replace(/\s*\(\d+\w+ Sem\.\)$/, '');
    if (D.slot[name]) {
      const s = D.slot[name].list;
      return { html: `<div class="t">${esc(name)}</div><div class="m">An open place in the route: the student chooses `
        + `one of ${s.length} courses.</div><div class="s">${esc(list(s, 8))}.</div>` };
    }
    if (D.group[name]) {
      const g = D.group[name];
      return { html: `<div class="t">${esc(g.title || name)}</div><div class="m">${esc(g.note)}</div>`
        + `<div class="s">${esc(g.list.join(', '))}.</div>` };
    }
    const full = D.calias[name] || name, c = D.course[full];
    if (!c) return null;
    const meta = [c.code, c.cr + ' credits'].concat(c.tri ? ['trimester ' + c.tri, c.st === 'required' ? 'required' : 'option']
      : [c.plan ? 'option, placed in trimester ' + c.plan + ' of the route' : 'option']);
    let h = `<div class="t">${esc(full)}</div><div class="m">${esc(meta.join(' · '))}`
      + (c.lab ? `, with a laboratory (${esc(c.lab)})` : '') + `.</div>`;
    if (c.note) h += `<div class="m">${esc(c.note)}</div>`;
    h += c.skills.length
      ? `<div class="s">Teaches ${c.skills.length === 1 ? 'one' : c.skills.length} of the 12 skills: ${esc(c.skills.join(', '))}.</div>`
      : `<div class="s">Its topics lie outside the 12 skills of the postings.</div>`;
    if (c.tools.length) h += `<div>Tools and topics named: ${esc(list(c.tools, 6))}.</div>`;
    return { html: h };
  }

  function tool(name) {
    const t = D.tool[name];
    if (!t) return null;
    let h = `<div class="t">${esc(name)}</div><div class="m">A tool or topic of the skill ${esc(t.skill)}.</div>`;
    h += `<div class="s">Named in ${t.n === 0 ? 'none' : t.n} of the 63 postings.</div>`;
    h += t.courses.length ? `<div>${esc(t.how)}: ${esc(list(t.courses, 4))}.</div>` : `<div>${esc(t.how)}.</div>`;
    return { html: h };
  }

  function skill(name) {
    const s = D.skill[name];
    if (!s) return null;
    let h = `<div class="t">${esc(name)}</div><div class="m">Asked for by ${s.n} of the 63 postings.</div>`;
    h += `<div class="s">Tools and topics: ${esc(s.tools.join(', '))}.</div>`;
    h += s.courses.length ? `<div>Taught in ${s.courses.length === 1 ? 'one course' : s.courses.length + ' courses'}: `
      + `${esc(list(s.courses, 5))}.</div>` : `<div>No course teaches it yet.</div>`;
    return { html: h };
  }

  function role(name) {
    const r = D.role[name];
    if (!r) return null;
    return { html: `<div class="t">${esc(name)}</div><div class="m">${r.n} of the 63 postings, from ${r.cos} `
      + `${r.cos === 1 ? 'company' : 'companies'}.</div>` };
  }

  function courses(label) {
    const a = D.tcc[label];
    if (!a) return null;
    return { html: `<div class="t">Courses that name these tools</div><div class="s">${esc(a.join(', '))}.</div>` };
  }

  function share(el) {
    const sec = el.closest('section');
    const row = sec.querySelector(`.sk-l[data-g="${el.dataset.g}"][data-j="${el.dataset.j}"]`);
    const r = ROLES[+el.dataset.i], n = D.role[r] && D.role[r].n, v = +el.dataset.v;
    if (!row || !n) return null;
    const k = Math.round(v * n / 100);
    return { html: `<div class="t">${esc(txt(row))}, ${esc(r.toLowerCase())}</div>`
      + `<div class="m">${k} of the ${n} ${esc(r.toLowerCase())} postings ask for it (${v} %).</div>` };
  }

  const fmt = (v) => Math.round(v).toLocaleString('en-US');
  function bar(el) {                                  // slide 12, left: students in the United States
    const i = [...el.parentElement.querySelectorAll('.hs-bar')].indexOf(el);
    if (i < 0 || !D.hs) return null;
    return { html: `<div class="t">${esc(D.hs.years[i])}</div><div class="m">${fmt(D.hs.s[i])} students from Bangladesh `
      + `in the United States.</div>` };
  }
  function square(el) {                               // slide 12, right: one square a paper
    const i = +getComputedStyle(el).getPropertyValue('--i');
    if (!D.hs || isNaN(i) || D.hs.vy[i] === undefined) return null;
    const y = D.hs.vy[i], n = D.hs.p[i];
    return { html: `<div class="t">${y}</div><div class="m">${n === 1 ? 'One paper' : n + ' papers'} at top AI venues `
      + `with an author in Bangladesh${y === 2026 ? ', one of them from UIU' : ''}.</div>` };
  }
  function grads(el) {                                // slide 11: graduates a year
    const i = [...el.parentElement.querySelectorAll('.gr-bar')].indexOf(el);
    const b = D.gr && D.gr[i];
    if (!b) return null;
    let h = `<div class="t">${b.y}</div><div class="m">About ${b.mid} graduates.</div>`
      + (b.new > 0 ? `<div class="s">${b.now} are students studying now, and ${b.new} are students admitted from 2027 `
        + `(middle forecast).</div>` : `<div class="s">All of them are students studying now.</div>`);
    if (b.rng) h += `<div>From ${b.lo} with a low intake to ${b.hi} with a high intake.</div>`;
    return { html: h };
  }

  // ------------------------------------------------------------ which element names what
  function find(el) {
    let e;
    if ((e = el.closest('[data-tip]'))) {             // slides on the roles abroad: the panel is in the element
      const pin = e.dataset.pin === '1';
      return [e, { html: e.dataset.tip, pin, wide: pin, kind: e.dataset.kind || '' }];
    }
    if ((e = el.closest('.tip-co'))) return [e, company(e.dataset.co)];
    if ((e = el.closest('.tip-c'))) return [e, course(e.dataset.c)];
    if ((e = el.closest('.tip-t'))) return [e, tool(e.dataset.t)];
    if ((e = el.closest('.hs-bar'))) return [e, bar(e)];
    if ((e = el.closest('.hs-sq'))) return [e, square(e)];
    if ((e = el.closest('.gr-bar'))) return [e, grads(e)];
    if ((e = el.closest('.un-t.nm'))) {               // slide 2: a long name takes two lines, two elements
      const a = txt(e);
      if (D.co[a]) return [e, company(a)];
      const prev = e.previousElementSibling, next = e.nextElementSibling;
      if (prev && D.co[txt(prev) + ' ' + a]) return [e, company(txt(prev) + ' ' + a)];
      if (next && D.co[a + ' ' + txt(next)]) return [e, company(a + ' ' + txt(next))];
      return null;
    }
    if ((e = el.closest('.un-t.nn'))) return [e, company('Name not given')];
    if ((e = el.closest('.oc-co'))) return [e, company(txt(e))];
    if ((e = el.closest('.un-lg'))) return [e, role(txt(e))];
    if ((e = el.closest('.sk-h'))) return [e, role(txt(e.querySelector('b')))];
    if ((e = el.closest('.sk-v'))) return [e, share(e)];
    if ((e = el.closest('.rg-i'))) { const n = e.querySelector('.rg-n'); return n ? [e, tool(txt(n))] : null; }
    if ((e = el.closest('.tc-t'))) return [e, tool(e.dataset.t)];
    if ((e = el.closest('.tc-n'))) return [e, tool(txt(e))];
    if ((e = el.closest('.dc-bw.has'))) return [e, postings(e.dataset.c)];
    if ((e = el.closest('.gp-r'))) { const n = e.querySelector('.gp-n'); return n ? [e, tool(txt(n))] : null; }
    if ((e = el.closest('.sk-l, .rg-c, .fv-row, .tc-s'))) return [e, skill(txt(e))];
    if ((e = el.closest('.tc-c'))) return [e, courses(txt(e))];
    if ((e = el.closest('.ca-c, .fv-c, .fv-n, .gp-l, .dc-nm'))) {
      const n = e.querySelector('.fv-n, .ca-n');
      return [e, course(txt(n || e))];
    }
    if ((e = el.closest('.ps-txt'))) return [e, course(txt(e.querySelector('p')))];
    return null;
  }

  function visible(e) {
    let o = 1;
    for (let x = e; x && x.tagName !== 'SECTION'; x = x.parentElement) {
      const cs = getComputedStyle(x);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      o *= +cs.opacity;
    }
    if (o < 0.1) return false;
    const sec = e.closest('section');
    return !!sec && sec.classList.contains('present');
  }

  // ------------------------------------------------------------ slide 9: the companies inside the lines of text
  function wrapNames(root) {
    const names = Object.keys(D.co).concat(Object.keys(D.alias)).filter((n) => n !== 'Name not given')
      .sort((a, b) => b.length - a.length);
    const re = new RegExp('(' + names.map((n) => n.replace(/[.*+?^${}()|[\]\\&]/g, '\\$&')).join('|') + ')(?= \\()', 'g');
    root.querySelectorAll('.dc-sub').forEach((p) => {
      [...p.childNodes].forEach((n) => {
        if (n.nodeType !== 3 || !re.test(n.textContent)) return;
        re.lastIndex = 0;
        const s = document.createElement('span');
        s.innerHTML = esc(n.textContent).replace(new RegExp(re.source.replace(/&/g, '&amp;'), 'g'),
          (m) => `<span class="tip-co" data-co="${m.replace(/&amp;/g, '&')}">${m}</span>`);
        n.replaceWith(...s.childNodes);
      });
    });
  }

  // ------------------------------------------------------------ slides 10, 13 and 14: course and tool names in the text
  const PRODUCTS = ['Docker', 'CI/CD', 'Kubernetes', 'Flask', 'FastAPI', 'LangChain', 'Snowflake', 'Databricks', 'PHP',
    'Node.js', 'GraphQL', 'Tableau', 'Power BI', 'PyTorch', 'Hugging Face', 'TensorFlow', 'scikit-learn', 'MySQL',
    'PostgreSQL', 'SQL Server', 'Google Cloud'].filter((n) => D.tool[n]);
  function wrapText(root) {
    const cs = Object.keys(D.course).filter((n) => n.length >= 8);
    const all = cs.map((n) => ['c', n]).concat(PRODUCTS.map((n) => ['t', n])).sort((a, b) => b[1].length - a[1].length);
    const kind = Object.fromEntries(all.map(([k, n]) => [n, k]));
    const re = new RegExp('(?<![\\w-])(' + all.map(([, n]) => n.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')).join('|')
      + ')(?![\\w-])', 'g');
    root.querySelectorAll('.pr-t, .sm span, .ps-note').forEach((box) => {
      const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), nodes = [];
      while (w.nextNode()) nodes.push(w.currentNode);
      nodes.forEach((n) => {
        const s = n.textContent.replace(/ /g, ' ');
        if (!s.match(re) || n.parentElement.closest('.tip-c, .tip-t')) return;
        const frag = document.createDocumentFragment();
        let last = 0;
        s.replace(re, (m, _g, at) => {
          frag.appendChild(document.createTextNode(n.textContent.slice(last, at)));
          const sp = document.createElement('span');
          sp.className = kind[m] === 'c' ? 'tip-c' : 'tip-t';
          sp.dataset[kind[m] === 'c' ? 'c' : 't'] = m;
          sp.textContent = n.textContent.slice(at, at + m.length);
          frag.appendChild(sp);
          last = at + m.length;
          return m;
        });
        frag.appendChild(document.createTextNode(n.textContent.slice(last)));
        n.replaceWith(frag);
      });
    });
  }

  // ------------------------------------------------------------ the panel
  let tip, slides, cur = null, pinned = false;
  function place(ev) {
    const r = slides.getBoundingClientRect(), k = r.width / slides.offsetWidth;
    let x = (ev.clientX - r.left) / k + 20, y = (ev.clientY - r.top) / k + 24;
    tip.style.left = '0px';                           // measure at full width, before the panel is moved
    tip.style.top = '0px';
    const w = tip.offsetWidth, h = tip.offsetHeight;
    if (x + w > slides.offsetWidth - 16) x = Math.max(16, (ev.clientX - r.left) / k - w - 20);
    if (y + h > slides.offsetHeight - 16) y = Math.max(16, (ev.clientY - r.top) / k - h - 20);
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  }
  function hide() {
    if (cur) cur.classList.remove('tip-link', 'tip-on');
    cur = null;
    pinned = false;
    tip.classList.remove('pin');
    tip.style.display = 'none';
  }
  function over(ev) {
    if (pinned) return;
    const f = find(ev.target);
    if (!f || !f[1] || !visible(f[0])) { if (cur) hide(); return; }
    const [e, p] = f;
    if (e !== cur) {
      if (cur) cur.classList.remove('tip-link', 'tip-on');
      cur = e;
      tip.innerHTML = '<span class="x" title="Close">×</span>' + p.html;
      tip.classList.toggle('wide', !!p.wide);
      tip.dataset.kind = p.kind || '';               // the look of a paper's card or of a chart
      tip.style.display = 'block';
      e.classList.add(p.pin ? 'tip-link' : 'tip-on');
    }
    place(ev);
  }
  function click(ev) {                                // a company pins its panel; the panel's links work as links
    if (ev.target.closest('.tip')) {
      if (ev.target.closest('.x')) { ev.preventDefault(); ev.stopPropagation(); hide(); }
      else if (ev.target.closest('a')) ev.stopPropagation();
      return;
    }
    const f = find(ev.target);
    const ok = f && f[1] && f[1].pin && visible(f[0]);
    if (pinned) { hide(); if (!ok) { ev.stopPropagation(); return; } }
    if (!ok) return;
    ev.preventDefault();
    ev.stopPropagation();
    pinned = false;
    over(ev);
    pinned = true;
    tip.classList.add('pin');
    place(ev);                                        // a kept paper card shows every author, so it may grow
  }

  function init() {
    slides = document.querySelector('.reveal .slides');
    if (!slides || tip) return;
    tip = document.createElement('div');
    tip.className = 'tip';
    slides.appendChild(tip);
    wrapNames(slides);
    wrapText(slides);
    slides.addEventListener('mousemove', over);
    slides.addEventListener('mouseleave', () => { if (!pinned) hide(); });
    slides.addEventListener('click', click, true);
    document.addEventListener('keydown', (ev) => { if (pinned && ev.key === 'Escape') { ev.stopPropagation(); hide(); } }, true);
    if (window.Reveal && Reveal.on) Reveal.on('slidechanged', hide);
    if (window.Reveal && Reveal.on) Reveal.on('fragmentshown', hide);
    if (window.Reveal && Reveal.on) Reveal.on('fragmenthidden', hide);
  }
  if (window.Reveal && Reveal.isReady && Reveal.isReady()) init();
  else if (window.Reveal && Reveal.on) Reveal.on('ready', init);
  else window.addEventListener('load', init);
})();
