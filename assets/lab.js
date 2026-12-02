/* مختبر الرياضيات – الصف السابع | المحرّك المشترك لكل التجارب
   - كتابة الأعداد بالأرقام العربية والإشارة السالبة على يمين العدد (٣-) كما في الكتاب
   - العبارات الرياضية تُقرأ من اليمين إلى اليسار
   - خطوات التجربة: توقّع ← تجربة ← ملاحظة ← استنتاج ← تحدٍّ ← نتيجة */
(function () {
  'use strict';
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const L = {};
  window.LAB = L;

  /* ---------- عدّاد الزيارات (GoatCounter) ----------
     اكتب هنا الرمز الذي اخترته عند التسجيل في goatcounter.com
     مثال: إذا كان رابط لوحتك https://mathlab7.goatcounter.com فالرمز هو 'mathlab7'
     إذا تُرك فارغاً لا يُرسل أي شيء. */
  const STATS_CODE = '';
  if (STATS_CODE && /^https?:$/.test(location.protocol)) {
    const sc = document.createElement('script');
    sc.async = true; sc.src = 'https://gc.zgo.at/count.js';
    sc.setAttribute('data-goatcounter', `https://${STATS_CODE}.goatcounter.com/count`);
    document.head.appendChild(sc);
  }
  /* حدث خاص (مثل إنهاء تجربة): يُعاد المحاولة حتى يكتمل تحميل العدّاد */
  L.track = (path, title, tries = 0) => {
    if (!STATS_CODE) return;
    if (window.goatcounter && window.goatcounter.count) { try { window.goatcounter.count({ path, title, event: true }); } catch (e) { } }
    else if (tries < 10) setTimeout(() => L.track(path, title, tries + 1), 800);
  };

  /* ---------- أرقام وعبارات ---------- */
  L.ar = s => String(s).replace(/(\d)\.(?=\d)/g, '$1٫').replace(/\d/g, d => AR[d]);
  /* يلفّ أي عدد سالب مكتوب داخل النص (مثل ٦-) حتى يظهر بالترتيب الصحيح */
  L.fix = h => String(h).replace(/([٠-٩]+(?:٫[٠-٩]+)?)-(?![^<]*>)/g, '<span class="nm">$1-</span>');
  L.fmt = n => {
    if (typeof n !== 'number') return L.ar(n);
    const r = Math.round(n * 1000) / 1000;
    const s = L.ar(Math.abs(r));
    return r < 0 ? s + '-' : s;
  };
  /* عدد داخل النص. signed=true يلوّن الموجب والسالب */
  L.N = (n, signed) => `<span class="nm ${signed && typeof n === 'number' ? (n < 0 ? 'neg' : n > 0 ? 'pos' : '') : ''}">${L.fmt(n)}</span>`;
  L.S = n => L.N(n, true);
  function tok(t) {
    if (t == null) return '';
    if (typeof t === 'number') return `<span class="nm">${L.fmt(t)}</span>`;
    if (typeof t === 'string') return `<span class="t">${L.ar(t)}</span>`;
    if (t.n !== undefined) return `<span class="nm ${t.c || ''}">${L.fmt(t.n)}</span>`;
    if (t.f) return `<span class="fr"><span>${tok(t.f[0])}</span><span>${tok(t.f[1])}</span></span>`;
    if (t.abs !== undefined) return `<span class="t">|</span>${tok(t.abs)}<span class="t">|</span>`;
    if (t.pow) return `<span class="t">${tok(t.pow[0])}<sup>${L.ar(t.pow[1])}</sup></span>`;
    if (t.pair) return tok('(') + tok(t.pair[0]) + tok('،') + tok(t.pair[1]) + tok(')');
    if (t.box !== undefined) return `<span class="t" style="display:inline-block;min-width:1.6em;border:2px dashed currentColor;border-radius:8px;text-align:center;padding:0 .2em" ${t.id ? `id="${t.id}"` : ''}>${t.box}</span>`;
    if (t.h) return `<span class="t">${t.h}</span>`;
    return '';
  }
  /* عبارة رياضية بترتيب القراءة: L.E({abs:-3},'=',3) => |٣-| = ٣ */
  L.E = (...ts) => `<span class="ex">${ts.map(tok).join('')}</span>`;
  L.P = (x, y) => L.E({ pair: [x, y] });
  L.F = (a, b) => L.E({ f: [a, b] });
  L.U = (u, p) => ({ h: p ? `${u}<sup>${L.ar(p)}</sup>` : u });
  L.unit = (u, p) => `<span style="unicode-bidi:isolate">${u}${p ? `<sup>${L.ar(p)}</sup>` : ''}</span>`;

  /* ---------- أدوات ---------- */
  L.$ = id => document.getElementById(id);
  L.rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  L.pick = a => a[Math.floor(Math.random() * a.length)];
  L.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  L.sleep = ms => new Promise(r => setTimeout(r, ms));
  L.ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  L.anim = (dur, fn) => new Promise(res => {
    const t0 = performance.now();
    function f(t) { const p = Math.max(0, Math.min(1, (t - t0) / dur)); fn(p); if (p < 1) requestAnimationFrame(f); else res(); }
    requestAnimationFrame(f);
  });
  const NS = 'http://www.w3.org/2000/svg';
  L.el = (tag, attrs, parent, html) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  };
  L.svgPt = (svg, ev) => {
    const p = svg.createSVGPoint();
    const t = ev.touches ? ev.touches[0] : ev;
    p.x = t.clientX; p.y = t.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  };
  L.repop = el => { if (!el) return; el.classList.remove('pop'); void el.getBoundingClientRect(); el.classList.add('pop'); };

  /* ---------- أصوات ---------- */
  let ac = null;
  L.muted = false;
  try { L.muted = localStorage.getItem('mlab-mute') === '1'; } catch (e) { }
  function tone(f, d = .12, type = 'sine', v = .12, delay = 0) {
    if (L.muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02);
    } catch (e) { }
  }
  L.snd = {
    tick: () => tone(560, .07, 'triangle', .1),
    pop: () => tone(780, .08, 'sine', .12),
    ok: () => { tone(660, .12); tone(880, .2, 'sine', .12, .11); },
    bad: () => tone(190, .25, 'sawtooth', .05),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'sine', .12, i * .12)),
    water: () => { for (let i = 0; i < 6; i++) tone(300 + Math.random() * 300, .09, 'sine', .05, i * .06); },
    coin: () => { tone(1200, .06, 'square', .04); tone(1600, .1, 'square', .04, .06); }
  };

  /* ---------- الهيكل ---------- */
  L.st = { pred: null };
  L.nb = { cols: null, rows: [] };
  L.start = function (cfg) {
    L.cfg = cfg; L.cur = -1; L.max = 0; L.busy = false;
    document.body.classList.add(cfg.unitClass || 'u1');
    document.title = cfg.title + ' | مختبر الرياضيات – الصف السابع';
    const info = `
      <details class="card info" ${window.innerWidth > 700 ? 'open' : ''}><summary>📄 بطاقة التجربة: ${cfg.realLife || ''}</summary>
      <div class="g3">
        <div><h4>🎯 الهدف</h4><ul>${cfg.goals.map(g => `<li>${g}</li>`).join('')}</ul></div>
        <div><h4>❓ سؤال التجربة</h4><div>${cfg.question}</div></div>
        <div><h4>🧰 الأدوات</h4><ul>${cfg.tools.map(g => `<li>${g}</li>`).join('')}</ul></div>
      </div></details>`;
    document.body.insertAdjacentHTML('afterbegin', `
      <header class="top"><a href="../index.html" title="الصفحة الرئيسية">🏠</a>
        <div class="ttl"><small>${cfg.unit} · ${cfg.lesson}</small><h1>${cfg.title}</h1></div>
        <button id="sndBtn" title="الصوت">${L.muted ? '🔇' : '🔊'}</button></header>
      <main class="wrap">${L.fix(info)}
        <nav class="stepper" id="stepper"></nav>
        <div class="lay">
          <section class="card stage" id="stageCard"><div class="hud" id="hud"></div><div id="stage"></div></section>
          <div class="side">
            <section class="card panel" id="panel"></section>
            <section class="card nb" id="nbCard"><h3>📒 دفتر الملاحظات</h3><div class="nbwrap" id="nb"></div></section>
          </div>
        </div>
      </main>
      <footer class="foot">مختبر الرياضيات التفاعلي – الصف السابع · الفصل الدراسي الأول</footer>
      <div id="toast"></div>`);
    L.$('stage').innerHTML = cfg.stage || '';
    L.$('sndBtn').onclick = () => {
      L.muted = !L.muted; L.$('sndBtn').textContent = L.muted ? '🔇' : '🔊';
      try { localStorage.setItem('mlab-mute', L.muted ? '1' : '0'); } catch (e) { }
    };
    L.nb.cols = cfg.notebook || null;
    if (!L.nb.cols) L.$('nbCard').style.display = 'none';
    L.renderNb();
    L.steps = cfg.steps;
    if (cfg.init) cfg.init();
    L.go(0, true);
  };
  L.hud = html => { L.$('hud').innerHTML = L.fix(html || ''); };
  L.renderStepper = () => {
    L.$('stepper').innerHTML = L.steps.map((s, i) =>
      `<button class="${i === L.cur ? 'cur' : i < L.max || (i <= L.max && i !== L.cur) ? 'done' : ''}" ${i > L.max ? 'disabled' : ''} data-i="${i}"><span class="k">${L.ar(i + 1)}</span>${s.label}</button>`).join('');
    L.$('stepper').querySelectorAll('button').forEach(b => b.onclick = () => L.go(+b.dataset.i));
    const c = L.$('stepper').querySelector('.cur'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  L.go = function (i, first) {
    if (i < 0 || i >= L.steps.length) return;
    if (L.busy) { L.toast('انتظر حتى تنتهي الحركة ⏳'); return; }
    const prev = L.steps[L.cur]; if (prev && prev.leave) prev.leave();
    L.cur = i; L.max = Math.max(L.max, i);
    L.renderStepper();
    L.steps[i].enter();
    if (!first) {
      const s = L.$('stageCard').getBoundingClientRect();
      if (s.top < 0 || s.top > innerHeight * .45) window.scrollTo({ top: scrollY + s.top - 64, behavior: 'smooth' });
    }
  };
  L.next = () => L.go(L.cur + 1);
  L.panel = html => {
    const p = L.$('panel'); p.innerHTML = L.fix(html);
    const nx = L.$('nx'); if (nx) nx.onclick = L.next;
    return p;
  };
  L.nextBtn = (label, on) => `<button class="btn pri" id="nx" ${on ? '' : 'disabled'}>${label || 'التالي ←'}</button>`;
  L.enableNext = (on = true) => { const b = L.$('nx'); if (b) b.disabled = !on; };
  L.fb = (html, type = 'ok', id = 'fb') => {
    const e = L.$(id); if (!e) return;
    e.className = 'fb show ' + type; e.innerHTML = L.fix(html);
    if (type === 'bad' || type === 'warn') { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); }
  };
  let tt = null;
  L.toast = m => { const t = L.$('toast'); t.innerHTML = L.fix(m); t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2300); };
  L.lock = b => { L.busy = b; document.body.classList.toggle('busy', b); document.querySelectorAll('#panel button').forEach(x => { if (b) { x.dataset.was = x.disabled ? '1' : ''; x.disabled = true; } else if (x.dataset.was !== undefined) { x.disabled = x.dataset.was === '1'; delete x.dataset.was; } }); };
  L.mark = (id, cls = 'done') => { const e = L.$(id); if (e) e.classList.add(cls); };
  L.bindChips = (sel, fn) => document.querySelectorAll(sel).forEach(b => b.onclick = () => fn(b));
  L.confetti = () => {
    const em = ['🎉', '⭐', '✨', '🎊', '💫'];
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('div'); s.className = 'confetti'; s.textContent = L.pick(em);
      s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() * .8 + 's';
      document.body.appendChild(s); setTimeout(() => s.remove(), 3800);
    }
  };

  /* ---------- دفتر الملاحظات ---------- */
  L.row = (cells, key) => {
    if (key != null) { const i = L.nb.rows.findIndex(r => r.key === key); if (i >= 0) L.nb.rows.splice(i, 1); }
    L.nb.rows.push({ cells, key }); L.renderNb(true);
  };
  L.rows = filter => L.nb.rows.filter(r => !filter || (r.key + '').startsWith(filter));
  L.clearNb = prefix => { L.nb.rows = prefix ? L.nb.rows.filter(r => !(r.key + '').startsWith(prefix)) : []; L.renderNb(); };
  L.renderNb = flash => {
    if (!L.nb.cols) return;
    const e = L.$('nb');
    if (!L.nb.rows.length) { e.innerHTML = '<div class="empty">ستُسجَّل ملاحظاتك هنا تلقائياً أثناء التجربة ✍️</div>'; return; }
    e.innerHTML = `<table><thead><tr><th>#</th>${L.nb.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${L.nb.rows.map((r, i) =>
      `<tr class="${flash && i === L.nb.rows.length - 1 ? 'new' : ''}"><td>${L.ar(i + 1)}</td>${r.cells.map(c => `<td>${L.fix(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  };

  /* ---------- خطوات جاهزة ---------- */
  L.predictStep = o => ({
    label: o.label || 'السؤال والتوقّع', enter() {
      L.panel(`<h2>🔎 ${o.title || 'سؤال التجربة'}</h2>${o.story ? `<p>${o.story}</p>` : ''}
        <div class="q">${o.question}</div>
        <p class="muted">🧠 قبل أن نجرّب: سجّل توقّعك. العالِم يتوقّع أولاً، ثم يختبر توقّعه بالتجربة.</p>
        <div class="chips" id="pred">${o.options.map((t, i) => `<button class="chip ${L.st.pred === i ? 'sel' : ''}" data-i="${i}">${t}</button>`).join('')}</div>
        <div class="actions">${L.nextBtn('ابدأ التجربة 🧪', L.st.pred != null)}</div>`);
      L.bindChips('#pred .chip', b => {
        document.querySelectorAll('#pred .chip').forEach(x => x.classList.remove('sel'));
        b.classList.add('sel'); L.st.pred = +b.dataset.i; L.st.predOk = L.st.pred === o.correct; L.st.predText = b.innerHTML;
        L.enableNext(); L.snd.pop();
      });
      if (o.enter) o.enter();
    }
  });

  L.concludeStep = o => ({
    label: o.label || 'الاستنتاج', enter() {
      let solved = new Set();
      L.panel(`<h2>💡 ${o.title || 'ماذا نستنتج؟'}</h2><p class="muted">ارجع إلى دفتر الملاحظات وإلى ما شاهدته في التجربة، ثم أجب:</p>
        ${o.qs.map((q, qi) => `<div class="cq" id="cq${qi}"><div class="q">${q.q}</div><div class="chips">${q.o.map((t, i) => `<button class="chip" data-q="${qi}" data-i="${i}">${t}</button>`).join('')}</div><div class="fb" id="cfb${qi}"></div></div>`).join('')}
        <div id="concl" class="def" hidden><b>📌 الاستنتاج:</b> ${o.summary}</div><div id="predRev"></div>
        <div class="actions">${L.nextBtn(o.nextLabel || 'إلى التحدي 🏆')}</div>`);
      L.bindChips('.cq .chip', b => {
        const qi = +b.dataset.q, q = o.qs[qi], i = +b.dataset.i;
        if (solved.has(qi)) return;
        if (i === q.a) {
          b.classList.add('right'); solved.add(qi); L.snd.ok();
          document.querySelectorAll(`#cq${qi} .chip`).forEach(x => x.disabled = true);
          L.fb('✅ ' + (q.why || 'صحيح!'), 'ok', 'cfb' + qi);
          if (solved.size === o.qs.length) {
            L.$('concl').hidden = false; L.$('concl').classList.add('fade-in'); L.enableNext(); L.snd.win();
            if (L.st.pred != null && o.review !== false) L.$('predRev').innerHTML = L.st.predOk
              ? `<div class="fb show ok">🎯 توقّعك في بداية التجربة («${L.st.predText}») كان صحيحاً، والتجربة أثبتته 👏</div>`
              : `<div class="fb show info">🔬 توقّعت في البداية «${L.st.predText}»، لكن التجربة أظهرت غير ذلك. هكذا يفعل العلماء: يغيّرون رأيهم عندما تُظهر التجربة الحقيقة.</div>`;
          }
        } else {
          b.classList.add('wrong'); L.snd.bad();
          L.fb('🤔 ' + (q.hint || 'فكّر مرة أخرى، وانظر إلى دفتر الملاحظات.'), 'warn', 'cfb' + qi);
        }
      });
      if (o.enter) o.enter();
    }
  });

  /* أسئلة التحدي:
     {q, opts:[{h,v}], ans, why, show(), after(ok)}  أو  {q, mount(box,done), show()}  أو {q, tf:true, ans:true/false, why} */
  L.quizStep = o => ({
    label: o.label || 'التحدي', enter() { L.qz = { qs: o.make(), i: 0, score: 0 }; L.renderQ(); }, leave() { if (o.leave) o.leave(); }
  });
  L.renderQ = function () {
    const Z = L.qz, q = Z.qs[Z.i], last = Z.i === Z.qs.length - 1;
    Z.done = false;
    if (q.tf) q.opts = [{ h: '✔ صحيحة', v: true }, { h: '✘ خاطئة', v: false }];
    if (q.show) q.show();
    L.panel(`<div class="chHead"><span>🏆 السؤال ${L.ar(Z.i + 1)} من ${L.ar(Z.qs.length)}</span><span>⭐ <b id="sc">${L.ar(Z.score)}</b></span></div>
      <div class="bar"><i style="width:${Z.i / Z.qs.length * 100}%"></i></div>
      <div class="q">${q.q}</div>
      ${q.opts ? `<div class="chips opts">${q.opts.map((op, i) => `<button class="chip big" data-i="${i}">${op.h}</button>`).join('')}</div>` : ''}
      <div id="qbox"></div><div class="fb" id="fb"></div>
      <div class="actions"><button class="btn pri" id="qn" disabled>${last ? 'اعرض النتيجة 🏆' : 'السؤال التالي ←'}</button></div>`);
    if (q.opts) L.bindChips('.opts .chip', b => L.answer(+b.dataset.i));
    if (q.mount) q.mount(L.$('qbox'), (ok, why) => L.finishQ(ok, why));
    L.$('qn').onclick = () => { Z.i++; if (Z.i >= Z.qs.length) L.next(); else L.renderQ(); };
  };
  L.answer = i => {
    const Z = L.qz, q = Z.qs[Z.i]; if (Z.done || L.busy) return;
    const v = q.opts[i].v, ok = v === q.ans;
    document.querySelectorAll('.opts .chip').forEach((b, j) => {
      b.disabled = true;
      if (q.opts[j].v === q.ans) b.classList.add('right'); else if (j === i) b.classList.add('wrong');
    });
    L.finishQ(ok, typeof q.why === 'function' ? q.why(v) : q.why);
  };
  L.finishQ = (ok, why) => {
    const Z = L.qz, q = Z.qs[Z.i]; if (Z.done) return; Z.done = true;
    if (ok) { Z.score++; L.snd.ok(); L.fb('✅ إجابة صحيحة! ' + (why || ''), 'ok'); }
    else { L.snd.bad(); L.fb('❌ ليست صحيحة. ' + (why || ''), 'bad'); }
    L.$('sc').textContent = L.ar(Z.score); L.$('qn').disabled = false;
    if (q.after) q.after(ok);
  };

  L.resultStep = o => ({
    label: 'النتيجة', enter() {
      const Z = L.qz || { score: 0, qs: [] }, t = Z.qs.length, s = Z.score;
      const st = !t ? 0 : s === t ? 3 : s >= t * .75 ? 2 : s >= t * .5 ? 1 : 0;
      const msg = ['حاول مرة أخرى، ستنجح بالتأكيد 💪', 'بداية جيدة 👍', 'عمل رائع 👏', 'ممتاز! أنت عالِم رياضيات صغير 🏅'][st];
      try { const k = 'mlab:' + L.cfg.id; const old = +(localStorage.getItem(k) || 0); if (st >= old) localStorage.setItem(k, st); } catch (e) { }
      L.track(`finish-${L.cfg.id}-${st}stars`, `أنهى التحدي: ${L.cfg.title} (${st} من ٣ نجوم)`);
      L.panel(`<div class="result"><div class="stars">${'⭐'.repeat(st)}${'☆'.repeat(3 - st)}</div><h2>${msg}</h2>
        <p>نتيجتك في التحدي: <b>${L.ar(s)}</b> من ${L.ar(t)}</p></div>
        <div class="def"><b>📌 ماذا تعلّمت من هذه التجربة؟</b><ul>${o.summary.map(x => `<li>${x}</li>`).join('')}</ul></div>
        <div class="actions"><button class="btn pri" id="again">🔁 تحدٍّ جديد</button><button class="btn alt" id="restart">↺ أعد التجربة من البداية</button>
        ${L.cfg.nextExp ? `<a class="btn go" href="${L.cfg.nextExp}">التجربة التالية ←</a>` : ''}<a class="btn" href="../index.html">🏠 المختبر</a></div>`);
      L.$('again').onclick = () => L.go(L.cur - 1);
      L.$('restart').onclick = L.restart;
      L.snd.win(); if (st === 3) L.confetti();
      if (o.enter) o.enter();
    }
  });
  L.restart = () => {
    L.st = { pred: null }; L.nb.rows = []; L.renderNb(); L.max = 0;
    if (L.cfg.reset) L.cfg.reset();
    L.go(0);
  };
})();
