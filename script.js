// ---------- Active users chart: bars + smooth line ----------
function renderActiveUsersChart() {
  const el = document.getElementById('activeUsersChart');
  const w = 480, h = 150, days = 38;
  const barW = (w / days) * 0.55;

  // synthetic growth curve with slight noise, rising sharply at the end
  const values = [];
  for (let i = 0; i < days; i++) {
    const t = i / (days - 1);
    const base = 8 + 92 * Math.pow(t, 2.6);
    const noise = Math.sin(i * 1.7) * 4;
    values.push(Math.max(4, base + noise));
  }
  const max = Math.max(...values);

  const barsSvg = values.map((v, i) => {
    const x = (i / days) * w + (w / days - barW) / 2;
    const bh = (v / max) * (h - 20);
    const y = h - bh;
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="1.5" fill="var(--bar-dark)" opacity="0.9"/>`;
  }).join('');

  // smoothed line, slightly above the bar envelope
  const linePts = values.map((v, i) => {
    const x = (i / days) * w + (w / days) / 2;
    const smoothed = v * 0.85 + max * 0.18;
    const y = h - (smoothed / max) * (h - 20);
    return [x, y];
  });
  let path = `M ${linePts[0][0].toFixed(1)} ${linePts[0][1].toFixed(1)}`;
  for (let i = 1; i < linePts.length; i++) {
    const [x0, y0] = linePts[i - 1];
    const [x1, y1] = linePts[i];
    const mx = (x0 + x1) / 2;
    path += ` Q ${x0.toFixed(1)} ${y0.toFixed(1)} ${mx.toFixed(1)} ${((y0 + y1) / 2).toFixed(1)}`;
  }
  path += ` L ${linePts[linePts.length - 1][0].toFixed(1)} ${linePts[linePts.length - 1][1].toFixed(1)}`;

  const labels = ['May 11', 'May 12', 'May 13', 'May 14', 'May 15', 'May 16', 'May 17'];
  const labelsSvg = labels.map((l, i) => {
    const x = (i / (labels.length - 1)) * (w - 10) + 5;
    return `<text x="${x}" y="${h + 18}" font-size="10.5" fill="var(--text-secondary)" text-anchor="middle">${l}</text>`;
  }).join('');

  el.innerHTML = `<svg viewBox="0 0 ${w} ${h + 26}" width="100%" height="170" preserveAspectRatio="none">
    ${barsSvg}
    <path d="${path}" fill="none" stroke="var(--text-tertiary)" stroke-width="1.6"/>
    ${labelsSvg}
  </svg>`;
}

// ---------- Product usage grouped bar chart ----------
function renderProductUsageChart() {
  const el = document.getElementById('productUsageChart');
  const data = [
    { label: 'Assistant', mine: 78, peer: 92, attention: false },
    { label: 'Automations', mine: 64, peer: 45, attention: false },
    { label: 'Playbooks', mine: 55, peer: 40, attention: false },
    { label: 'Docs', mine: 48, peer: 55, attention: false },
    { label: 'Shared Spaces', mine: 38, peer: 30, attention: true },
    { label: 'Reports', mine: 22, peer: 48, attention: true },
    { label: 'Email', mine: 18, peer: 33, attention: true },
  ];
  const w = 480, h = 150;
  const groupW = w / data.length;
  const barW = groupW * 0.28;
  const gap = 4;

  const gridLines = [0, 25, 50, 75, 100].map(v => {
    const y = h - (v / 100) * h;
    return `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="var(--card-border)" stroke-width="1"/>
            <text x="-6" y="${y + 3}" font-size="9.5" fill="var(--text-secondary)" text-anchor="end">${v}%</text>`;
  }).join('');

  const bars = data.map((d, i) => {
    const cx = i * groupW + groupW / 2;
    const mineH = (d.mine / 100) * h;
    const peerH = (d.peer / 100) * h;
    const mineColor = d.attention ? 'var(--bar-attention)' : 'var(--bar-dark)';
    const x1 = cx - barW - gap / 2;
    const x2 = cx + gap / 2;
    return `
      <rect x="${x1.toFixed(1)}" y="${(h - mineH).toFixed(1)}" width="${barW.toFixed(1)}" height="${mineH.toFixed(1)}" rx="2" fill="${mineColor}"/>
      <rect x="${x2.toFixed(1)}" y="${(h - peerH).toFixed(1)}" width="${barW.toFixed(1)}" height="${peerH.toFixed(1)}" rx="2" fill="var(--bar-light)"/>
      <text x="${cx.toFixed(1)}" y="${h + 16}" font-size="9.5" fill="var(--text-secondary)" text-anchor="middle">${d.label}</text>
    `;
  }).join('');

  el.innerHTML = `<svg viewBox="-32 0 ${w + 32} ${h + 24}" width="100%" height="185" preserveAspectRatio="xMidYMid meet">
    ${gridLines}${bars}
  </svg>`;
}

// ---------- Horizontal bar lists ----------
function renderBarList(containerId, items, maxValue, formatValue) {
  const el = document.getElementById(containerId);
  const max = maxValue || Math.max(...items.map(i => i.value));
  el.innerHTML = items.map(item => {
    const pct = Math.max(8, (item.value / max) * 100);
    return `
      <div class="bar-row">
        <span class="name">${item.label}</span>
        <span class="bar-track">
          <span class="bar-fill" style="width:0%" data-target="${pct}">${formatValue(item.value)}</span>
        </span>
      </div>
    `;
  }).join('');
  requestAnimationFrame(() => {
    el.querySelectorAll('.bar-fill').forEach(f => {
      f.style.width = f.dataset.target + '%';
    });
  });
}

// practice groups: same bar list, plus a colored category swatch (borrowed from ACME)
function renderPracticeGroups(containerId, items) {
  const el = document.getElementById(containerId);
  el.innerHTML = items.map(item => `
    <div class="bar-row">
      <span class="name"><span class="swatch" style="background:${item.color}"></span>${item.label}</span>
      <span class="bar-track">
        <span class="bar-fill" style="width:0%" data-target="${item.value}">${item.value}%</span>
      </span>
    </div>
  `).join('');
  requestAnimationFrame(() => {
    el.querySelectorAll('.bar-fill').forEach(f => { f.style.width = f.dataset.target + '%'; });
  });
}

// power users: same bar list, plus an initials avatar chip (borrowed from ACME)
function renderPowerUsers(containerId, items) {
  const el = document.getElementById(containerId);
  const max = Math.max(...items.map(i => i.value));
  el.innerHTML = items.map(item => {
    const pct = Math.max(8, (item.value / max) * 100);
    return `
      <div class="bar-row">
        <span class="name" style="width:132px;">
          <span class="avatar-sm" style="background:${item.color}">${item.initials}</span>${item.label}
        </span>
        <span class="bar-track">
          <span class="bar-fill" style="width:0%" data-target="${pct}">${item.value} days</span>
        </span>
      </div>
    `;
  }).join('');
  requestAnimationFrame(() => {
    el.querySelectorAll('.bar-fill').forEach(f => { f.style.width = f.dataset.target + '%'; });
  });
}

// week activity strip, borrowed from ACME's calendar week-grid
function renderWeekStrip(containerId) {
  const el = document.getElementById(containerId);
  const days = [
    { date: 29, month: 'Jun', activity: 58 },
    { date: 30, month: 'Jun', activity: 64 },
    { date: 1, month: 'Jul', activity: 70 },
    { date: 2, month: 'Jul', activity: 82 },
    { date: 3, month: 'Jul', activity: 95, today: true },
  ];
  el.innerHTML = days.map(d => `
    <div class="week-col ${d.today ? 'today' : ''}">
      <span class="wdb-date serif">${d.date}</span>
      <span class="wdb-month">${d.month}</span>
      <span class="wdb-bar"><span class="wdb-bar-fill" style="width:${d.activity}%"></span></span>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderActiveUsersChart();
  renderProductUsageChart();

  renderPracticeGroups('practiceGroups', [
    { label: 'Sales', value: 82, color: 'var(--acme-brand)' },
    { label: 'Engineering', value: 64, color: 'var(--acme-teal)' },
    { label: 'Marketing', value: 53, color: 'var(--acme-taupe)' },
    { label: 'Support', value: 41, color: 'var(--acme-lime)' },
    { label: 'Finance', value: 29, color: 'var(--acme-gold)' },
  ]);

  renderPowerUsers('powerUsers', [
    { label: 'Maya Chen', value: 28, initials: 'MC', color: 'var(--acme-brand)' },
    { label: 'Diego Ramirez', value: 20, initials: 'DR', color: 'var(--acme-teal)' },
    { label: 'Priya Nair', value: 16, initials: 'PN', color: 'var(--acme-taupe)' },
    { label: 'Owen Fitzgerald', value: 12, initials: 'OF', color: '#5b6b7a' },
    { label: 'Sofia Berg', value: 10, initials: 'SB', color: '#8a6a8f' },
  ]);

  renderWeekStrip('weekStrip');

  // Explore analytics panel
  const explorePanel = document.getElementById('explorePanel');
  const overlay = document.getElementById('overlay');
  const openExplore = () => { explorePanel.classList.add('open'); overlay.classList.add('open'); };
  const closeExplore = () => { explorePanel.classList.remove('open'); overlay.classList.remove('open'); };
  document.getElementById('exploreBtn').addEventListener('click', openExplore);
  document.getElementById('closeExplore').addEventListener('click', closeExplore);
  overlay.addEventListener('click', closeExplore);

  // Recommended action tabs (visual only — content stays "New releases")
  document.querySelectorAll('.rec-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.rec-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });
});
