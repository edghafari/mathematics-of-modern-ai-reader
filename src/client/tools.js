/* ==========================================================================
   Interactive AI-Math Tools for The Mathematics of Modern AI
   1. Interactive AI-Math Visualizer Studio (visualizers.html)
   2. Capstone Model-Report Auditor (auditor.html)
   3. Timed Quantitative Mastery Exam (exam.html)
   4. KaTeX Spaced-Repetition Flashcard Studio (flashcards.html)
   5. Math-to-Frontier-AI Coverage Matrix (map.html)
   ========================================================================== */
(function () {
  function rerenderMath(el) {
    if (typeof window.renderMathInElement === 'function' && el) {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
        ],
        throwOnError: false,
      });
    }
  }

  /* ========================================================================
     1. INTERACTIVE AI-MATH VISUALIZER STUDIO (visualizers.html)
     ======================================================================== */
  const vizRoot = document.getElementById('math-visualizers');
  if (vizRoot) {
    // 1A. High-Dimensional Cosine Concentration
    const dimSlider = document.getElementById('viz-dim');
    function updateCosine() {
      const d = Number(dimSlider.value);
      document.getElementById('viz-dim-val').textContent = `d = ${d.toLocaleString()}`;
      const sd = 1 / Math.sqrt(d);
      const band = 1.96 * sd;
      document.getElementById('viz-cos-out').innerHTML =
        `<strong>Std Dev $\\sigma = 1/\\sqrt{d}$:</strong> ${(sd).toFixed(4)} &nbsp;|&nbsp; <strong>95% Cosine Band:</strong> [${(-band).toFixed(3)}, +${band.toFixed(3)}]<br>` +
        `<small>${d >= 512 ? 'Random vectors are nearly orthogonal — enabling high-capacity superposition with small cross-talk.' : 'Low dimension: random vectors frequently show large accidental cosine overlap.'}</small>`;

      const svg = document.getElementById('viz-cos-svg');
      if (svg) {
        const W = 300, H = 120, padL = 24, padB = 22, padT = 10, padR = 12;
        const xs = [];
        for (let i = 0; i <= 80; i += 1) xs.push(-1 + (2 * i) / 80);
        const pdf = (x, s) => Math.exp(-0.5 * (x / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
        const maxRef = pdf(0, Math.max(sd, 0.08));
        const ptsRef = xs.map((x) => {
          const px = padL + ((x + 1) / 2) * (W - padL - padR);
          const py = H - padB - Math.min(1, pdf(x, 1 / Math.sqrt(3)) / maxRef) * (H - padT - padB);
          return `${px.toFixed(1)},${py.toFixed(1)}`;
        }).join(' ');
        const ptsCur = xs.map((x) => {
          const px = padL + ((x + 1) / 2) * (W - padL - padR);
          const py = H - padB - Math.min(1, pdf(x, Math.max(sd, 0.05)) / pdf(0, Math.max(sd, 0.05))) * (H - padT - padB);
          return `${px.toFixed(1)},${py.toFixed(1)}`;
        }).join(' ');
        svg.innerHTML = `
          <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.28"/>
          <line x1="${((padL + W - padR) / 2).toFixed(1)}" y1="${padT}" x2="${((padL + W - padR) / 2).toFixed(1)}" y2="${H - padB}" stroke="currentColor" stroke-dasharray="3,3" stroke-opacity="0.25"/>
          <polyline fill="none" stroke="#AA9868" stroke-width="1.8" stroke-dasharray="4,3" points="${ptsRef}"/>
          <polyline fill="none" stroke="#0B5D6B" stroke-width="2.6" points="${ptsCur}"/>
          <text x="${padL}" y="${H - 6}" font-size="9" fill="currentColor" opacity="0.7">-1.0</text>
          <text x="${((padL + W - padR) / 2 - 8).toFixed(1)}" y="${H - 6}" font-size="9" fill="currentColor" opacity="0.7">0.0</text>
          <text x="${W - 28}" y="${H - 6}" font-size="9" fill="currentColor" opacity="0.7">+1.0</text>
          <text x="${padL + 4}" y="18" font-size="8.5" fill="#AA9868" font-weight="700">--- d=3</text>
          <text x="${W - 86}" y="18" font-size="8.5" fill="#0B5D6B" font-weight="700">— d=${d}</text>`;
      }
      rerenderMath(document.getElementById('viz-cos-out'));
    }

    // 1B. Softmax Temperature & Top-p Nucleus Explorer
    const TOKENS = ['"matrix"', '"tensor"', '"vector"', '"graph"', '"scalar"', '"field"'];
    const LOGITS = [4.2, 3.4, 2.7, 1.9, 1.2, 0.5];
    const tempEl = document.getElementById('viz-temp');
    const toppEl = document.getElementById('viz-topp');
    function updateSoftmax() {
      const T = Number(tempEl.value);
      const topP = Number(toppEl.value);
      document.getElementById('viz-temp-val').textContent = `T = ${T.toFixed(2)}`;
      document.getElementById('viz-topp-val').textContent = `p = ${topP.toFixed(2)}`;
      const scaled = LOGITS.map((z) => z / T);
      const mx = Math.max(...scaled);
      const exps = scaled.map((z) => Math.exp(z - mx));
      const Z = exps.reduce((a, b) => a + b, 0);
      const probs = exps.map((e) => e / Z);

      let cum = 0;
      const inNucleus = probs.map((p) => {
        const keep = cum < topP;
        cum += p;
        return keep;
      });
      const keptCount = inNucleus.filter(Boolean).length;
      const H = -probs.reduce((s, p) => (p > 1e-12 ? s + p * Math.log2(p) : s), 0);
      const ppl = Math.pow(2, H);

      const barsEl = document.getElementById('viz-softmax-bars');
      if (barsEl) {
        barsEl.innerHTML = probs.map((p, i) => `
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;font-size:0.8rem">
            <span style="width:66px;font-family:var(--font-mono);color:${inNucleus[i] ? 'var(--gw-navy)' : 'var(--ink-muted)'}">${TOKENS[i]}</span>
            <div style="flex:1;height:12px;background:var(--bg-subtle);border-radius:4px;overflow:hidden">
              <div style="width:${(p * 100).toFixed(1)}%;height:100%;background:${inNucleus[i] ? 'var(--gw-teal)' : '#CBD5E1'}"></div>
            </div>
            <span style="width:46px;text-align:right;font-family:var(--font-mono)">${(p * 100).toFixed(1)}%</span>
          </div>`).join('');
      }
      document.getElementById('viz-softmax-out').innerHTML =
        `<strong>Entropy H:</strong> ${H.toFixed(2)} bits &nbsp;|&nbsp; <strong>Perplexity 2<sup>H</sup>:</strong> ${ppl.toFixed(2)} &nbsp;|&nbsp; <strong>Nucleus Set:</strong> ${keptCount} of 6 tokens`;
    }

    // 1C. Transformer KV-Cache & LoRA Calculator
    const kvL = document.getElementById('viz-kv-layers');
    const kvH = document.getElementById('viz-kv-heads');
    const kvN = document.getElementById('viz-kv-ctx');
    const kvB = document.getElementById('viz-kv-bytes');
    const loraR = document.getElementById('viz-lora-r');
    function updateKvLora() {
      const L = Number(kvL.value);
      const H = Number(kvH.value);
      const ctxK = Number(kvN.value);
      const bytes = Number(kvB.value);
      const r = Number(loraR.value);
      document.getElementById('viz-kv-layers-val').textContent = `${L} layers`;
      document.getElementById('viz-kv-heads-val').textContent = `${H} KV heads (d_h=128)`;
      document.getElementById('viz-kv-ctx-val').textContent = `${ctxK}K tokens`;
      document.getElementById('viz-lora-r-val').textContent = `rank r = ${r} (on 4096×4096)`;
      const kvGB = (2 * L * H * 128 * (ctxK * 1000) * bytes) / 1e9;
      const loraParams = 2 * 4096 * r;
      const loraPct = (loraParams / (4096 * 4096)) * 100;
      document.getElementById('viz-kv-out').innerHTML =
        `<strong>KV Cache Footprint:</strong> ${kvGB.toFixed(2)} GB (${kvGB > 80 ? 'Exceeds single 80GB H100!' : 'Fits inside 80GB H100'})<br>` +
        `<strong>LoRA Update (BA):</strong> ${loraParams.toLocaleString()} params (${loraPct.toFixed(2)}% of 16.78M full weight matrix)`;
    }

    // 1D. Forward vs Reverse KL Divergence
    const klSep = document.getElementById('viz-kl-sep');
    const klMode = document.getElementById('viz-kl-mode');
    function updateKl() {
      const sep = Number(klSep.value);
      const mode = klMode.value;
      document.getElementById('viz-kl-sep-val').textContent = `Mode separation Δ = ${sep.toFixed(1)}`;
      const xs = [];
      for (let i = -50; i <= 50; i += 1) xs.push(i * 0.12);
      const gauss = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
      const pRaw = xs.map((x) => 0.5 * gauss(x, -sep / 2, 0.8) + 0.5 * gauss(x, sep / 2, 0.8));
      const qRaw = mode === 'forward'
        ? xs.map((x) => gauss(x, 0, Math.sqrt(0.64 + (sep / 2) ** 2)))
        : xs.map((x) => gauss(x, sep / 2, 0.82));
      const pSum = pRaw.reduce((a, b) => a + b, 0);
      const qSum = qRaw.reduce((a, b) => a + b, 0);
      const p = pRaw.map((v) => Math.max(v / pSum, 1e-12));
      const q = qRaw.map((v) => Math.max(v / qSum, 1e-12));
      const fwdKl = p.reduce((s, pi, i) => s + pi * Math.log(pi / q[i]), 0);
      const revKl = q.reduce((s, qi, i) => s + qi * Math.log(qi / p[i]), 0);

      const svg = document.getElementById('viz-kl-svg');
      if (svg) {
        const W = 300, H = 115, padL = 16, padR = 16, padT = 12, padB = 18;
        const maxV = Math.max(...p, ...q);
        const toPts = (arr) => arr.map((v, i) => {
          const px = padL + (i / (arr.length - 1)) * (W - padL - padR);
          const py = H - padB - (v / maxV) * (H - padT - padB);
          return `${px.toFixed(1)},${py.toFixed(1)}`;
        }).join(' ');
        svg.innerHTML = `
          <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="currentColor" stroke-opacity="0.25"/>
          <polyline fill="none" stroke="#033C5A" stroke-width="2.4" points="${toPts(p)}"/>
          <polyline fill="none" stroke="#0B5D6B" stroke-width="2.4" stroke-dasharray="5,3" points="${toPts(q)}"/>
          <text x="${padL + 2}" y="16" font-size="8.5" fill="#033C5A" font-weight="700">— Target p(x)</text>
          <text x="${W - 102}" y="16" font-size="8.5" fill="#0B5D6B" font-weight="700">--- Model q(x)</text>`;
      }
      document.getElementById('viz-kl-out').innerHTML =
        `<strong>Forward KL(p‖q):</strong> ${fwdKl.toFixed(2)} nats &nbsp;|&nbsp; <strong>Reverse KL(q‖p):</strong> ${revKl.toFixed(2)} nats<br>` +
        `<small>${mode === 'forward' ? 'Mode-covering (MLE): spreads mass across the low-density valley so no true mode gets zero probability.' : 'Mode-seeking (Reverse KL / RL): locks sharply onto one mode and avoids placing mass where target p ≈ 0.'}</small>`;
    }

    // 1E. Paired Evaluation Significance Calculator
    const evGap = document.getElementById('viz-ev-gap');
    const evN = document.getElementById('viz-ev-n');
    const evDis = document.getElementById('viz-ev-dis');
    function updateEval() {
      const gap = Number(evGap.value) / 100;
      const n = Number(evN.value);
      const pDis = Number(evDis.value) / 100; // fraction of questions where models disagree
      document.getElementById('viz-ev-gap-val').textContent = `+${(gap * 100).toFixed(1)} pts`;
      document.getElementById('viz-ev-n-val').textContent = `n = ${n} questions`;
      document.getElementById('viz-ev-dis-val').textContent = `${(pDis * 100).toFixed(0)}% disagreement`;
      const varD = Math.max(0.0001, pDis - gap * gap);
      const se = Math.sqrt(varD / n);
      const z = gap / se;
      const lo = (gap - 1.96 * se) * 100;
      const hi = (gap + 1.96 * se) * 100;
      const minN = Math.ceil((1.96 * 1.96 * varD) / Math.max(gap * gap, 1e-6));
      document.getElementById('viz-ev-out').innerHTML =
        `<strong>Paired SE:</strong> ${(se * 100).toFixed(2)} pts &nbsp;|&nbsp; <strong>z-score:</strong> ${z.toFixed(2)} (${z >= 1.96 ? '✓ p < 0.05 significant' : '⚠ Not significant at 95%'})<br>` +
        `<strong>95% Paired CI:</strong> [${lo.toFixed(2)}, +${hi.toFixed(2)}] pts &nbsp;|&nbsp; <strong>Min n for 95% sig:</strong> ${minN.toLocaleString()} items`;
    }

    dimSlider?.addEventListener('input', updateCosine);
    [tempEl, toppEl].forEach((el) => el?.addEventListener('input', updateSoftmax));
    [kvL, kvH, kvN, kvB, loraR].forEach((el) => el?.addEventListener('input', updateKvLora));
    [klSep, klMode].forEach((el) => el?.addEventListener('input', updateKl));
    [evGap, evN, evDis].forEach((el) => el?.addEventListener('input', updateEval));
    updateCosine(); updateSoftmax(); updateKvLora(); updateKl(); updateEval();
  }

  /* ========================================================================
     2. CAPSTONE MODEL-REPORT AUDITOR (auditor.html)
     ======================================================================== */
  const audRoot = document.getElementById('model-auditor');
  if (audRoot) {
    const PRESETS = {
      dense70: { name: 'Dense 70B Instruct (GQA-8, BF16)', totalB: 70, activeB: 70, tokensT: 15, layers: 80, kvHeads: 8, ctxK: 128, bytes: 2, evalN: 500, claimGap: 1.8 },
      moe671:  { name: 'Frontier MoE 671B / 37B Active (MLA, FP8)', totalB: 671, activeB: 37, tokensT: 14.8, layers: 61, kvHeads: 4, ctxK: 128, bytes: 1, evalN: 1000, claimGap: 2.6 },
      rlvr32:  { name: 'Reasoning 32B (GRPO / RLVR, BF16)', totalB: 32, activeB: 32, tokensT: 12, layers: 64, kvHeads: 8, ctxK: 64, bytes: 2, evalN: 150, claimGap: 1.4 },
      edge8:   { name: 'Edge 8B Copilot (NVFP4, GQA-8)', totalB: 8, activeB: 8, tokensT: 9, layers: 32, kvHeads: 8, ctxK: 32, bytes: 0.5, evalN: 1200, claimGap: 3.1 },
    };

    const presetSel = document.getElementById('aud-preset');
    const fields = ['totalB', 'activeB', 'tokensT', 'layers', 'kvHeads', 'ctxK', 'bytes', 'evalN', 'claimGap'];
    let lastAudit = null;

    function loadPreset(key) {
      const p = PRESETS[key];
      if (!p) return;
      fields.forEach((f) => {
        const el = document.getElementById('aud-' + f);
        if (el) el.value = p[f];
      });
      runAudit();
    }

    function runAudit() {
      const v = {};
      fields.forEach((f) => { v[f] = Number(document.getElementById('aud-' + f)?.value || 0); });
      const chinchillaTokT = (20 * v.totalB) / 1000;
      const overtrainX = v.tokensT / Math.max(chinchillaTokT, 0.001);
      const weightsGB = v.totalB * v.bytes;
      const kvGB = (2 * v.layers * v.kvHeads * 128 * (v.ctxK * 1000) * v.bytes) / 1e9;
      const totalVramGB = weightsGB + kvGB;
      const activeRatio = (v.activeB / Math.max(v.totalB, 0.1)) * 100;
      // Conservative paired benchmark SE assuming 8% item disagreement
      const sePts = Math.sqrt(0.08 / Math.max(v.evalN, 1)) * 100;
      const margin95 = 1.96 * sePts;
      const gapReal = v.claimGap > margin95;

      const checks = [
        {
          ok: overtrainX >= 1.0,
          mod: 'Mod. 11 · Scaling Laws',
          title: `Chinchilla Ratio: ${overtrainX.toFixed(1)}× compute-optimal (${v.tokensT}T vs. ${chinchillaTokT.toFixed(2)}T)`,
          detail: overtrainX >= 1.0
            ? 'Deliberately overtrained beyond 20 tok/param for faster inference efficiency.'
            : 'Under-trained relative to Chinchilla 20× token-to-parameter threshold — check data budget.',
        },
        {
          ok: kvGB <= 40,
          mod: 'Mod. 11 · Attention & KV Cache',
          title: `KV Cache at ${v.ctxK}K context: ${kvGB.toFixed(2)} GB (Weights ${weightsGB.toFixed(1)} GB -> Total ${totalVramGB.toFixed(1)} GB)`,
          detail: kvGB <= 40
            ? 'KV cache stays manageable per sequence; GQA/MLA + lower precision keeps batch concurrency viable.'
            : 'Severe KV-cache memory bottleneck! Adopt Multi-Head Latent Attention (MLA), tighter GQA, or FP8 KV quantization.',
        },
        {
          ok: v.activeB <= v.totalB,
          mod: 'Mod. 2 & 11 · MoE Compute vs. VRAM',
          title: `Active Compute Ratio: ${activeRatio.toFixed(1)}% (${v.activeB}B active / ${v.totalB}B total)`,
          detail: v.activeB < v.totalB
            ? 'Sparse MoE decouples FLOPs/token (active params) from VRAM residency (total params).'
            : 'Dense architecture: every forward token touches 100% of parameter weights.',
        },
        {
          ok: gapReal,
          mod: 'Mod. 14 · Paired Statistical Significance',
          title: `Claimed +${v.claimGap.toFixed(1)} pt gain vs. ±${margin95.toFixed(2)} pt 95% Paired Margin (n=${v.evalN})`,
          detail: gapReal
            ? 'Claimed leaderboard gain exceeds the 95% paired confidence margin (statistically credible if benchmark is uncontaminated).'
            : 'RED FLAG: Claimed gain falls INSIDE statistical sampling noise! Demand paired bootstrap CI or larger benchmark n.',
        },
      ];

      const passCnt = checks.filter((c) => c.ok).length;
      const score = Math.round((passCnt / checks.length) * 100);
      document.getElementById('aud-score-val').textContent = `${score}%`;
      document.getElementById('aud-score-bar').style.width = `${score}%`;
      document.getElementById('aud-pass-sub').textContent = `${passCnt} / ${checks.length} audit checks clean`;

      document.getElementById('aud-findings').innerHTML = checks.map((c) => `
        <div class="${c.ok ? 'sim-verdict is-defended' : 'exam-missed-card'}" style="margin-bottom:10px">
          <div class="exam-missed-head"><strong>${c.ok ? '✓ VERIFIED' : '⚠ AUDIT FLAG'} · ${c.mod}</strong></div>
          <p style="margin:4px 0"><strong>${c.title}</strong></p>
          <p class="exam-missed-expl" style="margin:0">${c.detail}</p>
        </div>`).join('');

      lastAudit = {
        generated_at: new Date().toISOString().slice(0, 10),
        course: 'The Mathematics of Modern AI — Capstone Model-Report Audit',
        preset: PRESETS[presetSel?.value]?.name || 'Custom Report',
        inputs: v,
        computed: { chinchillaTokT, overtrainX, weightsGB, kvGB, totalVramGB, sePts, margin95, score },
        findings: checks,
      };
    }

    function downloadFile(name, text, mime) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: mime }));
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }

    presetSel?.addEventListener('change', () => loadPreset(presetSel.value));
    fields.forEach((f) => document.getElementById('aud-' + f)?.addEventListener('input', runAudit));
    document.getElementById('aud-export-md')?.addEventListener('click', () => {
      if (!lastAudit) return;
      const lines = lastAudit.findings.map((f, i) => `${i + 1}. **[${f.ok ? 'PASS' : 'FLAG'} · ${f.mod}]** ${f.title}\n   - ${f.detail}`).join('\n');
      const md = `# Mathematics of Modern AI — Capstone Model-Report Audit\n\n- **Model Profile:** ${lastAudit.preset}\n- **Audit Score:** ${lastAudit.computed.score}%\n- **Weights / KV Cache / Total VRAM:** ${lastAudit.computed.weightsGB.toFixed(1)} GB / ${lastAudit.computed.kvGB.toFixed(2)} GB / ${lastAudit.computed.totalVramGB.toFixed(1)} GB\n- **95% Paired Margin:** ±${lastAudit.computed.margin95.toFixed(2)} pts\n\n## Quantitative Audit Findings\n${lines}\n`;
      downloadFile('Math_of_Modern_AI_Capstone_Audit.md', md, 'text/markdown');
    });
    document.getElementById('aud-export-json')?.addEventListener('click', () => {
      if (!lastAudit) return;
      downloadFile('Math_of_Modern_AI_Capstone_Audit.json', JSON.stringify(lastAudit, null, 2), 'application/json');
    });

    loadPreset('dense70');
  }

  /* ========================================================================
     3. TIMED QUANTITATIVE MASTERY EXAM (exam.html)
     ======================================================================== */
  const examRoot = document.getElementById('mock-exam-app');
  if (examRoot && Array.isArray(window.MATH_EXAM_BANK)) {
    const setupEl = document.getElementById('exam-setup');
    const runnerEl = document.getElementById('exam-runner');
    const resultsEl = document.getElementById('exam-results');
    const qListEl = document.getElementById('exam-questions');
    const timerEl = document.getElementById('exam-timer');
    const progressEl = document.getElementById('exam-progress-text');

    let activeQuestions = [];
    let userAnswers = {};
    let timerHandle = null;
    let remainingSec = 0;

    function shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }
    function fmtClock(sec) {
      return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    }

    function startExam(mode) {
      const bank = window.MATH_EXAM_BANK;
      let chosen = [];
      let mins = 25;
      if (mode === 'quick') { chosen = shuffle(bank).slice(0, 15); mins = 15; }
      else if (mode === 'frontier') {
        chosen = shuffle(bank.filter((q) => ['mod08', 'mod11', 'mod12', 'mod13', 'mod14'].includes(q.slug))).slice(0, 20);
        mins = 20;
      } else if (mode === 'full') { chosen = shuffle(bank).slice(0, 50); mins = 50; }
      else { chosen = shuffle(bank).slice(0, 30); mins = 30; }

      activeQuestions = chosen;
      userAnswers = {};
      remainingSec = mins * 60;
      setupEl.hidden = true;
      resultsEl.hidden = true;
      runnerEl.hidden = false;

      const letters = ['A', 'B', 'C', 'D'];
      qListEl.innerHTML = activeQuestions.map((q, idx) => `
        <fieldset class="quiz-q-card" data-exam-q="${idx}">
          <legend class="quiz-q-prompt">
            <span class="quiz-q-num">Q${idx + 1}</span>
            <span>${q.prompt} <span class="exam-domain-tag">${q.part} · ${q.chapter}</span></span>
          </legend>
          <div class="quiz-opts">
            ${q.options.map((opt, oi) => `
              <label class="quiz-opt">
                <input type="radio" name="exam-q-${idx}" value="${letters[oi]}">
                <span class="quiz-opt-letter" aria-hidden="true">${letters[oi]}</span>
                <span class="quiz-opt-text">${opt}</span>
              </label>`).join('')}
          </div>
        </fieldset>`).join('');

      qListEl.querySelectorAll('input[type="radio"]').forEach((inp) => {
        inp.addEventListener('change', () => {
          userAnswers[Number(inp.name.replace('exam-q-', ''))] = inp.value;
          progressEl.textContent = `${Object.keys(userAnswers).length} / ${activeQuestions.length} answered`;
        });
      });

      rerenderMath(qListEl);
      progressEl.textContent = `0 / ${activeQuestions.length} answered`;
      timerEl.textContent = fmtClock(remainingSec);
      clearInterval(timerHandle);
      timerHandle = setInterval(() => {
        remainingSec -= 1;
        timerEl.textContent = fmtClock(Math.max(0, remainingSec));
        if (remainingSec <= 0) finishExam();
      }, 1000);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function finishExam() {
      clearInterval(timerHandle);
      runnerEl.hidden = true;
      resultsEl.hidden = false;
      let correct = 0;
      const partStats = {};
      const missed = [];
      activeQuestions.forEach((q, idx) => {
        const picked = userAnswers[idx] || null;
        const ok = picked === q.answer;
        if (ok) correct += 1;
        else missed.push({ idx: idx + 1, q, picked });
        if (!partStats[q.part]) partStats[q.part] = { ok: 0, total: 0 };
        partStats[q.part].total += 1;
        if (ok) partStats[q.part].ok += 1;
      });
      const pct = Math.round((correct / activeQuestions.length) * 100);
      const partRows = Object.entries(partStats).sort().map(([p, st]) => {
        const dp = Math.round((st.ok / st.total) * 100);
        return `<div class="mastery-part-row">
          <div class="mastery-part-top"><span><strong>${p}</strong></span><span class="mastery-part-score">${st.ok} / ${st.total} (${dp}%)</span></div>
          <div class="mastery-bar-track"><div class="mastery-bar-fill" style="width:${dp}%"></div></div>
        </div>`;
      }).join('');
      const missedHtml = missed.length === 0
        ? '<p style="color:var(--gw-teal);font-weight:700">Perfect score! Zero missed questions.</p>'
        : missed.map((m) => `<div class="exam-missed-card">
            <div class="exam-missed-head"><strong>#${m.idx} (${m.q.chapter})</strong> · Your answer: <code>${m.picked || 'Unanswered'}</code> · Correct: <code>${m.q.answer}</code></div>
            <p>${m.q.prompt}</p>
            <p class="exam-missed-expl"><strong>Rationale:</strong> ${m.q.explanation}</p>
          </div>`).join('');

      resultsEl.innerHTML = `
        <div class="mastery-dashboard">
          <div class="mastery-summary-grid">
            <div class="mastery-kpi"><div class="mastery-kpi-label">Raw Score</div><div class="mastery-kpi-value">${correct} / ${activeQuestions.length}</div><div class="mastery-kpi-sub">${pct}% accuracy</div></div>
            <div class="mastery-kpi"><div class="mastery-kpi-label">Mastery Tier</div><div class="mastery-kpi-value">${pct >= 85 ? 'Distinction' : pct >= 70 ? 'Proficient' : 'Review'}</div><div class="mastery-kpi-sub">Target ≥ 85%</div></div>
            <div class="mastery-kpi"><div class="mastery-kpi-label">Missed Questions</div><div class="mastery-kpi-value">${missed.length}</div><div class="mastery-kpi-sub"><button type="button" class="icon-btn" id="exam-retake-btn" style="margin-top:4px">Take Another Drill</button></div></div>
          </div>
          <h3 style="margin:14px 0 10px">Part I–IV Readiness Breakdown</h3>
          <div class="mastery-part-grid">${partRows}</div>
        </div>
        <div style="margin-top:24px"><h3>Missed Question Review (${missed.length})</h3>${missedHtml}</div>`;
      rerenderMath(resultsEl);
      document.getElementById('exam-retake-btn')?.addEventListener('click', () => { resultsEl.hidden = true; setupEl.hidden = false; });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    examRoot.querySelectorAll('[data-start-exam]').forEach((btn) => btn.addEventListener('click', () => startExam(btn.dataset.startExam)));
    document.getElementById('btn-submit-exam')?.addEventListener('click', finishExam);
    document.getElementById('btn-cancel-exam')?.addEventListener('click', () => { clearInterval(timerHandle); runnerEl.hidden = true; setupEl.hidden = false; });
  }

  /* ========================================================================
     4. KATEX SPACED-REPETITION FLASHCARD STUDIO (flashcards.html)
     ======================================================================== */
  const fcRoot = document.getElementById('flashcard-studio');
  if (fcRoot && Array.isArray(window.MATH_FLASHCARDS)) {
    const FC_KEY = 'math_ai_flashcards';
    const allCards = window.MATH_FLASHCARDS;
    let deck = allCards.slice();
    let idx = 0;
    let flipped = false;
    let activeFilter = 'all';

    function loadP() { try { return JSON.parse(localStorage.getItem(FC_KEY) || '{}'); } catch { return {}; } }
    function saveP(o) { try { localStorage.setItem(FC_KEY, JSON.stringify(o)); } catch {} }

    function applyFilter(f) {
      activeFilter = f;
      const prog = loadP();
      if (f === 'review') deck = allCards.filter((c) => prog[c.id] !== 'mastered');
      else if (f === 'formula') deck = allCards.filter((c) => c.cat === 'Core Formula');
      else if (f === 'frontier') deck = allCards.filter((c) => c.cat === '2026–2027 Frontier Mechanism');
      else if (f === 'mistake') deck = allCards.filter((c) => c.cat === 'Common Mistake & Pitfall');
      else deck = allCards.slice();
      idx = 0; flipped = false;
      fcRoot.querySelectorAll('[data-fc-filter]').forEach((b) => b.classList.toggle('is-active', b.dataset.fcFilter === f));
      renderCard();
    }

    function renderCard() {
      const prog = loadP();
      const mastered = allCards.filter((c) => prog[c.id] === 'mastered').length;
      document.getElementById('fc-mastered-stat').textContent = `${mastered} / ${allCards.length} mastered`;
      const cardEl = document.getElementById('fc-card');
      const frontEl = document.getElementById('fc-front-text');
      const backEl = document.getElementById('fc-back-text');
      const badgeEl = document.getElementById('fc-cat-badge');
      const posEl = document.getElementById('fc-pos-label');
      if (!deck.length) {
        badgeEl.textContent = 'Deck Complete';
        frontEl.textContent = 'All cards in this filter are mastered!';
        backEl.textContent = 'Switch back to All Cards or reset progress to study again.';
        posEl.textContent = '0 / 0';
        cardEl.classList.remove('is-flipped');
        return;
      }
      const cur = deck[idx];
      badgeEl.textContent = `${cur.cat} · ${cur.mod}${prog[cur.id] === 'mastered' ? ' · ✓ Mastered' : ''}`;
      frontEl.textContent = cur.front;
      backEl.textContent = cur.back;
      posEl.textContent = `Card ${idx + 1} of ${deck.length}`;
      cardEl.classList.toggle('is-flipped', flipped);
      rerenderMath(cardEl);
    }

    document.getElementById('fc-card')?.addEventListener('click', () => { flipped = !flipped; renderCard(); });
    document.getElementById('fc-prev')?.addEventListener('click', () => { if (deck.length) { idx = (idx - 1 + deck.length) % deck.length; flipped = false; renderCard(); } });
    document.getElementById('fc-next')?.addEventListener('click', () => { if (deck.length) { idx = (idx + 1) % deck.length; flipped = false; renderCard(); } });
    document.getElementById('fc-shuffle')?.addEventListener('click', () => {
      for (let i = deck.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      idx = 0; flipped = false; renderCard();
    });
    document.getElementById('fc-know')?.addEventListener('click', () => {
      if (!deck.length) return;
      const p = loadP(); p[deck[idx].id] = 'mastered'; saveP(p);
      if (activeFilter === 'review') { deck.splice(idx, 1); if (idx >= deck.length) idx = 0; }
      else idx = (idx + 1) % deck.length;
      flipped = false; renderCard();
    });
    document.getElementById('fc-again')?.addEventListener('click', () => {
      if (!deck.length) return;
      const p = loadP(); p[deck[idx].id] = 'review'; saveP(p);
      idx = (idx + 1) % deck.length; flipped = false; renderCard();
    });
    document.getElementById('fc-reset')?.addEventListener('click', () => { saveP({}); applyFilter('all'); });
    fcRoot.querySelectorAll('[data-fc-filter]').forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.fcFilter)));
    document.addEventListener('keydown', (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
      if (e.code === 'Space') { e.preventDefault(); flipped = !flipped; renderCard(); }
      else if (e.key === 'ArrowRight' && deck.length) { idx = (idx + 1) % deck.length; flipped = false; renderCard(); }
      else if (e.key === 'ArrowLeft' && deck.length) { idx = (idx - 1 + deck.length) % deck.length; flipped = false; renderCard(); }
    });
    applyFilter('all');
  }

  /* ========================================================================
     5. MATH-TO-FRONTIER-AI COVERAGE MATRIX (map.html)
     ======================================================================== */
  const mapRoot = document.getElementById('coverage-matrix');
  if (mapRoot) {
    const rows = [...mapRoot.querySelectorAll('tbody tr[data-matrix-cat]')];
    const btns = [...mapRoot.querySelectorAll('[data-matrix-filter]')];
    const searchEl = document.getElementById('matrix-search');
    const countEl = document.getElementById('matrix-count');
    let activeCat = 'all';

    function applyFilter() {
      const q = (searchEl?.value || '').trim().toLowerCase();
      let vis = 0;
      rows.forEach((tr) => {
        const show = (activeCat === 'all' || tr.dataset.matrixCat === activeCat) && (!q || tr.textContent.toLowerCase().includes(q));
        tr.hidden = !show;
        if (show) vis += 1;
      });
      if (countEl) countEl.textContent = `Showing ${vis} of ${rows.length} modules`;
    }
    btns.forEach((b) => b.addEventListener('click', () => {
      activeCat = b.dataset.matrixFilter;
      btns.forEach((x) => x.classList.toggle('is-active', x === b));
      applyFilter();
    }));
    searchEl?.addEventListener('input', applyFilter);
    applyFilter();
  }
})();
