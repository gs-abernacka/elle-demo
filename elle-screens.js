/* Page logic for Assistant, Matters, Vault, Skills and Library.
   Everything on these screens opens a modal or a page — nothing is a dead end. */
(function () {
  var E = window.Elle, D = E.data, esc = E.esc, M = E.M;
  var screen = document.body.getAttribute('data-screen');
  if (!screen) return;
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function param(k) { try { return new URLSearchParams(location.search).get(k) || ''; } catch (e) { return ''; } }
  var renders = [];
  document.addEventListener('elle:change', function () { renders.forEach(function (f) { f(); }); });
  function on(root, ev, sel, fn) { root.addEventListener(ev, function (e) { var t = e.target.closest ? e.target.closest(sel) : null; if (t && root.contains(t)) fn(e, t); }); }

  /* shared: tabs + search filtering state */
  function filterState(opts) {
    var st = { tab: opts.tab || 'all', text: opts.text || '' };
    var tabs = qa('.range-tabs button[data-filter]'), inp = q('.search-field input');
    tabs.forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-filter') === st.tab); t.addEventListener('click', function () { tabs.forEach(function (x) { x.classList.remove('active'); }); t.classList.add('active'); st.tab = t.getAttribute('data-filter'); opts.onChange(); }); });
    if (inp) { inp.value = st.text; inp.addEventListener('input', function () { st.text = inp.value.trim().toLowerCase(); opts.onChange(); }); }
    st.set = function (tab) { st.tab = tab; tabs.forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-filter') === tab); }); opts.onChange(); };
    return st;
  }
  function askBar(scopeFn) {
    var form = q('.ask-bar'); if (!form) return;
    var inp = q('input[type=text]', form);
    form.addEventListener('submit', function (e) { e.preventDefault(); var t = inp.value.trim(); if (!t) { inp.focus(); return; } M.answer(t, scopeFn ? scopeFn() : undefined); });
    qa('.ask-source-chip', form).forEach(function (c) { c.addEventListener('click', function (e) { e.preventDefault(); inp.value = c.textContent; M.answer(c.textContent, scopeFn ? scopeFn() : undefined); }); });
  }

  /* ================= MATTERS ================= */
  function initMatters() {
    var st = filterState({ tab: param('filter') || 'all', text: '', onChange: table });
    function stats() {
      var open = D.matters.filter(function (m) { return m.status !== 'Executed'; }).length;
      q('#mStats').innerHTML = [
        [open, '<span class="pill-up">↑ 3 this month</span>', 'Open matters'],
        [6, '<span class="pill-flag">2 critical</span>', 'Deadlines in the next 7 days'],
        [D.decisions.length, D.decisions.length ? '<span class="pill-flag">Needs you</span>' : '<span class="pill-up">All clear</span>', 'Decisions waiting on you'],
        [41, '<span class="pill-up">↑ 12</span>', 'Documents prepared by Elle this week']
      ].map(function (s) { return '<section class="card"><div class="stat-value">' + s[0] + s[1] + '</div><div class="stat-label">' + s[2] + '</div></section>'; }).join('');
    }
    function decisions() {
      var box = q('#mDecisions');
      var pending = D.decisions.map(function (d) {
        var m = D.matters.filter(function (x) { return x.id === d.matter; })[0];
        return '<div class="dec-row"><div class="dec-main"><div class="cell-strong">' + esc(d.title) + '</div><div class="em-sub">' + esc(m.name) + ' · ' + esc(d.detail) + '</div></div>' +
          '<div class="dec-btns"><button class="btn" data-modal="decision:' + d.id + '">Review</button><button class="btn btn-primary" data-act="approve" data-id="' + d.id + '">Approve</button></div></div>';
      }).join('');
      var done = D.handled.map(function (d) {
        var m = D.matters.filter(function (x) { return x.id === d.matter; })[0];
        return '<div class="dec-row handled"><div class="dec-main"><div class="cell-strong">' + esc(d.title) + '</div><div class="em-sub">' + esc(m.name) + ' · Elle is applying the change</div></div><span class="status-pill is-active">Approved</span></div>';
      }).join('');
      box.innerHTML = (pending || '<p class="em-sub" style="padding:10px 4px;">You’re all caught up — nothing is waiting on you.</p>') + done;
    }
    function activity() {
      var items = [];
      D.matters.forEach(function (m) { m.agents.forEach(function (a) { items.push({ m: m, a: a }); }); });
      q('#mActivity').innerHTML = items.map(function (it) {
        var done = it.a.pct >= 100;
        return '<a href="#" class="act-row" data-modal="matter:' + it.m.id + '"><span class="act-dot' + (done ? ' done' : '') + '"></span><div class="act-main"><div class="cell-strong">' + esc(it.a.name) + '</div>' +
          '<div class="em-sub act-sub">' + esc(it.m.client) + ' · ' + (done ? 'Done' : esc(it.a.note)) + '</div><div class="em-progress sm"><span style="width:' + Math.min(100, it.a.pct) + '%"></span></div></div></a>';
      }).join('');
    }
    function table() {
      var rows = D.matters.filter(function (m) { return (st.tab === 'all' || m.area === st.tab) && (!st.text || (m.name + ' ' + m.client + ' ' + m.lead + ' ' + m.summary).toLowerCase().indexOf(st.text) > -1); });
      q('#mRows').innerHTML = rows.map(function (m) {
        return '<tr data-modal="matter:' + m.id + '"><td><div class="cell-strong">' + esc(m.name) + '</div><div class="cell-muted sm">' + esc(m.client) + ' · ' + esc(m.areaLabel) + ' · ' + esc(m.lead) + '</div>' +
          '<div class="ph-bar" title="' + esc(m.phases[m.phase]) + '">' + m.phases.map(function (p, i) { return '<span class="' + (i < m.phase ? 'done' : i === m.phase ? 'now' : '') + '"></span>'; }).join('') + '</div></td>' +
          '<td class="cell-muted">' + esc(m.summary) + '</td><td>' + E.pill(m.status, m.cls) + '</td><td class="cell-muted nowrap">' + esc(m.due) + '</td></tr>';
      }).join('');
      q('#mEmpty').classList.toggle('show', rows.length === 0);
    }
    /* ---- AI-native summary: generates itself when the page opens ---- */
    var sumBusy = false, sumTimer = null;
    var MONTH = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
    var SPARK = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/></svg>';
    var REGEN = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>';
    function nearestDue() {
      var best = null;
      D.matters.forEach(function (m) { if (m.status === 'Executed' || m.due === '—') return; var p = m.due.split(' '); var v = (MONTH[p[0]] || 0) * 40 + (+p[1] || 0); if (!best || v < best.v) best = { v: v, m: m }; });
      return best && best.m;
    }
    function facts() {
      var running = 0, risks = 0;
      D.matters.forEach(function (m) { risks += m.risks.length; m.agents.forEach(function (a) { if (a.pct < 100) running++; }); });
      return { open: D.matters.filter(function (m) { return m.status !== 'Executed'; }).length, dec: D.decisions.length, running: running, risks: risks, near: nearestDue() };
    }
    function parts(f) {
      var p = [{ b: '1,126 new documents' }, ' arrived in ', { l: 'Bruiser Capital v. Reese Inc.', m: 'matter:bruiser' }, ', and Elle found three emails that contradict the March timeline. '];
      var first = D.decisions[0];
      if (first) {
        var fm = D.matters.filter(function (m) { return m.id === first.matter; })[0];
        p.push('Elle has prepared ', { b: f.dec + (f.dec === 1 ? ' item' : ' items') }, ' for your approval, starting with ', { l: first.title.charAt(0).toLowerCase() + first.title.slice(1) + ' on ' + fm.name.split(' — ')[0], m: 'decision:' + first.id }, '. ');
      } else p.push('Nothing is waiting on your approval right now. ');
      if (f.near) p.push('The closest deadline is ', { b: f.near.due }, ' — ', { l: f.near.dueLabel.charAt(0).toLowerCase() + f.near.dueLabel.slice(1) + ' on ' + f.near.name.split(' — ')[0], m: 'matter:' + f.near.id }, '. ');
      p.push('Elle has ', { b: f.running + (f.running === 1 ? ' agent' : ' agents') }, ' working across your matters and ', { b: f.risks + ' open risk flags' }, ', the most serious on the ', { l: 'Bruiser Capital credit agreement', m: 'matter:credit' }, '.');
      return p;
    }
    function headline(f) { return f.dec ? (f.dec === 1 ? '1 decision needs you' : f.dec + ' decisions need you') : 'You’re all caught up'; }
    function stats3(f) {
      var first = D.decisions[0];
      return [['+1,126', 'documents', 'matter:bruiser'], [String(f.dec), f.dec === 1 ? 'decision waiting' : 'decisions waiting', first ? 'decision:' + first.id : 'notifications'],
        [String(f.risks), 'open risk flags', 'matter:credit'], [String(f.running), f.running === 1 ? 'agent working' : 'agents working', 'matter:bruiser']];
    }
    function tokensHtml(ps) {
      var out = [];
      ps.forEach(function (x) {
        if (typeof x === 'string') x.split(/(\s+)/).forEach(function (w) { if (w) out.push(Elle.esc(w)); });
        else if (x.b) out.push('<strong>' + Elle.esc(x.b) + '</strong>');
        else out.push('<a href="#" data-modal="' + Elle.esc(x.m) + '">' + Elle.esc(x.l) + '</a>');
      });
      return out;
    }
    function eyebrow(meta, busy) {
      return '<div class="eyebrow ai-eyebrow">' + SPARK + ' Since you were last here<span class="ai-meta">' + meta + '</span><button type="button" class="ai-regen" data-act="regen" title="Regenerate" aria-label="Regenerate summary"' + (busy ? ' disabled' : '') + '>' + REGEN + '</button></div>';
    }
    function summary(animate) {
      var box = q('#mSumTop'); if (!box) return;
      clearInterval(sumTimer);
      var f = facts(), toks = tokensHtml(parts(f)), head = headline(f), reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function footer(delay) {
        return '<div class="digest-footer ai-foot">' + stats3(f).map(function (c, i) { return '<a href="#" class="ai-stat" style="animation-delay:' + (delay ? i * 80 : 0) + 'ms" data-modal="' + Elle.esc(c[2]) + '"><b>' + Elle.esc(c[0]) + '</b> ' + Elle.esc(c[1]) + '</a>'; }).join('') + '</div>';
      }
      function finish() { box.innerHTML = eyebrow('Updated just now') + '<h2 class="serif digest-headline">' + Elle.esc(head) + '</h2><p class="digest-body ai-sum-text">' + toks.join('') + '</p>' + footer(animate && !reduce); sumBusy = false; }
      if (!animate || reduce) { finish(); return; }
      sumBusy = true;
      var steps = ['Reading ' + f.open + ' open matters…', 'Checking new documents in Vault…', 'Comparing deadlines and risk flags…'], si = 0;
      box.innerHTML = eyebrow('Working…', true) + '<div class="ai-reading"><div class="ai-shimmer" style="width:46%;height:22px;margin-top:6px"></div><div class="ai-shimmer" style="width:92%"></div><div class="ai-shimmer" style="width:70%"></div><div class="ai-reading-status"><span class="em-dot"></span><span id="aiStatus">' + steps[0] + '</span></div></div>';
      sumTimer = setInterval(function () {
        si++;
        if (si < steps.length) { var st = q('#aiStatus'); if (st) st.textContent = steps[si]; return; }
        clearInterval(sumTimer);
        box.innerHTML = eyebrow('Writing…', true) + '<h2 class="serif digest-headline">' + Elle.esc(head) + '</h2><p class="digest-body ai-sum-text"></p>';
        var txt = q('.ai-sum-text', box), i = 0;
        sumTimer = setInterval(function () {
          i += 1; txt.innerHTML = toks.slice(0, i).join('') + '<span class="ai-caret"></span>';
          if (i >= toks.length) { clearInterval(sumTimer); finish(); }
        }, 24);
      }, 520);
    }
    on(document, 'click', '[data-act="regen"]', function (e) { e.preventDefault(); if (!sumBusy) summary(true); });

    on(document, 'click', '[data-act="approve"]', function (e, b) { e.preventDefault(); var id = b.getAttribute('data-id'); var dd = D.decisions.filter(function (x) { return x.id === id; })[0]; D.decisions = D.decisions.filter(function (x) { return x.id !== id; }); if (dd) D.handled.unshift(dd); E.toast('Approved — Elle will apply the change and notify the team'); document.dispatchEvent(new CustomEvent('elle:change')); });
    renders.push(stats, decisions, activity, table, function () { if (!sumBusy) summary(false); }); stats(); decisions(); activity(); table(); summary(true);
    askBar(function () { return 'Searched ' + D.matters.length + ' matters, their documents and Elle’s notes'; });
    setInterval(function () { var ch = false; D.matters.forEach(function (m) { m.agents.forEach(function (a) { if (a.pct < 100 && Math.random() < 0.5) { a.pct = Math.min(100, a.pct + 1); ch = true; } }); }); if (ch && !document.querySelector('.em-backdrop.show')) activity(); }, 3000);
  }

  /* ================= VAULT ================= */
  function initVault() {
    var st = filterState({ text: param('q').toLowerCase(), onChange: projects });
    function stats() {
      var total = D.projects.reduce(function (a, p) { return a + p.docs; }, 0);
      q('#vStats').innerHTML = [
        [total.toLocaleString(), '<span class="pill-up">↑ 1,204</span>', 'Documents in Vault'],
        ['99.4%', '<span class="pill-up">Up to date</span>', 'Indexed and searchable by Elle'],
        [D.reviews.length, '<span class="pill-up">Cited</span>', 'Reviews with a source for every answer'],
        [D.walls.length, '<span class="pill-flag">Active</span>', 'Ethical walls Elle enforces']
      ].map(function (s) { return '<section class="card"><div class="stat-value">' + s[0] + s[1] + '</div><div class="stat-label">' + s[2] + '</div></section>'; }).join('');
    }
    var FOLDER = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
    var LOCK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="11" width="14" height="10" rx="2"/><path stroke-linecap="round" d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    function projects() {
      var list = D.projects.filter(function (p) { return !st.text || (p.name + ' ' + p.parties.join(' ')).toLowerCase().indexOf(st.text) > -1; });
      q('#vProjects').innerHTML = list.map(function (p) {
        return '<a href="#" class="folder-card" data-modal="project:' + p.id + '"><div class="folder-card-top"><span class="folder-icon">' + FOLDER + '</span>' +
          (p.wall ? '<span class="lock-note">' + LOCK + ' ' + p.wall + '</span>' : p.indexed < 100 ? '<span class="status-pill is-pending">Indexing ' + p.indexed + '%</span>' : '<span class="lock-note ok">Indexed</span>') + '</div>' +
          '<div><div class="folder-name">' + esc(p.name) + '</div><div class="folder-meta">' + p.docs.toLocaleString() + ' documents · ' + esc(p.updated) + '</div></div></a>';
      }).join('');
      q('#vEmpty').classList.toggle('show', list.length === 0);
    }
    function reviews() {
      q('#vReviews').innerHTML = D.reviews.map(function (r) {
        var p = D.projects.filter(function (x) { return x.id === r.project; })[0];
        return '<a href="#" class="em-row rv-row" data-modal="review:' + r.id + '"><div style="min-width:0;"><div class="cell-strong">' + esc(r.name) + '</div><div class="em-sub">' + esc(p.name) + ' · ' + r.count + ' documents · ' + esc(r.updated) + '</div>' +
          '<div class="rv-cols">' + r.columns.map(function (c) { return '<span class="badge-soft">' + esc(c) + '</span>'; }).join('') + '</div></div><span class="em-sub">Open →</span></a>';
      }).join('');
    }
    renders.push(stats, projects, reviews); stats(); projects(); reviews();
    askBar(function () { var s = q('#vScope'); return 'Searched ' + (s && s.value !== 'all' ? s.options[s.selectedIndex].text : 'all Vault projects you can access'); });
  }

  /* ================= SKILLS ================= */
  function initSkills() {
    var st = filterState({ onChange: grid });
    var BOLT = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="m5.226 11.33l6.998-8.983c.547-.703 1.573-.266 1.573.67V9.97c0 .56.402 1.015.899 1.015H18.1c.773 0 1.185 1.03.674 1.686l-6.998 8.983c-.547.702-1.573.265-1.573-.671V14.03c0-.56-.403-1.015-.899-1.015H5.9c-.773 0-1.185-1.03-.674-1.686"/></svg>';
    var LAB = { firm: 'Firm skill', builtin: 'Built-in', shared: 'Shared with me' };
    function stats() {
      var runs = D.skills.reduce(function (a, s) { return a + s.runs; }, 0);
      q('#sStats').innerHTML = [[D.skills.filter(function (s) { return s.on; }).length, '<span class="pill-up">↑ 2</span>', 'Skills enabled for your team'], [(1284 + runs - 1166).toLocaleString(), '<span class="pill-up">↑ 18%</span>', 'Skill runs this month'],
        ['6.4 hrs', '<span class="pill-up">Saved</span>', 'Average time saved per attorney, weekly'], [D.skills.filter(function (s) { return s.auto && s.on; }).length, '<span class="pill-up">Automatic</span>', 'Skills that run on their own']]
        .map(function (s) { return '<section class="card"><div class="stat-value">' + s[0] + s[1] + '</div><div class="stat-label">' + s[2] + '</div></section>'; }).join('');
    }
    function suggest() {
      q('#sSuggest').innerHTML = D.suggestions.map(function (s) {
        return '<div class="dec-row"><div class="dec-main"><div class="em-sub">Elle noticed</div><div>' + esc(s.text) + '</div></div><div class="dec-btns"><button class="btn btn-primary" data-act="sg" data-id="' + s.id + '">Create skill</button><button class="btn" data-act="sgx" data-id="' + s.id + '">Dismiss</button></div></div>';
      }).join('') || '<p class="em-sub" style="padding:10px 4px;">No suggestions right now. Elle will let you know when it spots a repeated workflow.</p>';
    }
    function grid() {
      var list = D.skills.filter(function (s) { return (st.tab === 'all' || s.group === st.tab) && (!st.text || (s.name + ' ' + s.desc).toLowerCase().indexOf(st.text) > -1); });
      q('#sGrid').innerHTML = list.map(function (s) {
        return '<div class="skill-card" data-modal="skill:' + s.id + '" tabindex="0"><div class="skill-card-head"><span class="icon">' + BOLT + '</span><div class="title">' + esc(s.name) + '</div>' +
          '<button class="switch" role="switch" aria-checked="' + s.on + '" data-act="tog" data-id="' + s.id + '" aria-label="Enable ' + esc(s.name) + '"></button></div><p class="skill-desc">' + esc(s.desc) + '</p>' +
          '<div class="skill-foot"><span><span class="badge-soft">' + LAB[s.group] + '</span> &nbsp;' + s.steps.length + ' steps · ' + s.runs + ' runs</span><a href="#" data-modal="run:' + s.id + '">Run skill &rarr;</a></div></div>';
      }).join('');
      q('#sEmpty').classList.toggle('show', list.length === 0);
    }
    function autos() {
      q('#sAuto').innerHTML = D.skills.filter(function (s) { return s.auto; }).map(function (s) {
        return '<div class="em-toggle-row"><a href="#" data-modal="skill:' + s.id + '" style="flex:1;min-width:0;color:inherit;text-decoration:none;"><div class="cell-strong">' + esc(s.name) + '</div><div class="em-sub">' + esc(s.auto) + ' · ' + Math.max(1, Math.round(s.runs / 12)) + ' runs this week</div></a>' +
          '<button class="switch" role="switch" aria-checked="' + s.on + '" data-act="tog" data-id="' + s.id + '" aria-label="Automatic ' + esc(s.name) + '"></button></div>';
      }).join('');
    }
    function recent() {
      q('#sRecent').innerHTML = D.recentRuns.slice(0, 5).map(function (r) {
        var s = D.skills.filter(function (x) { return x.id === r.skill; })[0];
        return '<a href="#" class="em-row" data-modal="skill:' + r.skill + '"><div style="min-width:0;"><div class="cell-strong">' + esc(s.name) + ' — ' + esc(r.what) + '</div><div class="em-sub">' + esc(r.who) + ' · ' + esc(r.out) + '</div></div><span class="em-sub">' + esc(r.when) + '</span></a>';
      }).join('');
    }
    var host = document;
    on(host, 'click', '[data-act="tog"]', function (e, b) { e.preventDefault(); var s = D.skills.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0]; s.on = !s.on; E.toast((s.on ? 'Enabled — ' : 'Turned off — ') + s.name); document.dispatchEvent(new CustomEvent('elle:change')); });
    on(host, 'click', '[data-act="sg"]', function (e, b) { e.preventDefault(); var s = D.suggestions.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0]; M.builder({ prompt: s.prompt }); });
    on(host, 'click', '[data-act="sgx"]', function (e, b) { e.preventDefault(); D.suggestions = D.suggestions.filter(function (x) { return x.id !== b.getAttribute('data-id'); }); E.toast('Dismissed'); document.dispatchEvent(new CustomEvent('elle:change')); });
    on(q('#sGrid'), 'keydown', '.skill-card', function (e, c) { if (e.key === 'Enter') c.click(); });
    renders.push(stats, suggest, grid, autos, recent); stats(); suggest(); grid(); autos(); recent();
    var form = q('.ask-bar'), inp = q('input[type=text]', form);
    form.addEventListener('submit', function (e) { e.preventDefault(); M.builder({ prompt: inp.value.trim() }); });
    qa('.ask-source-chip', form).forEach(function (c) { c.addEventListener('click', function (e) { e.preventDefault(); M.builder({ prompt: c.getAttribute('data-prompt') }); }); });
  }

  /* ================= LIBRARY ================= */
  function initLibrary() {
    var st = filterState({ tab: param('type') || 'all', text: param('q').toLowerCase(), onChange: table });
    function suggest() {
      q('#lSuggest').innerHTML = D.librarySuggestions.map(function (s) {
        return '<div class="dec-row"><div class="dec-main"><div class="cell-strong">' + esc(s.title) + '</div><div class="em-sub">' + esc(s.why) + '</div></div><div class="dec-btns"><button class="btn btn-primary" data-modal="suggestion:' + s.id + '">Review</button></div></div>';
      }).join('') || '<p class="em-sub" style="padding:10px 4px;">Nothing to add right now. Elle checks closed matters every week.</p>';
    }
    function playbooks() {
      q('#lPlaybooks').innerHTML = D.resources.filter(function (r) { return r.type === 'playbook'; }).map(function (r) {
        return '<div class="pb-card" data-modal="resource:' + r.id + '" tabindex="0"><div class="pb-top"><div class="cell-strong">' + esc(r.title) + '</div>' + (r.status === 'Needs review' ? E.pill('Needs review', 'is-review') : '') + '</div>' +
          '<div class="em-sub">' + r.rules + ' rules · ' + esc(r.area) + ' · cited ' + r.cited + '×</div><div class="pb-foot"><a href="#" data-modal="playbookRun:' + r.id + '">Run against a contract &rarr;</a></div></div>';
      }).join('');
    }
    function sources() {
      q('#lSources').innerHTML = D.sources.map(function (s) { return '<div class="em-toggle-row"><div><div class="cell-strong">' + esc(s.name) + '</div><div class="em-sub">' + esc(s.note) + '</div></div><span class="status-pill ' + (s.on ? 'is-active' : 'is-pending') + '">' + (s.on ? 'On' : 'Off') + '</span></div>'; }).join('');
    }
    function table() {
      var list = D.resources.filter(function (r) { return (st.tab === 'all' || r.type === st.tab) && (!st.text || (r.title + ' ' + r.typeLabel + ' ' + r.area).toLowerCase().indexOf(st.text) > -1); });
      q('#lRows').innerHTML = list.map(function (r) {
        return '<tr data-modal="resource:' + r.id + '"><td><div class="cell-strong">' + esc(r.title) + '</div><div class="cell-muted sm">' + esc(r.typeLabel) + ' · ' + esc(r.area) + '</div></td><td>' + (r.status === 'Needs review' ? E.pill('Needs review', 'is-review') : E.pill('Current', 'is-active')) + '</td><td class="cell-muted nowrap">' + esc(r.updated) + '</td><td class="cell-muted nowrap">Cited ' + r.cited + '×</td></tr>';
      }).join('');
      q('#lEmpty').classList.toggle('show', list.length === 0);
    }
    function counts() {
      var c = { clause: 0, playbook: 0, template: 0, research: 0, precedent: 0 };
      D.resources.forEach(function (r) { c[r.type]++; });
      var base = { clause: 214, playbook: 12, template: 86, research: 340, precedent: 1120 };
      qa('[data-coll]').forEach(function (t) { var k = t.getAttribute('data-coll'); var n = base[k] + c[k] - { clause: 2, playbook: 4, template: 2, research: 2, precedent: 1 }[k]; q('.coll-n', t).textContent = n.toLocaleString(); });
    }
    on(document, 'click', '[data-coll]', function (e, t) { e.preventDefault(); st.set(t.getAttribute('data-coll')); q('#lTable').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    on(q('#lPlaybooks'), 'keydown', '.pb-card', function (e, c) { if (e.key === 'Enter') c.click(); });
    renders.push(suggest, playbooks, sources, table, counts); suggest(); playbooks(); sources(); table(); counts();
    askBar(function () { return 'Searched the Library, connected case law and your closed matters'; });
  }

  /* ================= ASSISTANT ================= */
  function initAssistant() {
    var input = q('#assistantAskInput'), thread = q('#assistantThread'), shell = q('.assistant-chat-shell'), greeting = q('.assistant-greeting'), chips = q('.assistant-suggestions');
    function ask(text) {
      text = (text || '').trim(); if (!text) return;
      shell.classList.add('has-thread'); if (greeting) greeting.style.display = 'none'; if (chips) chips.style.display = 'none';
      var turn = document.createElement('div'); turn.className = 'chat-turn';
      turn.innerHTML = '<div class="chat-q">' + esc(text) + '</div><div class="chat-a"><div class="chat-run"></div></div>';
      thread.appendChild(turn); input.value = ''; turn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      E.simulate(q('.chat-run', turn), ['Searching your matters and Vault', 'Checking the Library for firm positions', 'Drafting an answer with sources'], function () {
        q('.chat-a', turn).innerHTML = E.answerHtml(text, 'Searched your matters, Vault and Library'); turn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 480);
    }
    qa('.ask-submit').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); ask(input.value); }); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input.value); } });
    qa('.assistant-suggestions .ask-source-chip').forEach(function (c) { c.addEventListener('click', function (e) { e.preventDefault(); var map = { 'Summarize a call': 'Summarize the latest call with Bruiser Capital', 'Draft a client alert': 'Draft a client alert on the new disclosure ruling', 'Research precedent': 'Research precedent on spoliation sanctions', 'Extract key dates': 'Extract key dates across my matters' }; ask(map[c.textContent.trim()] || c.textContent); }); });
    var initial = param('q'); if (initial) setTimeout(function () { ask(initial); }, 250);
  }

  ({ matters: initMatters, vault: initVault, skills: initSkills, library: initLibrary, assistant: initAssistant }[screen] || function () {})();
})();
