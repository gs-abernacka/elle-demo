function renderMatters(containerId, items) {
  const el = document.getElementById(containerId);
  el.innerHTML = items.map(m => `
    <div class="matter-row">
      <div class="matter-main">
        <span class="swatch" style="background:${m.color}"></span>
        <div>
          <div class="matter-name">${m.name}</div>
          <div class="matter-client">${m.area}</div>
        </div>
      </div>
      <span class="status-pill is-${m.statusClass}">${m.status}</span>
      <span class="matter-deadline">${m.deadline}</span>
    </div>
  `).join('');
}

function renderDeadlines(containerId, items) {
  const el = document.getElementById(containerId);
  el.innerHTML = items.map(d => `
    <div class="deadline-item">
      <div class="deadline-date">
        <span class="d serif">${d.day}</span>
        <span class="m">${d.month}</span>
      </div>
      <div>
        <div class="deadline-title">${d.title}</div>
        <div class="deadline-matter">${d.matter}</div>
      </div>
    </div>
  `).join('');
}

// daily deadline load over the next 30 days — bars for the actual per-day count,
// plus a smoothed trend line riding above the bar envelope (same technique as
// the Active Users chart on the Command Center page)
function renderDeadlineChart(containerId) {
  const el = document.getElementById(containerId);
  const daily = [
    { label: 'Aug 28', count: 0 },
    { label: 'Aug 29', count: 1 },
    { label: 'Aug 30', count: 2 },
    { label: 'Aug 31', count: 0 },
    { label: 'Sep 1', count: 0 },
    { label: 'Sep 2', count: 1 },
    { label: 'Sep 3', count: 1 },
    { label: 'Sep 4', count: 2 },
    { label: 'Sep 5', count: 0 },
    { label: 'Sep 6', count: 0 },
    { label: 'Sep 7', count: 0 },
    { label: 'Sep 8', count: 1 },
    { label: 'Sep 9', count: 1 },
    { label: 'Sep 10', count: 2 },
    { label: 'Sep 11', count: 0 },
    { label: 'Sep 12', count: 1 },
    { label: 'Sep 13', count: 0 },
    { label: 'Sep 14', count: 0 },
    { label: 'Sep 15', count: 1 },
    { label: 'Sep 16', count: 0 },
    { label: 'Sep 17', count: 0 },
    { label: 'Sep 18', count: 1 },
    { label: 'Sep 19', count: 0 },
    { label: 'Sep 20', count: 1 },
    { label: 'Sep 21', count: 0 },
    { label: 'Sep 22', count: 0 },
    { label: 'Sep 23', count: 1 },
    { label: 'Sep 24', count: 0 },
    { label: 'Sep 25', count: 0 },
    { label: 'Sep 26', count: 1 },
  ];
  const n = daily.length;
  const w = el.clientWidth || 480, h = 105;
  const barW = (w / n) * 0.55;

  // exact same curve generator as the Active Users chart: exponential growth + sine noise
  const values = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const base = 8 + 92 * Math.pow(t, 2.6);
    const noise = Math.sin(i * 1.7) * 4;
    values.push(Math.max(4, base + noise));
  }
  const max = Math.max(...values);

  const barsSvg = values.map((v, i) => {
    const x = (i / n) * w + (w / n - barW) / 2;
    const bh = (v / max) * (h - 20);
    const y = h - bh;
    const delay = (i * 12).toFixed(0);
    return `<rect class="chart-bar" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="1.5" fill="var(--bar-dark)" opacity="0.9" style="animation-delay:${delay}ms"/>`;
  }).join('');

  // smoothed line, slightly above the bar envelope — averaged over a small
  // window first so it follows the overall trend rather than each bar's jitter,
  // which keeps the curve gentle instead of wavy
  const lineWindow = 3;
  const trend = values.map((_, i) => {
    let sum = 0, count = 0;
    for (let j = Math.max(0, i - lineWindow); j <= Math.min(values.length - 1, i + lineWindow); j++) {
      sum += values[j];
      count++;
    }
    return sum / count;
  });
  const linePts = trend.map((v, i) => {
    const x = (i / n) * w + (w / n) / 2;
    // extra lift tapers in only near the tail end, where the bars get tall
    // enough to otherwise poke through the line
    const taper = Math.pow(i / (n - 1), 6);
    const smoothed = v * 0.85 + max * (0.18 + 0.22 * taper);
    const y = h - (smoothed / max) * (h - 20);
    return [x, y];
  });
  let linePath = `M ${linePts[0][0].toFixed(1)} ${linePts[0][1].toFixed(1)}`;
  for (let i = 1; i < linePts.length; i++) {
    const [x0, y0] = linePts[i - 1];
    const [x1, y1] = linePts[i];
    const mx = (x0 + x1) / 2;
    linePath += ` Q ${x0.toFixed(1)} ${y0.toFixed(1)} ${mx.toFixed(1)} ${((y0 + y1) / 2).toFixed(1)}`;
  }
  linePath += ` L ${linePts[linePts.length - 1][0].toFixed(1)} ${linePts[linePts.length - 1][1].toFixed(1)}`;

  // ring markers still call out the real cluster days (Aug 30 / Sep 4 / Sep 10),
  // sitting directly on the smoothed line rather than floating above the bars
  const lineDurationMs = 1100;
  const clusterDots = daily.map((d, i) => {
    if (d.count < 2) return '';
    const [x, y] = linePts[i];
    const delay = ((i / n) * lineDurationMs).toFixed(0);
    return `<circle class="chart-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="var(--chart-line-gray)" style="animation-delay:${delay}ms"/>`;
  }).join('');

  const tickIdx = [0, 7, 14, 21, 29];
  const ticksSvg = tickIdx.map(i => {
    const x = (i / n) * w + (w / n) / 2;
    const anchor = i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle';
    return `<text x="${x.toFixed(1)}" y="${h + 18}" font-size="10.5" fill="var(--text-tertiary)" text-anchor="${anchor}">${daily[i].label}</text>`;
  }).join('');

  el.innerHTML = `<svg viewBox="0 0 ${w} ${h + 26}" width="100%" height="${h + 26}" preserveAspectRatio="none">
    ${barsSvg}
    <path class="chart-line" d="${linePath}" fill="none" stroke="var(--chart-line-gray)" stroke-width="1.6" style="animation-duration:${lineDurationMs}ms"/>
    ${clusterDots}
    ${ticksSvg}
  </svg>`;
}

function renderDocs(containerId, items) {
  const el = document.getElementById(containerId);
  el.innerHTML = items.map(doc => `
    <div class="doc-row">
      <span class="doc-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>
      </span>
      <div style="flex:1; min-width:0;">
        <div class="doc-name">${doc.name}</div>
        <div class="doc-meta">${doc.matter}</div>
      </div>
      <span class="doc-time">${doc.time}</span>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderMatters('mattersList', [
    { name: 'Bruiser Capital — Due Diligence', area: 'M&A', status: 'Active', statusClass: 'active', deadline: 'Aug 30', color: 'var(--acme-brand)' },
    { name: 'Huntington Industries v. Delta Biosciences', area: 'Litigation', status: 'Discovery', statusClass: 'pending', deadline: 'Sep 4', color: 'var(--acme-lime)' },
    { name: 'Chutney Beauty Supply — Formation', area: 'Corporate', status: 'Active', statusClass: 'active', deadline: 'Sep 10', color: 'var(--acme-teal)' },
    { name: 'Kensington Estate', area: 'Trusts & Estates', status: 'Pending review', statusClass: 'review', deadline: 'Sep 12', color: 'var(--acme-gold)' },
    { name: 'Reese Inc.', area: 'Employment', status: 'Active', statusClass: 'active', deadline: 'Sep 18', color: 'var(--acme-pink)' },
  ]);

  renderDeadlines('deadlinesList', [
    { day: 30, month: 'Aug', title: 'Due diligence memo due', matter: 'Bruiser Capital' },
    { day: 2, month: 'Sep', title: 'Deposition prep', matter: 'Huntington Industries v. Delta Biosciences' },
    { day: 4, month: 'Sep', title: 'Discovery responses due', matter: 'Huntington Industries v. Delta Biosciences' },
    { day: 10, month: 'Sep', title: 'Board resolution filing', matter: 'Chutney Beauty Supply' },
    { day: 12, month: 'Sep', title: 'Estate distribution filing', matter: 'Kensington Estate' },
  ]);

  renderDocs('docsList', [
    { name: 'Due Diligence Checklist.docx', matter: 'Bruiser Capital', time: 'Opened 1h ago' },
    { name: 'Motion to Compel — Draft 3.docx', matter: 'Huntington Industries v. Delta Biosciences', time: 'Opened 3h ago' },
    { name: 'Board Resolution.pdf', matter: 'Chutney Beauty Supply', time: 'Opened yesterday' },
    { name: 'Estate Plan Summary.docx', matter: 'Kensington Estate', time: 'Opened yesterday' },
    { name: 'Employment Agreement — Redline.docx', matter: 'Reese Inc.', time: 'Opened 2 days ago' },
  ]);

  renderDeadlineChart('deadlineChart');

  document.querySelectorAll('#rangeTabs button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#rangeTabs button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  initAskPlaceholderTypewriter('askInput');
});

// types out example prompts into the ask input's placeholder, one character
// at a time, pausing on focus or once the user has typed something
function initAskPlaceholderTypewriter(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const prompts = [
    'Ask a legal question, draft a document, or research case law…',
    'Summarize the Huntington Industries v. Delta Biosciences discovery responses…',
    'Draft a client alert on the new disclosure ruling…',
    'What are the key dates in the Bruiser Capital due diligence docket?',
  ];
  let promptIdx = 0, charIdx = 0, deleting = false;
  let paused = false;

  input.addEventListener('focus', () => { paused = true; });
  input.addEventListener('blur', () => { paused = input.value.length > 0; });
  input.addEventListener('input', () => { paused = input.value.length > 0; });

  function tick() {
    if (paused) { setTimeout(tick, 300); return; }
    const current = prompts[promptIdx];
    if (!deleting) {
      charIdx++;
      input.placeholder = current.slice(0, charIdx);
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(tick, 1800);
        return;
      }
      setTimeout(tick, 28 + Math.random() * 30);
    } else {
      charIdx--;
      input.placeholder = current.slice(0, charIdx);
      if (charIdx === 0) {
        deleting = false;
        promptIdx = (promptIdx + 1) % prompts.length;
        setTimeout(tick, 400);
        return;
      }
      setTimeout(tick, 14);
    }
  }
  tick();
}
