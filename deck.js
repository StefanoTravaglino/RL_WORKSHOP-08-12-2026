// Basics introduction: slide deck. Slide view (default) or embedded website view.
// Keys: → / ← welcome ↔ presentation · ↓ ↑ (also PageDown/PageUp, Space) slides · M menu · F full screen.
const DK = document.querySelector(".dk");
const DK_SLIDES = [...document.querySelectorAll(".dk-slide")];  // [0] is the welcome slide
const DK_LAST = DK_SLIDES.length - 1;
let dkIndex = 0, dkStep = 0;
const dkSteps = i => DK_SLIDES[i].querySelectorAll(".dk-ex > .dk-st").length || 1;

// step < 0 opens the slide on its last step (used when moving backwards).
function dkShow(i, step = 0) {
  dkIndex = Math.max(0, Math.min(DK_LAST, i));
  dkStep = step < 0 ? dkSteps(dkIndex) - 1 : step;
  DK_SLIDES.forEach((s, j) => s.classList.toggle("on", j === dkIndex));
  const sl = DK_SLIDES[dkIndex];
  sl.querySelectorAll(".dk-st").forEach(e => e.classList.toggle("on", +e.dataset.s === dkStep));
  // Left track: show the panel holding this step; inside it, everything up to this step stays visible.
  sl.querySelectorAll(".dk-left [data-s]").forEach(e => e.classList.toggle("hid", +e.dataset.s > dkStep));
  const panels = [...sl.querySelectorAll(".dk-panel")];
  if (panels.length) {
    const p = panels.filter(x => +x.dataset.first <= dkStep).length - 1;
    sl.querySelector(".dk-track").style.transform = `translateX(${-100 * p}%)`;
    sl.querySelectorAll(".dk-pdots i").forEach((d, j) => d.classList.toggle("on", j === p));
    // Right side: the board shows this step; below it, the descriptions of all steps of this panel so far.
    const first = +panels[p].dataset.first, steps = [...sl.querySelectorAll(".dk-ex > .dk-st")];
    const cur = steps.find(e => +e.dataset.s === dkStep);
    ["dk-grid", "dk-fin"].forEach(t => {
      const box = cur && cur.querySelector(`:scope > .${t}`);
      if (!box) return;
      box.querySelector(".dk-acc")?.remove();
      const acc = document.createElement("div");
      acc.className = "dk-acc";
      steps.filter(e => +e.dataset.s >= first && +e.dataset.s <= dkStep).forEach(e => {
        const item = document.createElement("div");
        item.className = +e.dataset.s === dkStep ? "dk-acc-i now" : "dk-acc-i";
        e.querySelectorAll(`:scope > .${t} > :not(.dk-board):not(.dk-fboard):not(.dk-acc)`).forEach(d => item.appendChild(d.cloneNode(true)));
        acc.appendChild(item);
      });
      box.appendChild(acc);
    });
  }
  document.querySelectorAll(".dk-dots button, .dk-toc button").forEach(b => b.classList.toggle("active", +b.dataset.i === dkIndex));
  document.getElementById("previous-view").disabled = dkIndex === 0 && dkStep === 0;
  const n = dkSteps(dkIndex);
  document.querySelector(".dk-count").textContent = dkIndex ? `Slide ${dkIndex} / ${DK_LAST}${n > 1 ? ` · step ${dkStep + 1} / ${n}` : ""} · ↑ ↓ keys` : "Welcome · press →";
}
// One step forward/back: through a slide's steps first, then to the next/previous slide.
// Also called by the bottom pager (app.js, website view): returns true if the deck handled it.
function deckMove(d) {
  if (d > 0 && dkStep < dkSteps(dkIndex) - 1) { dkShow(dkIndex, dkStep + 1); return true; }
  if (d < 0 && dkStep > 0) { dkShow(dkIndex, dkStep - 1); return true; }
  const next = dkIndex + d;
  if (next < 0 || next > DK_LAST) return false;
  dkShow(next, d < 0 ? -1 : 0);
  return true;
}
function dkFit() {
  const frame = document.querySelector(".dk-frame"), stage = document.querySelector(".dk-stage");
  if (document.body.classList.contains("present")) {
    const q = Math.min(innerWidth / 1600, innerHeight / 900);
    frame.style.height = "";
    stage.style.transform = `translate(${(innerWidth - 1600 * q) / 2}px, ${(innerHeight - 900 * q) / 2}px) scale(${q})`;
    return;
  }
  const w = frame.clientWidth;
  if (!w) return;  // view hidden
  const q = Math.min(w / 1600, Math.max(320, innerHeight - frame.getBoundingClientRect().top - window.scrollY - 100) / 900);
  frame.style.height = `${900 * q}px`;
  stage.style.transform = `translateX(${(w - 1600 * q) / 2}px) scale(${q})`;
}
function dkPresent(on) {
  if (on) setView(0);
  document.body.classList.toggle("present", on);
  document.querySelectorAll("[data-view-mode]").forEach(b => b.classList.toggle("active", (b.dataset.viewMode === "present") === on));
  dkMenu(false);
  setTimeout(dkFit);
}
function dkMenu(open) {
  document.querySelector(".dk-side").hidden = !open;
}
const dkMenuOpen = () => !document.querySelector(".dk-side").hidden;

// Slide list in the menu and progress dots on the right edge (slide view).
DK_SLIDES.forEach((s, i) => {
  document.querySelector(".dk-toc").insertAdjacentHTML("beforeend", `<li><button type="button" data-i="${i}">${s.dataset.title}</button></li>`);
  document.querySelector(".dk-dots").insertAdjacentHTML("beforeend", `<button type="button" data-i="${i}" aria-label="${s.dataset.title}"></button>`);
});
document.querySelectorAll(".dk-dots button, .dk-toc button").forEach(b => b.addEventListener("click", () => { dkShow(+b.dataset.i); dkMenu(false); }));
document.querySelectorAll("[data-ex-btn]").forEach(b => b.addEventListener("click", () => {
  DK.dataset.ex = b.dataset.exBtn;
  document.querySelectorAll("[data-ex-btn]").forEach(x => x.classList.toggle("active", x.dataset.exBtn === b.dataset.exBtn));
}));
document.querySelectorAll("[data-view-mode]").forEach(b => b.addEventListener("click", () => dkPresent(b.dataset.viewMode === "present")));
document.querySelectorAll("[data-menu]").forEach(b => b.addEventListener("click", () => dkMenu(!dkMenuOpen())));
document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => { dkPresent(false); setView(+b.dataset.go); }));
const dkFullscreen = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
document.querySelector("[data-fullscreen]").addEventListener("click", dkFullscreen);

addEventListener("keydown", e => {
  if (!document.getElementById("overview").classList.contains("active") || e.target.closest("input, textarea, select") || e.altKey || e.ctrlKey || e.metaKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === "m") return dkMenu(!dkMenuOpen());
  if (k === "Escape") return dkMenu(false);
  if (k === "f") return dkFullscreen();
  if (k === "ArrowRight" || k === "ArrowLeft") { e.preventDefault(); if (k === "ArrowRight" && dkIndex === 0) dkShow(1); if (k === "ArrowLeft") dkShow(0); return; }
  const step = { ArrowDown: 1, PageDown: 1, " ": 1, ArrowUp: -1, PageUp: -1 }[k];
  if (step === undefined) return;
  e.preventDefault();
  deckMove(step);
});
addEventListener("resize", dkFit);
document.querySelector(".basics-nav").addEventListener("click", () => setTimeout(dkFit));

{ // block scope: app.js declares the same grid constants globally
// Grid world, γ = 0.92, no slipping: exact V* and an optimal action per cell (row-major, 5×5).
// Exact Q* per cell (↑ → ↓ ←), null for walls and terminals; V* = max Q*.
const Q_STAR = [[0.57,0.67,0.49,0.57],[0.67,0.77,0.57,0.57],[0.77,0.88,0.77,0.67],[0.88,1,0.77,0.77],null,[0.57,0.57,0.41,0.49],[0.67,0.57,0.49,0.49],null,[0.88,0.88,0.67,0.77],[1,0.88,-1,0.77],[0.49,0.49,0.34,0.41],[0.57,0.49,0.41,0.41],null,[0.77,-1,0.57,0.67],null,[0.41,0.41,0.27,0.34],[0.49,0.41,0.34,0.34],null,[0.67,0.49,0.49,0.57],[-1,0.49,0.41,0.57],[0.34,0.34,0.27,0.27],[0.41,0.41,0.34,0.27],[0.41,0.49,0.41,0.34],[0.57,0.41,0.49,0.41],[0.49,0.41,0.41,0.49]];
const V_STAR = Q_STAR.map(q => q && Math.max(...q));
const qCell = (q, best) => ["u","r","d","l"].map((k, i) => `<span class="q-${k}${best && q[i] === Math.max(...q) ? " qb" : ""}">${q[i].toFixed(2)}</span>`).join("");
const PI_STAR = "→→→→ ↑↑ ↑↑↑↑ ↑ ↑↑ ↑←↑↑→↑↑";
const WALLS = [7, 12, 17], GOAL = 4, LOSS = 14, START = 20;
document.querySelectorAll("[data-board]").forEach(el => {
  const kind = el.dataset.board;
  for (let s = 0; s < 25; s++) {
    const c = document.createElement("div");
    if (WALLS.includes(s)) c.className = "wall";
    else if (s === GOAL) { c.className = "goal"; c.textContent = "+1"; }
    else if (s === LOSS) { c.className = "loss"; c.textContent = "−1"; }
    else {
      if (s === START && kind !== "marks") c.className = "start";
      c.innerHTML = kind === "states" ? `s${s}` : kind === "policy" ? PI_STAR[s] : kind === "values" ? V_STAR[s].toFixed(2) : kind === "q" || kind === "qbest" ? qCell(Q_STAR[s], kind === "qbest") : kind === "marks" ? "" : (s === START ? "<small>START</small>" : "");
      if (kind === "q" || kind === "qbest") c.classList.add("qc");
    }
    const mark = kind === "marks" && JSON.parse(el.dataset.marks)[s];
    if (mark) { c.classList.add(`mk-${mark[0]}`); c.innerHTML = `<span class="mk-l">${mark[1]}</span>`; }
    el.appendChild(c);
  }
});
// Finance: Q-table learned on the 64 Apple training weeks (asset_agent.py defaults, seed 17).
const F_ROWS = ["4w ↓ · 12w ↓", "4w ↓ · 12w ↑", "4w ↑ · 12w ↓", "4w ↑ · 12w ↑"];
const F_Q = [[0.021,0,0.002],[0.019,0.003,-0.005],[0.022,0.015,-0.007],[0.027,0.011,0.001],[0.024,0.01,0.002],[0.031,0.008,-0.001],[0.023,0.039,0.03],[0.036,0.064,0.078],[0.042,0.083,0.071],[0.009,0.009,0.048],[0.024,0.008,0.006],[0.043,0.019,0.022]];
const F_BEST = [0,1,2,3].map(i => [0,1,2].map(j => [0,50,100][F_Q[i*3+j].indexOf(Math.max(...F_Q[i*3+j]))]));
const F_VAL = [0,1,2,3].map(i => [0,1,2].map(j => Math.max(...F_Q[i*3+j])));
document.querySelectorAll("[data-fboard]").forEach(el => {
  const kind = el.dataset.fboard;
  el.innerHTML = '<div class="lab">signals \\ holding</div>' + ["0%", "50%", "100%"].map(h => `<div class="lab">${h}</div>`).join("") +
    F_ROWS.map((r, i) => `<div class="lab">${r}</div>` + [0, 1, 2].map(j => {
      const pick = kind === "values" && i === 2 && j === 1 ? ' class="pick"' : "";
      const mark = kind === "marks" && JSON.parse(el.dataset.marks)[i * 3 + j];
      if (mark) return `<div class="mk-${mark[0]}"><span class="mk-l">${mark[1]}</span></div>`;
      const q = F_Q[i * 3 + j], mx = Math.max(...q);
      if (kind === "q" || kind === "qbest") return `<div class="fq">${q.map((v, k) => `<span${kind === "qbest" && v === mx ? ' class="qb"' : ""}>${["0%","50%","100%"][k]} ${v.toFixed(3)}</span>`).join("")}</div>`;
      const body = kind === "states" ? `s${i * 3 + j}` : kind === "policy" ? `→ ${F_BEST[i][j]}%` : kind === "values" ? F_VAL[i][j].toFixed(3) : "";
      return `<div${pick}>${body}</div>`;
    }).join("")).join("");
});
}
// Render LaTeX formulas seamlessly via KaTeX (preserves HTML fallback if offline).
function dkRenderMath() {
  if (typeof window.katex === "undefined") return;
  document.querySelectorAll("[data-tex]").forEach(el => {
    window.katex.render(el.dataset.tex, el, {
      displayMode: el.hasAttribute("data-tex-block"),
      throwOnError: false
    });
  });
}

{ // Slide 10: Interactive side-by-side DP (Value Iteration) vs. RL (Q-learning) comparison
  const dpGridEl = document.getElementById("cmp-dp-grid");
  const rlGridEl = document.getElementById("cmp-rl-grid");
  if (dpGridEl && rlGridEl) {
    const ROWS = 5, COLS = 5, N = 25;
    const START = 20, GOAL = 4, LOSS = 14;
    const WALLS = new Set([7, 12, 17]);
    const TERMINALS = new Set([GOAL, LOSS]);
    const GAMMA = 0.92, LIVING = -0.04, ALPHA = 0.30, EPSILON = 0.20;
    const ACTS = [
      { a: 0, arrow: "↑", dr: -1, dc: 0 },
      { a: 1, arrow: "→", dr: 0, dc: 1 },
      { a: 2, arrow: "↓", dr: 1, dc: 0 },
      { a: 3, arrow: "←", dr: 0, dc: -1 }
    ];
    const fmt = v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2);
    const fmt3 = v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(3);
    const stepDet = (s, act) => {
      if (TERMINALS.has(s)) return { ns: s, r: 0 };
      const r = Math.floor(s / COLS) + act.dr, c = (s % COLS) + act.dc;
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return { ns: s, r: LIVING };
      const ns = r * COLS + c;
      if (WALLS.has(ns)) return { ns: s, r: LIVING };
      return { ns, r: ns === GOAL ? 1 : ns === LOSS ? -1 : LIVING };
    };

    // Exact V* reference for Banach contraction error display
    const V_OPT = Array(N).fill(0);
    for (let it = 0; it < 40; it++) {
      const next = V_OPT.slice();
      for (let s = 0; s < N; s++) {
        if (WALLS.has(s) || TERMINALS.has(s)) continue;
        next[s] = Math.max(...ACTS.map(act => {
          const { ns, r } = stepDet(s, act);
          return r + GAMMA * (TERMINALS.has(ns) ? 0 : V_OPT[ns]);
        }));
      }
      for (let s = 0; s < N; s++) V_OPT[s] = next[s];
    }

    // DP state
    let dpV = Array(N).fill(0);
    let dpPrevV = Array(N).fill(0);
    let dpK = 0;
    let dpSel = 2; // s2: shows -0.04 at sweep 1, then +0.88 at sweep 2!
    let dpWave = new Set();
    let dpDelta = 0;

    // RL state
    let rlQ = Array.from({ length: N }, () => [0, 0, 0, 0]);
    let rlPos = START;
    let rlSteps = 0;
    let rlEpisodes = 0;
    let rlEpSteps = 0;
    let rlLast = null;

    const dpMaxErr = () => {
      let mx = 0;
      for (let s = 0; s < N; s++) {
        if (!WALLS.has(s) && !TERMINALS.has(s)) mx = Math.max(mx, Math.abs(dpV[s] - V_OPT[s]));
      }
      return mx;
    };

    const dpCandidates = (s, baseV) => ACTS.map(act => {
      const { ns, r } = stepDet(s, act);
      const nextV = TERMINALS.has(ns) ? 0 : baseV[ns];
      return { ...act, ns, r, nextV, val: r + GAMMA * nextV };
    });

    function dpDoSweep() {
      dpPrevV = dpV.slice();
      const next = Array(N).fill(0);
      const wave = new Set();
      let maxDiff = 0;
      for (let s = 0; s < N; s++) {
        if (WALLS.has(s) || TERMINALS.has(s)) continue;
        const best = Math.max(...dpCandidates(s, dpPrevV).map(x => x.val));
        next[s] = best;
        const diff = Math.abs(best - dpPrevV[s]);
        if (diff > 1e-6) wave.add(s);
        if (diff > maxDiff) maxDiff = diff;
      }
      dpV = next;
      dpK += 1;
      dpWave = wave;
      dpDelta = maxDiff;
    }

    function dpRender() {
      document.getElementById("cmp-dp-k").textContent = String(dpK);
      document.getElementById("cmp-dp-err").textContent = dpMaxErr().toFixed(2);
      dpGridEl.innerHTML = "";
      for (let s = 0; s < N; s++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "dk-cmp-cell";
        if (WALLS.has(s)) {
          b.classList.add("wall");
          b.disabled = true;
          b.setAttribute("aria-label", `Wall s${s}`);
        } else if (s === GOAL) {
          b.classList.add("goal");
          b.disabled = true;
          b.innerHTML = `<span class="dk-cmp-id">s${s}</span>+1`;
        } else if (s === LOSS) {
          b.classList.add("loss");
          b.disabled = true;
          b.innerHTML = `<span class="dk-cmp-id">s${s}</span>−1`;
        } else {
          if (dpWave.has(s)) b.classList.add("wave");
          if (s === dpSel) b.classList.add("selected");
          const cands = dpCandidates(s, dpK > 0 ? dpPrevV : dpV);
          const mx = Math.max(...cands.map(c => c.val));
          const bests = cands.filter(c => Math.abs(c.val - mx) < 1e-6);
          const arr = dpK === 0 ? "·" : bests.length <= 2 ? bests.map(c => c.arrow).join("") : "·";
          b.innerHTML = `<span class="dk-cmp-id">s${s}</span><span class="dk-cmp-val">${dpV[s].toFixed(2)}</span><span class="dk-cmp-arr">${arr}</span>`;
          b.addEventListener("click", () => { dpSel = s; dpRender(); b.blur(); });
        }
        dpGridEl.appendChild(b);
      }

      const calc = document.getElementById("cmp-dp-calc");
      if (dpK === 0) {
        calc.innerHTML = `<div class="dk-cmp-empty"><b>V<sub>0</sub>(s) = 0.00</b> for all 20 non-terminal states.<br>Click <b>1 Sweep</b> to apply Bellman's optimality backup to <b>all states simultaneously</b> using the known model <i>p</i> = 1.</div>`;
        return;
      }
      const cands = dpCandidates(dpSel, dpPrevV);
      const bestVal = Math.max(...cands.map(c => c.val));
      const converged = dpDelta < 1e-6;
      const badge = converged
        ? `<span class="dk-cmp-pill">Fixed point: V<sub>${dpK}</sub> = V*</span>`
        : `<span class="dk-cmp-pill">${dpWave.size} states updated · Δ=${dpDelta.toFixed(2)}</span>`;
      calc.innerHTML = `
        <div class="dk-cmp-calc-title"><span>Sweep ${dpK} backup at <b>s${dpSel}</b> (all 4 actions, known model)</span>${badge}</div>
        <div class="dk-cmp-cands">
          ${cands.map(c => {
            const isBest = Math.abs(c.val - bestVal) < 1e-6;
            const termTxt = TERMINALS.has(c.ns) ? "0.00" : c.nextV.toFixed(2);
            return `<div class="dk-cmp-cand${isBest ? " best" : ""}">${c.arrow} s${c.ns}: ${fmt(c.r)} + 0.92·${termTxt} = ${fmt(c.val)}</div>`;
          }).join("")}
        </div>
        <div class="dk-cmp-res">V<sub>${dpK}</sub>(s${dpSel}) = max{ ${cands.map(c => c.val.toFixed(2)).join(", ")} } = ${bestVal.toFixed(2)} &nbsp;(was ${dpPrevV[dpSel].toFixed(2)})</div>
      `;
    }

    function rlDoStep() {
      if (TERMINALS.has(rlPos) || rlEpSteps >= 80) {
        rlPos = START;
        rlEpSteps = 0;
      }
      const s = rlPos;
      const row = rlQ[s];
      let actIdx, explored = false;
      if (Math.random() < EPSILON) {
        actIdx = Math.floor(Math.random() * 4);
        explored = true;
      } else {
        const mx = Math.max(...row);
        const ties = [0, 1, 2, 3].filter(i => Math.abs(row[i] - mx) < 1e-9);
        actIdx = ties[Math.floor(Math.random() * ties.length)];
      }
      const act = ACTS[actIdx];
      const { ns, r } = stepDet(s, act);
      const oldQ = row[actIdx];
      const nextMax = TERMINALS.has(ns) ? 0 : Math.max(...rlQ[ns]);
      const target = r + GAMMA * nextMax;
      const tdErr = target - oldQ;
      const newQ = oldQ + ALPHA * tdErr;
      row[actIdx] = newQ;

      rlPos = ns;
      rlSteps += 1;
      rlEpSteps += 1;
      if (TERMINALS.has(ns) || rlEpSteps >= 80) {
        rlEpisodes += 1;
      }
      rlLast = { step: rlSteps, s, act, explored, ns, r, oldQ, nextMax, target, tdErr, newQ, term: TERMINALS.has(ns) };
    }

    function rlDoEpisodes(count) {
      for (let i = 0; i < count; i++) {
        if (TERMINALS.has(rlPos) || rlEpSteps >= 80) { rlPos = START; rlEpSteps = 0; }
        let guard = 0;
        while (guard < 80) {
          rlDoStep();
          guard++;
          if (TERMINALS.has(rlPos)) break;
        }
      }
    }

    function rlRender() {
      document.getElementById("cmp-rl-steps").textContent = String(rlSteps);
      document.getElementById("cmp-rl-ep").textContent = String(rlEpisodes);
      rlGridEl.innerHTML = "";
      for (let s = 0; s < N; s++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "dk-cmp-cell";
        b.disabled = true;
        if (WALLS.has(s)) {
          b.classList.add("wall");
          b.setAttribute("aria-label", `Wall s${s}`);
        } else if (s === GOAL) {
          b.classList.add("goal");
          b.innerHTML = `<span class="dk-cmp-id">s${s}</span>+1${rlPos === s ? '<span class="dk-cmp-dot">A</span>' : ""}`;
        } else if (s === LOSS) {
          b.classList.add("loss");
          b.innerHTML = `<span class="dk-cmp-id">s${s}</span>−1${rlPos === s ? '<span class="dk-cmp-dot">A</span>' : ""}`;
        } else {
          const row = rlQ[s];
          const mx = Math.max(...row);
          const mn = Math.min(...row);
          const bests = [0, 1, 2, 3].filter(i => Math.abs(row[i] - mx) < 1e-6);
          const arr = (mx - mn) < 1e-6 ? "·" : bests.length <= 2 ? bests.map(i => ACTS[i].arrow).join("") : "·";
          if (rlLast && rlLast.s === s) b.classList.add("updated");
          if (rlPos === s) b.classList.add("agent");
          b.innerHTML = `<span class="dk-cmp-id">s${s}</span>${rlPos === s ? '<span class="dk-cmp-dot">A</span>' : ""}<span class="dk-cmp-val">${mx.toFixed(2)}</span><span class="dk-cmp-arr">${arr}</span>`;
        }
        rlGridEl.appendChild(b);
      }

      const calc = document.getElementById("cmp-rl-calc");
      if (!rlLast) {
        calc.innerHTML = `<div class="dk-cmp-empty"><b>Q(s, a) = 0.00</b> for all 80 state–action pairs. Agent starts at <b>s20</b>.<br>Click <b>1 Step</b> to execute one ε-greedy action and update <b>only that single pair</b>.</div>`;
        return;
      }
      const L = rlLast;
      const modePill = L.explored
        ? `<span class="dk-cmp-pill warn">explore · 1 of 80 pairs</span>`
        : `<span class="dk-cmp-pill">greedy · 1 of 80 pairs</span>`;
      const nextPart = L.term ? `0.00 (terminal)` : `0.92·${L.nextMax.toFixed(2)}`;
      calc.innerHTML = `
        <div class="dk-cmp-calc-title"><span>Step #${L.step}: <b>s${L.s}</b> ${L.act.arrow} <b>s${L.ns}</b> (r = ${fmt(L.r)})</span>${modePill}</div>
        <div class="dk-cmp-lines">
          <div>TD target = ${fmt(L.r)} + ${nextPart} = <b>${fmt3(L.target)}</b></div>
          <div>TD error δ = ${fmt3(L.target)} − (${fmt3(L.oldQ)}) = <b>${fmt3(L.tdErr)}</b></div>
          <div class="hi">Q(s${L.s}, ${L.act.arrow}) ← ${fmt3(L.oldQ)} + 0.30·(${fmt3(L.tdErr)}) = ${fmt3(L.newQ)}</div>
        </div>
      `;
    }

    document.getElementById("cmp-dp-sweep").addEventListener("click", e => { dpDoSweep(); dpRender(); e.currentTarget.blur(); });
    document.getElementById("cmp-dp-conv").addEventListener("click", e => {
      for (let i = 0; i < 30; i++) { dpDoSweep(); if (dpDelta < 1e-6) break; }
      dpRender(); e.currentTarget.blur();
    });
    document.getElementById("cmp-dp-reset").addEventListener("click", e => {
      dpV = Array(N).fill(0); dpPrevV = Array(N).fill(0); dpK = 0; dpWave = new Set(); dpDelta = 0;
      dpRender(); e.currentTarget.blur();
    });

    document.getElementById("cmp-rl-step").addEventListener("click", e => { rlDoStep(); rlRender(); e.currentTarget.blur(); });
    document.getElementById("cmp-rl-ep-btn").addEventListener("click", e => { rlDoEpisodes(1); rlRender(); e.currentTarget.blur(); });
    document.getElementById("cmp-rl-25").addEventListener("click", e => { rlDoEpisodes(25); rlRender(); e.currentTarget.blur(); });
    document.getElementById("cmp-rl-reset").addEventListener("click", e => {
      rlQ = Array.from({ length: N }, () => [0, 0, 0, 0]);
      rlPos = START; rlSteps = 0; rlEpisodes = 0; rlEpSteps = 0; rlLast = null;
      rlRender(); e.currentTarget.blur();
    });

    dpRender();
    rlRender();
  }
}

// After app.js has loaded (setView): render math, then open in slide view on the welcome slide.
addEventListener("DOMContentLoaded", () => { dkRenderMath(); dkShow(0); dkPresent(true); });
