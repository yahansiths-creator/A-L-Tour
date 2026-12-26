/* AL2027 Pulse — Zero-dependency Interactive SVG Charts
   Crisp Retina rendering, native light/dark theme colors, minimal mobile data usage. */

window.AL_CHARTS = (function () {
  let tooltipEl = null;

  function ensureTooltip() {
    if (!tooltipEl) {
      tooltipEl = document.createElement("div");
      tooltipEl.className = "chart-tooltip hidden";
      document.body.appendChild(tooltipEl);
    }
    return tooltipEl;
  }

  function showTooltip(evt, html) {
    const tip = ensureTooltip();
    tip.innerHTML = html;
    tip.classList.remove("hidden");
    const rect = tip.getBoundingClientRect();
    const x = evt.clientX || (evt.touches && evt.touches[0].clientX) || window.innerWidth / 2;
    const y = evt.clientY || (evt.touches && evt.touches[0].clientY) || 100;
    let left = x + 14;
    let top = y - rect.height - 12;
    if (left + rect.width > window.innerWidth - 10) left = x - rect.width - 14;
    if (top < 10) top = y + 18;
    tip.style.left = `${Math.max(8, left)}px`;
    tip.style.top = `${Math.max(8, top)}px`;
  }

  function hideTooltip() {
    if (tooltipEl) tooltipEl.classList.add("hidden");
  }

  function palette() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      isDark,
      subjects: isDark ? window.AL_DATA.SUBJECT_HEX.dark : window.AL_DATA.SUBJECT_HEX.light,
      grid: isDark ? "rgba(148,163,184,0.16)" : "rgba(100,116,139,0.18)",
      axis: isDark ? "#7c93b0" : "#64748b",
      text: isDark ? "#eef4fc" : "#0f172a",
      barIdle: isDark ? "#1e4b7a" : "#93c5fd",
      barGoal: isDark ? "#2dd4bf" : "#0d9488",
      goalLine: isDark ? "#fbbf24" : "#d97706",
      surface: isDark ? "#0f1c2e" : "#ffffff"
    };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------- 1. Donut Chart (Subject Distribution) ---------- */
  function renderDonut(container, subjectStats, totalMins) {
    if (!container) return;
    if (totalMins <= 0) {
      container.innerHTML = `<div class="chart-empty">
        <p style="font-weight:600;color:var(--text-secondary)">No study hours logged yet</p>
        <p class="small">Start the Study Timer or log a past session to see your subject balance.</p>
      </div>`;
      return;
    }

    const pal = palette();
    const size = 200;
    const cx = 100, cy = 100, r = 74, stroke = 26;
    const circ = 2 * Math.PI * r;

    let offset = 0;
    const arcs = subjectStats.map((s, idx) => {
      const frac = s.minutes / totalMins;
      const len = Math.max(0, frac * circ);
      const color = pal.subjects[idx % 3];
      const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
        stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}"
        data-subj-idx="${idx}" style="cursor:pointer;transition:opacity 0.15s ease;" />`;
      offset += len;
      return seg;
    }).join("");

    const legend = subjectStats.map((s, idx) => {
      const color = pal.subjects[idx % 3];
      return `<div class="legend-row">
        <span class="subj-dot" style="background:${color};width:11px;height:11px"></span>
        <div class="legend-row-main">
          <strong>${escapeHtml(s.subject)}</strong>
          <span>${window.AL_STORE.formatHours(s.minutes)} total</span>
        </div>
        <div class="legend-pct tabular" style="color:${color}">${s.pct.toFixed(1)}%</div>
      </div>`;
    }).join("");

    container.innerHTML = `
      <div class="donut-layout">
        <div class="donut-wrap">
          <svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Subject distribution donut chart">
            <g transform="rotate(-90 ${cx} ${cy})">
              <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--bg-subtle)" stroke-width="${stroke}"/>
              ${arcs}
            </g>
            <text x="${cx}" y="${cy - 6}" text-anchor="middle" fill="${pal.text}" font-size="22" font-weight="800" class="tabular">${window.AL_STORE.formatDecimalHours(totalMins)}h</text>
            <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="${pal.axis}" font-size="11" font-weight="600">TOTAL STUDIED</text>
          </svg>
        </div>
        <div class="donut-legend">${legend}</div>
      </div>`;

    container.querySelectorAll("circle[data-subj-idx]").forEach(el => {
      const s = subjectStats[Number(el.dataset.subjIdx)];
      el.addEventListener("mousemove", e => {
        showTooltip(e, `<strong>${escapeHtml(s.subject)}</strong>${window.AL_STORE.formatHours(s.minutes)} (${s.pct.toFixed(1)}%)`);
        el.style.opacity = "0.84";
      });
      el.addEventListener("mouseleave", () => {
        hideTooltip();
        el.style.opacity = "1";
      });
    });
  }

  /* ---------- 2. Bar Chart (Weekly / Monthly Consistency) ---------- */
  function renderConsistencyBar(container, series, goalMins) {
    if (!container) return;
    const pal = palette();
    const goalHrs = goalMins / 60;
    const maxDataHrs = Math.max(...series.map(d => d.hours), goalHrs, 2);
    const maxY = Math.ceil((maxDataHrs * 1.15) / 2) * 2;

    const W = 700, H = 250;
    const padL = 38, padR = 64, padT = 18, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const yScale = v => padT + plotH - (v / maxY) * plotH;

    // Horizontal grid lines
    const ticks = 4;
    let gridSvg = "";
    for (let i = 0; i <= ticks; i++) {
      const val = (maxY / ticks) * i;
      const y = yScale(val);
      gridSvg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${pal.grid}" stroke-width="1"/>
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="${pal.axis}" font-size="10.5">${val % 1 === 0 ? val : val.toFixed(1)}h</text>`;
    }

    // Bars
    const step = plotW / series.length;
    const barW = Math.min(38, Math.max(6, step * (series.length <= 7 ? 0.56 : 0.68)));
    const labelEvery = series.length <= 7 ? 1 : 5;

    let barsSvg = "";
    series.forEach((d, i) => {
      const x = padL + i * step + (step - barW) / 2;
      const y = yScale(d.hours);
      const h = Math.max(d.minutes > 0 ? 3 : 0, padT + plotH - y);
      const fill = d.metGoal ? pal.barGoal : pal.barIdle;
      barsSvg += `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="4" fill="${fill}" data-bar-idx="${i}" style="cursor:pointer;transition:opacity 0.15s ease;"/>`;
      if (i % labelEvery === 0 || i === series.length - 1) {
        barsSvg += `<text x="${x + barW / 2}" y="${H - 12}" text-anchor="middle" fill="${pal.axis}" font-size="10.5" font-weight="600">${escapeHtml(d.label)}</text>`;
      }
      if (series.length <= 7 && d.minutes > 0) {
        barsSvg += `<text x="${x + barW / 2}" y="${Math.max(12, y - 5)}" text-anchor="middle" fill="${pal.text}" font-size="10" font-weight="700">${d.hours.toFixed(1)}</text>`;
      }
    });

    // Goal line with clean pill label in right margin (no bar overlap)
    const gy = yScale(goalHrs);
    const goalSvg = `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="${pal.goalLine}" stroke-width="1.8" stroke-dasharray="5 4"/>
      <rect x="${W - padR + 5}" y="${gy - 9}" width="55" height="18" rx="9" fill="${pal.isDark ? "rgba(251,191,36,0.16)" : "rgba(217,119,6,0.12)"}"/>
      <text x="${W - padR + 32.5}" y="${gy + 3.5}" text-anchor="middle" fill="${pal.goalLine}" font-size="9.5" font-weight="700">Goal ${goalHrs.toFixed(1)}h</text>`;

    container.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily study hours bar chart">
      ${gridSvg}${barsSvg}${goalSvg}
    </svg>`;

    container.querySelectorAll("rect[data-bar-idx]").forEach(el => {
      const d = series[Number(el.dataset.barIdx)];
      el.addEventListener("mousemove", e => {
        const status = d.metGoal ? `<span style="color:#5eead4">Goal met</span>` : `<span style="color:#fcd34d">${Math.max(0, Math.round(goalMins - d.minutes))}m under goal</span>`;
        showTooltip(e, `<strong>${escapeHtml(d.fullLabel)}</strong>${window.AL_STORE.formatHours(d.minutes)} (${d.hours.toFixed(1)}h)<br>${status}`);
        el.style.opacity = "0.78";
      });
      el.addEventListener("mouseleave", () => {
        hideTooltip();
        el.style.opacity = "1";
      });
    });
  }

  /* ---------- 3. Line Chart (Past Paper Marks Progression 2015–2026) ---------- */
  function renderPaperLineChart(container, datasets, showGrades = true) {
    // datasets: [{ name, color, points: [{ year, value, mcqPct, essayPct, grade }] }]
    if (!container) return;
    const allYears = Array.from(new Set(datasets.flatMap(ds => ds.points.map(p => p.year)))).sort((a, b) => a - b);
    if (allYears.length === 0) {
      container.innerHTML = `<div class="chart-empty">
        <p style="font-weight:600;color:var(--text-secondary)">No past paper marks recorded yet</p>
        <p class="small">Log your 2015–2026 MCQ and Essay marks to visualize score progression over time.</p>
      </div>`;
      return;
    }

    const pal = palette();
    const W = 700, H = 275;
    const padL = 42, padR = 38, padT = 18, padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const minY = 0, maxY = 100;
    const yScale = v => padT + plotH - ((v - minY) / (maxY - minY)) * plotH;
    const xScale = year => {
      if (allYears.length === 1) return padL + plotW / 2;
      const idx = allYears.indexOf(year);
      return padL + (idx / (allYears.length - 1)) * plotW;
    };

    // Grid & A/L grade boundary reference lines (A:75, B:65, C:55, S:40)
    let bgSvg = "";
    [0, 25, 50, 75, 100].forEach(v => {
      const y = yScale(v);
      bgSvg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${pal.grid}" stroke-width="1"/>
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="${pal.axis}" font-size="10.5">${v}%</text>`;
    });

    if (showGrades) {
      [
        { v: 75, label: "A", color: "#10b981" },
        { v: 65, label: "B", color: "#14b8a6" },
        { v: 55, label: "C", color: "#38bdf8" },
        { v: 40, label: "S", color: "#f59e0b" }
      ].forEach(g => {
        const y = yScale(g.v);
        bgSvg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${g.color}" stroke-opacity="0.38" stroke-dasharray="4 4" stroke-width="1.2"/>
          <text x="${W - padR + 12}" y="${y + 3.5}" fill="${g.color}" font-size="10.5" font-weight="800">${g.label}</text>`;
      });
    }

    // X axis labels
    allYears.forEach(yr => {
      const x = xScale(yr);
      bgSvg += `<text x="${x}" y="${H - 12}" text-anchor="middle" fill="${pal.axis}" font-size="10.5" font-weight="600">${yr}</text>`;
    });

    // Lines + Dots
    let seriesSvg = "";
    const pointMeta = [];
    datasets.forEach((ds, dIdx) => {
      const pts = [...ds.points].sort((a, b) => a.year - b.year);
      if (pts.length === 0) return;
      const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${xScale(p.year).toFixed(1)},${yScale(p.value).toFixed(1)}`).join(" ");
      if (datasets.length === 1 && pts.length > 1) {
        const areaD = `${pathD} L${xScale(pts[pts.length - 1].year).toFixed(1)},${yScale(0)} L${xScale(pts[0].year).toFixed(1)},${yScale(0)} Z`;
        seriesSvg += `<path d="${areaD}" fill="${ds.color}" fill-opacity="0.11"/>`;
      }
      seriesSvg += `<path d="${pathD}" fill="none" stroke="${ds.color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      pts.forEach(p => {
        const cx = xScale(p.year), cy = yScale(p.value);
        const id = pointMeta.length;
        pointMeta.push({ ...p, seriesName: ds.name, color: ds.color });
        seriesSvg += `<circle cx="${cx}" cy="${cy}" r="5" fill="${pal.surface}" stroke="${ds.color}" stroke-width="2.5" data-pt-id="${id}" style="cursor:pointer;"/>`;
      });
    });

    // Legend bar
    const legendHtml = `<div class="flex-row mb-12" style="gap:14px;">
      ${datasets.map(ds => `<span class="flex-row small" style="gap:6px;font-weight:600;color:var(--text-secondary);">
        <span style="width:12px;height:3px;border-radius:2px;background:${ds.color};display:inline-block;"></span>${escapeHtml(ds.name)}
      </span>`).join("")}
    </div>`;

    container.innerHTML = `${legendHtml}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Past paper score progression line chart">${bgSvg}${seriesSvg}</svg>`;

    container.querySelectorAll("circle[data-pt-id]").forEach(el => {
      const m = pointMeta[Number(el.dataset.ptId)];
      el.addEventListener("mousemove", e => {
        const extra = m.mcqPct !== undefined
          ? `<br>MCQ/P1: ${m.mcqPct}% · Essay/P2: ${m.essayPct}% · Grade: <strong>${m.grade}</strong>`
          : "";
        showTooltip(e, `<strong>${escapeHtml(m.seriesName)} (${m.year})</strong>Score: ${m.value}%${extra}`);
        el.setAttribute("r", "7");
      });
      el.addEventListener("mouseleave", () => {
        hideTooltip();
        el.setAttribute("r", "5");
      });
    });
  }

  return { renderDonut, renderConsistencyBar, renderPaperLineChart, hideTooltip };
})();
