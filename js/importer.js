/**
 * Raf — Çevrimdışı EPUB & TXT Kitap İçe Aktarıcı
 * Harici kütüphane gerektirmeden tarayıcı içi DecompressionStream API kullanarak
 * .epub (ZIP + OPF + XHTML) ve .txt (UTF-8 / Windows-1254) kitapları ayrıştırır.
 */

const GENERATED_SPINE_COLORS = [
  '#8C3B2B', '#2E4A5B', '#4B5E3C', '#6D435A',
  '#7A552E', '#2A4F4F', '#5E3A2A', '#3B4261'
];

function pickSpineColor(title) {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = ((hash << 5) - hash) + title.charCodeAt(i);
    hash |= 0;
  }
  return GENERATED_SPINE_COLORS[Math.abs(hash) % GENERATED_SPINE_COLORS.length];
}

function decodeTextSmart(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  // Try UTF-8 strict first
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch (_) {
    // Fallback to Turkish Windows-1254
    try {
      return new TextDecoder('windows-1254').decode(bytes);
    } catch (_) {
      return new TextDecoder('utf-8').decode(bytes);
    }
  }
}

/**
 * .txt dosyasını bölümlere ve paragraflara ayırır
 */
export async function parseTxtFile(file) {
  const buffer = await file.arrayBuffer();
  const rawText = decodeTextSmart(buffer).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const titleFromFile = file.name.replace(/\.txt$/i, '').replace(/[_-]+/g, ' ').trim() || 'Yeni Kitap';

  const lines = rawText.split('\n');
  const chapterRegex = /^(bölüm|bolum|chapter|kısım|kisim|part)\s+[\divxlc]+|^[IVXLC]+\.\s+.+/i;

  const chapters = [];
  let currentTitle = 'Bölüm I';
  let currentParagraphs = [];
  let bufferPara = [];

  const flushPara = () => {
    const joined = bufferPara.join(' ').replace(/\s+/g, ' ').trim();
    if (joined) currentParagraphs.push(joined);
    bufferPara = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushPara();
      continue;
    }
    if (chapterRegex.test(line) && line.length < 90) {
      flushPara();
      if (currentParagraphs.length > 0) {
        chapters.push({ title: currentTitle, paragraphs: currentParagraphs });
        currentParagraphs = [];
      }
      currentTitle = line;
    } else {
      bufferPara.push(line);
    }
  }
  flushPara();
  if (currentParagraphs.length > 0) {
    chapters.push({ title: currentTitle, paragraphs: currentParagraphs });
  }

  // Eğer tek uzun bölüm varsa, rahat gezinme için 18'er paragraflık bölümlere böl
  let finalChapters = chapters;
  if (finalChapters.length === 1 && finalChapters[0].paragraphs.length > 22) {
    const all = finalChapters[0].paragraphs;
    finalChapters = [];
    const chunkSize = 16;
    for (let i = 0; i < all.length; i += chunkSize) {
      const idx = Math.floor(i / chunkSize) + 1;
      finalChapters.push({
        title: `Bölüm ${idx}`,
        paragraphs: all.slice(i, i + chunkSize)
      });
    }
  }

  if (finalChapters.length === 0) {
    finalChapters = [{
      title: 'Bölüm I',
      paragraphs: ['Bu dosyada okunabilir metin bulunamadı.']
    }];
  }

  const spineColor = pickSpineColor(titleFromFile);
  return {
    id: `book-user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    order: 0,
    title: titleFromFile,
    author: 'Kişisel Kütüphane',
    category: 'İçe Aktarılan (TXT)',
    year: String(new Date().getFullYear()),
    spineColor,
    cover: null,
    description: `${file.name} dosyasından içe aktarıldı. Çevrimdışı okuma için cihaza kaydedildi.`,
    isBuiltin: false,
    offlineSaved: true,
    favorite: false,
    addedAt: Date.now(),
    lastOpenedAt: 0,
    progress: { chapterIndex: 0, scrollRatio: 0, pageIndex: 0, percent: 0 },
    bookmarks: [],
    notes: [],
    chapters: finalChapters
  };
}

/**
 * Sıfır bağımlılıklı, saf tarayıcı içi ZIP okuyucu (EPUB desteği için)
 */
async function readZipEntries(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  const bytes = new Uint8Array(arrayBuffer);

  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Geçerli bir EPUB/ZIP arşivi bulunamadı.');
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);

  const entries = new Map();
  let ptr = cdOffset;
  const utf8Decoder = new TextDecoder('utf-8');

  for (let i = 0; i < totalEntries; i++) {
    if (view.getUint32(ptr, true) !== 0x02014b50) break;
    const method = view.getUint16(ptr + 10, true);
    const compressedSize = view.getUint32(ptr + 20, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localHeaderOffset = view.getUint32(ptr + 42, true);

    const name = utf8Decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
    ptr += 46 + nameLen + extraLen + commentLen;

    entries.set(name, { method, compressedSize, localHeaderOffset });
  }

  async function extractEntry(name) {
    const meta = entries.get(name);
    if (!meta) return null;
    const lh = meta.localHeaderOffset;
    if (view.getUint32(lh, true) !== 0x04034b50) return null;
    const lhNameLen = view.getUint16(lh + 26, true);
    const lhExtraLen = view.getUint16(lh + 28, true);
    const dataStart = lh + 30 + lhNameLen + lhExtraLen;
    const slice = bytes.subarray(dataStart, dataStart + meta.compressedSize);

    if (meta.method === 0) {
      return slice;
    }
    if (meta.method === 8) {
      if (typeof DecompressionStream === 'undefined') {
        throw new Error('Bu tarayıcı EPUB sıkıştırma açmayı (DecompressionStream) desteklemiyor.');
      }
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(slice);
      writer.close();
      const chunks = [];
      const reader = ds.readable.getReader();
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        total += value.length;
      }
      const out = new Uint8Array(total);
      let offset = 0;
      for (const c of chunks) {
        out.set(c, offset);
        offset += c.length;
      }
      return out;
    }
    return null;
  }

  return { entries, extractEntry };
}

function resolveZipPath(baseDir, relPath) {
  const cleanRel = decodeURIComponent(relPath.split('#')[0]);
  const parts = (baseDir ? `${baseDir}/${cleanRel}` : cleanRel).split('/');
  const stack = [];
  for (const p of parts) {
    if (!p || p === '.') continue;
    if (p === '..') stack.pop();
    else stack.push(p);
  }
  return stack.join('/');
}

function bytesToDataUrl(bytes, mimeType) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return `data:${mimeType};base64,${btoa(binary)}`;
}

function extractParagraphsFromXhtml(htmlString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  doc.querySelectorAll('script, style, nav').forEach((el) => el.remove());

  const headingEl = doc.querySelector('h1, h2, h3, title');
  const title = headingEl ? headingEl.textContent.replace(/\s+/g, ' ').trim() : '';

  const blockNodes = doc.querySelectorAll('p, blockquote, li, div');
  const paragraphs = [];
  const seen = new Set();

  blockNodes.forEach((node) => {
    if (node.tagName === 'DIV' && node.querySelector('p, div, blockquote')) return;
    const text = node.textContent.replace(/\s+/g, ' ').trim();
    if (text && text.length > 1 && !seen.has(text)) {
      seen.add(text);
      paragraphs.push(text);
    }
  });

  if (paragraphs.length === 0 && doc.body) {
    const fallback = doc.body.textContent.split(/\n+/).map((s) => s.trim()).filter(Boolean);
    paragraphs.push(...fallback);
  }

  return { title, paragraphs };
}

/**
 * .epub dosyasını ayrıştırır (meta veriler, kapak görseli ve tüm bölümler)
 */
export async function parseEpubFile(file) {
  const buffer = await file.arrayBuffer();
  const { entries, extractEntry } = await readZipEntries(buffer);
  const decoder = new TextDecoder('utf-8');
  const xmlParser = new DOMParser();

  // 1. META-INF/container.xml
  const containerBytes = await extractEntry('META-INF/container.xml');
  if (!containerBytes) throw new Error('EPUB içinde container.xml bulunamadı.');
  const containerDoc = xmlParser.parseFromString(decoder.decode(containerBytes), 'application/xml');
  const rootfile = containerDoc.querySelector('rootfile');
  const opfPath = rootfile ? rootfile.getAttribute('full-path') : null;
  if (!opfPath) throw new Error('EPUB paket dosyası (OPF) bulunamadı.');

  const opfBytes = await extractEntry(opfPath);
  if (!opfBytes) throw new Error('EPUB OPF dosyası okunamadı.');
  const opfDoc = xmlParser.parseFromString(decoder.decode(opfBytes), 'application/xml');
  const baseDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/')) : '';

  // 2. Metadata
  const getMeta = (tag) => {
    const el = opfDoc.getElementsByTagNameNS('*', tag)[0] || opfDoc.querySelector(tag);
    return el ? el.textContent.trim() : '';
  };

  const title = getMeta('title') || file.name.replace(/\.epub$/i, '').replace(/[_-]+/g, ' ').trim();
  const author = getMeta('creator') || 'Bilinmeyen Yazar';
  const description = getMeta('description') || `${file.name} EPUB dosyasından içe aktarıldı.`;

  // 3. Manifest
  const manifest = new Map();
  let coverHref = null;
  let coverMime = 'image/jpeg';

  const coverMeta = opfDoc.querySelector('meta[name="cover"]');
  const coverId = coverMeta ? coverMeta.getAttribute('content') : null;

  opfDoc.querySelectorAll('manifest > item').forEach((item) => {
    const id = item.getAttribute('id');
    const href = item.getAttribute('href');
    const mediaType = item.getAttribute('media-type') || '';
    const props = item.getAttribute('properties') || '';
    if (id && href) {
      manifest.set(id, { href, mediaType });
      if ((coverId && id === coverId) || props.includes('cover-image')) {
        coverHref = href;
        coverMime = mediaType || 'image/jpeg';
      }
    }
  });

  // Extract cover if present & reasonable size (< 1.5MB)
  let coverDataUrl = null;
  if (coverHref) {
    const resolvedCover = resolveZipPath(baseDir, coverHref);
    const coverBytes = await extractEntry(resolvedCover);
    if (coverBytes && coverBytes.length < 1500000) {
      coverDataUrl = bytesToDataUrl(coverBytes, coverMime);
    }
  }

  // 4. Spine -> Chapters
  const chapters = [];
  const spineItems = opfDoc.querySelectorAll('spine > itemref');
  let chapterIdx = 1;

  for (const itemref of spineItems) {
    const idref = itemref.getAttribute('idref');
    const item = manifest.get(idref);
    if (!item) continue;
    const chapterPath = resolveZipPath(baseDir, item.href);
    if (!entries.has(chapterPath)) continue;

    const chBytes = await extractEntry(chapterPath);
    if (!chBytes) continue;
    const html = decodeTextSmart(chBytes.buffer.slice(chBytes.byteOffset, chBytes.byteOffset + chBytes.byteLength));
    const parsed = extractParagraphsFromXhtml(html);
    if (parsed.paragraphs.length > 0) {
      chapters.push({
        title: parsed.title && parsed.title.length < 85 ? parsed.title : `Bölüm ${chapterIdx}`,
        paragraphs: parsed.paragraphs
      });
      chapterIdx += 1;
    }
  }

  if (chapters.length === 0) {
    throw new Error('EPUB içinde okunabilir bölüm metni bulunamadı.');
  }

  return {
    id: `book-epub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    order: 0,
    title,
    author,
    category: 'EPUB Kitap',
    year: String(new Date().getFullYear()),
    spineColor: pickSpineColor(title),
    cover: coverDataUrl,
    description: description.slice(0, 260),
    isBuiltin: false,
    offlineSaved: true,
    favorite: false,
    addedAt: Date.now(),
    lastOpenedAt: 0,
    progress: { chapterIndex: 0, scrollRatio: 0, pageIndex: 0, percent: 0 },
    bookmarks: [],
    notes: [],
    chapters
  };
}

let pdfjsLibPromise = null;

async function loadPdfJs() {
  if (!pdfjsLibPromise) {
    pdfjsLibPromise = import('../assets/vendor/pdf.min.mjs').then((mod) => {
      const lib = mod.default || mod;
      if (lib.GlobalWorkerOptions) {
        lib.GlobalWorkerOptions.workerSrc = new URL('../assets/vendor/pdf.worker.min.mjs', import.meta.url).href;
      }
      return lib;
    });
  }
  return pdfjsLibPromise;
}

/**
 * PDF sayfasındaki metin öğelerini satır ve paragraf yapısına göre birleştirir
 */
function reconstructPdfParagraphs(textContent) {
  const items = (textContent?.items || []).filter((it) => typeof it.str === 'string' && it.str.length > 0);
  if (items.length === 0) return [];

  // Satırları Y koordinatına göre grupla (PDF'te Y aşağıdan yukarı artar)
  const lines = [];
  for (const item of items) {
    const tr = item.transform || [1, 0, 0, 1, 0, 0];
    const x = tr[4];
    const y = tr[5];
    const fontHeight = Math.abs(tr[3]) || Math.abs(item.height) || 11;

    let line = lines.find((l) => Math.abs(l.y - y) <= Math.max(3, fontHeight * 0.45));
    if (!line) {
      line = { y, height: fontHeight, chunks: [] };
      lines.push(line);
    }
    line.chunks.push({ x, str: item.str, hasEOL: Boolean(item.hasEOL) });
  }

  // Yukarıdan aşağıya sırala; her satırda soldan sağa sırala
  lines.sort((a, b) => b.y - a.y);

  const textLines = [];
  for (const line of lines) {
    line.chunks.sort((a, b) => a.x - b.x);
    let joined = '';
    for (let i = 0; i < line.chunks.length; i++) {
      const chunk = line.chunks[i];
      if (i > 0 && joined && !joined.endsWith(' ') && !chunk.str.startsWith(' ')) {
        joined += ' ';
      }
      joined += chunk.str;
    }
    const clean = joined.replace(/\s+/g, ' ').trim();
    if (clean) {
      textLines.push({ y: line.y, height: line.height, text: clean });
    }
  }

  if (textLines.length === 0) return [];

  // Satırlar arası dikey boşluğa göre paragrafları ayır
  const gaps = [];
  for (let i = 1; i < textLines.length; i++) {
    const dy = textLines[i - 1].y - textLines[i].y;
    if (dy > 0) gaps.push(dy);
  }
  gaps.sort((a, b) => a - b);
  const typicalGap = gaps.length ? gaps[Math.floor(gaps.length * 0.4)] : 14;
  const paraThreshold = Math.max(typicalGap * 1.42, 18);

  const paragraphs = [];
  let current = '';

  const pushCurrent = () => {
    const cleaned = current.replace(/\s+/g, ' ').trim();
    if (cleaned) paragraphs.push(cleaned);
    current = '';
  };

  for (let i = 0; i < textLines.length; i++) {
    const cur = textLines[i];
    const prev = i > 0 ? textLines[i - 1] : null;
    const dy = prev ? (prev.y - cur.y) : 0;

    // Sayfa numarası gibi tek başına küçük sayı satırlarını atla
    if (/^\d{1,4}$/.test(cur.text) && (i === 0 || i === textLines.length - 1)) {
      continue;
    }

    const startsNewPara = prev && (
      dy > paraThreshold ||
      (prev.text.length < 48 && /[.!?:»"]$/.test(prev.text))
    );

    if (startsNewPara) {
      pushCurrent();
    }

    if (current.endsWith('-') && /^[a-zçğıöşü]/i.test(cur.text)) {
      current = current.slice(0, -1) + cur.text;
    } else {
      current = current ? `${current} ${cur.text}` : cur.text;
    }
  }
  pushCurrent();

  return paragraphs;
}

/**
 * PDF'in ilk sayfasından 3D kitap kapağı önizlemesi üretir
 */
async function renderPdfCover(pdf) {
  try {
    const page = await pdf.getPage(1);
    const baseViewport = page.getViewport({ scale: 1 });
    const targetWidth = 320;
    const scale = Math.min(1.8, targetWidth / Math.max(1, baseViewport.width));
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#FAF6EE';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    return canvas.toDataURL('image/jpeg', 0.82);
  } catch (_) {
    return null;
  }
}

/**
 * .pdf dosyasını çevrimdışı olarak ayrıştırır (kapak, meta veriler ve bölümler)
 */
export async function parsePdfFile(file) {
  const pdfjsLib = await loadPdfJs();
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const fallbackTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim() || 'PDF Kitap';
  let title = fallbackTitle;
  let author = 'PDF Kütüphanesi';
  let description = `${file.name} (${pdf.numPages} sayfa) PDF dosyasından çevrimdışı okuma için içe aktarıldı.`;

  try {
    const meta = await pdf.getMetadata();
    if (meta?.info?.Title && meta.info.Title.trim().length > 1) {
      title = meta.info.Title.trim();
    }
    if (meta?.info?.Author && meta.info.Author.trim().length > 1) {
      author = meta.info.Author.trim();
    }
    if (meta?.info?.Subject && meta.info.Subject.trim().length > 4) {
      description = meta.info.Subject.trim().slice(0, 260);
    }
  } catch (_) {}

  const coverDataUrl = await renderPdfCover(pdf);

  const numPages = pdf.numPages;
  const pagesPerChapter = numPages <= 8 ? 1 : numPages <= 30 ? 3 : 6;
  const chapters = [];

  for (let start = 1; start <= numPages; start += pagesPerChapter) {
    const end = Math.min(numPages, start + pagesPerChapter - 1);
    const chapterParagraphs = [];

    for (let p = start; p <= end; p++) {
      const page = await pdf.getPage(p);
      const tc = await page.getTextContent();
      const paras = reconstructPdfParagraphs(tc);
      chapterParagraphs.push(...paras);
    }

    if (chapterParagraphs.length > 0) {
      chapters.push({
        title: start === end ? `Sayfa ${start}` : `Sayfa ${start}–${end}`,
        paragraphs: chapterParagraphs
      });
    }
  }

  if (chapters.length === 0) {
    chapters.push({
      title: 'Sayfa 1',
      paragraphs: [
        'Bu PDF dosyası taranmış görsel tabanlı olduğu için seçilebilir metin katmanı bulunamadı. Metin katmanlı PDF, EPUB veya TXT kitaplar tüm okuma modlarında tam metin olarak görüntülenir.'
      ]
    });
  }

  return {
    id: `book-pdf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    order: 0,
    title,
    author,
    category: 'PDF Kitap',
    year: String(new Date().getFullYear()),
    spineColor: pickSpineColor(title),
    cover: coverDataUrl,
    description,
    isBuiltin: false,
    offlineSaved: true,
    favorite: false,
    addedAt: Date.now(),
    lastOpenedAt: 0,
    progress: { chapterIndex: 0, scrollRatio: 0, pageIndex: 0, percent: 0 },
    bookmarks: [],
    notes: [],
    chapters
  };
}

export async function importBookFile(file) {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.epub')) {
    return parseEpubFile(file);
  }
  if (lower.endsWith('.pdf')) {
    return parsePdfFile(file);
  }
  if (lower.endsWith('.txt')) {
    return parseTxtFile(file);
  }
  throw new Error('Lütfen .epub, .pdf veya .txt formatında bir e-kitap seçin.');
}

