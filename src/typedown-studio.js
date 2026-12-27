// ==============================================================================
// QZ-HUB — TYPEDOWN STUDIO (Markdown Writing Studio + Live Voice Transcription)
// Clean Normal / Split / Formatted Preview toggle + Web Speech API + Firestore Sync
// ==============================================================================
import { qzIcon } from './icons.js';
import { pushToFirestoreDebounced } from './firestore-sync.js';

const STORAGE_KEY = 'qz_typedown_docs';
const ACTIVE_DOC_KEY = 'qz_typedown_active_doc';
const MODE_KEY = 'qz_typedown_view_mode'; // 'raw' | 'split' | 'preview'
const LANG_KEY = 'qz_typedown_speech_lang';

let _recognition = null;
let _isRecording = false;
let _userStoppedRecording = false;

function uid() {
  return 'td_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

function getDefaultDocs() {
  const now = new Date().toISOString();
  return [
    {
      id: 'td_welcome',
      title: 'Documento inicial',
      content: `# TypeDown Studio

Escribe en **Markdown puro** y alterna al instante entre vista **Normal**, **Dividida** o **Formato** para revisar cada detalle.

## Funciones rápidas
- [x] Formato Markdown completo (títulos, listas, código, tablas, citas y checklists)
- [x] Transcripción de voz en vivo (**🎙️ Dictar**) usando Web Speech API sobre HTTPS
- [ ] Sincronización automática con **Firebase Firestore**

> **Tip:** Usa los botones superiores o \`Ctrl + E\` para cambiar entre escritura normal y vista con formato.

\`\`\`markdown
# Ejemplo rápido
**Negrita**, *cursiva*, ~~tachado~~ y \`código en línea\`.
\`\`\`
`,
      updatedAt: now
    }
  ];
}

export function getTypeDownDocs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (_) {}
  const defaults = getDefaultDocs();
  saveTypeDownDocs(defaults, false);
  return defaults;
}

function saveTypeDownDocs(docs, syncCloud = true) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
  } catch (_) {}
  if (syncCloud) {
    try { pushToFirestoreDebounced(); } catch (_) {}
  }
}

function getActiveDocId(docs) {
  const saved = localStorage.getItem(ACTIVE_DOC_KEY);
  if (saved && docs.some(d => d.id === saved)) return saved;
  return docs[0]?.id || null;
}

function countWords(text) {
  const clean = (text || '').trim();
  if (!clean) return 0;
  return clean.split(/\s+/).filter(Boolean).length;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ==============================================================================
// ROBUST MARKDOWN RENDERER (Headings, Lists, Checkboxes, Code, Tables, Quotes)
// ==============================================================================
export function renderMarkdownToHTML(md) {
  if (!md || !md.trim()) {
    return `<div class="td-empty-preview">Empieza a escribir o activa <strong>🎙️ Dictar</strong> para ver tu documento con formato aquí...</div>`;
  }

  const codeBlocks = [];
  let src = md.replace(/\r\n/g, '\n');

  // Extract fenced code blocks first so inner syntax isn't altered
  src = src.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    const langTag = lang ? `<span class="td-code-lang">${escapeHtml(lang)}</span>` : '';
    codeBlocks.push(`<pre class="td-code-block">${langTag}<code>${escapeHtml(code.replace(/\n$/, ''))}</code></pre>`);
    return `@@CODEBLOCK_${idx}@@`;
  });

  const formatInline = (text) => {
    let out = escapeHtml(text);
    // Inline code
    out = out.replace(/`([^`]+)`/g, '<code class="td-inline-code">$1</code>');
    // Images ![alt](url)
    out = out.replace(/!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g, '<img src="$2" alt="$1" class="td-md-img" />');
    // Links [text](url)
    out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    // Bold + Italic
    out = out.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    // Bold
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    // Strikethrough
    out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    // Italic
    out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    out = out.replace(/(^|\s)_([^_]+)_(?=\s|$|[.,;:!?])/g, '$1<em>$2</em>');
    // Highlight ==text==
    out = out.replace(/==([^=]+)==/g, '<mark>$1</mark>');
    return out;
  };

  const lines = src.split('\n');
  const html = [];
  let i = 0;
  let taskIdx = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block placeholder
    const cbMatch = trimmed.match(/^@@CODEBLOCK_(\d+)@@$/);
    if (cbMatch) {
      html.push(codeBlocks[parseInt(cbMatch[1], 10)]);
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      html.push('<hr />');
      i++;
      continue;
    }

    // Headings
    const hMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      html.push(`<h${level}>${formatInline(hMatch[2].trim())}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(trimmed)) {
      const quoteLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      html.push(`<blockquote>${quoteLines.map(l => `<p>${formatInline(l)}</p>`).join('')}</blockquote>`);
      continue;
    }

    // Markdown Table
    if (trimmed.includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[i + 1])) {
      const parseRow = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const headers = parseRow(line);
      i += 2;
      const bodyRows = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        bodyRows.push(parseRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map(h => `<th>${formatInline(h)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${bodyRows.map(row => `<tr>${headers.map((_, idx) => `<td>${formatInline(row[idx] || '')}</td>`).join('')}</tr>`).join('')}</tbody>`;
      html.push(`<div class="td-table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Unordered list / Task checklist
    if (/^\s*[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const rawItem = lines[i].replace(/^\s*[-*+]\s+/, '');
        const chk = rawItem.match(/^\[( |x|X)\]\s*(.*)$/);
        if (chk) {
          const checked = chk[1].toLowerCase() === 'x';
          const currentTaskIdx = taskIdx++;
          items.push(
            `<li class="td-task-item ${checked ? 'is-done' : ''}">` +
              `<label><input type="checkbox" class="td-task-chk" data-task-idx="${currentTaskIdx}" ${checked ? 'checked' : ''} /> ` +
              `<span>${formatInline(chk[2])}</span></label>` +
            `</li>`
          );
        } else {
          items.push(`<li>${formatInline(rawItem)}</li>`);
        }
        i++;
      }
      html.push(`<ul class="td-md-list">${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const rawItem = lines[i].replace(/^\s*\d+\.\s+/, '');
        items.push(`<li>${formatInline(rawItem)}</li>`);
        i++;
      }
      html.push(`<ol class="td-md-list">${items.join('')}</ol>`);
      continue;
    }

    // Paragraph (join consecutive plain lines)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,6}\s+|>\s?|\s*[-*+]\s+|\s*\d+\.\s+|@@CODEBLOCK_\d+@@$|(-{3,}|\*{3,}|_{3,})$)/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    html.push(`<p>${paraLines.map(formatInline).join('<br />')}</p>`);
  }

  return html.join('\n');
}

// ==============================================================================
// 1. ENTRY CARD (PLACED RIGHT BELOW "BANCO DE IDEAS" IN #backlog)
// ==============================================================================
export function renderTypeDownEntryCardHTML() {
  const docs = getTypeDownDocs();
  const totalDocs = docs.length;
  const totalWords = docs.reduce((acc, d) => acc + countWords(d.content), 0);

  return `
    <div class="keep-entry-card typedown-entry-card" id="typedown-entry-card">
      <div class="keep-entry-left">
        <div class="keep-entry-icon-box typedown-icon-box">✍️</div>
        <div class="keep-entry-info">
          <div class="keep-entry-meta-row">
            <span class="keep-entry-stat-pill">${totalDocs} ${totalDocs === 1 ? 'Doc' : 'Docs'}</span>
            <span class="typedown-words-pill">${totalWords} palabras</span>
            <span class="typedown-voice-pill">🎙️ Voz</span>
          </div>
          <h3 class="keep-entry-title">TypeDown</h3>
        </div>
      </div>
      <div class="keep-entry-right">
        <a href="#typedown" class="btn-open-keep-backpage btn-open-typedown">
          Abrir ${qzIcon('arrowRight', 14)}
        </a>
      </div>
    </div>
  `;
}

// ==============================================================================
// 2. DEDICATED TYPEDOWN STUDIO WORKSPACE (#typedown)
// ==============================================================================
export function renderTypeDownStudioHTML() {
  const docs = getTypeDownDocs();
  const activeId = getActiveDocId(docs);
  const activeDoc = docs.find(d => d.id === activeId) || docs[0];
  const savedMode = localStorage.getItem(MODE_KEY) || 'raw';
  const savedLang = localStorage.getItem(LANG_KEY) || 'es-PE';
  const speechSupported = typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const docsListHtml = docs.map(d => {
    const words = countWords(d.content);
    const isAct = d.id === activeDoc.id;
    const dateLabel = d.updatedAt ? new Date(d.updatedAt).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }) : '';
    return `
      <div class="td-doc-item ${isAct ? 'is-active' : ''}" data-doc-id="${escapeHtml(d.id)}">
        <div class="td-doc-item-main">
          <div class="td-doc-item-title">${escapeHtml(d.title || 'Sin título')}</div>
          <div class="td-doc-item-meta">${words} pal. ${dateLabel ? '· ' + dateLabel : ''}</div>
        </div>
        ${docs.length > 1 ? `<button type="button" class="td-doc-del-btn" data-del-id="${escapeHtml(d.id)}" title="Eliminar documento">✕</button>` : ''}
      </div>
    `;
  }).join('');

  return `
    <div class="td-studio-shell mode-${savedMode}" id="td-studio-shell">
      <!-- Sidebar: Document Library -->
      <aside class="td-sidebar" id="td-sidebar">
        <div class="td-sidebar-header">
          <span class="td-sidebar-label">DOCUMENTOS .MD</span>
          <button type="button" id="td-new-doc-btn" class="td-new-doc-btn" title="Nuevo documento">+ Nuevo</button>
        </div>
        <div class="td-sidebar-search">
          <input type="text" id="td-search-input" class="td-search-input" placeholder="Buscar documento..." />
        </div>
        <div class="td-docs-list" id="td-docs-list">
          ${docsListHtml}
        </div>
        <div class="td-sidebar-footer">
          <a href="#backlog" class="td-back-link">← Volver a Backlog</a>
        </div>
      </aside>

      <!-- Main Editor & Preview Canvas -->
      <div class="td-main">
        <!-- Top Studio Bar -->
        <div class="td-topbar">
          <div class="td-topbar-left">
            <button type="button" id="td-toggle-sidebar" class="td-icon-btn" title="Mostrar/ocultar documentos">☰</button>
            <input type="text" id="td-title-input" class="td-title-input" value="${escapeHtml(activeDoc.title || '')}" placeholder="Título del documento..." />
          </div>

          <div class="td-topbar-right">
            <!-- Mode Switcher: Normal (Raw MD) / Dividido / Formato -->
            <div class="td-mode-switch" role="tablist" aria-label="Modo de vista Markdown">
              <button type="button" class="td-mode-btn ${savedMode === 'raw' ? 'active' : ''}" data-td-mode="raw" title="Escritura Markdown normal (Ctrl+E)">Normal</button>
              <button type="button" class="td-mode-btn td-split-only ${savedMode === 'split' ? 'active' : ''}" data-td-mode="split" title="Markdown + Formato en paralelo">Dividido</button>
              <button type="button" class="td-mode-btn ${savedMode === 'preview' ? 'active' : ''}" data-td-mode="preview" title="Vista renderizada con formato (Ctrl+E)">Formato</button>
            </div>

            <!-- Voice Transcription Controls -->
            <div class="td-voice-group">
              <select id="td-speech-lang" class="td-lang-select" title="Idioma de dictado">
                <option value="es-PE" ${savedLang === 'es-PE' ? 'selected' : ''}>ES</option>
                <option value="en-US" ${savedLang === 'en-US' ? 'selected' : ''}>EN</option>
              </select>
              <button type="button" id="td-voice-btn" class="td-voice-btn ${speechSupported ? '' : 'is-unsupported'}" title="${speechSupported ? 'Transcribir voz a texto en tiempo real' : 'Dictado disponible en Chrome, Edge y Safari sobre HTTPS'}">
                <span class="td-voice-dot"></span>
                <span id="td-voice-label">🎙️ Dictar</span>
              </button>
            </div>

            <button type="button" id="td-copy-btn" class="td-icon-btn" title="Copiar Markdown">📋</button>
            <button type="button" id="td-export-btn" class="td-icon-btn" title="Descargar archivo .md">⬇️</button>
          </div>
        </div>

        <!-- Live Voice Interim Banner (hidden unless recording) -->
        <div class="td-voice-live-bar" id="td-voice-live-bar" style="display:none;">
          <span class="td-voice-pulse"></span>
          <span class="td-voice-live-text" id="td-voice-live-text">Escuchando... habla con naturalidad (di "nuevo párrafo" o "salto de línea").</span>
          <button type="button" id="td-voice-stop-inline" class="td-voice-stop-inline">Detener</button>
        </div>

        <!-- Markdown Formatting Ribbon (visible in Normal & Split modes) -->
        <div class="td-format-bar" id="td-format-bar">
          <button type="button" class="td-fmt-btn" data-md-action="h1" title="Título 1">H1</button>
          <button type="button" class="td-fmt-btn" data-md-action="h2" title="Título 2">H2</button>
          <button type="button" class="td-fmt-btn" data-md-action="h3" title="Título 3">H3</button>
          <span class="td-fmt-sep"></span>
          <button type="button" class="td-fmt-btn" data-md-action="bold" title="Negrita (Ctrl+B)"><strong>B</strong></button>
          <button type="button" class="td-fmt-btn" data-md-action="italic" title="Cursiva (Ctrl+I)"><em>I</em></button>
          <button type="button" class="td-fmt-btn" data-md-action="strike" title="Tachado"><s>S</s></button>
          <button type="button" class="td-fmt-btn" data-md-action="code" title="Código en línea">&lt;/&gt;</button>
          <span class="td-fmt-sep"></span>
          <button type="button" class="td-fmt-btn" data-md-action="ul" title="Lista">• Lista</button>
          <button type="button" class="td-fmt-btn" data-md-action="check" title="Checklist">☑ Check</button>
          <button type="button" class="td-fmt-btn" data-md-action="quote" title="Cita">❝ Cita</button>
          <button type="button" class="td-fmt-btn" data-md-action="codeblock" title="Bloque de código">{ }</button>
          <button type="button" class="td-fmt-btn" data-md-action="table" title="Insertar tabla">⊞ Tabla</button>
          <button type="button" class="td-fmt-btn" data-md-action="hr" title="Separador">—</button>
        </div>

        <!-- Editor & Preview Panes -->
        <div class="td-workspace-panes">
          <div class="td-pane td-pane-raw">
            <textarea
              id="td-textarea"
              class="td-textarea"
              spellcheck="true"
              placeholder="# Empieza a escribir en Markdown o pulsa 🎙️ Dictar..."
            >${escapeHtml(activeDoc.content || '')}</textarea>
          </div>
          <div class="td-pane td-pane-preview">
            <article id="td-preview" class="td-preview-body">
              ${renderMarkdownToHTML(activeDoc.content || '')}
            </article>
          </div>
        </div>

        <!-- Bottom Status Bar -->
        <div class="td-statusbar">
          <div class="td-status-left">
            <span id="td-word-count">${countWords(activeDoc.content)} palabras</span>
            <span>·</span>
            <span id="td-char-count">${(activeDoc.content || '').length} caracteres</span>
            <span>·</span>
            <span id="td-read-time">~${Math.max(1, Math.ceil(countWords(activeDoc.content) / 200))} min lectura</span>
          </div>
          <div class="td-status-right">
            <span id="td-save-status" class="td-save-status">Sincronizado</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ==============================================================================
// 3. INTERACTIVE EVENTS (EDITOR, MODE TOGGLE, CHECKBOXES, VOICE TRANSCRIPTION)
// ==============================================================================
export function stopTypeDownSpeech() {
  _userStoppedRecording = true;
  _isRecording = false;
  if (_recognition) {
    try { _recognition.stop(); } catch (_) {}
    _recognition = null;
  }
}

export function setupTypeDownStudioEvents(container) {
  stopTypeDownSpeech();

  const shell = container.querySelector('#td-studio-shell');
  const sidebar = container.querySelector('#td-sidebar');
  const docsListEl = container.querySelector('#td-docs-list');
  const searchInput = container.querySelector('#td-search-input');
  const titleInput = container.querySelector('#td-title-input');
  const textarea = container.querySelector('#td-textarea');
  const previewEl = container.querySelector('#td-preview');
  const wordCountEl = container.querySelector('#td-word-count');
  const charCountEl = container.querySelector('#td-char-count');
  const readTimeEl = container.querySelector('#td-read-time');
  const saveStatusEl = container.querySelector('#td-save-status');
  const voiceBtn = container.querySelector('#td-voice-btn');
  const voiceLabel = container.querySelector('#td-voice-label');
  const voiceLiveBar = container.querySelector('#td-voice-live-bar');
  const voiceLiveText = container.querySelector('#td-voice-live-text');
  const langSelect = container.querySelector('#td-speech-lang');

  if (!shell || !textarea || !previewEl) return;

  let docs = getTypeDownDocs();
  let activeId = getActiveDocId(docs);
  let saveTimer = null;

  const getActiveDoc = () => docs.find(d => d.id === activeId) || docs[0];

  const updateMetrics = (text) => {
    const words = countWords(text);
    if (wordCountEl) wordCountEl.textContent = `${words} palabras`;
    if (charCountEl) charCountEl.textContent = `${(text || '').length} caracteres`;
    if (readTimeEl) readTimeEl.textContent = `~${Math.max(1, Math.ceil(words / 200))} min lectura`;
  };

  const renderDocsSidebar = () => {
    if (!docsListEl) return;
    const q = (searchInput?.value || '').trim().toLowerCase();
    const filtered = q
      ? docs.filter(d => (d.title || '').toLowerCase().includes(q) || (d.content || '').toLowerCase().includes(q))
      : docs;

    docsListEl.innerHTML = filtered.map(d => {
      const words = countWords(d.content);
      const isAct = d.id === activeId;
      const dateLabel = d.updatedAt ? new Date(d.updatedAt).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }) : '';
      return `
        <div class="td-doc-item ${isAct ? 'is-active' : ''}" data-doc-id="${escapeHtml(d.id)}">
          <div class="td-doc-item-main">
            <div class="td-doc-item-title">${escapeHtml(d.title || 'Sin título')}</div>
            <div class="td-doc-item-meta">${words} pal. ${dateLabel ? '· ' + dateLabel : ''}</div>
          </div>
          ${docs.length > 1 ? `<button type="button" class="td-doc-del-btn" data-del-id="${escapeHtml(d.id)}" title="Eliminar documento">✕</button>` : ''}
        </div>
      `;
    }).join('') || `<div class="td-docs-empty">Sin coincidencias</div>`;
  };

  const loadDocIntoEditor = (id) => {
    const found = docs.find(d => d.id === id);
    if (!found) return;
    activeId = found.id;
    localStorage.setItem(ACTIVE_DOC_KEY, activeId);
    if (titleInput) titleInput.value = found.title || '';
    textarea.value = found.content || '';
    previewEl.innerHTML = renderMarkdownToHTML(textarea.value);
    updateMetrics(textarea.value);
    renderDocsSidebar();
    sidebar?.classList.remove('is-open');
  };

  const persistCurrentDoc = (immediate = false) => {
    const doc = getActiveDoc();
    if (!doc) return;
    doc.title = (titleInput?.value || '').trim() || 'Sin título';
    doc.content = textarea.value;
    doc.updatedAt = new Date().toISOString();
    if (saveStatusEl) saveStatusEl.textContent = 'Guardando...';

    const commit = () => {
      saveTypeDownDocs(docs, true);
      renderDocsSidebar();
      if (saveStatusEl) saveStatusEl.textContent = 'Sincronizado ✓';
    };

    clearTimeout(saveTimer);
    if (immediate) {
      commit();
    } else {
      saveTimer = setTimeout(commit, 350);
    }
  };

  const setViewMode = (mode) => {
    const valid = ['raw', 'split', 'preview'].includes(mode) ? mode : 'raw';
    shell.classList.remove('mode-raw', 'mode-split', 'mode-preview');
    shell.classList.add(`mode-${valid}`);
    localStorage.setItem(MODE_KEY, valid);
    container.querySelectorAll('.td-mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tdMode === valid);
    });
    if (valid !== 'raw') {
      previewEl.innerHTML = renderMarkdownToHTML(textarea.value);
    } else {
      textarea.focus();
    }
  };

  // Mode buttons
  container.querySelectorAll('.td-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => setViewMode(btn.dataset.tdMode));
  });

  // Sidebar toggle (mobile/tablet)
  container.querySelector('#td-toggle-sidebar')?.addEventListener('click', () => {
    sidebar?.classList.toggle('is-open');
  });

  // Search docs
  searchInput?.addEventListener('input', renderDocsSidebar);

  // Select / delete doc
  docsListEl?.addEventListener('click', (e) => {
    const delBtn = e.target.closest('.td-doc-del-btn');
    if (delBtn) {
      e.stopPropagation();
      const delId = delBtn.dataset.delId;
      if (docs.length <= 1) return;
      docs = docs.filter(d => d.id !== delId);
      if (activeId === delId) activeId = docs[0].id;
      saveTypeDownDocs(docs, true);
      loadDocIntoEditor(activeId);
      return;
    }
    const item = e.target.closest('.td-doc-item');
    if (item && item.dataset.docId) {
      loadDocIntoEditor(item.dataset.docId);
    }
  });

  // New doc
  container.querySelector('#td-new-doc-btn')?.addEventListener('click', () => {
    const newDoc = {
      id: uid(),
      title: `Nota ${docs.length + 1}`,
      content: `# Nota ${docs.length + 1}\n\n`,
      updatedAt: new Date().toISOString()
    };
    docs.unshift(newDoc);
    saveTypeDownDocs(docs, true);
    loadDocIntoEditor(newDoc.id);
    setViewMode('raw');
    titleInput?.focus();
    titleInput?.select();
  });

  // Live editing
  titleInput?.addEventListener('input', () => persistCurrentDoc(false));

  textarea.addEventListener('input', () => {
    const val = textarea.value;
    updateMetrics(val);
    if (!shell.classList.contains('mode-raw')) {
      previewEl.innerHTML = renderMarkdownToHTML(val);
    }
    persistCurrentDoc(false);
  });

  // Interactive checkboxes in Formatted Preview sync back to Markdown source!
  previewEl.addEventListener('change', (e) => {
    const chk = e.target.closest('.td-task-chk');
    if (!chk) return;
    const targetIdx = parseInt(chk.dataset.taskIdx, 10);
    let idx = 0;
    textarea.value = textarea.value.replace(/^(\s*[-*+]\s+\[)( |x|X)(\])/gm, (m, p1, p2, p3) => {
      if (idx++ === targetIdx) {
        return `${p1}${chk.checked ? 'x' : ' '}${p3}`;
      }
      return m;
    });
    chk.closest('.td-task-item')?.classList.toggle('is-done', chk.checked);
    persistCurrentDoc(true);
  });

  // Insert helper for Markdown formatting & Voice transcription
  const insertAtCursor = (before, after = '', placeholder = '') => {
    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;
    const selected = textarea.value.slice(start, end) || placeholder;
    const replacement = `${before}${selected}${after}`;
    textarea.value = textarea.value.slice(0, start) + replacement + textarea.value.slice(end);
    const cursorPos = start + before.length + selected.length;
    textarea.focus();
    textarea.setSelectionRange(start + before.length, cursorPos);
    updateMetrics(textarea.value);
    if (!shell.classList.contains('mode-raw')) {
      previewEl.innerHTML = renderMarkdownToHTML(textarea.value);
    }
    persistCurrentDoc(false);
  };

  // Formatting ribbon actions
  container.querySelectorAll('.td-fmt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.mdAction;
      if (shell.classList.contains('mode-preview')) setViewMode('raw');
      switch (act) {
        case 'h1': insertAtCursor('\n# ', '', 'Título principal'); break;
        case 'h2': insertAtCursor('\n## ', '', 'Subtítulo'); break;
        case 'h3': insertAtCursor('\n### ', '', 'Sección'); break;
        case 'bold': insertAtCursor('**', '**', 'texto en negrita'); break;
        case 'italic': insertAtCursor('*', '*', 'texto en cursiva'); break;
        case 'strike': insertAtCursor('~~', '~~', 'texto tachado'); break;
        case 'code': insertAtCursor('`', '`', 'código'); break;
        case 'ul': insertAtCursor('\n- ', '', 'Elemento'); break;
        case 'check': insertAtCursor('\n- [ ] ', '', 'Tarea pendiente'); break;
        case 'quote': insertAtCursor('\n> ', '', 'Cita o nota clave'); break;
        case 'codeblock': insertAtCursor('\n```markdown\n', '\n```\n', 'bloque de código'); break;
        case 'table': insertAtCursor('\n| Columna 1 | Columna 2 |\n| :--- | :--- |\n| Dato A | Dato B |\n', ''); break;
        case 'hr': insertAtCursor('\n\n---\n\n', ''); break;
      }
    });
  });

  // Keyboard shortcuts (Tab indent, Ctrl+B, Ctrl+I, Ctrl+E toggle Normal/Formato)
  textarea.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      insertAtCursor('  ', '');
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      insertAtCursor('**', '**', 'texto');
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      insertAtCursor('*', '*', 'texto');
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'e') {
      e.preventDefault();
      setViewMode(shell.classList.contains('mode-preview') ? 'raw' : 'preview');
    }
  });

  // Copy .md
  container.querySelector('#td-copy-btn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(textarea.value);
      if (saveStatusEl) {
        saveStatusEl.textContent = 'Markdown copiado ✓';
        setTimeout(() => { if (saveStatusEl) saveStatusEl.textContent = 'Sincronizado ✓'; }, 1800);
      }
    } catch (_) {}
  });

  // Export .md file
  container.querySelector('#td-export-btn')?.addEventListener('click', () => {
    const doc = getActiveDoc();
    const safeName = (doc?.title || 'documento').toLowerCase().replace(/[^a-z0-9áéíóúñ_-]+/gi, '-').replace(/^-|-$/g, '') || 'documento';
    const blob = new Blob([textarea.value], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeName}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // ============================================================================
  // LIVE VOICE TRANSCRIPTION (WEB SPEECH API — NATIVE ON HTTPS / FIREBASE HOSTING)
  // ============================================================================
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

  const setVoiceUi = (recording, statusMsg = '') => {
    voiceBtn?.classList.toggle('is-recording', recording);
    if (voiceLabel) voiceLabel.textContent = recording ? '⏹ Detener' : '🎙️ Dictar';
    if (voiceLiveBar) voiceLiveBar.style.display = recording ? 'flex' : 'none';
    if (voiceLiveText && statusMsg) voiceLiveText.textContent = statusMsg;
  };

  const applyVoiceCommands = (spoken) => {
    return spoken
      .replace(/\bnuevo párrafo\b/gi, '\n\n')
      .replace(/\bsalto de línea\b/gi, '\n')
      .replace(/\bpunto y aparte\b/gi, '.\n\n')
      .replace(/\bcoma\b/gi, ',');
  };

  const appendDictatedText = (rawText) => {
    const text = applyVoiceCommands(rawText.trim());
    if (!text) return;
    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;
    const before = textarea.value.slice(0, start);
    const after = textarea.value.slice(end);
    const needsSpace = before.length > 0 && !/[\s\n]$/.test(before) && !/^[.,;:!?\n]/.test(text);
    const inserted = (needsSpace ? ' ' : '') + text;
    textarea.value = before + inserted + after;
    const nextPos = before.length + inserted.length;
    textarea.setSelectionRange(nextPos, nextPos);
    updateMetrics(textarea.value);
    if (!shell.classList.contains('mode-raw')) {
      previewEl.innerHTML = renderMarkdownToHTML(textarea.value);
    }
    persistCurrentDoc(false);
  };

  const startVoice = () => {
    if (!SpeechRec) {
      alert('Tu navegador actual no soporta Web Speech API. Usa Chrome, Edge o Safari sobre HTTPS (qzhub.web.app).');
      return;
    }
    _userStoppedRecording = false;
    _isRecording = true;

    const rec = new SpeechRec();
    rec.lang = langSelect?.value || 'es-PE';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      setVoiceUi(true, 'Escuchando... habla con naturalidad (di "nuevo párrafo" o "salto de línea").');
    };

    rec.onresult = (event) => {
      let interim = '';
      let finalChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const txt = res[0]?.transcript || '';
        if (res.isFinal) {
          finalChunk += txt + ' ';
        } else {
          interim += txt;
        }
      }
      if (finalChunk.trim()) {
        appendDictatedText(finalChunk);
      }
      if (voiceLiveText) {
        voiceLiveText.textContent = interim.trim()
          ? `🎙️ ${interim.trim()}`
          : 'Escuchando... sigue hablando o pulsa Detener.';
      }
    };

    rec.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        _userStoppedRecording = true;
        _isRecording = false;
        setVoiceUi(false);
        if (saveStatusEl) saveStatusEl.textContent = 'Permiso de micrófono denegado';
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        if (voiceLiveText) voiceLiveText.textContent = `Aviso de voz: ${event.error}`;
      }
    };

    rec.onend = () => {
      if (_isRecording && !_userStoppedRecording) {
        // Seamless auto-resume after silence pauses
        try { rec.start(); } catch (_) { _isRecording = false; setVoiceUi(false); }
      } else {
        _isRecording = false;
        setVoiceUi(false);
      }
    };

    _recognition = rec;
    try {
      rec.start();
    } catch (_) {
      _isRecording = false;
      setVoiceUi(false);
    }
  };

  voiceBtn?.addEventListener('click', () => {
    if (_isRecording) {
      stopTypeDownSpeech();
      setVoiceUi(false);
    } else {
      startVoice();
    }
  });

  container.querySelector('#td-voice-stop-inline')?.addEventListener('click', () => {
    stopTypeDownSpeech();
    setVoiceUi(false);
  });

  langSelect?.addEventListener('change', () => {
    localStorage.setItem(LANG_KEY, langSelect.value);
    if (_isRecording) {
      stopTypeDownSpeech();
      setTimeout(startVoice, 150);
    }
  });

  // Auto-stop mic if user navigates away from #typedown
  const onLeaveCleanup = () => {
    if (!window.location.hash.includes('typedown')) {
      stopTypeDownSpeech();
      window.removeEventListener('hashchange', onLeaveCleanup);
    }
  };
  window.addEventListener('hashchange', onLeaveCleanup);
}
