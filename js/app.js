/**
 * Raf — Kişisel E-Kitaplık & Çevrimdışı Mobil Okuyucu
 * Ana uygulama denetleyicisi: Kitaplık rafları, 5 okuma modu, sayfa çevirme/kaydırma,
 * fon müziği entegrasyonu, yer imleri, notlar ve EPUB/TXT içe aktarma.
 */

import { INITIAL_BOOKS } from './books-data.js';
import {
  DEFAULT_SETTINGS,
  getAllBooks,
  getBook,
  saveBook,
  deleteBook,
  seedBooksIfEmpty,
  getSettings,
  saveSetting,
  getStorageInfo,
  resetBuiltinBooks
} from './db.js';
import { audioEngine, SOUND_PRESETS } from './audio.js';
import { importBookFile } from './importer.js';

const READING_THEMES = [
  { id: 'day',    label: 'Gündüz', bg: '#FAF8F3', fg: '#1F1B18', border: '#DDD5C7' },
  { id: 'sepia',  label: 'Sepya',  bg: '#F3E8D4', fg: '#352518', border: '#D7C3A1' },
  { id: 'sage',   label: 'Orman',  bg: '#E7EFEA', fg: '#1E2E26', border: '#C1D4C8' },
  { id: 'night',  label: 'Gece',   bg: '#181A1D', fg: '#D7D2C8', border: '#353A42' },
  { id: 'amoled', label: 'AMOLED', bg: '#000000', fg: '#C4C2BD', border: '#2E2E2E' }
];

const SOUND_ICONS = {
  rain: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/><path d="M8 19v2"/><path d="M12 17v4"/><path d="M16 19v2"/></svg>`,
  piano: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  fire: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
  ocean: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>`,
  library: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
  forest: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3L5 12h4l-3 6h12l-3-6h4L12 3z"/><line x1="12" y1="18" x2="12" y2="22"/></svg>`
};

// ==================== APPLICATION STATE ====================
const state = {
  books: [],
  settings: { ...DEFAULT_SETTINGS },
  currentView: 'library',
  filter: 'all',
  searchQuery: '',
  activeBook: null,
  activeChapterIndex: 0,
  pages: [],
  activePageIndex: 0,
  focusMode: false,
  deferredInstallPrompt: null,
  toastTimer: null,
  scrollSaveTimer: null
};

// ==================== DOM ELEMENTS ====================
const $ = (id) => document.getElementById(id);

const els = {
  body: document.body,
  warmthOverlay: $('warmth-overlay'),
  dimmerOverlay: $('dimmer-overlay'),
  views: {
    library: $('view-library'),
    reader: $('view-reader'),
    music: $('view-music'),
    offline: $('view-offline')
  },
  navItems: document.querySelectorAll('.nav-item, .sidebar-nav-item'),
  navMusicDot: $('nav-music-dot'),
  sidebarMusicDot: $('sidebar-music-dot'),
  sidebarAudioBtn: $('btn-sidebar-audio'),
  sidebarAudioIcon: $('sidebar-audio-icon'),
  sidebarAudioName: $('sidebar-audio-name'),
  sidebarAudioState: $('sidebar-audio-state'),
  // Library
  networkBtn: $('btn-network-status'),
  networkText: $('network-status-text'),
  searchInput: $('library-search'),
  layoutToggleBtn: $('btn-toggle-layout'),
  filterPills: document.querySelectorAll('.filter-pill'),
  continueSlot: $('continue-reading-slot'),
  bookshelfContainer: $('bookshelf-container'),
  // Reader
  readerView: $('view-reader'),
  readerViewport: $('reader-viewport'),
  readerScrollContent: $('reader-scroll-content'),
  readerPageStage: $('reader-page-stage'),
  readerPageCard: $('reader-page-card'),
  readerPageContent: $('reader-page-content'),
  readerBookTitle: $('reader-book-title'),
  readerChapterSubtitle: $('reader-chapter-subtitle'),
  readerBookmarkBtn: $('btn-reader-bookmark'),
  readerMusicBtn: $('btn-reader-music'),
  readerProgressSlider: $('reader-progress-slider'),
  readerMicroFill: $('reader-micro-fill'),
  readerPositionLabel: $('reader-position-label'),
  readerEtaLabel: $('reader-eta-label'),
  readerPercentLabel: $('reader-percent-label'),
  miniPlayBtn: $('btn-mini-play'),
  miniPlayIcon: $('mini-play-icon'),
  miniTrackName: $('mini-track-name'),
  miniTrackState: $('mini-track-state'),
  quickThemeDots: document.querySelectorAll('[data-quick-theme]'),
  // Music
  musicWaveRing: $('music-wave-ring'),
  musicHeroMood: $('music-hero-mood'),
  musicHeroTitle: $('music-hero-title'),
  musicHeroDesc: $('music-hero-desc'),
  musicMasterPlayBtn: $('btn-music-master-play'),
  masterPlaySvg: $('master-play-svg'),
  musicVolumeSlider: $('music-volume-slider'),
  musicVolumeLabel: $('music-volume-label'),
  soundPresetsGrid: $('sound-presets-grid'),
  sleepTimerStatus: $('sleep-timer-status'),
  timerChips: document.querySelectorAll('.timer-chip'),
  // Offline
  offlineConnectionTitle: $('offline-connection-title'),
  offlineConnectionDesc: $('offline-connection-desc'),
  statTotalBooks: $('stat-total-books'),
  statOfflineBooks: $('stat-offline-books'),
  statStorageSize: $('stat-storage-size'),
  offlineThemePicker: $('offline-theme-picker'),
  offlineBooksList: $('offline-books-list'),
  btnInstallPwa: $('btn-install-pwa'),
  // Sheets
  sheetBackdrop: $('sheet-backdrop'),
  readerSettingsSheet: $('reader-settings-sheet'),
  readerTocSheet: $('reader-toc-sheet'),
  bookDetailSheet: $('book-detail-sheet'),
  bookDetailBody: $('book-detail-body'),
  readerThemeGrid: $('reader-theme-grid'),
  tocPanelChapters: $('toc-panel-chapters'),
  tocPanelBookmarks: $('toc-panel-bookmarks'),
  tocPanelNotes: $('toc-panel-notes'),
  noteForm: $('note-form'),
  noteInput: $('note-input'),
  notesList: $('notes-list'),
  // Controls inside settings sheet
  valFontSize: $('val-font-size'),
  valLineHeight: $('val-line-height'),
  sliderWarmth: $('slider-warmth'),
  valWarmth: $('val-warmth'),
  sliderDimmer: $('slider-dimmer'),
  valDimmer: $('val-dimmer'),
  fileInput: $('file-import-input'),
  toast: $('toast')
};

// ==================== HELPERS ====================
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    els.toast.classList.remove('show');
  }, 2600);
}

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${Math.max(bytes || 0, 128)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getChapterCount(book) {
  if (!book) return 0;
  return (book.chapters && book.chapters.length) || book.chapterCount || 0;
}

function estimateReadingMinutes(book, fromChapterIndex = 0) {
  if (!book) return 1;
  if (book.chapters && book.chapters.length > 0) {
    let words = 0;
    for (let i = fromChapterIndex; i < book.chapters.length; i++) {
      for (const p of book.chapters[i].paragraphs) {
        words += p.split(/\s+/).length;
      }
    }
    return Math.max(1, Math.round(words / 185));
  }
  if (book.wordCount) {
    const totalCh = Math.max(1, book.chapterCount || 1);
    const remainingRatio = Math.max(0.05, (totalCh - fromChapterIndex) / totalCh);
    return Math.max(1, Math.round((book.wordCount * remainingRatio) / 185));
  }
  return 1;
}

function formatReadingDuration(mins) {
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `~${h} sa ${m} dk` : `~${h} sa`;
  }
  return `~${mins} dk`;
}

function renderParagraphHtml(text) {
  if (/^—\s+.+\s+—$/.test(text)) {
    const clean = text.replace(/^—\s+/, '').replace(/\s+—$/, '');
    return `<h3 class="reader-section-subhead">${escapeHtml(clean)}</h3>`;
  }
  return `<p>${escapeHtml(text)}</p>`;
}

const contentLoadPromises = new Map();

async function ensureBookContent(book) {
  if (!book) return book;
  if (!book.chaptersUrl || (book.chaptersLoaded && book.chapters && book.chapters.length > 0)) {
    return book;
  }
  if (contentLoadPromises.has(book.id)) {
    return contentLoadPromises.get(book.id);
  }
  const promise = (async () => {
    const res = await fetch(book.chaptersUrl);
    if (!res.ok) throw new Error('Kitap tam metni yüklenemedi.');
    const data = await res.json();
    if (Array.isArray(data.chapters) && data.chapters.length > 0) {
      book.chapters = data.chapters;
      book.chapterCount = data.chapters.length;
      book.chaptersLoaded = true;
      await saveBook(book);
    }
    return book;
  })().finally(() => {
    contentLoadPromises.delete(book.id);
  });
  contentLoadPromises.set(book.id, promise);
  return promise;
}

async function prefetchAllBuiltinBooks() {
  for (const book of state.books) {
    if (book.chaptersUrl && !book.chaptersLoaded) {
      try {
        await ensureBookContent(book);
      } catch (_) {}
    }
  }
  if (state.currentView === 'offline') {
    renderOfflineView();
  }
}

function getBooksPerShelf() {
  const w = window.innerWidth;
  if (w >= 1460) return 6;
  if (w >= 1200) return 5;
  if (w >= 920) return 4;
  if (w >= 860) return 5;
  if (w >= 640) return 4;
  return 3;
}

function renderCoverHtml(book, variant = 'shelf') {
  if (book.cover) {
    return `
      <img class="book-cover-img" src="${escapeHtml(book.cover)}" alt="${escapeHtml(book.title)} kapak görseli" loading="lazy" />
      ${variant === 'shelf' ? `
        <div class="book-cover-overlay-title">
          <h4>${escapeHtml(book.title)}</h4>
          <span>${escapeHtml(book.author)}</span>
        </div>
      ` : ''}
    `;
  }
  return `
    <div class="book-cover-generated" style="background-color: ${escapeHtml(book.spineColor || '#5B3A29')}">
      <span class="gen-cover-ornament">${escapeHtml(book.category || 'E-KİTAP')}</span>
      <strong class="gen-cover-title">${escapeHtml(book.title)}</strong>
      <span class="gen-cover-author">${escapeHtml(book.author)}</span>
    </div>
  `;
}

// ==================== NAVIGATION & SHEETS ====================
function switchView(viewName) {
  if (viewName === 'reader' && !state.activeBook) {
    const fallback = state.books.find((b) => b.id === state.settings.lastBookId) || state.books[0];
    if (fallback) {
      openBook(fallback.id);
      return;
    }
    showToast('Önce kitaplıktan bir kitap seçin.');
    return;
  }

  closeAllSheets();
  state.currentView = viewName;
  els.body.dataset.appView = viewName;

  Object.entries(els.views).forEach(([key, section]) => {
    section.classList.toggle('active', key === viewName);
  });

  els.navItems.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === viewName);
  });

  if (viewName === 'library') {
    renderLibrary();
  } else if (viewName === 'offline') {
    renderOfflineView();
  } else if (viewName === 'reader' && state.settings.readingStyle === 'page') {
    requestAnimationFrame(() => paginateCurrentChapter(state.activePageIndex));
  }
}

function openSheet(sheetEl) {
  closeAllSheets();
  els.sheetBackdrop.hidden = false;
  sheetEl.hidden = false;
}

function closeAllSheets() {
  els.sheetBackdrop.hidden = true;
  els.readerSettingsSheet.hidden = true;
  els.readerTocSheet.hidden = true;
  els.bookDetailSheet.hidden = true;
}

// ==================== SETTINGS APPLICATION ====================
function applySettingsToUI() {
  const s = state.settings;
  els.readerView.dataset.theme = s.theme;
  els.readerView.dataset.font = s.fontFamily;
  els.readerView.dataset.margin = s.margin;
  els.readerView.dataset.style = s.readingStyle;

  els.readerView.style.setProperty('--reader-font-size', `${s.fontSize}px`);
  els.readerView.style.setProperty('--reader-line-height', String(s.lineHeight));

  // Eye comfort overlays
  els.warmthOverlay.style.opacity = String((s.warmth / 100) * 0.72);
  els.dimmerOverlay.style.opacity = String((s.dimmer / 100) * 0.75);

  // Sync settings sheet controls
  els.valFontSize.textContent = `${s.fontSize}px`;
  els.valLineHeight.textContent = Number(s.lineHeight).toFixed(2);
  els.sliderWarmth.value = s.warmth;
  els.valWarmth.textContent = `%${s.warmth}`;
  els.sliderDimmer.value = s.dimmer;
  els.valDimmer.textContent = `%${s.dimmer}`;

  // Active states on theme swatches & buttons
  document.querySelectorAll('.theme-choice').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.themeChoice === s.theme);
  });
  els.quickThemeDots.forEach((dot) => {
    dot.classList.toggle('active', dot.dataset.quickTheme === s.theme);
  });
  document.querySelectorAll('[data-font-value]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.fontValue === s.fontFamily);
  });
  document.querySelectorAll('[data-margin-value]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.marginValue === s.margin);
  });
  document.querySelectorAll('[data-style-value]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.styleValue === s.readingStyle);
  });

  // Update theme-color meta for native mobile status bar feel
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    if (state.currentView === 'reader') {
      const t = READING_THEMES.find((x) => x.id === s.theme);
      themeMeta.setAttribute('content', t ? t.bg : '#F3E8D4');
    } else {
      themeMeta.setAttribute('content', '#3B2416');
    }
  }
}

async function updateSetting(key, value) {
  state.settings[key] = value;
  applySettingsToUI();
  await saveSetting(key, value);

  if (state.activeBook && state.currentView === 'reader') {
    if (['fontSize', 'lineHeight', 'margin', 'fontFamily', 'readingStyle'].includes(key)) {
      renderActiveChapter();
    }
  }
}

function renderThemePickers() {
  const html = READING_THEMES.map((t) => `
    <button
      type="button"
      class="theme-choice ${state.settings.theme === t.id ? 'active' : ''}"
      data-theme-choice="${t.id}"
      style="background:${t.bg}; color:${t.fg}; box-shadow: inset 0 0 0 1px ${t.border};"
    >
      <span class="theme-preview-aa">Aa</span>
      <span>${t.label}</span>
    </button>
  `).join('');

  els.readerThemeGrid.innerHTML = html;
  els.offlineThemePicker.innerHTML = html;

  [els.readerThemeGrid, els.offlineThemePicker].forEach((container) => {
    container.querySelectorAll('.theme-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateSetting('theme', btn.dataset.themeChoice);
      });
    });
  });
}

// ==================== LIBRARY / WOODEN BOOKSHELF ====================
function getFilteredBooks() {
  const q = state.searchQuery.trim().toLocaleLowerCase('tr-TR');
  return state.books.filter((book) => {
    if (state.filter === 'reading' && !(book.progress && book.progress.percent > 0)) return false;
    if (state.filter === 'offline' && !book.offlineSaved) return false;
    if (state.filter === 'favorites' && !book.favorite) return false;
    if (q) {
      const hay = `${book.title} ${book.author} ${book.category || ''}`.toLocaleLowerCase('tr-TR');
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderContinueReading() {
  const candidate =
    state.books.find((b) => b.id === state.settings.lastBookId) ||
    [...state.books].sort((a, b) => (b.lastOpenedAt || 0) - (a.lastOpenedAt || 0))[0];

  if (!candidate || state.searchQuery.trim()) {
    els.continueSlot.innerHTML = '';
    return;
  }

  const pct = candidate.progress?.percent || 0;
  const chIdx = candidate.progress?.chapterIndex || 0;
  const chTitle = candidate.chapters?.[chIdx]?.title || candidate.firstChapterTitle || 'Bölüm I';
  const minsLeft = estimateReadingMinutes(candidate, chIdx);

  els.continueSlot.innerHTML = `
    <div class="continue-card" id="continue-reading-card" role="button" tabindex="0">
      <div class="continue-cover">
        ${renderCoverHtml(candidate, 'thumb')}
      </div>
      <div class="continue-meta">
        <span class="continue-kicker">
          <svg viewBox="0 0 24 24" fill="currentColor" width="12" height="12"><path d="M12 2l2.4 7.2H22l-6.2 4.5 2.4 7.3L12 16.5 5.8 21l2.4-7.3L2 9.2h7.6z"/></svg>
          Okumaya Devam Et
        </span>
        <h3 class="continue-title">${escapeHtml(candidate.title)}</h3>
        <p class="continue-author">${escapeHtml(candidate.author)} · ${escapeHtml(chTitle)}</p>
        <div class="continue-progress-bar">
          <div class="continue-progress-fill" style="width: ${Math.max(4, pct)}%"></div>
        </div>
        <div class="continue-footer">
          <span>%${pct} · ${formatReadingDuration(minsLeft)} kaldı</span>
          <span class="continue-cta">Aç →</span>
        </div>
      </div>
    </div>
  `;

  const card = $('continue-reading-card');
  card.addEventListener('click', () => openBook(candidate.id));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openBook(candidate.id);
    }
  });
}

function renderLibrary() {
  renderContinueReading();
  const books = getFilteredBooks();

  if (books.length === 0) {
    els.bookshelfContainer.innerHTML = `
      <div class="empty-shelf">
        <h3>Bu Rafta Henüz Kitap Yok</h3>
        <p>Filtreyi değiştirebilir veya sağ üstteki “+” düğmesiyle cihazından EPUB, PDF veya TXT kitap ekleyebilirsin.</p>
      </div>
    `;
    return;
  }

  if (state.settings.shelfView === 'list') {
    els.bookshelfContainer.innerHTML = `
      <div class="books-list-view">
        ${books.map((book) => `
          <div class="book-list-row" data-open-book="${escapeHtml(book.id)}">
            <div class="book-list-thumb">${renderCoverHtml(book, 'thumb')}</div>
            <div class="book-list-info">
              <h4>${escapeHtml(book.title)}</h4>
              <p>${escapeHtml(book.author)} · ${getChapterCount(book)} bölüm</p>
              <div class="book-list-tags">
                <span>%${book.progress?.percent || 0} okundu</span>
                ${book.offlineSaved ? '<span class="tag-offline">● Çevrimdışı Hazır</span>' : ''}
              </div>
            </div>
            <button type="button" class="icon-btn subtle-btn" data-book-menu="${escapeHtml(book.id)}" aria-label="Kitap Seçenekleri">•••</button>
          </div>
        `).join('')}
      </div>
    `;
  } else {
    const perShelf = getBooksPerShelf();
    const shelves = [];
    for (let i = 0; i < books.length; i += perShelf) {
      shelves.push(books.slice(i, i + perShelf));
    }

    const shelfNames = ['Öne Çıkan Raf', 'Klasikler & Denemeler', 'Kişisel Koleksiyon', 'Ek Raflar'];

    els.bookshelfContainer.innerHTML = shelves.map((rowBooks, idx) => `
      <div class="shelf-unit">
        <div class="shelf-label-row">
          <h2 class="shelf-label">${shelfNames[idx] || `Raf ${idx + 1}`}</h2>
          <span class="shelf-count">${rowBooks.length} kitap</span>
        </div>
        <div class="shelf-books-row">
          ${rowBooks.map((book, bIdx) => {
            const pct = book.progress?.percent || 0;
            const tiltPattern = [-4.8, -3.2, -5.2, -3.6, -4.4];
            const tiltDeg = tiltPattern[(idx * 2 + bIdx) % tiltPattern.length];
            const spineColor = book.spineColor || '#4A2E1B';
            return `
              <div class="book-item" style="--book-tilt: ${tiltDeg}deg; --spine-color: ${escapeHtml(spineColor)};" data-open-book="${escapeHtml(book.id)}" role="button" tabindex="0" aria-label="${escapeHtml(book.title)} - ${escapeHtml(book.author)}">
                <div class="book-3d">
                  <div class="book-back-3d" aria-hidden="true"></div>
                  <div class="book-spine-3d" aria-hidden="true">
                    <span class="spine-band top"></span>
                    <span class="spine-title-vertical">${escapeHtml(book.title)}</span>
                    <span class="spine-band bottom"></span>
                  </div>
                  <div class="book-pages-top" aria-hidden="true"></div>
                  <div class="book-cover-frame">
                    <div class="book-badges">
                      ${book.offlineSaved ? `
                        <span class="book-offline-badge" title="Çevrimdışı Hazır">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                        </span>
                      ` : '<span></span>'}
                      <button type="button" class="book-more-btn" data-book-menu="${escapeHtml(book.id)}" aria-label="${escapeHtml(book.title)} detayları">•••</button>
                    </div>
                    ${renderCoverHtml(book, 'shelf')}
                    ${pct > 0 ? `<div class="book-progress-strip"><span style="width:${pct}%"></span></div>` : ''}
                  </div>
                </div>
                <div class="book-floor-shadow" aria-hidden="true"></div>
              </div>
            `;
          }).join('')}
        </div>
        <div class="wood-plank" aria-hidden="true"></div>
      </div>
    `).join('');
  }

  // Bind book open & detail menu clicks
  els.bookshelfContainer.querySelectorAll('[data-open-book]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-book-menu]')) return;
      openBook(el.dataset.openBook);
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openBook(el.dataset.openBook);
      }
    });
  });

  els.bookshelfContainer.querySelectorAll('[data-book-menu]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openBookDetailSheet(btn.dataset.bookMenu);
    });
  });
}

function openBookDetailSheet(bookId) {
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;
  const mins = estimateReadingMinutes(book, 0);

  els.bookDetailBody.innerHTML = `
    <div class="detail-hero">
      <div class="detail-cover">${renderCoverHtml(book, 'thumb')}</div>
      <div class="detail-meta">
        <h3>${escapeHtml(book.title)}</h3>
        <p class="detail-author">${escapeHtml(book.author)}</p>
        <div class="detail-chips">
          <span class="detail-chip">${escapeHtml(book.category || 'E-Kitap')}</span>
          <span class="detail-chip">${getChapterCount(book)} Bölüm</span>
          <span class="detail-chip">${formatReadingDuration(mins)}</span>
        </div>
        <p class="detail-desc">${escapeHtml(book.description || '')}</p>
      </div>
    </div>

    <div class="detail-actions">
      <button type="button" class="btn-primary" id="detail-btn-read">
        ${book.progress?.percent > 0 ? `Okumaya Devam Et (%${book.progress.percent})` : 'Okumaya Başla'}
      </button>
      <button type="button" class="btn-secondary" id="detail-btn-fav">
        ${book.favorite ? '★ Favorilerden Çıkar' : '☆ Favorilere Ekle'}
      </button>
      <button type="button" class="btn-secondary" id="detail-btn-offline">
        ${book.offlineSaved && (!book.chaptersUrl || book.chaptersLoaded) ? '✓ Kitaplıkta İndirili' : '↓ Kitaplığa İndir'}
      </button>
      <button type="button" class="btn-secondary" id="detail-btn-export" style="grid-column:1/-1;">
        ${book.id === 'book-nutuk' ? '↓ Nutuk Tam Metni Cihaza İndir (.epub)' : '↓ Kitabı Cihaza İndir (.txt)'}
      </button>
      ${!book.isBuiltin ? `<button type="button" class="btn-secondary" id="detail-btn-delete" style="grid-column:1/-1; color: var(--accent);">Kitabı Raftan Kaldır</button>` : ''}
    </div>
  `;

  $('detail-btn-read').addEventListener('click', () => {
    closeAllSheets();
    openBook(book.id);
  });

  $('detail-btn-fav').addEventListener('click', async () => {
    book.favorite = !book.favorite;
    await saveBook(book);
    showToast(book.favorite ? 'Favorilere eklendi.' : 'Favorilerden çıkarıldı.');
    openBookDetailSheet(book.id);
    renderLibrary();
  });

  $('detail-btn-offline').addEventListener('click', async () => {
    if (book.chaptersUrl && !book.chaptersLoaded) {
      showToast(`"${book.title}" tam metni kitaplığa indiriliyor...`);
      await ensureBookContent(book);
      book.offlineSaved = true;
      await saveBook(book);
      showToast(`"${book.title}" (${getChapterCount(book)} bölüm) kitaplığa indirildi!`);
    } else {
      book.offlineSaved = !book.offlineSaved;
      await saveBook(book);
      showToast(book.offlineSaved ? 'Çevrimdışı okuma için kitaplıkta sabitlendi.' : 'Çevrimdışı işareti kaldırıldı.');
    }
    openBookDetailSheet(book.id);
    renderLibrary();
  });

  $('detail-btn-export').addEventListener('click', async () => {
    if (book.id === 'book-nutuk') {
      const a = document.createElement('a');
      a.href = './assets/downloads/Nutuk-Mustafa-Kemal-Ataturk-Tam-Metin.epub';
      a.download = 'Nutuk-Mustafa-Kemal-Ataturk-Tam-Metin.epub';
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('Nutuk tam metin (.epub) indiriliyor...');
      return;
    }
    await ensureBookContent(book);
    const lines = [book.title.toUpperCase(), book.author || '', '========================================', ''];
    for (const ch of book.chapters || []) {
      lines.push('', `=== ${ch.title} ===`, '');
      for (const p of ch.paragraphs || []) {
        lines.push(p, '');
      }
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.title.replace(/[^\wçğıöşüÇĞİÖŞÜ\s-]/g, '').trim().replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`"${book.title}" metin dosyası olarak indirildi.`);
  });

  const delBtn = $('detail-btn-delete');
  if (delBtn) {
    delBtn.addEventListener('click', async () => {
      await deleteBook(book.id);
      state.books = state.books.filter((b) => b.id !== book.id);
      if (state.activeBook?.id === book.id) state.activeBook = null;
      closeAllSheets();
      renderLibrary();
      showToast('Kitap kitaplıktan kaldırıldı.');
    });
  }

  openSheet(els.bookDetailSheet);
}

// ==================== READER ENGINE ====================
async function openBook(bookId) {
  const book = state.books.find((b) => b.id === bookId) || await getBook(bookId);
  if (!book) return;

  if (book.chaptersUrl && (!book.chaptersLoaded || !book.chapters || book.chapters.length === 0)) {
    showToast(`"${book.title}" tam metni hazırlanıyor...`);
    try {
      await ensureBookContent(book);
    } catch (err) {
      showToast(err.message || 'Kitap tam metni yüklenemedi.');
      return;
    }
  }

  state.activeBook = book;
  state.activeChapterIndex = Math.min(
    book.progress?.chapterIndex || 0,
    Math.max(0, book.chapters.length - 1)
  );
  state.activePageIndex = book.progress?.pageIndex || 0;
  state.focusMode = false;
  els.readerView.classList.remove('focus-mode');

  book.lastOpenedAt = Date.now();
  await saveBook(book);
  await saveSetting('lastBookId', book.id);
  state.settings.lastBookId = book.id;

  state.currentView = 'reader';
  els.body.dataset.appView = 'reader';
  Object.entries(els.views).forEach(([k, sec]) => sec.classList.toggle('active', k === 'reader'));
  applySettingsToUI();
  renderActiveChapter(true);
}

function renderActiveChapter(restorePosition = false) {
  const book = state.activeBook;
  if (!book) return;
  const chapter = book.chapters[state.activeChapterIndex] || book.chapters[0];
  if (!chapter) return;

  els.readerBookTitle.textContent = book.title;
  els.readerChapterSubtitle.textContent = chapter.title;
  updateBookmarkButtonState();

  const isPaged = state.settings.readingStyle === 'page';
  els.readerScrollContent.hidden = isPaged;
  els.readerPageStage.hidden = !isPaged;

  if (!isPaged) {
    const hasPrev = state.activeChapterIndex > 0;
    const hasNext = state.activeChapterIndex < book.chapters.length - 1;

    els.readerScrollContent.innerHTML = `
      <header class="reader-chapter-heading">
        <span class="reader-chapter-kicker">Bölüm ${state.activeChapterIndex + 1} / ${book.chapters.length}</span>
        ${escapeHtml(chapter.title)}
      </header>
      ${chapter.paragraphs.map((p) => renderParagraphHtml(p)).join('')}
      <div class="chapter-end-nav">
        ${hasPrev ? `<button type="button" class="chapter-end-btn" id="btn-end-prev">← Önceki Bölüm</button>` : ''}
        ${hasNext ? `<button type="button" class="chapter-end-btn primary" id="btn-end-next">Sonraki Bölüm →</button>` : `<button type="button" class="chapter-end-btn primary" id="btn-end-finish">Kitaplığa Dön</button>`}
      </div>
    `;

    const prevBtn = $('btn-end-prev');
    const nextBtn = $('btn-end-next');
    const finBtn = $('btn-end-finish');
    if (prevBtn) prevBtn.addEventListener('click', () => goToChapter(state.activeChapterIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToChapter(state.activeChapterIndex + 1));
    if (finBtn) finBtn.addEventListener('click', () => {
      persistProgress(1, 0);
      showToast('Tebrikler! Kitabı tamamladınız.');
      switchView('library');
    });

    requestAnimationFrame(() => {
      if (restorePosition && book.progress?.chapterIndex === state.activeChapterIndex && book.progress?.scrollRatio) {
        const maxScroll = Math.max(0, els.readerViewport.scrollHeight - els.readerViewport.clientHeight);
        els.readerViewport.scrollTop = Math.round(maxScroll * book.progress.scrollRatio);
      } else {
        els.readerViewport.scrollTop = 0;
      }
      updateReaderStats();
    });
  } else {
    requestAnimationFrame(() => {
      const targetPage = restorePosition ? (book.progress?.pageIndex || 0) : state.activePageIndex;
      paginateCurrentChapter(targetPage);
    });
  }
}

/**
 * Mevcut bölümü ekran yüksekliği ve yazı boyutuna göre gerçek sayfalara böler
 */
function paginateCurrentChapter(targetPageIndex = 0) {
  const book = state.activeBook;
  if (!book) return;
  const chapter = book.chapters[state.activeChapterIndex];
  if (!chapter) return;

  const stageRect = els.readerPageCard.getBoundingClientRect();
  const availHeight = Math.max(240, (stageRect.height || window.innerHeight - 200) - 24);
  const availWidth = Math.min(680, els.readerPageCard.clientWidth || window.innerWidth);
  const padX = state.settings.margin === 'narrow' ? 32 : state.settings.margin === 'wide' ? 76 : 48;
  const contentWidth = Math.max(220, availWidth - padX);

  const fontSize = state.settings.fontSize;
  const lineH = fontSize * state.settings.lineHeight;
  const charsPerLine = Math.max(24, Math.floor(contentWidth / (fontSize * 0.52)));
  const maxLinesPerPage = Math.max(6, Math.floor(availHeight / lineH));

  const pages = [];
  let currentBlocks = [{ type: 'heading', text: chapter.title }];
  let usedLines = 4.2; // Heading visual budget

  const splitLongParagraph = (text, maxChars) => {
    const words = text.split(' ');
    const chunks = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > maxChars && cur) {
        chunks.push(cur.trim());
        cur = w;
      } else {
        cur = (cur + ' ' + w).trim();
      }
    }
    if (cur) chunks.push(cur.trim());
    return chunks;
  };

  for (const para of chapter.paragraphs) {
    const estLines = Math.ceil(para.length / charsPerLine) + 0.9;
    if (estLines > maxLinesPerPage - 1) {
      // Split very long paragraph across pages gracefully
      const parts = splitLongParagraph(para, Math.floor((maxLinesPerPage - 2) * charsPerLine));
      for (const part of parts) {
        const partLines = Math.ceil(part.length / charsPerLine) + 0.9;
        if (usedLines + partLines > maxLinesPerPage && currentBlocks.length > 0) {
          pages.push(currentBlocks);
          currentBlocks = [];
          usedLines = 0;
        }
        currentBlocks.push({ type: 'p', text: part });
        usedLines += partLines;
      }
    } else {
      if (usedLines + estLines > maxLinesPerPage && currentBlocks.length > 0) {
        pages.push(currentBlocks);
        currentBlocks = [];
        usedLines = 0;
      }
      currentBlocks.push({ type: 'p', text: para });
      usedLines += estLines;
    }
  }

  if (currentBlocks.length > 0) {
    pages.push(currentBlocks);
  }

  state.pages = pages.length ? pages : [[{ type: 'heading', text: chapter.title }]];
  state.activePageIndex = Math.max(0, Math.min(targetPageIndex, state.pages.length - 1));
  renderCurrentPage();
}

function renderCurrentPage(direction = null) {
  const book = state.activeBook;
  if (!book || !state.pages.length) return;

  const blocks = state.pages[state.activePageIndex] || [];
  const isChapterStart = state.activePageIndex === 0;
  els.readerPageContent.classList.toggle('is-chapter-start', isChapterStart);

  els.readerPageContent.innerHTML = blocks.map((blk) => {
    if (blk.type === 'heading') {
      return `
        <header class="reader-chapter-heading">
          <span class="reader-chapter-kicker">Bölüm ${state.activeChapterIndex + 1} / ${book.chapters.length}</span>
          ${escapeHtml(blk.text)}
        </header>
      `;
    }
    return renderParagraphHtml(blk.text);
  }).join('');

  if (direction) {
    els.readerPageCard.classList.remove('turn-next', 'turn-prev');
    void els.readerPageCard.offsetWidth;
    els.readerPageCard.classList.add(direction === 'next' ? 'turn-next' : 'turn-prev');
  }

  const ratio = state.pages.length > 1 ? state.activePageIndex / (state.pages.length - 1) : 1;
  persistProgress(ratio, state.activePageIndex);
  updateReaderStats();
}

function turnPage(delta) {
  const book = state.activeBook;
  if (!book) return;

  if (state.settings.readingStyle === 'scroll') {
    goToChapter(state.activeChapterIndex + delta);
    return;
  }

  const nextIdx = state.activePageIndex + delta;
  if (nextIdx >= 0 && nextIdx < state.pages.length) {
    state.activePageIndex = nextIdx;
    renderCurrentPage(delta > 0 ? 'next' : 'prev');
  } else if (delta > 0 && state.activeChapterIndex < book.chapters.length - 1) {
    state.activeChapterIndex += 1;
    state.activePageIndex = 0;
    renderActiveChapter(false);
  } else if (delta < 0 && state.activeChapterIndex > 0) {
    state.activeChapterIndex -= 1;
    renderActiveChapter(false);
    requestAnimationFrame(() => {
      state.activePageIndex = Math.max(0, state.pages.length - 1);
      renderCurrentPage('prev');
    });
  } else if (delta > 0) {
    showToast('Kitabın son sayfasındasınız.');
  }
}

function goToChapter(index) {
  const book = state.activeBook;
  if (!book) return;
  const clamped = Math.max(0, Math.min(index, book.chapters.length - 1));
  state.activeChapterIndex = clamped;
  state.activePageIndex = 0;
  persistProgress(0, 0);
  renderActiveChapter(false);
}

function updateReaderStats() {
  const book = state.activeBook;
  if (!book) return;
  const totalCh = Math.max(1, book.chapters.length);
  let intraRatio = 0;

  if (state.settings.readingStyle === 'page') {
    const totalP = Math.max(1, state.pages.length);
    intraRatio = totalP > 1 ? state.activePageIndex / (totalP - 1) : 1;
    els.readerPositionLabel.textContent = `Sayfa ${state.activePageIndex + 1} / ${totalP}`;
  } else {
    const maxScroll = Math.max(0, els.readerViewport.scrollHeight - els.readerViewport.clientHeight);
    intraRatio = maxScroll > 0 ? els.readerViewport.scrollTop / maxScroll : 1;
    els.readerPositionLabel.textContent = `Bölüm ${state.activeChapterIndex + 1} / ${totalCh}`;
  }

  const overallPercent = Math.min(100, Math.max(0, Math.round(((state.activeChapterIndex + intraRatio) / totalCh) * 100)));
  const minsLeft = estimateReadingMinutes(book, state.activeChapterIndex);

  els.readerProgressSlider.value = overallPercent;
  els.readerMicroFill.style.width = `${overallPercent}%`;
  els.readerPercentLabel.textContent = `%${overallPercent}`;
  els.readerEtaLabel.textContent = `${formatReadingDuration(minsLeft)} kaldı`;
}

function persistProgress(scrollRatio, pageIndex) {
  const book = state.activeBook;
  if (!book) return;
  const totalCh = Math.max(1, book.chapters.length);
  const percent = Math.min(100, Math.max(0, Math.round(((state.activeChapterIndex + scrollRatio) / totalCh) * 100)));

  book.progress = {
    chapterIndex: state.activeChapterIndex,
    scrollRatio,
    pageIndex,
    percent
  };
  book.lastOpenedAt = Date.now();

  clearTimeout(state.scrollSaveTimer);
  state.scrollSaveTimer = setTimeout(() => {
    saveBook(book).catch(() => {});
  }, 320);
}

function toggleFocusMode() {
  state.focusMode = !state.focusMode;
  els.readerView.classList.toggle('focus-mode', state.focusMode);
  if (state.settings.readingStyle === 'page') {
    setTimeout(() => paginateCurrentChapter(state.activePageIndex), 260);
  }
}

// ==================== BOOKMARKS, TOC & NOTES ====================
function updateBookmarkButtonState() {
  const book = state.activeBook;
  if (!book) return;
  const exists = (book.bookmarks || []).some((bm) => bm.chapterIndex === state.activeChapterIndex);
  els.readerBookmarkBtn.classList.toggle('bookmarked', exists);
}

async function toggleCurrentBookmark() {
  const book = state.activeBook;
  if (!book) return;
  book.bookmarks = book.bookmarks || [];
  const existingIdx = book.bookmarks.findIndex((bm) => bm.chapterIndex === state.activeChapterIndex);

  if (existingIdx >= 0) {
    book.bookmarks.splice(existingIdx, 1);
    showToast('Yer imi kaldırıldı.');
  } else {
    const ch = book.chapters[state.activeChapterIndex];
    book.bookmarks.unshift({
      id: `bm-${Date.now()}`,
      chapterIndex: state.activeChapterIndex,
      chapterTitle: ch?.title || `Bölüm ${state.activeChapterIndex + 1}`,
      excerpt: (ch?.paragraphs?.[0] || '').slice(0, 110) + '...',
      createdAt: Date.now()
    });
    showToast('Bu bölüme yer imi eklendi.');
  }

  await saveBook(book);
  updateBookmarkButtonState();
}

function renderTocSheet() {
  const book = state.activeBook;
  if (!book) return;

  // Chapters
  els.tocPanelChapters.innerHTML = `
    <div class="toc-list">
      ${book.chapters.map((ch, idx) => `
        <button type="button" class="toc-item ${idx === state.activeChapterIndex ? 'active' : ''}" data-jump-chapter="${idx}">
          <div>
            <strong>${escapeHtml(ch.title)}</strong>
            <span>${ch.paragraphs.length} paragraf</span>
          </div>
          <span>${idx === state.activeChapterIndex ? 'Okunuyor' : '→'}</span>
        </button>
      `).join('')}
    </div>
  `;

  els.tocPanelChapters.querySelectorAll('[data-jump-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      goToChapter(Number(btn.dataset.jumpChapter));
      closeAllSheets();
    });
  });

  // Bookmarks
  const bms = book.bookmarks || [];
  if (bms.length === 0) {
    els.tocPanelBookmarks.innerHTML = `<div class="empty-shelf"><p>Henüz yer imi eklemediniz. Üst çubuktaki yer imi simgesine dokunarak işaretleyebilirsiniz.</p></div>`;
  } else {
    els.tocPanelBookmarks.innerHTML = `
      <div class="toc-list">
        ${bms.map((bm) => `
          <div class="toc-item" data-jump-bm="${bm.chapterIndex}">
            <div>
              <strong>${escapeHtml(bm.chapterTitle)}</strong>
              <span>${escapeHtml(bm.excerpt)}</span>
            </div>
            <button type="button" class="danger-mini-btn" data-del-bm="${escapeHtml(bm.id)}" aria-label="Sil">✕</button>
          </div>
        `).join('')}
      </div>
    `;
    els.tocPanelBookmarks.querySelectorAll('[data-jump-bm]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-del-bm]')) return;
        goToChapter(Number(row.dataset.jumpBm));
        closeAllSheets();
      });
    });
    els.tocPanelBookmarks.querySelectorAll('[data-del-bm]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        book.bookmarks = book.bookmarks.filter((b) => b.id !== btn.dataset.delBm);
        await saveBook(book);
        updateBookmarkButtonState();
        renderTocSheet();
      });
    });
  }

  // Notes
  const notes = book.notes || [];
  if (notes.length === 0) {
    els.notesList.innerHTML = `<p style="font-size:0.82rem; color:var(--ink-muted); text-align:center; margin:12px 0;">Henüz not eklenmedi.</p>`;
  } else {
    els.notesList.innerHTML = notes.map((n) => `
      <div class="note-card">
        <div class="note-card-head">
          <span>${escapeHtml(n.chapterTitle)}</span>
          <button type="button" class="text-action-btn" data-del-note="${escapeHtml(n.id)}">Sil</button>
        </div>
        <p>${escapeHtml(n.text)}</p>
      </div>
    `).join('');
    els.notesList.querySelectorAll('[data-del-note]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        book.notes = book.notes.filter((n) => n.id !== btn.dataset.delNote);
        await saveBook(book);
        renderTocSheet();
      });
    });
  }
}

// ==================== AMBIENT MUSIC UI ====================
function renderSoundPresets() {
  els.soundPresetsGrid.innerHTML = SOUND_PRESETS.map((preset) => `
    <button type="button" class="sound-card" data-preset="${preset.id}">
      <div class="sound-card-head">
        <span class="sound-icon-pill" style="background:${preset.accent}">
          ${SOUND_ICONS[preset.icon] || SOUND_ICONS.rain}
        </span>
        <span class="sound-mood-pill">${preset.mood}</span>
      </div>
      <h4>${preset.name}</h4>
      <p>${preset.subtitle}</p>
    </button>
  `).join('');

  els.soundPresetsGrid.querySelectorAll('.sound-card').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.dataset.preset;
      audioEngine.selectPreset(id, true);
      saveSetting('audioPreset', id);
      showToast(`Fon müziği: ${SOUND_PRESETS.find((p) => p.id === id)?.name}`);
    });
  });
}

function syncAudioUI(audioState) {
  const { isPlaying, preset, presetId, volume, sleepMinutes, sleepRemainingSec } = audioState;
  const playSvg = `<polygon points="6 4 20 12 6 20 6 4"/>`;
  const pauseSvg = `<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>`;

  // Music Studio Hero
  els.musicHeroMood.textContent = preset.mood;
  els.musicHeroTitle.textContent = preset.name;
  els.musicHeroDesc.textContent = preset.subtitle;
  els.musicWaveRing.classList.toggle('playing', isPlaying);
  els.masterPlaySvg.innerHTML = isPlaying ? pauseSvg : playSvg;

  const volPct = Math.round(volume * 100);
  els.musicVolumeSlider.value = volPct;
  els.musicVolumeLabel.textContent = `%${volPct}`;

  // Sound Cards active ring
  els.soundPresetsGrid.querySelectorAll('.sound-card').forEach((card) => {
    card.classList.toggle('active', card.dataset.preset === presetId);
  });

  // Sleep Timer
  els.timerChips.forEach((chip) => {
    chip.classList.toggle('active', Number(chip.dataset.minutes) === sleepMinutes);
  });
  els.sleepTimerStatus.textContent = sleepRemainingSec > 0
    ? `${formatTimer(sleepRemainingSec)} sonra yumuşakça kapanacak`
    : 'Zamanlayıcı kapalı';

  // Reader Topbar & Mini Music Bar
  els.readerMusicBtn.classList.toggle('playing', isPlaying);
  els.miniPlayIcon.innerHTML = isPlaying ? pauseSvg : playSvg;
  els.miniTrackName.textContent = preset.name;
  els.miniTrackState.textContent = isPlaying
    ? (sleepRemainingSec > 0 ? `Çalıyor · Uyku ${formatTimer(sleepRemainingSec)}` : 'Çalıyor · Atmosfer değiştirmek için dokun')
    : 'Fon müziği kapalı · Başlatmak için dokun';

  // Nav Dots & Desktop Sidebar Audio Pill
  els.navMusicDot.hidden = !isPlaying;
  if (els.sidebarMusicDot) els.sidebarMusicDot.hidden = !isPlaying;
  if (els.sidebarAudioBtn) {
    els.sidebarAudioBtn.classList.toggle('playing', isPlaying);
    els.sidebarAudioIcon.textContent = isPlaying ? '❚❚' : '▶';
    els.sidebarAudioName.textContent = preset.name;
    els.sidebarAudioState.textContent = isPlaying
      ? (sleepRemainingSec > 0 ? `Çalıyor · ${formatTimer(sleepRemainingSec)}` : 'Çalıyor')
      : 'Fon müziği kapalı';
  }
}

// ==================== OFFLINE VIEW & IMPORT ====================
function updateNetworkIndicators() {
  const online = navigator.onLine;
  els.networkBtn.classList.toggle('is-offline', !online);
  els.networkText.textContent = online ? 'Çevrimdışı Hazır' : 'Çevrimdışı Mod';

  if (online) {
    els.offlineConnectionTitle.textContent = 'Çevrimdışı Kullanıma Hazır';
    els.offlineConnectionDesc.textContent = 'Tüm uygulama kabuğu ve kitapların IndexedDB üzerinde saklanıyor. İnternet kesilse bile okumaya devam edebilirsin.';
  } else {
    els.offlineConnectionTitle.textContent = 'Şu An Çevrimdışı Moddasın';
    els.offlineConnectionDesc.textContent = 'İnternet bağlantısı yok, ancak cihazına kaydedilen tüm kitaplar ve fon müzikleri eksiksiz çalışıyor.';
  }
}

async function renderOfflineView() {
  updateNetworkIndicators();
  const info = await getStorageInfo();
  els.statTotalBooks.textContent = String(info.totalBooks);
  els.statOfflineBooks.textContent = String(info.offlineCount);
  els.statStorageSize.textContent = formatBytes(info.usageBytes);

  els.offlineBooksList.innerHTML = state.books.map((book) => `
    <div class="offline-book-row">
      <div class="offline-book-meta">
        <strong>${escapeHtml(book.title)}</strong>
        <span>${escapeHtml(book.author)} · ${getChapterCount(book)} bölüm</span>
      </div>
      <div class="offline-row-actions">
        <button type="button" class="pill-toggle ${book.offlineSaved ? '' : 'off'}" data-toggle-offline="${escapeHtml(book.id)}">
          ${book.offlineSaved ? 'Çevrimdışı ✓' : 'Kaydet'}
        </button>
        ${!book.isBuiltin ? `<button type="button" class="danger-mini-btn" data-remove-book="${escapeHtml(book.id)}" title="Sil">✕</button>` : ''}
      </div>
    </div>
  `).join('');

  els.offlineBooksList.querySelectorAll('[data-toggle-offline]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const book = state.books.find((b) => b.id === btn.dataset.toggleOffline);
      if (!book) return;
      book.offlineSaved = !book.offlineSaved;
      await saveBook(book);
      renderOfflineView();
      showToast(book.offlineSaved ? 'Çevrimdışı depolamaya sabitlendi.' : 'Çevrimdışı işareti kaldırıldı.');
    });
  });

  els.offlineBooksList.querySelectorAll('[data-remove-book]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.removeBook;
      await deleteBook(id);
      state.books = state.books.filter((b) => b.id !== id);
      if (state.activeBook?.id === id) state.activeBook = null;
      renderOfflineView();
      showToast('Kitap cihazdan silindi.');
    });
  });
}

async function handleFileImport(files) {
  if (!files || !files.length) return;
  let importedCount = 0;
  let lastImported = null;

  for (const file of files) {
    try {
      showToast(`"${file.name}" içe aktarılıyor...`);
      const book = await importBookFile(file);
      await saveBook(book);
      state.books.unshift(book);
      importedCount += 1;
      lastImported = book;
    } catch (err) {
      showToast(err.message || 'Kitap içe aktarılamadı.');
    }
  }

  if (importedCount > 0) {
    renderLibrary();
    if (state.currentView === 'offline') renderOfflineView();
    showToast(importedCount === 1
      ? `"${lastImported.title}" rafa ve çevrimdışı belleğe eklendi.`
      : `${importedCount} kitap rafa eklendi.`);
  }
}

// ==================== EVENT BINDINGS ====================
function bindEvents() {
  // Bottom Nav
  els.navItems.forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.nav));
  });

  // Library Header & Filters
  els.networkBtn.addEventListener('click', () => switchView('offline'));
  els.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderLibrary();
  });

  els.filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      state.filter = pill.dataset.filter;
      els.filterPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle('active', active);
        p.setAttribute('aria-selected', String(active));
      });
      renderLibrary();
    });
  });

  els.layoutToggleBtn.addEventListener('click', () => {
    const next = state.settings.shelfView === 'shelf' ? 'list' : 'shelf';
    updateSetting('shelfView', next);
    renderLibrary();
    showToast(next === 'shelf' ? 'Ahşap kitaplık görünümü' : 'Liste görünümü');
  });

  // Import triggers (Electron native OS dialog on Desktop, HTML file input on Web/PWA)
  const payloadToFiles = (payloads) => (payloads || []).map(
    (p) => new File([p.bytes], p.name, { type: p.mimeType || 'application/octet-stream' })
  );

  const triggerImport = async () => {
    if (window.rafDesktop?.openBookDialog) {
      const payloads = await window.rafDesktop.openBookDialog();
      if (payloads && payloads.length) {
        await handleFileImport(payloadToFiles(payloads));
      }
      return;
    }
    els.fileInput.value = '';
    els.fileInput.click();
  };

  $('btn-import-top').addEventListener('click', triggerImport);
  $('btn-import-banner').addEventListener('click', triggerImport);
  $('btn-import-offline').addEventListener('click', triggerImport);
  const sidebarImportBtn = $('btn-import-sidebar');
  if (sidebarImportBtn) sidebarImportBtn.addEventListener('click', triggerImport);
  if (els.sidebarAudioBtn) els.sidebarAudioBtn.addEventListener('click', () => audioEngine.toggle());
  els.fileInput.addEventListener('change', (e) => handleFileImport(e.target.files));

  // Drag & drop import on desktop
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer?.files?.length) {
      handleFileImport(e.dataTransfer.files);
    }
  });

  // Reader Top & Bottom Actions
  $('btn-reader-back').addEventListener('click', () => {
    switchView('library');
    applySettingsToUI();
  });

  els.readerBookmarkBtn.addEventListener('click', toggleCurrentBookmark);
  els.readerMusicBtn.addEventListener('click', () => {
    audioEngine.toggle();
  });

  $('btn-reader-toc').addEventListener('click', () => {
    renderTocSheet();
    openSheet(els.readerTocSheet);
  });

  $('btn-reader-settings').addEventListener('click', () => {
    openSheet(els.readerSettingsSheet);
  });

  // Scroll mode progress + tap-to-focus
  els.readerViewport.addEventListener('scroll', () => {
    if (state.settings.readingStyle !== 'scroll' || !state.activeBook) return;
    const maxScroll = Math.max(0, els.readerViewport.scrollHeight - els.readerViewport.clientHeight);
    const ratio = maxScroll > 0 ? els.readerViewport.scrollTop / maxScroll : 1;
    persistProgress(ratio, 0);
    updateReaderStats();
  }, { passive: true });

  els.readerScrollContent.addEventListener('click', (e) => {
    if (e.target.closest('button, a')) return;
    if (window.getSelection && window.getSelection().toString().length > 0) return;
    toggleFocusMode();
  });

  // Paginated tap zones + swipe gestures
  $('tap-prev-page').addEventListener('click', () => turnPage(-1));
  $('tap-next-page').addEventListener('click', () => turnPage(1));
  $('tap-toggle-chrome').addEventListener('click', toggleFocusMode);

  let touchStartX = 0;
  let touchStartY = 0;
  els.readerPageStage.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });

  els.readerPageStage.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      turnPage(dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  // Reader bottom navigation & slider
  $('btn-prev-unit').addEventListener('click', () => turnPage(-1));
  $('btn-next-unit').addEventListener('click', () => turnPage(1));

  els.readerProgressSlider.addEventListener('change', (e) => {
    const book = state.activeBook;
    if (!book) return;
    const pct = Number(e.target.value) / 100;
    const targetCh = Math.min(book.chapters.length - 1, Math.floor(pct * book.chapters.length));
    goToChapter(targetCh);
  });

  // Reader mini music bar & quick themes
  els.miniPlayBtn.addEventListener('click', () => audioEngine.toggle());
  $('btn-mini-open-music').addEventListener('click', () => switchView('music'));
  els.quickThemeDots.forEach((dot) => {
    dot.addEventListener('click', () => updateSetting('theme', dot.dataset.quickTheme));
  });

  // Reader Settings Sheet controls
  document.querySelectorAll('[data-style-value]').forEach((btn) => {
    btn.addEventListener('click', () => updateSetting('readingStyle', btn.dataset.styleValue));
  });
  document.querySelectorAll('[data-font-value]').forEach((btn) => {
    btn.addEventListener('click', () => updateSetting('fontFamily', btn.dataset.fontValue));
  });
  document.querySelectorAll('[data-margin-value]').forEach((btn) => {
    btn.addEventListener('click', () => updateSetting('margin', btn.dataset.marginValue));
  });

  $('btn-font-dec').addEventListener('click', () => {
    updateSetting('fontSize', Math.max(14, state.settings.fontSize - 1));
  });
  $('btn-font-inc').addEventListener('click', () => {
    updateSetting('fontSize', Math.min(28, state.settings.fontSize + 1));
  });
  $('btn-lh-dec').addEventListener('click', () => {
    updateSetting('lineHeight', Math.max(1.4, Number((state.settings.lineHeight - 0.1).toFixed(2))));
  });
  $('btn-lh-inc').addEventListener('click', () => {
    updateSetting('lineHeight', Math.min(2.2, Number((state.settings.lineHeight + 0.1).toFixed(2))));
  });

  els.sliderWarmth.addEventListener('input', (e) => {
    updateSetting('warmth', Number(e.target.value));
  });
  els.sliderDimmer.addEventListener('input', (e) => {
    updateSetting('dimmer', Number(e.target.value));
  });

  // TOC Sheet Tabs & Note Form
  document.querySelectorAll('[data-toc-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tocTab;
      document.querySelectorAll('[data-toc-tab]').forEach((t) => t.classList.toggle('active', t === tab));
      els.tocPanelChapters.hidden = target !== 'chapters';
      els.tocPanelBookmarks.hidden = target !== 'bookmarks';
      els.tocPanelNotes.hidden = target !== 'notes';
    });
  });

  els.noteForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = els.noteInput.value.trim();
    if (!text || !state.activeBook) return;
    state.activeBook.notes = state.activeBook.notes || [];
    state.activeBook.notes.unshift({
      id: `note-${Date.now()}`,
      chapterIndex: state.activeChapterIndex,
      chapterTitle: state.activeBook.chapters[state.activeChapterIndex]?.title || 'Not',
      text,
      createdAt: Date.now()
    });
    await saveBook(state.activeBook);
    els.noteInput.value = '';
    renderTocSheet();
    showToast('Notunuz çevrimdışı olarak kaydedildi.');
  });

  // Music Studio controls
  els.musicMasterPlayBtn.addEventListener('click', () => audioEngine.toggle());
  els.musicVolumeSlider.addEventListener('input', (e) => {
    const vol = Number(e.target.value) / 100;
    audioEngine.setVolume(vol);
    saveSetting('audioVolume', vol);
  });
  els.timerChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const mins = Number(chip.dataset.minutes);
      audioEngine.setSleepTimer(mins);
      showToast(mins > 0 ? `Uyku zamanlayıcısı ${mins} dakikaya ayarlandı.` : 'Uyku zamanlayıcısı kapatıldı.');
    });
  });

  // Offline Download All Full Texts & Restore Samples
  const downloadAllFullBooks = async (forceReload = false) => {
    const targets = state.books.filter((b) => b.chaptersUrl);
    if (!targets.length) return;
    let done = 0;
    for (const book of targets) {
      done += 1;
      showToast(`Kitaplığa indiriliyor (${done}/${targets.length}): ${book.title}...`);
      if (forceReload) {
        book.chaptersLoaded = false;
      }
      try {
        await ensureBookContent(book);
        book.offlineSaved = true;
        await saveBook(book);
      } catch (_) {}
    }
    renderOfflineView();
    renderLibrary();
    showToast(`Tüm ${targets.length} kitabın tam metni kitaplığa çevrimdışı indirildi!`);
  };

  const downloadAllBtn = $('btn-download-all-offline');
  if (downloadAllBtn) {
    downloadAllBtn.addEventListener('click', () => downloadAllFullBooks(true));
  }

  $('btn-restore-samples').addEventListener('click', async () => {
    state.books = await resetBuiltinBooks(INITIAL_BOOKS);
    await downloadAllFullBooks(true);
  });

  els.btnInstallPwa.addEventListener('click', async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    const res = await state.deferredInstallPrompt.userChoice;
    if (res.outcome === 'accepted') {
      els.btnInstallPwa.hidden = true;
      showToast('Raf ana ekrana eklendi!');
    }
    state.deferredInstallPrompt = null;
  });

  // Close Sheets
  els.sheetBackdrop.addEventListener('click', closeAllSheets);
  document.querySelectorAll('[data-close-sheets]').forEach((btn) => {
    btn.addEventListener('click', closeAllSheets);
  });

  // Desktop & Reader Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable;

    if (e.key === 'Escape') {
      closeAllSheets();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
      e.preventDefault();
      triggerImport();
      return;
    }

    if (isTyping) return;

    if (e.key.toLowerCase() === 'm') {
      audioEngine.toggle();
      return;
    }

    if (state.currentView === 'reader' && els.sheetBackdrop.hidden) {
      if (e.key === 'ArrowRight') turnPage(1);
      if (e.key === 'ArrowLeft') turnPage(-1);
      if (e.key.toLowerCase() === 'f') toggleFocusMode();
    }
  });

  // Electron Desktop Menu & OS File-Association Events
  if (window.rafDesktop) {
    window.rafDesktop.onImportFiles(async (payloads) => {
      const files = payloadToFiles(payloads);
      if (!files.length) return;
      const prevCount = state.books.length;
      await handleFileImport(files);
      if (state.books.length > prevCount && files.length === 1) {
        openBook(state.books[0].id);
      }
    });

    window.rafDesktop.onMenuCommand(({ cmd, arg }) => {
      if (cmd === 'view') switchView(arg);
      if (cmd === 'toggle-music') audioEngine.toggle();
      if (cmd === 'toggle-focus' && state.currentView === 'reader') toggleFocusMode();
    });
  }

  // Responsive Shelf & Pagination Reflow
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (state.currentView === 'library') renderLibrary();
      if (state.currentView === 'reader' && state.settings.readingStyle === 'page') {
        paginateCurrentChapter(state.activePageIndex);
      }
    }, 150);
  });

  // Online / Offline listeners
  window.addEventListener('online', () => {
    updateNetworkIndicators();
    showToast('İnternet bağlantısı geri geldi.');
  });
  window.addEventListener('offline', () => {
    updateNetworkIndicators();
    showToast('Çevrimdışı moda geçildi. Kitapların hazır!');
  });

  // PWA Install Prompt Capture
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    els.btnInstallPwa.hidden = false;
  });
}

// ==================== BOOTSTRAP ====================
async function init() {
  // Register Service Worker for true offline PWA support (skip inside Electron raf://)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    let swReloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swReloaded) return;
      swReloaded = true;
      window.location.reload();
    });
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      reg.update().catch(() => {});
    }).catch(() => {});
  }

  state.settings = await getSettings();
  state.books = await seedBooksIfEmpty(INITIAL_BOOKS);

  // Sync audio engine saved preferences without autoplaying before user gesture
  audioEngine.currentPreset = state.settings.audioPreset || 'rain';
  audioEngine.volume = typeof state.settings.audioVolume === 'number' ? state.settings.audioVolume : 0.45;

  renderThemePickers();
  renderSoundPresets();
  bindEvents();
  audioEngine.subscribe(syncAudioUI);

  applySettingsToUI();
  updateNetworkIndicators();
  renderLibrary();

  // Tüm 7 kitabın tam metnini arka planda IndexedDB çevrimdışı deposuna indir
  prefetchAllBuiltinBooks();
}

init();
