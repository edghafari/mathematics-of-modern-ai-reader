/* ==========================================================================
   Principles of Cybersecurity in the Age of Agentic AI — Interactive Reader
   ========================================================================== */
(function () {
  const rootPrefix = document.documentElement.dataset.root || './';
  const currentSlug = document.body.dataset.chapter || '';
  const currentTitle = document.body.dataset.chapterTitle || '';
  const totalChapters = Number(document.body.dataset.totalChapters || 36);

  const STORAGE = {
    theme: 'cyber_ai_theme',
    fontSize: 'cyber_ai_font_size',
    fontFamily: 'cyber_ai_font_family',
    peMode: 'cyber_ai_pe_mode',
    navMode: 'cyber_ai_nav_mode',
    completed: 'cyber_ai_completed',
    bookmarks: 'cyber_ai_bookmarks',
  };

  function readJson(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch { return fallback; }
  }
  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }

  /* ---------- Theme, Typography & Plain-English Focus Mode ---------- */
  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORAGE.theme, theme); } catch {}
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      const lbl = btn.querySelector('.theme-icon');
      if (lbl) lbl.textContent = theme === 'dark' ? '☀' : '☾';
    });
  }
  function setFontSize(sz) {
    document.documentElement.setAttribute('data-font-size', sz);
    try { localStorage.setItem(STORAGE.fontSize, sz); } catch {}
    document.querySelectorAll('[data-font-size-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.fontSizeBtn === sz);
    });
  }
  function setFontFamily(fam) {
    document.documentElement.setAttribute('data-font-family', fam);
    try { localStorage.setItem(STORAGE.fontFamily, fam); } catch {}
    document.querySelectorAll('[data-font-family-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.fontFamilyBtn === fam);
    });
  }
  function setPeMode(mode) {
    const safe = mode === 'focus' ? 'focus' : 'standard';
    document.documentElement.setAttribute('data-pe-mode', safe);
    try { localStorage.setItem(STORAGE.peMode, safe); } catch {}
    document.querySelectorAll('[data-pe-btn]').forEach((btn) => {
      const active = btn.dataset.peBtn === safe;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  setTheme(document.documentElement.getAttribute('data-theme') || 'light');
  setFontSize(document.documentElement.getAttribute('data-font-size') || 'md');
  setFontFamily(document.documentElement.getAttribute('data-font-family') || 'serif');
  setPeMode(document.documentElement.getAttribute('data-pe-mode') || 'standard');

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));
  });
  document.querySelectorAll('[data-font-size-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setFontSize(btn.dataset.fontSizeBtn));
  });
  document.querySelectorAll('[data-font-family-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setFontFamily(btn.dataset.fontFamilyBtn));
  });
  document.querySelectorAll('[data-pe-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setPeMode(btn.dataset.peBtn));
  });

  const readerBody = document.querySelector('.reader-body');
  if (readerBody) {
    readerBody.addEventListener('click', (e) => {
      if (document.documentElement.getAttribute('data-pe-mode') !== 'focus') return;
      if (e.target.closest('a, button, .callout-plain')) return;
      const target = e.target.closest('p, li');
      if (target) target.classList.toggle('pe-revealed');
    });
  }

  /* ---------- Sidebar Navigation & Mobile Drawer ---------- */
  const navPanels = {
    chapters: document.getElementById('nav-panel-chapters'),
    parts: document.getElementById('nav-panel-parts'),
  };
  function setNavMode(mode) {
    const safe = mode === 'parts' ? 'parts' : 'chapters';
    try { localStorage.setItem(STORAGE.navMode, safe); } catch {}
    document.querySelectorAll('[data-nav-tab]').forEach((tab) => {
      const active = tab.dataset.navTab === safe;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (navPanels.chapters) navPanels.chapters.classList.toggle('hidden-panel', safe !== 'chapters');
    if (navPanels.parts) navPanels.parts.classList.toggle('hidden-panel', safe !== 'parts');
  }
  setNavMode((() => { try { return localStorage.getItem(STORAGE.navMode) || 'parts'; } catch { return 'parts'; } })());
  document.querySelectorAll('[data-nav-tab]').forEach((tab) => {
    tab.addEventListener('click', () => setNavMode(tab.dataset.navTab));
  });

  const sidebar = document.getElementById('site-sidebar');
  const scrim = document.getElementById('sidebar-scrim');
  const menuBtn = document.getElementById('mobile-menu-btn');
  function toggleSidebar(force) {
    if (!sidebar) return;
    const open = typeof force === 'boolean' ? force : !sidebar.classList.contains('is-open');
    sidebar.classList.toggle('is-open', open);
    if (scrim) scrim.classList.toggle('is-open', open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (menuBtn) menuBtn.addEventListener('click', () => toggleSidebar());
  if (scrim) scrim.addEventListener('click', () => toggleSidebar(false));

  /* ---------- Reading Completion Progress ---------- */
  function syncCompletionUI() {
    const completed = new Set(readJson(STORAGE.completed, []));
    document.querySelectorAll('[data-nav-slug]').forEach((el) => {
      el.classList.toggle('is-done', completed.has(el.dataset.navSlug));
    });
    const pct = Math.round((completed.size / totalChapters) * 100);
    const fill = document.getElementById('sidebar-progress-fill');
    const label = document.getElementById('sidebar-progress-text');
    if (fill) fill.style.width = `${pct}%`;
    if (label) label.textContent = `${completed.size} / ${totalChapters} read`;
    document.querySelectorAll('[data-complete-toggle]').forEach((btn) => {
      const isDone = completed.has(currentSlug);
      btn.classList.toggle('is-active', isDone);
      btn.textContent = isDone ? '✓ Completed' : 'Mark chapter complete';
    });
  }
  document.querySelectorAll('[data-complete-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!currentSlug) return;
      const completed = new Set(readJson(STORAGE.completed, []));
      if (completed.has(currentSlug)) completed.delete(currentSlug);
      else completed.add(currentSlug);
      writeJson(STORAGE.completed, [...completed]);
      syncCompletionUI();
    });
  });
  syncCompletionUI();

  /* ---------- Print / Save Current Chapter as PDF ---------- */
  document.querySelectorAll('[data-print-pdf]').forEach((btn) => {
    btn.addEventListener('click', () => window.print());
  });

  /* ---------- Reading Progress Bar & Scroll-Spy ---------- */
  const progressBar = document.getElementById('read-progress-bar');
  if (progressBar) {
    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  const tocLinks = [...document.querySelectorAll('.toc-link')];
  if (tocLinks.length > 0 && 'IntersectionObserver' in window) {
    const headingMap = new Map();
    tocLinks.forEach((link) => {
      const id = link.getAttribute('href')?.slice(1);
      const heading = id && document.getElementById(id);
      if (heading) headingMap.set(heading, link);
    });
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            tocLinks.forEach((l) => l.classList.remove('is-active'));
            const activeLink = headingMap.get(entry.target);
            if (activeLink) activeLink.classList.add('is-active');
          }
        }
      },
      { rootMargin: '-70px 0px -72% 0px', threshold: 0 }
    );
    headingMap.forEach((_, heading) => observer.observe(heading));
  }

  /* ---------- Modals (Search, Bookmarks, Settings) ---------- */
  const modals = {
    search: document.getElementById('search-modal'),
    bookmarks: document.getElementById('bookmarks-modal'),
    settings: document.getElementById('settings-modal'),
  };
  function closeAllModals() {
    Object.values(modals).forEach((m) => m && m.classList.remove('is-open'));
  }
  function openModal(name) {
    closeAllModals();
    const m = modals[name];
    if (!m) return;
    m.classList.add('is-open');
    if (name === 'search') {
      const inp = document.getElementById('search-input');
      if (inp) { inp.focus(); inp.select(); }
    }
    if (name === 'bookmarks') renderBookmarks();
  }
  document.querySelectorAll('[data-open-search]').forEach((b) => b.addEventListener('click', () => openModal('search')));
  document.querySelectorAll('[data-open-bookmarks]').forEach((b) => b.addEventListener('click', () => openModal('bookmarks')));
  document.querySelectorAll('[data-open-settings]').forEach((b) => b.addEventListener('click', () => openModal('settings')));
  document.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', closeAllModals));
  Object.values(modals).forEach((m) => {
    if (m) m.addEventListener('click', (e) => { if (e.target === m) closeAllModals(); });
  });

  /* ---------- Bookmarks ---------- */
  function renderBookmarks() {
    const list = document.getElementById('bookmarks-list');
    if (!list) return;
    const bms = readJson(STORAGE.bookmarks, []);
    if (!bms.length) {
      list.innerHTML = '<p style="color:var(--ink-muted);font-size:0.9rem">No bookmarks yet. Click ★ Bookmark Chapter on any chapter page to save it here.</p>';
      return;
    }
    list.innerHTML = bms.map((b, i) => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border)">
        <a href="${rootPrefix}chapters/${b.slug}.html" style="font-weight:600;text-decoration:none">${b.title}</a>
        <button type="button" class="icon-btn" data-remove-bm="${i}">✕</button>
      </div>`).join('');
    list.querySelectorAll('[data-remove-bm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.removeBm);
        const cur = readJson(STORAGE.bookmarks, []);
        cur.splice(idx, 1);
        writeJson(STORAGE.bookmarks, cur);
        renderBookmarks();
        syncBookmarkBtn();
      });
    });
  }
  function syncBookmarkBtn() {
    const bms = readJson(STORAGE.bookmarks, []);
    const saved = bms.some((b) => b.slug === currentSlug);
    document.querySelectorAll('[data-bookmark-toggle]').forEach((btn) => {
      btn.classList.toggle('is-active', saved);
      btn.textContent = saved ? '★ Bookmarked' : '☆ Bookmark chapter';
    });
  }
  document.querySelectorAll('[data-bookmark-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!currentSlug) return;
      let bms = readJson(STORAGE.bookmarks, []);
      if (bms.some((b) => b.slug === currentSlug)) bms = bms.filter((b) => b.slug !== currentSlug);
      else bms.push({ slug: currentSlug, title: currentTitle });
      writeJson(STORAGE.bookmarks, bms);
      syncBookmarkBtn();
    });
  });
  syncBookmarkBtn();

  /* ---------- Chapter Video Overview Embed & Collapse ---------- */
  document.querySelectorAll('.chapter-video-card').forEach((card) => {
    const stage = card.querySelector('[data-video-embed]');
    const posterBtn = stage?.querySelector('[data-video-play]');
    const toggleBtn = card.querySelector('[data-video-toggle]');

    if (posterBtn && stage) {
      posterBtn.addEventListener('click', () => {
        const videoId = stage.dataset.videoId;
        const videoTitle = stage.dataset.videoTitle || 'Mathematics of Modern AI Module Video';
        if (!videoId || stage.querySelector('iframe')) return;
        const params = new URLSearchParams({ autoplay: '1', rel: '0', modestbranding: '1' });
        const iframe = document.createElement('iframe');
        iframe.className = 'chapter-video-iframe';
        iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
        iframe.title = videoTitle;
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        iframe.allowFullscreen = true;
        posterBtn.hidden = true;
        stage.appendChild(iframe);
        iframe.focus();
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const collapsed = card.classList.toggle('is-collapsed');
        toggleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        toggleBtn.textContent = collapsed ? 'Show' : 'Hide';
        if (collapsed && stage) {
          const activeIframe = stage.querySelector('iframe');
          if (activeIframe) activeIframe.remove();
          if (posterBtn) posterBtn.hidden = false;
        }
      });
    }
  });

  /* ---------- Collapsible Callouts (In Plain English & Updates) ---------- */
  document.querySelectorAll('[data-callout-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = btn.closest('.callout');
      if (!box) return;
      const collapsed = box.classList.toggle('is-collapsed');
      btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      btn.textContent = collapsed ? 'Show' : 'Hide';
    });
  });

  /* ---------- Full-Text Search ---------- */
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  if (searchInput && searchResults) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      const idx = window.BOOK_SEARCH_INDEX || [];
      if (!q) {
        searchResults.innerHTML = '<div style="padding:18px;color:var(--ink-muted);font-size:0.9rem">Type to search across all 30 chapters, 83 figures, appendices, and references…</div>';
        return;
      }
      const hits = idx.filter((item) => item.haystack.includes(q)).slice(0, 24);
      if (!hits.length) {
        searchResults.innerHTML = '<div style="padding:18px;color:var(--ink-muted);font-size:0.9rem">No matching sections found.</div>';
        return;
      }
      searchResults.innerHTML = hits.map((h) => `
        <a class="search-result-item" href="${rootPrefix}chapters/${h.slug}.html${h.anchor ? '#' + h.anchor : ''}">
          <div class="search-result-title">${h.chapterLabel} · ${h.title}</div>
          <div class="search-result-snippet">${h.snippet}</div>
        </a>`).join('');
    });
  }

  /* ---------- Figure Zoom Lightbox ---------- */
  const lb = document.getElementById('figure-lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbTitle = document.getElementById('lightbox-title');
  const lbCap = document.getElementById('lightbox-caption');
  const figs = [...document.querySelectorAll('.reader-figure img')];
  let lbIdx = -1;
  function showLb(i) {
    if (!lb || !figs.length) return;
    lbIdx = (i + figs.length) % figs.length;
    const img = figs[lbIdx];
    const fig = img.closest('figure');
    const cap = fig?.querySelector('figcaption')?.textContent || '';
    lbImg.src = img.src;
    lbImg.alt = img.alt || cap;
    lbTitle.textContent = `Figure ${lbIdx + 1} of ${figs.length}`;
    lbCap.textContent = cap;
    lb.classList.add('is-open');
  }
  figs.forEach((img, i) => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => showLb(i));
  });
  document.getElementById('lightbox-prev')?.addEventListener('click', () => showLb(lbIdx - 1));
  document.getElementById('lightbox-next')?.addEventListener('click', () => showLb(lbIdx + 1));
  document.getElementById('lightbox-close')?.addEventListener('click', () => lb?.classList.remove('is-open'));
  lb?.addEventListener('click', (e) => { if (e.target === lb) lb.classList.remove('is-open'); });

  /* ---------- Keyboard Shortcuts ---------- */
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openModal('search');
    } else if (e.key === 'Escape') {
      closeAllModals();
      lb?.classList.remove('is-open');
    } else if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) {
      e.preventDefault();
      openModal('search');
    }
  });
})();
