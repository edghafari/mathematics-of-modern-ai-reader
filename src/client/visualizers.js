/* ==========================================================================
   Interactive AI-Math Visualizer Studio (14 Live SVG Labs — Mod. 1 to Mod. 14)
   Mounts all 14 labs on visualizers.html AND embeds each module's lab inside
   chapters/mod01.html .. chapters/mod14.html via [data-viz-id].
   ========================================================================== */
(function () {
  const NAVY = '#033C5A';
  const TEAL = '#0B5D6B';
  const GOLD = '#AA9868';
  const AMBER = '#D97706';
  const RED = '#B91C1C';
  const GREEN = '#15803D';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function sliderHtml(id, label, min, max, step, val, valText) {
    return `<div class="calc-field">
      <div class="calc-field-top"><span>${label}</span><span id="${id}-val">${valText}</span></div>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">
    </div>`;
  }

  function selectHtml(id, label, options) {
    return `<div class="calc-field">
      <div class="calc-field-top"><span>${label}</span></div>
      <select id="${id}">${options.map((o) => `<option value="${o.v}"${o.sel ? ' selected' : ''}>${o.t}</option>`).join('')}</select>
    </div>`;
  }

  const LABS = [
    /* 1. Mod. 1 — High-Dimensional Cosine Concentration */
    {
      id: 'mod01',
      part: 'part1',
      partLabel: 'Part I · Linear Algebra',
      badge: 'Mod. 1',
      href: 'chapters/mod01.html',
      title: 'High-Dimensional Cosine Concentration',
      subtitle: 'Watch random unit vectors concentrate around orthogonality at rate 1/√d as embedding dimension grows.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}dim`, 'Embedding Dimension (d)', 3, 4096, 1, 512, 'd = 512') +
          `<svg id="${pfx}svg" viewBox="0 0 320 122" class="viz-svg" aria-label="High-dimensional cosine distribution"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const dimEl = document.getElementById(`${pfx}dim`);
        const update = () => {
          const d = Number(dimEl.value);
          document.getElementById(`${pfx}dim-val`).textContent = `d = ${d.toLocaleString()}`;
          const sd = 1 / Math.sqrt(d);
          const band = 1.96 * sd;
          const W = 320, H = 122, padL = 24, padR = 14, padT = 16, padB = 22;
          const xs = Array.from({ length: 81 }, (_, i) => -1 + (2 * i) / 80);
          const gauss = (x, s) => Math.exp(-0.5 * (x / s) ** 2);
          const sPlot = Math.max(sd, 0.045);
          const toPts = (s) => xs.map((x) => {
            const px = padL + ((x + 1) / 2) * (W - padL - padR);
            const py = H - padB - gauss(x, s) * (H - padT - padB);
            return `${px.toFixed(1)},${py.toFixed(1)}`;
          }).join(' ');
          const mid = (padL + W - padR) / 2;
          const bandPx = Math.min(1, band) * ((W - padL - padR) / 2);
          document.getElementById(`${pfx}svg`).innerHTML = `
            <rect x="${(mid - bandPx).toFixed(1)}" y="${padT}" width="${(2 * bandPx).toFixed(1)}" height="${H - padT - padB}" fill="${TEAL}" fill-opacity="0.12"/>
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <line x1="${mid.toFixed(1)}" y1="${padT}" x2="${mid.toFixed(1)}" y2="${H - padB}" stroke="currentColor" stroke-dasharray="3,3" stroke-opacity="0.25"/>
            <polyline fill="none" stroke="${GOLD}" stroke-width="1.8" stroke-dasharray="4,3" points="${toPts(1 / Math.sqrt(3))}"/>
            <polyline fill="none" stroke="${TEAL}" stroke-width="2.6" points="${toPts(sPlot)}"/>
            <text x="${padL}" y="${H - 6}" font-size="9" fill="currentColor" opacity="0.7">-1.0</text>
            <text x="${(mid - 7).toFixed(1)}" y="${H - 6}" font-size="9" fill="currentColor" opacity="0.7">0.0</text>
            <text x="${W - 28}" y="${H - 6}" font-size="9" fill="currentColor" opacity="0.7">+1.0</text>
            <text x="${padL + 4}" y="12" font-size="8.5" fill="${GOLD}" font-weight="700">--- d=3</text>
            <text x="${W - 92}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">— d=${d.toLocaleString()}</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Std Dev σ = 1/√d:</strong> ${sd.toFixed(4)} &nbsp;|&nbsp; <strong>95% Band:</strong> [${(-band).toFixed(3)}, +${band.toFixed(3)}]<br>` +
            `<small>${d >= 512 ? 'Random embeddings are almost orthogonal — allowing dense semantic storage with tiny cross-talk.' : 'Low dimension: unrelated vectors suffer strong accidental cosine overlap.'}</small>`;
        };
        dimEl.addEventListener('input', update);
        update();
      },
    },

    /* 2. Mod. 2 — LoRA Low-Rank Compression & Matrix Conditioning */
    {
      id: 'mod02',
      part: 'part1',
      partLabel: 'Part I · Linear Algebra',
      badge: 'Mod. 2',
      href: 'chapters/mod02.html',
      title: 'LoRA Low-Rank Compression & Conditioning (κ)',
      subtitle: 'Compare trainable parameters of W + BA against a full d×d matrix and inspect error amplification κ·ε.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}d`, 'Model Width (d)', 512, 8192, 512, 4096, 'd = 4,096') +
          sliderHtml(`${pfx}r`, 'LoRA Rank (r)', 2, 256, 2, 16, 'r = 16') +
          sliderHtml(`${pfx}k`, 'Condition Number log₁₀(κ)', 1, 6, 0.2, 3, 'κ = 10³') +
          `<svg id="${pfx}svg" viewBox="0 0 320 116" class="viz-svg" aria-label="LoRA parameter savings and condition amplification"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const dEl = document.getElementById(`${pfx}d`);
        const rEl = document.getElementById(`${pfx}r`);
        const kEl = document.getElementById(`${pfx}k`);
        const update = () => {
          const d = Number(dEl.value), r = Number(rEl.value), logK = Number(kEl.value);
          const kappa = Math.pow(10, logK);
          document.getElementById(`${pfx}d-val`).textContent = `d = ${d.toLocaleString()}`;
          document.getElementById(`${pfx}r-val`).textContent = `r = ${r}`;
          document.getElementById(`${pfx}k-val`).textContent = `κ = 10^${logK.toFixed(1)} (${Math.round(kappa).toLocaleString()})`;
          const fullP = d * d;
          const loraP = 2 * d * r;
          const pct = (loraP / fullP) * 100;
          const fp16Err = kappa * 5e-4;
          const fp32Err = kappa * 6e-8;
          const loraBarW = Math.max(4, Math.min(220, (pct / 100) * 220));
          const condBarW = Math.min(220, (logK / 6) * 220);
          const condColor = logK >= 4.5 ? RED : logK >= 3 ? AMBER : GREEN;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <text x="10" y="18" font-size="9" fill="currentColor" font-weight="700">Full W (${(fullP / 1e6).toFixed(1)}M)</text>
            <rect x="92" y="8" width="218" height="14" rx="4" fill="${NAVY}" fill-opacity="0.85"/>
            <text x="10" y="45" font-size="9" fill="currentColor" font-weight="700">LoRA BA (${(loraP / 1e3).toFixed(0)}K)</text>
            <rect x="92" y="35" width="218" height="14" rx="4" fill="currentColor" fill-opacity="0.1"/>
            <rect x="92" y="35" width="${loraBarW.toFixed(1)}" height="14" rx="4" fill="${TEAL}"/>
            <text x="${(98 + loraBarW).toFixed(1)}" y="46" font-size="8.5" fill="${TEAL}" font-weight="700">${pct.toFixed(2)}%</text>
            <text x="10" y="78" font-size="9" fill="currentColor" font-weight="700">κ Amplification</text>
            <rect x="92" y="68" width="218" height="14" rx="4" fill="currentColor" fill-opacity="0.1"/>
            <rect x="92" y="68" width="${condBarW.toFixed(1)}" height="14" rx="4" fill="${condColor}"/>
            <text x="10" y="103" font-size="8.5" fill="currentColor" opacity="0.78">FP16 worst-case rel. error κ·ε ≈ ${fp16Err >= 1 ? '≥100% (Unstable!)' : (fp16Err * 100).toFixed(2) + '%'} · FP32 ≈ ${(fp32Err * 100).toFixed(4)}%</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Compression:</strong> ${(fullP / loraP).toFixed(1)}× fewer params (${pct.toFixed(2)}% of full) &nbsp;|&nbsp; <strong>Conditioning:</strong> ${logK >= 4 ? 'Ill-conditioned — keep master weights in FP32!' : 'Well-conditioned for mixed precision.'}`;
        };
        [dEl, rEl, kEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 3. Mod. 3 — Eigenvalues, Depth & mHC Stability */
    {
      id: 'mod03',
      part: 'part1',
      partLabel: 'Part I · Linear Algebra',
      badge: 'Mod. 3',
      href: 'chapters/mod03.html',
      title: 'Eigenvalues, Depth & mHC Residual Stability',
      subtitle: 'See how repeated multiplication ρᴸ vanishes or explodes across L layers — and why Sinkhorn mHC locks ρ = 1.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}rho`, 'Layer Spectral Radius (ρ)', 0.85, 1.15, 0.01, 1.06, 'ρ = 1.06') +
          sliderHtml(`${pfx}L`, 'Network Depth (L layers)', 4, 80, 2, 48, 'L = 48') +
          selectHtml(`${pfx}mhc`, 'Residual Coupling Mode', [
            { v: 'raw', t: 'Unconstrained Residual Mixing (ρᴸ)', sel: true },
            { v: 'mhc', t: 'Manifold-Constrained Hyper-Connections (Sinkhorn ρ = 1)' },
          ]) +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="Spectral radius depth growth curve"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const rhoEl = document.getElementById(`${pfx}rho`);
        const lEl = document.getElementById(`${pfx}L`);
        const mhcEl = document.getElementById(`${pfx}mhc`);
        const update = () => {
          const rho = Number(rhoEl.value), L = Number(lEl.value), isMhc = mhcEl.value === 'mhc';
          document.getElementById(`${pfx}rho-val`).textContent = `ρ = ${rho.toFixed(2)}`;
          document.getElementById(`${pfx}L-val`).textContent = `L = ${L} layers`;
          const effRho = isMhc ? 1.0 : rho;
          const finalNorm = Math.pow(effRho, L);
          const W = 320, H = 120, padL = 32, padR = 14, padT = 16, padB = 22;
          const vals = Array.from({ length: L + 1 }, (_, i) => Math.log10(Math.max(1e-4, Math.min(1e4, Math.pow(rho, i)))));
          const toY = (lv) => H - padB - ((lv + 3) / 6) * (H - padT - padB);
          const ptsRaw = vals.map((lv, i) => `${(padL + (i / L) * (W - padL - padR)).toFixed(1)},${Math.max(padT, Math.min(H - padB, toY(lv))).toFixed(1)}`).join(' ');
          const yZero = toY(0);
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${yZero.toFixed(1)}" x2="${W - padR}" y2="${yZero.toFixed(1)}" stroke="${GREEN}" stroke-width="${isMhc ? 2.8 : 1.4}" stroke-dasharray="${isMhc ? '' : '4,3'}"/>
            <polyline fill="none" stroke="${rho > 1.01 ? RED : rho < 0.99 ? AMBER : TEAL}" stroke-width="${isMhc ? 1.5 : 2.6}" stroke-opacity="${isMhc ? 0.45 : 1}" points="${ptsRaw}"/>
            <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <text x="4" y="${padT + 6}" font-size="8" fill="currentColor" opacity="0.7">10³</text>
            <text x="6" y="${(yZero + 3).toFixed(1)}" font-size="8" fill="${GREEN}" font-weight="700">1.0</text>
            <text x="2" y="${H - padB}" font-size="8" fill="currentColor" opacity="0.7">10⁻³</text>
            <text x="${padL}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">Layer 0</text>
            <text x="${W - 52}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">Layer ${L}</text>
            <text x="${padL + 6}" y="12" font-size="8.5" fill="${isMhc ? GREEN : RED}" font-weight="700">${isMhc ? '— mHC Doubly Stochastic (Norm = 1.00×)' : '— Raw ρᴸ Amplification'}</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (isMhc || (finalNorm > 0.25 && finalNorm < 4) ? 'is-ok' : 'is-bad');
          banner.innerHTML = isMhc
            ? `<strong>mHC Signal Gain at Layer ${L}:</strong> 1.00× (exact Birkhoff polytope bound) &nbsp;|&nbsp; Raw ρᴸ would be ${Math.pow(rho, L).toExponential(2)}×.`
            : `<strong>Signal Gain ρᴸ at Layer ${L}:</strong> ${finalNorm > 100 || finalNorm < 0.01 ? finalNorm.toExponential(2) : finalNorm.toFixed(2)}× — ${finalNorm > 4 ? 'Exploding activations!' : finalNorm < 0.25 ? 'Vanishing signal!' : 'Stable propagation band.'}`;
        };
        [rhoEl, lEl, mhcEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 4. Mod. 4 — SVD Low-Rank Energy & Eckart-Young Truncation */
    {
      id: 'mod04',
      part: 'part1',
      partLabel: 'Part I · Linear Algebra',
      badge: 'Mod. 4',
      href: 'chapters/mod04.html',
      title: 'SVD Spectrum, Eckart–Young & MLA Rank Compression',
      subtitle: 'Truncate a matrix to its top-k singular values and inspect retained Frobenius energy Σσᵢ² / Σσ².',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}k`, 'Retained Rank (k of 16)', 1, 16, 1, 4, 'k = 4') +
          sliderHtml(`${pfx}alpha`, 'Spectral Decay Exponent (α)', 0.4, 2.2, 0.1, 1.2, 'α = 1.2') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="SVD singular value scree plot"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const kEl = document.getElementById(`${pfx}k`);
        const aEl = document.getElementById(`${pfx}alpha`);
        const update = () => {
          const k = Number(kEl.value), alpha = Number(aEl.value);
          document.getElementById(`${pfx}k-val`).textContent = `k = ${k} / 16`;
          document.getElementById(`${pfx}alpha-val`).textContent = `σᵢ ∝ i⁻${alpha.toFixed(1)}`;
          const sigmas = Array.from({ length: 16 }, (_, i) => Math.pow(i + 1, -alpha));
          const sq = sigmas.map((s) => s * s);
          const totalE = sq.reduce((a, b) => a + b, 0);
          const keptE = sq.slice(0, k).reduce((a, b) => a + b, 0);
          const pct = (keptE / totalE) * 100;
          const relErr = Math.sqrt(Math.max(0, 1 - keptE / totalE)) * 100;
          const W = 320, H = 120, padL = 16, padR = 12, padT = 16, padB = 22;
          const bw = (W - padL - padR) / 16 - 3;
          let cum = 0;
          const cumPts = sq.map((e, i) => {
            cum += e;
            const cx = padL + i * ((W - padL - padR) / 16) + bw / 2;
            const cy = H - padB - (cum / totalE) * (H - padT - padB);
            return `${cx.toFixed(1)},${cy.toFixed(1)}`;
          }).join(' ');
          const bars = sigmas.map((s, i) => {
            const x = padL + i * ((W - padL - padR) / 16);
            const h = s * (H - padT - padB);
            const col = i < k ? TEAL : '#CBD5E1';
            return `<rect x="${x.toFixed(1)}" y="${(H - padB - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${col}"/>`;
          }).join('');
          document.getElementById(`${pfx}svg`).innerHTML =
            bars +
            `<polyline fill="none" stroke="${GOLD}" stroke-width="2.2" points="${cumPts}"/>` +
            `<line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.25"/>` +
            `<text x="${padL}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">■ Retained σ₁…σ_${k}</text>` +
            `<text x="${W - 115}" y="12" font-size="8.5" fill="${GOLD}" font-weight="700">— Cum. Energy %</text>` +
            `<text x="${padL}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">σ₁</text>` +
            `<text x="${W - 28}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">σ₁₆</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Energy Retained:</strong> ${pct.toFixed(1)}% &nbsp;|&nbsp; <strong>Frobenius Error ‖A−Aₖ‖/‖A‖:</strong> ${relErr.toFixed(1)}% &nbsp;|&nbsp; <strong>Storage:</strong> ${((k / 16) * 100).toFixed(0)}% rank`;
        };
        [kEl, aEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 5. Mod. 5 — Graphs, Fiedler Spectral Gap & Attention as a Graph */
    {
      id: 'mod05',
      part: 'part1',
      partLabel: 'Part I · Linear Algebra',
      badge: 'Mod. 5',
      href: 'chapters/mod05.html',
      title: 'Graph Laplacian Spectral Gap (λ₂) & Attention Bridges',
      subtitle: 'Adjust inter-cluster bridge weight ε to see how Fiedler algebraic connectivity λ₂ governs mixing speed.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}eps`, 'Inter-Cluster Bridge Weight (ε)', 0.0, 1.0, 0.05, 0.15, 'ε = 0.15') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="Two-cluster graph and spectral gap"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const epsEl = document.getElementById(`${pfx}eps`);
        const update = () => {
          const eps = Number(epsEl.value);
          document.getElementById(`${pfx}eps-val`).textContent = `ε = ${eps.toFixed(2)}`;
          // Exact 2nd eigenvalue for symmetric two-triangle graph joined by two bridges of weight eps:
          // Analytic approximation matching L = D - A: lambda_2 ≈ 2*eps / (1 + 0.35*eps) * 0.95
          const lam2 = (2 * eps) / (1 + 0.25 * eps);
          const mixSteps = eps > 0.01 ? Math.ceil(1 / Math.max(lam2, 0.02)) : Infinity;
          const nodes = [
            { x: 52, y: 34, c: NAVY, l: 't₁' }, { x: 96, y: 34, c: NAVY, l: 't₂' }, { x: 74, y: 84, c: NAVY, l: 't₃' },
            { x: 224, y: 34, c: TEAL, l: 't₄' }, { x: 268, y: 34, c: TEAL, l: 't₅' }, { x: 246, y: 84, c: TEAL, l: 't₆' },
          ];
          const intra = [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3]];
          const bridges = [[1, 3], [2, 5]];
          let svg = '';
          intra.forEach(([a, b]) => {
            svg += `<line x1="${nodes[a].x}" y1="${nodes[a].y}" x2="${nodes[b].x}" y2="${nodes[b].y}" stroke="currentColor" stroke-opacity="0.35" stroke-width="2.2"/>`;
          });
          bridges.forEach(([a, b]) => {
            svg += `<line x1="${nodes[a].x}" y1="${nodes[a].y}" x2="${nodes[b].x}" y2="${nodes[b].y}" stroke="${GOLD}" stroke-width="${(0.8 + eps * 4.5).toFixed(1)}" stroke-opacity="${(0.15 + eps * 0.85).toFixed(2)}" stroke-dasharray="${eps < 0.08 ? '3,3' : ''}"/>`;
          });
          nodes.forEach((n) => {
            svg += `<circle cx="${n.x}" cy="${n.y}" r="13" fill="${n.c}" stroke="#fff" stroke-width="1.5"/>` +
              `<text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-size="9.5" fill="#fff" font-weight="700">${n.l}</text>`;
          });
          svg += `<text x="160" y="20" text-anchor="middle" font-size="9" fill="${GOLD}" font-weight="700">Bridge weight ε = ${eps.toFixed(2)}</text>`;
          svg += `<text x="160" y="110" text-anchor="middle" font-size="8.5" fill="currentColor" opacity="0.75">Fiedler λ₂ ≈ ${lam2.toFixed(2)} · ${eps === 0 ? 'Disconnected (2 components)' : eps < 0.2 ? 'Strong bottleneck' : 'Fast global information flow'}</text>`;
          document.getElementById(`${pfx}svg`).innerHTML = svg;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Fiedler Value λ₂:</strong> ${lam2.toFixed(3)} &nbsp;|&nbsp; <strong>Mixing Horizon (~1/λ₂):</strong> ${isFinite(mixSteps) ? mixSteps + ' hops' : '∞ (disconnected)'}`;
        };
        epsEl.addEventListener('input', update);
        update();
      },
    },

    /* 6. Mod. 6 — Softmax Temperature & Top-p Nucleus */
    {
      id: 'mod06',
      part: 'part2',
      partLabel: 'Part II · Calculus & Optimization',
      badge: 'Mod. 6',
      href: 'chapters/mod06.html',
      title: 'Softmax Temperature (T) & Top-p Nucleus Sampling',
      subtitle: 'Tune decoding temperature and nucleus cutoff to inspect token probabilities, entropy H, and perplexity 2ᴴ.',
      mount(el, pfx) {
        const TOKENS = ['"matrix"', '"tensor"', '"vector"', '"graph"', '"scalar"', '"field"'];
        const LOGITS = [4.2, 3.4, 2.7, 1.9, 1.2, 0.5];
        el.innerHTML =
          sliderHtml(`${pfx}temp`, 'Temperature (T)', 0.1, 3.0, 0.05, 1.0, 'T = 1.00') +
          sliderHtml(`${pfx}topp`, 'Nucleus Budget (Top-p)', 0.50, 1.00, 0.01, 0.85, 'p = 0.85') +
          `<svg id="${pfx}svg" viewBox="0 0 320 124" class="viz-svg" aria-label="Softmax token probability chart"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const tEl = document.getElementById(`${pfx}temp`);
        const pEl = document.getElementById(`${pfx}topp`);
        const update = () => {
          const T = Number(tEl.value), topP = Number(pEl.value);
          document.getElementById(`${pfx}temp-val`).textContent = `T = ${T.toFixed(2)}`;
          document.getElementById(`${pfx}topp-val`).textContent = `p = ${topP.toFixed(2)}`;
          const scaled = LOGITS.map((z) => z / T);
          const mx = Math.max(...scaled);
          const exps = scaled.map((z) => Math.exp(z - mx));
          const Z = exps.reduce((a, b) => a + b, 0);
          const probs = exps.map((e) => e / Z);
          let cum = 0;
          const kept = probs.map((p) => { const k = cum < topP; cum += p; return k; });
          const H = -probs.reduce((s, p) => (p > 1e-12 ? s + p * Math.log2(p) : s), 0);
          const ppl = Math.pow(2, H);
          const rows = probs.map((p, i) => {
            const y = 8 + i * 19;
            const bw = Math.max(2, p * 185);
            return `<text x="6" y="${y + 11}" font-size="9" font-family="monospace" fill="currentColor" opacity="${kept[i] ? 1 : 0.45}">${TOKENS[i]}</text>` +
              `<rect x="74" y="${y + 2}" width="188" height="12" rx="3" fill="currentColor" fill-opacity="0.09"/>` +
              `<rect x="74" y="${y + 2}" width="${bw.toFixed(1)}" height="12" rx="3" fill="${kept[i] ? TEAL : '#94A3B8'}"/>` +
              `<text x="268" y="${y + 11}" font-size="9" font-family="monospace" fill="currentColor">${(p * 100).toFixed(1)}%</text>`;
          }).join('');
          document.getElementById(`${pfx}svg`).innerHTML = rows;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Entropy H:</strong> ${H.toFixed(2)} bits &nbsp;|&nbsp; <strong>Perplexity 2ᴴ:</strong> ${ppl.toFixed(2)} &nbsp;|&nbsp; <strong>Nucleus:</strong> ${kept.filter(Boolean).length}/6 tokens`;
        };
        [tEl, pEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 7. Mod. 7 — Backpropagation Chain Rule & Residual Skip Highways */
    {
      id: 'mod07',
      part: 'part2',
      partLabel: 'Part II · Calculus & Optimization',
      badge: 'Mod. 7',
      href: 'chapters/mod07.html',
      title: 'Backpropagation Chain Rule & Gradient Flow (VJP)',
      subtitle: 'Compare backward gradient norms across L layers for Sigmoid, Tanh, ReLU, and Residual Skip connections.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}L`, 'Network Depth (L layers)', 4, 48, 2, 24, 'L = 24') +
          selectHtml(`${pfx}act`, 'Layer Jacobian Scale', [
            { v: '0.25', t: 'Sigmoid (max derivative 0.25 — vanishes fast)' },
            { v: '0.68', t: 'Tanh (typical derivative ~0.68 — decays)' },
            { v: '0.96', t: 'ReLU + LayerNorm (~0.96 — mild decay)' },
            { v: '1.00', t: 'Pre-Norm Residual Highway (1 + ∂F/∂x ≈ 1.0)', sel: true },
          ]) +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="Backprop gradient magnitude across layers"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const lEl = document.getElementById(`${pfx}L`);
        const aEl = document.getElementById(`${pfx}act`);
        const update = () => {
          const L = Number(lEl.value), g = Number(aEl.value);
          document.getElementById(`${pfx}L-val`).textContent = `L = ${L} layers`;
          const W = 320, H = 120, padL = 24, padR = 14, padT = 16, padB = 22;
          const ptsCur = Array.from({ length: L + 1 }, (_, i) => {
            const norm = Math.pow(g, i);
            const x = padL + (i / L) * (W - padL - padR);
            const y = H - padB - Math.min(1, norm) * (H - padT - padB);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          }).join(' ');
          const ptsSig = Array.from({ length: L + 1 }, (_, i) => {
            const norm = Math.pow(0.25, i);
            const x = padL + (i / L) * (W - padL - padR);
            const y = H - padB - Math.min(1, norm) * (H - padT - padB);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          }).join(' ');
          const finalG = Math.pow(g, L);
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <polyline fill="none" stroke="${RED}" stroke-width="1.6" stroke-dasharray="4,3" points="${ptsSig}"/>
            <polyline fill="none" stroke="${TEAL}" stroke-width="2.6" points="${ptsCur}"/>
            <text x="${padL + 4}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">— Selected (∂ = ${g})</text>
            <text x="${W - 102}" y="12" font-size="8.5" fill="${RED}" font-weight="700">--- Sigmoid (0.25)</text>
            <text x="${padL}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">Output Layer</text>
            <text x="${W - 64}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">Input (−${L})</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (finalG >= 0.2 ? 'is-ok' : 'is-bad');
          banner.innerHTML = `<strong>Input-Layer Gradient Norm:</strong> ${finalG < 1e-3 ? finalG.toExponential(2) : finalG.toFixed(3)}× &nbsp;|&nbsp; ${finalG >= 0.2 ? 'Healthy gradient flow to early layers.' : 'Vanishing gradient — early layers stop learning!'}`;
        };
        [lEl, aEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 8. Mod. 8 — Optimization: GD Step Bound (2/λ_max) & Muon */
    {
      id: 'mod08',
      part: 'part2',
      partLabel: 'Part II · Calculus & Optimization',
      badge: 'Mod. 8',
      href: 'chapters/mod08.html',
      title: 'Gradient Descent Stability Bound (η < 2/λₘₐₓ) & Muon',
      subtitle: 'Push learning rate η past 2/λₘₐₓ to trigger oscillation/divergence, or switch to orthogonalized Muon steps.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}eta`, 'Learning Rate (η)', 0.05, 1.25, 0.05, 0.45, 'η = 0.45') +
          sliderHtml(`${pfx}lam`, 'Max Curvature (λₘₐₓ)', 1.0, 4.0, 0.2, 2.0, 'λₘₐₓ = 2.0') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="Optimization convergence trajectory"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const etaEl = document.getElementById(`${pfx}eta`);
        const lamEl = document.getElementById(`${pfx}lam`);
        const update = () => {
          const eta = Number(etaEl.value), lam = Number(lamEl.value);
          document.getElementById(`${pfx}eta-val`).textContent = `η = ${eta.toFixed(2)}`;
          document.getElementById(`${pfx}lam-val`).textContent = `λₘₐₓ = ${lam.toFixed(1)} (bound 2/λ = ${(2 / lam).toFixed(2)})`;
          const factor = 1 - eta * lam;
          const steps = 16;
          const gd = [];
          const muon = [];
          let xG = 1.0, xM = 1.0;
          for (let t = 0; t <= steps; t += 1) {
            gd.push(Math.min(2.5, Math.abs(xG)));
            muon.push(Math.abs(xM));
            xG *= factor;
            // Orthogonalized Muon step normalizes curvature to effective λ=1
            xM *= Math.max(0.05, 1 - Math.min(0.85, eta * 0.9));
          }
          const W = 320, H = 120, padL = 24, padR = 14, padT = 16, padB = 22;
          const toPts = (arr) => arr.map((v, i) => {
            const px = padL + (i / steps) * (W - padL - padR);
            const py = H - padB - (Math.min(2.2, v) / 2.2) * (H - padT - padB);
            return `${px.toFixed(1)},${py.toFixed(1)}`;
          }).join(' ');
          const div = Math.abs(factor) >= 1.0;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <polyline fill="none" stroke="${div ? RED : NAVY}" stroke-width="2.4" points="${toPts(gd)}"/>
            <polyline fill="none" stroke="${TEAL}" stroke-width="2.2" stroke-dasharray="5,3" points="${toPts(muon)}"/>
            <text x="${padL + 4}" y="12" font-size="8.5" fill="${div ? RED : NAVY}" font-weight="700">— GD |1−ηλ|=${Math.abs(factor).toFixed(2)}</text>
            <text x="${W - 118}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">--- Muon Polar Step</text>
            <text x="${padL}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">Step 0</text>
            <text x="${W - 44}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">Step ${steps}</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (div ? 'is-bad' : 'is-ok');
          banner.innerHTML = div
            ? `<strong>Divergent!</strong> η (${eta.toFixed(2)}) ≥ 2/λₘₐₓ (${(2 / lam).toFixed(2)}) → |1 − ηλ| = ${Math.abs(factor).toFixed(2)} ≥ 1.`
            : `<strong>Convergent (${factor < 0 ? 'damped oscillation' : 'monotonic'}):</strong> |1 − ηλ| = ${Math.abs(factor).toFixed(2)} &nbsp;|&nbsp; Stability bound η &lt; ${(2 / lam).toFixed(2)}.`;
        };
        [etaEl, lamEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 9. Mod. 9 — Bayesian Posterior Updating & Monte Carlo Error */
    {
      id: 'mod09',
      part: 'part3',
      partLabel: 'Part III · Probability & Info',
      badge: 'Mod. 9',
      href: 'chapters/mod09.html',
      title: 'Bayesian Beta–Binomial Posterior & MC Variance',
      subtitle: 'Observe how new data shifts a Beta prior toward the empirical rate while uncertainty shrinks as 1/√N.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}obs`, 'Observed Trials (N)', 2, 100, 2, 20, 'N = 20') +
          sliderHtml(`${pfx}rate`, 'Observed Success Rate', 10, 95, 5, 75, '75%') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="Bayesian prior and posterior density"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const nEl = document.getElementById(`${pfx}obs`);
        const rEl = document.getElementById(`${pfx}rate`);
        const update = () => {
          const N = Number(nEl.value), rate = Number(rEl.value) / 100;
          const k = Math.round(N * rate);
          document.getElementById(`${pfx}obs-val`).textContent = `N = ${N} (${k} hits)`;
          document.getElementById(`${pfx}rate-val`).textContent = `${Math.round(rate * 100)}%`;
          // Prior Beta(3, 3) centered at 0.5
          const a0 = 3, b0 = 3;
          const a1 = a0 + k, b1 = b0 + (N - k);
          const meanPost = a1 / (a1 + b1);
          const sdPost = Math.sqrt((a1 * b1) / ((a1 + b1) ** 2 * (a1 + b1 + 1)));
          const xs = Array.from({ length: 81 }, (_, i) => 0.01 + (0.98 * i) / 80);
          const betaShape = (x, a, b) => Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x));
          const pr = xs.map((x) => betaShape(x, a0, b0));
          const po = xs.map((x) => betaShape(x, a1, b1));
          const maxPr = Math.max(...pr), maxPo = Math.max(...po);
          const W = 320, H = 120, padL = 18, padR = 14, padT = 16, padB = 22;
          const toPts = (arr, mx) => arr.map((v, i) => `${(padL + (i / 80) * (W - padL - padR)).toFixed(1)},${(H - padB - (v / mx) * (H - padT - padB)).toFixed(1)}`).join(' ');
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
            <polyline fill="none" stroke="${GOLD}" stroke-width="1.9" stroke-dasharray="4,3" points="${toPts(pr, maxPr)}"/>
            <polyline fill="none" stroke="${TEAL}" stroke-width="2.6" points="${toPts(po, maxPo)}"/>
            <text x="${padL + 2}" y="12" font-size="8.5" fill="${GOLD}" font-weight="700">--- Prior Beta(3,3)</text>
            <text x="${W - 116}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">— Posterior Beta(${a1},${b1})</text>
            <text x="${padL}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">0.0</text>
            <text x="${(W / 2 - 8).toFixed(0)}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">0.5</text>
            <text x="${W - 26}" y="${H - 6}" font-size="8.5" fill="currentColor" opacity="0.7">1.0</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Posterior Mean:</strong> ${(meanPost * 100).toFixed(1)}% &nbsp;|&nbsp; <strong>Posterior SD (∝1/√N):</strong> ±${(sdPost * 100).toFixed(1)} pts`;
        };
        [nEl, rEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 10. Mod. 10 — Forward vs. Reverse KL Divergence */
    {
      id: 'mod10',
      part: 'part3',
      partLabel: 'Part III · Probability & Info',
      badge: 'Mod. 10',
      href: 'chapters/mod10.html',
      title: 'Forward KL (MLE) vs. Reverse KL (RL / Distillation)',
      subtitle: 'See why Forward KL covers all modes (broad/blurry) while Reverse KL locks sharply onto a single mode.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}sep`, 'Bimodal Target Separation (Δ)', 1.0, 5.0, 0.2, 3.2, 'Δ = 3.2') +
          selectHtml(`${pfx}mode`, 'Student Fitting Objective', [
            { v: 'forward', t: 'Forward KL(p‖q) — Mode-Covering (MLE)', sel: true },
            { v: 'reverse', t: 'Reverse KL(q‖p) — Mode-Seeking (RL / Distill)' },
          ]) +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="KL divergence comparison"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const sepEl = document.getElementById(`${pfx}sep`);
        const modeEl = document.getElementById(`${pfx}mode`);
        const update = () => {
          const sep = Number(sepEl.value), mode = modeEl.value;
          document.getElementById(`${pfx}sep-val`).textContent = `Δ = ${sep.toFixed(1)}`;
          const xs = Array.from({ length: 101 }, (_, i) => (i - 50) * 0.12);
          const g = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
          const pRaw = xs.map((x) => 0.5 * g(x, -sep / 2, 0.8) + 0.5 * g(x, sep / 2, 0.8));
          const qRaw = mode === 'forward'
            ? xs.map((x) => g(x, 0, Math.sqrt(0.64 + (sep / 2) ** 2)))
            : xs.map((x) => g(x, sep / 2, 0.82));
          const pSum = pRaw.reduce((a, b) => a + b, 0);
          const qSum = qRaw.reduce((a, b) => a + b, 0);
          const p = pRaw.map((v) => Math.max(v / pSum, 1e-12));
          const q = qRaw.map((v) => Math.max(v / qSum, 1e-12));
          const fwdKl = p.reduce((s, pi, i) => s + pi * Math.log(pi / q[i]), 0);
          const revKl = q.reduce((s, qi, i) => s + qi * Math.log(qi / p[i]), 0);
          const W = 320, H = 120, padL = 16, padR = 16, padT = 16, padB = 18;
          const maxV = Math.max(...p, ...q);
          const toPts = (arr) => arr.map((v, i) => `${(padL + (i / 100) * (W - padL - padR)).toFixed(1)},${(H - padB - (v / maxV) * (H - padT - padB)).toFixed(1)}`).join(' ');
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.25"/>
            <polyline fill="none" stroke="${NAVY}" stroke-width="2.4" points="${toPts(p)}"/>
            <polyline fill="none" stroke="${TEAL}" stroke-width="2.4" stroke-dasharray="5,3" points="${toPts(q)}"/>
            <text x="${padL + 2}" y="12" font-size="8.5" fill="${NAVY}" font-weight="700">— Target p(x)</text>
            <text x="${W - 102}" y="12" font-size="8.5" fill="${TEAL}" font-weight="700">--- Model q(x)</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Forward KL(p‖q):</strong> ${fwdKl.toFixed(2)} nats &nbsp;|&nbsp; <strong>Reverse KL(q‖p):</strong> ${revKl.toFixed(2)} nats<br>` +
            `<small>${mode === 'forward' ? 'Mode-covering: spreads probability across the valley so no true mode has zero mass.' : 'Mode-seeking: commits sharply to one mode and avoids placing mass where p ≈ 0.'}</small>`;
        };
        [sepEl, modeEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 11. Mod. 11 — Transformer KV Cache & GQA VRAM Budget */
    {
      id: 'mod11',
      part: 'part4',
      partLabel: 'Part IV · Architectures & Eval',
      badge: 'Mod. 11',
      href: 'chapters/mod11.html',
      title: 'Transformer KV Cache, GQA & H100 VRAM Budget',
      subtitle: 'Watch long-context KV cache compete with model weights inside an 80 GB H100 GPU across BF16, FP8 & NVFP4.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}L`, 'Layers (L)', 12, 128, 4, 64, '64 layers') +
          sliderHtml(`${pfx}H`, 'KV Heads (GQA)', 1, 64, 1, 8, '8 KV heads') +
          sliderHtml(`${pfx}N`, 'Context Length (N)', 4, 256, 4, 64, '64K tokens') +
          selectHtml(`${pfx}B`, 'KV Precision', [
            { v: '2', t: 'BF16 / FP16 (2 bytes)', sel: true },
            { v: '1', t: 'FP8 (1 byte)' },
            { v: '0.5', t: 'INT4 / NVFP4 (0.5 bytes)' },
          ]) +
          `<svg id="${pfx}svg" viewBox="0 0 320 90" class="viz-svg" aria-label="H100 80GB VRAM budget bar"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const lEl = document.getElementById(`${pfx}L`), hEl = document.getElementById(`${pfx}H`),
          nEl = document.getElementById(`${pfx}N`), bEl = document.getElementById(`${pfx}B`);
        const update = () => {
          const L = Number(lEl.value), Hh = Number(hEl.value), ctxK = Number(nEl.value), bytes = Number(bEl.value);
          document.getElementById(`${pfx}L-val`).textContent = `${L} layers`;
          document.getElementById(`${pfx}H-val`).textContent = `${Hh} KV heads (d_h=128)`;
          document.getElementById(`${pfx}N-val`).textContent = `${ctxK}K tokens`;
          const kvGB = (2 * L * Hh * 128 * (ctxK * 1000) * bytes) / 1e9;
          const mhaGB = (2 * L * 64 * 128 * (ctxK * 1000) * bytes) / 1e9;
          const cap = 80;
          const fillW = Math.min(280, (kvGB / cap) * 280);
          const col = kvGB > cap ? RED : kvGB > 56 ? AMBER : TEAL;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <text x="16" y="18" font-size="9" fill="currentColor" font-weight="700">KV Cache vs. Single 80 GB H100 Capacity</text>
            <rect x="16" y="28" width="280" height="24" rx="5" fill="currentColor" fill-opacity="0.1"/>
            <rect x="16" y="28" width="${fillW.toFixed(1)}" height="24" rx="5" fill="${col}"/>
            <line x1="296" y1="24" x2="296" y2="58" stroke="${RED}" stroke-width="2" stroke-dasharray="3,2"/>
            <text x="22" y="44" font-size="9.5" fill="${fillW > 70 ? '#fff' : 'currentColor'}" font-weight="700">${kvGB.toFixed(2)} GB (${((kvGB / cap) * 100).toFixed(0)}% of H100)</text>
            <text x="16" y="74" font-size="8.5" fill="currentColor" opacity="0.78">GQA savings vs. 64-head MHA (${mhaGB.toFixed(1)} GB): ${(mhaGB / Math.max(kvGB, 0.01)).toFixed(1)}× smaller KV cache</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (kvGB > cap ? 'is-bad' : 'is-ok');
          banner.innerHTML = `<strong>KV Cache Footprint:</strong> ${kvGB.toFixed(2)} GB &nbsp;|&nbsp; ${kvGB > cap ? 'Exceeds single 80 GB H100 — switch to FP8/NVFP4 or MLA!' : 'Fits cleanly inside single 80 GB H100.'}`;
        };
        [lEl, hEl, nEl, bEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 12. Mod. 12 — Diffusion vs. Rectified Flow Matching Paths */
    {
      id: 'mod12',
      part: 'part4',
      partLabel: 'Part IV · Architectures & Eval',
      badge: 'Mod. 12',
      href: 'chapters/mod12.html',
      title: 'Diffusion (VP-SDE) vs. Rectified Flow Matching',
      subtitle: 'Scrub time t ∈ [0,1] to see why straight Flow Matching paths require far fewer ODE sampling steps (NFE).',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}t`, 'Integration Time (t: Noise → Data)', 0, 1, 0.02, 0.5, 't = 0.50') +
          sliderHtml(`${pfx}nfe`, 'ODE Sampling Steps (NFE)', 1, 50, 1, 8, '8 steps') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="Flow matching vs diffusion trajectories"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const tEl = document.getElementById(`${pfx}t`);
        const nEl = document.getElementById(`${pfx}nfe`);
        const update = () => {
          const t = Number(tEl.value), nfe = Number(nEl.value);
          document.getElementById(`${pfx}t-val`).textContent = `t = ${t.toFixed(2)}`;
          document.getElementById(`${pfx}nfe-val`).textContent = `${nfe} steps`;
          const x0 = 36, y0 = 96, x1 = 284, y1 = 26;
          // Straight rectified flow: (1-t)x0 + t*x1
          const fx = x0 + t * (x1 - x0);
          const fy = y0 + t * (y1 - y0);
          // Curved diffusion path: sin deviation
          const dxAt = (u) => x0 + u * (x1 - x0);
          const dyAt = (u) => y0 + u * (y1 - y0) - 34 * Math.sin(Math.PI * u);
          const curvedPts = Array.from({ length: 41 }, (_, i) => {
            const u = i / 40;
            return `${dxAt(u).toFixed(1)},${dyAt(u).toFixed(1)}`;
          }).join(' ');
          const eulerErrFlow = 0.02 / Math.sqrt(nfe);
          const eulerErrDiff = 0.48 / Math.max(1, nfe * 0.6);
          document.getElementById(`${pfx}svg`).innerHTML = `
            <circle cx="${x0}" cy="${y0}" r="5" fill="${GOLD}"/><text x="${x0 - 16}" y="${y0 + 14}" font-size="8.5" fill="currentColor">Noise x₀</text>
            <circle cx="${x1}" cy="${y1}" r="5" fill="${NAVY}"/><text x="${x1 - 24}" y="${y1 - 8}" font-size="8.5" fill="currentColor">Data x₁</text>
            <polyline fill="none" stroke="${AMBER}" stroke-width="2" stroke-dasharray="4,3" points="${curvedPts}"/>
            <line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${TEAL}" stroke-width="2.6"/>
            <circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="6" fill="${TEAL}" stroke="#fff" stroke-width="1.5"/>
            <circle cx="${dxAt(t).toFixed(1)}" cy="${dyAt(t).toFixed(1)}" r="5" fill="${AMBER}" stroke="#fff" stroke-width="1.5"/>
            <text x="16" y="14" font-size="8.5" fill="${TEAL}" font-weight="700">— Rectified Flow (straight)</text>
            <text x="172" y="14" font-size="8.5" fill="${AMBER}" font-weight="700">--- VP-SDE (curved)</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>At ${nfe} NFE:</strong> Flow Discretization Err ≈ ${eulerErrFlow.toFixed(3)} vs. Curved Diffusion ≈ ${eulerErrDiff.toFixed(3)} (${(eulerErrDiff / eulerErrFlow).toFixed(1)}× tighter)`;
        };
        [tEl, nEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 13. Mod. 13 — RLHF, DPO & GRPO Group-Relative Advantage */
    {
      id: 'mod13',
      part: 'part4',
      partLabel: 'Part IV · Architectures & Eval',
      badge: 'Mod. 13',
      href: 'chapters/mod13.html',
      title: 'DPO Margin & GRPO Group-Relative Advantage',
      subtitle: 'Adjust verifiable pass rate and KL penalty β to see how GRPO normalizes rewards without a critic network.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}pass`, 'Group Rollouts Passing Verifier (of 8)', 1, 7, 1, 3, '3 / 8 pass') +
          sliderHtml(`${pfx}beta`, 'DPO / GRPO KL Penalty (β)', 0.02, 0.50, 0.02, 0.10, 'β = 0.10') +
          `<svg id="${pfx}svg" viewBox="0 0 320 120" class="viz-svg" aria-label="GRPO normalized group advantage bars"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const pEl = document.getElementById(`${pfx}pass`);
        const bEl = document.getElementById(`${pfx}beta`);
        const update = () => {
          const G = 8, k = Number(pEl.value), beta = Number(bEl.value);
          document.getElementById(`${pfx}pass-val`).textContent = `${k} / ${G} rollouts pass`;
          document.getElementById(`${pfx}beta-val`).textContent = `β = ${beta.toFixed(2)}`;
          const rewards = Array.from({ length: G }, (_, i) => (i < k ? 1 : 0));
          const mu = k / G;
          const sd = Math.sqrt(mu * (1 - mu)) || 1;
          const adv = rewards.map((r) => (r - mu) / sd);
          const midY = 64, scale = 22;
          const bars = adv.map((a, i) => {
            const x = 18 + i * 36;
            const h = Math.abs(a) * scale;
            const y = a >= 0 ? midY - h : midY;
            const col = a >= 0 ? GREEN : RED;
            return `<rect x="${x}" y="${y.toFixed(1)}" width="24" height="${h.toFixed(1)}" rx="3" fill="${col}"/>` +
              `<text x="${x + 12}" y="${(a >= 0 ? y - 4 : y + h + 10).toFixed(1)}" text-anchor="middle" font-size="8" font-family="monospace" fill="currentColor">${a >= 0 ? '+' : ''}${a.toFixed(1)}</text>`;
          }).join('');
          document.getElementById(`${pfx}svg`).innerHTML =
            `<line x1="12" y1="${midY}" x2="308" y2="${midY}" stroke="currentColor" stroke-opacity="0.35"/>` +
            bars +
            `<text x="16" y="12" font-size="8.5" fill="${GREEN}" font-weight="700">■ Positive Advantage Aᵢ &gt; 0 (Reinforced)</text>` +
            `<text x="206" y="12" font-size="8.5" fill="${RED}" font-weight="700">■ Penalized Aᵢ &lt; 0</text>`;
          document.getElementById(`${pfx}out`).innerHTML =
            `<strong>Pass Advantage:</strong> +${adv[0].toFixed(2)}σ &nbsp;|&nbsp; <strong>Fail Advantage:</strong> ${adv[G - 1].toFixed(2)}σ &nbsp;|&nbsp; <strong>KL Anchor β:</strong> ${beta.toFixed(2)} (${beta < 0.06 ? 'aggressive exploration' : 'tight reference anchor'})`;
        };
        [pEl, bEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },

    /* 14. Mod. 14 — Paired Benchmark Significance & 95% CI */
    {
      id: 'mod14',
      part: 'part4',
      partLabel: 'Part IV · Architectures & Eval',
      badge: 'Mod. 14',
      href: 'chapters/mod14.html',
      title: 'Paired Benchmark Significance & 95% Confidence Interval',
      subtitle: 'Test whether a claimed leaderboard gain (+pts) clears zero under paired item-level uncertainty.',
      mount(el, pfx) {
        el.innerHTML =
          sliderHtml(`${pfx}gap`, 'Claimed Model A−B Gap', 0.2, 6.0, 0.1, 2.0, '+2.0 pts') +
          sliderHtml(`${pfx}n`, 'Paired Questions (n)', 50, 2000, 25, 500, 'n = 500') +
          sliderHtml(`${pfx}dis`, 'Item Disagreement Rate', 2, 25, 1, 8, '8%') +
          `<svg id="${pfx}svg" viewBox="0 0 320 92" class="viz-svg" aria-label="Paired 95% confidence interval chart"></svg>` +
          `<div class="calc-result-banner" id="${pfx}out"></div>`;
        const gEl = document.getElementById(`${pfx}gap`), nEl = document.getElementById(`${pfx}n`), dEl = document.getElementById(`${pfx}dis`);
        const update = () => {
          const gap = Number(gEl.value) / 100, n = Number(nEl.value), pDis = Number(dEl.value) / 100;
          document.getElementById(`${pfx}gap-val`).textContent = `+${(gap * 100).toFixed(1)} pts`;
          document.getElementById(`${pfx}n-val`).textContent = `n = ${n} items`;
          document.getElementById(`${pfx}dis-val`).textContent = `${Math.round(pDis * 100)}% disagree`;
          const varD = Math.max(0.0001, pDis - gap * gap);
          const se = Math.sqrt(varD / n);
          const z = gap / se;
          const lo = (gap - 1.96 * se) * 100;
          const hi = (gap + 1.96 * se) * 100;
          const minN = Math.ceil((1.96 * 1.96 * varD) / Math.max(gap * gap, 1e-6));
          const sig = z >= 1.96;
          // Plot axis from -4 to +10 pts
          const toX = (pts) => 20 + ((Math.max(-4, Math.min(10, pts)) + 4) / 14) * 280;
          const x0 = toX(0), xLo = toX(lo), xMid = toX(gap * 100), xHi = toX(hi);
          const col = sig ? GREEN : AMBER;
          document.getElementById(`${pfx}svg`).innerHTML = `
            <line x1="20" y1="54" x2="300" y2="54" stroke="currentColor" stroke-opacity="0.28"/>
            <line x1="${x0.toFixed(1)}" y1="18" x2="${x0.toFixed(1)}" y2="66" stroke="${RED}" stroke-width="1.8" stroke-dasharray="3,3"/>
            <line x1="${xLo.toFixed(1)}" y1="42" x2="${xHi.toFixed(1)}" y2="42" stroke="${col}" stroke-width="4" stroke-linecap="round"/>
            <circle cx="${xMid.toFixed(1)}" cy="42" r="5.5" fill="${col}" stroke="#fff" stroke-width="1.5"/>
            <text x="${x0.toFixed(1)}" y="80" text-anchor="middle" font-size="8.5" fill="${RED}" font-weight="700">0 (No Gain)</text>
            <text x="${xMid.toFixed(1)}" y="24" text-anchor="middle" font-size="8.5" fill="${col}" font-weight="700">95% CI: [${lo.toFixed(1)}, +${hi.toFixed(1)}] pts</text>`;
          const banner = document.getElementById(`${pfx}out`);
          banner.className = 'calc-result-banner ' + (sig ? 'is-ok' : 'is-bad');
          banner.innerHTML =
            `<strong>Paired SE:</strong> ${(se * 100).toFixed(2)} pts &nbsp;|&nbsp; <strong>z = ${z.toFixed(2)}</strong> (${sig ? '✓ p < 0.05 significant' : '⚠ Not significant — crosses 0'}) &nbsp;|&nbsp; <strong>Min n:</strong> ${minN.toLocaleString()}`;
        };
        [gEl, nEl, dEl].forEach((x) => x.addEventListener('input', update));
        update();
      },
    },
  ];

  // 1. Mount Full Visualizer Studio on visualizers.html
  const studio = document.getElementById('viz-studio');
  if (studio) {
    const grid = document.getElementById('viz-studio-grid');
    const renderStudio = (filter) => {
      grid.innerHTML = '';
      LABS.filter((lab) => filter === 'all' || lab.part === filter).forEach((lab) => {
        const card = document.createElement('section');
        card.className = 'calc-card';
        card.innerHTML = `
          <div class="viz-card-head">
            <span class="resource-pack-badge">${esc(lab.badge)}</span>
            <a class="viz-chapter-link" href="./${lab.href}#chapter-visualizer">Open ${esc(lab.badge)} →</a>
          </div>
          <h2>${esc(lab.title)}</h2>
          <p class="viz-card-sub">${esc(lab.subtitle)}</p>
          <div class="viz-body"></div>`;
        grid.appendChild(card);
        lab.mount(card.querySelector('.viz-body'), `st_${lab.id}_`);
      });
    };
    studio.querySelectorAll('[data-viz-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        studio.querySelectorAll('[data-viz-filter]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        renderStudio(btn.getAttribute('data-viz-filter') || 'all');
      });
    });
    renderStudio('all');
  }

  // 2. Mount In-Chapter Embedded Visualizer on chapters/modXX.html
  document.querySelectorAll('[data-chapter-viz]').forEach((host) => {
    const vizId = host.getAttribute('data-chapter-viz');
    const lab = LABS.find((l) => l.id === vizId);
    if (!lab) return;
    const body = host.querySelector('.chapter-viz-body');
    const titleEl = host.querySelector('.chapter-viz-title');
    const subEl = host.querySelector('.chapter-viz-sub');
    if (titleEl) titleEl.textContent = lab.title;
    if (subEl) subEl.textContent = lab.subtitle;
    if (body) lab.mount(body, `ch_${lab.id}_`);
    const toggleBtn = host.querySelector('[data-viz-toggle]');
    if (toggleBtn && body) {
      toggleBtn.addEventListener('click', () => {
        const collapsed = host.classList.toggle('is-collapsed');
        toggleBtn.textContent = collapsed ? 'Show' : 'Hide';
        toggleBtn.setAttribute('aria-expanded', String(!collapsed));
      });
    }
  });
})();
