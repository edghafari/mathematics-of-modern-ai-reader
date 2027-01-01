import crypto from 'crypto';
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const NOTEBOOKS_DIR = path.join(ROOT, 'notebooks');
const PWA_DIR = path.join(SRC, 'pwa');

const GITHUB_REPO = 'edghafari/mathematics-of-modern-ai-reader';
const GITHUB_BRANCH = 'main';
const READER_LIVE_URL = 'https://edghafari.github.io/mathematics-of-modern-ai-reader/';

const PDF_FILENAME = 'The_Mathematics_of_Modern_AI_2026_Revised.pdf';
const CHEAT_SHEET_PDF = 'Math_of_Modern_AI_Formula_Cheat_Sheet.pdf';
const SCHEDULE_PDF = 'Math_of_Modern_AI_Course_Schedule_2027.pdf';
const CAPSTONE_PDF = 'Math_of_Modern_AI_Capstone_Audit_Dossier.pdf';
const HW_PDF = 'Math_of_Modern_AI_Homework_Pack_HW1_to_HW8.pdf';
const LABS_ZIP = 'Math_of_Modern_AI_Labs.zip';

const COVER_FILENAME = 'cover.jpg';
const VIDEO_COVER_FILENAME = 'math-ai-video-cover.jpg';
const YOUTUBE_PLAYLIST_ID = 'PLQQE702OTj98';
const YOUTUBE_PLAYLIST_URL = `https://www.youtube.com/playlist?list=${YOUTUBE_PLAYLIST_ID}`;

const CHAPTER_VIDEOS = {
  mod01: { id: 'R4drxhK7-cw', index: 14, duration: '7:37', title: 'The Geometry of Meaning' },
  mod02: { id: 'YDtXPBPRrWw', index: 13, duration: '7:41', title: 'The Linear Algebra of LoRA' },
  mod03: { id: 'GhQnSEL9Nzc', index: 12, duration: '1:17', title: 'How Eigenvalues Control Deep AI' },
  mod04: { id: 'T3blcgNtKfI', index: 11, duration: '1:07', title: 'How Singular Value Decomposition Compresses AI' },
  mod05: { id: 'vZQSt_7Xa10', index: 10, duration: '1:18', title: 'How AI Reads Million Word Books' },
  mod06: { id: 'QdaQLGBUxAk', index: 9, duration: '1:12', title: 'How Softmax Temperature Controls AI Creativity' },
  mod07: { id: '2xImjspBsNc', index: 8, duration: '1:11', title: 'How Backpropagation Assigns Blame' },
  mod08: { id: 'OJNpcQMrDa8', index: 7, duration: '1:11', title: 'How AI Escapes the Narrow Valley' },
  mod09: { id: '_aTn2vQcbi8', index: 6, duration: '1:26', title: 'How AI Decides What to Say Next' },
  mod10: { id: 'WsgEFfSZSF0', index: 5, duration: '1:29', title: 'How KL Divergence Forces AI to Choose' },
  mod11: { id: 'guZmvFXsZlM', index: 4, duration: '1:17', title: 'How the KV Cache Limits AI Memory' },
  mod12: { id: 'AJWcKF9VZyI', index: 3, duration: '1:16', title: 'How Flow Matching Turns Noise Into Images' },
  mod13: { id: '49N_k_0PD2o', index: 2, duration: '1:21', title: 'How GRPO Teaches AI to Reason' },
  mod14: { id: 'gGzvtbERUsM', index: 1, duration: '1:14', title: 'How to Audit an AI Report' },
};

const CHAPTER_LABS = {
  mod01: { num: 1, part: 'Part I', file: 'Lab01_Mod01_Vectors_Geometry_and_Embeddings.ipynb', title: 'Vectors, Geometry & High-Dimensional Embeddings', summary: 'Verify high-dimensional cosine concentration (1/√d), Gram–Schmidt orthogonalization, and cosine vs. dot-product retrieval in NumPy.', tags: ['Cosine', 'High-Dim', 'SAEs'] },
  mod02: { num: 2, part: 'Part I', file: 'Lab02_Mod02_Matrices_Conditioning_and_LoRA.ipynb', title: 'Matrices, Conditioning & Low-Rank Adaptation (LoRA)', summary: 'Benchmark ill-conditioned linear solves vs. explicit inversion, verify LoRA rank-r parameter budgets, and inspect rsLoRA/DoRA updates.', tags: ['LoRA/DoRA', 'Condition #', 'Roofline'] },
  mod03: { num: 3, part: 'Part I', file: 'Lab03_Mod03_Eigenvalues_Depth_and_mHC_Stability.ipynb', title: 'Eigenvalues, Depth Stability & Sinkhorn / mHC', summary: 'Simulate 60-layer spectral explosion vs. Sinkhorn doubly stochastic mHC projection and non-normal transient amplification.', tags: ['Eigenvalues', 'Sinkhorn mHC', 'SSMs'] },
  mod04: { num: 4, part: 'Part I', file: 'Lab04_Mod04_SVD_Compression_PCA_and_Orthogonalization.ipynb', title: 'SVD Compression, PCA & Newton–Schulz Orthogonalization', summary: 'Compute Eckart–Young scree compression curves, centered PCA projections, and 5-step GEMM-only Newton–Schulz polar factors.', tags: ['SVD/MLA', 'PCA', 'Newton-Schulz'] },
  mod05: { num: 5, part: 'Part I', file: 'Lab05_Mod05_Graphs_and_Attention_as_a_Graph.ipynb', title: 'Graphs, Laplacians & Attention as a Dynamic Graph', summary: 'Compute graph Laplacian spectra, Dirichlet smoothness energy, causal attention masks, and sliding-window receptive fields.', tags: ['Laplacian', 'Attention Graph', 'FlashAttn'] },
  mod06: { num: 6, part: 'Part II', file: 'Lab06_Mod06_Functions_Softmax_and_Finite_Precision.ipynb', title: 'Softmax Temperature, Log-Sum-Exp & Finite Precision', summary: 'Explore max-shifted softmax stability across temperatures and compare per-tensor vs. MXFP4/NVFP4 microscaling outlier error.', tags: ['Softmax T', 'BF16/FP8', 'NVFP4'] },
  mod07: { num: 7, part: 'Part II', file: 'Lab07_Mod07_Derivatives_and_Backpropagation_VJP.ipynb', title: 'Derivatives, Computational Graphs & Backpropagation (VJP)', summary: 'Implement reverse-mode VJP passes from scratch, verify softmax-CE logit gradients (p − y), and compare finite differences.', tags: ['Backprop', 'VJP', 'Checkpointing'] },
  mod08: { num: 8, part: 'Part II', file: 'Lab08_Mod08_Optimization_SGD_AdamW_and_Muon.ipynb', title: 'Optimization: SGD, Momentum, AdamW & Muon', summary: 'Race vanilla GD, Momentum, AdamW, and Muon (Newton–Schulz orthogonalized momentum) inside a steep ill-conditioned valley.', tags: ['AdamW', 'Muon', 'Hessian'] },
  mod09: { num: 9, part: 'Part III', file: 'Lab09_Mod09_Probability_Bayes_and_Monte_Carlo.ipynb', title: 'Integration, Probability, Bayes & Monte Carlo', summary: 'Verify Bayes base-rate posteriors, 1/√n Monte Carlo convergence, nucleus top-p decoding, and compounding sequential error.', tags: ['Bayes', 'Monte Carlo', 'Top-p'] },
  mod10: { num: 10, part: 'Part III', file: 'Lab10_Mod10_Expectation_Entropy_and_KL_Divergence.ipynb', title: 'Expectation, Cross-Entropy & Forward vs. Reverse KL', summary: 'Measure Shannon entropy, perplexity 2^H, and directly contrast mode-covering Forward KL vs. mode-seeking Reverse KL fits.', tags: ['Entropy', 'Fwd/Rev KL', 'Distillation'] },
  mod11: { num: 11, part: 'Part IV', file: 'Lab11_Mod11_Transformer_Attention_RoPE_and_KV_Cache.ipynb', title: 'Transformer Mathematics: Scaled Attention, RoPE & KV Cache', summary: 'Verify 1/√d scaling, RoPE relative-offset invariance, GQA/MLA KV-cache VRAM curves, and exact speculative rejection sampling.', tags: ['RoPE', 'KV Cache', 'GQA/MoE'] },
  mod12: { num: 12, part: 'Part IV', file: 'Lab12_Mod12_Generative_Models_Diffusion_and_Flow_Matching.ipynb', title: 'Generative Models: Diffusion & Flow Matching ODEs', summary: 'Train and integrate straight-line Conditional Flow Matching ODEs, visualize score fields, and test 1-step MeanFlow trajectories.', tags: ['Flow Matching', 'Score ODE', 'MeanFlow'] },
  mod13: { num: 13, part: 'Part IV', file: 'Lab13_Mod13_Reinforcement_Learning_DPO_and_GRPO.ipynb', title: 'Reinforcement Learning, DPO & GRPO / RLVR Post-Training', summary: 'Compute REINFORCE variance baselines, DPO preference losses, GRPO group-relative advantages, and sequence-ratio stability.', tags: ['GRPO/RLVR', 'DPO', 'GSPO'] },
  mod14: { num: 14, part: 'Part IV', file: 'Lab14_Mod14_Evaluation_Paired_Bootstrap_and_Conformal.ipynb', title: 'Evaluation, Paired Bootstrap & Conformal Prediction', summary: 'Run paired bootstrap CIs on benchmark differences, quantify multiple-testing FWER, and verify split conformal coverage guarantees.', tags: ['Paired CI', 'Bootstrap', 'Conformal'] },
};

const ALL_LABS = Object.entries(CHAPTER_LABS).map(([slug, lab]) => ({ slug, ...lab }));

function colabUrl(file) {
  return `https://colab.research.google.com/github/${GITHUB_REPO}/blob/${GITHUB_BRANCH}/notebooks/${encodeURIComponent(file)}`;
}
function githubNotebookUrl(file) {
  return `https://github.com/${GITHUB_REPO}/blob/${GITHUB_BRANCH}/notebooks/${encodeURIComponent(file)}`;
}

const KATEX_HEAD = `
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.min.css" crossorigin="anonymous">
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.min.js" crossorigin="anonymous"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/contrib/auto-render.min.js" crossorigin="anonymous"
    onload="renderMathInElement(document.body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});"></script>`;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirSync(s, d);
    else fs.copyFileSync(s, d);
  }
}

function fileHash(p) {
  return crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
}

function parseInlineMcq(htmlStr) {
  // Parse "1. Prompt text A. optA B. optB C. optC D. optD"
  const clean = String(htmlStr || '').trim().replace(/^[1-5]\.\s*/, '');
  const m = clean.match(/^([\s\S]*?)\s+A\.\s+([\s\S]*?)\s+B\.\s+([\s\S]*?)\s+C\.\s+([\s\S]*?)\s+D\.\s+([\s\S]*)$/);
  if (!m) return null;
  return {
    prompt: m[1].trim(),
    options: [m[2].trim(), m[3].trim(), m[4].trim(), m[5].trim()],
  };
}

function buildPlainEnglishBox(slug, secId, secTitle, text, isPrint = false) {
  if (!text) return '';
  const cleanTitle = String(secTitle || '').replace(/^Module\s+\d+\s+/i, '').trim() || 'Section Overview';
  const boxId = `plain-${slug}-${secId}`;
  const titleId = `${boxId}-title`;
  const bodyId = `${boxId}-body`;
  const toggleBtn = isPrint
    ? ''
    : `\n    <button type="button" class="callout-toggle" data-callout-toggle aria-expanded="true" aria-controls="${escapeHtml(bodyId)}">Hide</button>`;
  return `<aside class="callout callout-plain" id="${escapeHtml(boxId)}" aria-labelledby="${escapeHtml(titleId)}">
  <div class="callout-header">
    <span class="callout-badge">Plain English</span>
    <span class="callout-title" id="${escapeHtml(titleId)}">In Plain English: ${escapeHtml(cleanTitle)}</span>${toggleBtn}
  </div>
  <div class="callout-body" id="${escapeHtml(bodyId)}">
    <p>${escapeHtml(text)}</p>
  </div>
</aside>`;
}

function renderBlocks(blocks, imgPrefix, { slug = '', partId = '', plainMap = null, answerKey = null, unitTitle = '', isPrint = false } = {}) {
  const out = [];
  let currentSec = null;
  let emittedCurrent = false;
  let sawH2 = false;
  let emittedUnit = false;

  const flushPlain = () => {
    if (!plainMap) return;
    if (currentSec && !emittedCurrent) {
      const text = plainMap[currentSec.id];
      if (text) out.push(buildPlainEnglishBox(slug, currentSec.id, currentSec.title, text, isPrint));
      emittedCurrent = true;
    } else if (!sawH2 && !emittedUnit && plainMap.__unit__) {
      out.push(buildPlainEnglishBox(slug, 'overview', unitTitle || 'Overview', plainMap.__unit__, isPrint));
      emittedUnit = true;
    }
  };

  // Detect Check Your Understanding section for interactive rendering on web pages
  const cyuIdx = !isPrint && answerKey?.mcqs?.length === 5
    ? blocks.findIndex((b) => b.type === 'h2' && /check your understanding/i.test(b.text || ''))
    : -1;

  for (let i = 0; i < blocks.length; i += 1) {
    const b = blocks[i];

    // Interactive 5-MCQ Quiz + Collapsible Short-Answer Worked Solutions
    if (cyuIdx !== -1 && i === cyuIdx) {
      flushPlain();
      sawH2 = true;
      currentSec = { id: b.id, title: b.text };
      emittedCurrent = true; // handle plain box right after quiz if desired

      const tail = blocks.slice(cyuIdx + 1);
      const mcqCards = [];
      const shortAnsHtml = [];
      const remaining = [];
      let inShortAns = false;
      const letters = ['A', 'B', 'C', 'D'];

      for (const tb of tail) {
        if (tb.type === 'callout') {
          remaining.push(tb);
          continue;
        }
        if (tb.type === 'p' && /^short answer\b/i.test((tb.text || '').trim())) {
          inShortAns = true;
          continue;
        }
        if (tb.type === 'p' && /^Lab\s+\d+\s+is in the companion/i.test((tb.text || '').trim())) {
          inShortAns = false;
          continue; // replaced cleanly by the interactive Lab card at top of module!
        }
        if (!inShortAns && tb.type === 'p' && /^[1-5]\.\s/.test((tb.text || '').trim()) && (tb.text || '').includes(' A. ')) {
          const parsed = parseInlineMcq(tb.html || tb.text);
          const qi = mcqCards.length;
          const key = answerKey.mcqs[qi];
          if (parsed && key) {
            const optsHtml = parsed.options.map((o, oi) => `<label class="quiz-opt" data-opt="${letters[oi]}">
              <input type="radio" name="q-${slug}-${qi}" value="${letters[oi]}">
              <span class="quiz-opt-letter" aria-hidden="true">${letters[oi]}</span>
              <span class="quiz-opt-text">${o}</span>
            </label>`).join('\n');
            mcqCards.push(`<fieldset class="quiz-q-card" data-q-idx="${qi}" data-answer="${key.answer}">
              <legend class="quiz-q-prompt"><span class="quiz-q-num">Q${qi + 1}</span><span>${parsed.prompt}</span></legend>
              <div class="quiz-opts">${optsHtml}</div>
              <div class="quiz-feedback" aria-live="polite" hidden>
                <span class="quiz-fb-badge"></span>
                <span class="quiz-fb-text">${key.expl}</span>
              </div>
            </fieldset>`);
            continue;
          }
        }
        if (inShortAns && tb.type === 'p') {
          shortAnsHtml.push(tb.html);
        } else {
          remaining.push(tb);
        }
      }

      out.push(`<section class="chapter-quiz-card" id="chapter-quiz" data-quiz-slug="${slug}" data-quiz-part="${escapeHtml(partId)}" aria-labelledby="quiz-heading-${slug}">
  <div class="quiz-header">
    <div class="quiz-header-main">
      <span class="quiz-badge">Interactive Self-Check</span>
      <h2 class="quiz-title" id="quiz-heading-${slug}" style="margin:0;border:none;padding:0">Check Your Understanding (5 MCQs)</h2>
    </div>
    <div class="quiz-header-actions">
      <span class="quiz-score-pill" id="quiz-score-pill">0 / 5 answered</span>
      <button type="button" class="quiz-reset-btn no-print" data-quiz-reset>Reset</button>
    </div>
  </div>
  <div class="quiz-body">${mcqCards.join('\n')}</div>
</section>`);

      if (shortAnsHtml.length || answerKey.shortAnswers?.length) {
        const sols = (answerKey.shortAnswers || []).map((s) => `<p>${s}</p>`).join('\n');
        out.push(`<div class="work-it-out-box" id="short-answer">
  <div class="work-it-out-label">Short-Answer Quantitative Derivations</div>
  ${shortAnsHtml.map((h) => `<p class="work-it-out-prompt">${h}</p>`).join('\n')}
  <details class="work-solution-reveal">
    <summary class="work-solution-summary">Show Worked KaTeX Solutions (1–4)</summary>
    <div class="work-solution-body">${sols}</div>
  </details>
</div>`);
      }

      const peText = plainMap?.[b.id];
      if (peText) out.push(buildPlainEnglishBox(slug, b.id, b.text, peText, false));

      for (const rb of remaining) {
        if (rb.type === 'callout') {
          out.push(`<section class="callout callout-update" id="${escapeHtml(rb.id)}">
  <div class="callout-header"><span class="callout-badge">Dec 2026</span><span class="callout-title">${escapeHtml(rb.title)}</span></div>
  <div class="callout-body">${rb.html}</div>
</section>`);
        } else if (rb.type === 'p') {
          out.push(`<p>${rb.html}</p>`);
        }
      }
      break;
    }

    if (b.type === 'h2') {
      flushPlain();
      sawH2 = true;
      currentSec = { id: b.id, title: b.text };
      emittedCurrent = false;
      out.push(`<h2 id="${escapeHtml(b.id)}">${escapeHtml(b.text)}</h2>`);
    } else if (b.type === 'p') {
      out.push(`<p>${b.html}</p>`);
    } else if (b.type === 'figure') {
      const lazyAttr = isPrint ? '' : ' loading="lazy"';
      out.push(`<figure class="reader-figure">
  <img src="${imgPrefix}${escapeHtml(b.src)}" alt="${escapeHtml(b.caption || 'Course figure')}"${lazyAttr}>
  ${b.caption ? `<figcaption>${escapeHtml(b.caption)}</figcaption>` : ''}
</figure>`);
    } else if (b.type === 'callout') {
      flushPlain();
      out.push(`<section class="callout callout-update" id="${escapeHtml(b.id)}">
  <div class="callout-header">
    <span class="callout-badge">Dec 2026</span>
    <span class="callout-title">${escapeHtml(b.title)}</span>
  </div>
  <div class="callout-body">${b.html}</div>
</section>`);
    }
  }
  flushPlain();
  return out.join('\n');
}

function buildSidebar(course, activeSlug, rootPrefix) {
  const chMap = new Map(course.chapters.map((c) => [c.slug, c]));
  const totalCount = course.chapters.length;

  const allItems = course.chapters
    .map((c) => {
      const isCur = activeSlug === c.slug;
      const numLabel = c.isAppendix ? c.label : String(c.chapNum).padStart(2, '0');
      return `<li>
        <a class="nav-item-link${isCur ? ' is-current' : ''}" data-nav-slug="${c.slug}" href="${rootPrefix}chapters/${c.slug}.html">
          <span class="nav-item-num">${escapeHtml(numLabel)}</span>
          <span class="nav-item-title">${escapeHtml(c.title)}</span>
          <span class="nav-check" aria-hidden="true">✓</span>
        </a>
      </li>`;
    })
    .join('\n');

  const partGroups = course.parts
    .map((pt) => {
      const items = pt.modules
        .map((slug) => {
          const c = chMap.get(slug);
          if (!c) return '';
          const isCur = activeSlug === c.slug;
          return `<li>
            <a class="nav-item-link${isCur ? ' is-current' : ''}" data-nav-slug="${c.slug}" href="${rootPrefix}chapters/${c.slug}.html">
              <span class="nav-item-num">${String(c.chapNum).padStart(2, '0')}</span>
              <span class="nav-item-title">${escapeHtml(c.title)}</span>
              <span class="nav-check" aria-hidden="true">✓</span>
            </a>
          </li>`;
        })
        .join('\n');
      return `<div class="nav-group-label">Part ${pt.num} · ${escapeHtml(pt.title)}</div><ul class="nav-list">${items}</ul>`;
    })
    .join('\n');

  const backMatter = course.chapters
    .filter((c) => c.isAppendix)
    .map((c) => {
      const isCur = activeSlug === c.slug;
      return `<li>
        <a class="nav-item-link${isCur ? ' is-current' : ''}" data-nav-slug="${c.slug}" href="${rootPrefix}chapters/${c.slug}.html">
          <span class="nav-item-num">${escapeHtml(c.label)}</span>
          <span class="nav-item-title">${escapeHtml(c.title)}</span>
          <span class="nav-check" aria-hidden="true">✓</span>
        </a>
      </li>`;
    })
    .join('\n');

  return `<aside class="sidebar" id="site-sidebar" aria-label="Course navigation">
  <a class="nav-item-link${activeSlug === 'home' ? ' is-current' : ''}" href="${rootPrefix}index.html">
    <span class="nav-item-num">⌂</span>
    <span class="nav-item-title">Course Overview &amp; Syllabus</span>
  </a>
  <a class="nav-item-link${activeSlug === 'visualizers' ? ' is-current' : ''}" href="${rootPrefix}visualizers.html">
    <span class="nav-item-num">∑</span>
    <span class="nav-item-title">AI-Math Visualizers (5)</span>
  </a>
  <a class="nav-item-link${activeSlug === 'auditor' ? ' is-current' : ''}" href="${rootPrefix}auditor.html">
    <span class="nav-item-num">⛨</span>
    <span class="nav-item-title">Model-Report Auditor</span>
  </a>
  <a class="nav-item-link${activeSlug === 'exam' ? ' is-current' : ''}" href="${rootPrefix}exam.html">
    <span class="nav-item-num">⏱</span>
    <span class="nav-item-title">Timed Mastery Exam</span>
  </a>
  <a class="nav-item-link${activeSlug === 'flashcards' ? ' is-current' : ''}" href="${rootPrefix}flashcards.html">
    <span class="nav-item-num">▤</span>
    <span class="nav-item-title">Formula Flashcards (100)</span>
  </a>
  <a class="nav-item-link${activeSlug === 'map' ? ' is-current' : ''}" href="${rootPrefix}map.html">
    <span class="nav-item-num">⊞</span>
    <span class="nav-item-title">Math → Frontier AI Map</span>
  </a>
  <a class="nav-item-link" href="${rootPrefix}index.html#labs-directory">
    <span class="nav-item-num">⌘</span>
    <span class="nav-item-title">Colab Math Labs (14)</span>
  </a>
  <a class="nav-item-link${activeSlug === 'pdf-builder' ? ' is-current' : ''}" href="${rootPrefix}pdf-builder.html">
    <span class="nav-item-num">⎙</span>
    <span class="nav-item-title">Create Custom PDF</span>
  </a>

  <div class="sidebar-progress">
    <div class="sidebar-progress-top">
      <span>Reading Progress</span>
      <span id="sidebar-progress-text">0 / ${totalCount} read</span>
    </div>
    <div class="sidebar-progress-bar">
      <div class="sidebar-progress-fill" id="sidebar-progress-fill"></div>
    </div>
  </div>

  <div class="nav-mode-tabs" role="tablist" aria-label="Navigation grouping">
    <button type="button" class="nav-mode-tab is-active" role="tab" aria-selected="true" data-nav-tab="parts">4 Parts</button>
    <button type="button" class="nav-mode-tab" role="tab" aria-selected="false" data-nav-tab="chapters">All Modules</button>
  </div>

  <nav id="nav-panel-parts" aria-label="Parts list">
    ${partGroups}
    <div class="nav-group-label">Capstone &amp; Sources</div>
    <ul class="nav-list">${backMatter}</ul>
  </nav>

  <nav id="nav-panel-chapters" class="hidden-panel" aria-label="All modules list">
    <ul class="nav-list">${allItems}</ul>
  </nav>
</aside>
<div class="sidebar-scrim" id="sidebar-scrim"></div>`;
}

function buildHeader(rootPrefix, crumbLabel) {
  return `<div class="read-progress-track"><div class="read-progress-bar" id="read-progress-bar"></div></div>
<header class="site-header">
  <div class="header-left">
    <button type="button" class="icon-btn mobile-menu-btn" id="mobile-menu-btn" aria-label="Toggle module menu" aria-expanded="false">☰</button>
    <a class="brand-link" href="${rootPrefix}index.html">
      <span class="brand-monogram" aria-hidden="true">∑</span>
      <span class="brand-text">
        <span class="brand-course">Mathematics of Modern AI</span>
        <span class="brand-school">Dr. Edward H. Ghafari</span>
      </span>
    </a>
    ${crumbLabel ? `<div class="header-crumb"><span class="header-crumb-sep">/</span><span class="header-crumb-current">${escapeHtml(crumbLabel)}</span></div>` : ''}
  </div>

  <div class="header-actions">
    <button type="button" class="icon-btn search-trigger" data-open-search aria-label="Search course">
      <span class="search-trigger-label"><span aria-hidden="true">⌕</span><span class="search-trigger-text">Search course…</span></span>
      <span class="kbd-hint">⌘K</span>
    </button>
    <button type="button" class="icon-btn" data-open-bookmarks title="Saved Bookmarks" aria-label="Open bookmarks">★</button>
    <button type="button" class="icon-btn" data-open-settings title="Reading Preferences" aria-label="Open reading settings">Aa</button>
    <button type="button" class="icon-btn" data-theme-toggle title="Toggle light/dark theme" aria-label="Toggle theme"><span class="theme-icon">☾</span></button>
    <a class="icon-btn" href="${rootPrefix}pdf-builder.html" title="Create Custom PDF by Module or Part">⎙ <span class="pdf-label">Create PDF</span></a>
    <a class="icon-btn pdf-btn" href="${rootPrefix}assets/${PDF_FILENAME}" download title="Download Complete Course PDF">
      <span aria-hidden="true">↓</span><span class="pdf-label">Full PDF</span>
    </a>
  </div>
</header>`;
}

function buildModals() {
  return `<div class="modal-backdrop" id="search-modal" role="dialog" aria-modal="true" aria-label="Search course">
  <div class="modal-panel">
    <div class="search-input-wrap">
      <span aria-hidden="true">⌕</span>
      <input type="search" id="search-input" class="search-input" placeholder="Search 14 modules, SVD, Muon, MLA, Flow Matching, GRPO, Conformal…" autocomplete="off" spellcheck="false">
      <button type="button" class="icon-btn" data-close-modal aria-label="Close search">Esc</button>
    </div>
    <div class="search-results" id="search-results"></div>
    <div class="modal-footer">
      <span>Type to filter · Esc close</span>
      <span>14 Modules + Capstone &amp; Sources · 15 Figures</span>
    </div>
  </div>
</div>
<div class="modal-backdrop" id="bookmarks-modal" role="dialog" aria-modal="true" aria-label="Bookmarks">
  <div class="modal-panel drawer-panel">
    <div class="drawer-header"><h3>Saved Bookmarks</h3><button type="button" class="icon-btn" data-close-modal aria-label="Close bookmarks">✕</button></div>
    <div class="drawer-body" id="bookmarks-list"></div>
  </div>
</div>
<div class="modal-backdrop" id="settings-modal" role="dialog" aria-modal="true" aria-label="Reading preferences">
  <div class="modal-panel drawer-panel">
    <div class="drawer-header"><h3>Reading Preferences</h3><button type="button" class="icon-btn" data-close-modal aria-label="Close preferences">✕</button></div>
    <div class="drawer-body">
      <div class="pref-row">
        <div><span class="pref-label">Text Size</span><span class="pref-sub">Adjust prose &amp; equation comfort</span></div>
        <div style="display:flex;gap:4px">
          <button type="button" class="icon-btn" data-font-size-btn="sm">A-</button>
          <button type="button" class="icon-btn" data-font-size-btn="md">A</button>
          <button type="button" class="icon-btn" data-font-size-btn="lg">A+</button>
        </div>
      </div>
      <div class="pref-row">
        <div><span class="pref-label">Reading Typeface</span><span class="pref-sub">Editorial serif or clean sans-serif</span></div>
        <div style="display:flex;gap:4px">
          <button type="button" class="icon-btn" data-font-family-btn="serif">Serif</button>
          <button type="button" class="icon-btn" data-font-family-btn="sans">Sans</button>
        </div>
      </div>
      <div class="pref-row">
        <div><span class="pref-label">Plain-English Mode</span><span class="pref-sub">Focus dims formal prose so In Plain English boxes stand out</span></div>
        <div style="display:flex;gap:4px">
          <button type="button" class="icon-btn" data-pe-btn="standard" aria-pressed="true">Standard</button>
          <button type="button" class="icon-btn" data-pe-btn="focus" aria-pressed="false">Focus</button>
        </div>
      </div>
      <div class="pref-row">
        <div><span class="pref-label">Keyboard Shortcuts</span><span class="pref-sub"><kbd class="kbd-hint">⌘K</kbd> or <kbd class="kbd-hint">/</kbd> search · <kbd class="kbd-hint">Esc</kbd> close modal</span></div>
      </div>
    </div>
  </div>
</div>
<div class="lightbox-backdrop" id="figure-lightbox" role="dialog" aria-modal="true" aria-label="Figure viewer">
  <div class="lightbox-bar">
    <strong id="lightbox-title">Figure</strong>
    <div style="display:flex;gap:8px;align-items:center">
      <button type="button" class="lightbox-nav-btn" id="lightbox-prev">← Prev</button>
      <button type="button" class="lightbox-nav-btn" id="lightbox-next">Next →</button>
      <button type="button" class="lightbox-nav-btn" id="lightbox-close">✕ Close</button>
    </div>
  </div>
  <div class="lightbox-stage" id="lightbox-stage"><img id="lightbox-img" src="" alt=""></div>
  <div class="lightbox-caption" id="lightbox-caption"></div>
</div>`;
}

function buildShell({ title, description, rootPrefix, bodyAttrs, shellClass = '', crumbLabel, sidebarHtml, mainHtml, tocHtml = '', assetHashes, totalChapters, extraScripts = [] }) {
  const faviconSvg = encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#033C5A"/><rect x="3" y="3" width="58" height="58" rx="10" fill="none" stroke="#AA9868" stroke-width="3"/><text x="32" y="44" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="30" fill="#FFFFFF">∑</text></svg>'
  );
  const extraTags = extraScripts.map((s) => `  <script src="${s}" defer></script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en" data-root="${rootPrefix}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="theme-color" content="#033C5A">
  <link rel="manifest" href="${rootPrefix}manifest.webmanifest">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${faviconSvg}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;0,6..72,700;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  ${KATEX_HEAD}
  <link rel="stylesheet" href="${rootPrefix}assets/reader.css?v=${assetHashes.css}">
  <script>
    (function(){
      try {
        var t = localStorage.getItem('math_ai_theme');
        if (!t && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) t = 'dark';
        document.documentElement.setAttribute('data-theme', t || 'light');
        document.documentElement.setAttribute('data-font-size', localStorage.getItem('math_ai_font_size') || 'md');
        document.documentElement.setAttribute('data-font-family', localStorage.getItem('math_ai_font_family') || 'serif');
        document.documentElement.setAttribute('data-pe-mode', localStorage.getItem('math_ai_pe_mode') || 'standard');
      } catch(e){}
    })();
  </script>
</head>
<body ${bodyAttrs} data-total-chapters="${totalChapters}">
  ${buildHeader(rootPrefix, crumbLabel)}
  <div class="app-shell${shellClass ? ' ' + shellClass : ''}">
    ${sidebarHtml}
    <main class="main-content" id="main-content">
      ${mainHtml}
      <footer class="site-footer">
        <span>The Mathematics of Modern AI · 14-Module Graduate Course (Revised Edition, January 2027) · Offline PWA Ready</span>
        <span>Dr. Edward H. Ghafari · Interactive Course Reader</span>
      </footer>
    </main>
    ${tocHtml}
  </div>
  ${buildModals()}
  <script src="${rootPrefix}assets/search-index.js?v=${assetHashes.idx}" defer></script>
  <script src="${rootPrefix}assets/reader.js?v=${assetHashes.js}" defer></script>
${extraTags}
</body>
</html>`;
}

function buildHomePage(course, assetHashes, totalPlainBoxes) {
  const chMap = new Map(course.chapters.map((c) => [c.slug, c]));
  const totalWords = course.chapters.reduce((s, c) => s + c.wordCount, 0);
  const totalFigs = course.chapters.reduce((s, c) => s + c.figureCount, 0);

  const partCards = course.parts.map((pt) => {
    const pills = pt.modules.map((slug) => {
      const c = chMap.get(slug);
      return c ? `<a class="lecture-ch-pill" href="./chapters/${slug}.html">${escapeHtml(c.label)}: ${escapeHtml(c.title)}</a>` : '';
    }).join('');
    const firstN = chMap.get(pt.modules[0])?.chapNum;
    const lastN = chMap.get(pt.modules[pt.modules.length - 1])?.chapNum;
    return `<article class="lecture-card">
      <div class="lecture-card-top"><span class="lecture-num">Part ${pt.num}</span><span class="lecture-chapters-badge">Mod. ${firstN}–${lastN}</span></div>
      <p class="lecture-desc"><strong>${escapeHtml(pt.title)}</strong></p>
      <div class="lecture-links">${pills}</div>
    </article>`;
  }).join('\n');

  const masteryPartRows = course.parts.map((pt) => {
    const totalQ = pt.modules.length * 5;
    return `<div class="mastery-part-row" data-mastery-part="${escapeHtml(pt.id)}" data-part-slugs="${pt.modules.join(',')}" data-part-total="${totalQ}">
      <div class="mastery-part-top">
        <span class="mastery-part-name"><strong>Part ${pt.num}</strong> · ${escapeHtml(pt.title)}</span>
        <span class="mastery-part-score" data-part-score>0 / ${totalQ}</span>
      </div>
      <div class="mastery-bar-track"><div class="mastery-bar-fill" data-part-bar style="width:0%"></div></div>
    </div>`;
  }).join('\n');

  const labCardsHtml = ALL_LABS.map((lab) => {
    const c = chMap.get(lab.slug);
    const chNum = c ? c.chapNum : lab.num;
    const tagHtml = lab.tags.map((t) => `<span class="lab-tag">${escapeHtml(t)}</span>`).join('');
    return `<article class="lab-dir-card">
      <div class="lab-dir-top">
        <span class="lab-num-badge">Lab ${String(lab.num).padStart(2, '0')} · ${escapeHtml(lab.part)}</span>
        <span class="lab-ch-badge">Module ${chNum}</span>
      </div>
      <h3 class="lab-dir-title">${escapeHtml(lab.title)}</h3>
      <p class="lab-dir-desc">${escapeHtml(lab.summary)}</p>
      <div class="lab-tags">${tagHtml}</div>
      <div class="lab-dir-actions">
        <a class="lab-colab-btn" href="${colabUrl(lab.file)}" target="_blank" rel="noopener noreferrer">▶ Open in Colab ↗</a>
        <a class="lab-secondary-btn" href="./assets/notebooks/${encodeURIComponent(lab.file)}" download>↓ .ipynb</a>
        <a class="lab-secondary-btn" href="./chapters/${lab.slug}.html">Read Mod. ${chNum} →</a>
      </div>
    </article>`;
  }).join('\n');

  const tocRows = course.chapters.map((c) => {
    const pt = course.parts.find((p) => p.id === c.partId);
    const partLbl = pt ? `Part ${pt.num}` : 'Capstone / Ref';
    const video = CHAPTER_VIDEOS[c.slug];
    const lab = CHAPTER_LABS[c.slug];
    const vLink = video ? `<br><a class="toc-video-link" href="./chapters/${c.slug}.html#chapter-video">▶ ${escapeHtml(video.duration)} video</a>` : '';
    const lLink = lab ? ` · <a class="toc-lab-link" href="./chapters/${c.slug}.html#chapter-lab">⌘ Lab ${String(lab.num).padStart(2, '0')}</a>` : '';
    const qLink = !c.isAppendix ? ` · <a class="toc-quiz-link" href="./chapters/${c.slug}.html#chapter-quiz">✓ 5 MCQs</a>` : '';
    return `<tr>
      <td><strong>${escapeHtml(c.label)}</strong></td>
      <td><a class="toc-chapter-link" href="./chapters/${c.slug}.html">${escapeHtml(c.title)}</a></td>
      <td style="white-space:nowrap">${escapeHtml(partLbl)}</td>
      <td style="white-space:nowrap;font-family:var(--font-mono);font-size:0.8rem">${c.readingMinutes} min · ${c.figureCount} fig${qLink}${vLink}${lLink}</td>
    </tr>`;
  }).join('\n');

  const mainHtml = `<div class="home-container">
  <section class="book-hero-grid" aria-label="Course Cover and Actions">
    <img class="book-hero-cover" src="./assets/${COVER_FILENAME}" alt="The Mathematics of Modern AI — Book Cover">
    <div>
      <div class="book-hero-kicker">14-Module Graduate Course · Revised Edition · January 2027 · Offline PWA</div>
      <h1 class="book-hero-title">${escapeHtml(course.title)}</h1>
      <p class="book-hero-author">${escapeHtml(course.author)}</p>
      <p class="book-hero-desc">${escapeHtml(course.subtitle)}. Complete interactive graduate edition featuring KaTeX mathematics, <strong>70 graded MCQs</strong> + <strong>56 worked Short-Answer solutions</strong>, <strong>14 standalone Google Colab labs</strong>, <strong>5 interactive AI-math engineering tools</strong> (Visualizers, Capstone Model-Report Auditor, Timed Exam, 100 KaTeX Flashcards, Math→Frontier Map), ${totalPlainBoxes} In Plain English guides, 14 chapter videos, and 15 Nano Banana infographics.</p>
      <div class="hero-actions">
        <a class="btn-primary" href="./chapters/mod01.html">Start Module 1 →</a>
        <a class="btn-ghost-light" href="./visualizers.html">∑ AI-Math Visualizers</a>
        <a class="btn-ghost-light" href="./auditor.html">⛨ Model-Report Auditor</a>
        <a class="btn-ghost-light" href="./exam.html">⏱ Timed Mastery Exam</a>
        <a class="btn-ghost-light" href="#labs-directory">⌘ 14 Colab Labs</a>
        <a class="btn-ghost-light" href="./assets/${PDF_FILENAME}" download>↓ Full Book PDF</a>
      </div>
    </div>
  </section>

  <section class="home-stats-strip" aria-label="Course statistics">
    <div class="stat-tile"><div class="stat-tile-num">14 + Cap.</div><div class="stat-tile-label">Modules &amp; Capstone</div></div>
    <div class="stat-tile"><div class="stat-tile-num">70 MCQs</div><div class="stat-tile-label">Graded Quizzes + 56 Solutions</div></div>
    <div class="stat-tile"><div class="stat-tile-num">14 Labs</div><div class="stat-tile-label">Zero-Key Colab Notebooks</div></div>
    <div class="stat-tile"><div class="stat-tile-num">5 Tools</div><div class="stat-tile-label">Viz · Auditor · Exam · Cards · Map</div></div>
    <div class="stat-tile"><div class="stat-tile-num">14 Videos</div><div class="stat-tile-label">Module Video Overviews</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totalFigs} Figs</div><div class="stat-tile-label">Nano Banana (${Math.round(totalWords / 1000)}K words)</div></div>
  </section>

  <section class="home-section" id="interactive-tools">
    <div class="home-section-head"><h2 class="home-section-title">Interactive In-Browser AI-Math Engineering Tools (5)</h2></div>
    <div class="tools-launch-grid">
      <a class="tool-launch-card" href="./visualizers.html">
        <span class="tool-launch-kicker">∑ Live Interactive Plots</span>
        <strong>AI-Math Visualizer Studio (5 Labs)</strong>
        <span>Interactive sliders &amp; live SVGs for High-Dim Cosine, Softmax Temperature/Top-p, KV-Cache/LoRA, Forward vs. Reverse KL, and Paired Eval CIs.</span>
      </a>
      <a class="tool-launch-card" href="./auditor.html">
        <span class="tool-launch-kicker">⛨ Capstone Workspace</span>
        <strong>Capstone Model-Report Auditor</strong>
        <span>Audit frontier Dense, MoE/MLA, RLVR, or NVFP4 model claims (VRAM, Chinchilla, 95% paired margins) and export Markdown/JSON dossiers.</span>
      </a>
      <a class="tool-launch-card" href="./exam.html">
        <span class="tool-launch-kicker">⏱ Timed Assessment</span>
        <strong>Timed Quantitative Mastery Exam</strong>
        <span>Randomized timed drills (15–50 questions) drawn from all 70 KaTeX MCQs with Part I–IV readiness scorecards &amp; missed-question review.</span>
      </a>
      <a class="tool-launch-card" href="./flashcards.html">
        <span class="tool-launch-kicker">▤ Spaced Repetition</span>
        <strong>100-Card KaTeX Flashcard Studio</strong>
        <span>Active-recall flashcards covering Core Formulas, 2026–2027 Frontier Mechanisms (mHC, MLA, Muon, MeanFlow, GRPO), and Common Pitfalls.</span>
      </a>
      <a class="tool-launch-card" href="./map.html">
        <span class="tool-launch-kicker">⊞ Knowledge Graph</span>
        <strong>Math → Frontier AI Coverage Matrix</strong>
        <span>Filterable concept map linking every mathematical foundation directly to LoRA, mHC, FlashAttention, Muon, Flow Matching, GRPO, and Labs.</span>
      </a>
    </div>
  </section>

  <section class="home-section" id="course-pack">
    <div class="home-section-head"><h2 class="home-section-title">Course Study Pack, Homeworks &amp; Capstone Dossier</h2></div>
    <div class="resource-pack-grid">
      <a class="resource-pack-card" href="./assets/${CHEAT_SHEET_PDF}" download>
        <span class="resource-pack-badge">2-Page PDF</span>
        <strong>Master Formula &amp; Frontier-AI Cheat Sheet</strong>
        <span>Every key equation across Modules 1–14: Cosine, LoRA, Sinkhorn mHC, SVD/MLA, VJP, Muon, KL, KV-Cache, Flow Matching, GRPO &amp; Conformal.</span>
      </a>
      <a class="resource-pack-card" href="./assets/${SCHEDULE_PDF}" download>
        <span class="resource-pack-badge">1-Page Matrix</span>
        <strong>Course Schedule &amp; Colab Lab Matrix (2027)</strong>
        <span>Landscape syllabus mapping all 14 modules, frontier AI mechanisms, 14 Colab labs, interactive tools, and weekly homeworks.</span>
      </a>
      <a class="resource-pack-card" href="./assets/${HW_PDF}" download>
        <span class="resource-pack-badge">HW1–HW8 PDF</span>
        <strong>GWID-Parameterized Homework Pack</strong>
        <span>8 quantitative derivations &amp; Colab verification problem sets uniquely parameterized by each student’s GWID last two digits.</span>
      </a>
      <a class="resource-pack-card" href="./assets/${CAPSTONE_PDF}" download>
        <span class="resource-pack-badge">Capstone PDF</span>
        <strong>Capstone Model-Report Audit Dossier</strong>
        <span>4 frontier deployment tracks, 5-section mathematical audit template, 100-point rubric, and 5-minute Executive Defense brief.</span>
      </a>
      <a class="resource-pack-card" href="./assets/${LABS_ZIP}" download>
        <span class="resource-pack-badge">14 Labs ZIP</span>
        <strong>All 14 Python / Google Colab Math Labs</strong>
        <span>Download all 14 standalone verified Jupyter notebooks (NumPy, SciPy, Matplotlib — zero API keys required) in one archive.</span>
      </a>
      <a class="resource-pack-card" href="${YOUTUBE_PLAYLIST_URL}" target="_blank" rel="noopener noreferrer">
        <span class="resource-pack-badge">14 Videos ↗</span>
        <strong>YouTube Module Video Playlist</strong>
        <span>Watch all 14 conceptual overview videos covering Geometry of Meaning, LoRA, Eigenvalues, SVD, KV Cache, Flow Matching &amp; GRPO.</span>
      </a>
    </div>
  </section>

  <section class="home-section" id="mastery-dashboard" aria-label="Course Mastery Dashboard">
    <div class="home-section-head">
      <h2 class="home-section-title">Course Mastery Progress &amp; Printable Certificate</h2>
      <button type="button" class="icon-btn" id="btn-reset-mastery" title="Clear saved quiz scores">Reset Quiz Progress</button>
    </div>
    <div class="mastery-dashboard">
      <div class="mastery-summary-grid">
        <div class="mastery-kpi"><div class="mastery-kpi-label">Quiz Mastery</div><div class="mastery-kpi-value" id="mastery-correct-val">0 / 70</div><div class="mastery-kpi-sub" id="mastery-pct-sub">0% verified correct</div></div>
        <div class="mastery-kpi"><div class="mastery-kpi-label">Questions Attempted</div><div class="mastery-kpi-value" id="mastery-answered-val">0 / 70</div><div class="mastery-kpi-sub">Across 14 module self-checks</div></div>
        <div class="mastery-kpi"><div class="mastery-kpi-label">Modules Completed</div><div class="mastery-kpi-value" id="mastery-chapters-val">0 / 14</div><div class="mastery-kpi-sub"><a href="./map.html">View Math → Frontier AI Map →</a></div></div>
      </div>
      <div class="mastery-part-grid">${masteryPartRows}</div>
      <div class="cert-bar no-print">
        <input type="text" id="cert-student-name" class="cert-name-input" placeholder="Your full name for Mastery Certificate…" aria-label="Your name for mastery certificate">
        <button type="button" class="btn-primary" id="btn-print-certificate" style="padding:8px 16px;font-size:0.86rem">⎙ Print / Save Mastery Certificate</button>
      </div>
    </div>
  </section>

  <section class="home-section" id="labs-directory">
    <div class="home-section-head">
      <h2 class="home-section-title">Hands-On Python &amp; Google Colab Math Labs (14)</h2>
      <a class="icon-btn" href="./assets/${LABS_ZIP}" download>↓ Download All 14 Labs (.zip)</a>
    </div>
    <p class="home-section-sub">Zero API keys required — every notebook executes cleanly in Google Colab or local Python 3 using NumPy, SciPy, and Matplotlib.</p>
    <div class="labs-dir-grid">${labCardsHtml}</div>
  </section>

  <section class="home-section" id="parts">
    <div class="home-section-head"><h2 class="home-section-title">Course Structure Across 4 Parts</h2></div>
    <div class="lecture-grid">${partCards}</div>
  </section>

  <section class="home-section" id="toc">
    <div class="home-section-head"><h2 class="home-section-title">Complete Syllabus &amp; Table of Contents</h2></div>
    <div class="table-scroll">
      <table class="reader-table">
        <thead><tr><th>Unit</th><th>Module Title</th><th>Part</th><th>Scope</th></tr></thead>
        <tbody>${tocRows}</tbody>
      </table>
    </div>
  </section>
</div>`;

  return buildShell({
    title: `${course.title} — Interactive Graduate Course Reader`,
    description: `${course.title} by ${course.author} — 14 modules, 70 interactive MCQs, 14 Colab labs, 5 AI-math web tools, 100 KaTeX flashcards, 14 videos, and 15 Nano Banana figures.`,
    rootPrefix: './',
    bodyAttrs: 'data-chapter="home" data-chapter-title="Course Overview"',
    shellClass: 'is-home',
    crumbLabel: 'Course Overview',
    sidebarHtml: buildSidebar(course, 'home', './'),
    mainHtml,
    assetHashes,
    totalChapters: course.chapters.length,
  });
}

function buildChapterVideoCard(ch, video) {
  if (!video) return '';
  const watchUrl = `https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`;
  const fullTitle = `Module ${ch.chapNum}: ${video.title}`;
  return `<section class="chapter-video-card no-print" id="chapter-video" aria-labelledby="chapter-video-title-${ch.slug}">
  <div class="chapter-video-header">
    <div class="chapter-video-header-main">
      <span class="chapter-video-badge">Module Video</span>
      <span class="chapter-video-title" id="chapter-video-title-${ch.slug}">${escapeHtml(video.title)}</span>
      <span class="chapter-video-duration">${escapeHtml(video.duration)}</span>
    </div>
    <div class="chapter-video-header-actions">
      <a class="chapter-video-ext" href="${escapeHtml(watchUrl)}" target="_blank" rel="noopener noreferrer" title="Open in YouTube">YouTube ↗</a>
      <button type="button" class="chapter-video-toggle" data-video-toggle aria-expanded="true" aria-controls="chapter-video-body-${ch.slug}">Hide</button>
    </div>
  </div>
  <div class="chapter-video-body" id="chapter-video-body-${ch.slug}">
    <div class="chapter-video-stage" data-video-embed data-video-id="${video.id}" data-video-list="${YOUTUBE_PLAYLIST_ID}" data-video-title="${escapeHtml(fullTitle)}">
      <button type="button" class="chapter-video-poster" data-video-play aria-label="Play ${escapeHtml(fullTitle)} (${escapeHtml(video.duration)})">
        <img class="chapter-video-cover" src="../assets/${VIDEO_COVER_FILENAME}" width="1344" height="756" alt="">
        <span class="chapter-video-scrim" aria-hidden="true"></span>
        <span class="chapter-video-play-btn" aria-hidden="true">
          <span class="chapter-video-play-circle">▶</span>
          <span class="chapter-video-play-meta">
            <span class="chapter-video-play-label">Play Module ${ch.chapNum} Video</span>
            <span class="chapter-video-play-sub">${escapeHtml(video.duration)} · Embedded Player</span>
          </span>
        </span>
      </button>
    </div>
  </div>
</section>`;
}

function buildChapterLabCard(ch, lab) {
  if (!lab) return '';
  const tagHtml = lab.tags.map((t) => `<span class="lab-tag">${escapeHtml(t)}</span>`).join('');
  return `<section class="chapter-lab-card no-print" id="chapter-lab" aria-labelledby="chapter-lab-title-${ch.slug}">
  <div class="chapter-lab-top">
    <div class="chapter-lab-meta">
      <span class="lab-num-badge">Hands-On Lab ${String(lab.num).padStart(2, '0')} · Python / Google Colab</span>
      <h2 class="chapter-lab-title" id="chapter-lab-title-${ch.slug}">${escapeHtml(lab.title)}</h2>
    </div>
    <div class="chapter-lab-actions">
      <a class="lab-colab-btn" href="${colabUrl(lab.file)}" target="_blank" rel="noopener noreferrer">▶ Open in Google Colab ↗</a>
      <a class="lab-secondary-btn" href="${githubNotebookUrl(lab.file)}" target="_blank" rel="noopener noreferrer">GitHub</a>
      <a class="lab-secondary-btn" href="../assets/notebooks/${encodeURIComponent(lab.file)}" download>↓ .ipynb</a>
    </div>
  </div>
  <p class="chapter-lab-desc">${escapeHtml(lab.summary)}</p>
  <div class="lab-tags">${tagHtml}</div>
</section>`;
}

function buildModulePage(course, ch, index, assetHashes, plainMap, answerKey) {
  const prev = index > 0 ? course.chapters[index - 1] : null;
  const next = index < course.chapters.length - 1 ? course.chapters[index + 1] : null;
  const pt = course.parts.find((p) => p.id === ch.partId);
  const kicker = pt ? `Part ${pt.num} · ${pt.title} · ${ch.label}` : ch.label;
  const video = CHAPTER_VIDEOS[ch.slug] || null;
  const lab = CHAPTER_LABS[ch.slug] || null;

  const tocVideoItem = video ? `<li><a class="toc-link toc-link-video" href="#chapter-video">▶ Module Video (${escapeHtml(video.duration)})</a></li>\n` : '';
  const tocLabItem = lab ? `<li><a class="toc-link toc-link-lab" href="#chapter-lab">⌘ Colab Lab ${String(lab.num).padStart(2, '0')}</a></li>\n` : '';
  const tocQuizItem = answerKey ? `\n<li><a class="toc-link toc-link-quiz" href="#chapter-quiz">✓ Self-Check Quiz (5)</a></li>` : '';

  const tocLinks =
    tocVideoItem +
    tocLabItem +
    ch.sections
      .filter((s) => !/check your understanding/i.test(s.title))
      .map((s) => `<li><a class="toc-link" href="#${escapeHtml(s.id)}">${escapeHtml(s.title)}</a></li>`)
      .join('\n') +
    tocQuizItem;

  const tocHtml = tocLinks ? `<aside class="toc-rail" aria-label="On this page"><div class="toc-rail-title">On This Page</div><ul class="toc-list">${tocLinks}</ul></aside>` : '';

  const bodyHtml = renderBlocks(ch.blocks, '../assets/figures/', {
    slug: ch.slug,
    partId: ch.partId || '',
    plainMap,
    answerKey,
    unitTitle: ch.title,
  });
  const videoCardHtml = buildChapterVideoCard(ch, video);
  const labCardHtml = buildChapterLabCard(ch, lab);
  const printVideoHtml = video
    ? `<div class="print-only-video-link"><strong>▶ Module ${ch.chapNum} Video (${escapeHtml(video.duration)}):</strong> ${escapeHtml(video.title)} — <a href="${escapeHtml(`https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`)}">https://youtu.be/${escapeHtml(video.id)}</a></div>`
    : '';

  const pagerHtml = `<nav class="chapter-pager" aria-label="Module navigation">
    ${prev ? `<a class="pager-card" href="./${prev.slug}.html"><span class="pager-dir">← Previous</span><span class="pager-title">${escapeHtml(prev.label)}: ${escapeHtml(prev.title)}</span></a>` : '<span></span>'}
    ${next ? `<a class="pager-card pager-next" href="./${next.slug}.html"><span class="pager-dir">Next →</span><span class="pager-title">${escapeHtml(next.label)}: ${escapeHtml(next.title)}</span></a>` : '<span></span>'}
  </nav>`;

  const mainHtml = `<article class="chapter-article">
    <header class="chapter-hero">
      <div class="chapter-kicker">${escapeHtml(kicker)}</div>
      <h1 class="chapter-title">${escapeHtml(ch.title)}</h1>
      <div class="chapter-meta-row">
        <span>${ch.readingMinutes} min read</span><span>·</span>
        <span>${ch.wordCount.toLocaleString()} words</span><span>·</span>
        <span>${ch.figureCount} ${ch.figureCount === 1 ? 'figure' : 'figures'}</span>
        ${answerKey ? '<span>·</span><span>5 interactive MCQs</span>' : ''}
        ${lab ? `<span>·</span><span>Lab ${String(lab.num).padStart(2, '0')} included</span>` : ''}
      </div>
      <div class="chapter-actions no-print">
        <button type="button" class="icon-btn" data-complete-toggle>Mark module complete</button>
        <button type="button" class="icon-btn" data-bookmark-toggle>☆ Bookmark module</button>
        <button type="button" class="icon-btn" data-print-pdf title="Save or print just this module as a clean PDF">⎙ Save Module PDF</button>
        <a class="icon-btn" href="../assets/${PDF_FILENAME}" download>↓ Full Book PDF</a>
      </div>
    </header>
    ${videoCardHtml}
    ${labCardHtml}
    ${printVideoHtml}
    <div class="reader-body">${bodyHtml}</div>
    ${pagerHtml}
  </article>`;

  return buildShell({
    title: `${ch.label}: ${ch.title} — ${course.title}`,
    description: `${ch.label}: ${ch.title} from ${course.title} by ${course.author}.`,
    rootPrefix: '../',
    bodyAttrs: `data-chapter="${ch.slug}" data-chapter-title="${escapeHtml(ch.label + ': ' + ch.title)}"`,
    crumbLabel: `${ch.label} · ${ch.title}`,
    sidebarHtml: buildSidebar(course, ch.slug, '../'),
    mainHtml,
    tocHtml,
    assetHashes,
    totalChapters: course.chapters.length,
  });
}

function buildVisualizersPage(course, assetHashes) {
  const mainHtml = `<div class="home-container" id="math-visualizers">
  <section class="home-section">
    <div class="home-section-head"><h1 class="home-section-title" style="font-size:1.8rem">∑ Interactive AI-Math Visualizer Studio (5 Live Labs)</h1></div>
    <p class="home-section-sub">Explore the core equations of modern AI interactively — directly supporting Modules 1, 2, 6, 9, 10, 11 &amp; 14 and your GWID Homework Pack.</p>
    <div class="calc-grid">
      <section class="calc-card">
        <h2>1. High-Dimensional Cosine Concentration (Mod. 1)</h2>
        <div class="calc-field"><div class="calc-field-top"><span>Embedding Dimension (d)</span><span id="viz-dim-val">d = 512</span></div><input type="range" id="viz-dim" min="3" max="4096" step="1" value="512"></div>
        <svg id="viz-cos-svg" viewBox="0 0 300 120" style="width:100%;height:auto;color:var(--ink-primary)" aria-label="High-dimensional cosine distribution"></svg>
        <div class="calc-result-banner" id="viz-cos-out"></div>
      </section>
      <section class="calc-card">
        <h2>2. Softmax Temperature &amp; Top-p Nucleus (Mod. 6 &amp; 9)</h2>
        <div class="calc-field"><div class="calc-field-top"><span>Temperature (T)</span><span id="viz-temp-val">T = 1.00</span></div><input type="range" id="viz-temp" min="0.1" max="3.0" step="0.05" value="1.0"></div>
        <div class="calc-field"><div class="calc-field-top"><span>Nucleus Budget (Top-p)</span><span id="viz-topp-val">p = 0.85</span></div><input type="range" id="viz-topp" min="0.50" max="1.00" step="0.01" value="0.85"></div>
        <div id="viz-softmax-bars" style="margin:8px 0"></div>
        <div class="calc-result-banner" id="viz-softmax-out"></div>
      </section>
      <section class="calc-card">
        <h2>3. Transformer KV Cache &amp; LoRA Memory (Mod. 2 &amp; 11)</h2>
        <div class="calc-field"><div class="calc-field-top"><span>Layers (L)</span><span id="viz-kv-layers-val">64 layers</span></div><input type="range" id="viz-kv-layers" min="12" max="128" step="4" value="64"></div>
        <div class="calc-field"><div class="calc-field-top"><span>KV Heads (GQA)</span><span id="viz-kv-heads-val">8 KV heads</span></div><input type="range" id="viz-kv-heads" min="1" max="64" step="1" value="8"></div>
        <div class="calc-field"><div class="calc-field-top"><span>Context Length (N)</span><span id="viz-kv-ctx-val">64K tokens</span></div><input type="range" id="viz-kv-ctx" min="4" max="256" step="4" value="64"></div>
        <div class="calc-field"><div class="calc-field-top"><span>KV Precision</span></div>
          <select id="viz-kv-bytes"><option value="2" selected>BF16 / FP16 (2 bytes)</option><option value="1">FP8 (1 byte)</option><option value="0.5">INT4 / NVFP4 (0.5 bytes)</option></select>
        </div>
        <div class="calc-field"><div class="calc-field-top"><span>LoRA Rank (r)</span><span id="viz-lora-r-val">rank r = 16</span></div><input type="range" id="viz-lora-r" min="4" max="256" step="4" value="16"></div>
        <div class="calc-result-banner" id="viz-kv-out"></div>
      </section>
      <section class="calc-card">
        <h2>4. Forward vs. Reverse KL Divergence (Mod. 10)</h2>
        <div class="calc-field"><div class="calc-field-top"><span>Bimodal Target Separation</span><span id="viz-kl-sep-val">Δ = 3.2</span></div><input type="range" id="viz-kl-sep" min="1.0" max="5.0" step="0.2" value="3.2"></div>
        <div class="calc-field"><div class="calc-field-top"><span>Student Fitting Objective</span></div>
          <select id="viz-kl-mode"><option value="forward" selected>Forward KL(p‖q) — Mode-Covering (MLE)</option><option value="reverse">Reverse KL(q‖p) — Mode-Seeking (RL / Distill)</option></select>
        </div>
        <svg id="viz-kl-svg" viewBox="0 0 300 115" style="width:100%;height:auto;color:var(--ink-primary)" aria-label="KL Divergence comparison"></svg>
        <div class="calc-result-banner" id="viz-kl-out"></div>
      </section>
      <section class="calc-card">
        <h2>5. Paired Benchmark Significance &amp; CI (Mod. 14)</h2>
        <div class="calc-field"><div class="calc-field-top"><span>Claimed Model A−B Gap</span><span id="viz-ev-gap-val">+2.0 pts</span></div><input type="range" id="viz-ev-gap" min="0.2" max="6.0" step="0.1" value="2.0"></div>
        <div class="calc-field"><div class="calc-field-top"><span>Paired Questions (n)</span><span id="viz-ev-n-val">n = 500</span></div><input type="range" id="viz-ev-n" min="50" max="2000" step="25" value="500"></div>
        <div class="calc-field"><div class="calc-field-top"><span>Item Disagreement Rate</span><span id="viz-ev-dis-val">8%</span></div><input type="range" id="viz-ev-dis" min="2" max="25" step="1" value="8"></div>
        <div class="calc-result-banner" id="viz-ev-out"></div>
      </section>
    </div>
  </section>
</div>`;
  return buildShell({
    title: `AI-Math Visualizer Studio — ${course.title}`,
    description: 'Interactive in-browser visualizations for High-Dimensional Cosine, Softmax Temperature/Top-p, KV-Cache/LoRA, KL Divergence, and Paired Benchmark CIs.',
    rootPrefix: './',
    bodyAttrs: 'data-chapter="visualizers" data-chapter-title="AI-Math Visualizers"',
    shellClass: 'is-home',
    crumbLabel: 'AI-Math Visualizers',
    sidebarHtml: buildSidebar(course, 'visualizers', './'),
    mainHtml,
    assetHashes,
    totalChapters: course.chapters.length,
    extraScripts: [`./assets/tools.js?v=${assetHashes.tools}`],
  });
}

function buildAuditorPage(course, assetHashes) {
  const mainHtml = `<div class="home-container" id="model-auditor">
  <section class="home-section">
    <div class="home-section-head"><h1 class="home-section-title" style="font-size:1.8rem">⛨ Capstone Model-Report Auditor</h1></div>
    <p class="home-section-sub">Operationalize the Capstone (<em>“Read a Model Report”</em>): load a 2026–2027 frontier preset or type numbers from any published technical report to verify VRAM, Chinchilla scaling, MoE active ratios, and paired 95% benchmark margins.</p>
    <div class="sim-layout">
      <div class="sim-controls-panel">
        <h2 style="margin:0 0 8px;font-size:1rem;color:var(--gw-navy)">1. Select Frontier Preset or Edit</h2>
        <select id="aud-preset" style="width:100%;padding:8px 10px;border-radius:var(--radius-sm);border:1px solid var(--border-strong);background:var(--bg-page);color:var(--ink-primary);font-size:0.86rem;margin-bottom:14px">
          <option value="dense70">Dense 70B Instruct (GQA-8, BF16)</option>
          <option value="moe671">Frontier MoE 671B / 37B Active (MLA, FP8)</option>
          <option value="rlvr32">Reasoning 32B (GRPO / RLVR, BF16)</option>
          <option value="edge8">Edge 8B Copilot (NVFP4, GQA-8)</option>
        </select>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:0.82rem">
          <label>Total Params (B)<input type="number" id="aud-totalB" step="1" style="width:100%;padding:6px;margin-top:2px"></label>
          <label>Active Params (B)<input type="number" id="aud-activeB" step="1" style="width:100%;padding:6px;margin-top:2px"></label>
          <label>Train Tokens (T)<input type="number" id="aud-tokensT" step="0.5" style="width:100%;padding:6px;margin-top:2px"></label>
          <label>Layers (L)<input type="number" id="aud-layers" step="1" style="width:100%;padding:6px;margin-top:2px"></label>
          <label>KV Heads<input type="number" id="aud-kvHeads" step="1" style="width:100%;padding:6px;margin-top:2px"></label>
          <label>Max Context (K)<input type="number" id="aud-ctxK" step="8" style="width:100%;padding:6px;margin-top:2px"></label>
          <label>Bytes/Param<input type="number" id="aud-bytes" step="0.5" style="width:100%;padding:6px;margin-top:2px"></label>
          <label>Eval Questions (n)<input type="number" id="aud-evalN" step="50" style="width:100%;padding:6px;margin-top:2px"></label>
          <label style="grid-column:span 2">Claimed SOTA Gain (+pts)<input type="number" id="aud-claimGap" step="0.1" style="width:100%;padding:6px;margin-top:2px"></label>
        </div>
      </div>
      <div class="sim-stage-panel">
        <div class="mastery-summary-grid" style="margin-bottom:14px">
          <div class="mastery-kpi"><div class="mastery-kpi-label">Mathematical Audit Score</div><div class="mastery-kpi-value" id="aud-score-val">0%</div><div class="mastery-kpi-sub" id="aud-pass-sub">0 / 4 checks clean</div></div>
          <div class="mastery-kpi" style="grid-column:span 2">
            <div class="mastery-kpi-label">Capstone Verification Bar</div>
            <div class="mastery-bar-track" style="margin-top:16px"><div class="mastery-bar-fill" id="aud-score-bar" style="width:0%"></div></div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">
              <button type="button" class="btn-primary" id="aud-export-md" style="padding:6px 14px;font-size:0.82rem">↓ Export Audit (.md)</button>
              <button type="button" class="icon-btn" id="aud-export-json">↓ Export JSON</button>
              <a class="icon-btn" href="./assets/${CAPSTONE_PDF}" download>↓ Capstone Dossier PDF</a>
            </div>
          </div>
        </div>
        <h2 style="margin:0 0 10px;font-size:1.05rem;color:var(--gw-navy)">Live Mathematical Invariant Findings</h2>
        <div id="aud-findings"></div>
      </div>
    </div>
  </section>
</div>`;
  return buildShell({
    title: `Capstone Model-Report Auditor — ${course.title}`,
    description: 'Audit frontier AI technical report claims on memory, KV cache, scaling laws, and paired statistical significance.',
    rootPrefix: './',
    bodyAttrs: 'data-chapter="auditor" data-chapter-title="Model-Report Auditor"',
    shellClass: 'is-home',
    crumbLabel: 'Model-Report Auditor',
    sidebarHtml: buildSidebar(course, 'auditor', './'),
    mainHtml,
    assetHashes,
    totalChapters: course.chapters.length,
    extraScripts: [`./assets/tools.js?v=${assetHashes.tools}`],
  });
}

function buildExamPage(course, assetHashes) {
  const mainHtml = `<div class="home-container" id="mock-exam-app">
  <section class="home-section">
    <div class="home-section-head"><h1 class="home-section-title" style="font-size:1.8rem">⏱ Timed Quantitative Mastery Exam</h1></div>
    <p class="home-section-sub">Draws randomized KaTeX questions from all <strong>70 verified Module MCQs</strong> tagged across Parts I–IV, with Part-by-Part scorecards and worked missed-question rationales.</p>
    <div id="exam-setup">
      <div class="exam-mode-grid">
        <button type="button" class="exam-mode-card" data-start-exam="quick"><span class="resource-pack-badge">15 Min · 15 Qs</span><strong>Quick Warmup Drill</strong><span>15 randomized questions spanning Parts I–IV.</span></button>
        <button type="button" class="exam-mode-card" data-start-exam="frontier"><span class="resource-pack-badge">20 Min · 20 Qs</span><strong>Frontier AI Deep Dive</strong><span>20 questions focused on Muon, Transformers, Flow Matching, GRPO &amp; Eval.</span></button>
        <button type="button" class="exam-mode-card" data-start-exam="standard"><span class="resource-pack-badge">30 Min · 30 Qs</span><strong>Standard Readiness Check</strong><span>30 randomized questions with full Part I–IV breakdown.</span></button>
        <button type="button" class="exam-mode-card" data-start-exam="full"><span class="resource-pack-badge">50 Min · 50 Qs</span><strong>Full Comprehensive Mock</strong><span>50-question endurance exam simulating final-exam depth.</span></button>
      </div>
    </div>
    <div id="exam-runner" hidden>
      <div class="exam-sticky-bar">
        <div style="display:flex;align-items:center;gap:12px">
          <span class="exam-timer-pill" id="exam-timer">30:00</span>
          <span id="exam-progress-text" style="font-size:0.86rem;font-family:var(--font-mono)">0 / 30 answered</span>
        </div>
        <div style="display:flex;gap:8px">
          <button type="button" class="quiz-reset-btn" id="btn-cancel-exam">Cancel</button>
          <button type="button" class="btn-primary" id="btn-submit-exam" style="padding:6px 14px;font-size:0.82rem">Submit &amp; Grade</button>
        </div>
      </div>
      <div id="exam-questions" style="display:flex;flex-direction:column;gap:16px"></div>
    </div>
    <div id="exam-results" hidden></div>
  </section>
</div>`;
  return buildShell({
    title: `Timed Quantitative Mastery Exam — ${course.title}`,
    description: 'Timed graduate AI-mathematics mock exam drawn from all 70 verified Module MCQs.',
    rootPrefix: './',
    bodyAttrs: 'data-chapter="exam" data-chapter-title="Timed Mastery Exam"',
    shellClass: 'is-home',
    crumbLabel: 'Timed Mastery Exam',
    sidebarHtml: buildSidebar(course, 'exam', './'),
    mainHtml,
    assetHashes,
    totalChapters: course.chapters.length,
    extraScripts: [`./assets/exam-bank.js?v=${assetHashes.exam}`, `./assets/tools.js?v=${assetHashes.tools}`],
  });
}

function buildFlashcardsPage(course, assetHashes, cardCount) {
  const mainHtml = `<div class="home-container" id="flashcard-studio">
  <section class="home-section">
    <div class="home-section-head">
      <h1 class="home-section-title" style="font-size:1.8rem">▤ KaTeX Spaced-Repetition Flashcard Studio (${cardCount} Cards)</h1>
      <span class="quiz-score-pill" id="fc-mastered-stat" style="background:var(--navy);color:#fff;border-color:var(--navy)">0 / ${cardCount} mastered</span>
    </div>
    <p class="home-section-sub">Master all 40 Core Formulas, 35 Frontier 2026–2027 Mechanisms, and 25 Common Engineering Pitfalls with live KaTeX rendering. Press <kbd class="kbd-hint">Space</kbd> to flip and <kbd class="kbd-hint">←</kbd>/<kbd class="kbd-hint">→</kbd> to navigate.</p>
    <div class="sim-tabs" role="tablist" aria-label="Flashcard deck filters">
      <button type="button" class="sim-tab is-active" data-fc-filter="all">All Cards (${cardCount})</button>
      <button type="button" class="sim-tab" data-fc-filter="review">Needs Review</button>
      <button type="button" class="sim-tab" data-fc-filter="formula">Core Formulas (40)</button>
      <button type="button" class="sim-tab" data-fc-filter="frontier">Frontier 2026–2027 (35)</button>
      <button type="button" class="sim-tab" data-fc-filter="mistake">Common Pitfalls (25)</button>
    </div>
    <div class="fc-stage">
      <button type="button" class="fc-card" id="fc-card" aria-label="Flashcard — click or press Space to flip">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%">
          <span class="resource-pack-badge" id="fc-cat-badge">Loading…</span>
          <span id="fc-pos-label" style="font-family:var(--font-mono);font-size:0.8rem;color:var(--ink-muted)"></span>
        </div>
        <div class="fc-front-text" id="fc-front-text">Loading flashcards…</div>
        <div class="fc-back-text" id="fc-back-text"></div>
        <div class="fc-hint-front" style="font-size:0.8rem;color:var(--ink-muted)">Click card or press Space to reveal KaTeX derivation ↻</div>
      </button>
      <div class="fc-controls">
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="icon-btn" id="fc-prev">← Prev</button>
          <button type="button" class="icon-btn" id="fc-next">Next →</button>
          <button type="button" class="icon-btn" id="fc-shuffle">⇄ Shuffle</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="icon-btn" id="fc-again">Review Again</button>
          <button type="button" class="btn-primary" id="fc-know" style="padding:6px 14px;font-size:0.84rem">✓ Mark Mastered</button>
          <button type="button" class="icon-btn" id="fc-reset">Reset</button>
        </div>
      </div>
    </div>
  </section>
</div>`;
  return buildShell({
    title: `KaTeX Flashcard Studio — ${course.title}`,
    description: `${cardCount} KaTeX spaced-repetition flashcards covering modern AI mathematics.`,
    rootPrefix: './',
    bodyAttrs: 'data-chapter="flashcards" data-chapter-title="Formula Flashcards"',
    shellClass: 'is-home',
    crumbLabel: 'Formula Flashcards',
    sidebarHtml: buildSidebar(course, 'flashcards', './'),
    mainHtml,
    assetHashes,
    totalChapters: course.chapters.length,
    extraScripts: [`./assets/flashcards-data.js?v=${assetHashes.fc}`, `./assets/tools.js?v=${assetHashes.tools}`],
  });
}

function buildMapPage(course, assetHashes) {
  const rows = [
    ['p1', 'Mod. 1 · Vectors & High-Dim Geometry', 'ColBERT Multi-Vector, Quantized Embeddings & SAEs', 'mod01', 'Lab01_Mod01_Vectors_Geometry_and_Embeddings.ipynb', './visualizers.html', 'Cosine Viz'],
    ['p1', 'Mod. 2 · Matrices, Conditioning & Systems', 'LoRA, rsLoRA, DoRA & Roofline Arithmetic Intensity', 'mod02', 'Lab02_Mod02_Matrices_Conditioning_and_LoRA.ipynb', './visualizers.html', 'LoRA Calc'],
    ['p1', 'Mod. 3 · Eigenvalues & Depth Stability', 'Residual I + J_f, Sinkhorn mHC & Mamba-2 SSMs', 'mod03', 'Lab03_Mod03_Eigenvalues_Depth_and_mHC_Stability.ipynb', './flashcards.html', 'Flashcards'],
    ['p1', 'Mod. 4 · SVD & Matrix Factorizations', 'Eckart–Young, Newton–Schulz Polar & DeepSeek MLA', 'mod04', 'Lab04_Mod04_SVD_Compression_PCA_and_Orthogonalization.ipynb', './auditor.html', 'MoE/MLA Auditor'],
    ['p1', 'Mod. 5 · Graphs & Attention as a Graph', 'Graph Laplacians, Causal Masking & FlashAttention SRAM', 'mod05', 'Lab05_Mod05_Graphs_and_Attention_as_a_Graph.ipynb', './exam.html', 'Timed Drill'],
    ['p2', 'Mod. 6 · Functions, Limits & Precision', 'Stable Softmax, Temperature T, BF16 & MXFP4/NVFP4', 'mod06', 'Lab06_Mod06_Functions_Softmax_and_Finite_Precision.ipynb', './visualizers.html', 'Softmax Viz'],
    ['p2', 'Mod. 7 · Derivatives & Backpropagation', 'Reverse-Mode VJP, p − y Gradient & Checkpointing', 'mod07', 'Lab07_Mod07_Derivatives_and_Backpropagation_VJP.ipynb', './exam.html', 'Timed Drill'],
    ['p2', 'Mod. 8 · Optimization: GD to Muon', 'Step Bound 2/λ_max, AdamW, Muon Polar & WSD', 'mod08', 'Lab08_Mod08_Optimization_SGD_AdamW_and_Muon.ipynb', './flashcards.html', 'Flashcards'],
    ['p3', 'Mod. 9 · Integration, Bayes & Sampling', 'Base-Rate Fallacy, Monte Carlo 1/√n & Nucleus Top-p', 'mod09', 'Lab09_Mod09_Probability_Bayes_and_Monte_Carlo.ipynb', './visualizers.html', 'Top-p Viz'],
    ['p3', 'Mod. 10 · Expectation, Entropy & Losses', 'Perplexity 2^H, Forward vs. Reverse KL & Distillation', 'mod10', 'Lab10_Mod10_Expectation_Entropy_and_KL_Divergence.ipynb', './visualizers.html', 'KL Viz'],
    ['p4', 'Mod. 11 · Mathematics of the Transformer', 'Scaled Attn 1/√d, RoPE, GQA, KV Cache, MoE & Speculative', 'mod11', 'Lab11_Mod11_Transformer_Attention_RoPE_and_KV_Cache.ipynb', './auditor.html', 'KV/MoE Auditor'],
    ['p4', 'Mod. 12 · Diffusion & Flow Matching', 'Conditional Flow x_1 − x_0, Prob Flow ODE, CFG & MeanFlow', 'mod12', 'Lab12_Mod12_Generative_Models_Diffusion_and_Flow_Matching.ipynb', './flashcards.html', 'Flashcards'],
    ['p4', 'Mod. 13 · RL & Post-Training', 'REINFORCE Baseline, DPO, GRPO/RLVR & GSPO Ratios', 'mod13', 'Lab13_Mod13_Reinforcement_Learning_DPO_and_GRPO.ipynb', './auditor.html', 'RLVR Auditor'],
    ['p4', 'Mod. 14 · Evaluation & Uncertainty', 'Paired Bootstrap CIs, Cluster SEs, FWER & Conformal', 'mod14', 'Lab14_Mod14_Evaluation_Paired_Bootstrap_and_Conformal.ipynb', './visualizers.html', 'Paired CI Viz'],
  ];

  const rowsHtml = rows.map(([cat, mathCol, aiCol, sl, labFile, toolHref, toolLbl]) => `<tr data-matrix-cat="${cat}">
    <td><a class="toc-chapter-link" href="./chapters/${sl}.html">${escapeHtml(mathCol)}</a></td>
    <td style="font-size:0.84rem">${escapeHtml(aiCol)}</td>
    <td><a class="matrix-pill-link" href="${colabUrl(labFile)}" target="_blank" rel="noopener noreferrer">Colab Lab ↗</a></td>
    <td><a class="matrix-pill-link" href="${toolHref}">${escapeHtml(toolLbl)}</a> <a class="matrix-pill-link" href="./chapters/${sl}.html#chapter-video">Video</a></td>
  </tr>`).join('\n');

  const mainHtml = `<div class="home-container" id="coverage-matrix">
  <section class="home-section">
    <div class="home-section-head">
      <h1 class="home-section-title" style="font-size:1.8rem">⊞ Math → Frontier AI Coverage Matrix</h1>
      <a class="icon-btn" href="./assets/${CHEAT_SHEET_PDF}" download>↓ Formula Cheat Sheet PDF</a>
    </div>
    <p class="home-section-sub">Filterable knowledge graph tracing how every core mathematical concept across Modules 1–14 powers modern 2026–2027 frontier AI architectures, with direct links to Colab Labs, Videos, and Interactive Visualizers.</p>
    <div class="matrix-toolbar">
      <div class="sim-tabs" role="tablist" style="margin:0">
        <button type="button" class="sim-tab is-active" data-matrix-filter="all">All 14 Modules</button>
        <button type="button" class="sim-tab" data-matrix-filter="p1">Part I · Linear Alg (5)</button>
        <button type="button" class="sim-tab" data-matrix-filter="p2">Part II · Calc &amp; Opt (3)</button>
        <button type="button" class="sim-tab" data-matrix-filter="p3">Part III · Prob &amp; Info (2)</button>
        <button type="button" class="sim-tab" data-matrix-filter="p4">Part IV · Frontier AI (4)</button>
      </div>
      <div style="display:flex;gap:10px;align-items:center;flex:1 1 240px;justify-content:flex-end">
        <input type="search" id="matrix-search" class="glossary-filter-input" style="max-width:250px" placeholder="Filter Muon, MLA, LoRA, GRPO…" autocomplete="off">
        <span id="matrix-count" class="glossary-count">Showing 14 of 14 modules</span>
      </div>
    </div>
    <div class="table-scroll">
      <table class="reader-table">
        <thead><tr><th>Mathematical Pillar</th><th>2026–2027 Frontier AI Mechanism</th><th>Colab Lab</th><th>Tools &amp; Media</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  </section>
</div>`;
  return buildShell({
    title: `Math → Frontier AI Coverage Matrix — ${course.title}`,
    description: 'Interactive concept map connecting all 14 modules of modern AI mathematics to frontier architectures, Colab labs, and visualizers.',
    rootPrefix: './',
    bodyAttrs: 'data-chapter="map" data-chapter-title="Math → Frontier AI Map"',
    shellClass: 'is-home',
    crumbLabel: 'Math → Frontier Map',
    sidebarHtml: buildSidebar(course, 'map', './'),
    mainHtml,
    assetHashes,
    totalChapters: course.chapters.length,
    extraScripts: [`./assets/tools.js?v=${assetHashes.tools}`],
  });
}

function buildPdfBuilderPage(course, assetHashes) {
  const chMap = new Map(course.chapters.map((c) => [c.slug, c]));
  const partCheckCards = course.parts.map((pt) => {
    const checks = pt.modules.map((slug) => {
      const c = chMap.get(slug);
      return c ? `<label class="pdf-check-row"><input type="checkbox" class="pdf-ch-cb" data-part="${pt.id}" value="${slug}" checked> <span><strong>${escapeHtml(c.label)}:</strong> ${escapeHtml(c.title)}</span></label>` : '';
    }).join('');
    return `<div class="pdf-part-card"><div class="pdf-part-head"><span>Part ${pt.num}: ${escapeHtml(pt.title)}</span><button type="button" class="icon-btn" data-toggle-part="${pt.id}" style="height:26px;font-size:0.75rem">Toggle</button></div>${checks}</div>`;
  }).join('\n');

  const backChecks = course.chapters.filter((c) => c.isAppendix).map((c) => `<label class="pdf-check-row"><input type="checkbox" class="pdf-ch-cb" data-part="ref" value="${c.slug}" checked> <span><strong>${escapeHtml(c.label)}:</strong> ${escapeHtml(c.title)}</span></label>`).join('');

  const mainHtml = `<div class="home-container">
  <section class="home-section">
    <div class="home-section-head"><h1 class="home-section-title" style="font-size:1.8rem">Create &amp; Download Custom PDF</h1></div>
    <p style="color:var(--ink-secondary);max-width:72ch;margin-bottom:18px">Download the pre-built complete course PDF (with Cover Page, clickable YouTube links for all 14 videos, clickable 14-Lab Colab Index, 107 In Plain English guides, KaTeX equations, and 15 Nano Banana infographics) or build a custom module subset below.</p>
    <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:20px" class="no-print">
      <a class="btn-primary" href="./assets/${PDF_FILENAME}" download>↓ Download Pre-Built Full Course PDF</a>
      <button type="button" class="icon-btn" id="btn-generate-custom-pdf" style="background:var(--gw-teal);color:#FFF;border-color:var(--gw-teal);font-weight:700;height:40px;padding:0 18px">⎙ Generate Selected Modules PDF</button>
      <button type="button" class="icon-btn" id="btn-select-all" style="height:40px">Select All</button>
      <button type="button" class="icon-btn" id="btn-select-frontier" style="height:40px">Frontier AI Math (Mod. 11–14 + Cap.)</button>
      <button type="button" class="icon-btn" id="btn-select-none" style="height:40px">Clear All</button>
    </div>
    <div style="display:flex;gap:18px;align-items:center;margin-bottom:10px;font-size:0.9rem" class="no-print">
      <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="opt-cover" checked> Include Cover Page</label>
      <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="opt-toc" checked> Include Table of Contents</label>
      <span id="pdf-selection-count" style="color:var(--ink-muted);font-family:var(--font-mono)"></span>
    </div>
    <div class="pdf-builder-grid no-print">${partCheckCards}<div class="pdf-part-card"><div class="pdf-part-head"><span>Capstone &amp; Sources</span><button type="button" class="icon-btn" data-toggle-part="ref" style="height:26px;font-size:0.75rem">Toggle</button></div>${backChecks}</div></div>
  </section>
</div>
<script>(function(){
  const cbs=[...document.querySelectorAll('.pdf-ch-cb')];const cnt=document.getElementById('pdf-selection-count');
  function upd(){if(cnt)cnt.textContent=cbs.filter(c=>c.checked).length+' of '+cbs.length+' units selected';}
  cbs.forEach(c=>c.addEventListener('change',upd));upd();
  document.getElementById('btn-select-all')?.addEventListener('click',()=>{cbs.forEach(c=>c.checked=true);upd();});
  document.getElementById('btn-select-none')?.addEventListener('click',()=>{cbs.forEach(c=>c.checked=false);upd();});
  document.getElementById('btn-select-frontier')?.addEventListener('click',()=>{const s=new Set(['mod11','mod12','mod13','mod14','capstone']);cbs.forEach(c=>c.checked=s.has(c.value));upd();});
  document.querySelectorAll('[data-toggle-part]').forEach(b=>b.addEventListener('click',()=>{const g=cbs.filter(c=>c.dataset.part===b.dataset.togglePart);const any=g.some(c=>!c.checked);g.forEach(c=>c.checked=any);upd();}));
  document.getElementById('btn-generate-custom-pdf')?.addEventListener('click',()=>{const sel=cbs.filter(c=>c.checked).map(c=>c.value);if(!sel.length){alert('Select at least one module.');return;}window.open('./print-book.html?chapters='+encodeURIComponent(sel.join(','))+'&cover='+(document.getElementById('opt-cover')?.checked?'1':'0')+'&toc='+(document.getElementById('opt-toc')?.checked?'1':'0')+'&autoprint=1','_blank');});
})();</script>`;

  return buildShell({
    title: `Create Custom PDF — ${course.title}`,
    description: 'Select modules and parts to create and download a custom print-ready PDF.',
    rootPrefix: './',
    bodyAttrs: 'data-chapter="pdf-builder" data-chapter-title="Create Custom PDF"',
    shellClass: 'is-home',
    crumbLabel: 'Create Custom PDF',
    sidebarHtml: buildSidebar(course, 'pdf-builder', './'),
    mainHtml,
    assetHashes,
    totalChapters: course.chapters.length,
  });
}

function buildPrintBookHtml(course, plainEnglish) {
  const tocItems = course.chapters.map((c) => {
    const video = CHAPTER_VIDEOS[c.slug];
    const vLink = video ? ` <a class="print-toc-video" href="${escapeHtml(`https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`)}">▶ Video (${escapeHtml(video.duration)})</a>` : '';
    return `<li data-toc-slug="${c.slug}"><span>${escapeHtml(c.label)}</span> — ${escapeHtml(c.title)}${vLink}</li>`;
  }).join('\n');

  const chaptersHtml = course.chapters.map((c) => {
    const pt = course.parts.find((p) => p.id === c.partId);
    const kicker = pt ? `Part ${pt.num} · ${pt.title} · ${c.label}` : c.label;
    const video = CHAPTER_VIDEOS[c.slug];
    const watchUrl = video ? `https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}` : '';
    const shortUrl = video ? `https://youtu.be/${video.id}` : '';
    const videoBanner = video
      ? `<div class="print-video-banner">
          <div class="print-video-top"><span class="print-video-badge">▶ Module Video</span><span class="print-video-title">${escapeHtml(video.title)}</span><span class="print-video-dur">${escapeHtml(video.duration)}</span></div>
          <div class="print-video-link-row">Watch on YouTube: <a href="${escapeHtml(watchUrl)}">${escapeHtml(shortUrl)}</a></div>
        </div>`
      : '';
    return `<section class="print-chapter" data-print-slug="${c.slug}">
      <div class="print-kicker">${escapeHtml(kicker)}</div>
      <h1 class="print-ch-title">${escapeHtml(c.title)}</h1>
      ${videoBanner}
      ${renderBlocks(c.blocks, './assets/figures/', { slug: c.slug, plainMap: plainEnglish[c.slug] || null, unitTitle: c.title, isPrint: true })}
    </section>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(course.title)} — Print Edition</title>
  ${KATEX_HEAD}
  <style>
    @page { size: letter; margin: 0.7in 0.75in; }
    @page cover { margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Georgia, 'Liberation Serif', serif; color: #0F172A; font-size: 10pt; line-height: 1.56; background: #FFFFFF; }
    a { color: #0B5D6B; text-decoration: underline; }
    .print-toolbar { position: sticky; top: 0; z-index: 99; background: #0B2545; color: #FFF; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; font-family: 'Liberation Sans', sans-serif; font-size: 14px; }
    .print-toolbar button { background: #14B8A6; color: #0B2545; border: none; border-radius: 6px; padding: 8px 18px; font-weight: 700; cursor: pointer; font-size: 14px; }
    .cover-page { page: cover; break-after: page; page-break-after: always; width: 100%; height: 100vh; background: #071324; }
    .cover-page img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .toc-page { break-after: page; page-break-after: always; padding: 10pt 0; }
    .toc-page h1 { font-family: 'Liberation Sans', sans-serif; color: #0B2545; border-bottom: 2px solid #0F766E; padding-bottom: 5pt; margin-bottom: 10pt; }
    .print-playlist-banner { background: #F1F5F9; border: 1px solid #CBD5E1; border-left: 3.5pt solid #0B2545; border-radius: 4pt; padding: 7pt 10pt; margin: 0 0 10pt 0; font-family: 'Liberation Sans', sans-serif; font-size: 8.5pt; color: #0F172A; }
    .print-playlist-banner strong { color: #0B2545; }
    .toc-page ul { list-style: none; padding: 0; margin: 0; font-size: 9pt; line-height: 1.52; columns: 2; column-gap: 18pt; }
    .toc-page li { break-inside: avoid; }
    .toc-page li span { font-weight: 700; color: #0B2545; }
    .print-toc-video { font-family: 'Liberation Sans', sans-serif; font-size: 7.5pt; font-weight: 600; color: #0B5D6B; margin-left: 4pt; text-decoration: none; white-space: nowrap; }
    .print-chapter { break-before: page; page-break-before: always; }
    .print-kicker { font-family: 'Liberation Sans', sans-serif; font-size: 8.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #0F766E; margin-bottom: 4pt; }
    .print-ch-title { font-family: 'Liberation Sans', sans-serif; font-size: 19pt; color: #0B2545; margin: 0 0 10pt 0; padding-bottom: 6pt; border-bottom: 1.5px solid #CBD5E1; }
    .print-video-banner { background: #F8FAFC; border: 1px solid #CBD5E1; border-left: 3.5pt solid #0B2545; border-radius: 4pt; padding: 7pt 10pt; margin: 0 0 11pt 0; font-family: 'Liberation Sans', sans-serif; break-inside: avoid; }
    .print-video-top { display: flex; align-items: center; gap: 7pt; flex-wrap: wrap; margin-bottom: 3pt; }
    .print-video-badge { background: #0B2545; color: #FFFFFF; font-size: 7pt; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; padding: 1.5pt 6pt; border-radius: 3pt; }
    .print-video-title { font-size: 9.2pt; font-weight: 700; color: #0B2545; }
    .print-video-dur { font-size: 8pt; color: #475569; font-weight: 600; }
    .print-video-link-row { font-size: 8.4pt; color: #334155; }
    .print-video-link-row a { color: #0B5D6B; font-weight: 600; }
    h2 { font-family: 'Liberation Sans', sans-serif; font-size: 12.5pt; color: #0B2545; margin: 14pt 0 5pt 0; break-after: avoid; }
    p { margin: 0 0 7.5pt 0; text-align: justify; }
    .reader-figure { margin: 12pt 0 14pt 0; text-align: center; break-inside: avoid; page-break-inside: avoid; }
    .reader-figure img { max-width: 100%; max-height: 3.9in; height: auto; border: 1px solid #E2E8F0; border-radius: 4pt; }
    .reader-figure figcaption { font-family: 'Liberation Sans', sans-serif; font-size: 8.5pt; color: #475569; margin-top: 5pt; text-align: left; }
    .callout-update { background: #F0FDFA; border: 1px solid #99F6E4; border-left: 3.5pt solid #0F766E; border-radius: 4pt; padding: 10pt 12pt; margin: 12pt 0; break-inside: avoid; }
    .callout-plain { background: #EEF6F7; border: 1px solid #A7D7DE; border-left: 3.5pt solid #0B5D6B; border-radius: 4pt; padding: 9pt 12pt; margin: 10pt 0 13pt; break-inside: avoid; }
    .callout-plain .callout-badge { background: #0B5D6B; }
    .callout-plain p:last-child { margin-bottom: 0; }
    .callout-header { font-family: 'Liberation Sans', sans-serif; font-weight: 700; font-size: 9.5pt; color: #0B2545; margin-bottom: 6pt; }
    .callout-badge { background: #0F766E; color: #FFF; padding: 1.5pt 6pt; border-radius: 8pt; font-size: 7.5pt; margin-right: 6pt; text-transform: uppercase; }
    @media print { .print-toolbar { display: none !important; } }
  </style>
</head>
<body>
  <div class="print-toolbar"><span><strong>Print / Save as PDF View</strong> — ${escapeHtml(course.title)}</span><button type="button" onclick="window.print()">⎙ Save as PDF / Print</button></div>
  <section class="cover-page" id="print-cover"><img src="./assets/${COVER_FILENAME}" alt="Book Cover"></section>
  <section class="toc-page" id="print-toc">
    <h1>Course Contents</h1>
    <div class="print-playlist-banner">
      <strong>▶ Interactive Web Reader &amp; Companion (Revised Edition — January 2027):</strong>
      Reader: <a href="${READER_LIVE_URL}">${READER_LIVE_URL}</a> ·
      14 Videos: <a href="${escapeHtml(YOUTUBE_PLAYLIST_URL)}">${escapeHtml(YOUTUBE_PLAYLIST_URL)}</a> ·
      Tools: <a href="${READER_LIVE_URL}visualizers.html">Visualizers</a> · <a href="${READER_LIVE_URL}auditor.html">Auditor</a> · <a href="${READER_LIVE_URL}exam.html">Exam</a> · <a href="${READER_LIVE_URL}flashcards.html">Flashcards</a> · <a href="${READER_LIVE_URL}map.html">Map</a>
    </div>
    <ul>${tocItems}</ul>
    <h2 style="margin-top:12pt;font-size:10.5pt;border-bottom:1px solid #CBD5E1;padding-bottom:3pt">Clickable Google Colab Math Labs Index (${ALL_LABS.length} Zero-API-Key Notebooks)</h2>
    <ul style="font-size:8pt;line-height:1.48">
      ${ALL_LABS.map((l) => `<li><span>Lab ${String(l.num).padStart(2, '0')} (${escapeHtml(l.part)})</span> — <a href="${escapeHtml(colabUrl(l.file))}">${escapeHtml(l.title)}</a></li>`).join('\n      ')}
    </ul>
  </section>
  ${chaptersHtml}
  <script>(function(){
    const p=new URLSearchParams(window.location.search);const cp=p.get('chapters');
    if(cp){const k=new Set(cp.split(',').map(s=>s.trim()).filter(Boolean));document.querySelectorAll('[data-print-slug]').forEach(e=>{if(!k.has(e.dataset.printSlug))e.remove();});document.querySelectorAll('[data-toc-slug]').forEach(e=>{if(!k.has(e.dataset.tocSlug))e.remove();});}
    if(p.get('cover')==='0')document.getElementById('print-cover')?.remove();
    if(p.get('toc')==='0')document.getElementById('print-toc')?.remove();
    if(p.get('autoprint')==='1')window.addEventListener('load',()=>setTimeout(()=>window.print(),700));
  })();</script>
</body>
</html>`;
}

function buildExamBank(course, answersMap) {
  const bank = [];
  const partById = new Map(course.parts.map((p) => [p.id, `Part ${p.num} · ${p.title}`]));
  for (const ch of course.chapters) {
    if (ch.isAppendix) continue;
    const ans = answersMap[ch.slug];
    if (!ans?.mcqs?.length) continue;
    const cyu = ch.blocks.findIndex((b) => b.type === 'h2' && /check your understanding/i.test(b.text || ''));
    if (cyu === -1) continue;
    let qi = 0;
    for (const b of ch.blocks.slice(cyu + 1)) {
      if (b.type === 'p' && /^[1-5]\.\s/.test((b.text || '').trim()) && (b.text || '').includes(' A. ')) {
        const parsed = parseInlineMcq(b.html || b.text);
        if (parsed && ans.mcqs[qi]) {
          bank.push({
            id: `${ch.slug}-q${qi + 1}`,
            slug: ch.slug,
            chapter: ch.label,
            part: partById.get(ch.partId) || 'Course',
            prompt: parsed.prompt,
            options: parsed.options,
            answer: ans.mcqs[qi].answer,
            explanation: ans.mcqs[qi].expl,
          });
          qi += 1;
        }
      }
    }
  }
  return bank;
}

// ============================================================================
// MAIN BUILD
// ============================================================================
const course = JSON.parse(fs.readFileSync(path.join(SRC, 'data', 'course.json'), 'utf8'));
const plainEnglish = JSON.parse(fs.readFileSync(path.join(SRC, 'data', 'plain-english.json'), 'utf8'));
const answersMap = JSON.parse(fs.readFileSync(path.join(SRC, 'data', 'answers.json'), 'utf8'));
const flashcardsData = JSON.parse(fs.readFileSync(path.join(SRC, 'data', 'flashcards.json'), 'utf8'));
const totalPlainBoxes = Object.values(plainEnglish).reduce((sum, map) => sum + Object.keys(map).length, 0);

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'chapters'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });

copyDirSync(path.join(SRC, 'assets'), path.join(DIST, 'assets'));
fs.copyFileSync(path.join(SRC, 'styles', 'reader.css'), path.join(DIST, 'assets', 'reader.css'));
fs.copyFileSync(path.join(SRC, 'client', 'reader.js'), path.join(DIST, 'assets', 'reader.js'));
fs.copyFileSync(path.join(SRC, 'client', 'tools.js'), path.join(DIST, 'assets', 'tools.js'));

if (fs.existsSync(PWA_DIR)) {
  fs.copyFileSync(path.join(PWA_DIR, 'manifest.webmanifest'), path.join(DIST, 'manifest.webmanifest'));
  fs.copyFileSync(path.join(PWA_DIR, 'sw.js'), path.join(DIST, 'sw.js'));
}
fs.writeFileSync(
  path.join(DIST, 'assets', 'icon.svg'),
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="36" fill="#033C5A"/><rect x="10" y="10" width="172" height="172" rx="28" fill="none" stroke="#AA9868" stroke-width="8"/><text x="96" y="128" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="92" fill="#FFFFFF">∑</text></svg>'
);

// Copy all 14 notebooks & bundle downloadable ZIP
let notebookCount = 0;
if (fs.existsSync(NOTEBOOKS_DIR)) {
  const ipynbs = fs.readdirSync(NOTEBOOKS_DIR).filter((f) => f.endsWith('.ipynb')).sort();
  if (ipynbs.length > 0) {
    const distNbDir = path.join(DIST, 'assets', 'notebooks');
    fs.mkdirSync(distNbDir, { recursive: true });
    for (const f of ipynbs) fs.copyFileSync(path.join(NOTEBOOKS_DIR, f), path.join(distNbDir, f));
    const zipPath = path.join(DIST, 'assets', LABS_ZIP);
    const pyZip = `
import os, sys, zipfile
src_dir, zip_path = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
    for name in sorted(os.listdir(src_dir)):
        if name.endswith('.ipynb') or name == 'README.md':
            zf.write(os.path.join(src_dir, name), arcname=os.path.join('Math_of_Modern_AI_Labs', name))
`;
    execFileSync('python3', ['-c', pyZip, NOTEBOOKS_DIR, zipPath]);
    notebookCount = ipynbs.length;
  }
}

const examBank = buildExamBank(course, answersMap);
const examBankPath = path.join(DIST, 'assets', 'exam-bank.js');
fs.writeFileSync(examBankPath, `window.MATH_EXAM_BANK = ${JSON.stringify(examBank)};`);

const flashcardsPath = path.join(DIST, 'assets', 'flashcards-data.js');
fs.writeFileSync(flashcardsPath, `window.MATH_FLASHCARDS = ${JSON.stringify(flashcardsData)};`);

const searchIndex = [];
for (const ch of course.chapters) {
  const chPlain = plainEnglish[ch.slug] || {};
  let curSec = { id: '', title: ch.title };
  let buf = [];
  const flush = () => {
    const peText = curSec.id ? chPlain[curSec.id] : chPlain.__unit__;
    if (peText) buf.push(peText);
    const joined = buf.join(' ').replace(/\s+/g, ' ').trim();
    if (!joined) return;
    searchIndex.push({
      slug: ch.slug,
      chapterLabel: ch.label,
      anchor: curSec.id,
      title: curSec.title,
      snippet: joined.slice(0, 180) + (joined.length > 180 ? '…' : ''),
      haystack: (ch.label + ' ' + ch.title + ' ' + curSec.title + ' ' + joined).toLowerCase(),
    });
    buf = [];
  };
  for (const b of ch.blocks) {
    if (b.type === 'h2') { flush(); curSec = { id: b.id, title: b.text }; }
    else if (b.type === 'p') buf.push(b.text || '');
    else if (b.type === 'figure' && b.caption) buf.push(b.caption);
    else if (b.type === 'callout') buf.push((b.title || '') + ' ' + (b.html || '').replace(/<[^>]+>/g, ' '));
  }
  flush();
}
const searchIdxPath = path.join(DIST, 'assets', 'search-index.js');
fs.writeFileSync(searchIdxPath, `window.BOOK_SEARCH_INDEX = ${JSON.stringify(searchIndex)};`);

const assetHashes = {
  css: fileHash(path.join(DIST, 'assets', 'reader.css')),
  js: fileHash(path.join(DIST, 'assets', 'reader.js')),
  tools: fileHash(path.join(DIST, 'assets', 'tools.js')),
  idx: fileHash(searchIdxPath),
  exam: fileHash(examBankPath),
  fc: fileHash(flashcardsPath),
};

fs.writeFileSync(path.join(DIST, 'index.html'), buildHomePage(course, assetHashes, totalPlainBoxes));
fs.writeFileSync(path.join(DIST, 'visualizers.html'), buildVisualizersPage(course, assetHashes));
fs.writeFileSync(path.join(DIST, 'auditor.html'), buildAuditorPage(course, assetHashes));
fs.writeFileSync(path.join(DIST, 'exam.html'), buildExamPage(course, assetHashes));
fs.writeFileSync(path.join(DIST, 'flashcards.html'), buildFlashcardsPage(course, assetHashes, flashcardsData.length));
fs.writeFileSync(path.join(DIST, 'map.html'), buildMapPage(course, assetHashes));
fs.writeFileSync(path.join(DIST, 'pdf-builder.html'), buildPdfBuilderPage(course, assetHashes));
fs.writeFileSync(path.join(DIST, 'print-book.html'), buildPrintBookHtml(course, plainEnglish));
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

course.chapters.forEach((ch, idx) => {
  fs.writeFileSync(
    path.join(DIST, 'chapters', `${ch.slug}.html`),
    buildModulePage(course, ch, idx, assetHashes, plainEnglish[ch.slug] || null, answersMap[ch.slug] || null)
  );
});

console.log(
  `Built ${course.chapters.length} units (${examBank.length} exam MCQs, ${flashcardsData.length} flashcards, ${notebookCount} Colab labs, ${totalPlainBoxes} Plain-English guides, PWA enabled) + 5 tools (visualizers, auditor, exam, flashcards, map) + pdf-builder + print-book (${searchIndex.length} searchable sections).`
);
