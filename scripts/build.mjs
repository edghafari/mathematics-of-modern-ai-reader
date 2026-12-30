import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

const PDF_FILENAME = 'The_Mathematics_of_Modern_AI_2026_Revised.pdf';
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

function renderBlocks(blocks, imgPrefix, { slug = '', plainMap = null, unitTitle = '', isPrint = false } = {}) {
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

  for (const b of blocks) {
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
    <div class="drawer-header">
      <h3>Saved Bookmarks</h3>
      <button type="button" class="icon-btn" data-close-modal aria-label="Close bookmarks">✕</button>
    </div>
    <div class="drawer-body" id="bookmarks-list"></div>
  </div>
</div>

<div class="modal-backdrop" id="settings-modal" role="dialog" aria-modal="true" aria-label="Reading preferences">
  <div class="modal-panel drawer-panel">
    <div class="drawer-header">
      <h3>Reading Preferences</h3>
      <button type="button" class="icon-btn" data-close-modal aria-label="Close preferences">✕</button>
    </div>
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

function buildShell({ title, description, rootPrefix, bodyAttrs, shellClass = '', crumbLabel, sidebarHtml, mainHtml, tocHtml = '', assetHashes, totalChapters }) {
  const faviconSvg = encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0B2545"/><rect x="3" y="3" width="58" height="58" rx="10" fill="none" stroke="#14B8A6" stroke-width="3"/><text x="32" y="44" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="30" fill="#FFFFFF">∑</text></svg>'
  );
  return `<!DOCTYPE html>
<html lang="en" data-root="${rootPrefix}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${faviconSvg}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;0,6..72,700;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  ${KATEX_HEAD}
  <link rel="stylesheet" href="${rootPrefix}assets/reader.css?v=${assetHashes.css}">
  <script>
    (function(){
      try {
        var t = localStorage.getItem('cyber_ai_theme');
        if (!t && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) t = 'dark';
        document.documentElement.setAttribute('data-theme', t || 'light');
        document.documentElement.setAttribute('data-font-size', localStorage.getItem('cyber_ai_font_size') || 'md');
        document.documentElement.setAttribute('data-font-family', localStorage.getItem('cyber_ai_font_family') || 'serif');
        document.documentElement.setAttribute('data-pe-mode', localStorage.getItem('cyber_ai_pe_mode') || 'standard');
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
        <span>The Mathematics of Modern AI · 14-Module Graduate Course (Revised Edition, December 2026)</span>
        <span>Dr. Edward H. Ghafari · Interactive Course Reader</span>
      </footer>
    </main>
    ${tocHtml}
  </div>
  ${buildModals()}
  <script src="${rootPrefix}assets/search-index.js?v=${assetHashes.idx}" defer></script>
  <script src="${rootPrefix}assets/reader.js?v=${assetHashes.js}" defer></script>
</body>
</html>`;
}

function buildHomePage(course, assetHashes, totalPlainBoxes) {
  const chMap = new Map(course.chapters.map((c) => [c.slug, c]));
  const totalWords = course.chapters.reduce((s, c) => s + c.wordCount, 0);
  const totalFigs = course.chapters.reduce((s, c) => s + c.figureCount, 0);

  const partCards = course.parts
    .map((pt) => {
      const pills = pt.modules
        .map((slug) => {
          const c = chMap.get(slug);
          return c ? `<a class="lecture-ch-pill" href="./chapters/${slug}.html">${escapeHtml(c.label)}: ${escapeHtml(c.title)}</a>` : '';
        })
        .join('');
      const firstN = chMap.get(pt.modules[0])?.chapNum;
      const lastN = chMap.get(pt.modules[pt.modules.length - 1])?.chapNum;
      return `<article class="lecture-card">
        <div class="lecture-card-top">
          <span class="lecture-num">Part ${pt.num}</span>
          <span class="lecture-chapters-badge">Mod. ${firstN}–${lastN}</span>
        </div>
        <p class="lecture-desc"><strong>${escapeHtml(pt.title)}</strong></p>
        <div class="lecture-links">${pills}</div>
      </article>`;
    })
    .join('\n');

  const tocRows = course.chapters
    .map((c) => {
      const pt = course.parts.find((p) => p.id === c.partId);
      const partLbl = pt ? `Part ${pt.num}` : 'Capstone / Ref';
      const video = CHAPTER_VIDEOS[c.slug];
      const videoLinkHtml = video
        ? `<br><a class="toc-video-link" href="./chapters/${c.slug}.html#chapter-video" title="Watch Module ${c.chapNum} video: ${escapeHtml(video.title)}">▶ ${escapeHtml(video.duration)} video</a>`
        : '';
      return `<tr>
        <td><strong>${escapeHtml(c.label)}</strong></td>
        <td><a class="toc-chapter-link" href="./chapters/${c.slug}.html">${escapeHtml(c.title)}</a></td>
        <td style="white-space:nowrap">${escapeHtml(partLbl)}</td>
        <td style="white-space:nowrap;font-family:var(--font-mono);font-size:0.8rem">${c.readingMinutes} min · ${c.figureCount} fig${videoLinkHtml}</td>
      </tr>`;
    })
    .join('\n');

  const mainHtml = `<div class="home-container">
  <section class="book-hero-grid" aria-label="Book Cover and Actions">
    <img class="book-hero-cover" src="./assets/${COVER_FILENAME}" alt="The Mathematics of Modern AI — Book Cover">
    <div>
      <div class="book-hero-kicker">A 14-Module Graduate Course · Revised Edition · December 2026</div>
      <h1 class="book-hero-title">${escapeHtml(course.title)}</h1>
      <p class="book-hero-author">${escapeHtml(course.author)}</p>
      <p class="book-hero-desc">${escapeHtml(course.subtitle)}. Complete interactive edition with KaTeX mathematical typesetting, 14 chapter video overviews, ${totalPlainBoxes} In Plain English section guides, 15 modern Nano Banana editorial infographics, December 2026 frontier updates (mHC, MLA, NVFP4, Muon, MeanFlow, GRPO/RLVR), one-click full PDF download, and custom module PDF creation.</p>
      <div class="hero-actions">
        <a class="btn-primary" href="./chapters/mod01.html">Start Module 1 →</a>
        <a class="btn-ghost-light" href="${YOUTUBE_PLAYLIST_URL}" target="_blank" rel="noopener noreferrer">▶ Video Playlist (14)</a>
        <a class="btn-ghost-light" href="./assets/${PDF_FILENAME}" download>↓ Download Full Book PDF</a>
        <a class="btn-ghost-light" href="./pdf-builder.html">⎙ Create Custom PDF</a>
        <button type="button" class="btn-ghost-light" data-open-search>⌕ Search Course (⌘K)</button>
      </div>
    </div>
  </section>

  <section class="home-stats-strip" aria-label="Course overview statistics">
    <div class="stat-tile"><div class="stat-tile-num">14 + Cap.</div><div class="stat-tile-label">Modules &amp; Capstone</div></div>
    <div class="stat-tile"><div class="stat-tile-num">14 Videos</div><div class="stat-tile-label">Module Video Overviews</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totalPlainBoxes}</div><div class="stat-tile-label">In Plain English Guides</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${totalFigs}</div><div class="stat-tile-label">Nano Banana Infographics</div></div>
    <div class="stat-tile"><div class="stat-tile-num">13</div><div class="stat-tile-label">Dec 2026 Math Updates</div></div>
    <div class="stat-tile"><div class="stat-tile-num">${Math.round(totalWords / 1000)}K</div><div class="stat-tile-label">Words of Graduate Math</div></div>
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
    description: `${course.title} by ${course.author} — 14 modules, 14 chapter video overviews, ${totalPlainBoxes} In Plain English guides, 15 Nano Banana infographics, KaTeX math, full PDF download and custom PDF creation.`,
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
      <a class="chapter-video-ext" href="${escapeHtml(watchUrl)}" target="_blank" rel="noopener noreferrer" aria-label="YouTube — Open ${escapeHtml(fullTitle)} in a new tab" title="Open in YouTube">YouTube ↗</a>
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

function buildModulePage(course, ch, index, assetHashes, plainMap) {
  const prev = index > 0 ? course.chapters[index - 1] : null;
  const next = index < course.chapters.length - 1 ? course.chapters[index + 1] : null;
  const pt = course.parts.find((p) => p.id === ch.partId);
  const kicker = pt ? `Part ${pt.num} · ${pt.title} · ${ch.label}` : ch.label;
  const video = CHAPTER_VIDEOS[ch.slug] || null;

  const tocVideoItem = video
    ? `<li><a class="toc-link toc-link-video" href="#chapter-video">▶ Module Video (${escapeHtml(video.duration)})</a></li>\n`
    : '';

  const tocLinks =
    tocVideoItem +
    ch.sections
      .map((s) => `<li><a class="toc-link" href="#${escapeHtml(s.id)}">${escapeHtml(s.title)}</a></li>`)
      .join('\n');

  const tocHtml = tocLinks
    ? `<aside class="toc-rail" aria-label="On this page">
        <div class="toc-rail-title">On This Page</div>
        <ul class="toc-list">${tocLinks}</ul>
      </aside>`
    : '';

  const bodyHtml = renderBlocks(ch.blocks, '../assets/figures/', {
    slug: ch.slug,
    plainMap,
    unitTitle: ch.title,
  });
  const videoCardHtml = buildChapterVideoCard(ch, video);

  const pagerHtml = `<nav class="chapter-pager" aria-label="Module navigation">
    ${prev ? `<a class="pager-card" href="./${prev.slug}.html"><span class="pager-dir">← Previous</span><span class="pager-title">${escapeHtml(prev.label)}: ${escapeHtml(prev.title)}</span></a>` : '<span></span>'}
    ${next ? `<a class="pager-card pager-next" href="./${next.slug}.html"><span class="pager-dir">Next →</span><span class="pager-title">${escapeHtml(next.label)}: ${escapeHtml(next.title)}</span></a>` : '<span></span>'}
  </nav>`;

  const printVideoHtml = video
    ? `<div class="print-only-video-link"><strong>▶ Module ${ch.chapNum} Video (${escapeHtml(video.duration)}):</strong> ${escapeHtml(video.title)} — <a href="${escapeHtml(`https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`)}">https://youtu.be/${escapeHtml(video.id)}</a></div>`
    : '';

  const mainHtml = `<article class="chapter-article">
    <header class="chapter-hero">
      <div class="chapter-kicker">${escapeHtml(kicker)}</div>
      <h1 class="chapter-title">${escapeHtml(ch.title)}</h1>
      <div class="chapter-meta-row">
        <span>${ch.readingMinutes} min read</span>
        <span>·</span>
        <span>${ch.wordCount.toLocaleString()} words</span>
        <span>·</span>
        <span>${ch.figureCount} ${ch.figureCount === 1 ? 'figure' : 'figures'}</span>
      </div>
      <div class="chapter-actions no-print">
        <button type="button" class="icon-btn" data-complete-toggle>Mark module complete</button>
        <button type="button" class="icon-btn" data-bookmark-toggle>☆ Bookmark module</button>
        <button type="button" class="icon-btn" data-print-pdf title="Save or print just this module as a clean PDF">⎙ Save Module PDF</button>
        <a class="icon-btn" href="../assets/${PDF_FILENAME}" download>↓ Full Book PDF</a>
      </div>
    </header>
    ${videoCardHtml}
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

function buildPdfBuilderPage(course, assetHashes) {
  const chMap = new Map(course.chapters.map((c) => [c.slug, c]));

  const partCheckCards = course.parts
    .map((pt) => {
      const checks = pt.modules
        .map((slug) => {
          const c = chMap.get(slug);
          return c
            ? `<label class="pdf-check-row"><input type="checkbox" class="pdf-ch-cb" data-part="${pt.id}" value="${slug}" checked> <span><strong>${escapeHtml(c.label)}:</strong> ${escapeHtml(c.title)}</span></label>`
            : '';
        })
        .join('');
      return `<div class="pdf-part-card">
        <div class="pdf-part-head">
          <span>Part ${pt.num}: ${escapeHtml(pt.title)}</span>
          <button type="button" class="icon-btn" data-toggle-part="${pt.id}" style="height:26px;font-size:0.75rem">Toggle</button>
        </div>
        ${checks}
      </div>`;
    })
    .join('\n');

  const backChecks = course.chapters
    .filter((c) => c.isAppendix)
    .map((c) => `<label class="pdf-check-row"><input type="checkbox" class="pdf-ch-cb" data-part="ref" value="${c.slug}" checked> <span><strong>${escapeHtml(c.label)}:</strong> ${escapeHtml(c.title)}</span></label>`)
    .join('');

  const mainHtml = `<div class="home-container">
  <section class="home-section">
    <div class="home-section-head">
      <h1 class="home-section-title" style="font-size:1.8rem">Create &amp; Download Custom PDF</h1>
    </div>
    <p style="color:var(--ink-secondary);max-width:72ch;margin-bottom:18px">Download the pre-built complete course PDF (with Cover Page, clickable YouTube links for all 14 module videos, 107 In Plain English guides, KaTeX equations, and all 15 Nano Banana infographics) in one click, or select any subset of modules below to generate a custom print-ready PDF directly in your browser.</p>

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

    <div class="pdf-builder-grid no-print">
      ${partCheckCards}
      <div class="pdf-part-card">
        <div class="pdf-part-head">
          <span>Capstone &amp; Sources</span>
          <button type="button" class="icon-btn" data-toggle-part="ref" style="height:26px;font-size:0.75rem">Toggle</button>
        </div>
        ${backChecks}
      </div>
    </div>
  </section>
</div>
<script>
(function(){
  const cbs = [...document.querySelectorAll('.pdf-ch-cb')];
  const countEl = document.getElementById('pdf-selection-count');
  function updateCount() {
    const n = cbs.filter(c => c.checked).length;
    if (countEl) countEl.textContent = n + ' of ' + cbs.length + ' units selected';
  }
  cbs.forEach(c => c.addEventListener('change', updateCount));
  updateCount();
  document.getElementById('btn-select-all')?.addEventListener('click', () => { cbs.forEach(c => c.checked = true); updateCount(); });
  document.getElementById('btn-select-none')?.addEventListener('click', () => { cbs.forEach(c => c.checked = false); updateCount(); });
  document.getElementById('btn-select-frontier')?.addEventListener('click', () => {
    const s = new Set(['mod11','mod12','mod13','mod14','capstone']);
    cbs.forEach(c => c.checked = s.has(c.value));
    updateCount();
  });
  document.querySelectorAll('[data-toggle-part]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pid = btn.dataset.togglePart;
      const group = cbs.filter(c => c.dataset.part === pid);
      const anyUnchecked = group.some(c => !c.checked);
      group.forEach(c => c.checked = anyUnchecked);
      updateCount();
    });
  });
  document.getElementById('btn-generate-custom-pdf')?.addEventListener('click', () => {
    const selected = cbs.filter(c => c.checked).map(c => c.value);
    if (!selected.length) { alert('Please select at least one module.'); return; }
    const includeCover = document.getElementById('opt-cover')?.checked ? '1' : '0';
    const includeToc = document.getElementById('opt-toc')?.checked ? '1' : '0';
    window.open('./print-book.html?chapters=' + encodeURIComponent(selected.join(',')) + '&cover=' + includeCover + '&toc=' + includeToc + '&autoprint=1', '_blank');
  });
})();
</script>`;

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
  const tocItems = course.chapters
    .map((c) => {
      const video = CHAPTER_VIDEOS[c.slug];
      const videoLink = video
        ? ` <a class="print-toc-video" href="${escapeHtml(`https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`)}">▶ Video (${escapeHtml(video.duration)})</a>`
        : '';
      return `<li data-toc-slug="${c.slug}"><span>${escapeHtml(c.label)}</span> — ${escapeHtml(c.title)}${videoLink}</li>`;
    })
    .join('\n');

  const chaptersHtml = course.chapters
    .map((c) => {
      const pt = course.parts.find((p) => p.id === c.partId);
      const kicker = pt ? `Part ${pt.num} · ${pt.title} · ${c.label}` : c.label;
      const video = CHAPTER_VIDEOS[c.slug];
      const watchUrl = video
        ? `https://www.youtube.com/watch?v=${video.id}&list=${YOUTUBE_PLAYLIST_ID}&index=${video.index}`
        : '';
      const shortUrl = video ? `https://youtu.be/${video.id}` : '';
      const videoBanner = video
        ? `<div class="print-video-banner">
            <div class="print-video-top">
              <span class="print-video-badge">▶ Module Video</span>
              <span class="print-video-title">${escapeHtml(video.title)}</span>
              <span class="print-video-dur">${escapeHtml(video.duration)}</span>
            </div>
            <div class="print-video-link-row">Watch on YouTube: <a href="${escapeHtml(watchUrl)}">${escapeHtml(shortUrl)}</a></div>
          </div>`
        : '';
      return `<section class="print-chapter" data-print-slug="${c.slug}">
        <div class="print-kicker">${escapeHtml(kicker)}</div>
        <h1 class="print-ch-title">${escapeHtml(c.title)}</h1>
        ${videoBanner}
        ${renderBlocks(c.blocks, './assets/figures/', {
          slug: c.slug,
          plainMap: plainEnglish[c.slug] || null,
          unitTitle: c.title,
          isPrint: true,
        })}
      </section>`;
    })
    .join('\n');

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
    .toc-page { break-after: page; page-break-after: always; padding: 12pt 0; }
    .toc-page h1 { font-family: 'Liberation Sans', sans-serif; color: #0B2545; border-bottom: 2px solid #0F766E; padding-bottom: 6pt; margin-bottom: 12pt; }
    .print-playlist-banner { background: #F1F5F9; border: 1px solid #CBD5E1; border-left: 3.5pt solid #0B2545; border-radius: 4pt; padding: 8pt 11pt; margin: 0 0 12pt 0; font-family: 'Liberation Sans', sans-serif; font-size: 8.8pt; color: #0F172A; }
    .print-playlist-banner strong { color: #0B2545; }
    .toc-page ul { list-style: none; padding: 0; margin: 0; font-size: 10pt; line-height: 1.85; }
    .toc-page li span { font-weight: 700; color: #0B2545; }
    .print-toc-video { font-family: 'Liberation Sans', sans-serif; font-size: 8pt; font-weight: 600; color: #0B5D6B; margin-left: 6pt; text-decoration: none; white-space: nowrap; }
    .print-chapter { break-before: page; page-break-before: always; }
    .print-kicker { font-family: 'Liberation Sans', sans-serif; font-size: 8.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #0F766E; margin-bottom: 4pt; }
    .print-ch-title { font-family: 'Liberation Sans', sans-serif; font-size: 19pt; color: #0B2545; margin: 0 0 10pt 0; padding-bottom: 6pt; border-bottom: 1.5px solid #CBD5E1; }
    .print-video-banner { background: #F8FAFC; border: 1px solid #CBD5E1; border-left: 3.5pt solid #0B2545; border-radius: 4pt; padding: 7.5pt 11pt; margin: 0 0 12pt 0; font-family: 'Liberation Sans', sans-serif; break-inside: avoid; }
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
    .reader-table { width: 100%; border-collapse: collapse; margin: 8pt 0; font-family: 'Liberation Sans', sans-serif; font-size: 8pt; break-inside: avoid; }
    .reader-table th { background: #0B2545; color: #FFF; text-align: left; padding: 4pt 6pt; }
    .reader-table td { border-bottom: 1px solid #CBD5E1; padding: 4pt 6pt; }
    @media print { .print-toolbar { display: none !important; } }
  </style>
</head>
<body>
  <div class="print-toolbar">
    <span><strong>Print / Save as PDF View</strong> — ${escapeHtml(course.title)}</span>
    <button type="button" onclick="window.print()">⎙ Save as PDF / Print</button>
  </div>
  <section class="cover-page" id="print-cover"><img src="./assets/${COVER_FILENAME}" alt="Book Cover"></section>
  <section class="toc-page" id="print-toc">
    <h1>Course Contents</h1>
    <div class="print-playlist-banner"><strong>▶ Video Companion (14 Module Overviews):</strong> <a href="${escapeHtml(YOUTUBE_PLAYLIST_URL)}">${escapeHtml(YOUTUBE_PLAYLIST_URL)}</a></div>
    <ul>${tocItems}</ul>
  </section>
  ${chaptersHtml}
  <script>
    (function(){
      const params = new URLSearchParams(window.location.search);
      const chParam = params.get('chapters');
      if (chParam) {
        const keep = new Set(chParam.split(',').map(s => s.trim()).filter(Boolean));
        document.querySelectorAll('[data-print-slug]').forEach(el => { if (!keep.has(el.dataset.printSlug)) el.remove(); });
        document.querySelectorAll('[data-toc-slug]').forEach(el => { if (!keep.has(el.dataset.tocSlug)) el.remove(); });
      }
      if (params.get('cover') === '0') document.getElementById('print-cover')?.remove();
      if (params.get('toc') === '0') document.getElementById('print-toc')?.remove();
      if (params.get('autoprint') === '1') {
        window.addEventListener('load', () => setTimeout(() => window.print(), 700));
      }
    })();
  </script>
</body>
</html>`;
}

// ============================================================================
// MAIN BUILD
// ============================================================================
const course = JSON.parse(fs.readFileSync(path.join(SRC, 'data', 'course.json'), 'utf8'));
const plainEnglish = JSON.parse(fs.readFileSync(path.join(SRC, 'data', 'plain-english.json'), 'utf8'));
const totalPlainBoxes = Object.values(plainEnglish).reduce((sum, map) => sum + Object.keys(map).length, 0);

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'chapters'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });

copyDirSync(path.join(SRC, 'assets'), path.join(DIST, 'assets'));
fs.copyFileSync(path.join(SRC, 'styles', 'reader.css'), path.join(DIST, 'assets', 'reader.css'));
fs.copyFileSync(path.join(SRC, 'client', 'reader.js'), path.join(DIST, 'assets', 'reader.js'));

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
  idx: fileHash(searchIdxPath),
};

fs.writeFileSync(path.join(DIST, 'index.html'), buildHomePage(course, assetHashes, totalPlainBoxes));
fs.writeFileSync(path.join(DIST, 'pdf-builder.html'), buildPdfBuilderPage(course, assetHashes));
fs.writeFileSync(path.join(DIST, 'print-book.html'), buildPrintBookHtml(course, plainEnglish));
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

course.chapters.forEach((ch, idx) => {
  fs.writeFileSync(
    path.join(DIST, 'chapters', `${ch.slug}.html`),
    buildModulePage(course, ch, idx, assetHashes, plainEnglish[ch.slug] || null)
  );
});

console.log(`Built ${course.chapters.length} units + ${totalPlainBoxes} In Plain English boxes + index.html + pdf-builder.html + print-book.html (${searchIndex.length} searchable sections).`);
