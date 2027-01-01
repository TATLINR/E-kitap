/**
 * Raf — IndexedDB Çevrimdışı Depolama Katmanı
 * Tüm kitapları, okuma ilerlemesini, yer imlerini, notları ve kullanıcı ayarlarını
 * tarayıcının kalıcı IndexedDB veritabanında çevrimdışı olarak saklar.
 */

const DB_NAME = 'raf_ekitap_db';
const DB_VERSION = 1;
const STORE_BOOKS = 'books';
const STORE_SETTINGS = 'settings';

let dbPromise = null;

function openDatabase() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_BOOKS)) {
        const bookStore = db.createObjectStore(STORE_BOOKS, { keyPath: 'id' });
        bookStore.createIndex('lastOpenedAt', 'lastOpenedAt', { unique: false });
        bookStore.createIndex('addedAt', 'addedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

function runTx(storeName, mode, operation) {
  return openDatabase().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    let result;
    try {
      result = operation(store);
    } catch (err) {
      reject(err);
      return;
    }
    tx.oncomplete = () => resolve(result && 'result' in result ? result.result : result);
    tx.onerror = () => reject(tx.error);
  }));
}

export const DEFAULT_SETTINGS = {
  theme: 'sepia',         // 'day' | 'sepia' | 'night' | 'amoled' | 'sage'
  fontFamily: 'literata', // 'literata' | 'lora' | 'sans' | 'hyper'
  fontSize: 18,           // 14 - 28
  lineHeight: 1.75,       // 1.4 - 2.2
  margin: 'normal',       // 'narrow' | 'normal' | 'wide'
  readingStyle: 'scroll', // 'page' | 'scroll'
  warmth: 12,             // 0 - 45 (mavi ışık / gece sıcaklığı filtresi %)
  dimmer: 0,              // 0 - 45 (ekran karartma %)
  lastBookId: null,
  audioPreset: 'rain',
  audioVolume: 0.45,
  shelfView: 'shelf'      // 'shelf' | 'list'
};

export async function getAllBooks() {
  const books = await runTx(STORE_BOOKS, 'readonly', (store) => store.getAll());
  return (books || []).sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || (b.addedAt || 0) - (a.addedAt || 0));
}

export async function getBook(id) {
  return runTx(STORE_BOOKS, 'readonly', (store) => store.get(id));
}

export async function saveBook(book) {
  return runTx(STORE_BOOKS, 'readwrite', (store) => store.put(book));
}

export async function deleteBook(id) {
  return runTx(STORE_BOOKS, 'readwrite', (store) => store.delete(id));
}

export async function seedBooksIfEmpty(initialBooks) {
  const existing = await getAllBooks();
  const existingMap = new Map(existing.map((b) => [b.id, b]));
  let changed = false;

  for (const book of initialBooks) {
    const prev = existingMap.get(book.id);
    if (!prev) {
      await saveBook(book);
      changed = true;
    } else if (prev.isBuiltin && (prev.contentVersion || 1) < (book.contentVersion || 1)) {
      // Kullanıcı favori, yer imi ve notlarını koruyarak tam metin sürümüne yükselt
      const upgraded = {
        ...book,
        favorite: prev.favorite,
        offlineSaved: prev.offlineSaved,
        lastOpenedAt: prev.lastOpenedAt || book.lastOpenedAt,
        bookmarks: prev.bookmarks || [],
        notes: prev.notes || [],
        progress: { chapterIndex: 0, scrollRatio: 0, pageIndex: 0, percent: 0 },
        chaptersLoaded: false,
        chapters: []
      };
      await saveBook(upgraded);
      changed = true;
    }
  }
  return changed ? getAllBooks() : existing;
}

export async function getSettings() {
  const rows = await runTx(STORE_SETTINGS, 'readonly', (store) => store.getAll());
  const merged = { ...DEFAULT_SETTINGS };
  if (Array.isArray(rows)) {
    for (const row of rows) {
      merged[row.key] = row.value;
    }
  }
  return merged;
}

export async function saveSetting(key, value) {
  return runTx(STORE_SETTINGS, 'readwrite', (store) => store.put({ key, value }));
}

export async function saveSettingsBulk(patch) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SETTINGS, 'readwrite');
    const store = tx.objectStore(STORE_SETTINGS);
    for (const [key, value] of Object.entries(patch)) {
      store.put({ key, value });
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getStorageInfo() {
  const books = await getAllBooks();
  const offlineCount = books.filter((b) => b.offlineSaved).length;
  let usageBytes = 0;
  let quotaBytes = 0;
  if (navigator.storage && navigator.storage.estimate) {
    try {
      const est = await navigator.storage.estimate();
      usageBytes = est.usage || 0;
      quotaBytes = est.quota || 0;
    } catch (_) {}
  }
  // Fallback byte estimation from serialized JSON if estimate reports 0
  if (!usageBytes) {
    try {
      usageBytes = new Blob([JSON.stringify(books)]).size;
    } catch (_) {}
  }
  return {
    totalBooks: books.length,
    offlineCount,
    usageBytes,
    quotaBytes
  };
}

export async function resetBuiltinBooks(initialBooks) {
  const existing = await getAllBooks();
  const existingMap = new Map(existing.map((b) => [b.id, b]));
  for (const book of initialBooks) {
    const prev = existingMap.get(book.id);
    if (!prev) {
      await saveBook(book);
    }
  }
  return getAllBooks();
}
