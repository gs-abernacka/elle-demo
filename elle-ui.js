/* Elle UI layer: modal engine, toasts, command palette, notifications, profile,
   simulated runs, answer engine, and a safety net so no click is ever a dead end. */
(function () {
  var D = window.ELLE_DATA;
  var stack = [];
  var backdrop = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function byId(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function changed() { document.dispatchEvent(new CustomEvent('elle:change')); }
  function pill(t, cls) { return '<span class="status-pill ' + (cls || 'is-pending') + '">' + esc(t) + '</span>'; }
  function asstHref(text) { return 'assistant.html?q=' + encodeURIComponent(text); }

  /* ---------- modal engine ---------- */
  function ensureBackdrop() {
    if (backdrop) return backdrop;
    backdrop = document.createElement('div');
    backdrop.className = 'em-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.addEventListener('mousedown', function (e) { if (e.target === backdrop) close(); });
    document.body.appendChild(backdrop);
    return backdrop;
  }
  function render() {
    var cfg = stack[stack.length - 1];
    var b = ensureBackdrop();
    var body = typeof cfg.body === 'function' ? cfg.body() : cfg.body;
    var actions = typeof cfg.actions === 'function' ? cfg.actions() : (cfg.actions || []);
    b.innerHTML =
      '<div class="em-card em-' + (cfg.size || 'md') + '" tabindex="-1">' +
        '<div class="em-head"><div style="min-width:0;">' +
          (cfg.eyebrow ? '<div class="em-eyebrow">' + cfg.eyebrow + '</div>' : '') +
          '<h2 class="em-title serif">' + esc(cfg.title) + '</h2></div>' +
          '<div class="em-head-btns">' + (stack.length > 1 ? '<button class="em-x em-back" aria-label="Back" title="Back">&larr;</button>' : '') +
          '<button class="em-x" aria-label="Close" title="Close">&times;</button></div></div>' +
        '<div class="em-body">' + (body || '') + '</div>' +
        (actions.length ? '<div class="em-foot"></div>' : '') +
      '</div>';
    var card = q('.em-card', b);
    var foot = q('.em-foot', b);
    actions.forEach(function (a) {
      var el = document.createElement(a.href ? 'a' : 'button');
      el.className = 'btn' + (a.primary ? ' btn-primary' : '');
      el.textContent = a.label;
      if (a.href) el.href = a.href;
      else el.type = 'button';
      el.addEventListener('click', function (ev) {
        if (a.onClick) { var r = a.onClick(el, card); if (r === false) { ev.preventDefault(); return; } }
        if (!a.keep && !a.href) close();
      });
      foot.appendChild(el);
    });
    q('.em-x:not(.em-back)', b).addEventListener('click', function () { close(true); });
    var back = q('.em-back', b); if (back) back.addEventListener('click', function () { close(); });
    b.classList.add('show');
    document.body.classList.add('em-lock');
    if (cfg.onOpen) cfg.onOpen(card);
    var first = q('input:not([type=checkbox]),textarea', card);
    if (first && cfg.focus !== false) first.focus(); else card.focus();
  }
  function open(cfg) { stack.push(cfg); render(); return cfg; }
  function close(all) {
    if (all) stack = []; else stack.pop();
    if (stack.length) { render(); return; }
    if (backdrop) { backdrop.classList.remove('show'); backdrop.innerHTML = ''; }
    document.body.classList.remove('em-lock');
  }
  function refresh() { if (stack.length) render(); }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && stack.length) { e.preventDefault(); close(); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); M.palette(); }
  });

  var toastTimer = null;
  function toast(msg) {
    var t = q('.em-toast');
    if (!t) { t = document.createElement('div'); t.className = 'em-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2800);
  }

  /* ---------- simulated run (Elle "working") ---------- */
  function simulate(container, steps, done, speed) {
    speed = speed || 650;
    container.innerHTML = '<div class="em-progress"><span></span></div><div class="em-steps">' +
      steps.map(function (s) { return '<div class="em-step"><span class="em-dot"></span><span>' + esc(s) + '</span></div>'; }).join('') + '</div>';
    var els = qa('.em-step', container), bar = q('.em-progress span', container), i = 0, cancelled = false;
    function next() {
      if (cancelled) return;
      if (i > 0) els[i - 1].className = 'em-step done';
      bar.style.width = Math.round((i / steps.length) * 100) + '%';
      if (i >= steps.length) { bar.style.width = '100%'; setTimeout(function () { if (!cancelled && done) done(); }, 250); return; }
      els[i].className = 'em-step running'; i++;
      setTimeout(next, speed * (0.7 + Math.random() * 0.7));
    }
    next();
    return function () { cancelled = true; };
  }

  /* ---------- answer engine (canned, cited, scope-aware) ---------- */
  function mlink(id) { var m = byId(D.matters, id); return '<a href="#" data-modal="matter:' + id + '">' + esc(m.name) + '</a>'; }
  function rlink(id) { var r = byId(D.resources, id); return '<a href="#" data-modal="resource:' + id + '">' + esc(r.title) + '</a>'; }
  var ANSWERS = [
    { re: /deadline|due\b|this week|coming up|dates?\b/i, title: 'Deadlines in the next 30 days',
      html: function () { var ms = D.matters.filter(function (m) { return m.due !== '—' && m.status !== 'Executed'; }).sort(function (a, b) { return D.matters.indexOf(a) - D.matters.indexOf(b); }).slice(0, 5);
        return '<p>You have <strong>' + ms.length + ' open deadlines</strong>. The two closest need your attention first:</p><ul class="em-list">' + ms.map(function (m) { return '<li><strong>' + esc(m.due) + '</strong> — ' + esc(m.dueLabel) + ' · ' + mlink(m.id) + '</li>'; }).join('') + '</ul><p>Discovery responses (Oct 4) and the MSA redlines (Oct 2) are the only ones with items waiting on you.</p>'; },
      src: [['Matter: Bruiser Capital v. Reese Inc.', 'matter:bruiser'], ['Matter: MSA Renewal', 'matter:msa']] },
    { re: /risk|flag|exposure|liab|uncapped/i, title: 'Open risk flags across your matters',
      html: function () { var items = []; D.matters.forEach(function (m) { m.risks.forEach(function (r) { items.push('<li>' + esc(r) + ' <span class="em-sub">· ' + mlink(m.id) + '</span></li>'); }); });
        return '<p>Elle has <strong>' + items.length + ' open risk flags</strong>. The most serious is the uncapped guarantee in the Bruiser Capital credit agreement.</p><ul class="em-list">' + items.slice(0, 6).join('') + '</ul>'; },
      src: [['Credit Agreement — Risk Summary.pdf', 'doc:Credit Agreement — Risk Summary.pdf'], ['Limitation of Liability Playbook', 'resource:lol']] },
    { re: /indemn|cap\b|limitation/i, title: 'Our position on indemnification and liability caps',
      html: function () { return '<p><strong>Standard position:</strong> mutual indemnity capped at 1× annual fees. <strong>Approved fallback:</strong> up to 2× annual fees with partner approval, excluding gross negligence, wilful misconduct and breach of confidentiality.</p><p>Uncapped indemnity requires General Counsel sign-off. Three positions in the playbook were last reviewed more than 12 months ago — check the latest wording in ' + rlink('indemnification') + ' before relying on this.</p><p>In practice, the last 4 agreements accepted the 2× fallback, including the MSA Renewal for Chutney Beauty Supply.</p>'; },
      src: [['Indemnification playbook', 'resource:indemnification'], ['Limitation of Liability Playbook', 'resource:lol'], ['MSA Renewal', 'matter:msa']] },
    { re: /change.of.control|assign|coc\b/i, title: 'Change-of-control and assignment terms',
      html: function () { return '<p>Elle found change-of-control language in <strong>9 of 24 contracts</strong> in the Executed contracts project. 5 require consent, 3 give notice only, and 1 gives the counterparty a termination right.</p><p>The Windham licensing agreement is the unusual one: consent is required even for a reverse triangular merger. The firm’s research memo covers the drafting choices that avoid this.</p>'; },
      src: [['Review: Change of control & assignment', 'review:r1'], ['Research memo: Change-of-control provisions', 'resource:coc-memo']] },
    { re: /nda|confidential/i, title: 'NDA positions',
      html: function () { return '<p>The firm standard is a <strong>3-year term</strong> with four required carve-outs: public information, independent development, prior knowledge and compelled disclosure. Up to 5 years is acceptable for trade secrets.</p><p>Across the 60 NDAs in Vault, 47 match the standard, 9 use a 5-year term, and 4 are missing the independent-development carve-out. The Delta Biosciences NDA was one of those 4 before it was corrected.</p>'; },
      src: [['NDA Playbook', 'resource:nda-playbook'], ['Review: NDA positions', 'review:r2']] },
    { re: /summar|chronolog|timeline|what changed|since/i, title: 'Summary',
      html: function () { return '<p>Since Friday, three things changed across your matters:</p><ul class="em-list"><li>Reese’s production added <strong>1,126 documents</strong> to ' + mlink('bruiser') + '; Elle found three emails that contradict the March timeline.</li><li>Redlines v3 for ' + mlink('msa') + ' are ready — 9 changes.</li><li>The Windham Vol. 4 production is <strong>64% indexed</strong>.</li></ul><p>Nothing else needs action today.</p>'; },
      src: [['Case Chronology.docx', 'doc:Case Chronology.docx'], ['Vault: Windham Vol. 4', 'project:p7']] },
    { re: /precedent|case law|research|motion|sanction|spoliation|brief/i, title: 'Relevant precedent and research',
      html: function () { return '<p>The firm has strong internal material on this topic. The best starting points are ' + rlink('spoliation') + ' (adverse-inference and monetary sanctions, organized by culpability standard) and ' + rlink('motion-compel') + '.</p><p>Both were used in ' + mlink('callahan') + ', and a citation check on that brief is 62% complete.</p>'; },
      src: [['Spoliation Sanctions — Case Law Digest', 'resource:spoliation'], ['Motion to Compel — Template', 'resource:motion-compel']] },
    { re: /./, title: 'Here’s what Elle found',
      html: function () { return '<p>Elle searched your matters, Vault and Library and found material related to your question. The most relevant items are listed below as sources.</p><p>To get a more specific answer, add a matter, a counterparty or a document name — for example <em>“What changed on Bruiser Capital since Friday?”</em>.</p>'; },
      src: [['Matters overview', 'href:matters.html'], ['Library', 'href:library.html']] }
  ];
  function answerFor(text) {
    for (var i = 0; i < ANSWERS.length; i++) if (ANSWERS[i].re.test(text)) return ANSWERS[i];
    return ANSWERS[ANSWERS.length - 1];
  }
  function sourcesHtml(src) {
    return '<div class="em-sources"><span class="em-sub">Sources</span>' + src.map(function (s) {
      var k = s[1].split(':'), key = k.shift(), arg = k.join(':');
      if (key === 'href') return '<a class="em-chip" href="' + esc(arg) + '">' + esc(s[0]) + '</a>';
      return '<a class="em-chip" href="#" data-modal="' + esc(key + ':' + arg) + '">' + esc(s[0]) + '</a>';
    }).join('') + '</div>';
  }
  function answerHtml(text, scopeLine) {
    var a = answerFor(text);
    return '<div class="em-answer"><div class="em-sub" style="margin-bottom:6px;">' + esc(scopeLine || 'Searched your matters, Vault and Library') + '</div><h3 class="serif em-answer-title">' + esc(a.title) + '</h3>' + a.html() + sourcesHtml(a.src) +
      '<p class="em-sub" style="margin-top:14px;">Elle cites your own documents. Review sources before relying on an answer.</p></div>';
  }

  /* ---------- modal builders ---------- */
  var M = {};

  M.answer = function (text, scopeLine) {
    open({ eyebrow: 'Elle', title: text.length > 80 ? text.slice(0, 77) + '…' : text, size: 'lg', focus: false,
      body: '<div id="emAns"></div>',
      onOpen: function (card) {
        var box = q('#emAns', card);
        simulate(box, ['Searching your matters and Vault', 'Checking the Library for firm positions', 'Drafting an answer with sources'], function () { box.innerHTML = answerHtml(text, scopeLine); }, 480);
      },
      actions: [{ label: 'Continue in Assistant', primary: true, href: asstHref(text) }, { label: 'Close' }] });
  };

  M.doc = function (name, ctx) {
    var ext = (name.split('.').pop() || '').toLowerCase();
    var kind = ext === 'xlsx' ? 'spreadsheet' : ext === 'pdf' ? 'PDF' : 'document';
    open({ eyebrow: 'Document', title: name, size: 'md',
      body: '<div class="em-kv"><div><span>Type</span>' + kind + '</div><div><span>Matter</span>' + esc(ctx || 'Vault') + '</div><div><span>Indexed</span>Yes · searchable by Elle</div></div>' +
        '<h4 class="em-h">Elle’s summary</h4><p>Elle has read this ' + kind + ' and linked it to ' + esc(ctx || 'your Vault') + '. It contains 3 items that may need follow-up and 2 references to documents elsewhere in Vault.</p>' +
        '<ul class="em-list"><li>3 dated obligations extracted</li><li>2 open comments from the review team</li><li>Linked to 4 related documents</li></ul>',
      actions: [{ label: 'Ask Elle about this', primary: true, href: asstHref('Summarize ' + name + ' and list anything that needs follow-up') }, { label: 'Find in Vault', href: 'vault.html?q=' + encodeURIComponent(name.replace(/\.[a-z]+$/i, '')) }, { label: 'Close' }] });
  };

  M.preview = function (title, meta) {
    open({ eyebrow: 'Preview', title: title, size: 'md',
      body: (meta ? '<p class="em-sub">' + esc(meta) + '</p>' : '') + '<h4 class="em-h">Elle’s summary</h4><p>Elle has read the related documents and prepared a short brief on this item, with sources and suggested next steps. Open it in Assistant to explore it, or find the underlying files in Vault.</p>',
      actions: [{ label: 'Ask Elle about this', primary: true, href: asstHref('Brief me on ' + title) }, { label: 'Find in Vault', href: 'vault.html?q=' + encodeURIComponent(title) }, { label: 'Close' }] });
  };

  M.generic = function (label) {
    open({ eyebrow: 'Elle', title: label || 'Not part of this demo', size: 'sm',
      body: '<p>This link goes to a part of the full Elle experience that isn’t included in this workspace. Everything you need for the demo is in the sidebar.</p>' +
        '<div class="em-links"><a href="assistant.html">Elle Assistant</a><a href="contracts.html">Elle Contracts</a><a href="counsel.html">Elle Counsel</a><a href="matters.html">Matters</a></div>',
      actions: [{ label: 'Got it' }] });
  };

  /* --- matters --- */
  M.matter = function (id) {
    var m = byId(D.matters, id); if (!m) return;
    open({ eyebrow: pill(m.status, m.cls) + ' <span>' + esc(m.areaLabel) + ' · ' + esc(m.lead) + '</span>', title: m.name, size: 'lg',
      body: function () {
        return '<div class="em-brief"><div class="em-sub">Elle’s brief</div><p>' + esc(m.brief) + '</p></div>' +
          '<div class="em-phases">' + m.phases.map(function (p, i) { return '<div class="em-phase ' + (i < m.phase ? 'done' : i === m.phase ? 'now' : '') + '"><span></span>' + esc(p) + '</div>'; }).join('') + '</div>' +
          '<div class="em-grid2"><div><h4 class="em-h">Tasks</h4>' + m.tasks.map(function (t) { return '<div class="em-task' + (t.done ? ' done' : '') + '"><span class="em-check"></span><div><div>' + esc(t.t) + '</div><div class="em-sub">' + (t.who === 'Elle' ? '<span class="em-elle">Elle</span>' : esc(t.who)) + (t.note ? ' · ' + esc(t.note) : '') + '</div></div></div>'; }).join('') + '</div>' +
          '<div><h4 class="em-h">Risks & flags</h4>' + (m.risks.length ? m.risks.map(function (r) { return '<div class="em-risk">' + esc(r) + '</div>'; }).join('') : '<p class="em-sub">No open flags.</p>') +
          (m.agents.length ? '<h4 class="em-h" style="margin-top:16px;">Elle is working on</h4>' + m.agents.map(function (a) { return '<div class="em-agent"><div><strong>' + esc(a.name) + '</strong><span class="em-sub"> · ' + esc(a.note) + '</span></div><div class="em-progress sm"><span style="width:' + a.pct + '%"></span></div></div>'; }).join('') : '') + '</div></div>' +
          '<h4 class="em-h">Key documents</h4><div class="em-docs">' + m.docs.map(function (d) { return '<a href="#" class="em-chip" data-modal="doc:' + esc(d + '|' + m.name) + '">' + esc(d) + '</a>'; }).join('') + '</div>';
      },
      actions: [{ label: 'Open in ' + (m.href === 'contracts.html' ? 'Contracts' : 'Counsel'), primary: true, href: m.href }, { label: 'Ask Elle about this matter', href: asstHref('What changed on ' + m.name + ' since Friday?') },
        { label: 'View in Vault', href: 'vault.html?q=' + encodeURIComponent(m.client) }, { label: 'Close' }] });
  };

  M.decision = function (id) {
    var d = byId(D.decisions, id); if (!d) return;
    open({ eyebrow: 'Needs your decision', title: d.title, size: 'lg',
      body: '<p class="em-sub">' + mlink(d.matter) + '</p><h4 class="em-h">What Elle did</h4><p>' + esc(d.did) + '</p><h4 class="em-h">Why it needs you</h4><p>' + esc(d.why) + '</p>' +
        '<h4 class="em-h">Proposed change</h4><div class="em-diff"><div class="em-del">' + esc(d.before) + '</div><div class="em-ins">' + esc(d.after) + '</div></div>',
      actions: [{ label: 'Approve', primary: true, onClick: function () { D.decisions = D.decisions.filter(function (x) { return x.id !== id; }); D.handled.unshift(d); changed(); toast('Approved — Elle will apply the change and notify the team'); } },
        { label: 'Ask Elle why', href: asstHref('Why did you propose this change for ' + d.title + '?') }, { label: 'Not now' }] });
  };

  M.newMatter = function () {
    open({ eyebrow: 'New matter', title: 'Set up a matter with Elle', size: 'md',
      body: '<div id="nmForm"><label class="em-field"><span>Matter name</span><input id="nmName" type="text" placeholder="e.g. Orchid Health v. Brightline Systems"></label>' +
        '<label class="em-field"><span>Client</span><input id="nmClient" type="text" placeholder="e.g. Orchid Health"></label>' +
        '<div class="em-row2"><label class="em-field"><span>Practice area</span><select id="nmArea"><option value="litigation">Litigation</option><option value="commercial">Commercial</option><option value="regulatory">Regulatory</option><option value="ip">IP</option></select></label>' +
        '<label class="em-field"><span>Lead attorney</span><select id="nmLead"><option>Sarah Huntington</option><option>Sonia Roop</option><option>Margot Sinclair</option><option>Diane Stromwell</option><option>Enid Hoopes</option></select></label></div>' +
        '<p class="em-sub" style="margin-top:6px;">Elle will create a Vault project, run a conflicts check, apply any ethical walls, and draft the first matter brief.</p></div><div id="nmRun"></div>',
      actions: [{ label: 'Create matter', primary: true, keep: true, onClick: function (btn, card) {
        var name = q('#nmName', card).value.trim() || 'Untitled matter', client = q('#nmClient', card).value.trim() || 'New client';
        var area = q('#nmArea', card).value, lead = q('#nmLead', card).value, lab = { litigation: 'Litigation', commercial: 'Commercial', regulatory: 'Regulatory', ip: 'IP' }[area];
        var ph = area === 'commercial' ? D.matters[4].phases : area === 'regulatory' ? D.matters[3].phases : D.matters[0].phases;
        q('#nmForm', card).style.display = 'none'; btn.disabled = true;
        simulate(q('#nmRun', card), ['Creating the matter workspace', 'Running the conflicts check', 'Linking a Vault project and applying walls', 'Drafting the first matter brief'], function () {
          var nm = { id: 'm' + Date.now(), name: name, client: client, area: area, areaLabel: lab, lead: lead, status: ph[0], cls: 'is-pending', phases: ph, phase: 0, due: '—', dueLabel: 'No deadline set',
            href: area === 'commercial' ? 'contracts.html' : 'counsel.html', project: null, summary: 'New matter. Elle is setting up the workspace and drafting the first brief.',
            brief: 'Elle created this matter, ran a conflicts check (no conflicts found) and set up a Vault project. Add documents to Vault or tell Elle about the matter and the first brief will fill in.',
            risks: [], tasks: [{ t: 'Set up workspace', who: 'Elle', done: true }, { t: 'Run conflicts check', who: 'Elle', done: true }, { t: 'Confirm scope with client', who: lead, done: false }], agents: [], docs: [] };
          D.matters.unshift(nm); changed(); close(true); toast('Matter created'); M.matter(nm.id);
        }, 600); return false; } }, { label: 'Cancel' }] });
  };

  /* --- skills --- */
  function skillRow(s) { return '<li>' + esc(s) + '</li>'; }
  M.skill = function (id) {
    var s = byId(D.skills, id); if (!s) return;
    open({ eyebrow: '<span class="badge-soft">' + ({ firm: 'Firm skill', builtin: 'Built-in', shared: 'Shared with me' }[s.group]) + '</span> <span>Owner: ' + esc(s.owner) + ' · ' + s.runs + ' runs</span>', title: s.name, size: 'lg',
      body: function () { return '<p>' + esc(s.desc) + '</p><div class="em-grid2"><div><h4 class="em-h">What Elle does</h4><ol class="em-ol">' + s.steps.map(skillRow).join('') + '</ol></div>' +
        '<div><h4 class="em-h">Uses</h4><div class="em-docs">' + s.uses.map(function (u) { return '<span class="em-chip static">' + esc(u) + '</span>'; }).join('') + '</div>' +
        '<h4 class="em-h" style="margin-top:16px;">Who can run it</h4><p>' + esc(s.vis) + '</p><h4 class="em-h" style="margin-top:16px;">Runs automatically</h4><p>' + (s.auto ? esc(s.auto) : 'Manual — run it when you need it') + '</p></div></div>'; },
      actions: [{ label: 'Run this skill', primary: true, onClick: function () { setTimeout(function () { M.run(id); }, 0); }, keep: true }, { label: 'Edit', keep: true, onClick: function () { M.builder({ skill: s }); } }, { label: 'Share', keep: true, onClick: function () { M.share(id); } },
        { label: 'Duplicate', onClick: function () { var c = JSON.parse(JSON.stringify(s)); c.id = s.id + '-copy' + Date.now(); c.name = s.name + ' (copy)'; c.group = 'firm'; c.owner = 'Sarah Huntington'; c.runs = 0; D.skills.push(c); changed(); toast('Duplicated to your skills'); } }] });
  };

  M.run = function (id, opts) {
    var s = byId(D.skills, id); if (!s) return; opts = opts || {};
    open({ eyebrow: 'Run skill', title: s.name, size: 'md',
      body: '<div id="rnForm"><label class="em-field"><span>Run on</span><select id="rnScope">' + D.matters.filter(function (m) { return m.status !== 'Executed'; }).map(function (m) { return '<option value="' + m.id + '"' + (opts.matter === m.id ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + '</select></label>' +
        '<label class="em-field"><span>Documents</span><select id="rnDocs"><option>All documents in the matter</option><option>Only new documents since Friday</option><option>Choose from Vault…</option></select></label>' +
        '<p class="em-sub">Elle will follow the ' + s.steps.length + ' steps in this skill and show the result for your review. Nothing is sent or filed automatically.</p></div><div id="rnRun"></div><div id="rnResult"></div>',
      actions: [{ label: 'Run skill', primary: true, keep: true, onClick: function (btn, card) {
        if (btn.getAttribute('data-go')) { location.href = btn.getAttribute('data-go'); return false; }
        var mid = q('#rnScope', card).value, m = byId(D.matters, mid);
        q('#rnForm', card).style.display = 'none'; btn.disabled = true;
        simulate(q('#rnRun', card), s.steps, function () {
          q('#rnRun', card).style.display = 'none'; s.runs++; D.recentRuns.unshift({ skill: s.id, who: 'Sarah Huntington', what: m.name, out: s.result.split('.')[0], when: 'Just now' }); changed();
          q('#rnResult', card).innerHTML = '<div class="em-done">✓ Done</div><div class="em-brief"><div class="em-sub">Result for ' + esc(m.name) + '</div><p>' + esc(s.result) + '</p></div>';
          btn.textContent = 'Open in Assistant'; btn.disabled = false; btn.onclick = function () { location.href = asstHref(s.name + ' — ' + m.name); };
        }, 620); return false; } }, { label: 'Cancel' }] });
  };

  var STOP = /^(every|time|we|get|a|an|the|when|please|i|want|to|you|should|can|and|for|our|my|each|whenever|then|elle|check|it|that|this)$/i;
  function draftSkill(desc, existing) {
    if (existing) return { name: existing.name, steps: existing.steps.slice(), trigger: existing.auto ? 'doc' : 'manual', out: 'Memo' };
    var words = desc.replace(/[^\w\s'-]/g, ' ').split(/\s+/).filter(function (w) { return w && !STOP.test(w); }).slice(0, 4);
    var name = words.length ? words.map(function (w) { return w[0].toUpperCase() + w.slice(1).toLowerCase(); }).join(' ') : 'New skill';
    var parts = desc.split(/[.;]|,|\bthen\b|\band then\b/i).map(function (p) { return p.trim(); }).filter(function (p) { return p.length > 8; }).slice(0, 4)
      .map(function (p) { return p[0].toUpperCase() + p.slice(1); });
    if (!parts.length || !/^read/i.test(parts[0])) parts.unshift('Read the inputs and identify what’s needed');
    if (parts.length < 3) parts.push('Apply firm positions from the Library');
    parts.push('Flag anything that needs your review');
    var trig = /nda|added|new document|lands|uploaded/i.test(desc) ? 'doc' : /week|daily|every morning|monday/i.test(desc) ? 'weekly' : 'manual';
    return { name: name, steps: parts.slice(0, 6), trigger: trig, out: /table|grid/i.test(desc) ? 'Table' : /redline/i.test(desc) ? 'Redline' : 'Memo' };
  }
  M.builder = function (opts) {
    opts = opts || {}; var existing = opts.skill, state = { desc: opts.prompt || '', draft: null };
    function stage1() {
      return '<label class="em-field"><span>Describe what Elle should do</span><textarea id="bdDesc" rows="4" placeholder="e.g. Every time we get an NDA, check it against our playbook and flag anything non-standard. Then draft fallback language.">' + esc(state.desc) + '</textarea></label>' +
        '<p class="em-sub">Write it the way you’d brief a colleague. Elle turns it into steps you can edit, test and share.</p>';
    }
    function stage2() {
      var d = state.draft;
      return '<label class="em-field"><span>Name</span><input id="bdName" type="text" value="' + esc(d.name) + '"></label>' +
        '<div class="em-field"><span>Steps Elle will follow</span><ol class="em-ol editable" id="bdSteps">' + d.steps.map(function (s, i) { return '<li><input type="text" value="' + esc(s) + '" data-i="' + i + '"></li>'; }).join('') + '</ol><button type="button" class="em-linkbtn" id="bdAdd">+ Add a step</button></div>' +
        '<div class="em-row2"><label class="em-field"><span>When it runs</span><select id="bdTrig"><option value="manual"' + (d.trigger === 'manual' ? ' selected' : '') + '>When I run it</option><option value="doc"' + (d.trigger === 'doc' ? ' selected' : '') + '>When a document is added to Vault</option><option value="weekly"' + (d.trigger === 'weekly' ? ' selected' : '') + '>Every Monday morning</option><option value="phase">When a matter changes phase</option></select></label>' +
        '<label class="em-field"><span>Who can run it</span><select id="bdVis"><option>Only me</option><option selected>My practice group</option><option>Whole firm</option></select></label></div><div id="bdTest"></div>';
    }
    open({ eyebrow: existing ? 'Edit skill' : 'Create a skill', title: existing ? existing.name : 'Build a skill with Elle', size: 'lg',
      body: function () { return state.draft ? stage2() : stage1(); },
      onOpen: function (card) {
        if (state.draft) {
          q('#bdAdd', card).addEventListener('click', function () { syncSteps(card); state.draft.steps.push('New step'); refresh(); });
        }
      },
      actions: function () {
        if (!state.draft) return [{ label: existing ? 'Continue' : 'Build with Elle', primary: true, keep: true, onClick: function (btn, card) {
          state.desc = q('#bdDesc', card).value.trim();
          if (!state.desc && !existing) { toast('Describe the workflow first'); return false; }
          var box = q('.em-body', card); box.innerHTML = '<div id="bdRun"></div>'; btn.disabled = true;
          simulate(q('#bdRun', card), ['Understanding the workflow', 'Breaking it into steps', 'Choosing sources from Vault and Library'], function () { state.draft = draftSkill(state.desc, existing); refresh(); }, 520); return false; } }, { label: 'Cancel' }];
        return [{ label: 'Save skill', primary: true, onClick: function (btn, card) {
          syncSteps(card); var d = state.draft, name = q('#bdName', card).value.trim() || d.name, trig = q('#bdTrig', card).value, vis = q('#bdVis', card).value;
          var auto = { manual: null, doc: 'When a document is added to Vault', weekly: 'Every Monday morning', phase: 'When a matter changes phase' }[trig];
          if (existing) { existing.name = name; existing.steps = d.steps; existing.auto = auto; existing.vis = vis; toast('Skill updated'); }
          else { D.skills.unshift({ id: 'sk' + Date.now(), name: name, group: 'firm', owner: 'Sarah Huntington', runs: 0, on: true, auto: auto, vis: vis, desc: state.desc.length > 120 ? state.desc.slice(0, 117) + '…' : state.desc, steps: d.steps, uses: ['Vault', 'Library'], result: 'Completed all ' + d.steps.length + ' steps. 1 item needs your review.' }); toast('Skill saved — ' + name); }
          changed(); } },
          { label: 'Test run', keep: true, onClick: function (btn, card) { syncSteps(card); var box = q('#bdTest', card); box.innerHTML = ''; simulate(box, state.draft.steps, function () { box.innerHTML += '<div class="em-done">✓ Test run complete</div><div class="em-brief"><p>On a sample matter, Elle completed ' + state.draft.steps.length + ' steps and flagged 1 item for review. No documents were changed.</p></div>'; }, 420); return false; } },
          { label: 'Cancel' }];
      } });
    function syncSteps(card) { var ins = qa('#bdSteps input', card); if (ins.length) state.draft.steps = ins.map(function (i) { return i.value.trim(); }).filter(Boolean); var n = q('#bdName', card); if (n) state.draft.name = n.value; }
  };

  M.share = function (id) {
    var s = byId(D.skills, id); if (!s) return;
    open({ eyebrow: 'Share skill', title: s.name, size: 'sm',
      body: ['Commercial', 'Litigation', 'IP', 'Regulatory', 'Whole firm'].map(function (g, i) { return '<label class="em-check-row"><input type="checkbox"' + (i < 1 ? ' checked' : '') + '> ' + g + '</label>'; }).join('') +
        '<label class="em-field" style="margin-top:12px;"><span>Permission</span><select><option>Can run</option><option>Can run and edit</option></select></label>',
      actions: [{ label: 'Share', primary: true, onClick: function () { toast('Shared — your colleagues will be notified'); } }, { label: 'Cancel' }] });
  };

  M.templates = function () {
    open({ eyebrow: 'Skills', title: 'Start from a template', size: 'lg',
      body: '<div class="em-cards">' + D.skillTemplates.map(function (t, i) { return '<div class="em-card-item"><div class="em-card-title">' + esc(t.name) + '</div><p class="em-sub">' + esc(t.desc) + '</p><button type="button" class="btn" data-tpl="' + i + '">Add to my skills</button></div>'; }).join('') + '</div>',
      onOpen: function (card) { qa('[data-tpl]', card).forEach(function (b) { b.addEventListener('click', function () { var t = D.skillTemplates[+b.getAttribute('data-tpl')];
        D.skills.unshift({ id: 'sk' + Date.now(), name: t.name, group: 'firm', owner: 'Sarah Huntington', runs: 0, on: true, auto: null, vis: 'My practice group', desc: t.desc, steps: ['Read the inputs', 'Apply firm knowledge from the Library', 'Draft the output with citations', 'Flag anything that needs your review'], uses: ['Vault', 'Library'], result: 'Completed all 4 steps. 1 item needs your review.' });
        b.textContent = 'Added ✓'; b.disabled = true; changed(); toast('Added — ' + t.name); }); }); },
      actions: [{ label: 'Done' }] });
  };

  /* --- vault --- */
  function gridFor(rv) {
    if (rv.grid) return rv.grid;
    var docs = D.DOC_POOLS[rv.project] || D.DOC_POOLS.p5, g = { cols: rv.columns.slice(), rows: [] };
    for (var r = 0; r < rv.rows; r++) {
      var row = { doc: docs[r % docs.length][0], party: docs[r % docs.length][1], cells: [] };
      g.cols.forEach(function (c, ci) { var pool = D.COLUMN_POOLS[c] || ['Present', 'Not found', 'See §' + (ci + 3), 'Ambiguous', 'Present']; var v = pool[(r + ci) % pool.length];
        row.cells.push({ v: v, page: r * 3 + ci + 2, sec: '§' + (2 + r + ci * 2) }); });
      g.rows.push(row);
    }
    rv.grid = g; return g;
  }
  M.review = function (id) {
    var rv = byId(D.reviews, id); if (!rv) return; var g = gridFor(rv);
    open({ eyebrow: 'Review · ' + rv.count + ' documents · ' + esc(byId(D.projects, rv.project).name), title: rv.name, size: 'xl',
      body: function () { g = gridFor(rv);
        return '<p class="em-sub">Each row is a document and each column is a question. Select any cell to see exactly where Elle found the answer.</p><div class="em-gridwrap"><table class="tabular-review em-table"><thead><tr><th>Document</th>' + g.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          g.rows.map(function (r, ri) { return '<tr><td><div class="cell-strong">' + esc(r.doc) + '</div><div class="em-sub">' + esc(r.party) + '</div></td>' + r.cells.map(function (c, ci) { return '<td><button type="button" class="em-cell" data-cell="' + ri + ',' + ci + '">' + esc(c.v) + '</button></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div><p class="em-sub" style="margin-top:10px;">Showing ' + g.rows.length + ' of ' + rv.count + ' documents.</p>'; },
      onOpen: function (card) { qa('[data-cell]', card).forEach(function (b) { b.addEventListener('click', function () { var p = b.getAttribute('data-cell').split(','), r = g.rows[+p[0]], c = r.cells[+p[1]];
        open({ eyebrow: 'Source', title: r.doc + ' — ' + g.cols[+p[1]], size: 'md',
          body: '<div class="em-kv"><div><span>Answer</span>' + esc(c.v) + '</div><div><span>Location</span>Page ' + c.page + ', ' + c.sec + '</div><div><span>Counterparty</span>' + esc(r.party) + '</div></div><h4 class="em-h">Exact text</h4><blockquote class="em-quote">… ' + c.sec + '. The parties agree that, with respect to ' + esc(g.cols[+p[1]].toLowerCase()) + ': <mark>' + esc(c.v) + '</mark>. …</blockquote>',
          actions: [{ label: 'Open document', primary: true, onClick: function () { setTimeout(function () { M.doc(r.doc + '.pdf', r.party); }, 0); } }, { label: 'Back' }] }); }); }); },
      actions: [{ label: 'Add a question', primary: true, keep: true, onClick: function () { M.addColumn(rv); } }, { label: 'Export to Excel', onClick: function () { toast('Exported — ' + rv.name + '.xlsx'); } }, { label: 'Close' }] });
  };
  M.addColumn = function (rv) {
    open({ eyebrow: 'Add a question', title: 'What should Elle look for?', size: 'sm',
      body: '<label class="em-field"><span>Question</span><input id="acQ" type="text" placeholder="e.g. Auto-renewal"></label><div class="em-docs">' + ['Governing law', 'Payment terms', 'Auto-renewal', 'Confidentiality term'].filter(function (c) { return rv.columns.indexOf(c) < 0; }).map(function (c) { return '<button type="button" class="em-chip" data-pre="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div><div id="acRun"></div>',
      onOpen: function (card) { qa('[data-pre]', card).forEach(function (b) { b.addEventListener('click', function () { q('#acQ', card).value = b.getAttribute('data-pre'); }); }); },
      actions: [{ label: 'Ask Elle', primary: true, keep: true, onClick: function (btn, card) { var name = q('#acQ', card).value.trim(); if (!name) { toast('Enter a question first'); return false; }
        btn.disabled = true; simulate(q('#acRun', card), ['Reading ' + rv.count + ' documents', 'Extracting “' + name + '”', 'Adding citations'], function () { rv.columns.push(name); var g = gridFor(rv); g.cols.push(name); var ci = g.cols.length - 1;
          g.rows.forEach(function (r, ri) { var pool = D.COLUMN_POOLS[name] || ['Present', 'Not found', 'Ambiguous', 'Present', 'Present']; r.cells.push({ v: pool[(ri + ci) % pool.length], page: ri * 3 + ci + 2, sec: '§' + (2 + ri + ci * 2) }); });
          close(); refresh(); toast('Added — ' + name); }, 480); return false; } }, { label: 'Cancel' }] });
  };
  M.newReview = function (projectId) {
    var cols = {};
    open({ eyebrow: 'New review', title: 'Review documents with Elle', size: 'md',
      body: '<div id="nrForm"><label class="em-field"><span>Documents</span><select id="nrProj">' + D.projects.filter(function (p) { return p.id !== 'p7'; }).map(function (p) { return '<option value="' + p.id + '"' + (p.id === projectId ? ' selected' : '') + '>' + esc(p.name) + ' (' + p.docs.toLocaleString() + ')</option>'; }).join('') + '</select></label>' +
        '<div class="em-field"><span>Questions to answer for every document</span><div class="em-docs" id="nrCols">' + Object.keys(D.COLUMN_POOLS).map(function (c) { return '<button type="button" class="em-chip" data-col="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div></div></div><div id="nrRun"></div>',
      onOpen: function (card) { qa('[data-col]', card).forEach(function (b) { b.addEventListener('click', function () { var c = b.getAttribute('data-col'); cols[c] = !cols[c]; b.classList.toggle('on', cols[c]); }); }); },
      actions: [{ label: 'Run review', primary: true, keep: true, onClick: function (btn, card) { var sel = Object.keys(cols).filter(function (c) { return cols[c]; }); if (!sel.length) { toast('Pick at least one question'); return false; }
        var pid = q('#nrProj', card).value, p = byId(D.projects, pid); q('#nrForm', card).style.display = 'none'; btn.disabled = true;
        simulate(q('#nrRun', card), ['Reading ' + Math.min(p.docs, 500).toLocaleString() + '+ documents', 'Extracting ' + sel.length + ' questions per document', 'Linking every answer to its source'], function () {
          var rv = { id: 'r' + Date.now(), name: sel.slice(0, 2).join(' & ') + (sel.length > 2 ? ' +' + (sel.length - 2) : ''), project: pid, count: Math.min(p.docs, 120), updated: 'Just now', columns: sel, rows: 5 };
          D.reviews.unshift(rv); changed(); close(true); toast('Review ready'); M.review(rv.id); }, 560); return false; } }, { label: 'Cancel' }] });
  };
  M.project = function (id) {
    var p = byId(D.projects, id); if (!p) return;
    open({ eyebrow: (p.wall ? '<span class="lock-note">' + p.wall + '</span> ' : '') + '<span>' + p.docs.toLocaleString() + ' documents · ' + (p.indexed < 100 ? 'indexing ' + p.indexed + '%' : 'fully indexed') + '</span>', title: p.name, size: 'lg',
      body: function () { var rvs = D.reviews.filter(function (r) { return r.project === id; });
        return '<div class="em-brief"><div class="em-sub">What’s in this project</div><p>' + esc(p.summary) + '</p></div>' +
          (p.indexed < 100 ? '<div class="em-agent"><div><strong>Indexing</strong><span class="em-sub"> · ' + p.indexed + '% of files read</span></div><div class="em-progress sm"><span style="width:' + p.indexed + '%"></span></div></div>' : '') +
          (p.wall ? '<div class="em-risk">This project is behind an ' + (p.wall === 'Ethical wall' ? 'ethical wall' : 'access restriction') + '. Searches and answers only include it for people with access.</div>' : '') +
          '<div class="em-grid2"><div><h4 class="em-h">Mix</h4>' + p.types.map(function (t) { return '<div class="em-bar"><span>' + esc(t[0]) + '</span><div class="em-progress sm"><span style="width:' + t[1] + '%"></span></div><b>' + t[1] + '%</b></div>'; }).join('') + '</div>' +
          '<div><h4 class="em-h">Key parties</h4><div class="em-docs">' + p.parties.map(function (x) { return '<span class="em-chip static">' + esc(x) + '</span>'; }).join('') + '</div><h4 class="em-h" style="margin-top:16px;">Date range</h4><p>' + esc(p.range) + '</p></div></div>' +
          '<h4 class="em-h">Recent files</h4>' + p.recent.map(function (r) { return '<a href="#" class="em-row" data-modal="doc:' + esc(r[0] + '|' + p.name) + '"><span>' + esc(r[0]) + '</span><span class="em-sub">' + esc(r[1]) + '</span></a>'; }).join('') +
          (rvs.length ? '<h4 class="em-h">Reviews</h4>' + rvs.map(function (r) { return '<a href="#" class="em-row" data-modal="review:' + r.id + '"><span>' + esc(r.name) + '</span><span class="em-sub">' + r.count + ' documents</span></a>'; }).join('') : ''); },
      actions: function () { var a = [{ label: 'Ask this project', primary: true, href: asstHref('Summarize the key issues in ' + p.name) }, { label: 'Start a review', keep: true, onClick: function () { M.newReview(id); } }, { label: 'Upload here', keep: true, onClick: function () { M.upload(id); } }];
        if (p.matter) a.push({ label: 'Open matter', keep: true, onClick: function () { close(true); M.matter(p.matter); } }); a.push({ label: 'Close' }); return a; } });
  };
  M.upload = function (projectId) {
    var picked = [];
    var samples = [['Reese_Production_Vol5.zip', 1126], ['Board_Minutes_2024.pdf', 14], ['Engagement_Letter_signed.pdf', 6]];
    open({ eyebrow: 'Vault', title: 'Add documents', size: 'md',
      body: '<div id="upForm"><div class="em-drop"><strong>Drag files here</strong><span class="em-sub">or choose sample files for this demo</span></div><div class="em-docs" id="upSamples">' + samples.map(function (s, i) { return '<button type="button" class="em-chip" data-s="' + i + '">' + esc(s[0]) + '</button>'; }).join('') + '</div>' +
        '<label class="em-field" style="margin-top:14px;"><span>Add to project</span><select id="upProj">' + D.projects.filter(function (p) { return p.id !== 'p7' && p.id !== 'p6'; }).map(function (p) { return '<option value="' + p.id + '"' + (p.id === projectId ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label></div><div id="upRun"></div>',
      onOpen: function (card) { qa('[data-s]', card).forEach(function (b) { b.addEventListener('click', function () { var i = +b.getAttribute('data-s'); var at = picked.indexOf(i); if (at < 0) picked.push(i); else picked.splice(at, 1); b.classList.toggle('on', at < 0); }); }); },
      actions: [{ label: 'Upload & index', primary: true, keep: true, onClick: function (btn, card) { if (!picked.length) { toast('Choose at least one file'); return false; }
        var n = picked.reduce(function (a, i) { return a + samples[i][1]; }, 0), p = byId(D.projects, q('#upProj', card).value); q('#upForm', card).style.display = 'none'; btn.disabled = true;
        simulate(q('#upRun', card), ['Uploading ' + picked.length + ' file' + (picked.length > 1 ? 's' : ''), 'Reading and OCR', 'Classifying and linking to the matter', 'Applying ethical walls', 'Indexing for Elle'], function () { p.docs += n; p.updated = 'Just now'; changed(); close(true); toast(n.toLocaleString() + ' document' + (n > 1 ? 's' : '') + ' added to ' + p.name); }, 560); return false; } }, { label: 'Cancel' }] });
  };
  M.walls = function () {
    open({ eyebrow: 'Security', title: 'Ethical walls', size: 'md',
      body: '<p class="em-sub">Walls screen people from matters. Elle respects them in every search, answer and skill run.</p>' + D.walls.map(function (w) { return '<div class="em-wall"><div class="cell-strong">' + esc(w.name) + '</div><div class="em-sub">Screened: ' + esc(w.screened.join(', ')) + '</div><div class="em-sub">' + esc(w.reason) + ' · since ' + esc(w.since) + '</div></div>'; }).join(''),
      actions: [{ label: 'Request an exception', onClick: function () { toast('Request sent to the General Counsel'); } }, { label: 'Close' }] });
  };
  M.audit = function () {
    open({ eyebrow: 'Security', title: 'Audit log', size: 'lg',
      body: '<p class="em-sub">Every view, download, share and Elle action is recorded and can be exported.</p><div class="em-gridwrap"><table class="tabular-review em-table"><thead><tr><th>Who</th><th>Action</th><th>Item</th><th>When</th></tr></thead><tbody>' +
        D.auditEvents.map(function (e) { return '<tr><td>' + esc(e[0]) + '</td><td>' + esc(e[1]) + '</td><td>' + esc(e[2]) + '</td><td class="cell-muted">' + esc(e[3]) + '</td></tr>'; }).join('') + '</tbody></table></div>',
      actions: [{ label: 'Export log', primary: true, onClick: function () { toast('Audit log exported (CSV)'); } }, { label: 'Close' }] });
  };
  M.encryption = function () {
    open({ eyebrow: 'Security', title: 'Encryption & data residency', size: 'md',
      body: '<div class="em-kv"><div><span>At rest</span>AES-256</div><div><span>In transit</span>TLS 1.3</div><div><span>Region</span>United States</div></div><p>Your documents stay in your selected region. Elle reads them to answer your questions but never uses your data to train models, and nothing is retained after a request completes beyond what Vault stores for you.</p>',
      actions: [{ label: 'Close' }] });
  };
  M.connectors = function () {
    open({ eyebrow: 'Vault', title: 'Connected sources', size: 'md',
      body: function () { return '<p class="em-sub">Connect the systems your matters already live in. Walls and matter names stay in sync.</p>' + D.connectors.map(function (c, i) { return '<div class="em-toggle-row"><div><div class="cell-strong">' + esc(c.name) + '</div><div class="em-sub">' + esc(c.note) + '</div></div><button class="switch" role="switch" aria-checked="' + c.on + '" data-conn="' + i + '" aria-label="' + esc(c.name) + '"></button></div>'; }).join(''); },
      onOpen: function (card) { qa('[data-conn]', card).forEach(function (b) { b.addEventListener('click', function () { var c = D.connectors[+b.getAttribute('data-conn')]; c.on = !c.on; b.setAttribute('aria-checked', c.on); toast((c.on ? 'Connected — ' : 'Disconnected — ') + c.name); }); }); },
      actions: [{ label: 'Done' }] });
  };

  /* --- library --- */
  M.resource = function (id) {
    var r = byId(D.resources, id); if (!r) return;
    open({ eyebrow: '<span class="badge-soft">' + esc(r.typeLabel) + '</span> ' + (r.status === 'Needs review' ? pill('Needs review', 'is-review') : pill('Current', 'is-active')), title: r.title, size: 'lg',
      body: function () { return '<div class="em-kv"><div><span>Owner</span>' + esc(r.owner) + '</div><div><span>Updated</span>' + esc(r.updated) + '</div><div><span>Practice area</span>' + esc(r.area) + '</div><div><span>Jurisdiction</span>' + esc(r.jur) + '</div><div><span>Cited by Elle</span>' + r.cited + ' times</div>' + (r.rules ? '<div><span>Rules</span>' + r.rules + '</div>' : '') + '</div>' +
        '<h4 class="em-h">Preview</h4><blockquote class="em-quote serif">' + esc(r.excerpt) + '</blockquote>' +
        (r.used.length ? '<h4 class="em-h">Used in</h4><div class="em-docs">' + r.used.map(function (m) { var mm = byId(D.matters, m); return '<a href="#" class="em-chip" data-modal="matter:' + m + '">' + esc(mm.name) + '</a>'; }).join('') + '</div>' : ''); },
      actions: function () { var a = [{ label: 'Ask Elle about this', primary: true, href: asstHref('Explain our position in "' + r.title + '" and where it has been applied') }];
        if (r.type === 'playbook') a.push({ label: 'Run against a contract', keep: true, onClick: function () { M.playbookRun(id); } }); else a.push({ label: 'Use in a draft', keep: true, onClick: function () { close(true); M.run('clausedraft'); } });
        if (r.status === 'Needs review') a.push({ label: 'Mark as reviewed', onClick: function () { r.status = 'Current'; r.updated = 'Today'; changed(); toast('Marked as reviewed'); } });
        a.push({ label: 'Copy link', onClick: function () { try { navigator.clipboard.writeText(location.origin + location.pathname + '?r=' + r.id); } catch (e) {} toast('Link copied'); } }); a.push({ label: 'Close' }); return a; } });
  };
  M.playbookRun = function (id) {
    var r = byId(D.resources, id); if (!r) return;
    var contracts = ['MSA Renewal — Chutney Beauty Supply', 'Credit Agreement — Bruiser Capital', 'Licensing Agreement — Windham Legal Group', 'NDA — Delta Biosciences'];
    open({ eyebrow: 'Playbook', title: 'Run “' + r.title + '”', size: 'md',
      body: '<div id="pbForm"><label class="em-field"><span>Check this agreement</span><select id="pbC">' + contracts.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select></label><p class="em-sub">Elle will compare each clause to the ' + (r.rules || 8) + ' rules in this playbook and propose fallback language where needed.</p></div><div id="pbRun"></div><div id="pbRes"></div>',
      actions: [{ label: 'Run playbook', primary: true, keep: true, onClick: function (btn, card) { if (btn.getAttribute('data-go')) { location.href = btn.getAttribute('data-go'); return false; } var c = q('#pbC', card).value; q('#pbForm', card).style.display = 'none'; btn.disabled = true;
        simulate(q('#pbRun', card), ['Reading ' + c, 'Checking ' + (r.rules || 8) + ' rules', 'Drafting fallbacks'], function () { q('#pbRun', card).style.display = 'none';
          q('#pbRes', card).innerHTML = '<div class="em-done">✓ Done</div><div class="em-gridwrap"><table class="tabular-review em-table"><thead><tr><th>Rule</th><th>Finding</th></tr></thead><tbody><tr><td>Mutual obligations</td><td>' + pill('Compliant', 'is-active') + '</td></tr><tr><td>Cap at standard multiple</td><td>' + pill('Deviation — 2× in draft', 'is-review') + '</td></tr><tr><td>Required carve-outs</td><td>' + pill('Compliant', 'is-active') + '</td></tr><tr><td>Term and termination</td><td>' + pill('Compliant', 'is-active') + '</td></tr></tbody></table></div><p class="em-sub" style="margin-top:10px;">1 deviation found. Approved fallback language is ready to insert.</p>';
          btn.textContent = 'Open in Contracts'; btn.disabled = false; btn.setAttribute('data-go', 'contracts.html'); }, 560); return false; } }, { label: 'Cancel' }] });
  };
  M.suggestion = function (id) {
    var s = byId(D.librarySuggestions, id); if (!s) return;
    open({ eyebrow: 'Elle suggests adding', title: s.title, size: 'md',
      body: '<p class="em-sub">From ' + esc(s.source) + '</p><h4 class="em-h">Why Elle suggests it</h4><p>' + esc(s.why) + '</p>' + (s.before ? '<h4 class="em-h">Proposed update to ' + esc(s.target) + '</h4><div class="em-diff"><div class="em-del">' + esc(s.before) + '</div><div class="em-ins">' + esc(s.after) + '</div></div>' : '<p class="em-sub">Will be added to: ' + esc(s.target) + '</p>'),
      actions: [{ label: s.before ? 'Update the Library' : 'Add to Library', primary: true, onClick: function () { D.librarySuggestions = D.librarySuggestions.filter(function (x) { return x.id !== id; });
        if (!s.before) D.resources.unshift({ id: 'rs' + Date.now(), title: s.title.replace(/ from .*$/, ''), type: s.kind, typeLabel: s.kind[0].toUpperCase() + s.kind.slice(1), area: 'Litigation', updated: 'Today', cited: 0, owner: 'Sarah Huntington', status: 'Current', jur: 'US', excerpt: 'Added from ' + s.source + '. Elle will start citing it in relevant answers.', used: [] });
        else { var t = byId(D.resources, 'indemnification'); if (t) { t.status = 'Current'; t.updated = 'Today'; } }
        changed(); toast('Library updated'); } },
        { label: 'Dismiss', onClick: function () { D.librarySuggestions = D.librarySuggestions.filter(function (x) { return x.id !== id; }); changed(); toast('Dismissed'); } }, { label: 'Not now' }] });
  };
  M.addToLibrary = function () {
    open({ eyebrow: 'Library', title: 'Add to the Library', size: 'md',
      body: '<div id="alForm"><label class="em-field"><span>Title</span><input id="alT" type="text" placeholder="e.g. Settlement agreement — standard terms"></label>' +
        '<div class="em-field"><span>From</span><div class="em-docs" id="alSrc"><button type="button" class="em-chip on" data-src="Upload">Upload a file</button><button type="button" class="em-chip" data-src="A matter">A matter</button><button type="button" class="em-chip" data-src="A link">A link</button></div></div>' +
        '<p class="em-sub">Elle will read it, classify it, tag the practice area and check whether it conflicts with an existing position.</p></div><div id="alRun"></div>',
      onOpen: function (card) { qa('[data-src]', card).forEach(function (b) { b.addEventListener('click', function () { qa('[data-src]', card).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); }); }); },
      actions: [{ label: 'Add to Library', primary: true, keep: true, onClick: function (btn, card) { var t = q('#alT', card).value.trim() || 'Untitled resource'; q('#alForm', card).style.display = 'none'; btn.disabled = true;
        simulate(q('#alRun', card), ['Reading the document', 'Classifying the type', 'Tagging practice area and jurisdiction', 'Checking for conflicts with existing positions'], function () {
          D.resources.unshift({ id: 'rs' + Date.now(), title: t, type: 'precedent', typeLabel: 'Precedent', area: 'Commercial', updated: 'Today', cited: 0, owner: 'Sarah Huntington', status: 'Current', jur: 'US', excerpt: 'Added to the Library today. Elle classified it as a precedent and found no conflicts with existing positions.', used: [] });
          changed(); close(true); toast('Added — ' + t); }, 540); return false; } }, { label: 'Cancel' }] });
  };
  M.sources = function () {
    open({ eyebrow: 'Library', title: 'Knowledge sources', size: 'md',
      body: function () { return '<p class="em-sub">Elle cites these sources in every answer. Turn a source off to remove it from searches.</p>' + D.sources.map(function (c, i) { return '<div class="em-toggle-row"><div><div class="cell-strong">' + esc(c.name) + '</div><div class="em-sub">' + esc(c.note) + '</div></div><button class="switch" role="switch" aria-checked="' + c.on + '" data-src="' + i + '" aria-label="' + esc(c.name) + '"></button></div>'; }).join(''); },
      onOpen: function (card) { qa('[data-src]', card).forEach(function (b) { b.addEventListener('click', function () { var c = D.sources[+b.getAttribute('data-src')]; c.on = !c.on; b.setAttribute('aria-checked', c.on); changed(); toast((c.on ? 'On — ' : 'Off — ') + c.name); }); }); },
      actions: [{ label: 'Done' }] });
  };

  /* --- shared chrome: search, notifications, profile, composer tools --- */
  M.palette = function () {
    var items = [];
    D.pages.forEach(function (p) { items.push({ label: p.label, sub: 'Go to', go: function () { location.href = p.href; } }); });
    D.matters.forEach(function (m) { items.push({ label: m.name, sub: 'Matter · ' + m.lead, go: function () { M.matter(m.id); } }); });
    D.projects.forEach(function (p) { items.push({ label: p.name, sub: 'Vault project', go: function () { M.project(p.id); } }); });
    D.skills.forEach(function (s) { items.push({ label: s.name, sub: 'Skill', go: function () { M.skill(s.id); } }); });
    D.resources.forEach(function (r) { items.push({ label: r.title, sub: 'Library · ' + r.typeLabel, go: function () { M.resource(r.id); } }); });
    open({ eyebrow: 'Search', title: 'Search or ask Elle', size: 'md',
      body: '<input id="pqIn" class="em-search" type="search" placeholder="Search matters, documents, skills… or ask a question" autocomplete="off"><div id="pqOut" class="em-results"></div>',
      onOpen: function (card) {
        var inp = q('#pqIn', card), out = q('#pqOut', card), sel = 0, shown = [];
        function paint() { var t = inp.value.trim().toLowerCase(); shown = [];
          if (t) shown.push({ label: 'Ask Elle: “' + inp.value.trim() + '”', sub: 'Assistant', go: function () { location.href = asstHref(inp.value.trim()); } });
          items.forEach(function (i) { if (!t || (i.label + ' ' + i.sub).toLowerCase().indexOf(t) > -1) shown.push(i); }); shown = shown.slice(0, 9); if (sel >= shown.length) sel = 0;
          out.innerHTML = shown.length ? shown.map(function (s, i) { return '<button type="button" class="em-result' + (i === sel ? ' sel' : '') + '" data-i="' + i + '"><span>' + esc(s.label) + '</span><span class="em-sub">' + esc(s.sub) + '</span></button>'; }).join('') : '<p class="em-sub" style="padding:12px;">Nothing found. Press Enter to ask Elle.</p>';
          qa('.em-result', out).forEach(function (b) { b.addEventListener('click', function () { pick(+b.getAttribute('data-i')); }); }); }
        function pick(i) { var s = shown[i]; if (!s) { if (inp.value.trim()) location.href = asstHref(inp.value.trim()); return; } close(true); s.go(); }
        inp.addEventListener('input', function () { sel = 0; paint(); });
        inp.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, shown.length - 1); paint(); } else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); paint(); } else if (e.key === 'Enter') { e.preventDefault(); pick(sel); } });
        paint(); } });
  };
  M.notifications = function () {
    open({ eyebrow: 'Notifications', title: 'What’s new', size: 'md',
      body: D.notifications.map(function (n) { return '<a href="' + (n.href || '#') + '" class="em-row note" ' + (n.matter ? 'data-modal="matter:' + n.matter + '"' : '') + '><span>' + esc(n.text) + '</span><span class="em-sub">' + esc(n.when) + '</span></a>'; }).join(''),
      actions: [{ label: 'Mark all as read', primary: true, onClick: function () { qa('.icon-btn-sm[title="Notifications"] span').forEach(function (s) { s.style.display = 'none'; }); toast('All caught up'); } }, { label: 'Close' }] });
  };
  M.profile = function () {
    open({ eyebrow: 'Account', title: 'Sarah Huntington', size: 'sm',
      body: '<p class="em-sub">Partner · Litigation and IP</p><div class="em-menu"><button type="button" class="em-row" id="pfTheme"><span>Appearance</span><span class="em-sub" id="pfThemeV">' + (document.documentElement.classList.contains('dark') ? 'Dark' : 'Light') + '</span></button>' +
        '<button type="button" class="em-row" id="pfSet"><span>Elle preferences</span><span class="em-sub">Tone, citations, jurisdiction</span></button>' +
        '<a class="em-row" href="#" data-modal="encryption"><span>Security & data</span><span class="em-sub">Never used to train models</span></a>' +
        '<button type="button" class="em-row" id="pfOut"><span>Sign out</span></button></div>',
      onOpen: function (card) {
        q('#pfTheme', card).addEventListener('click', function () { var t = q('#themeToggle'); if (t) t.click(); q('#pfThemeV', card).textContent = document.documentElement.classList.contains('dark') ? 'Dark' : 'Light'; });
        q('#pfSet', card).addEventListener('click', function () { M.customize(); });
        q('#pfOut', card).addEventListener('click', function () { toast('This is a shared demo workspace — sign-out is turned off'); }); },
      actions: [{ label: 'Close' }] });
  };
  M.customize = function () {
    open({ eyebrow: 'Elle', title: 'Customize Elle', size: 'sm',
      body: '<label class="em-field"><span>Tone</span><select><option>Formal — client-ready</option><option selected>Concise — internal</option><option>Plain language</option></select></label><label class="em-field"><span>Default jurisdiction</span><select><option>US federal</option><option>New York</option><option>Delaware</option><option>California</option></select></label>' +
        '<label class="em-check-row"><input type="checkbox" checked> Always cite sources</label><label class="em-check-row"><input type="checkbox" checked> Flag anything that needs partner review</label>',
      actions: [{ label: 'Save', primary: true, onClick: function () { toast('Preferences saved'); } }, { label: 'Cancel' }] });
  };
  M.sourcesPicker = function () {
    open({ eyebrow: 'Ask Elle', title: 'Files and sources', size: 'md',
      body: function () { return '<p class="em-sub">Choose what Elle can use for this question.</p>' + [['Vault — all projects you can access', true], ['Library — playbooks, precedents and clauses', true], ['Case law and statutes', true], ['Web search', false]].map(function (s, i) { return '<div class="em-toggle-row"><div class="cell-strong">' + esc(s[0]) + '</div><button class="switch" role="switch" aria-checked="' + s[1] + '" data-s="' + i + '"></button></div>'; }).join('') +
        '<h4 class="em-h">Attach a file</h4><div class="em-drop"><strong>Drag a file here</strong><span class="em-sub">or pick from Vault</span></div>'; },
      onOpen: function (card) { qa('[data-s]', card).forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'); }); }); },
      actions: [{ label: 'Use these sources', primary: true, onClick: function () { toast('Sources updated for this question'); } }, { label: 'Cancel' }] });
  };
  M.prompts = function () {
    var list = ['Summarize the discovery responses and flag anything inconsistent', 'Draft a client alert on the new disclosure ruling', 'What are the key dates across my matters this month?', 'Compare this agreement to our playbook and list deviations', 'Build a chronology for Bruiser Capital v. Reese Inc.'];
    open({ eyebrow: 'Ask Elle', title: 'Prompt library', size: 'md',
      body: list.map(function (p, i) { return '<button type="button" class="em-row" data-p="' + i + '"><span>' + esc(p) + '</span></button>'; }).join(''),
      onOpen: function (card) { qa('[data-p]', card).forEach(function (b) { b.addEventListener('click', function () { var ta = q('.ask-composer-textarea'); if (ta) { ta.value = list[+b.getAttribute('data-p')]; } close(true); if (ta) ta.focus(); }); }); },
      actions: [{ label: 'Close' }] });
  };
  M.digest = function () {
    var body = q('.digest-body'); var head = q('.digest-headline');
    open({ eyebrow: 'Weekly digest', title: head ? head.textContent : 'Your week, summarized', size: 'lg',
      body: '<p>' + esc(body ? body.textContent : '') + '</p><h4 class="em-h">What needs you</h4><ul class="em-list"><li>Discovery responses for Bruiser Capital v. Reese Inc. — Oct 4</li><li>Redlines v3 for the Chutney Beauty Supply MSA — Oct 2</li><li>Risk flags on the Bruiser Capital credit agreement — Oct 5</li></ul>',
      actions: [{ label: 'Open Matters', primary: true, href: 'matters.html' }, { label: 'Ask a follow-up', href: asstHref('What should I prioritize this week?') }, { label: 'Close' }] });
  };

  /* ---------- open by name ---------- */
  function openByName(name, arg) {
    arg = arg || '';
    if (name === 'doc') { var p = arg.split('|'); return M.doc(p[0], p[1]); }
    if (name === 'run') return M.run(arg);
    if (name === 'builder') return M.builder(arg ? { prompt: arg } : {});
    if (M[name]) return M[name](arg);
    return M.generic(arg || name);
  }

  /* ---------- global click handling: nothing is a dead end ---------- */
  function matchMatter(text) {
    var t = (text || '').toLowerCase(); if (/reese/.test(t)) return 'bruiser';
    for (var i = 0; i < D.matters.length; i++) if (t.indexOf(D.matters[i].client.toLowerCase()) > -1) return D.matters[i].id; return null;
  }
  var WF = { 'redline an agreement': 'redline', 'extract key terms': 'keyterms', 'draft from clause library': 'clausedraft', 'review a credit agreement': 'creditreview', 'build a chronology': 'chronology', 'generate a chronology': 'chronology', 'build an issues list': 'issueslist', 'support an argument': 'argument', 'run document discovery': 'docdiscovery' };
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented) return;
    var t = e.target; if (!t.closest) return;
    if (t.closest('[data-act],[data-coll]')) return;
    var dm = t.closest('[data-modal]');
    if (dm) { e.preventDefault(); var v = dm.getAttribute('data-modal'), i = v.indexOf(':'); if (i < 0) openByName(v, ''); else openByName(v.slice(0, i), v.slice(i + 1)); return; }
    if (t.closest('.icon-btn-sm[title="Search"]')) { e.preventDefault(); return M.palette(); }
    if (t.closest('.icon-btn-sm[title="Notifications"]')) { e.preventDefault(); return M.notifications(); }
    if (t.closest('.avatar-topbar')) { e.preventDefault(); return M.profile(); }
    var tool = t.closest('.ask-tool');
    if (tool) { var tx = (tool.textContent || tool.title || '').trim().toLowerCase();
      if (/files|attach/.test(tx)) return M.sourcesPicker(); if (/prompt/.test(tx)) return M.prompts(); if (/customize/.test(tx)) return M.customize();
      if (/improve/.test(tx)) { var ta = q('.ask-composer-textarea'); if (!ta || !ta.value.trim()) return toast('Type a question first and Elle will sharpen it'); ta.value = ta.value.trim().replace(/[.?]*$/, '') + '. Cite sources from Vault and the Library, and flag anything that needs partner review.'; return toast('Prompt improved'); }
      if (/deep research/.test(tx)) { tool.classList.toggle('on'); return toast(tool.classList.contains('on') ? 'Deep research on — Elle will read more sources and take longer' : 'Deep research off'); }
      return M.sourcesPicker(); }
    var sub = t.closest('.ask-submit');
    if (sub && !document.body.hasAttribute('data-screen')) { var a = q('.ask-composer-textarea'); location.href = 'assistant.html' + (a && a.value.trim() ? '?q=' + encodeURIComponent(a.value.trim()) : ''); return; }
    var dg = t.closest('.digest-footer .btn-enable'); if (dg) return M.digest();
    var link = t.closest('a');
    if (link && link.getAttribute('href') === '#') { e.preventDefault(); var lbl = (link.textContent || '').replace(/[→↗]/g, '').trim(); var wf = WF[lbl.toLowerCase()]; if (wf) return M.run(wf); return M.generic(lbl); }
    var ib = t.closest('button.icon-btn-sm:not([id]),.cal-nav-btn,.cal-today-btn');
    if (ib) { var tl = ib.getAttribute('title') || ''; if (tl === 'Save for later') return toast('Saved to your learning list'); return M.generic(tl || 'Elle'); }
    if (t.closest('a,button,input,select,textarea,label')) return;
    var row = t.closest('.doc-row,.matter-row,.workflow-card,.deadline-item,.insight-row');
    if (row) { var title = ((q('.doc-name,.matter-name,.deadline-title,.title', row) || {}).textContent || row.textContent || '').trim().replace(/\s+/g, ' ');
      var wfk = WF[title.toLowerCase()]; if (wfk) return M.run(wfk);
      var mid = matchMatter(title + ' ' + ((q('.matter-client,.deadline-matter,.doc-meta', row) || {}).textContent || '')); if (mid) return M.matter(mid);
      if (row.classList.contains('doc-row') && /\.(docx|pdf|xlsx)/i.test(title)) return M.doc(title, ((q('.doc-meta', row) || {}).textContent || '').trim());
      return M.preview(title, ((q('.matter-client,.deadline-matter,.doc-meta', row) || {}).textContent || '').trim()); }
  });

  /* make chrome look interactive */
  document.addEventListener('DOMContentLoaded', function () { qa('.avatar-topbar').forEach(function (a) { a.style.cursor = 'pointer'; a.setAttribute('role', 'button'); a.setAttribute('title', 'Account'); }); });

  window.Elle = { open: openByName, modal: open, close: close, toast: toast, simulate: simulate, esc: esc, answerHtml: answerHtml, answerFor: answerFor, data: D, M: M, asstHref: asstHref, pill: pill };
})();
