
function processLocalSsotQuery(query) {
  const q = (query || '').toLowerCase().trim();
  
  if (q.includes('hola') || q.includes('buenos') || q.includes('saludos') || q === 'hi') {
    return `¡Hola Jose Angel! 👋 Estoy listo para asistirte en la orquestación operativa de **QZ-Hub**.\n\nPuedes consultarme sobre:\n- 🎯 **Metas y Brecha de Caja al 31 de Agosto**\n- 📊 **Ratios y llamadas de Royal Prestige**\n- ☄️ **Licencias y ganancias de QUARZ / ZentryOS**\n- 📸 **Capturas de pantalla o comandos en tu PC**\n\n*(Para activar respuestas avanzadas con Gemini 2.5 y tus créditos de GCP, asegúrate de ingresar tu API Key en **⚙️ Config GCP**)*.`;
  }
  
  if (q.includes('meta') || q.includes('financier') || q.includes('caja') || q.includes('agosto')) {
    return `### 🎯 Estado de Metas Financieras (Al 31 de Agosto)\n- **Meta Total de Facturación:** S/ 4,000.00 PEN\n- **Caja Actual en Cuenta:** S/ 770.00 PEN\n- **Brecha Restante a Generar:** **S/ 3,230.00 PEN**\n- **Estrategia Combinada:**\n  - Royal Prestige (3 ventas estimadas = S/ 3,031.77)\n  - Quarz / ZentryOS (1 despliegue de licencia = S/ 1,906.78 ganancia neta personal).`;
  }

  if (q.includes('royal') || q.includes('llamada') || q.includes('demo') || q.includes('embudo')) {
    return `### 📊 Embudo Operativo Royal Prestige (SIM: 933709385)\n- **Franja Horaria:** 12:00 PM a 02:00 PM (Ininterrumpida)\n- **Volumen Objetivo:** 40 llamadas frías diarias\n- **Ratio de Conversión:** 20 llamadas conversadas = 1 Demo agendada\n- **Ratio de Cierre:** 4 Demos realizadas = 1 Venta cerrada\n- **Comisión Promedio por Venta:** S/ 1,010.59 PEN.`;
  }

  if (q.includes('quarz') || q.includes('zentry') || q.includes('licencia')) {
    return `### ☄️ Modelo de Negocio QUARZ Group / ZentryOS\n- **Precio por Despliegue de Licencia:** $1,000 USD (S/ 3,177.97 aprox.)\n- **Distribución de Ganancia:**\n  - **60% Personal (Jose Angel):** S/ 1,906.78 PEN\n  - **40% Caja Empresa (QUARZ):** S/ 1,271.19 PEN.`;
  }

  if (q.includes('rutina') || q.includes('biohack') || q.includes('ayuno') || q.includes('yerbatero')) {
    return `### 🥩 Protocolo Biológico y Rutina Diaria\n- **05:00 AM - 08:30 AM:** Levantamiento, luz solar, hidratación y foco profundo\n- **12:00 PM - 02:00 PM:** Bloque sagrado de prospección y llamadas comerciales\n- **Ayuno Autofágico:** Ciclo semanal de 48h con reabastecimiento carnívoro denso\n- **Abastecimiento Yerbateros:** Viernes 04:30 AM (Hígado, corazón, grasa y cortes limpios).`;
  }

  return `Entendido. He registrado tu consulta en esta sesión: **"${query}"**.\n\n*Nota:* Para que pueda generar análisis profundos, redactar documentos complejos y procesar prompts con **Google Cloud Vertex AI (Gemini 2.5)**, haz clic en el botón **⚙️ Config GCP** abajo y pega tu **Google Cloud API Key**.`;
}

import { manifestMarkdown, circadianoMarkdown, metricasMarkdown, dispositivosData } from './herramientas-data.js';
import './style.css';
import './styles/merry-backpage.css';
import { mountMerryBackpage, unmountMerryBackpage } from './merry-backpage.js';
import './styles/divina-backpage.css';
import { mountDivinaBackpage, unmountDivinaBackpage } from './divina-backpage.js';
import { renderQuarzRemote } from './quarz-remote.js';
import { qzIcon } from './icons.js';
import { initNavExplorer } from './nav-explorer.js';
import db from './ssot-db.json';
import {
  renderProtocoloPreviewHTML,
  renderProtocolo30DiasFullPage,
  setupProtocoloEvents
} from './protocolo-30dias.js';
import { renderRepertorioView, repertorioState } from './repertorio-view.js';
import { renderRhizomeHome, resetRhizomeState, openRhizomePopup, closeRhizomePopup } from './rhizome-home.js';
import {
  renderKeepNotesHTML,
  setupKeepNotesEvents,
  renderKeepEntryCardHTML
} from './keep-notes.js';
import './styles/typedown-studio.css';
import {
  renderTypeDownEntryCardHTML,
  renderTypeDownStudioHTML,
  setupTypeDownStudioEvents
} from './typedown-studio.js';
import {
  renderSprinterCardHTML,
  setupSprinterEvents
} from './sprinter.js';
import {
  bootstrapFirestoreSync,
  pushToFirestoreDebounced,
  pushAllToFirestore,
  forceSyncNow,
  onSyncStatusChange,
  getSyncStatus,
  syncTasks,
  syncMIT,
  syncHabitTracker,
  syncProtocolsHistory,
  syncObjectives,
  syncTimeblock,
  syncTimeblockHistory,
  syncJournalHistory,
  sendRemoteTask,
  listenToRemoteTask,
  listenToRemoteTelemetry,
  listenToLatestScreenshot,
  listenToTerminalStream,
  sendRemoteStdin,
  killRemoteProcess,
  callVertexGemini,
  listenToActiveSession,
  listenToSessionList,
  switchRemoteSession,
  readRemoteArtifact
} from './firestore-sync.js';
import './styles/wt-icons.css';
import './styles/wt-nav.css';
import './styles/wt-copy.css';
import './styles/qz-motion.css';
 
// App State
const state = {
  activeView: 'backlog', // 'backlog', 'ideas', 'metrics', 'branding', 'doc'
  activeDocPath: '',
  collapsedFolders: {
    '01-vision-y-producto': false,
    '02-arquitectura-tecnica': false,
    '03-marketing-y-ventas': false,
    '04-operaciones-y-roadmap': false,
    '05-mesa-de-trabajo': false
  },
  filters: {
    vertical: 'all',
    priority: 'all',
    status: 'all'
  },
  tasks: [],
  currentEditingTask: null,
  // Espacio Personal state
  personalDate: getLocalDateString(),
  timeblockViewMode: false, // false = normal (content visible), true = VIEW (blocks/hours only)
  chatMessages: [],
  pendingSuggestions: null,
  calendarEvents: [],
  calendarConnected: !!localStorage.getItem('gcal_access_token') || !!localStorage.getItem('gcal_gas_url')
};

// Local Date Helper (prevents UTC timezone offset day-shift bugs in Peru / LatAm)
function getLocalDateString(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Initialize Tasks from LocalStorage or DB
function initTasks() {
  const stored = localStorage.getItem('zentry_tasks');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      state.tasks = (Array.isArray(parsed) && parsed.length > 0) ? parsed : JSON.parse(JSON.stringify(db.tasks));
    } catch (e) {
      state.tasks = JSON.parse(JSON.stringify(db.tasks));
    }
  } else {
    state.tasks = JSON.parse(JSON.stringify(db.tasks));
    localStorage.setItem('zentry_tasks', JSON.stringify(state.tasks));
  }
}

initTasks();

// --- Storage & Data Helpers for Backlog widgets ---
// ==============================================================================
// QZ HUB MULTI-DEVICE REALTIME SYNC ENGINE (GOOGLE CLOUD FIRESTORE)
// ==============================================================================

// Wrapper: replaces old pushCloudDataDebounced
function pushCloudDataDebounced() {
  pushToFirestoreDebounced(state.tasks);
}

// Bootstrap Firestore on load (pull -> merge -> push -> listen)
bootstrapFirestoreSync(state.tasks, (cloudData) => {
  if (!cloudData) return;

  // Re-hydrate state from cloud updates received from other devices
  if (Array.isArray(cloudData.tasks) && cloudData.tasks.length > 0) {
    state.tasks = cloudData.tasks;
    localStorage.setItem('zentry_tasks', JSON.stringify(cloudData.tasks));
  }

  // Avoid interrupting user typing
  const isUserTyping = document.activeElement && 
    (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA');
  if (isUserTyping) return;

  // Trigger smooth re-render on whichever view is active
  if (state.activeView && state.activeView.startsWith('backlog')) {
    if (typeof renderers !== 'undefined' && renderers.backlog) renderers.backlog();
  } else if (state.activeView === 'journal' && typeof renderers !== 'undefined' && renderers.journal) {
    renderers.journal();
  } else if (typeof renderers !== 'undefined' && renderers[state.activeView]) {
    renderers[state.activeView]();
  }
});

// Puente bidireccional: Conectar recordatorios de Google Keep con Tablero Personal y Calendario
// Exponer sincronizaciones para Sprinter
window.syncHabitTracker = syncHabitTracker;
window.syncTimeblock = syncTimeblock;
window.refreshHabitTrackerUI = () => {
  const trackerEl = document.querySelector('.backlog-tracker-card');
  if (trackerEl) {
    const freshData = getHabitTrackerData();
    const temp = document.createElement('div');
    temp.innerHTML = renderHabitTrackerHTML(freshData);
    const newWidget = temp.firstElementChild;
    trackerEl.replaceWith(newWidget);
    setupHabitTrackerEvents(document.getElementById('workspace-content'));
  }
};

window.syncKeepReminderToPersonal = (note) => {
  if (!note || !note.reminder || !note.reminder.date) return;
  const taskId = `KEEP-${note.id}`;
  const existingIdx = state.tasks.findIndex(t => t.id === taskId || t.keepNoteId === note.id);
  const cleanTitle = (note.title || 'Recordatorio Keep').replace(/\s*\(\d+\)$/, '').trim();
  const taskDesc = cleanTitle + (note.body ? ` - ${note.body.slice(0, 100)}` : '');
  
  const reminderTask = {
    id: taskId,
    keepNoteId: note.id,
    description: taskDesc,
    actionType: 'Personal',
    timeblockMode: 'personal',
    assignee: 'Jose Angel',
    status: note.isArchived || note.isTrash ? 'done' : 'in_progress',
    priority: 'Alta',
    deadline: {
      date: note.reminder.date,
      time: note.reminder.time || '09:00',
      duration: 30
    },
    reminder: {
      enabled: true,
      time: note.reminder.time || '09:00'
    },
    origin: 'Google Keep (Recordatorio)'
  };

  if (existingIdx >= 0) {
    state.tasks[existingIdx] = { ...state.tasks[existingIdx], ...reminderTask };
  } else {
    state.tasks.push(reminderTask);
  }
  localStorage.setItem('zentry_tasks', JSON.stringify(state.tasks));

  // Actualizar Timeblocking del día del recordatorio
  const tbData = getTimeblockData(note.reminder.date);
  const timeKey = note.reminder.time || '09:00';
  if (!tbData[timeKey] || tbData[timeKey].source === 'keep') {
    tbData[timeKey] = {
      text: `[Keep] ${cleanTitle}`,
      details: note.body || '',
      source: 'keep',
      completed: false
    };
    saveTimeblockData(note.reminder.date, tbData);
  }

  // Notificar actualización de calendario/kanban si estamos en personal
  if (state.backlogMode === 'personal') {
    renderBacklogCalendar();
    renderKanbanCards();
  }
};

window.removeKeepReminderFromPersonal = (noteId) => {
  const taskId = `KEEP-${noteId}`;
  state.tasks = state.tasks.filter(t => t.id !== taskId && t.keepNoteId !== noteId);
  localStorage.setItem('zentry_tasks', JSON.stringify(state.tasks));
  if (state.backlogMode === 'personal') {
    renderBacklogCalendar();
    renderKanbanCards();
  }
};

// Setup GCP Sync Status UI (Badges + Modal)
function initSyncUI() {
  const sidebarBtn = document.getElementById('sidebar-sync-btn');
  const sidebarText = document.getElementById('sidebar-sync-text');
  const sidebarDot = document.getElementById('sidebar-sync-dot');
  const mobileBtn = document.getElementById('mobile-sync-btn');
  const mobileText = document.getElementById('mobile-sync-text');
  const mobileDot = document.getElementById('mobile-sync-dot');
  
  const modal = document.getElementById('gcp-sync-modal');
  const modalClose = document.getElementById('gcp-sync-modal-close');
  const modalDot = document.getElementById('modal-sync-dot');
  const modalTitle = document.getElementById('modal-sync-title');
  const modalSubtitle = document.getElementById('modal-sync-subtitle');
  const modalTime = document.getElementById('modal-sync-last-time');
  const btnForce = document.getElementById('btn-force-sync');

  function updateUI(status) {
    if (!status) return;
    const isSynced = status.state === 'synced';
    const isSyncing = status.state === 'syncing';
    const isOffline = status.state === 'offline';
    const isError = status.state === 'error';

    let dotClass = 'sync-indicator-dot';
    if (isSyncing) dotClass += ' syncing';
    else if (isOffline) dotClass += ' offline';
    else if (isError) dotClass += ' error';

    if (sidebarDot) sidebarDot.className = dotClass;
    if (mobileDot) mobileDot.className = dotClass;
    if (modalDot) modalDot.className = `modal-sync-dot ${dotClass}`;

    if (sidebarText) {
      if (isSynced) sidebarText.textContent = '☁️ Sincronizado';
      else if (isSyncing) sidebarText.textContent = '🔄 Guardando...';
      else if (isOffline) sidebarText.textContent = '⚠️ Modo Local';
      else if (isError) sidebarText.textContent = '❌ Error de Sync';
      else sidebarText.textContent = '☁️ Conectando...';
    }

    if (mobileText) {
      if (isSynced) mobileText.textContent = 'Sync ✓';
      else if (isSyncing) mobileText.textContent = 'Sync...';
      else if (isOffline) mobileText.textContent = 'Offline';
      else if (isError) mobileText.textContent = 'Error';
      else mobileText.textContent = 'Sync';
    }

    if (modalTitle) {
      if (isSynced) modalTitle.textContent = 'Sincronizado en la nube';
      else if (isSyncing) modalTitle.textContent = 'Guardando cambios...';
      else if (isOffline) modalTitle.textContent = 'Modo Local (Desconectado)';
      else if (isError) modalTitle.textContent = 'Error de Sincronización';
      else modalTitle.textContent = 'Conectando...';
    }

    if (modalSubtitle) {
      modalSubtitle.textContent = status.message || 'Sincronización multi-dispositivo activa (PC ↔ Celular)';
    }

    if (modalTime) {
      modalTime.textContent = status.lastSyncTime 
        ? new Date(status.lastSyncTime).toLocaleTimeString() + ' (' + new Date(status.lastSyncTime).toLocaleDateString() + ')'
        : 'Recién conectado';
    }
  }

  onSyncStatusChange(updateUI);

  const openModal = () => { if (modal) modal.classList.add('active'); };
  const closeModal = () => { if (modal) modal.classList.remove('active'); };

  if (sidebarBtn) sidebarBtn.addEventListener('click', openModal);
  if (mobileBtn) mobileBtn.addEventListener('click', openModal);
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  if (btnForce) {
    btnForce.addEventListener('click', async () => {
      btnForce.disabled = true;
      btnForce.innerHTML = '<span>🔄</span> Sincronizando...';
      await forceSyncNow(state.tasks, (cloudData) => {
        if (cloudData && Array.isArray(cloudData.tasks)) {
          state.tasks = cloudData.tasks;
        }
        if (typeof renderers !== 'undefined' && renderers.backlog) {
          renderers.backlog();
        }
      });
      btnForce.innerHTML = '<span>✅</span> ¡Sincronizado!';
      setTimeout(() => {
        btnForce.disabled = false;
        btnForce.innerHTML = '<span>🔄</span> Sincronizar Ahora';
      }, 1800);
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSyncUI);
} else {
  initSyncUI();
}



function getMITStorageKey() {
  const mode = state.backlogMode || 'quarz';
  return `zentry_mit_${mode}`;
}

function getMITData() {
  const mode = state.backlogMode || 'quarz';
  const defaultMITMap = {
    quarz: [
      { text: 'Revisar gobernanza y estructura de Holding QUARZ Group', checked: false },
      { text: 'Aprobar flujo de caja y proyección financiera de Agosto', checked: false },
      { text: 'Validar arquitectura técnica en Google Cloud Firestore', checked: false }
    ],
    zentry: [
      { text: 'Diseñar barra de tiempo superpuesta (Timer UI Overlay) en Jetpack Compose', checked: false },
      { text: 'Implementar lógica de límites de tiempo dinámicos basados en ciclo circadiano', checked: false },
      { text: 'Finalizar Demo Venta Directa ZentryOS con factor WOW', checked: false }
    ],
    personal: [
      { text: 'Cumplir bloque de ayuno y protocolo circadiano de energía', checked: false },
      { text: 'Realizar caminata activa de 45 min + calistenia', checked: false },
      { text: 'Completar 40 llamadas breves Royal Prestige', checked: false }
    ],
    global: [
      { text: 'Sincronizar métricas clave de holding QUARZ y ZentryOS', checked: false },
      { text: 'Completar bloque diario de prospección y ventas', checked: false },
      { text: 'Supervisar arquitectura técnica y despliegues en producción', checked: false }
    ]
  };
  
  const key = getMITStorageKey();
  const stored = localStorage.getItem(key) || localStorage.getItem('zentry_mit');
  if (stored) {
    try { return JSON.parse(stored); } catch(e) { return defaultMITMap[mode] || defaultMITMap.quarz; }
  }
  return defaultMITMap[mode] || defaultMITMap.quarz;
}

function saveMITData(mit) {
  const mode = state.backlogMode || 'quarz';
  const key = getMITStorageKey();
  localStorage.setItem(key, JSON.stringify(mit));
  localStorage.setItem('zentry_mit', JSON.stringify(mit));
  syncMIT(mit, mode);
}

function getCorkboardObjectives() {
  const defaultObjs = [
    'Lanzar prototipo ZentryOS Kiosk Mode en Android.',
    'Completar guión comercial y cerrar primer cliente prospecto.',
    'Sincronizar base de conocimientos con todos los agentes de IA.'
  ];
  const stored = localStorage.getItem('zentry_objectives');
  if (stored) {
    try { return JSON.parse(stored); } catch(e) { return defaultObjs; }
  }
  return defaultObjs;
}

function saveCorkboardObjectives(objs) {
  localStorage.setItem('zentry_objectives', JSON.stringify(objs));
  syncObjectives(objs);
}

// --- Timeblock Data Helpers ---
function getTimeblockData(dateStr) {
  const key = `zentry_timeblock_${dateStr}`;
  const stored = localStorage.getItem(key);
  if (stored) {
    try { return JSON.parse(stored); } catch(e) { return {}; }
  }
  return {};
}

function saveTimeblockData(dateStr, data) {
  localStorage.setItem(`zentry_timeblock_${dateStr}`, JSON.stringify(data));
  syncTimeblock(dateStr, data);
}

// Cuadrantes / Bloques extendidos de Timeblocking (VIEW mode)
function getTimeblockQuadrants(dateStr) {
  const key = `zentry_quadrants_${dateStr}`;
  const stored = localStorage.getItem(key);
  if (stored) {
    try { return JSON.parse(stored); } catch(e) { return []; }
  }
  return [];
}

function saveTimeblockQuadrants(dateStr, quadrants) {
  localStorage.setItem(`zentry_quadrants_${dateStr}`, JSON.stringify(quadrants));
  // Sincronizar en timeblock global de la fecha para respaldo transparente en Firestore
  const tbData = getTimeblockData(dateStr);
  tbData._quadrants = quadrants;
  saveTimeblockData(dateStr, tbData);
}

function updateBrickInStorage(dateStr, timeStr, updates) {
  const data = getTimeblockData(dateStr);
  if (data && data[timeStr]) {
    Object.assign(data[timeStr], updates);
    saveTimeblockData(dateStr, data);
    
    const history = JSON.parse(localStorage.getItem('zentry_timeblock_history') || '[]');
    const hIndex = history.findIndex(h => h.date === dateStr);
    if (hIndex !== -1) {
      if (history[hIndex].data && history[hIndex].data[timeStr]) {
        Object.assign(history[hIndex].data[timeStr], updates);
        localStorage.setItem('zentry_timeblock_history', JSON.stringify(history));
        syncTimeblockHistory(history);
      }
    }
  }
}

function checkOAuthCallback() {
  const hash = window.location.hash;
  if (hash.includes('access_token=')) {
    const params = new URLSearchParams(hash.substring(1));
    const accessToken = params.get('access_token');
    const expiresIn = params.get('expires_in') || '3600';
    if (accessToken) {
      localStorage.setItem('gcal_access_token', accessToken);
      localStorage.setItem('gcal_token_expires', String(Date.now() + parseInt(expiresIn) * 1000));
      localStorage.removeItem('gcal_gas_url');
      state.calendarConnected = true;
      window.location.hash = '#backlog/personal';
      return true;
    }
  }
  return false;
}

async function loadCalendarEvents() {
  const gasUrl = localStorage.getItem('gcal_gas_url');
  
  if (gasUrl) {
    state.calendarConnected = true;
    try {
      const res = await fetch(gasUrl);
      if (!res.ok) throw new Error('GAS error');
      const events = await res.json();
      state.calendarEvents = events.map(e => ({
        title: e.title || e.summary || '(Sin título)',
        start: e.startTime || e.start?.dateTime || e.start,
        end: e.endTime || e.end?.dateTime || e.end,
        description: e.description || ''
      }));
      applyCalendarEventsToTimeblock();
    } catch (err) {
      console.error('Error fetching calendar events via GAS:', err);
    }
  } else {
    state.calendarConnected = false;
  }
}

function applyCalendarEventsToTimeblock() {
  if (state.calendarEvents.length === 0) return;
  
  const data = getTimeblockData(state.personalDate);
  Object.keys(data).forEach(key => {
    if (data[key]?.source === 'calendar') {
      delete data[key];
    }
  });
  
  state.calendarEvents.forEach(event => {
    const start = new Date(event.start);
    const end = new Date(event.end);
    
    const dateStr = state.personalDate;
    const startStr = getLocalDateString(start);
    const endStr = getLocalDateString(end);
    
    if (startStr !== dateStr && endStr !== dateStr) return;
    
    const startMinutes = start.getHours() * 60 + start.getMinutes();
    const endMinutes = end.getHours() * 60 + end.getMinutes();
    
    const slots = generateTimeSlots();
    slots.forEach(slot => {
      const [sh, sm] = slot.time.split(':').map(Number);
      const slotMinutes = sh * 60 + sm;
      if (slotMinutes >= startMinutes && slotMinutes < endMinutes) {
        data[slot.time] = { text: event.title, source: 'calendar' };
      }
    });
  });
  
  saveTimeblockData(state.personalDate, data);
}

function generateTimeSlots() {
  const slots = [];
  for (let h = 4; h <= 23; h++) {
    for (let m = 0; m < 60; m += 15) {
      if (h === 4 && m < 30) continue;
      if (h === 23 && m > 30) continue;
      const hh = String(h).padStart(2, '0');
      const mm = String(m).padStart(2, '0');
      slots.push({ time: `${hh}:${mm}`, isHour: m === 0 });
    }
  }
  return slots;
}

function formatDateLabel(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  const days = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
  const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  return `${days[d.getDay()]}, ${d.getDate()} de ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function shiftDate(dateStr, days) {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return getLocalDateString(d);
}

function formatTime12h(time24) {
  const [h, m] = time24.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function getCurrentTimePosition() {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  if (h < 6 || h > 23) return null;
  
  const slotTime = `${String(h).padStart(2,'0')}:${String(Math.floor(m / 15)*15).padStart(2,'0')}`;
  const slotEl = document.querySelector(`.timeblock-slot[data-time="${slotTime}"]`);
  
  if (slotEl) {
    const slotTop = slotEl.offsetTop;
    const slotHeight = slotEl.offsetHeight;
    const minuteOffset = m % 15;
    return slotTop + (minuteOffset / 15) * slotHeight;
  }
  
  // Fallback si no está renderizado (scroll initial)
  const slotIndex = (h - 6) * 4 + Math.floor(m / 15);
  const minuteOffset = m % 15;
  return slotIndex * 38 + (minuteOffset / 15) * 38;
}

// Markdown Parser Utility
function mdToHtml(md) {
  if (!md) return '';
  let html = md.trim().replace(/\r\n/g, '\n');

  // Code blocks
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, (match, lang, code) => {
    return `<pre><code class="language-${lang}">${code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`;
  });

  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Headers
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');

  // Blockquotes
  html = html.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');

  // Emojis lists and checkboxes
  html = html.replace(/-\s*\[\s*\]\s*(.*$)/gim, '<li><input type="checkbox" disabled> $1</li>');
  html = html.replace(/-\s*\[x\]\s*(.*$)/gim, '<li><input type="checkbox" checked disabled> $1</li>');

  // Unordered lists
  html = html.replace(/^\s*[\*\-]\s+(.*$)/gim, '<ul><li>$1</li></ul>');
  html = html.replace(/<\/ul>\n<ul>/g, '\n');

  // Ordered lists
  html = html.replace(/^\s*\d+\.\s+(.*$)/gim, '<ol><li>$1</li></ol>');
  html = html.replace(/<\/ol>\n<ol>/g, '\n');

  // Tables
  const tableRegex = /((?:\|[^\n]*\|(?:\r?\n|$))+)/g;
  html = html.replace(tableRegex, (match) => {
    const lines = match.trim().split('\n');
    if (lines.length < 2) return match;
    if (!lines[1].includes('-')) return match;
    
    let tableHtml = '<table><thead>';
    const headers = lines[0].split('|').map(s => s.trim()).filter((s, idx, arr) => idx > 0 && idx < arr.length - 1);
    tableHtml += '<tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr></thead><tbody>';
    
    for (let i = 2; i < lines.length; i++) {
      const cols = lines[i].split('|').map(s => s.trim()).filter((s, idx, arr) => idx > 0 && idx < arr.length - 1);
      tableHtml += '<tr>' + cols.map(c => `<td>${c}</td>`).join('') + '</tr>';
    }
    tableHtml += '</tbody></table>';
    return tableHtml;
  });

  // Bold / Italic
  html = html.replace(/\*\*([^\*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^\*]+)\*/g, '<em>$1</em>');

  // Links (convert file scheme or relative md files to hash routes)
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, text, url) => {
    if (url.startsWith('file:///') || url.includes('.md')) {
      const cleanUrl = url.replace('file:///', '');
      const parts = cleanUrl.split('/');
      const lastPart = parts[parts.length - 1];
      const folderName = parts[parts.length - 2];
      if (folderName && lastPart) {
        return `<a href="#doc/${folderName}/${lastPart}" class="doc-link">${text}</a>`;
      }
    }
    return `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
  });

  // Paragraphs
  const blocks = html.split('\n\n');
  const parsedBlocks = blocks.map(block => {
    const trimmed = block.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('<h') || trimmed.startsWith('<ul') || trimmed.startsWith('<ol') || trimmed.startsWith('<blockquote') || trimmed.startsWith('<pre') || trimmed.startsWith('<table') || trimmed.startsWith('---')) {
      return trimmed;
    }
    return `<p>${trimmed.replace(/\n/g, '<br>')}</p>`;
  });
  
  return parsedBlocks.join('\n');
}

// Format Date Utility
function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Set global metadata in sidebar footer
document.getElementById('db-generated-date').textContent = formatDate(db.metadata.generatedAt);

// Calculate overall progress across pages
function calculateGlobalProgress() {
  let totalProgress = 0;
  let count = 0;
  db.pages.forEach(p => {
    if (p.metadata && p.metadata.progress) {
      const pVal = parseInt(p.metadata.progress);
      if (!isNaN(pVal)) {
        totalProgress += pVal;
        count++;
      }
    }
  });
  return count > 0 ? Math.round(totalProgress / count) : 25;
}

const globalProgressValue = calculateGlobalProgress();
document.getElementById('global-progress').style.width = `${globalProgressValue}%`;
document.getElementById('global-progress-text').textContent = `${globalProgressValue}%`;

// Build Document Tree in Sidebar
function buildDocTree() {
  const treeContainer = document.getElementById('ssot-tree');
  if (!treeContainer) return;
  treeContainer.innerHTML = '';

  const folders = {};
  // Group pages by directory
  db.pages.forEach(page => {
    if (!folders[page.directory]) {
      folders[page.directory] = [];
    }
    folders[page.directory].push(page);
  });

  // Order directory list alphabetically or logically
  const sortedFolders = Object.keys(folders).sort();

  sortedFolders.forEach(dir => {
    const folderNode = document.createElement('div');
    folderNode.className = `folder-node ${state.collapsedFolders[dir] ? 'collapsed' : ''}`;
    folderNode.dataset.dir = dir;

    // Friendly Folder Title
    let friendlyName = dir.replace(/^\d+-/, '').replace(/-/g, ' ');
    friendlyName = friendlyName.charAt(0).toUpperCase() + friendlyName.slice(1);
    if (dir === '05-mesa-de-trabajo') friendlyName = 'Mesa de Trabajo 🎨';

    const folderHeader = document.createElement('div');
    folderHeader.className = 'folder-header';
    folderHeader.innerHTML = `
      <span class="folder-toggle-icon">▼</span>
      <span class="folder-icon">📁</span>
      <span class="folder-title">${friendlyName}</span>
    `;

    // Toggle Collapse listener
    folderHeader.addEventListener('click', (e) => {
      state.collapsedFolders[dir] = !state.collapsedFolders[dir];
      folderNode.classList.toggle('collapsed');
    });

    const folderPages = document.createElement('div');
    folderPages.className = 'folder-pages';

    // Sort pages: index/readme first, then alphabetical
    const sortedPages = folders[dir].sort((a, b) => {
      if (a.filename.toLowerCase().includes('readme')) return -1;
      if (b.filename.toLowerCase().includes('readme')) return 1;
      return a.title.localeCompare(b.title);
    });

    sortedPages.forEach(page => {
      const pageNode = document.createElement('a');
      pageNode.href = `#doc/${page.path}`;
      pageNode.className = 'page-node';
      if (state.activeView === 'doc' && state.activeDocPath === page.path) {
        pageNode.classList.add('active');
      }
      
      // Page Emoji Icon
      let emoji = '📄';
      if (page.filename.includes('readme')) emoji = '📖';
      if (page.filename.includes('ludopatia') || page.filename.includes('adiccion')) emoji = '🎮';
      if (page.filename.includes('problema')) emoji = '🧠';
      if (page.filename.includes('control') || page.filename.includes('mdm')) emoji = '🔒';
      if (page.filename.includes('telemetria')) emoji = '📡';
      if (page.filename.includes('compose')) emoji = '🎨';
      if (page.filename.includes('demo')) emoji = '🎭';
      if (page.filename.includes('banco')) emoji = '💡';
      if (page.filename.includes('backlog') || page.filename.includes('tareas')) emoji = '📋';
      if (page.filename.includes('roadmap')) emoji = '📅';

      pageNode.innerHTML = `
        <span class="page-icon">${emoji}</span>
        <span class="page-title-text">${page.title}</span>
      `;
      folderPages.appendChild(pageNode);
    });

    folderNode.appendChild(folderHeader);
    folderNode.appendChild(folderPages);
    treeContainer.appendChild(folderNode);
  });
}

// Brick Wall Helpers
function renderBricksHTML(bricks) {
  if (bricks.length === 0) {
    return `<div style="text-align:center; padding: 40px; color: var(--text-dark); opacity: 0.6;">No hay ladrillos construidos aún. Empieza marcando tus bloques de tiempo completados con 🧱.</div>`;
  }
  
  // We want to create a staggered brick wall.
  // We'll wrap them in rows. Each row can hold e.g. 5 or 6 bricks.
  // Actually, flex layout with wrap and alternating margins works well.
  let html = '<div class="brick-row">';
  let count = 0;
  let rowLength = 5;
  let rowIndex = 0;
  
  bricks.forEach((brick, idx) => {
    if (count >= rowLength) {
      html += '</div><div class="brick-row ' + (rowIndex % 2 === 0 ? 'offset-row' : '') + '">';
      count = 0;
      rowIndex++;
    }
    
    // Add data attributes for the modal
    html += `
      <div class="brick" 
           data-date="${brick.date}" 
           data-time="${brick.time}" 
           data-text="${brick.text.replace(/"/g, '&quot;')}"
           data-details="${(brick.details || '').replace(/"/g, '&quot;')}"
           data-type="${brick.type || ''}">
      </div>
    `;
    count++;
  });
  html += '</div>';
  return html;
}

function setupBrickWallInteraction(baseScale) {
  const viewport = document.getElementById('wall-viewport');
  const canvas = document.getElementById('wall-canvas');
  let currentScale = baseScale;
  let isDragging = false;
  let startX, startY, translateX = 0, translateY = 0;

  // Pan / Drag functionality
  viewport.addEventListener('mousedown', (e) => {
    if (e.target.closest('.brick')) return; // let click pass through to brick
    isDragging = true;
    viewport.style.cursor = 'grabbing';
    startX = e.clientX - translateX;
    startY = e.clientY - translateY;
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
    viewport.style.cursor = 'grab';
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    e.preventDefault();
    translateX = e.clientX - startX;
    translateY = e.clientY - startY;
    updateTransform();
  });

  // Zoom controls
  const zoomInBtn = document.getElementById('zoom-in');
  const zoomOutBtn = document.getElementById('zoom-out');
  const zoomResetBtn = document.getElementById('zoom-reset');

  function updateTransform() {
    canvas.style.transform = `translate(${translateX}px, ${translateY}px) scale(${currentScale})`;
  }

  function setZoom(scale) {
    currentScale = Math.max(0.1, Math.min(scale, 3.0));
    updateTransform();
  }

  if(zoomInBtn) zoomInBtn.addEventListener('click', () => setZoom(currentScale + 0.1));
  if(zoomOutBtn) zoomOutBtn.addEventListener('click', () => setZoom(currentScale - 0.1));
  if(zoomResetBtn) zoomResetBtn.addEventListener('click', () => {
    translateX = 0; translateY = 0; setZoom(baseScale);
  });

  viewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomAmount = e.deltaY * -0.001;
    setZoom(currentScale + zoomAmount);
  });

  const bricks = document.querySelectorAll('.brick');
  const modal = document.getElementById('brick-modal');
  const modalDate = document.getElementById('brick-modal-date');
  const modalText = document.getElementById('brick-modal-text');
  const modalType = document.getElementById('brick-modal-type');
  const modalDetailsContainer = document.getElementById('brick-modal-details-container');
  const modalDetailsText = document.getElementById('brick-modal-details');
  const closeBtn = document.getElementById('brick-modal-close');
  const editBtn = document.getElementById('brick-modal-edit');
  const deleteBtn = document.getElementById('brick-modal-delete');
  
  let currentActiveBrickData = null;

  bricks.forEach(b => {
    b.addEventListener('click', () => {
      const date = b.dataset.date;
      const time = b.dataset.time;
      const text = b.dataset.text;
      const type = b.dataset.type;
      const details = b.dataset.details;
      
      currentActiveBrickData = { date, time, text, type, details };
      
      modalText.contentEditable = 'false';
      modalDetailsText.contentEditable = 'false';
      modalText.style.border = 'none';
      modalDetailsText.style.border = 'none';
      if (editBtn) {
        editBtn.textContent = 'Editar';
        editBtn.classList.remove('btn-primary');
        editBtn.classList.add('btn-secondary');
      }
      
      modalDate.textContent = `📅 ${date} • ${time}`;
      modalText.textContent = text;
      
      if (details && details !== 'undefined' && details.trim() !== '') {
        modalDetailsText.textContent = details;
        modalDetailsContainer.style.display = 'block';
      } else {
        modalDetailsText.textContent = '';
        modalDetailsContainer.style.display = 'none';
      }

      if (type === 'importante') {
        modalType.textContent = 'IMP';
        modalType.style.color = '#4a5160';
        modalType.style.border = '1px solid #4a5160';
        modalType.style.display = 'inline-block';
      } else if (type === 'productivo') {
        modalType.textContent = 'PROD';
        modalType.style.color = '#d4af37';
        modalType.style.border = '1px solid #d4af37';
        modalType.style.display = 'inline-block';
      } else if (type === 'etc') {
        modalType.textContent = 'ETC...';
        modalType.style.color = '#f57c00';
        modalType.style.border = '1px solid #f57c00';
        modalType.style.display = 'inline-block';
      } else {
        modalType.style.display = 'none';
      }

      modal.classList.add('show');
    });
  });
  
  if (editBtn) {
    editBtn.addEventListener('click', () => {
      const isEditing = modalText.contentEditable === 'true';
      if (!isEditing) {
        modalText.contentEditable = 'true';
        modalDetailsText.contentEditable = 'true';
        modalText.style.border = '1px dashed var(--primary)';
        modalDetailsText.style.border = '1px dashed var(--primary)';
        modalDetailsContainer.style.display = 'block';
        editBtn.textContent = 'Guardar';
        editBtn.classList.remove('btn-secondary');
        editBtn.classList.add('btn-primary');
      } else {
        const newText = modalText.textContent;
        const newDetails = modalDetailsText.textContent;
        
        updateBrickInStorage(currentActiveBrickData.date, currentActiveBrickData.time, {
          text: newText,
          details: newDetails
        });
        
        modal.classList.remove('show');
        renderers.zentryos();
      }
    });
  }
  
  if (deleteBtn) {
    deleteBtn.addEventListener('click', () => {
      if (confirm('¿Estás seguro de eliminar este ladrillo? Volverá a ser un bloque normal.')) {
        updateBrickInStorage(currentActiveBrickData.date, currentActiveBrickData.time, { isBrick: false });
        modal.classList.remove('show');
        renderers.zentryos();
      }
    });
  }

  if(closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('show');
    });
  }
}

// Function to invoke real Google Cloud Vertex AI / Gemini API with full SSOT System Instruction
async function callRealGeminiAPI(userQuery, chatHistory = []) {
  const model = localStorage.getItem('gemini_model') || 'gemini-2.5-flash';

  const systemInstruction = `Eres el Orquestador SSOT Maestro de José Ángel para el Plan de 63 Días (10 Agosto a 11 Octubre de 2026) y QUARZ Group.
Tienes conocimiento completo del SSOT:
1. MANIFIESTO MAESTRO 63 DÍAS:
${manifestMarkdown.slice(0, 4000)}

2. METRICAS Y EMBUDOS COMERCIALES:
${metricasMarkdown.slice(0, 3000)}

3. PROTOCOLO CIRCADIANO Y HABITOS:
${circadianoMarkdown.slice(0, 3000)}

INFORMACIÓN OPERATIVA:
- Obligación financiera al 31 de agosto: S/ 4,000.00 PEN (Caja actual S/ 770.00).
- Dispositivos: Redmi Note 9 (SIM 933709385 QUARZ para llamadas), Motorola Edge 40 Neo (Servidor USB Scrcpy para WhatsApp), Tab A7 Samsung (Demo ZentryOS Launcher Device Owner), iPad 5ª Gen (Demo PWA Dashboard).
- Franja 12:00 PM - 02:00 PM: Paseo del perro + Calistenia + 40 llamadas breves Royal Prestige.
- Ayuno 48h: Jueves 13 (8pm) a Sábado 15 de Agosto (8pm).
- Camal Yerbateros: Viernes 04:30 AM.

Responde con profesionalismo, concisión, estructura Markdown impecable y máxima alineación al SSOT.`;

  // Format past history into prompt
  let fullPrompt = '';
  if (Array.isArray(chatHistory) && chatHistory.length > 0) {
    fullPrompt = chatHistory.slice(-6).map(m => `${m.sender === 'user' ? 'Usuario' : 'Asistente'}: ${m.text}`).join('\n\n') + `\n\nUsuario: ${userQuery}`;
  } else {
    fullPrompt = userQuery;
  }

  return await callVertexGemini(fullPrompt, systemInstruction, model);
}



// ─── INTERACTIVE BACKLOG CALENDAR LOGIC ───────────────────────────────────────
let calCurrentDate = new Date();
let calSelectedDateStr = getLocalDateString();

function checkTaskMatchesDate(task, dateStr) {
  if (!task || !task.deadline) return false;
  
  if (typeof task.deadline === 'string') {
    return task.deadline === dateStr;
  }
  
  if (task.deadline.type === 'single') {
    return task.deadline.singleDate === dateStr;
  }
  
  if (task.deadline.type === 'range') {
    const start = task.deadline.startDate;
    const end = task.deadline.endDate;
    if (start && end) {
      return dateStr >= start && dateStr <= end;
    }
    if (end) return end === dateStr;
    if (start) return start === dateStr;
    return false;
  }
  
  if (task.deadline.type === 'multiple' && Array.isArray(task.deadline.slots)) {
    return task.deadline.slots.some(s => s && s.date === dateStr);
  }
  
  return false;
}

function matchTaskUnit(task, mode) {
  if (!mode || mode === 'global') return true;
  const origin = (task.origin || task.unit || 'Quarz').toLowerCase();
  if (mode === 'quarz') {
    return origin.includes('quarz') || (!origin.includes('zentry') && !origin.includes('personal') && !task.id.startsWith('TEC') && !task.id.startsWith('PROD') && !task.id.startsWith('MKT'));
  }
  if (mode === 'zentry') {
    return origin.includes('zentry') || task.id.startsWith('TEC') || task.id.startsWith('PROD') || task.id.startsWith('MKT');
  }
  if (mode === 'personal' || mode === 'personal-board') {
    return origin.includes('personal') || origin.includes('keep') || (task.keepNoteId !== undefined);
  }
  return true;
}

function getTasksForDate(dateStr) {
  const mode = state.backlogMode || 'quarz';
  return state.tasks.filter(task => {
    // 1. Unit filtering
    if (!matchTaskUnit(task, mode)) return false;
    
    // 2. Date matching
    return checkTaskMatchesDate(task, dateStr);
  });
}

function renderBacklogCalendar() {
  const monthLabel = document.getElementById('cal-month-label');
  const daysGrid = document.getElementById('cal-days-grid');
  const selectedDayTitle = document.getElementById('cal-selected-day-title');
  const dayTasksList = document.getElementById('cal-day-tasks-list');
  
  if (!daysGrid || !monthLabel) return;
  
  const year = calCurrentDate.getFullYear();
  const month = calCurrentDate.getMonth();
  
  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  
  monthLabel.textContent = `${monthNames[month]} ${year}`;
  
  // Calculate days
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sunday
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthTotalDays = new Date(year, month, 0).getDate();
  
  const todayStr = getLocalDateString();
  
  daysGrid.innerHTML = '';
  
  // Previous month padding days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dayNum = prevMonthTotalDays - i;
    const pMonth = month === 0 ? 11 : month - 1;
    const pYear = month === 0 ? year - 1 : year;
    const dateStr = `${pYear}-${String(pMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    
    const cell = document.createElement('div');
    cell.className = 'cal-day-cell other-month';
    cell.textContent = dayNum;
    cell.dataset.date = dateStr;
    cell.addEventListener('click', () => {
      calSelectedDateStr = dateStr;
      calCurrentDate = new Date(pYear, pMonth, 1);
      renderBacklogCalendar();
    });
    daysGrid.appendChild(cell);
  }
  
  // Current month days
  for (let d = 1; d <= totalDaysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayTasks = getTasksForDate(dateStr);
    const hasTasks = dayTasks.length > 0;
    const isToday = dateStr === todayStr;
    const isSelected = dateStr === calSelectedDateStr;
    
    const cell = document.createElement('div');
    cell.className = `cal-day-cell${isToday ? ' is-today' : ''}${isSelected ? ' is-selected' : ''}${hasTasks ? ' has-tasks' : ''}`;
    cell.dataset.date = dateStr;
    
    cell.innerHTML = `
      <span>${d}</span>
      ${hasTasks ? '<div class="cal-day-dots"><span class="cal-day-dot"></span></div>' : ''}
    `;
    
    cell.addEventListener('click', () => {
      calSelectedDateStr = dateStr;
      renderBacklogCalendar();
    });
    
    daysGrid.appendChild(cell);
  }
  
  // Next month padding days to complete grid
  const totalCells = firstDayIndex + totalDaysInMonth;
  const remainingCells = (7 - (totalCells % 7)) % 7;
  for (let d = 1; d <= remainingCells; d++) {
    const nMonth = month === 11 ? 0 : month + 1;
    const nYear = month === 11 ? year + 1 : year;
    const dateStr = `${nYear}-${String(nMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    
    const cell = document.createElement('div');
    cell.className = 'cal-day-cell other-month';
    cell.textContent = d;
    cell.dataset.date = dateStr;
    cell.addEventListener('click', () => {
      calSelectedDateStr = dateStr;
      calCurrentDate = new Date(nYear, nMonth, 1);
      renderBacklogCalendar();
    });
    daysGrid.appendChild(cell);
  }
  
  // Render Selected Day Tasks List
  if (selectedDayTitle) {
    selectedDayTitle.textContent = `Actividades: ${formatDateShort(calSelectedDateStr)}`;
  }
  
  if (dayTasksList) {
    dayTasksList.innerHTML = '';
    const selectedTasks = getTasksForDate(calSelectedDateStr);
    
    if (selectedTasks.length === 0) {
      dayTasksList.innerHTML = `
        <div style="font-size: 11.5px; color: var(--text-muted); padding: 10px 4px; font-style: italic; text-align: center;">
          Sin actividades programadas para este día.
        </div>
      `;
    } else {
      selectedTasks.forEach(task => {
        const item = document.createElement('div');
        item.className = 'cal-task-item';
        
        let timeInfo = '';
        if (task.deadline && task.deadline.type === 'single' && task.deadline.singleTime) {
          timeInfo = `⏰ ${task.deadline.singleTime}`;
        } else if (task.deadline && task.deadline.type === 'range') {
          timeInfo = `📆 Período`;
        } else if (task.deadline && task.deadline.type === 'multiple') {
          const matchingSlot = task.deadline.slots.find(s => s && s.date === calSelectedDateStr);
          if (matchingSlot && matchingSlot.startTime) {
            timeInfo = `⏱️ ${matchingSlot.startTime}${matchingSlot.endTime ? ' - ' + matchingSlot.endTime : ''}`;
          } else {
            timeInfo = `⏱️ Bloque`;
          }
        }
        
        item.innerHTML = `
          <div class="cal-task-item-header">
            <span class="cal-task-id">${task.id}</span>
            <div style="display: flex; gap: 4px; align-items: center;">
              <span class="cal-task-unit-tag">${task.origin || 'Quarz'}</span>
              ${timeInfo ? `<span class="cal-task-time">${timeInfo}</span>` : ''}
            </div>
          </div>
          <div class="cal-task-desc">${task.description}</div>
        `;
        
        item.addEventListener('click', () => {
          openTaskModalForEdit(task);
        });
        
        dayTasksList.appendChild(item);
      });
    }
  }
  
  // Bind calendar events
  document.getElementById('cal-prev-month')?.replaceWith(document.getElementById('cal-prev-month').cloneNode(true));
  document.getElementById('cal-next-month')?.replaceWith(document.getElementById('cal-next-month').cloneNode(true));
  document.getElementById('cal-today-btn')?.replaceWith(document.getElementById('cal-today-btn').cloneNode(true));
  document.getElementById('btn-cal-add-task')?.replaceWith(document.getElementById('btn-cal-add-task').cloneNode(true));
  
  document.getElementById('cal-prev-month')?.addEventListener('click', () => {
    calCurrentDate.setMonth(calCurrentDate.getMonth() - 1);
    renderBacklogCalendar();
  });
  
  document.getElementById('cal-next-month')?.addEventListener('click', () => {
    calCurrentDate.setMonth(calCurrentDate.getMonth() + 1);
    renderBacklogCalendar();
  });
  
  document.getElementById('cal-today-btn')?.addEventListener('click', () => {
    calCurrentDate = new Date();
    calSelectedDateStr = getLocalDateString();
    renderBacklogCalendar();
  });
  
  document.getElementById('btn-cal-add-task')?.addEventListener('click', () => {
    openTaskModalForCreate();
    setDeadlineMode('single');
    const sDate = document.getElementById('task-single-date');
    if (sDate) sDate.value = calSelectedDateStr;
  });
}

// ==============================================================================
// BIO-TRACKER & PROTOCOLO CUÁNTICO GAMIFICADO (9 MÉTRICAS DE DISCIPLINA)
// ==============================================================================

const PROTOCOLS_STORAGE_KEY = 'qz_bio_protocols_history';

function getDefaultProtocolsData() {
  return {
    activeId: 'pre-elrow',
    viewingId: 'pre-elrow',
    protocols: [
      {
        id: 'sobriedad-80d',
        name: 'Protocolo de Sobriedad (80 Días)',
        shortName: 'Sobriedad 80D',
        status: 'completado',
        dates: '15 Jun 2026 – 03 Sep 2026',
        durationLabel: '80 Días',
        summary: '80 días sobrio (100%) • 20d sin eyacular (Récord) • 36d sin PMO',
        metrics: {
          ay: { daysSince: 51, h24: 1, h48: 0, h72: 0 },
          lec: { daysSince: 7, daysRead: 7, daysMissed: 0, lastPages: 25 },
          am: { slot5to6: 1, slot6to7: 3, missed: 2 },
          z: { daysClean: 0, daysConsumed: 1 },
          fri: { coldDays: 15, missedDays: 31 },
          ik: { doneDays: 11, missedDays: 15 },
          a: { cleanDays: 80, targetDays: 80, missedDays: 0 },
          e: { retentionDays: 20, ejaculations: 0, pornFreeDays: 36 },
          s: { days: 12 }
        }
      },
      {
        id: 'pre-elrow',
        name: 'Protocolo Pre-Elrow',
        shortName: 'Pre-Elrow',
        status: 'en_curso',
        dates: '10 Sep 2026 – Presente (hacia Elrow)',
        durationLabel: '30 Días',
        summary: 'Protocolo activo: disciplina biológica, prospección presencial y cierres',
        metrics: null
      }
    ]
  };
}

function getProtocolsData() {
  try {
    const stored = localStorage.getItem(PROTOCOLS_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...getDefaultProtocolsData(), ...parsed };
    }
  } catch (e) {}
  return getDefaultProtocolsData();
}

function saveProtocolsData(data) {
  localStorage.setItem(PROTOCOLS_STORAGE_KEY, JSON.stringify(data));
  syncProtocolsHistory(data);
}

function getDefaultHabitTrackerData() {
  return {
    ay: { daysSince: 0, h24: 0, h48: 0, h72: 0, missed: 0 },
    lec: { daysSince: 0, daysRead: 0, daysMissed: 0, lastPages: 0 },
    am: { slot5to6: 0, slot6to7: 0, missed: 0 },
    z: { daysClean: 0, daysConsumed: 0 },
    fri: { coldDays: 0, missedDays: 0 },
    ik: { doneDays: 0, missedDays: 0 },
    a: { cleanDays: 0, targetDays: 30, missedDays: 0 },
    e: { retentionDays: 0, ejaculations: 0, pornFreeDays: 0 },
    s: { days: 0, missedDays: 0 },
    prod: {
      todayDate: getLocalDateString(),
      today: { pcc: 0, ll: 0, demos: 0, win: 0 },
      history: {},
      totals: { pcc: 0, ll: 0, demos: 0, win: 0 }
    }
  };
}

function getHabitTrackerData() {
  const stored = localStorage.getItem('qz_bio_tracker');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return { ...getDefaultHabitTrackerData(), ...parsed };
    } catch (e) {
      return getDefaultHabitTrackerData();
    }
  }
  const fresh = getDefaultHabitTrackerData();
  saveHabitTrackerData(fresh);
  return fresh;
}

function saveHabitTrackerData(data) {
  localStorage.setItem('qz_bio_tracker', JSON.stringify(data));
  syncHabitTracker(data);
}

function resetHabitTrackerDefaults() {
  const defaults = getDefaultHabitTrackerData();
  saveHabitTrackerData(defaults);
  return defaults;
}

// Helper para gestión de métricas comerciales productivas (PCC, LL, Demos, WIN)
function getProductiveData(trackerData) {
  const todayStr = getLocalDateString();
  if (!trackerData.prod) {
    trackerData.prod = {
      todayDate: todayStr,
      today: { pcc: 0, ll: 0, demos: 0, win: 0 },
      history: {},
      totals: { pcc: 0, ll: 0, demos: 0, win: 0 }
    };
  }
  const prod = trackerData.prod;
  if (!prod.history) prod.history = {};
  if (!prod.today) prod.today = { pcc: 0, ll: 0, demos: 0, win: 0 };
  
  if (prod.todayDate && prod.todayDate !== todayStr) {
    prod.history[prod.todayDate] = { ...prod.today };
    prod.todayDate = todayStr;
    prod.today = prod.history[todayStr] ? { ...prod.history[todayStr] } : { pcc: 0, ll: 0, demos: 0, win: 0 };
  } else if (!prod.todayDate) {
    prod.todayDate = todayStr;
  }

  const totals = { pcc: 0, ll: 0, demos: 0, win: 0 };
  for (const date in prod.history) {
    if (date !== todayStr) {
      totals.pcc += prod.history[date].pcc || 0;
      totals.ll += prod.history[date].ll || 0;
      totals.demos += prod.history[date].demos || 0;
      totals.win += prod.history[date].win || 0;
    }
  }
  totals.pcc += prod.today.pcc || 0;
  totals.ll += prod.today.ll || 0;
  totals.demos += prod.today.demos || 0;
  totals.win += prod.today.win || 0;
  prod.totals = totals;

  return prod;
}

function renderHabitTrackerHTML(tData) {
  const pData = getProtocolsData();
  const viewingId = pData.viewingId || 'pre-elrow';
  const currentProto = pData.protocols.find(p => p.id === viewingId) || pData.protocols[1];
  const isHistorical = currentProto.status === 'completado';
  const activeData = isHistorical ? currentProto.metrics : tData;
  const prodData = isHistorical 
    ? (currentProto.metrics?.prod || { todayDate: 'Histórico', today: { pcc: 0, ll: 0, demos: 0, win: 0 }, totals: { pcc: 45, ll: 180, demos: 24, win: 8 } })
    : getProductiveData(tData);

  const friTotal = activeData.fri.coldDays + activeData.fri.missedDays;
  const friPercent = friTotal > 0 ? Math.round((activeData.fri.coldDays / friTotal) * 100) : 0;
  
  const ikTotal = activeData.ik.doneDays + activeData.ik.missedDays;
  const ikPercent = ikTotal > 0 ? Math.round((activeData.ik.doneDays / ikTotal) * 100) : 0;
  
  const aPercent = activeData.a.targetDays > 0 ? Math.min(100, Math.round((activeData.a.cleanDays / activeData.a.targetDays) * 100)) : 100;
  const aRemaining = Math.max(0, activeData.a.targetDays - activeData.a.cleanDays);

  const eTargetDays = 30;
  const ePercent = Math.min(100, Math.round(((activeData.e.retentionDays || 0) / eTargetDays) * 100));

  return `
    <div class="backlog-tracker-card roman-temple-card ${isHistorical ? 'historical-mode' : ''}" id="backlog-tracker-widget">
      <!-- 1. CORNISA / ENTABLAMENTO ROMANO SUPERIOR (ESTRUCTURA DE TEMPLO) -->
      <div class="tracker-roman-entablature">
        <svg class="entablature-svg" viewBox="0 0 400 38" preserveAspectRatio="none" width="100%" height="38">
          <defs>
            <pattern id="dentil-pattern" width="11" height="11" patternUnits="userSpaceOnUse">
              <rect x="2" y="1" width="7" height="9" rx="0.5" fill="#e4dbcf" stroke="#75695a" stroke-width="0.7"/>
              <line x1="2.5" y1="2" x2="8.5" y2="2" stroke="#ffffff" stroke-width="0.8"/>
              <line x1="2" y1="9.5" x2="9" y2="9.5" stroke="#4a3e30" stroke-width="0.8"/>
            </pattern>
            <linearGradient id="pediment-shelf-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f8f4ed"/>
              <stop offset="40%" stop-color="#dfd6c8"/>
              <stop offset="100%" stop-color="#a89a87"/>
            </linearGradient>
            <linearGradient id="frieze-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#eee6db"/>
              <stop offset="60%" stop-color="#dfd5c7"/>
              <stop offset="100%" stop-color="#8c7e6c"/>
            </linearGradient>
          </defs>
          <!-- Geison / Cornisa superior con moldura escalonada -->
          <rect x="0" y="0" width="400" height="7" fill="url(#pediment-shelf-grad)"/>
          <line x1="0" y1="7" x2="400" y2="7" stroke="#5a4e3f" stroke-width="1"/>
          <rect x="4" y="7" width="392" height="4" fill="#cfc4b4"/>
          <!-- Fila corrida de Dentículos Romanos -->
          <rect x="8" y="11" width="384" height="11" fill="url(#dentil-pattern)"/>
          <line x1="0" y1="22" x2="400" y2="22" stroke="#4a3d2e" stroke-width="1.2"/>
          <!-- Arquitrabe con molduras de banda (fasciae) -->
          <rect x="4" y="22" width="392" height="7" fill="url(#frieze-grad)"/>
          <line x1="4" y1="29" x2="396" y2="29" stroke="#756756" stroke-width="0.8"/>
          <rect x="0" y="29" width="400" height="8" fill="#ded5c6"/>
          <line x1="0" y1="37" x2="400" y2="37" stroke="#4a3d2e" stroke-width="1.2"/>
          <!-- Capitel Izquierdo con Voluta Jónica -->
          <g transform="translate(0, 7)">
            <rect x="0" y="0" width="24" height="30" fill="#cfc3b2" stroke="#524536" stroke-width="0.9"/>
            <circle cx="7" cy="18" r="4.5" fill="#f0e8dc" stroke="#524536" stroke-width="1.1"/>
            <circle cx="7" cy="18" r="2" fill="#8c7d6c"/>
            <rect x="1" y="25" width="22" height="5" fill="#beb19f" stroke="#524536" stroke-width="0.8"/>
          </g>
          <!-- Capitel Derecho con Voluta Jónica -->
          <g transform="translate(376, 7)">
            <rect x="0" y="0" width="24" height="30" fill="#cfc3b2" stroke="#524536" stroke-width="0.9"/>
            <circle cx="17" cy="18" r="4.5" fill="#f0e8dc" stroke="#524536" stroke-width="1.1"/>
            <circle cx="17" cy="18" r="2" fill="#8c7d6c"/>
            <rect x="1" y="25" width="22" height="5" fill="#beb19f" stroke="#524536" stroke-width="0.8"/>
          </g>
        </svg>
      </div>

      <!-- 2. CUERPO DEL TEMPLO FLANQUEADO POR PILARES ESTRIADOS -->
      <div class="tracker-roman-body">
        <!-- PILAR ROMANO IZQUIERDO -->
        <div class="tracker-roman-pillar tracker-pillar-left">
          <div class="pillar-fluting"></div>
          <div class="pillar-base-molding"></div>
        </div>

        <!-- CONTENIDO INTERNO DEL BIO-TRACKER -->
        <div class="tracker-temple-content">
          <!-- HEADER CON INSIGNIA ROMANA Y SELECTOR DE PROTOCOLO -->
          <div class="tracker-card-header">
            <div class="tracker-title-group">
              <div class="tracker-icon-svg-wrap">
                <!-- SVG INSIGNIA: TEMPLO ROMANO CLÁSICO CON COLUMNAS Y CORONA DE LAUREL -->
                <svg viewBox="0 0 28 28" width="22" height="22" fill="none" class="tracker-svg-roman-insignia">
                  <polygon points="14 3, 4 8, 24 8" fill="#dfd5c7" stroke="#4a3e30" stroke-width="1.3" stroke-linejoin="round"/>
                  <circle cx="14" cy="6.2" r="1.1" fill="#756858"/>
                  <rect x="3.5" y="8" width="21" height="2" fill="#ece5d9" stroke="#4a3e30" stroke-width="1"/>
                  <g stroke="#4a3e30" stroke-width="1" fill="#f5f0e8">
                    <rect x="5.2" y="10" width="2.8" height="11" rx="0.4"/>
                    <rect x="10.2" y="10" width="2.8" height="11" rx="0.4"/>
                    <rect x="15" y="10" width="2.8" height="11" rx="0.4"/>
                    <rect x="20" y="10" width="2.8" height="11" rx="0.4"/>
                  </g>
                  <path d="M6.6 11v9 M11.6 11v9 M16.4 11v9 M21.4 11v9" stroke="#8a7c6c" stroke-width="0.8"/>
                  <rect x="3.5" y="21" width="21" height="1.8" fill="#dfd6c8" stroke="#4a3e30" stroke-width="1"/>
                  <rect x="2" y="22.8" width="24" height="2.2" fill="#c4b8a7" stroke="#4a3e30" stroke-width="1"/>
                  <path d="M3 16C2.2 12.5 3.5 7.5 7 4.5" stroke="#b89c50" stroke-width="1.3" stroke-linecap="round"/>
                  <path d="M25 16C25.8 12.5 24.5 7.5 21 4.5" stroke="#b89c50" stroke-width="1.3" stroke-linecap="round"/>
                  <circle cx="2.2" cy="10.5" r="0.9" fill="#b89c50"/>
                  <circle cx="4.2" cy="6.5" r="0.9" fill="#b89c50"/>
                  <circle cx="25.8" cy="10.5" r="0.9" fill="#b89c50"/>
                  <circle cx="23.8" cy="6.5" r="0.9" fill="#b89c50"/>
                </svg>
              </div>
              <div class="tracker-title-texts">
                <h4 class="tracker-card-title">BIO-TRACKER</h4>
                <span class="tracker-card-subtitle">${currentProto.name}</span>
              </div>
            </div>

            <div class="tracker-header-actions">
              <!-- BOTÓN COMPACTO DE HISTORIAL (UNA LÍNEA, SIN 'EN CURSO' EN VISTA PRINCIPAL) -->
              <button type="button" class="btn-tracker-history-box" id="btn-open-protocol-history" title="Ver Historial de Protocolos">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tracker-svg-clock">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span class="history-box-label">Historial</span>
                <span class="history-box-arrow">▼</span>
              </button>

              <button type="button" class="btn-tracker-config" id="btn-open-tracker-config" title="Configurar métricas y cifras">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tracker-svg-gear">
                  <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </button>
            </div>
          </div>

      <!-- BANNER DE MODO HISTÓRICO SI SE ESTÁ VIENDO PROTOCOLO COMPLETADO -->
      ${isHistorical ? `
        <div class="tracker-historical-alert-bar">
          <div class="historical-alert-text">
            <strong>🏁 REGISTRO HISTÓRICO:</strong> ${currentProto.name} (${currentProto.dates}). Métricas consolidadas.
          </div>
          <button type="button" class="btn-return-active-proto" id="btn-return-active-proto" title="Volver al protocolo activo">
            Volver a Pre-Elrow (En Curso) ➔
          </button>
        </div>
      ` : ''}

      <div class="tracker-metrics-grid">
        <!-- 1. AY (Ayuno) -->
        <div class="metric-chip chip-ay" data-metric="ay" title="Ayuno: ${activeData.ay.daysSince}d tracking | 24h: ${activeData.ay.h24}, 48h: ${activeData.ay.h48}, -: ${activeData.ay.missed || 0}">
          <div class="metric-chip-header">
            <span class="metric-code-wrap">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="metric-chip-svg"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>
              <span class="metric-code">AY</span>
            </span>
            <span class="metric-total">${activeData.ay.daysSince}d</span>
          </div>
          <div class="metric-chip-body">
            <span class="metric-badge ${activeData.ay.h24 > 0 ? 'active' : ''}">24h: <strong>${activeData.ay.h24}</strong></span>
            <span class="metric-badge ${activeData.ay.h48 > 0 ? 'active' : ''}">48h: <strong>${activeData.ay.h48}</strong></span>
            <span class="metric-badge ${activeData.ay.missed > 0 ? 'danger' : ''}">-: <strong>${activeData.ay.missed || 0}</strong></span>
          </div>
          ${!isHistorical ? `
            <div class="metric-chip-actions">
              <button type="button" class="btn-chip-inc" data-action="inc-ay-24" title="+1 Ayuno 24h">24</button>
              <button type="button" class="btn-chip-inc" data-action="inc-ay-48" title="+1 Ayuno 48h">48</button>
              <button type="button" class="btn-chip-inc danger" data-action="inc-ay-missed" title="Día sin ayuno">－</button>
            </div>
          ` : '<div class="metric-chip-archived-label">Archivado</div>'}
        </div>

        <!-- 2. LEC (Lectura) -->
        <div class="metric-chip chip-lec" data-metric="lec" title="Lectura: +${activeData.lec.daysRead} leídos, -${activeData.lec.daysMissed} omitidos | ${activeData.lec.lastPages} páginas">
          <div class="metric-chip-header">
            <span class="metric-code-wrap">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="metric-chip-svg"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
              <span class="metric-code">LEC</span>
            </span>
            <span class="metric-streak success">+${activeData.lec.daysRead}</span>
            <span class="metric-missed danger">-${activeData.lec.daysMissed}</span>
          </div>
          <div class="metric-chip-body">
            <span class="metric-subval">📖 <strong>${activeData.lec.lastPages}</strong> pág.</span>
          </div>
          ${!isHistorical ? `
            <div class="metric-chip-actions">
              <button type="button" class="btn-chip-inc" data-action="inc-lec-read" title="+1 Día de Lectura">＋Día</button>
              <button type="button" class="btn-chip-inc" data-action="inc-lec-pages" title="Modificar Páginas">＋Pág</button>
              <button type="button" class="btn-chip-inc danger" data-action="inc-lec-missed" title="Día sin lectura">－</button>
            </div>
          ` : '<div class="metric-chip-archived-label">Archivado</div>'}
        </div>

        <!-- 3. AM (Madrugar) -->
        <div class="metric-chip chip-am" data-metric="am" title="Madrugar: 5-6am (${activeData.am.slot5to6}), 6-7am (${activeData.am.slot6to7}), Tarde (-${activeData.am.missed})">
          <div class="metric-chip-header">
            <span class="metric-code-wrap">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="metric-chip-svg"><path d="M12 2v4"></path><path d="m4.93 4.93 2.83 2.83"></path><path d="m16.24 7.76 2.83-2.83"></path><path d="M2 18h20"></path><path d="M20 18a8 8 0 0 0-16 0"></path></svg>
              <span class="metric-code">AM</span>
            </span>
            <span class="metric-streak success">+${(activeData.am.slot5to6 || 0) + (activeData.am.slot6to7 || 0)}</span>
            <span class="metric-missed danger">-${activeData.am.missed || 0}</span>
          </div>
          <div class="metric-chip-body">
            <span class="metric-tag gold">5a: <strong>${activeData.am.slot5to6}</strong></span>
            <span class="metric-tag">6a: <strong>${activeData.am.slot6to7}</strong></span>
          </div>
          ${!isHistorical ? `
            <div class="metric-chip-actions">
              <button type="button" class="btn-chip-inc" data-action="inc-am-5" title="+1 Madrugón 5 AM">＋5a</button>
              <button type="button" class="btn-chip-inc" data-action="inc-am-6" title="+1 Madrugón 6 AM">＋6a</button>
              <button type="button" class="btn-chip-inc danger" data-action="inc-am-missed" title="Despertar tarde">－</button>
            </div>
          ` : '<div class="metric-chip-archived-label">Archivado</div>'}
        </div>

        <!-- 4. Z (Azúcar) -->
        <div class="metric-chip chip-z" data-metric="z" title="Zero Azúcar: ${activeData.z.daysClean}d limpio, ${activeData.z.daysConsumed} consumos">
          <div class="metric-chip-header">
            <span class="metric-code-wrap">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="metric-chip-svg"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><line x1="8" y1="12" x2="16" y2="12"></line></svg>
              <span class="metric-code">Z</span>
            </span>
            <span class="metric-exp-display"><span class="exp-base">+${activeData.z.daysClean}</span><sup class="exp-sup">-${activeData.z.daysConsumed}</sup></span>
          </div>
          <div class="metric-chip-body">
            <span class="metric-subval">Azúcar</span>
          </div>
          ${!isHistorical ? `
            <div class="metric-chip-actions">
              <button type="button" class="btn-chip-inc" data-action="inc-z-clean" title="+1 Día Sin Azúcar">＋Día</button>
              <button type="button" class="btn-chip-inc danger" data-action="inc-z-consumed" title="Registrar Consumo / Reset">⚠️ Consumo</button>
            </div>
          ` : '<div class="metric-chip-archived-label">Archivado</div>'}
        </div>

        <!-- 5. FRI (Agua Fría) -->
        <div class="metric-chip chip-fri" data-metric="fri" title="Ducha Fría: +${activeData.fri.coldDays} frío / -${activeData.fri.missedDays} omitidos">
          <div class="metric-chip-header">
            <span class="metric-code-wrap">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="metric-chip-svg"><line x1="12" y1="2" x2="12" y2="22"></line><line x1="2" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"></line><circle cx="12" cy="12" r="2.5"></circle></svg>
              <span class="metric-code">FRI</span>
            </span>
            <span class="metric-streak success">+${activeData.fri.coldDays}</span>
            <span class="metric-missed danger">-${activeData.fri.missedDays}</span>
          </div>
          <div class="metric-chip-body">
            <span class="metric-subval">Ducha Fría</span>
          </div>
          ${!isHistorical ? `
            <div class="metric-chip-actions">
              <button type="button" class="btn-chip-inc" data-action="inc-fri-cold" title="+1 Ducha Fría">＋🧊</button>
              <button type="button" class="btn-chip-inc danger" data-action="inc-fri-missed" title="Omitido">－</button>
            </div>
          ` : '<div class="metric-chip-archived-label">Archivado</div>'}
        </div>

        <!-- 6. IK (Isha Kriya) -->
        <div class="metric-chip chip-ik" data-metric="ik" title="Isha Kriya: ${activeData.ik.doneDays} hechos / ${activeData.ik.missedDays} omitidos (${ikPercent}%)">
          <div class="metric-chip-header">
            <span class="metric-code-wrap">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="metric-chip-svg"><circle cx="12" cy="7" r="4"></circle><path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"></path><circle cx="12" cy="12" r="9" stroke-dasharray="2 2"></circle></svg>
              <span class="metric-code">IK</span>
            </span>
            <span class="metric-ratio">${activeData.ik.doneDays}/${ikTotal}</span>
          </div>
          <div class="metric-chip-body">
            <div class="mini-progress-track">
              <div class="mini-progress-fill purple" style="width: ${ikPercent}%;"></div>
            </div>
            <span class="metric-ratio-text">${ikPercent}% consistencia</span>
          </div>
          ${!isHistorical ? `
            <div class="metric-chip-actions">
              <button type="button" class="btn-chip-inc" data-action="inc-ik-done" title="+1 Meditación">＋🧘</button>
              <button type="button" class="btn-chip-inc" data-action="inc-ik-missed" title="+1 Omitido">＋⭕</button>
            </div>
          ` : '<div class="metric-chip-archived-label">Archivado</div>'}
        </div>

        <!-- 7. A (Alcohol) -->
        <div class="metric-chip chip-a" data-metric="a" title="Alcohol: ${activeData.a.cleanDays} de ${activeData.a.targetDays} días sobrio (${aPercent}%)">
          <div class="metric-chip-header">
            <span class="metric-code-wrap">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="metric-chip-svg"><circle cx="12" cy="12" r="10"></circle><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line><path d="M8 7h8l-3 4.5v4.5h2"></path></svg>
              <span class="metric-code">A</span>
            </span>
            <span class="metric-streak gold">${activeData.a.cleanDays}/${activeData.a.targetDays}d</span>
          </div>
          <div class="metric-chip-body">
            <div class="mini-progress-track">
              <div class="mini-progress-fill gold" style="width: ${aPercent}%;"></div>
            </div>
            <span class="metric-ratio-text">${aPercent}% (${aRemaining}d faltan)</span>
          </div>
          ${!isHistorical ? `
            <div class="metric-chip-actions">
              <button type="button" class="btn-chip-inc" data-action="inc-a-clean" title="+1 Día Sobrio">＋1d</button>
            </div>
          ` : '<div class="metric-chip-archived-label">🏁 Meta Cumplida</div>'}
        </div>

        <!-- 8. E (Energía Sexual / Retención) -->
        <div class="metric-chip chip-e" data-metric="e" title="Retención: ${activeData.e.retentionDays}d limpio, ${activeData.e.ejaculations} caídas">
          <div class="metric-chip-header">
            <span class="metric-code-wrap">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="metric-chip-svg"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
              <span class="metric-code">E</span>
            </span>
            <span class="metric-streak success">+${activeData.e.retentionDays}d</span>
            <span class="metric-missed danger">-${activeData.e.ejaculations}</span>
          </div>
          <div class="metric-chip-body">
            <div class="mini-progress-track">
              <div class="mini-progress-fill purple" style="width: ${ePercent}%;"></div>
            </div>
            <span class="metric-ratio-text">${ePercent}% (${activeData.e.retentionDays}/${eTargetDays}d)</span>
          </div>
          ${!isHistorical ? `
            <div class="metric-chip-actions">
              <button type="button" class="btn-chip-inc" data-action="inc-e-ret" title="+1 Día Retención">＋Día</button>
              <button type="button" class="btn-chip-inc danger" data-action="inc-e-ejac" title="Registrar caída">－</button>
            </div>
          ` : '<div class="metric-chip-archived-label">Archivado</div>'}
        </div>

        <!-- 9. S (Suplementos) -->
        <div class="metric-chip chip-s" data-metric="s" title="Suplementos: +${activeData.s.days} consistentes / -${activeData.s.missedDays || 0} omitidos">
          <div class="metric-chip-header">
            <span class="metric-code-wrap">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="metric-chip-svg"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"></path><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"></line></svg>
              <span class="metric-code">S</span>
            </span>
            <span class="metric-streak success">+${activeData.s.days}</span>
            <span class="metric-missed danger">-${activeData.s.missedDays || 0}</span>
          </div>
          <div class="metric-chip-body">
            <span class="metric-subval">Adherencia activa</span>
          </div>
          ${!isHistorical ? `
            <div class="metric-chip-actions">
              <button type="button" class="btn-chip-inc" data-action="inc-s-day" title="+1 Día Suplementado">＋💊</button>
              <button type="button" class="btn-chip-inc danger" data-action="inc-s-missed" title="Día sin suplementar">－</button>
            </div>
          ` : '<div class="metric-chip-archived-label">Archivado</div>'}
        </div>

        <!-- 10. ELEMENTO PRODUCTIVO COMERCIAL (PCC, LL, DEMOS, WIN) -->
        <div class="metric-chip chip-prod" data-metric="prod">
          <div class="prod-chip-top">
            <div class="prod-title-group">
              <span class="prod-badge-code">PROD</span>
              <span class="prod-main-title">PRODUCTIVO</span>
              <span class="prod-sub-tag">Comercial ZentryOS</span>
            </div>
            <div class="prod-date-info">
              <span class="prod-date-pill">📅 ${prodData.todayDate}</span>
            </div>
          </div>

          <div class="prod-columns-grid">
            <!-- 1. PCC (Prospecciones) -->
            <div class="prod-sub-col">
              <div class="prod-sub-header">
                <span class="prod-code-tag tag-pcc">PCC</span>
                <span class="prod-sub-name" title="Prospección presencial en colegios">Prospección</span>
              </div>
              <div class="prod-sub-values">
                <span class="prod-val-today" data-prod-key="pcc" title="Clic para ingresar cifra de hoy">+${prodData.today.pcc || 0}</span>
                <span class="prod-val-total" title="Total acumulado en el protocolo">Acum: <strong>${prodData.totals.pcc || 0}</strong></span>
              </div>
              ${!isHistorical ? `
                <div class="prod-sub-actions">
                  <button type="button" class="btn-prod-ctrl btn-prod-add" data-action="prod-inc" data-prod="pcc" title="+1 Prospección">＋</button>
                  <button type="button" class="btn-prod-ctrl btn-prod-sub" data-action="prod-dec" data-prod="pcc" title="-1 Prospección">－</button>
                </div>
              ` : ''}
            </div>

            <!-- 2. LL (Llamadas) -->
            <div class="prod-sub-col">
              <div class="prod-sub-header">
                <span class="prod-code-tag tag-ll">LL</span>
                <span class="prod-sub-name" title="Llamadas y WhatsApp a directores y prospectos">Llamadas</span>
              </div>
              <div class="prod-sub-values">
                <span class="prod-val-today" data-prod-key="ll" title="Clic para ingresar cifra de hoy">+${prodData.today.ll || 0}</span>
                <span class="prod-val-total" title="Total acumulado en el protocolo">Acum: <strong>${prodData.totals.ll || 0}</strong></span>
              </div>
              ${!isHistorical ? `
                <div class="prod-sub-actions">
                  <button type="button" class="btn-prod-ctrl btn-prod-add" data-action="prod-inc" data-prod="ll" title="+1 Llamada">＋</button>
                  <button type="button" class="btn-prod-ctrl btn-prod-sub" data-action="prod-dec" data-prod="ll" title="-1 Llamada">－</button>
                </div>
              ` : ''}
            </div>

            <!-- 3. DEMOS (Demostraciones) -->
            <div class="prod-sub-col">
              <div class="prod-sub-header">
                <span class="prod-code-tag tag-demos">DEMO</span>
                <span class="prod-sub-name" title="Demostraciones de ZentryOS en vivo">Demos</span>
              </div>
              <div class="prod-sub-values">
                <span class="prod-val-today" data-prod-key="demos" title="Clic para ingresar cifra de hoy">+${prodData.today.demos || 0}</span>
                <span class="prod-val-total" title="Total acumulado en el protocolo">Acum: <strong>${prodData.totals.demos || 0}</strong></span>
              </div>
              ${!isHistorical ? `
                <div class="prod-sub-actions">
                  <button type="button" class="btn-prod-ctrl btn-prod-add" data-action="prod-inc" data-prod="demos" title="+1 Demo">＋</button>
                  <button type="button" class="btn-prod-ctrl btn-prod-sub" data-action="prod-dec" data-prod="demos" title="-1 Demo">－</button>
                </div>
              ` : ''}
            </div>

            <!-- 4. WIN (Ventas / Cierres) -->
            <div class="prod-sub-col">
              <div class="prod-sub-header">
                <span class="prod-code-tag tag-win">WIN</span>
                <span class="prod-sub-name" title="Ventas y cierres de contratos concretados">Ventas</span>
              </div>
              <div class="prod-sub-values">
                <span class="prod-val-today gold" data-prod-key="win" title="Clic para ingresar cifra de hoy">+${prodData.today.win || 0}</span>
                <span class="prod-val-total gold" title="Total acumulado en el protocolo">Acum: <strong>${prodData.totals.win || 0}</strong></span>
              </div>
              ${!isHistorical ? `
                <div class="prod-sub-actions">
                  <button type="button" class="btn-prod-ctrl btn-prod-add gold" data-action="prod-inc" data-prod="win" title="+1 Venta">＋</button>
                  <button type="button" class="btn-prod-ctrl btn-prod-sub" data-action="prod-dec" data-prod="win" title="-1 Venta">－</button>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- DESGLOSE DETALLADO DE MARCACIÓN (NC, COL, LL, CIT) -->
          <div class="prod-call-breakdown">
            <span class="call-breakdown-label">Marcación:</span>
            <span class="call-pill pill-nc" title="No contestó">NC: <strong>${prodData.today?.callDetails?.nc || 0}</strong></span>
            <span class="call-pill pill-col" title="Colgó">Col: <strong>${prodData.today?.callDetails?.col || 0}</strong></span>
            <span class="call-pill pill-ll" title="Volver a llamar">Ll: <strong>${prodData.today?.callDetails?.ll || 0}</strong></span>
            <span class="call-pill pill-cit" title="Cita agendada">Cit: <strong>${prodData.today?.callDetails?.cit || prodData.today?.demos || 0}</strong></span>
          </div>
        </div>
      </div>
        </div>

        <!-- PILAR ROMANO DERECHO -->
        <div class="tracker-roman-pillar tracker-pillar-right">
          <div class="pillar-fluting"></div>
          <div class="pillar-base-molding"></div>
        </div>
      </div>

      <!-- 3. BASE ESCALONADA ROMANA (ESTILÓBATO) -->
      <div class="tracker-roman-stylobate">
        <svg class="stylobate-svg" viewBox="0 0 400 16" preserveAspectRatio="none" width="100%" height="16">
          <defs>
            <linearGradient id="stylobate-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#dfd6c8"/>
              <stop offset="100%" stop-color="#a89a87"/>
            </linearGradient>
          </defs>
          <rect x="6" y="0" width="388" height="5" fill="#ded5c6" stroke="#685c4e" stroke-width="0.8"/>
          <rect x="0" y="5" width="400" height="11" fill="url(#stylobate-grad)" stroke="#4a3e30" stroke-width="1"/>
          <line x1="0" y1="5" x2="400" y2="5" stroke="#f2ebe2" stroke-width="0.8"/>
        </svg>
      </div>

      <!-- MODAL DE HISTORIAL DE PROTOCOLOS (ESTILO ARQUITECTURA ROMANA) -->
      <div class="protocols-history-modal" id="protocols-history-modal" style="display: none;">
        <div class="proto-modal-backdrop" id="proto-modal-backdrop"></div>
        <div class="proto-modal-card roman-modal-card">
          <!-- CORNISAMENTO ROMANO DEL MODAL -->
          <div class="proto-modal-roman-cornice">
            <svg viewBox="0 0 500 24" preserveAspectRatio="none" width="100%" height="24">
              <rect x="0" y="0" width="500" height="5" fill="#e8dfd3" />
              <line x1="0" y1="5" x2="500" y2="5" stroke="#786c5e" stroke-width="0.8" />
              <rect x="4" y="6" width="492" height="12" fill="url(#dentil-pattern)" />
              <line x1="0" y1="18" x2="500" y2="18" stroke="#5a4e3f" stroke-width="1" />
              <rect x="0" y="18" width="500" height="6" fill="#ded5c6" />
            </svg>
          </div>
          <div class="proto-modal-header">
            <div class="proto-modal-title-group">
              <!-- SVG INSIGNIA IMPERIAL ROMANA EN EL MODAL -->
              <div class="modal-roman-icon-wrap">
                <svg viewBox="0 0 28 28" width="22" height="22" fill="none">
                  <polygon points="14 3, 4 8, 24 8" fill="#dfd5c7" stroke="#4a3e30" stroke-width="1.3" stroke-linejoin="round"/>
                  <circle cx="14" cy="6.2" r="1.1" fill="#756858"/>
                  <rect x="3.5" y="8" width="21" height="2" fill="#ece5d9" stroke="#4a3e30" stroke-width="1"/>
                  <g stroke="#4a3e30" stroke-width="1" fill="#f5f0e8">
                    <rect x="5.2" y="10" width="2.8" height="11" rx="0.4"/>
                    <rect x="10.2" y="10" width="2.8" height="11" rx="0.4"/>
                    <rect x="15" y="10" width="2.8" height="11" rx="0.4"/>
                    <rect x="20" y="10" width="2.8" height="11" rx="0.4"/>
                  </g>
                  <path d="M6.6 11v9 M11.6 11v9 M16.4 11v9 M21.4 11v9" stroke="#8a7c6c" stroke-width="0.8"/>
                  <rect x="3.5" y="21" width="21" height="1.8" fill="#dfd6c8" stroke="#4a3e30" stroke-width="1"/>
                  <rect x="2" y="22.8" width="24" height="2.2" fill="#c4b8a7" stroke="#4a3e30" stroke-width="1"/>
                  <path d="M3 16C2.2 12.5 3.5 7.5 7 4.5" stroke="#b89c50" stroke-width="1.3" stroke-linecap="round"/>
                  <path d="M25 16C25.8 12.5 24.5 7.5 21 4.5" stroke="#b89c50" stroke-width="1.3" stroke-linecap="round"/>
                </svg>
              </div>
              <div>
                <h4 class="modal-roman-title">HISTORIAL DE PROTOCOLOS</h4>
                <span class="modal-roman-sub">Registro Biológico & Estados de Disciplina</span>
              </div>
            </div>
            <button type="button" class="btn-proto-modal-close" id="btn-close-proto-history">✕</button>
          </div>

          <div class="proto-modal-body">
            <p class="proto-modal-intro">Selecciona un protocolo para cargar sus métricas o gestionar el seguimiento biológico:</p>
            
            <div class="proto-cards-list">
              <!-- 1. PROTOCOLO PRE-ELROW (EN CURSO) -->
              <div class="proto-entry-card ${viewingId === 'pre-elrow' ? 'selected' : ''}" data-proto-id="pre-elrow">
                <div class="proto-entry-top">
                  <div class="proto-entry-title-wrap">
                    <span class="proto-phase-badge in-progress">🟢 En Curso</span>
                    <h5>Protocolo Pre-Elrow</h5>
                  </div>
                  <span class="proto-entry-dates">10 Sep 2026 – Presente</span>
                </div>
                <p class="proto-entry-desc">Protocolo activo: reactivación comercial de ZentryOS, recomposición biológica y disciplina estricta de 30 días.</p>
                <div class="proto-entry-footer">
                  <span class="proto-duration-pill">Fase: 30 días (10 Sep - 10 Oct)</span>
                  <button type="button" class="btn-select-proto ${viewingId === 'pre-elrow' ? 'btn-active' : ''}" data-select-id="pre-elrow">
                    ${viewingId === 'pre-elrow' ? '✓ Operando Actualmente' : 'Operar Protocolo Activo'}
                  </button>
                </div>
              </div>

              <!-- 2. PROTOCOLO DE SOBRIEDAD (COMPLETADO) -->
              <div class="proto-entry-card ${viewingId === 'sobriedad-80d' ? 'selected' : ''}" data-proto-id="sobriedad-80d">
                <div class="proto-entry-top">
                  <div class="proto-entry-title-wrap">
                    <span class="proto-phase-badge completed">🏁 Completado</span>
                    <h5>Protocolo de Sobriedad (80 Días)</h5>
                  </div>
                  <span class="proto-entry-dates">15 Jun 2026 – 03 Sep 2026 (80 días)</span>
                </div>
                <div class="proto-entry-highlights">
                  <span class="entry-hl-chip">🍺 <strong>80 días sobrio</strong> (100%)</span>
                  <span class="entry-hl-chip">⚡ <strong>20 días sin eyacular</strong> (Récord)</span>
                  <span class="entry-hl-chip">🚫 <strong>36d sin pornografía</strong></span>
                </div>
                <p class="proto-entry-desc">Fase culminada con éxito absoluto en abstinencia etílica y retención seminal sostenida.</p>
                <div class="proto-entry-footer">
                  <span class="proto-duration-pill">80 días completados</span>
                  <button type="button" class="btn-select-proto ${viewingId === 'sobriedad-80d' ? 'btn-active' : ''}" data-select-id="sobriedad-80d">
                    ${viewingId === 'sobriedad-80d' ? '✓ Viendo Métricas' : 'Ver Métricas Históricas'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function setupHabitTrackerEvents(container) {
  const trackerWidget = container.querySelector('#backlog-tracker-widget');
  if (!trackerWidget) return;

  const updateWidgetUI = () => {
    const currentData = getHabitTrackerData();
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = renderHabitTrackerHTML(currentData);
    const newWidget = tempDiv.firstElementChild;
    trackerWidget.replaceWith(newWidget);
    setupHabitTrackerEvents(container);
  };

  // 1. Action buttons on chips (active only when not historical)
  trackerWidget.querySelectorAll('.btn-chip-inc').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      const action = btn.getAttribute('data-action');
      const data = getHabitTrackerData();

      if (action === 'inc-ay-24') {
        data.ay.h24 = (data.ay.h24 || 0) + 1;
        data.ay.daysSince = (data.ay.daysSince || 0) + 1;
      } else if (action === 'inc-ay-48') {
        data.ay.h48 = (data.ay.h48 || 0) + 1;
        data.ay.daysSince = (data.ay.daysSince || 0) + 1;
      } else if (action === 'inc-ay-missed') {
        data.ay.missed = (data.ay.missed || 0) + 1;
        data.ay.daysSince = (data.ay.daysSince || 0) + 1;
      } else if (action === 'inc-lec-read') {
        data.lec.daysRead += 1;
      } else if (action === 'inc-lec-pages') {
        const p = prompt('¿Cuántas páginas leíste en tu última sesión?', data.lec.lastPages || '25');
        if (p !== null && !isNaN(parseInt(p))) {
          data.lec.lastPages = parseInt(p);
        }
      } else if (action === 'inc-lec-missed') {
        data.lec.daysMissed = (data.lec.daysMissed || 0) + 1;
      } else if (action === 'inc-am-5') {
        data.am.slot5to6 += 1;
      } else if (action === 'inc-am-6') {
        data.am.slot6to7 += 1;
      } else if (action === 'inc-am-missed') {
        data.am.missed = (data.am.missed || 0) + 1;
      } else if (action === 'inc-z-clean') {
        data.z.daysClean += 1;
      } else if (action === 'inc-z-consumed') {
        data.z.daysClean = 0;
        data.z.daysConsumed += 1;
      } else if (action === 'inc-fri-cold') {
        data.fri.coldDays += 1;
      } else if (action === 'inc-fri-missed') {
        data.fri.missedDays += 1;
      } else if (action === 'inc-ik-done') {
        data.ik.doneDays += 1;
      } else if (action === 'inc-ik-missed') {
        data.ik.missedDays += 1;
      } else if (action === 'inc-a-clean') {
        data.a.cleanDays += 1;
      } else if (action === 'inc-e-ret') {
        data.e.retentionDays = (data.e.retentionDays || 0) + 1;
      } else if (action === 'inc-e-ejac') {
        data.e.ejaculations = (data.e.ejaculations || 0) + 1;
        data.e.retentionDays = 0;
      } else if (action === 'inc-s-day') {
        data.s.days += 1;
      } else if (action === 'inc-s-missed') {
        data.s.missedDays = (data.s.missedDays || 0) + 1;
      }

      saveHabitTrackerData(data);
      updateWidgetUI();
    });
  });

  // 1.b Eventos de bloque productivo comercial (PCC, LL, Demos, WIN)
  trackerWidget.querySelectorAll('[data-action="prod-inc"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      const key = btn.getAttribute('data-prod');
      const data = getHabitTrackerData();
      const prod = getProductiveData(data);
      prod.today[key] = (prod.today[key] || 0) + 1;
      prod.history[prod.todayDate] = { ...prod.today };
      saveHabitTrackerData(data);
      updateWidgetUI();
    });
  });

  trackerWidget.querySelectorAll('[data-action="prod-dec"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      const key = btn.getAttribute('data-prod');
      const data = getHabitTrackerData();
      const prod = getProductiveData(data);
      prod.today[key] = Math.max(0, (prod.today[key] || 0) - 1);
      prod.history[prod.todayDate] = { ...prod.today };
      saveHabitTrackerData(data);
      updateWidgetUI();
    });
  });

  trackerWidget.querySelectorAll('.prod-val-today').forEach(span => {
    span.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      const key = span.getAttribute('data-prod-key');
      const labels = {
        pcc: 'Prospecciones en colegios (PCC)',
        ll: 'Llamadas a directores y prospectos (LL)',
        demos: 'Demostraciones en vivo de ZentryOS (Demos)',
        win: 'Ventas y cierres de contratos (WIN)'
      };
      const data = getHabitTrackerData();
      const prod = getProductiveData(data);
      const currentVal = prod.today[key] || 0;
      const input = prompt(`Ingresar cifra de HOY para ${labels[key] || key}:`, currentVal);
      if (input !== null) {
        const parsed = parseInt(input);
        if (!isNaN(parsed) && parsed >= 0) {
          prod.today[key] = parsed;
          prod.history[prod.todayDate] = { ...prod.today };
          saveHabitTrackerData(data);
          updateWidgetUI();
        }
      }
    });
  });

  // 2. Open Config Modal
  const configBtn = trackerWidget.querySelector('#btn-open-tracker-config');
  if (configBtn) {
    configBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      openHabitTrackerConfigModal(updateWidgetUI);
    });
  }

  // 3. Protocol History Modal Toggle
  const histBtn = trackerWidget.querySelector('#btn-open-protocol-history');
  const histModal = trackerWidget.querySelector('#protocols-history-modal');
  const closeHistBtn = trackerWidget.querySelector('#btn-close-proto-history');
  const backdrop = trackerWidget.querySelector('#proto-modal-backdrop');

  const openHistoryModal = () => {
    if (histModal) histModal.style.display = 'flex';
  };
  const closeHistoryModal = () => {
    if (histModal) histModal.style.display = 'none';
  };

  if (histBtn) {
    histBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openHistoryModal();
    });
  }
  if (closeHistBtn) {
    closeHistBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeHistoryModal();
    });
  }
  if (backdrop) {
    backdrop.addEventListener('click', closeHistoryModal);
  }

  // 4. Select Protocol in Modal
  trackerWidget.querySelectorAll('[data-select-id]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const protoId = btn.getAttribute('data-select-id');
      const pData = getProtocolsData();
      pData.viewingId = protoId;
      saveProtocolsData(pData);
      closeHistoryModal();
      updateWidgetUI();
    });
  });

  // 5. Return to Active Protocol button from historical banner
  const returnActiveBtn = trackerWidget.querySelector('#btn-return-active-proto');
  if (returnActiveBtn) {
    returnActiveBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const pData = getProtocolsData();
      pData.viewingId = 'pre-elrow';
      saveProtocolsData(pData);
      updateWidgetUI();
    });
  }
}

function openHabitTrackerConfigModal(onSaveCallback) {
  const modal = document.getElementById('tracker-modal');
  if (!modal) return;

  const data = getHabitTrackerData();

  // Populate inputs
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val ?? 0;
  };

  setVal('cfg-ay-days', data.ay.daysSince);
  setVal('cfg-ay-24', data.ay.h24);
  setVal('cfg-ay-48', data.ay.h48);
  setVal('cfg-ay-72', data.ay.h72);

  setVal('cfg-lec-read', data.lec.daysRead);
  setVal('cfg-lec-missed', data.lec.daysMissed);
  setVal('cfg-lec-pages', data.lec.lastPages);
  setVal('cfg-lec-days', data.lec.daysSince);

  setVal('cfg-am-5', data.am.slot5to6);
  setVal('cfg-am-6', data.am.slot6to7);
  setVal('cfg-am-late', data.am.missed);

  setVal('cfg-z-clean', data.z.daysClean);
  setVal('cfg-z-consumed', data.z.daysConsumed);

  setVal('cfg-fri-cold', data.fri.coldDays);
  setVal('cfg-fri-missed', data.fri.missedDays);

  setVal('cfg-ik-done', data.ik.doneDays);
  setVal('cfg-ik-missed', data.ik.missedDays);

  setVal('cfg-a-clean', data.a.cleanDays);
  setVal('cfg-a-target', data.a.targetDays);

  setVal('cfg-e-ret', data.e.retentionDays);
  setVal('cfg-e-noporn', data.e.pornFreeDays);
  setVal('cfg-e-ejac', data.e.ejaculations);

  setVal('cfg-s-days', data.s.days);

  const prod = getProductiveData(data);
  setVal('cfg-prod-pcc-today', prod.today.pcc);
  setVal('cfg-prod-pcc-total', prod.totals.pcc);
  setVal('cfg-prod-ll-today', prod.today.ll);
  setVal('cfg-prod-ll-total', prod.totals.ll);
  setVal('cfg-prod-demos-today', prod.today.demos);
  setVal('cfg-prod-demos-total', prod.totals.demos);
  setVal('cfg-prod-win-today', prod.today.win);
  setVal('cfg-prod-win-total', prod.totals.win);

  modal.classList.add('show');

  const closeModal = () => {
    modal.classList.remove('show');
  };

  document.getElementById('tracker-modal-close')?.addEventListener('click', closeModal, { once: true });
  document.getElementById('tracker-modal-cancel')?.addEventListener('click', closeModal, { once: true });

  // Botón Restaurar Pizarra Maestra previa (Protocolo 80D y rachas acumuladas)
  const restoreMasterBtn = document.getElementById('btn-restore-master-tracker');
  if (restoreMasterBtn) {
    restoreMasterBtn.onclick = () => {
      if (confirm('¿Restaurar las cifras acumuladas de tu Pizarra Maestra (Sobriedad 80D, 51d ayuno, retención, lectura, etc.)?')) {
        const masterData = {
          ay: { daysSince: 51, h24: 1, h48: 0, h72: 0, missed: 0 },
          lec: { daysSince: 7, daysRead: 7, daysMissed: 0, lastPages: 25 },
          am: { slot5to6: 1, slot6to7: 3, missed: 2 },
          z: { daysClean: 0, daysConsumed: 1 },
          fri: { coldDays: 15, missedDays: 31 },
          ik: { doneDays: 11, missedDays: 15 },
          a: { cleanDays: 80, targetDays: 90, missedDays: 0 },
          e: { retentionDays: 20, ejaculations: 0, pornFreeDays: 36 },
          s: { days: 12, missedDays: 0 },
          prod: {
            todayDate: getLocalDateString(),
            today: { pcc: 0, ll: 0, demos: 0, win: 0, callDetails: { nc: 0, col: 0, ll: 0, cit: 0 } },
            history: {},
            totals: { pcc: 45, ll: 180, demos: 24, win: 8 }
          }
        };
        saveHabitTrackerData(masterData);
        closeModal();
        if (onSaveCallback) onSaveCallback();
      }
    };
  }

  // Reset defaults button (Reiniciar a ceros limpios)
  const resetBtn = document.getElementById('btn-reset-tracker-defaults');
  if (resetBtn) {
    resetBtn.onclick = () => {
      if (confirm('¿Reiniciar todas las cifras del Bio-Tracker a 0 para iniciar un ciclo desde cero?')) {
        resetHabitTrackerDefaults();
        closeModal();
        if (onSaveCallback) onSaveCallback();
      }
    };
  }

  // Form submit
  const form = document.getElementById('tracker-config-form');
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      const getNum = (id) => parseInt(document.getElementById(id)?.value) || 0;

      const pccToday = getNum('cfg-prod-pcc-today');
      const pccTotal = getNum('cfg-prod-pcc-total');
      const llToday = getNum('cfg-prod-ll-today');
      const llTotal = getNum('cfg-prod-ll-total');
      const demosToday = getNum('cfg-prod-demos-today');
      const demosTotal = getNum('cfg-prod-demos-total');
      const winToday = getNum('cfg-prod-win-today');
      const winTotal = getNum('cfg-prod-win-total');

      const existingProd = getProductiveData(data);
      const updatedProd = {
        ...existingProd,
        today: {
          pcc: pccToday,
          ll: llToday,
          demos: demosToday,
          win: winToday
        },
        totals: {
          pcc: pccTotal,
          ll: llTotal,
          demos: demosTotal,
          win: winTotal
        }
      };
      updatedProd.history[updatedProd.todayDate] = { ...updatedProd.today };

      const updated = {
        ay: {
          daysSince: getNum('cfg-ay-days'),
          h24: getNum('cfg-ay-24'),
          h48: getNum('cfg-ay-48'),
          h72: getNum('cfg-ay-72')
        },
        lec: {
          daysSince: getNum('cfg-lec-days'),
          daysRead: getNum('cfg-lec-read'),
          daysMissed: getNum('cfg-lec-missed'),
          lastPages: getNum('cfg-lec-pages')
        },
        am: {
          slot5to6: getNum('cfg-am-5'),
          slot6to7: getNum('cfg-am-6'),
          missed: getNum('cfg-am-late')
        },
        z: {
          daysClean: getNum('cfg-z-clean'),
          daysConsumed: getNum('cfg-z-consumed')
        },
        fri: {
          coldDays: getNum('cfg-fri-cold'),
          missedDays: getNum('cfg-fri-missed')
        },
        ik: {
          doneDays: getNum('cfg-ik-done'),
          missedDays: getNum('cfg-ik-missed')
        },
        a: {
          cleanDays: getNum('cfg-a-clean'),
          targetDays: getNum('cfg-a-target') || 90,
          missedDays: 0
        },
        e: {
          retentionDays: getNum('cfg-e-ret'),
          pornFreeDays: getNum('cfg-e-noporn'),
          ejaculations: getNum('cfg-e-ejac')
        },
        s: {
          days: getNum('cfg-s-days'),
          missedDays: data.s.missedDays || 0
        },
        prod: updatedProd
      };

      saveHabitTrackerData(updated);
      closeModal();
      if (onSaveCallback) onSaveCallback();
    };
  }
}

let _activeEmbeddedCleanup = null;

function renderEmbeddedAppView({
  title,
  iframeTitle,
  src,
  pageIconHtml,
  toolbarIconHtml,
  themeClass = '',
  activeHashes = []
}) {
  if (typeof _activeEmbeddedCleanup === 'function') {
    _activeEmbeddedCleanup();
    _activeEmbeddedCleanup = null;
  }

  const workspace = document.querySelector('.workspace');
  if (workspace) {
    workspace.classList.add('minimal-view');
    workspace.classList.add('full-width-view');
    workspace.classList.add('embedded-app-locked');
  }
  document.documentElement.classList.add('embedded-app-locked');
  document.body.classList.add('embedded-app-locked');

  const pageTitleEl = document.getElementById('page-title');
  const pageIconEl = document.getElementById('page-icon');
  const propertiesEl = document.getElementById('properties-block');
  if (pageTitleEl) pageTitleEl.textContent = title;
  if (pageIconEl) pageIconEl.innerHTML = pageIconHtml;
  if (propertiesEl) propertiesEl.style.display = 'none';

  const container = document.getElementById('workspace-content');
  if (!container) return;

  container.innerHTML = `
    <div class="gestion-comercial-container erp-matrix-container ${themeClass}">
      <div class="crm-embedded-section erp-embedded-section ${themeClass}" id="erp-embedded-section">
        <div class="erp-toolbar">
          <div class="erp-toolbar-brand">
            <div class="erp-toolbar-icon">${toolbarIconHtml}</div>
            <div class="erp-toolbar-title">
              <span class="erp-toolbar-title-text">${title}</span>
              <span class="erp-live-pill">
                <span class="erp-live-dot"></span> En vivo
              </span>
            </div>
          </div>

          <div class="erp-toolbar-actions">
            <button id="reload-crm-btn" type="button" class="erp-action-btn erp-btn-reload" title="Recargar ${title}">
              <span>🔄</span>
              <span class="erp-btn-label">Recargar</span>
            </button>
            <button id="expand-erp-btn" type="button" class="erp-action-btn erp-btn-expand" aria-expanded="false" title="Expandir dentro de QZ-Hub">
              <span id="expand-erp-icon">⤢</span>
              <span id="expand-erp-label">Expandir</span>
            </button>
          </div>
        </div>

        <div class="crm-iframe-wrapper erp-iframe-wrapper">
          <iframe
            id="crm-embedded-iframe"
            src="${src}"
            title="${iframeTitle || title}"
            allow="clipboard-read; clipboard-write; camera; microphone; geolocation;"
          ></iframe>
        </div>
      </div>
    </div>
  `;

  const erpSection = document.getElementById('erp-embedded-section');
  const reloadBtn = document.getElementById('reload-crm-btn');
  const expandBtn = document.getElementById('expand-erp-btn');
  const expandIcon = document.getElementById('expand-erp-icon');
  const expandLabel = document.getElementById('expand-erp-label');

  if (reloadBtn) {
    reloadBtn.addEventListener('click', () => {
      const iframe = document.getElementById('crm-embedded-iframe');
      if (iframe) {
        iframe.src = iframe.src;
      }
    });
  }

  const setExpanded = (expanded) => {
    if (!erpSection || !expandBtn) return;
    erpSection.classList.toggle('is-erp-expanded', expanded);
    document.body.classList.toggle('erp-expanded-mode', expanded);
    expandBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    if (expandIcon) expandIcon.textContent = expanded ? '⤡' : '⤢';
    if (expandLabel) expandLabel.textContent = expanded ? 'Contraer' : 'Expandir';
  };

  if (expandBtn) {
    expandBtn.addEventListener('click', () => {
      const isNowExpanded = !erpSection.classList.contains('is-erp-expanded');
      setExpanded(isNowExpanded);
    });
  }

  const onEscCollapse = (e) => {
    if (e.key === 'Escape' && erpSection && erpSection.classList.contains('is-erp-expanded')) {
      setExpanded(false);
    }
  };
  window.addEventListener('keydown', onEscCollapse);

  // Prevent pull-to-refresh and outer rubber-band scroll on iPad/tablet/mobile chrome
  const onTouchMoveLock = (e) => {
    if (!e.target.closest('.erp-iframe-wrapper') && !e.target.closest('#rhizome-popup-overlay')) {
      e.preventDefault();
    }
  };
  document.addEventListener('touchmove', onTouchMoveLock, { passive: false });

  const cleanup = () => {
    document.documentElement.classList.remove('embedded-app-locked');
    document.body.classList.remove('embedded-app-locked');
    document.body.classList.remove('erp-expanded-mode');
    if (workspace) workspace.classList.remove('embedded-app-locked');
    document.removeEventListener('touchmove', onTouchMoveLock);
    window.removeEventListener('keydown', onEscCollapse);
    window.removeEventListener('hashchange', onHashCleanup);
  };

  const onHashCleanup = () => {
    const currentHash = (window.location.hash || '').toLowerCase();
    const stillActive = activeHashes.some((h) => currentHash.includes(h));
    if (!stillActive) {
      cleanup();
      if (_activeEmbeddedCleanup === cleanup) _activeEmbeddedCleanup = null;
    }
  };
  window.addEventListener('hashchange', onHashCleanup);
  _activeEmbeddedCleanup = cleanup;
}

const renderers = {
  home: () => {
    const workspace = document.querySelector('.workspace');
    if (workspace) {
      workspace.classList.add('minimal-view', 'full-width-view', 'rhizome-home-active');
    }
    document.body.setAttribute('data-module', 'hub');
    const propBlock = document.getElementById('properties-block');
    if (propBlock) propBlock.style.display = 'none';
    const wsHeader = document.querySelector('.workspace-header');
    if (wsHeader) wsHeader.style.display = 'none';
    const wsBanner = document.querySelector('.workspace-banner');
    if (wsBanner) wsBanner.style.display = 'none';

    const container = document.getElementById('workspace-content');
    renderRhizomeHome(container);
  },
  // 1. Kanban Backlog View
  backlog: () => {
    // Add backlog-view class to workspace
    const workspace = document.querySelector('.workspace');
    if (workspace) workspace.classList.add('backlog-view');

    document.getElementById('page-banner').style.background = "url('/backlog-banner.jpg') center center / cover no-repeat #f8f9fa";
    document.getElementById('page-icon').textContent = '📋';
    document.getElementById('page-title').textContent = 'Tablero Backlog';

    const container = document.getElementById('workspace-content');

        if (state.backlogMode === 'protocolo-30dias') {
      document.getElementById('properties-block').style.display = 'none';
      document.getElementById('page-banner').style.background = 'linear-gradient(135deg, #fee2e2 0%, #fef3c7 50%, #ecfdf5 100%)';
      document.getElementById('page-icon').textContent = '🔥';
      document.getElementById('page-title').textContent = 'Protocolo Pre-Elrow';
      renderProtocolo30DiasFullPage(container);
      setupProtocoloEvents(container, true);
      return;
    }

    if (state.backlogMode === 'selection') {
      document.querySelector('.workspace')?.classList.add('backlog-home-collage');
      document.getElementById('properties-block').style.display = 'none';
      const trackerData = getHabitTrackerData();

      container.innerHTML = `
        <div class="backlog-selection-layout">
          
          <!-- COLUMNA IZQUIERDA: HERO TIMEBLOCKING + BIO-TRACKER GAMIFICADO -->
          <div class="backlog-selection-left">
            
            <!-- RECUADRO 1: TIMEBLOCKING HERO -->
            <a href="#backlog/personal" class="backlog-hero-card">
              <div class="hero-card-header-compact">
                <div class="hero-card-icon-box">
                  <span class="hero-icon-clock">⏱️</span>
                </div>
                <div class="hero-card-content">
                  <h3 class="hero-card-title">TIMEBLOCKING</h3>
                </div>
              </div>
              <button type="button" class="btn-hero-enter">Abrir</button>
            </a>

            <!-- RECUADRO 2: BIO-TRACKER GAMIFICADO (CON HISTORIAL & SVGS) -->
            ${renderHabitTrackerHTML(trackerData)}

          </div>

          <!-- COLUMNA DERECHA: TARJETA ÚNICA DE TABLEROS + PREVIEW PROTOCOLO PRE-ELROW -->
          <div class="backlog-selection-right">
            
            <!-- TARJETA ÚNICA DE TABLEROS (DESPLEGABLE) -->
            <div class="consolidated-boards-card" id="consolidated-boards-card">
              <div class="consolidated-boards-header" id="btn-toggle-boards">
                <div class="consolidated-single-icon-wrap">
                  <span class="consolidated-single-icon">🗂️</span>
                </div>
                <div class="consolidated-header-text">
                  <h4 class="consolidated-title">TABLEROS</h4>
                </div>
                <button type="button" class="btn-toggle-boards">
                  <span>Ver</span>
                  <span class="dropdown-chevron">▼</span>
                </button>
              </div>

              <!-- MENÚ DESPLEGABLE DE TABLEROS -->
              <div class="consolidated-dropdown-wrapper" aria-hidden="true">
                <div class="consolidated-dropdown-menu" id="consolidated-boards-dropdown" style="display: flex;">
                  <a href="#backlog/quarz" class="dropdown-board-item quarz-item">
                    <img src="/assets/quarz/QUARZ_3D_Cuarzo_Vertical_QZ-removebg-preview.png" alt="QUARZ" class="dropdown-item-icon-img" style="width: 20px; height: 20px; max-width: 20px; max-height: 20px; object-fit: contain;" />
                    <div class="dropdown-item-info">
                      <strong>QUARZ</strong>
                    </div>
                    <span class="dropdown-arrow">➔</span>
                  </a>

                  <a href="#backlog/zentry" class="dropdown-board-item zentry-item">
                    <span class="dropdown-zentry-badge"><img src="/assets/zentry/zentry_logo_192.png" alt="Zentry" class="zentry-logo-badge-img" /></span>
                    <div class="dropdown-item-info">
                      <strong>ZENTRY</strong>
                    </div>
                    <span class="dropdown-arrow">➔</span>
                  </a>

                  <a href="#backlog/personal-board" class="dropdown-board-item personal-item">
                    <span class="dropdown-personal-badge">👤</span>
                    <div class="dropdown-item-info">
                      <strong>PERSONAL</strong>
                    </div>
                    <span class="dropdown-arrow">➔</span>
                  </a>

                  <a href="#backlog/global" class="dropdown-board-item global-item">
                    <span class="dropdown-global-badge" style="font-size: 16px;">🌐</span>
                    <div class="dropdown-item-info">
                      <strong>GLOBAL</strong>
                    </div>
                    <span class="dropdown-arrow">➔</span>
                  </a>
                </div>
              </div>
            </div>

            <!-- 2. BANCO DE IDEAS (GOOGLE KEEP) -->
            <div class="keep-entry-mount" id="keep-entry-mount">
              ${renderKeepEntryCardHTML()}
            </div>

            <!-- 3. TYPEDOWN STUDIO (MARKDOWN & DICTADO POR VOZ) -->
            <div class="typedown-entry-mount" id="typedown-entry-mount">
              ${renderTypeDownEntryCardHTML()}
            </div>

            <!-- 4. CONSTRUCCIONES (MURO DE AVANCE CONTINUO) -->
            <div class="construcciones-entry-mount" id="construcciones-entry-mount">
              <div class="keep-entry-card construcciones-entry-card" id="construcciones-entry-card">
                <div class="keep-entry-left">
                  <div class="keep-entry-icon-box construcciones-icon-box">🧱</div>
                  <div class="keep-entry-info">
                    <h3 class="keep-entry-title">Construcciones</h3>
                  </div>
                </div>
                <div class="keep-entry-right">
                  <a href="#construcciones" class="btn-open-keep-backpage btn-open-construcciones">
                    Abrir ${qzIcon('arrowRight', 14)}
                  </a>
                </div>
              </div>
            </div>

          </div>

        </div>
      `;

      // Evento para desplegar/contraer menú de tableros (Acordeón fluido sin salto)
      const toggleBoardsBtn = container.querySelector('#btn-toggle-boards');
      const boardsWrapper = container.querySelector('.consolidated-dropdown-wrapper');
      const boardsCard = container.querySelector('#consolidated-boards-card');
      if (toggleBoardsBtn && boardsWrapper && boardsCard) {
        toggleBoardsBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const willExpand = !boardsCard.classList.contains('is-expanded');
          boardsCard.classList.toggle('is-expanded', willExpand);
          boardsWrapper.setAttribute('aria-hidden', String(!willExpand));
          toggleBoardsBtn.setAttribute('aria-expanded', String(willExpand));
        });
      }

      // Eventos de Bio-Tracker
      setupHabitTrackerEvents(container);
      return;
    }

    // Journal Full Page mode → Dedicated Full-tab Journal Workspace
    if (state.backlogMode === 'journal') {
      renderJournalFullPage(container);
      return;
    }

    // Personal mode → Espacio Personal (timeblock + AI chat) & Personal Board (Protected by PIN 1212)
    if (state.backlogMode === 'personal' || state.backlogMode === 'personal-board') {
      if (!isPersonalUnlocked()) {
        document.getElementById('properties-block').style.display = 'none';
        document.getElementById('page-banner').style.display = 'none';
        document.querySelector('.workspace-header').style.display = 'none';
        renderPersonalLockScreen(container, state.backlogMode);
        return;
      }
    }

    if (state.backlogMode === 'personal') {
      document.getElementById('properties-block').style.display = 'none';
      document.getElementById('page-banner').style.display = 'none';
      document.querySelector('.workspace-header').style.display = 'none';
      renderEspacioPersonal(container);
      
      // Load and update calendar events in background if connected
      if (state.calendarConnected) {
        loadCalendarEvents().then(() => {
          renderEspacioPersonal(container);
        });
      }
      return;
    }

    document.getElementById('properties-block').style.display = 'none';
    const backlogBanner = document.getElementById('page-banner');
    if (backlogBanner) backlogBanner.style.display = 'block';
    container.innerHTML = `
      <div class="backlog-layout-grid">
        <!-- Left panel: 3 M.I.T. + Objetivos de la Semana (Stacked) -->
        <div class="backlog-left-col">
          <div class="mit-card glass-panel">
            <div class="mit-header">
              <span class="mit-icon">🎯</span>
              <h3 class="mit-title">3 Indispensables de Hoy</h3>
            </div>
            <div class="mit-list" id="mit-list-container">
              <!-- Loaded dynamically -->
            </div>
          </div>

          <div class="corkboard-widget glass-panel">
            <div class="corkboard-header">
              <span class="corkboard-icon">📌</span>
              <h3 class="corkboard-title">Objetivos de la Semana</h3>
            </div>
            <div class="corkboard-board" id="corkboard-objectives">
              <!-- Loaded dynamically -->
            </div>
          </div>
        </div>

        <!-- Center panel: Kanban Board -->
        <div class="backlog-center-col">
          <div class="backlog-header-controls">
            <span class="backlog-mode-badge">${state.backlogMode === 'zentry' ? 'Zentry' : (state.backlogMode === 'quarz' ? 'Quarz' : (state.backlogMode === 'global' ? 'Global' : 'Personal'))}</span>
          </div>

          <div class="filter-bar">
            <div class="filter-group">
              <label class="filter-label">${qzIcon('tag', 14)} Vertical:</label>
              <select id="filter-vertical" class="filter-select">
                <option value="all">Todas</option>
                <option value="tec">Técnica (02-arquitectura)</option>
                <option value="prod">Producto (01-vision)</option>
                <option value="mkt">Ventas / Marketing (03-ventas)</option>
              </select>
            </div>
            <div class="filter-group">
              <label class="filter-label">${qzIcon('zap', 14)} Prioridad:</label>
              <select id="filter-priority" class="filter-select">
                <option value="all">Todas</option>
                <option value="Alta">Alta</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
              </select>
            </div>
            <div class="filter-bar-actions">
              <button id="add-task-btn" class="btn-add-task">${qzIcon('plus', 14)} Nueva Tarea</button>
              <button id="reset-tasks-btn" class="btn-reset-tasks" title="Restaurar tareas por defecto del SSOT">${qzIcon('refresh', 14)} Restaurar</button>
            </div>
          </div>
          <div class="kanban-board">
            <div class="kanban-column" id="col-pendiente">
              <div class="column-header">
                <span class="column-title">${qzIcon('hourglass', 15)} Por Hacer</span>
                <span class="column-count" id="count-pendiente">0</span>
              </div>
              <div class="kanban-cards" id="cards-pendiente"></div>
            </div>
            <div class="kanban-column" id="col-progreso">
              <div class="column-header">
                <span class="column-title">${qzIcon('zap', 15)} En Curso</span>
                <span class="column-count" id="count-progreso">0</span>
              </div>
              <div class="kanban-cards" id="cards-progreso"></div>
            </div>
            <div class="kanban-column" id="col-completado">
              <div class="column-header">
                <span class="column-title">${qzIcon('checkCircle', 15)} Completado</span>
                <span class="column-count" id="count-completado">0</span>
              </div>
              <div class="kanban-cards" id="cards-completado"></div>
            </div>
          </div>
        </div>

        <!-- Right panel: Interactive Calendar View -->
        <div class="backlog-right-col">
          <div class="backlog-calendar-widget glass-panel">
            <div class="cal-widget-header">
              <div class="cal-header-left">
                <span class="cal-icon">📅</span>
                <h3 class="cal-widget-title">Calendario</h3>
              </div>
              <div class="cal-header-right">
                <span class="cal-unit-badge">${state.backlogMode === 'zentry' ? '⚡ Zentry' : (state.backlogMode === 'quarz' ? '🏢 Quarz' : (state.backlogMode === 'global' ? '🌐 Global' : '🧘 Personal'))}</span>
              </div>
            </div>

            <!-- Month Navigator -->
            <div class="cal-nav-bar">
              <button type="button" class="cal-nav-btn" id="cal-prev-month" title="Mes anterior">◀</button>
              <span class="cal-month-label" id="cal-month-label">Agosto 2026</span>
              <button type="button" class="cal-nav-btn" id="cal-next-month" title="Mes siguiente">▶</button>
              <button type="button" class="cal-today-btn" id="cal-today-btn" title="Ir a hoy">Hoy</button>
            </div>

            <!-- Calendar Grid -->
            <div class="cal-grid-container">
              <div class="cal-weekdays">
                <span>D</span><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span>
              </div>
              <div class="cal-days-grid" id="cal-days-grid">
                <!-- Generated dynamically -->
              </div>
            </div>

            <!-- Selected Day Scheduled Tasks -->
            <div class="cal-day-tasks-section">
              <div class="cal-day-tasks-header">
                <span class="cal-day-title" id="cal-selected-day-title">Actividades del Día</span>
                <button type="button" class="btn-cal-add-task" id="btn-cal-add-task" title="Programar tarea en este día">＋ Tarea</button>
              </div>
              <div class="cal-day-tasks-list" id="cal-day-tasks-list">
                <!-- Generated dynamically -->
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Render Cards
    renderKanbanCards();

    // Bind Filter Change events
    document.getElementById('filter-vertical').value = state.filters.vertical;
    document.getElementById('filter-priority').value = state.filters.priority;

    document.getElementById('filter-vertical').addEventListener('change', (e) => {
      state.filters.vertical = e.target.value;
      renderKanbanCards();
    });
    document.getElementById('filter-priority').addEventListener('change', (e) => {
      state.filters.priority = e.target.value;
      renderKanbanCards();
    });

    // Add task click listener
    document.getElementById('add-task-btn').addEventListener('click', () => {
      openTaskModalForCreate();
    });

    // Reset tasks listener
    document.getElementById('reset-tasks-btn').addEventListener('click', () => {
      if (confirm('¿Estás seguro de que deseas restaurar las tareas por defecto del SSOT? Esto borrará tus cambios locales.')) {
        localStorage.removeItem('zentry_tasks');
        initTasks();
        syncTasks(state.tasks);
        renderKanbanCards();
      }
    });

    // Render 3 M.I.T. Widget
    renderMITWidget();

    // Render Corkboard Objectives
    renderCorkboardObjectives();

    // Render Interactive Calendar View
    renderBacklogCalendar();

    // Setup Drag and Drop dropzones
    setupDragAndDrop();
  },

  // 2. Google Keep Notes View (Backpage)
  ideas: () => {
    const workspace = document.querySelector('.workspace');
    if (workspace) {
      workspace.classList.add('backlog-view');
      workspace.classList.add('full-width-view');
    }

    document.getElementById('page-banner').style.background = 'linear-gradient(135deg, #fef9c3 0%, #fef08a 50%, #fef3c7 100%)';
    document.getElementById('page-icon').textContent = '💡';
    document.getElementById('page-title').textContent = 'Banco de Ideas';
    document.getElementById('properties-block').style.display = 'none';

    const container = document.getElementById('workspace-content');
    container.innerHTML = `
      <div class="keep-backpage-wrapper">
        ${renderKeepNotesHTML()}
      </div>
    `;
    setupKeepNotesEvents(container);
  },

  // 2.5. TypeDown Studio View (Fixed Full-Viewport Markdown Editor + Voice Transcription)
  typedown: () => {
    const workspace = document.querySelector('.workspace');
    if (workspace) {
      workspace.classList.add('typedown-fixed-view');
      workspace.classList.add('full-width-view');
    }

    const pageBanner = document.getElementById('page-banner');
    const wsHeader = document.querySelector('.workspace-header');
    const propsBlock = document.getElementById('properties-block');
    if (pageBanner) pageBanner.style.display = 'none';
    if (wsHeader) wsHeader.style.display = 'none';
    if (propsBlock) propsBlock.style.display = 'none';

    const container = document.getElementById('workspace-content');
    container.innerHTML = renderTypeDownStudioHTML();
    setupTypeDownStudioEvents(container);
  },

  // 3. Metrics and KPIs View
  metrics: () => {
    const page = db.pages.find(p => p.filename === 'progreso-y-metricas.md');
    if (page) {
      renderers.doc(page.path);
    } else {
      document.getElementById('workspace-content').innerHTML = `<p>Documento de métricas no encontrado.</p>`;
    }
  },

  // 4. Branding and Colors (Mesa de Trabajo)
  // 4. Branding View (ZentryOS Brand Guide)
  branding: () => {
    document.getElementById('page-banner').style.background = 'linear-gradient(135deg, #1c142e 0%, #533B87 50%, #0c0d10 100%)';
    document.getElementById('page-icon').textContent = '🎨';
    document.getElementById('page-title').textContent = 'Brand Guide — ZentryOS';
    document.getElementById('properties-block').style.display = 'none';

    const container = document.getElementById('workspace-content');
    
    // ZentryOS Product Colors
    const zentryColors = [
      { name: 'Púrpura Zentry Dominante', hex: '#533B87', desc: 'Color institucional dominante de ZentryOS. Utilizado en botones activos, superficies primarias e identidad visual.' },
      { name: 'Lavanda Zentry Interactive', hex: '#D6C8FA', desc: 'Color de acento interactivo y tipografía destacada sobre superficies oscuras.' },
      { name: 'Verde Menta Neón', hex: '#C2F4E7', desc: 'Color de progreso, estados positivos, indicadores de éxito y métricas de caja.' },
      { name: 'Blanco Glacial', hex: '#EBF1F5', desc: 'Superficie glacial clara para fondos de tarjetas y bloques de información.' },
      { name: 'Negro Abisal', hex: '#0C0D10', desc: 'Color de fondo oscuro abisal para paneles de control y launchers.' }
    ];

    let html = `
      <div class="markdown-body">
        <h2 style="display:flex;align-items:center;gap:10px;"><img src="/assets/zentry/zentry_logo_192.png" alt="Zentry" class="zentry-logo-icon" style="width:28px;height:28px;" /> Sistema de Marca: ZentryOS (Producto Flagship)</h2>
        <p>Paleta gráfica oficial del ecosistema de gobernanza activa, launcher Android y PWA ZentryOS. Haz clic en cualquier tarjeta para copiar su código HEX.</p>
        <div class="color-swatch-grid">
    `;

    zentryColors.forEach(c => {
      html += `
        <div class="color-card" data-hex="${c.hex}" style="border: 1px solid rgba(83, 59, 135, 0.2); border-left: 4px solid ${c.hex}; border-radius: 10px;">
          <div class="color-preview" style="background-color: ${c.hex}; border: 1px solid rgba(0,0,0,0.1); border-radius: 8px;"></div>
          <div class="color-info">
            <span class="color-name" style="color: #533b87; font-weight: 700;">${c.name}</span>
            <span class="color-code" style="font-family: monospace;">${c.hex}</span>
            <span style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">${c.desc}</span>
          </div>
        </div>
      `;
    });

    html += `
        </div>
        <h2 style="margin-top: 40px;">✏️ Sistema Tipográfico ZentryOS</h2>
        <p>ZentryOS implementa su propio sistema tipográfico adaptado a móviles y dashboards:</p>
        <ul>
          <li><strong>Outfit</strong>: Tipografía principal moderna para cabeceras, títulos de módulos y tarjetas de producto ZentryOS.</li>
          <li><strong>Inter</strong>: Tipografía limpia para cuerpos de texto, tablas de prospectos, llamadas y descripciones.</li>
        </ul>
      </div>
      <div class="copy-toast" id="copy-toast">Código HEX copiado!</div>
    `;

    container.innerHTML = html;

    // Clipboard Listener
    container.querySelectorAll('.color-card').forEach(card => {
      card.addEventListener('click', () => {
        const hex = card.dataset.hex;
        navigator.clipboard.writeText(hex).then(() => {
          const toast = document.getElementById('copy-toast');
          toast.classList.add('show');
          setTimeout(() => {
            toast.classList.remove('show');
          }, 2000);
        });
      });
    });
  },

  // 5. IA Context View
  iacontext: () => {
    document.getElementById('page-banner').style.background = 'linear-gradient(135deg, #1c142e 0%, #0c0d10 100%)';
    document.getElementById('page-icon').textContent = '🤖';
    document.getElementById('page-title').textContent = 'Contextos de Inteligencia Artificial';
    document.getElementById('properties-block').style.display = 'none';

    const container = document.getElementById('workspace-content');
    
    const contexts = [
      {
        id: 'global',
        title: 'Manifiesto Global Completo',
        desc: 'Recopila toda la base de conocimientos unificada. Recomendado para agentes de IA de rol general (PMs o arquitectos de negocio).',
        file: 'zentryos-ssot-completo.md',
        emoji: '🌌',
        color: '#D6C8FA'
      },
      {
        id: '01',
        title: '01. Visión y Producto',
        desc: 'Contiene los pilares éticos y neurológicos, análisis de la adicción a pantallas y segmentación etaria.',
        file: 'ssot-01-vision-y-producto.md',
        emoji: '🧠',
        color: '#C2F4E7'
      },
      {
        id: '02',
        title: '02. Arquitectura Técnica MVP',
        desc: 'Detalla el Kiosk Mode en Android/iOS, bridges JS, telemetría Firestore, Gemini TTS y analítica.',
        file: 'ssot-02-arquitectura-tecnica.md',
        emoji: '💻',
        color: '#D6C8FA'
      },
      {
        id: '03',
        title: '03. Marketing y Ventas',
        desc: 'Estructura el guion de ventas, el DemoBook (slides, videos, evidencias) y Zentry Prospect (GAS/Sheets para captación de leads).',
        file: 'ssot-03-marketing-y-ventas.md',
        emoji: '🎭',
        color: '#C2F4E7'
      },
      {
        id: '04',
        title: '04. Operaciones y Roadmap',
        desc: 'Contiene hitos de las 4 fases, métricas DAU/LTV/CAC, banco de ideas de Keep y backlog de tareas.',
        file: 'ssot-04-operaciones-y-roadmap.md',
        emoji: '📅',
        color: '#D6C8FA'
      },
      {
        id: '05',
        title: '05. Mesa de Trabajo (Branding)',
        desc: 'Consolida la colorimetría HEX/HSL oficial (Púrpura, Lavanda, Menta), tipografías y recursos visuales.',
        file: 'ssot-05-mesa-de-trabajo.md',
        emoji: '🎨',
        color: '#C2F4E7'
      }
    ];

    let html = `
      <div class="markdown-body">
        <h2>🤖 Descarga de Contextos para Agentes Especializados</h2>
        <p style="margin-bottom: 24px;">Optimiza la ventana de contexto de tus chats de Gemini, Claude o ChatGPT descargando únicamente el segmento del SSOT que requiere tu agente de IA. Esto reduce el ruido cognitivo, acelera las respuestas y ahorra tokens.</p>
        
        <div class="ia-cards-grid">
    `;

    contexts.forEach(c => {
      html += `
        <div class="ia-card" style="border-left: 4px solid ${c.color}">
          <div class="ia-card-header">
            <span class="ia-card-emoji">${c.emoji}</span>
            <h3 class="ia-card-title">${c.title}</h3>
          </div>
          <p class="ia-card-desc">${c.desc}</p>
          <div class="ia-card-footer">
            <code class="ia-card-filename">${c.file}</code>
            <a href="/${c.file}" download="${c.file}" class="ia-download-btn">
              <span>📥 Descargar</span>
            </a>
          </div>
        </div>
      `;
    });

    html += `
        </div>
        
        <div class="ia-instruction-box">
          <h3>💡 Consejo Pro de Workflow: Google Drive & Gemini Extensions</h3>
          <p>
            Gracias a la sincronización automática de Google Drive, no tienes que descargar y subir archivos manualmente en cada chat. Cada una de estas verticales se guarda y actualiza automáticamente bajo el nombre de <code>ssot-actualizado.md</code> dentro de su respectiva subcarpeta <code>registro-diario</code> en Drive.
          </p>
          <p style="margin-top: 8px;">
            Solo escribe esto en el chat de Gemini Web (usando la extensión @Google Drive):
          </p>
          <pre><code>@Google Drive lee ssot-actualizado.md en la carpeta 02-arquitectura-tecnica y explícame el funcionamiento de...</code></pre>
        </div>
      </div>
    `;

    container.innerHTML = html;
  },

  // 6. Recursos Comerciales View (formerly DEMO / Demobook)
  demo: () => {
    const workspace = document.querySelector('.workspace');
    if (workspace) workspace.classList.add('minimal-view', 'demobook-tablet-fixed');

    document.getElementById('page-title').textContent = 'Recursos Comerciales';
    document.getElementById('page-icon').textContent = '💼';
    document.getElementById('properties-block').style.display = 'none';

    const container = document.getElementById('workspace-content');
    container.innerHTML = `
      <div class="demobook-minimal-container">
        <div class="demobook-columns-layout">
          
          <!-- Columna Izquierda: Preguntas de Bienestar, Slides, Features, Repertorio -->
          <div class="demobook-col-left">
            
            <!-- 1. Preguntas-Bienestar -->
            <a href="https://bienestar-chi.vercel.app/" target="_blank" rel="noopener noreferrer" class="demobook-card-link">
              <div class="demobook-card-minimal glass-panel">
                <div class="demobook-card-content">
                  <div class="demobook-card-icon-wrapper" style="background: rgba(59, 130, 246, 0.1); color: #2563eb;">
                    📋
                  </div>
                  <div class="demobook-card-title">Preguntas-Bienestar</div>
                </div>
                <span class="demobook-card-arrow">➔</span>
              </div>
            </a>

            <!-- 2. Slides - DEMO -->
            <a href="https://z-slides.web.app/" target="_blank" rel="noopener noreferrer" class="demobook-card-link">
              <div class="demobook-card-minimal glass-panel">
                <div class="demobook-card-content">
                  <div class="demobook-card-icon-wrapper" style="background: rgba(16, 185, 129, 0.1); color: #059669;">
                    📊
                  </div>
                  <div class="demobook-card-title">Slides</div>
                </div>
                <span class="demobook-card-arrow">➔</span>
              </div>
            </a>

            <!-- 3. DEMO Features -->
            <a href="#demofeatures" class="demobook-card-link">
              <div class="demobook-card-minimal glass-panel">
                <div class="demobook-card-content">
                  <div class="demobook-card-icon-wrapper" style="background: rgba(139, 92, 246, 0.12); color: #7c3aed;">
                    ✨
                  </div>
                  <div class="demobook-card-title" style="display: flex; align-items: center; gap: 8px;">
                    Features
                    <span style="font-size: 10px; font-weight: 700; background: rgba(139, 92, 246, 0.15); color: #6d28d9; padding: 2px 8px; border-radius: 6px;">SANDBOX</span>
                  </div>
                </div>
                <span class="demobook-card-arrow">➔</span>
              </div>
            </a>

            <!-- 4. Repertorio -->
            <a href="#repertorio" class="demobook-card-link">
              <div class="demobook-card-minimal glass-panel">
                <div class="demobook-card-content">
                  <div class="demobook-card-icon-wrapper" style="background: rgba(236, 72, 153, 0.1); color: #db2777;">
                    🎭
                  </div>
                  <div class="demobook-card-title">Repertorio</div>
                </div>
                <span class="demobook-card-arrow">➔</span>
              </div>
            </a>

          </div>

          <!-- Línea Separadora Central Delgada -->
          <div class="demobook-col-divider"></div>

          <!-- Columna Derecha: Manual de Pre-Cierres -->
          <div class="demobook-col-right">
            
            <!-- Manual de Pre-Cierres -->
            <a href="#precierres" class="demobook-card-link">
              <div class="demobook-card-minimal glass-panel">
                <div class="demobook-card-content">
                  <div class="demobook-card-icon-wrapper" style="background: rgba(245, 158, 11, 0.1); color: #d97706;">
                    📑
                  </div>
                  <div class="demobook-card-title">Manual de Pre-Cierres</div>
                </div>
                <span class="demobook-card-arrow">➔</span>
              </div>
            </a>

          </div>

        </div>
      </div>
    `;
  },
  demobook: function() {
    this.demo();
  },

  // 6.0. DEMO Features View
  demofeatures: () => {
    const workspace = document.querySelector('.workspace');
    if (workspace) workspace.classList.add('minimal-view');

    document.getElementById('page-title').textContent = 'DEMO Features';
    document.getElementById('page-icon').textContent = '✨';
    document.getElementById('properties-block').style.display = 'none';

    const features = [
      {
        name: 'Isla Dinámica Multimodal',
        icon: '🏝️',
        url: 'https://zf-isla-dinamica.web.app',
        displayUrl: 'zf-isla-dinamica.web.app',
        tag: 'GEMINI 2.5',
        desc: 'Isla multimodal con visión en vivo, cámara dual/BeReal y voz en tiempo real.',
        badgeColor: 'rgba(83, 59, 135, 0.1)',
        textColor: '#533B87'
      },
      {
        name: 'Caja de Skinner',
        icon: '🎰',
        url: 'https://zf-skinner-box.web.app',
        displayUrl: 'zf-skinner-box.web.app',
        tag: 'VR-7 CONDICIONAMIENTO',
        desc: 'Simulador de micro-videos que expone la degradación de atención y refuerzo variable.',
        badgeColor: 'rgba(239, 68, 68, 0.1)',
        textColor: '#dc2626'
      },
      {
        name: 'Dashboard Parental',
        icon: '🛡️',
        url: 'https://zf-parental-d.web.app',
        displayUrl: 'zf-parental-d.web.app',
        tag: 'COCKPIT & CASINO WOW',
        desc: 'Supervisión en vivo para padres con vista analítica y máquina tragamonedas reactiva.',
        badgeColor: 'rgba(59, 130, 246, 0.1)',
        textColor: '#2563eb'
      },
      {
        name: 'Z-Art Creative Studio',
        icon: '🎨',
        url: 'https://zf-creative-studio.web.app',
        displayUrl: 'zf-creative-studio.web.app',
        tag: 'CREATIVE AI',
        desc: 'Lienzo de ilustración y mini-apps lúdicas con paleta Zentry sin patrones adictivos.',
        badgeColor: 'rgba(16, 185, 129, 0.1)',
        textColor: '#059669'
      },
      {
        name: 'Bio-Morph Canvas',
        icon: '🧬',
        url: 'https://z-bio-morph.web.app',
        displayUrl: 'z-bio-morph.web.app',
        tag: 'INFANCIA (2-5 AÑOS)',
        desc: 'Entorno háptico de física biomórfica adaptativa para estimulación sensorial temprana.',
        badgeColor: 'rgba(217, 70, 239, 0.1)',
        textColor: '#a21caf'
      },
      {
        name: 'Consola Zentry Admin',
        icon: '⚡',
        url: 'https://zf-admin.web.app',
        displayUrl: 'zf-admin.web.app',
        tag: 'GOBERNANZA & FLOTA',
        desc: 'Monitor de flota en tiempo real, latencias de Firestore y auditoría de seguridad.',
        badgeColor: 'rgba(245, 158, 11, 0.1)',
        textColor: '#d97706'
      }
    ];

    const container = document.getElementById('workspace-content');
    container.innerHTML = `
      <div class="demobook-minimal-container">
        <div style="display: flex; justify-content: flex-end; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
          <span style="font-size: 11px; font-weight: 700; color: #059669; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 4px 12px; border-radius: 20px; display: inline-flex; align-items: center; gap: 6px;">
            <span style="width: 6px; height: 6px; border-radius: 50%; background: #10b981;"></span>
            6 Micro-PWAs Online (quarz-group)
          </span>
        </div>

        <div style="margin-bottom: 20px;">
          <h2 style="font-family: var(--font-family-title); font-size: 20px; font-weight: 700; color: #0f172a; margin: 0 0 4px 0;">Micro-PWAs Comerciales (DEMO Features)</h2>
          <p style="font-size: 13px; color: #64748b; margin: 0;">Entornos web y piezas del sistema operativo aisladas para presentaciones comerciales en vivo.</p>
        </div>

        <div class="demobook-grid">
          ${features.map(feat => `
            <a href="${feat.url}" target="_blank" rel="noopener noreferrer" class="demobook-card-link">
              <div class="demobook-card-minimal glass-panel" style="padding: 20px 22px; border-radius: 14px; border: 1px solid rgba(15, 23, 42, 0.08); background: #ffffff; height: 100%; box-sizing: border-box;">
                <div class="demobook-card-content" style="gap: 16px; width: 100%;">
                  <div style="width: 44px; height: 44px; border-radius: 10px; background: rgba(83, 59, 135, 0.08); display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0;">
                    ${feat.icon}
                  </div>
                  <div style="flex: 1; min-width: 0;">
                    <div class="demobook-card-title" style="font-size: 15.5px; margin-bottom: 3px; color: #0f172a; display: flex; align-items: center; justify-content: space-between; gap: 8px;">
                      <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${feat.name}</span>
                      <span style="font-size: 9.5px; font-weight: 700; background: ${feat.badgeColor}; color: ${feat.textColor}; padding: 2px 7px; border-radius: 6px; flex-shrink: 0;">${feat.tag}</span>
                    </div>
                    <div style="font-size: 11.5px; color: #533B87; font-family: monospace; font-weight: 600; margin-bottom: 3px;">${feat.displayUrl}</div>
                    <div style="font-size: 12px; color: #64748b; line-height: 1.4;">${feat.desc}</div>
                  </div>
                </div>
                <span class="demobook-card-arrow" style="font-size: 16px; margin-left: 12px; color: #533B87;">➔</span>
              </div>
            </a>
          `).join('')}
        </div>
      </div>
    `;
  },

  // 6.1. Accesos Directos a Ecosistema ZentryOS
  accesos: () => {
    const workspace = document.querySelector('.workspace');
    if (workspace) workspace.classList.add('minimal-view');

    document.getElementById('page-title').textContent = 'Accesos';
    document.getElementById('page-icon').textContent = '🔗';
    document.getElementById('properties-block').style.display = 'none';

    const container = document.getElementById('workspace-content');
    container.innerHTML = `
      <div class="demobook-minimal-container">
        <div class="wt-section-header">
          <h2 style="font-family: var(--font-family-title); font-size: 20px; font-weight: 700; color: #0f172a; margin: 0;">Plataformas & Portales ZentryOS</h2>
        </div>

        <div class="demobook-grid">
          
          <!-- 1. ZENTRY PARENT DASHBOARD -->
          <a href="https://zentry-parent-dashboard.vercel.app/" target="_blank" rel="noopener noreferrer" class="demobook-card-link">
            <div class="demobook-card-minimal glass-panel wt-compact-card">
              <div class="demobook-card-content" style="gap: 14px;">
                <div style="width: 40px; height: 40px; border-radius: 10px; background: rgba(59, 130, 246, 0.1); display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;">
                  🛡️
                </div>
                <div>
                  <div class="demobook-card-title" style="font-size: 15px; margin-bottom: 2px; color: #0f172a;">Zentry Parent Dashboard</div>
                  <div style="font-size: 11.5px; color: #3b82f6; font-family: monospace;">zentry-parent-dashboard.vercel.app</div>
                </div>
              </div>
              <span class="demobook-card-arrow" style="font-size: 16px; margin-left: 10px;">➔</span>
            </div>
          </a>

          <!-- 2. ZENTRYOS WEB -->
          <a href="https://zentryos.web.app/" target="_blank" rel="noopener noreferrer" class="demobook-card-link">
            <div class="demobook-card-minimal glass-panel wt-compact-card">
              <div class="demobook-card-content" style="gap: 14px;">
                <div style="width: 40px; height: 40px; border-radius: 10px; background: rgba(16, 185, 129, 0.1); display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;">
                  <img src="/assets/zentry/zentry_logo_192.png" alt="ZentryOS" style="width: 26px; height: 26px; object-fit: contain; border-radius: 6px;" />
                </div>
                <div>
                  <div class="demobook-card-title" style="font-size: 15px; margin-bottom: 2px; color: #0f172a;">ZentryOS Web</div>
                  <div style="font-size: 11.5px; color: #10b981; font-family: monospace;">zentryos.web.app</div>
                </div>
              </div>
              <span class="demobook-card-arrow" style="font-size: 16px; margin-left: 10px;">➔</span>
            </div>
          </a>

          <!-- 3. ZENTRYOS ADMIN -->
          <a href="https://zentryos-admin.web.app/" target="_blank" rel="noopener noreferrer" class="demobook-card-link">
            <div class="demobook-card-minimal glass-panel wt-compact-card">
              <div class="demobook-card-content" style="gap: 14px;">
                <div style="width: 40px; height: 40px; border-radius: 10px; background: rgba(139, 92, 246, 0.1); display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;">
                  ⚡
                </div>
                <div>
                  <div class="demobook-card-title" style="font-size: 15px; margin-bottom: 2px; color: #0f172a;">ZentryOS Admin</div>
                  <div style="font-size: 11.5px; color: #8b5cf6; font-family: monospace;">zentryos-admin.web.app</div>
                </div>
              </div>
              <span class="demobook-card-arrow" style="font-size: 16px; margin-left: 10px;">➔</span>
            </div>
          </a>

        </div>
      </div>
    `;
  },

  // 6.2. Manual de Pre-Cierres View
  precierres: () => {
    const workspace = document.querySelector('.workspace');
    if (workspace) workspace.classList.add('minimal-view');

    document.getElementById('page-title').textContent = 'Manual de Pre-Cierres';
    document.getElementById('page-icon').textContent = '🏷️';
    document.getElementById('properties-block').style.display = 'none';

    const container = document.getElementById('workspace-content');
    container.innerHTML = `
      <div class="precierres-container">
        <div class="precierres-header-bar">
          <div>
            <h2 class="precierres-title">Arsenal Dialéctico de Pre-Cierres Comerciales</h2>
          </div>
        </div>

        <div class="precierres-catalog-grid">
          
          <!-- PRE-CIERRE 01: REMATE DE HORAS -->
          <div class="precierre-main-card glass-panel">
            <div class="precierre-card-top">
              <div class="precierre-badge-wrap">
                <span class="precierre-id-badge">PRE-CIERRE #01</span>
                <span class="precierre-status-badge hot">🔥 ALTA CONVERSIÓN</span>
              </div>
              <span class="precierre-target-tag">Objeción: "¿Por qué cuesta?" / "¿Por qué no dejarlo en TikTok/YouTube gratis?"</span>
            </div>

            <div class="precierre-hero-grid">
              <div class="precierre-hero-img-box">
                <img src="/assets/remate-horas.jpg" alt="Remate de Horas" class="precierre-img" />
                <div class="precierre-img-caption">⏳ La Paradoja del Tiempo vs. El Negocio de META</div>
              </div>
              <div class="precierre-hero-stats">
                <div class="precierre-stat-pill">
                  <span class="stat-icon">💰</span>
                  <div>
                    <strong class="stat-number">+S/ 412 Millones</strong>
                    <span class="stat-desc">Facturación de META en Perú ($110M USD/año)</span>
                  </div>
                </div>
                <div class="precierre-stat-pill">
                  <span class="stat-icon">👥</span>
                  <div>
                    <strong class="stat-number">31 Millones</strong>
                    <span class="stat-desc">Usuarios peruanos activos drenados diariamente</span>
                  </div>
                </div>
                <div class="precierre-stat-pill danger">
                  <span class="stat-icon">⏱️</span>
                  <div>
                    <strong class="stat-number">1 Céntimo / Hora</strong>
                    <span class="stat-desc">Lo que META gana de ti (S/ 14.00 al año)</span>
                  </div>
                </div>
                <div class="precierre-stat-pill gold">
                  <span class="stat-icon">💎</span>
                  <div>
                    <strong class="stat-number">S/ 14,690 PEN</strong>
                    <span class="stat-desc">Valor productivo real de las horas que regalas</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Guion Dialéctico Completo -->
            <div class="precierre-script-section">
              <div class="script-header">
                <h3 style="font-size: 14.5px; color: #0f172a; margin: 0;">📜 Guion Dialéctico Paso a Paso (Para el Asesor)</h3>
                <button type="button" class="btn-copy-script" onclick="navigator.clipboard.writeText(document.getElementById('script-remate-text').innerText); alert('✅ Guion copiado al portapapeles');">📋 Copiar Guion</button>
              </div>

              <div id="script-remate-text" class="precierre-script-content">
                <div class="script-block question">
                  <span class="script-role">🗣️ Asesor:</span>
                  <p><em>"¿Alguien sabe por qué las redes sociales son gratis?"</em></p>
                  <span class="script-expected">➔ Esperar respuesta del padre (Sí/No).</span>
                </div>

                <div class="script-block narrative">
                  <span class="script-role">🗣️ Asesor:</span>
                  <p><em>"Es por los anuncios. META no te cobra con dinero, <strong>te cobra con la atención de tus hijos</strong>. Se los pongo así:"</em></p>
                </div>

                <div class="script-block paradox">
                  <span class="script-role">💡 La Paradoja del Millón de Dólares:</span>
                  <p><strong>"Si yo te pagara un millón de dólares con la única condición de que mañana morirás, ¿los aceptarías?"</strong></p>
                  <span class="script-expected">➔ Respuesta unánime del padre: <strong>NO</strong>.</span>
                </div>

                <div class="script-block punchline">
                  <span class="script-role">🎯 Anclaje de Valor:</span>
                  <p><em>"Eso quiere decir que para ti el resto de tus días y el futuro de tus hijos valen mucho más que un millón, ¿verdad?"</em></p>
                  <span class="script-expected">➔ Respuesta: <strong>SÍ</strong>.</span>
                </div>

                <div class="script-block breakdown">
                  <span class="script-role">📊 Demolición Numérica (La Ecuación del Drenaje):</span>
                  <p><em>"Pero ¿sabías que META y las plataformas de consumo hacen que esos días valgan menos? Te lo explico:<br><br>
                  Meta factura a nivel global más de 200,000 millones de dólares. En el Perú nada más, se estima que facturan unos <strong>110 millones de dólares al año (más de 412 millones de soles)</strong>, generados por aproximadamente 31 millones de usuarios activos. Eso quiere decir que, por persona, Meta gana unos <strong>14 soles al año</strong>.<br><br>
                  Si Meta gana apenas <strong>1 céntimo de sol por cada hora</strong> que pasas en su pantalla, significa que está drenando el verdadero valor productivo de tu familia. Si el ingreso promedio urbano es de unos 2,000 soles al mes, en el acumulado del tiempo que les regalas, <strong>META te está comprando 14,690 soles del valor real de tus horas a cambio de solo 14 soles</strong>."</em></p>
                </div>

                <div class="script-block closing">
                  <span class="script-role">🔥 Conclusión Inapelable:</span>
                  <p><strong>"Básicamente, estás rematando el activo más valioso de tus hijos —que es su tiempo y desarrollo neuronal— para hacer millonario a otro. ZentryOS devuelve el control absoluto a las manos del padre."</strong></p>
                </div>
              </div>

              <div class="precierre-actions-bar" style="margin-top: 14px;">
                <a href="https://z-slides.web.app/" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="font-size: 12px; display: inline-flex; align-items: center; gap: 6px; text-decoration: none;">
                  <span>🚀 Probar en Diapositivas Interactivas (Slide 4)</span>
                </a>
              </div>
            </div>
          </div>

          <!-- Próximos Pre-Cierres Placeholder -->
          <div class="precierre-placeholder-grid">
            <div class="precierre-mini-card">
              <div class="mini-card-header">
                <span class="mini-id">PRE-CIERRE #02</span>
                <span class="mini-status">En Desarrollo</span>
              </div>
              <h4>La Analogía del Excel y la Personalización</h4>
              <p>Cómo justificar el valor de una licencia de software frente al costo de contratar tutores privados.</p>
            </div>

            <div class="precierre-mini-card">
              <div class="mini-card-header">
                <span class="mini-id">PRE-CIERRE #03</span>
                <span class="mini-status">En Desarrollo</span>
              </div>
              <h4>El Costo Invisible del Déficit de Atención</h4>
              <p>La ecuación del rendimiento escolar y el costo futuro de no intervenir a tiempo.</p>
            </div>
          </div>

        </div>
      </div>
    `;
  },

  // 6.3. Repertorio View (Catálogo Magazine & Presentación de Oferta)
  repertorio: () => {
    renderRepertorioView();
  },

  // 6.4. Sorteo y Regalos View
  'sorteo-regalos': () => {
    repertorioState.viewMode = 'sorteo-regalos';
    renderRepertorioView();
  },
  sorteo: () => {
    repertorioState.viewMode = 'sorteo-regalos';
    renderRepertorioView();
  },

  // 6.5. Gestión Comercial & Zentry ERP View
  prospeccion: () => {
    renderEmbeddedAppView({
      title: 'Zentry ERP',
      iframeTitle: 'Zentry ERP - Gestión Comercial',
      src: 'https://zentry-erp.web.app/',
      pageIconHtml: '🎯',
      toolbarIconHtml: '📊',
      themeClass: 'erp-theme-zentry',
      activeHashes: ['prospeccion', 'gestion-comercial']
    });
  },

  // 6.6. Empresas Aliadas — Vitality Core (ERP Vitality)
  'vitality-core': () => {
    renderEmbeddedAppView({
      title: 'Vitality Core',
      iframeTitle: 'Vitality Core - ERP & Gestión Comercial',
      src: 'https://vitality-erp.web.app/',
      pageIconHtml: '<img src="/assets/aliados/vitality_core_logo.png" alt="Vitality Core" class="page-icon-brand-img" />',
      toolbarIconHtml: '<img src="/assets/aliados/vitality_core_logo.png" alt="Vitality Core" class="erp-toolbar-logo-img" />',
      themeClass: 'erp-theme-vitality',
      activeHashes: ['vitality-core']
    });
  },

  // 6.7. Empresas Aliadas — Papi Ranking
  'papi-ranking': () => {
    renderEmbeddedAppView({
      title: 'Papi Ranking',
      iframeTitle: 'Papi Ranking - Plataforma Oficial',
      src: 'https://papi-ranking.web.app/',
      pageIconHtml: '<img src="/assets/aliados/papi_ranking_logo.png" alt="Papi Ranking" class="page-icon-brand-img is-rounded" />',
      toolbarIconHtml: '<img src="/assets/aliados/papi_ranking_logo.png" alt="Papi Ranking" class="erp-toolbar-logo-img is-rounded" />',
      themeClass: 'erp-theme-papi',
      activeHashes: ['papi-ranking']
    });
  },

  // 6. Tools View (QZ TERMINAL COCKPIT & AGY DAEMON REMOTE ACCESS)
  remote: () => {
    renderQuarzRemote();
  },

  herramientas: () => {
    const workspace = document.querySelector('.workspace');
    if (workspace) {
      workspace.classList.add('full-width-view');
    }

    document.getElementById('page-banner').style.background = 'linear-gradient(135deg, #0b0f19 0%, #1e293b 50%, #0b0f19 100%)';
    document.getElementById('page-icon').textContent = '💻';
    document.getElementById('page-title').textContent = 'QZ TERMINAL COCKPIT';
    document.getElementById('properties-block').style.display = 'none';

    const container = document.getElementById('workspace-content');

    const STORAGE_HOST_KEY = 'qz_terminal_host';
    const STORAGE_PORT_KEY = 'qz_terminal_port';
    const DEFAULT_HOST = '100.105.162.78';
    const DEFAULT_PORT = '7681';

    let currentHost = localStorage.getItem(STORAGE_HOST_KEY) || DEFAULT_HOST;
    let currentPort = localStorage.getItem(STORAGE_PORT_KEY) || DEFAULT_PORT;

    const buildTerminalUrl = () => `http://${currentHost}:${currentPort}`;

    container.innerHTML = `
      <div class="terminal-cockpit-wrapper">
        
        <!-- Top Control Bar -->
        <div class="terminal-control-bar">
          <div class="terminal-status-group">
            <span class="terminal-status-pill">
              <span id="term-status-dot" class="terminal-status-dot"></span>
              <span id="term-status-text">Terminal Daemon</span>
            </span>
            <span id="term-host-display" class="terminal-host-pill" title="Click para cambiar Host / IP">
              📡 <span id="term-host-text">${currentHost}:${currentPort}</span>
            </span>
          </div>

          <div class="terminal-actions-group">
            <button type="button" id="btn-term-popout" class="btn-terminal-primary" title="Abrir terminal en pestaña nueva o pantalla completa (Ideal para iPad)">
              ⚡ Pantalla Completa / iPad Tab
            </button>
            <button type="button" id="btn-term-reload" class="btn-terminal-action" title="Recargar Terminal">
              🔄 Recargar
            </button>
            <button type="button" id="btn-term-config" class="btn-terminal-action" title="Configurar Host y Puerto">
              ⚙️ Red
            </button>
            <button type="button" id="btn-term-daemon-info" class="btn-terminal-action" title="Instrucciones para iniciar el Daemon">
              🚀 Daemon PC
            </button>
          </div>
        </div>

        <!-- Terminal Frame Container -->
        <div class="terminal-frame-container">
          <iframe 
            id="qz-terminal-frame" 
            class="terminal-iframe" 
            src="${buildTerminalUrl()}" 
            allow="clipboard-read; clipboard-write; fullscreen"
            title="QZ AGY Terminal">
          </iframe>
        </div>

        <!-- Quick Commands Bar -->
        <div class="terminal-quick-bar">
          <span class="terminal-quick-label">⚡ Atajos AGY:</span>
          <div class="terminal-chip-list">
            <button type="button" class="terminal-chip" data-cmd="agy"><span>🤖</span> agy</button>
            <button type="button" class="terminal-chip" data-cmd="agy /goal "><span>🎯</span> agy /goal</button>
            <button type="button" class="terminal-chip" data-cmd="git status"><span>🌿</span> git status</button>
            <button type="button" class="terminal-chip" data-cmd="cd D:\\1_jose_angel\\1_GitHub\\Quarz\\QZ-HUB"><span>📁</span> cd QZ-HUB</button>
            <button type="button" class="terminal-chip" data-cmd="npx vite build"><span>📦</span> npx vite build</button>
            <button type="button" class="terminal-chip" data-cmd="clear"><span>🧹</span> clear</button>
          </div>
        </div>

      </div>

      <!-- Network Config Modal -->
      <div id="terminal-config-modal" class="modal-overlay" style="display: none;">
        <div class="modal-content glass-modal" style="max-width: 480px;">
          <div class="modal-header">
            <h2 class="modal-task-id" style="font-size: 16px;">⚙️ Configurar Conexión de Terminal</h2>
            <button type="button" id="btn-close-term-config" class="modal-close-btn">&times;</button>
          </div>
          <div class="modal-body" style="display: flex; flex-direction: column; gap: 14px; padding: 16px 0;">
            <p style="font-size: 12px; color: var(--text-muted); margin: 0; line-height: 1.5;">
              Configura la IP y puerto de tu PC para transmitir la terminal mediante <strong>Tailscale</strong> o conexión local.
            </p>

            <div style="display: flex; gap: 8px;">
              <button type="button" id="btn-preset-tailscale" class="btn btn-secondary" style="flex: 1; font-size: 11px; padding: 8px;">
                📱 Tailscale (${DEFAULT_HOST})
              </button>
              <button type="button" id="btn-preset-local" class="btn btn-secondary" style="flex: 1; font-size: 11px; padding: 8px;">
                💻 Localhost (127.0.0.1)
              </button>
            </div>

            <div>
              <label style="font-size: 11.5px; font-weight: 600; display: block; margin-bottom: 4px;">Host / IP:</label>
              <input type="text" id="input-term-host" value="${currentHost}" style="width: 100%; padding: 8px 10px; font-family: monospace; font-size: 12px; border: 1px solid var(--border-color); border-radius: 6px; box-sizing: border-box;">
            </div>

            <div>
              <label style="font-size: 11.5px; font-weight: 600; display: block; margin-bottom: 4px;">Puerto:</label>
              <input type="text" id="input-term-port" value="${currentPort}" style="width: 100%; padding: 8px 10px; font-family: monospace; font-size: 12px; border: 1px solid var(--border-color); border-radius: 6px; box-sizing: border-box;">
            </div>

            <div style="display: flex; gap: 8px; margin-top: 6px;">
              <button type="button" id="btn-save-term-config" class="btn btn-primary" style="flex: 1; padding: 10px; font-size: 12px; background: #0f172a; color: white; cursor: pointer; font-weight: 600; border-radius: 6px;">
                Guardar y Conectar
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Daemon Instructions Modal -->
      <div id="terminal-daemon-modal" class="modal-overlay" style="display: none;">
        <div class="modal-content glass-modal" style="max-width: 560px;">
          <div class="modal-header">
            <h2 class="modal-task-id" style="font-size: 16px;">🚀 Daemon de Terminal (ttyd + Tailscale)</h2>
            <button type="button" id="btn-close-daemon-modal" class="modal-close-btn">&times;</button>
          </div>
          <div class="modal-body" style="display: flex; flex-direction: column; gap: 12px; padding: 16px 0; font-size: 12.5px; line-height: 1.5; color: #334155;">
            <p style="margin: 0;">
              Para que la terminal responda desde tu iPad o navegador, el servidor <strong>ttyd</strong> debe estar ejecutándose en tu PC host.
            </p>

            <div style="background: #0b0f19; color: #f8fafc; border-radius: 8px; padding: 12px; font-family: monospace; font-size: 12px; border: 1px solid rgba(245, 158, 11, 0.3);">
              <div style="color: #94a3b8; font-size: 11px; margin-bottom: 6px;"># 1. En la carpeta de QZ-HUB, ejecuta:</div>
              <div style="color: #fbbf24; font-weight: 600;">.\\scripts\\start_terminal.bat</div>
            </div>

            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px;">
              <strong style="color: #0f172a; font-size: 12px;">💡 Ejecutar en segundo plano:</strong>
              <div style="font-family: monospace; font-size: 11.5px; margin-top: 4px; color: #475569;">
                wscript .\\scripts\\start_terminal_background.vbs
              </div>
            </div>

            <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 10px 12px; font-size: 11.5px; color: #92400e;">
              <strong>ℹ️ Nota para iPad / Móvil:</strong> Asegúrate de que la app <strong>Tailscale</strong> esté conectada (VPN activa) tanto en tu PC como en tu iPad.
            </div>

            <div style="display: flex; gap: 8px; margin-top: 6px;">
              <a href="${buildTerminalUrl()}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="flex: 1; text-align: center; text-decoration: none; padding: 10px; font-size: 12px; background: #0f172a; color: white; cursor: pointer; font-weight: 600; border-radius: 6px;">
                ⚡ Probar Conexión Directa
              </a>
            </div>
          </div>
        </div>
      </div>
    `;

    // Elements
    const iframe = document.getElementById('qz-terminal-frame');
    const hostText = document.getElementById('term-host-text');
    const popoutBtn = document.getElementById('btn-term-popout');
    const reloadBtn = document.getElementById('btn-term-reload');
    const configBtn = document.getElementById('btn-term-config');
    const daemonBtn = document.getElementById('btn-term-daemon-info');
    const configModal = document.getElementById('terminal-config-modal');
    const daemonModal = document.getElementById('terminal-daemon-modal');
    const closeConfigBtn = document.getElementById('btn-close-term-config');
    const closeDaemonBtn = document.getElementById('btn-close-daemon-modal');
    const saveConfigBtn = document.getElementById('btn-save-term-config');
    const presetTailscaleBtn = document.getElementById('btn-preset-tailscale');
    const presetLocalBtn = document.getElementById('btn-preset-local');
    const inputHost = document.getElementById('input-term-host');
    const inputPort = document.getElementById('input-term-port');

    // Popout button
    popoutBtn?.addEventListener('click', () => {
      window.open(buildTerminalUrl(), '_blank');
    });

    // Reload iframe
    reloadBtn?.addEventListener('click', () => {
      if (iframe) {
        iframe.src = buildTerminalUrl() + '?t=' + Date.now();
        showToast('Terminal recargada 🔄');
      }
    });

    // Host Display Click -> Open Config
    document.getElementById('term-host-display')?.addEventListener('click', () => {
      if (configModal) configModal.style.display = 'flex';
    });

    // Modals
    configBtn?.addEventListener('click', () => {
      if (configModal) configModal.style.display = 'flex';
    });

    closeConfigBtn?.addEventListener('click', () => {
      if (configModal) configModal.style.display = 'none';
    });

    daemonBtn?.addEventListener('click', () => {
      if (daemonModal) daemonModal.style.display = 'flex';
    });

    closeDaemonBtn?.addEventListener('click', () => {
      if (daemonModal) daemonModal.style.display = 'none';
    });

    // Presets
    presetTailscaleBtn?.addEventListener('click', () => {
      if (inputHost) inputHost.value = DEFAULT_HOST;
      if (inputPort) inputPort.value = DEFAULT_PORT;
    });

    presetLocalBtn?.addEventListener('click', () => {
      if (inputHost) inputHost.value = 'localhost';
      if (inputPort) inputPort.value = DEFAULT_PORT;
    });

    // Save Configuration
    saveConfigBtn?.addEventListener('click', () => {
      const newHost = inputHost.value.trim() || DEFAULT_HOST;
      const newPort = inputPort.value.trim() || DEFAULT_PORT;
      currentHost = newHost;
      currentPort = newPort;
      localStorage.setItem(STORAGE_HOST_KEY, currentHost);
      localStorage.setItem(STORAGE_PORT_KEY, currentPort);

      if (hostText) hostText.textContent = `${currentHost}:${currentPort}`;
      if (iframe) iframe.src = buildTerminalUrl();
      if (configModal) configModal.style.display = 'none';
      showToast(`Conectando a http://${currentHost}:${currentPort} 🚀`);
    });

    // Quick Command Chips
    document.querySelectorAll('.terminal-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const cmd = chip.getAttribute('data-cmd');
        if (cmd) {
          navigator.clipboard?.writeText(cmd).then(() => {
            showToast(`Copiado: ${cmd} 📋`);
          }).catch(() => {
            showToast(`Comando: ${cmd}`);
          });
        }
      });
    });

    // Toast helper
    function showToast(msg) {
      const existing = document.querySelector('.terminal-toast');
      if (existing) existing.remove();
      const toast = document.createElement('div');
      toast.className = 'terminal-toast';
      toast.textContent = msg;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 2500);
    }
  },

    // 6.7. Plan Maestro 63 Días View
  plan63dias: () => {
    document.getElementById('page-banner').style.background = 'linear-gradient(135deg, #2b5c8f 0%, #1c142e 50%, #0c0d10 100%)';
    document.getElementById('page-icon').textContent = '🗺️';
    document.getElementById('page-title').textContent = 'Plan Maestro 63 Días (10 Ago - 11 Oct 2026)';
    document.getElementById('properties-block').style.display = 'none';

    const container = document.getElementById('workspace-content');
    container.innerHTML = `
      <div class="markdown-body">
        ${mdToHtml(plan63diasMarkdown)}
      </div>
    `;
  },

  // 6.8. Perfil Circadiano & Hábitos View
  circadiano: () => {
    document.getElementById('page-banner').style.background = 'linear-gradient(135deg, #2e7d32 0%, #1c142e 50%, #0c0d10 100%)';
    document.getElementById('page-icon').textContent = '🧬';
    document.getElementById('page-title').textContent = 'Perfil Circadiano & Neurobiología';
    document.getElementById('properties-block').style.display = 'none';

    const container = document.getElementById('workspace-content');
    container.innerHTML = `
      <div class="markdown-body">
        ${mdToHtml(circadianoMarkdown)}
      </div>
    `;
  },

    // 7. Construcciones View (Cards)
  construcciones: () => {
    const workspace = document.querySelector('.workspace');
    if (workspace) workspace.classList.add('minimal-view');

    document.getElementById('page-title').textContent = 'Construcciones';
    document.getElementById('properties-block').style.display = 'none';

    const container = document.getElementById('workspace-content');
    container.innerHTML = `
      <div class="demobook-minimal-container">
        <div class="demobook-grid">
          <a href="#zentryos" class="demobook-card-link">
            <div class="demobook-card-minimal wt-compact-card">
              <div class="demobook-card-content">
                <span class="demobook-card-icon" style="font-size: 1.75rem;">🧱</span>
                <div class="wt-card-title-group">
                  <span class="demobook-card-title">ZentryOS</span>
                  <span class="wt-status-pill wt-status-active">Activo</span>
                </div>
              </div>
              <span class="demobook-card-arrow">➔</span>
            </div>
          </a>
          <a href="javascript:void(0)" class="demobook-card-link" style="opacity: 0.5; cursor: default;">
            <div class="demobook-card-minimal wt-compact-card">
              <div class="demobook-card-content">
                <span class="demobook-card-icon" style="font-size: 1.75rem;">🔒</span>
                <div class="wt-card-title-group">
                  <span class="demobook-card-title">Módulo 02</span>
                  <span class="wt-status-pill wt-status-soon">Próximamente</span>
                </div>
              </div>
            </div>
          </a>
          <a href="javascript:void(0)" class="demobook-card-link" style="opacity: 0.5; cursor: default;">
            <div class="demobook-card-minimal wt-compact-card">
              <div class="demobook-card-content">
                <span class="demobook-card-icon" style="font-size: 1.75rem;">🔒</span>
                <div class="wt-card-title-group">
                  <span class="demobook-card-title">Módulo 03</span>
                  <span class="wt-status-pill wt-status-soon">Próximamente</span>
                </div>
              </div>
            </div>
          </a>
        </div>
      </div>
    `;
  },

  // 8. Construcción ZentryOS View (Brick Wall)
  zentryos: () => {
    const workspace = document.querySelector('.workspace');
    if (workspace) {
      workspace.classList.add('minimal-view');
      workspace.classList.add('full-width-view');
    }

    document.getElementById('page-title').textContent = 'QZ-HUB: EL MURO DE CONSTRUCCIÓN';
    document.getElementById('properties-block').style.display = 'none';

    const container = document.getElementById('workspace-content');
    
    // Logic to gather bricks
    let allBricks = [];
    const history = JSON.parse(localStorage.getItem('zentry_timeblock_history') || '[]');
    const todayStr = state.personalDate || getLocalDateString();
    const todayBlocks = JSON.parse(localStorage.getItem(`zentry_timeblock_${todayStr}`)) || {};
    
    // Gather from history
    history.forEach(h => {
      const hDate = h.date;
      const hData = h.data || {};
      for (const [time, block] of Object.entries(hData)) {
        if (block && block.isBrick) {
          allBricks.push({ date: hDate, time, text: block.text || 'Sin descripción', details: block.details || '', type: block.type || '' });
        }
      }
    });

    // Gather from today (if we don't already have today's blocks in history, though history usually has past dates or multiple backups)
    // To avoid duplicates, we can check if a brick at (date, time) is already in allBricks
    for (const [time, block] of Object.entries(todayBlocks)) {
      if (block && block.isBrick) {
        // Check for duplicate
        const exists = allBricks.some(b => b.date === todayStr && b.time === time);
        if (!exists) {
          allBricks.push({ date: todayStr, time, text: block.text || 'Sin descripción', details: block.details || '', type: block.type || '' });
        }
      }
    }

    // Sort chronologically
    allBricks.sort((a, b) => {
      const dtA = new Date(`${a.date}T${a.time}:00`);
      const dtB = new Date(`${b.date}T${b.time}:00`);
      return dtA - dtB;
    });

    const totalBricks = allBricks.length;
    // Zoom logic: start closer if few bricks, zoom out more if many.
    // Minimum scale 0.1, maximum 1.0. Zoom out roughly 0.01 per brick after 20.
    let baseScale = totalBricks <= 20 ? 1 : Math.max(0.1, 1 - ((totalBricks - 20) * 0.005));

    container.innerHTML = `
      <div class="brick-wall-wrapper">
        <div class="brick-wall-header">
          <div class="brick-wall-stats">
            <span class="brick-count">🧱 ${totalBricks} Ladrillos</span>
            <div class="zoom-controls">
              <button id="zoom-out" class="zoom-btn" title="Alejar">➖</button>
              <button id="zoom-reset" class="zoom-btn" title="Restaurar Zoom">🔄</button>
              <button id="zoom-in" class="zoom-btn" title="Acercar">➕</button>
            </div>
          </div>
        </div>
        
        <div class="brick-wall-viewport" id="wall-viewport">
          <div class="brick-wall-canvas" id="wall-canvas" style="transform: scale(${baseScale});">
            ${renderBricksHTML(allBricks)}
          </div>
        </div>
      </div>
      
      <!-- Modal for Brick Details -->
      <div id="brick-modal" class="modal-overlay">
        <div class="modal-content glass-modal" style="max-width: 450px; border-top: 4px solid var(--primary);">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
            <h3 id="brick-modal-date" style="color: var(--primary-dark); font-size: 14px; opacity: 0.8; margin: 0;"></h3>
            <span id="brick-modal-type" style="font-size: 11px; font-weight: bold; border-radius: 6px; padding: 3px 8px; text-transform: uppercase;"></span>
          </div>
          <h2 id="brick-modal-text" contenteditable="false" style="color: var(--text-main); font-size: 18px; line-height: 1.4; font-weight: 700; margin-top: 0; margin-bottom: 16px; border-radius: 6px; padding: 4px; outline: none;"></h2>
          <div id="brick-modal-details-container" style="background: rgba(0,0,0,0.03); padding: 12px; border-radius: 8px; border: 1px solid rgba(0,0,0,0.05); margin-bottom: 20px;">
            <p style="font-size: 12px; font-weight: 600; color: var(--text-muted); margin-bottom: 6px; text-transform: uppercase;">Detalles de la Acción</p>
            <p id="brick-modal-details" contenteditable="false" style="color: var(--text-dark); font-size: 14px; line-height: 1.5; white-space: pre-wrap; margin: 0; border-radius: 6px; padding: 4px; outline: none;"></p>
          </div>
          <div style="text-align: right; display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap;">
            <button id="brick-modal-delete" class="btn-danger" style="padding: 8px 16px; border-radius: 8px; font-size: 12px; border: none; cursor: pointer;">Eliminar Ladrillo</button>
            <button id="brick-modal-edit" class="btn-secondary" style="padding: 8px 16px; border-radius: 8px; font-size: 12px; cursor: pointer;">Editar</button>
            <button id="brick-modal-close" class="btn-primary" style="padding: 8px 16px; border-radius: 8px; font-size: 12px; cursor: pointer;">Cerrar</button>
          </div>
        </div>
      </div>
    `;

    setupBrickWallInteraction(baseScale);
  },

  // 5. Page Document renderer
  doc: (docPath) => {
    const page = db.pages.find(p => p.path === docPath);
    if (!page) {
      document.getElementById('workspace-content').innerHTML = `<h2>Página no encontrada</h2><p>El documento solicitado no existe en la base de datos.</p>`;
      return;
    }

    // Set custom page icon/banner
    document.getElementById('page-banner').style.background = 'linear-gradient(135deg, #C2F4E7 0%, #D6C8FA 50%, #533B87 100%)';
    
    let emoji = '📄';
    if (page.filename.includes('readme')) emoji = '📖';
    if (page.filename.includes('ludopatia') || page.filename.includes('adiccion')) emoji = '🎮';
    if (page.filename.includes('problema')) emoji = '🧠';
    if (page.filename.includes('control') || page.filename.includes('mdm')) emoji = '🔒';
    if (page.filename.includes('telemetria')) emoji = '📡';
    if (page.filename.includes('compose')) emoji = '🎨';
    if (page.filename.includes('demo')) emoji = '🎭';
    
    document.getElementById('page-icon').textContent = emoji;
    document.getElementById('page-title').textContent = page.title;
    
    // Properties Row
    const propBlock = document.getElementById('properties-block');
    propBlock.style.display = 'flex';
    
    let tagsHtml = '';
    if (page.metadata.tags) {
      const colors = ['blue', 'green', 'orange', 'red', 'purple', 'cyan', 'grey'];
      page.metadata.tags.forEach((tag, idx) => {
        const c = colors[idx % colors.length];
        tagsHtml += `<span class="tag tag-${c}">${tag}</span>`;
      });
    }

    propBlock.innerHTML = `
      <div class="property-row">
        <span class="property-label">📂 Módulo</span>
        <span class="property-value" style="font-weight: 600; text-transform: uppercase;">${page.directory.replace(/^\d+-/, '')}</span>
      </div>
      <div class="property-row">
        <span class="property-label">🏷️ Etiquetas</span>
        <span class="property-value" id="page-tags">${tagsHtml || 'Ninguna'}</span>
      </div>
      <div class="property-row">
        <span class="property-label">⏳ Progreso Módulo</span>
        <div class="property-value progress-bar-container">
          <div class="progress-bar" style="width: ${page.metadata.progress || '0%'}"></div>
          <span class="progress-text">${page.metadata.progress || '0%'}</span>
        </div>
      </div>
      <div class="property-row">
        <span class="property-label">📅 Deadline Hito</span>
        <span class="property-value">${page.metadata.deadline || 'Sin fecha'}</span>
      </div>
      <div class="property-row">
        <span class="property-label">⚖️ Estado SSOT</span>
        <span class="property-value"><span class="tag tag-green">${page.metadata.status || 'aprobado'}</span></span>
      </div>
    `;

    const container = document.getElementById('workspace-content');
    container.innerHTML = `
      <div class="markdown-body">
        ${mdToHtml(page.body)}
      </div>
    `;
  }
};

// --- Widget Renderers ---

// Render 3 M.I.T. Widget
function renderMITWidget() {
  const container = document.getElementById('mit-list-container');
  if (!container) return;

  const mitData = getMITData();
  container.innerHTML = '';

  mitData.forEach((item, idx) => {
    const mitItem = document.createElement('div');
    mitItem.className = `mit-item ${item.checked ? 'checked' : ''}`;
    
    mitItem.innerHTML = `
      <input type="checkbox" class="mit-checkbox" ${item.checked ? 'checked' : ''}>
      <input type="text" class="mit-input" value="${item.text}" placeholder="Hacer indispensable ${idx + 1}...">
    `;

    const checkbox = mitItem.querySelector('.mit-checkbox');
    const input = mitItem.querySelector('.mit-input');

    checkbox.addEventListener('change', (e) => {
      mitData[idx].checked = e.target.checked;
      mitItem.classList.toggle('checked', e.target.checked);
      saveMITData(mitData);
    });

    input.addEventListener('input', (e) => {
      mitData[idx].text = e.target.value;
      saveMITData(mitData);
    });

    container.appendChild(mitItem);
  });
}

// Render Corkboard Objectives
function renderCorkboardObjectives() {
  const container = document.getElementById('corkboard-objectives');
  if (!container) return;

  const objs = getCorkboardObjectives();
  container.innerHTML = '';

  objs.forEach((text, idx) => {
    const postIt = document.createElement('div');
    postIt.className = 'sticky-note';
    
    postIt.innerHTML = `
      <span class="sticky-note-pin">📌</span>
      <textarea class="sticky-note-content" placeholder="Escribe un objetivo semanal...">${text}</textarea>
    `;

    const textarea = postIt.querySelector('.sticky-note-content');
    textarea.addEventListener('input', (e) => {
      objs[idx] = e.target.value;
      saveCorkboardObjectives(objs);
    });

    // Auto-resize textarea to fit content
    const resizeTextarea = () => {
      textarea.style.height = 'auto';
      textarea.style.height = textarea.scrollHeight + 'px';
    };
    textarea.addEventListener('focus', resizeTextarea);
    textarea.addEventListener('input', resizeTextarea);
    
    // Initial size setting
    setTimeout(resizeTextarea, 0);
    container.appendChild(postIt);
  });
}

// ==============================================================================
// MODULAR JOURNAL & DIARIO NOCTURNO SYSTEM (FIREBASE & LOCAL SYNC)
// ==============================================================================

function getJournalHistory() {
  const stored = localStorage.getItem('zentry_journal_history');
  if (stored) {
    try { return JSON.parse(stored); } catch(e) { return []; }
  }
  return [];
}

function openJournalModal(initialDateStr) {
  const modal = document.getElementById('journal-modal');
  if (!modal) return;

  const dateInput = document.getElementById('modal-journal-date');
  const searchInput = document.getElementById('journal-search-input');
  const contentTextarea = document.getElementById('modal-journal-content');
  const activeDateLabel = document.getElementById('journal-active-date-label');
  const totalCountBadge = document.getElementById('journal-total-count');
  const historyListContainer = document.getElementById('modal-journal-history-list');
  const deleteBtn = document.getElementById('modal-journal-delete-btn');
  const saveBtn = document.getElementById('modal-journal-save-btn');
  const wordCountSpan = document.getElementById('journal-word-count');
  const charCountSpan = document.getElementById('journal-char-count');
  const closeBtn = document.getElementById('journal-modal-close');

  let currentDate = initialDateStr || state.personalDate || getLocalDateString();

  const updateStats = () => {
    const text = contentTextarea ? contentTextarea.value.trim() : '';
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const chars = text.length;
    if (wordCountSpan) wordCountSpan.textContent = `${words} palabra${words === 1 ? '' : 's'}`;
    if (charCountSpan) charCountSpan.textContent = `${chars} carácter${chars === 1 ? '' : 'es'}`;
  };

  const loadEntryForDate = (dateStr) => {
    currentDate = dateStr;
    if (dateInput) dateInput.value = dateStr;
    if (activeDateLabel) activeDateLabel.textContent = formatDateLabel(dateStr);

    const history = getJournalHistory();
    const entry = history.find(h => h.date === dateStr);

    if (entry && contentTextarea) {
      contentTextarea.value = entry.content || '';
      if (deleteBtn) deleteBtn.style.display = 'inline-flex';
    } else if (contentTextarea) {
      contentTextarea.value = '';
      if (deleteBtn) deleteBtn.style.display = 'none';
    }
    updateStats();
    renderHistoryList(searchInput ? searchInput.value.trim() : '');
  };

  const renderHistoryList = (filterQuery = '') => {
    if (!historyListContainer) return;
    const history = getJournalHistory();
    if (totalCountBadge) totalCountBadge.textContent = history.length;

    const filtered = filterQuery 
      ? history.filter(h => h.date.includes(filterQuery) || (h.content || '').toLowerCase().includes(filterQuery.toLowerCase()))
      : history;

    if (filtered.length === 0) {
      historyListContainer.innerHTML = `
        <div style="padding: 16px 8px; text-align: center; color: #94a3b8; font-size: 11px; font-style: italic;">
          ${filterQuery ? 'No se encontraron entradas para esa búsqueda.' : 'No hay entradas en tu diario aún. ¡Escribe tu primera reflexión!'}
        </div>
      `;
      return;
    }

    historyListContainer.innerHTML = filtered.map(h => {
      const isActive = h.date === currentDate ? ' active' : '';
      const text = (h.content || '').replace(/\n/g, ' ');
      const preview = text.length > 65 ? text.slice(0, 65) + '...' : (text || '(Entrada vacía)');
      const words = text ? text.split(/\s+/).filter(Boolean).length : 0;

      return `
        <div class="journal-entry-item${isActive}" data-date="${h.date}">
          <div class="journal-entry-date">
            <span>📅 ${h.date}</span>
            <span class="journal-entry-words">${words} palabras</span>
          </div>
          <div class="journal-entry-snippet">${preview}</div>
        </div>
      `;
    }).join('');

    // Bind item click
    historyListContainer.querySelectorAll('.journal-entry-item').forEach(item => {
      item.addEventListener('click', () => {
        const d = item.getAttribute('data-date');
        if (d) loadEntryForDate(d);
      });
    });
  };

  // Date input change
  if (dateInput) {
    dateInput.onchange = () => {
      if (dateInput.value) loadEntryForDate(dateInput.value);
    };
  }

  // Search input
  if (searchInput) {
    searchInput.oninput = () => {
      renderHistoryList(searchInput.value.trim());
    };
  }

  // Textarea input for stats
  if (contentTextarea) {
    contentTextarea.oninput = updateStats;
  }

  // Prompt pills click
  modal.querySelectorAll('.btn-prompt-pill').forEach(pill => {
    pill.onclick = () => {
      const promptText = pill.getAttribute('data-prompt');
      if (contentTextarea && promptText) {
        if (contentTextarea.value.length > 0 && !contentTextarea.value.endsWith('\n\n')) {
          contentTextarea.value += '\n\n';
        }
        contentTextarea.value += promptText;
        contentTextarea.focus();
        updateStats();
      }
    };
  });

  // Save button
  if (saveBtn) {
    saveBtn.onclick = async () => {
      const text = contentTextarea ? contentTextarea.value.trim() : '';
      if (!text) {
        alert('Por favor escribe tu reflexión o notas antes de guardar.');
        return;
      }

      saveBtn.disabled = true;
      saveBtn.innerHTML = '<span>⏳ Guardando...</span>';

      const history = getJournalHistory();
      const existingIdx = history.findIndex(h => h.date === currentDate);
      const entry = { date: currentDate, content: text, savedAt: new Date().toISOString() };

      if (existingIdx !== -1) {
        history[existingIdx] = entry;
      } else {
        history.unshift(entry);
      }

      // Sort by date descending
      history.sort((a, b) => b.date.localeCompare(a.date));

      localStorage.setItem('zentry_journal_history', JSON.stringify(history));

      try {
        await syncJournalHistory(history);
      } catch (e) {
        console.warn('Firestore sync failed or offline:', e);
      }

      saveBtn.disabled = false;
      saveBtn.innerHTML = '<span>✅ ¡Guardado!</span>';
      setTimeout(() => {
        if (saveBtn) saveBtn.innerHTML = '<span>💾 Guardar Registro</span>';
      }, 1800);

      loadEntryForDate(currentDate);
    };
  }

  // Delete button
  if (deleteBtn) {
    deleteBtn.onclick = async () => {
      if (confirm(`¿Estás seguro de eliminar el registro de journal del día ${currentDate}?`)) {
        let history = getJournalHistory();
        history = history.filter(h => h.date !== currentDate);
        localStorage.setItem('zentry_journal_history', JSON.stringify(history));

        try {
          await syncJournalHistory(history);
        } catch (e) {}

        loadEntryForDate(currentDate);
      }
    };
  }

  // Close handlers
  const closeModal = () => {
    modal.classList.remove('show');
  };

  if (closeBtn) closeBtn.onclick = closeModal;
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };

  // Open modal and load initial date
  loadEntryForDate(currentDate);
  modal.classList.add('show');
}

// ==============================================================================
// FULL-PAGE JOURNAL VIEW (FULL TAB WORKSPACE)
// ==============================================================================

function renderJournalFullPage(container) {
  document.getElementById('properties-block').style.display = 'none';
  document.getElementById('page-banner').style.display = 'none';
  const wsHeader = document.querySelector('.workspace-header');
  if (wsHeader) wsHeader.style.display = 'none';

  let currentDate = state.personalDate || getLocalDateString();

  container.innerHTML = `
    <div class="journal-fullpage-container">
      
      <!-- Top Navigation Bar -->
      <div class="espacio-personal-header journal-fullpage-header">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="qz-title-icon">${qzIcon('book', 20)}</span>
          <h2 style="font-family: 'Space Grotesk', sans-serif; color: #0f172a; margin: 0; font-size: 1.3rem;">DIARIO & REFLEXIÓN NOCTURNA</h2>
        </div>
        <div style="display: flex; gap: 8px; align-items: center;">
          <a href="#backlog/personal" class="btn-open-personal-board" style="background: #ffffff; color: #0f172a; border: 1px solid rgba(15,23,42,0.15); text-decoration: none; padding: 6px 14px; border-radius: 8px; font-size: 0.85rem; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;">${qzIcon('clock', 15)} Ir a Timeblocking</a>
          <a href="#backlog/personal-board" class="btn-open-personal-board" style="background: #0f172a; color: #ffffff; text-decoration: none; padding: 6px 14px; border-radius: 8px; font-size: 0.85rem; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;">${qzIcon('clipboard', 15)} Tablero Personal</a>
        </div>
      </div>

      <!-- Main Full Workspace Grid: Sidebar (300px) + Main Editor (1fr) -->
      <div class="journal-fullpage-layout glass-panel">
        
        <!-- Sidebar: Fechas, Búsqueda e Historial -->
        <aside class="journal-sidebar journal-fullpage-sidebar">
          <div class="journal-sidebar-top">
            <div class="journal-date-selector-box">
              <label for="fp-journal-date" class="journal-input-label">${qzIcon('calendar', 14)} Seleccionar Fecha:</label>
              <input type="date" id="fp-journal-date" class="journal-date-input" value="${currentDate}" />
            </div>
            <div class="journal-search-box">
              <input type="text" id="fp-journal-search-input" placeholder="Buscar en el historial..." class="journal-search-input" />
            </div>
          </div>

          <div class="journal-entries-heading">
            <span>${qzIcon('book', 14)} Entradas Guardadas</span>
            <span id="fp-journal-total-count" class="journal-count-badge">0</span>
          </div>

          <div id="fp-journal-history-list" class="journal-history-scroll">
            <!-- Loaded dynamically -->
          </div>
        </aside>

        <!-- Main Editor Column -->
        <main class="journal-editor-main journal-fullpage-main">
          <div class="journal-editor-header">
            <div class="journal-current-date-info">
              <div>
                <span id="fp-journal-active-date-label" class="journal-active-date">${formatDateLabel(currentDate)}</span>
                <div style="font-size: 11px; color: #64748b; margin-top: 2px;">Reflexión Diaria, Decisiones y Pensamiento Estratégico</div>
              </div>
              <div style="display: flex; align-items: center; gap: 10px;">
                <span id="fp-journal-sync-status" class="journal-sync-status">${qzIcon('cloud', 14)} Sincronizado en la nube</span>
              </div>
            </div>
            
            <!-- Quick prompt chips -->
            <div class="journal-prompt-pills">
              <span style="font-size: 11px; font-weight: 600; color: #64748b; margin-right: 4px;">Insertar sección:</span>
              <button type="button" class="btn-prompt-pill" data-prompt="🎯 Logros del día:&#10;- ">🎯 Logros</button>
              <button type="button" class="btn-prompt-pill" data-prompt="🧠 Aprendizajes:&#10;- ">🧠 Aprendizajes</button>
              <button type="button" class="btn-prompt-pill" data-prompt="⚠️ Obstáculos & Soluciones:&#10;- ">⚠️ Obstáculos</button>
              <button type="button" class="btn-prompt-pill" data-prompt="⚡ Prioridades de mañana:&#10;1. &#10;2. &#10;3. ">⚡ Plan Mañana</button>
              <button type="button" class="btn-prompt-pill" data-prompt="💡 Ideas & Epifanías:&#10;- ">💡 Ideas</button>
            </div>
          </div>

          <div class="journal-textarea-container">
            <textarea id="fp-journal-content" class="journal-textarea" placeholder="Escribe libremente tus reflexiones, decisiones estratégicas, aprendizajes o avances del día..."></textarea>
          </div>

          <div class="journal-editor-footer">
            <div class="journal-stats-info">
              <span id="fp-journal-word-count">0 palabras</span> • <span id="fp-journal-char-count">0 caracteres</span>
            </div>
            <div class="journal-actions-group">
              <button type="button" id="fp-journal-delete-btn" class="btn btn-danger" style="display: none; font-size: 11.5px; padding: 7px 14px;">🗑️ Borrar Día</button>
              <button type="button" id="fp-journal-save-btn" class="btn btn-primary" style="background: #0f172a; color: white; padding: 8px 22px; font-weight: 600; font-size: 12.5px; border-radius: 6px; display: flex; align-items: center; gap: 6px;">
                <span>💾 Guardar Registro</span>
              </button>
            </div>
          </div>
        </main>

      </div>
    </div>
  `;

  // Bind Events for Full Page Journal
  const dateInput = document.getElementById('fp-journal-date');
  const searchInput = document.getElementById('fp-journal-search-input');
  const contentTextarea = document.getElementById('fp-journal-content');
  const activeDateLabel = document.getElementById('fp-journal-active-date-label');
  const totalCountBadge = document.getElementById('fp-journal-total-count');
  const historyListContainer = document.getElementById('fp-journal-history-list');
  const deleteBtn = document.getElementById('fp-journal-delete-btn');
  const saveBtn = document.getElementById('fp-journal-save-btn');
  const wordCountSpan = document.getElementById('fp-journal-word-count');
  const charCountSpan = document.getElementById('fp-journal-char-count');

  const updateStats = () => {
    const text = contentTextarea ? contentTextarea.value.trim() : '';
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const chars = text.length;
    if (wordCountSpan) wordCountSpan.textContent = `${words} palabra${words === 1 ? '' : 's'}`;
    if (charCountSpan) charCountSpan.textContent = `${chars} carácter${chars === 1 ? '' : 'es'}`;
  };

  const loadEntryForDate = (dateStr) => {
    currentDate = dateStr;
    state.personalDate = dateStr;
    if (dateInput) dateInput.value = dateStr;
    if (activeDateLabel) activeDateLabel.textContent = formatDateLabel(dateStr);

    const history = getJournalHistory();
    const entry = history.find(h => h.date === dateStr);

    if (entry && contentTextarea) {
      contentTextarea.value = entry.content || '';
      if (deleteBtn) deleteBtn.style.display = 'inline-flex';
    } else if (contentTextarea) {
      contentTextarea.value = '';
      if (deleteBtn) deleteBtn.style.display = 'none';
    }
    updateStats();
    renderHistoryList(searchInput ? searchInput.value.trim() : '');
  };

  const renderHistoryList = (filterQuery = '') => {
    if (!historyListContainer) return;
    const history = getJournalHistory();
    if (totalCountBadge) totalCountBadge.textContent = history.length;

    const filtered = filterQuery 
      ? history.filter(h => h.date.includes(filterQuery) || (h.content || '').toLowerCase().includes(filterQuery.toLowerCase()))
      : history;

    if (filtered.length === 0) {
      historyListContainer.innerHTML = `
        <div style="padding: 20px 10px; text-align: center; color: #94a3b8; font-size: 12px; font-style: italic;">
          ${filterQuery ? 'No se encontraron entradas para esa búsqueda.' : 'No hay entradas aún. ¡Escribe la primera reflexión de hoy!'}
        </div>
      `;
      return;
    }

    historyListContainer.innerHTML = filtered.map(h => {
      const isActive = h.date === currentDate ? ' active' : '';
      const text = (h.content || '').replace(/\n/g, ' ');
      const preview = text.length > 70 ? text.slice(0, 70) + '...' : (text || '(Entrada vacía)');
      const words = text ? text.split(/\s+/).filter(Boolean).length : 0;

      return `
        <div class="journal-entry-item${isActive}" data-date="${h.date}">
          <div class="journal-entry-date">
            <span>📅 ${h.date}</span>
            <span class="journal-entry-words">${words} palabras</span>
          </div>
          <div class="journal-entry-snippet">${preview}</div>
        </div>
      `;
    }).join('');

    historyListContainer.querySelectorAll('.journal-entry-item').forEach(item => {
      item.addEventListener('click', () => {
        const d = item.getAttribute('data-date');
        if (d) loadEntryForDate(d);
      });
    });
  };

  if (dateInput) {
    dateInput.onchange = () => {
      if (dateInput.value) loadEntryForDate(dateInput.value);
    };
  }

  if (searchInput) {
    searchInput.oninput = () => {
      renderHistoryList(searchInput.value.trim());
    };
  }

  if (contentTextarea) {
    contentTextarea.oninput = updateStats;
  }

  container.querySelectorAll('.btn-prompt-pill').forEach(pill => {
    pill.onclick = () => {
      const promptText = pill.getAttribute('data-prompt');
      if (contentTextarea && promptText) {
        if (contentTextarea.value.length > 0 && !contentTextarea.value.endsWith('\n\n')) {
          contentTextarea.value += '\n\n';
        }
        contentTextarea.value += promptText;
        contentTextarea.focus();
        updateStats();
      }
    };
  });

  if (saveBtn) {
    saveBtn.onclick = async () => {
      const text = contentTextarea ? contentTextarea.value.trim() : '';
      if (!text) {
        alert('Por favor escribe tu reflexión o notas antes de guardar.');
        return;
      }

      saveBtn.disabled = true;
      saveBtn.innerHTML = '<span>⏳ Guardando...</span>';

      const history = getJournalHistory();
      const existingIdx = history.findIndex(h => h.date === currentDate);
      const entry = { date: currentDate, content: text, savedAt: new Date().toISOString() };

      if (existingIdx !== -1) {
        history[existingIdx] = entry;
      } else {
        history.unshift(entry);
      }

      history.sort((a, b) => b.date.localeCompare(a.date));
      localStorage.setItem('zentry_journal_history', JSON.stringify(history));

      try {
        await syncJournalHistory(history);
      } catch (e) {
        console.warn('Firestore sync failed or offline:', e);
      }

      saveBtn.disabled = false;
      saveBtn.innerHTML = '<span>✅ ¡Guardado!</span>';
      setTimeout(() => {
        if (saveBtn) saveBtn.innerHTML = '<span>💾 Guardar Registro</span>';
      }, 1800);

      loadEntryForDate(currentDate);
    };
  }

  if (deleteBtn) {
    deleteBtn.onclick = async () => {
      if (confirm(`¿Estás seguro de eliminar el registro de journal del día ${currentDate}?`)) {
        let history = getJournalHistory();
        history = history.filter(h => h.date !== currentDate);
        localStorage.setItem('zentry_journal_history', JSON.stringify(history));

        try {
          await syncJournalHistory(history);
        } catch (e) {}

        loadEntryForDate(currentDate);
      }
    };
  }

  loadEntryForDate(currentDate);
}

// ========================================
// ========================================
// QUARZ SECURITY: PERSONAL ACCESS PIN (1212)
// ========================================

const PERSONAL_ACCESS_PIN = '1212';
let isPersonalUnlockedMemory = false;

function isPersonalUnlocked() {
  return isPersonalUnlockedMemory === true;
}

function lockPersonalAccess() {
  isPersonalUnlockedMemory = false;
  sessionStorage.removeItem('qz_personal_unlocked');
}

function renderPersonalLockScreen(container, targetMode = 'personal') {
  container.innerHTML = `
    <div class="personal-lock-overlay" id="personal-lock-overlay">
      <div class="vault-card" id="personal-lock-card">
        <button type="button" class="personal-lock-close" id="btn-lock-close" aria-label="Cerrar">✕</button>
        <h2 class="personal-lock-title">Vault</h2>

        <div class="vault-mechanism" id="vault-mechanism" title="Toca para ingresar PIN">
          <!-- Locking Bolts -->
          <div class="vault-bolts">
            <span class="vault-bolt bolt-top"></span>
            <span class="vault-bolt bolt-right"></span>
            <span class="vault-bolt bolt-bottom"></span>
            <span class="vault-bolt bolt-left"></span>
          </div>

          <!-- Bezel & Rotating Dial -->
          <div class="vault-bezel">
            <div class="vault-wheel" id="vault-wheel">
              <svg class="vault-svg" viewBox="0 0 160 160">
                <defs>
                  <radialGradient id="hubGrad" cx="35%" cy="35%" r="65%">
                    <stop offset="0%" stop-color="#faecc8" />
                    <stop offset="50%" stop-color="#b89c50" />
                    <stop offset="100%" stop-color="#4a3b10" />
                  </radialGradient>
                  <linearGradient id="spokeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#94a3b8" />
                    <stop offset="50%" stop-color="#cbd5e1" />
                    <stop offset="100%" stop-color="#334155" />
                  </linearGradient>
                </defs>

                <!-- Outer Dial Face -->
                <circle cx="80" cy="80" r="74" fill="#090d16" stroke="#b89c50" stroke-width="2.5" />
                <circle cx="80" cy="80" r="66" fill="#0f172a" stroke="#1e293b" stroke-width="1.5" />

                <!-- Graduations / 12 Dial Ticks -->
                <g stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round">
                  <line x1="80" y1="16" x2="80" y2="23" />
                  <line x1="80" y1="16" x2="80" y2="23" transform="rotate(30 80 80)" />
                  <line x1="80" y1="16" x2="80" y2="23" transform="rotate(60 80 80)" />
                  <line x1="80" y1="16" x2="80" y2="23" transform="rotate(90 80 80)" />
                  <line x1="80" y1="16" x2="80" y2="23" transform="rotate(120 80 80)" />
                  <line x1="80" y1="16" x2="80" y2="23" transform="rotate(150 80 80)" />
                  <line x1="80" y1="16" x2="80" y2="23" transform="rotate(180 80 80)" />
                  <line x1="80" y1="16" x2="80" y2="23" transform="rotate(210 80 80)" />
                  <line x1="80" y1="16" x2="80" y2="23" transform="rotate(240 80 80)" />
                  <line x1="80" y1="16" x2="80" y2="23" transform="rotate(270 80 80)" />
                  <line x1="80" y1="16" x2="80" y2="23" transform="rotate(300 80 80)" />
                  <line x1="80" y1="16" x2="80" y2="23" transform="rotate(330 80 80)" />
                </g>

                <!-- 3 Heavy Chrome Spokes -->
                <g fill="url(#spokeGrad)">
                  <rect x="75" y="20" width="10" height="120" rx="5" />
                  <rect x="75" y="20" width="10" height="120" rx="5" transform="rotate(60 80 80)" />
                  <rect x="75" y="20" width="10" height="120" rx="5" transform="rotate(120 80 80)" />
                </g>

                <!-- Brass Center Hub -->
                <circle cx="80" cy="80" r="26" fill="#0b1120" stroke="#b89c50" stroke-width="2" />
                <circle cx="80" cy="80" r="19" fill="url(#hubGrad)" />
                <circle cx="80" cy="80" r="7" fill="#090d16" stroke="#faecc8" stroke-width="1.5" />
              </svg>
            </div>
          </div>

          <!-- Invisible Input for Mobile & Desktop Typing -->
          <input 
            type="password" 
            id="personal-pin-input" 
            class="vault-pin-hidden-input" 
            maxlength="4" 
            pattern="[0-9]*" 
            inputmode="numeric" 
            autocomplete="off"
            autofocus
          />
        </div>

        <!-- Tumbler Indicator LEDs -->
        <div class="vault-tumblers" id="vault-tumblers">
          <span class="vault-tumbler-dot" data-i="0"></span>
          <span class="vault-tumbler-dot" data-i="1"></span>
          <span class="vault-tumbler-dot" data-i="2"></span>
          <span class="vault-tumbler-dot" data-i="3"></span>
        </div>
      </div>
    </div>
  `;

  const pinInput = document.getElementById('personal-pin-input');
  const card = document.getElementById('personal-lock-card');
  const wheel = document.getElementById('vault-wheel');
  const mechanism = document.getElementById('vault-mechanism');
  const closeBtn = document.getElementById('btn-lock-close');
  const dots = container.querySelectorAll('.vault-tumbler-dot');

  const dialAngles = [0, 65, -55, 125, -95];

  const updateVaultVisuals = (length) => {
    // Rotate wheel based on digits entered
    const angle = dialAngles[length] || 0;
    if (wheel) {
      wheel.style.transform = `rotate(${angle}deg)`;
    }

    // Light up tumbler dots
    dots.forEach((dot, idx) => {
      if (idx < length) {
        dot.classList.add('lit');
      } else {
        dot.classList.remove('lit');
      }
    });
  };

  // Auto focus input on mount & on any click in vault zone
  setTimeout(() => {
    if (pinInput) pinInput.focus();
  }, 100);

  mechanism?.addEventListener('click', () => {
    if (pinInput) pinInput.focus();
  });

  card?.addEventListener('click', () => {
    if (pinInput) pinInput.focus();
  });

  const attemptUnlock = (pin) => {
    if (pin === PERSONAL_ACCESS_PIN) {
      isPersonalUnlockedMemory = true;

      // Vault Unlock Animation Sequence
      if (wheel) {
        wheel.style.transition = 'transform 0.6s cubic-bezier(0.15, 0.9, 0.25, 1)';
        wheel.style.transform = 'rotate(720deg)';
      }
      if (mechanism) {
        mechanism.classList.add('unlocked');
      }
      if (card) {
        card.classList.remove('jammed');
        card.classList.add('unlocked-anim');
      }

      dots.forEach(dot => {
        dot.classList.remove('lit', 'error');
        dot.classList.add('success');
      });

      setTimeout(() => {
        if (typeof renderers !== 'undefined' && renderers.backlog) {
          renderers.backlog();
        }
      }, 550);
    } else {
      // Vault Jammed / Error Sequence
      if (card) {
        card.classList.remove('jammed');
        void card.offsetWidth; // trigger reflow
        card.classList.add('jammed');
      }
      if (mechanism) {
        mechanism.classList.add('jammed');
      }

      dots.forEach(dot => {
        dot.classList.add('error');
      });

      setTimeout(() => {
        if (pinInput) {
          pinInput.value = '';
          pinInput.focus();
        }
        updateVaultVisuals(0);
        if (card) card.classList.remove('jammed');
        if (mechanism) mechanism.classList.remove('jammed');
        dots.forEach(dot => dot.classList.remove('error'));
      }, 480);
    }
  };

  closeBtn?.addEventListener('click', () => {
    window.location.hash = '#backlog';
  });

  pinInput?.addEventListener('input', (e) => {
    const val = e.target.value;
    updateVaultVisuals(val.length);
    if (val.length === 4) {
      attemptUnlock(val);
    }
  });

  pinInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      attemptUnlock(pinInput.value);
    } else if (e.key === 'Escape') {
      window.location.hash = '#backlog';
    }
  });
}

// ========================================
// ESPACIO PERSONAL: Timeblock + AI Chat
// ========================================

function renderEspacioPersonal(container) {
  const dateStr = state.personalDate;
  const timeblockData = getTimeblockData(dateStr);
  const quadrants = getTimeblockQuadrants(dateStr);
  const isViewMode = !!state.timeblockViewMode;
  const slots = generateTimeSlots();
  const isToday = dateStr === getLocalDateString();

  // Mapeo rápido de cuadrantes por slot para pintar la barra vertical indicadora
  const timeToQuadrantMap = {};
  quadrants.forEach(q => {
    const startIdx = slots.findIndex(s => s.time === q.startTime);
    const endIdx = slots.findIndex(s => s.time === q.endTime);
    if (startIdx !== -1 && endIdx !== -1 && endIdx >= startIdx) {
      for (let i = startIdx; i <= endIdx; i++) {
        timeToQuadrantMap[slots[i].time] = q;
      }
    }
  });

  // Build timeblock rows
  let slotsHtml = '';
  slots.forEach(slot => {
    const data = timeblockData[slot.time] || {};
    const hasCalEvent = data.source === 'calendar';
    const isAI = data.source === 'ai';
    const currentHour = isToday && slot.time === `${String(new Date().getHours()).padStart(2,'0')}:${String(Math.floor(new Date().getMinutes()/15)*15).padStart(2,'0')}`;

    let extraClass = slot.isHour ? ' is-hour' : '';
    if (currentHour) extraClass += ' is-current-hour';
    if (hasCalEvent) extraClass += ' has-calendar-event';
    if (data.completed) extraClass += ' is-completed';
    if (data.text && data.text.trim()) extraClass += ' has-text';
    if (data.type) extraClass += ' has-type';
    if (data.isBrick) extraClass += ' is-brick';

    const timeLabel = slot.isHour ? formatTime12h(slot.time) : slot.time.split(':')[1];
    let badgeHtml = '';
    if (hasCalEvent || data.hasGCalEvent) badgeHtml += '<span class="timeblock-cal-badge">📅 Evento GCal</span>';
    if (data.hasReminder) badgeHtml += '<span class="timeblock-reminder-badge">🔔 Recordatorio</span>';
    const isChecked = data.completed ? 'checked' : '';
    const detailsVal = data.details || '';
    const activeType = data.type || '';
    const btnImpClass = activeType === 'importante' ? ' active' : '';
    const btnProdClass = activeType === 'productivo' ? ' active' : '';
    const btnEtcClass = activeType === 'etc' ? ' active' : '';
    const isBrick = data.isBrick ? ' active' : '';

    const typeSelectorHtml = `
      <div class="timeblock-type-selector">
        <button class="timeblock-brick-btn${isBrick}" data-time="${slot.time}" title="Convertir a Ladrillo">🧱</button>
        <button class="timeblock-type-btn type-imp${btnImpClass}" data-time="${slot.time}" data-type="importante" title="Importante">Imp</button>
        <button class="timeblock-type-btn type-prod${btnProdClass}" data-time="${slot.time}" data-type="productivo" title="Productivo">Prod</button>
        <button class="timeblock-type-btn type-etc${btnEtcClass}" data-time="${slot.time}" data-type="etc" title="Etcétera">Etc...</button>
      </div>
    `;

    // Barra vertical indicadora del cuadrante
    const assignedQuad = timeToQuadrantMap[slot.time];
    let quadrantIndicatorHtml = '';
    if (assignedQuad) {
      quadrantIndicatorHtml = `
        <div class="timeblock-quadrant-indicator" data-quadrant-id="${assignedQuad.id}" style="background-color: ${assignedQuad.color || '#8b5cf6'};" title="${assignedQuad.title || 'Bloque'} (${assignedQuad.startTime} - ${assignedQuad.endTime})"></div>
      `;
    }

    slotsHtml += `
      <div class="timeblock-slot${extraClass}" data-time="${slot.time}" draggable="${!isViewMode}">
        ${quadrantIndicatorHtml}
        <div class="timeblock-drag-handle" title="Arrastrar para mover">≡</div>
        <div class="timeblock-time-label">${timeLabel}</div>
        <div class="timeblock-right">
          <div class="timeblock-content">
            <input type="checkbox" class="timeblock-checkbox" data-time="${slot.time}" ${isChecked}>
            <input type="text" class="timeblock-text" value="${data.text || ''}" placeholder="${slot.isHour ? 'Bloque disponible...' : ''}" data-time="${slot.time}" ${hasCalEvent ? 'readonly' : ''}>
            ${badgeHtml}
            ${typeSelectorHtml}
            <button class="timeblock-action-btn timeblock-reminder-btn" data-time="${slot.time}" title="🔔 Crear Recordatorio y Alarma Móvil">🔔</button>
            <button class="timeblock-action-btn timeblock-gcal-btn" data-time="${slot.time}" title="📅 Crear Evento en Google Calendar">📅</button>
            <button class="timeblock-action-btn timeblock-copy-btn" data-time="${slot.time}" title="Copiar bloque">📋</button>
            <button class="timeblock-action-btn timeblock-delete-btn" data-time="${slot.time}" title="Limpiar bloque">🗑️</button>
            <button class="timeblock-expand-btn" data-time="${slot.time}" title="Añadir detalles">⌄</button>
          </div>
          <div class="timeblock-details" id="details-${slot.time.replace(':','-')}" style="display: none;">
            <textarea class="timeblock-details-text" placeholder="Micro-tareas o detalles del bloque..." data-time="${slot.time}">${detailsVal}</textarea>
            <div class="timeblock-details-actions">
              <button class="btn-gcal-sync" data-time="${slot.time}" title="Guardar bloque en Google Calendar">📅 Guardar en Calendar</button>
            </div>
          </div>
        </div>
        <div class="timeblock-view-slot-area" data-time="${slot.time}"></div>
      </div>
    `;
  });

  // Renderizar cuadrantes superpuestos en modo VIEW
  let viewCardsHtml = '';
  if (isViewMode) {
    quadrants.forEach(q => {
      const startIndex = slots.findIndex(s => s.time === q.startTime);
      const endIndex = slots.findIndex(s => s.time === q.endTime);
      if (startIndex !== -1 && endIndex !== -1 && endIndex >= startIndex) {
        const topPx = startIndex * 38;
        const heightPx = (endIndex - startIndex + 1) * 38;
        const bgColor = q.color || '#8b5cf6';
        const safeTitle = (q.title || '(Sin título)').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        viewCardsHtml += `
          <div class="timeblock-view-card" data-quadrant-id="${q.id}" style="top: ${topPx + 2}px; height: ${heightPx - 4}px; background: ${bgColor}; color: #ffffff;">
            <div class="timeblock-card-resize-handle handle-top" data-handle="top" title="Ajustar hora de inicio"></div>
            <div class="timeblock-view-card-body">
              <div class="timeblock-view-card-title">${safeTitle}</div>
              <div class="timeblock-view-card-time">${formatTime12h(q.startTime)} - ${formatTime12h(q.endTime)}</div>
            </div>
            <div class="timeblock-card-resize-handle handle-bottom" data-handle="bottom" title="Ajustar hora de fin"></div>
          </div>
        `;
      }
    });
  }

  container.innerHTML = `
    <div class="espacio-personal-header">
      <div class="personal-header-top-row">
        <button type="button" id="btn-lock-personal" class="btn-lock-personal" title="Bloquear Backlog Personal">
          ${qzIcon('lock', 15)} Bloquear
        </button>
      </div>
      <h2 class="personal-header-title" style="font-family: 'Space Grotesk', sans-serif; color: #0f172a; margin: 0;">${qzIcon('clock', 22)} Timeblocking</h2>
      <div class="personal-header-actions">
        <a href="#backlog/journal" class="btn-open-journal">
          ${qzIcon('book', 15)} Abrir Journal
        </a>
        <a href="#backlog/personal-board" class="btn-open-personal-board">
          ${qzIcon('clipboard', 15)} Tablero Personal
        </a>
      </div>
    </div>

    <div class="date-navigator">
      <button class="date-nav-btn" id="date-prev" title="Día anterior">${qzIcon('chevronLeft', 16)}</button>
      <span class="date-nav-today">${formatDateLabel(dateStr)}</span>
      ${!isToday ? '<button class="date-nav-today-btn" id="date-today">Hoy</button>' : ''}
      <button class="date-nav-btn" id="date-next" title="Día siguiente">${qzIcon('chevronRight', 16)}</button>
      <div style="flex: 1;"></div>
      <button class="btn-history" id="btn-history" title="Ver historial">${qzIcon('history', 16)}</button>
      <button type="button" class="btn-timeblock-view ${isViewMode ? 'active' : ''}" id="btn-toggle-view" title="Alternar entre Vista Detallada y Vista Bloques Cuadrantes">
        ${qzIcon('eye', 15)} VIEW
      </button>
      <button class="gcal-sign-in-btn ${state.calendarConnected ? 'connected' : ''}" id="gcal-connect">
        ${state.calendarConnected ? `${qzIcon('checkCircle', 15)} Calendar Conectado` : `${qzIcon('calendar', 15)} Conectar Calendar`}
      </button>
      <button class="btn-backup" id="btn-backup" title="Guardar copia de seguridad del día">${qzIcon('download', 16)}</button>
    </div>

    <div class="espacio-personal-layout">
      <div class="timeblock-container ${isViewMode ? 'view-mode' : ''}">
        <div class="timeblock-grid" id="timeblock-grid">
          ${isToday ? '<div class="timeblock-current-time" id="current-time-line"></div>' : ''}
          ${slotsHtml}
          ${isViewMode ? `<div class="timeblock-view-quadrants-layer" id="timeblock-quadrants-layer">${viewCardsHtml}</div>` : ''}
        </div>
      </div>
    </div>
  `;

  // --- Bind Events ---

  // Bloquear Personal
  document.getElementById('btn-lock-personal')?.addEventListener('click', () => {
    lockPersonalAccess();
    window.location.hash = '#backlog';
  });

  // Abrir Journal
  document.getElementById('btn-open-journal-modal')?.addEventListener('click', () => {
    openJournalModal(state.personalDate);
  });

  // Date navigation
  document.getElementById('date-prev')?.addEventListener('click', () => {
    state.personalDate = shiftDate(state.personalDate, -1);
    renderEspacioPersonal(container);
  });
  document.getElementById('date-next')?.addEventListener('click', () => {
    state.personalDate = shiftDate(state.personalDate, 1);
    renderEspacioPersonal(container);
  });
  document.getElementById('date-today')?.addEventListener('click', () => {
    state.personalDate = getLocalDateString();
    renderEspacioPersonal(container);
  });

  // Toggle VIEW Mode
  document.getElementById('btn-toggle-view')?.addEventListener('click', () => {
    state.timeblockViewMode = !state.timeblockViewMode;
    renderEspacioPersonal(container);
  });

  // Backup & History
  document.getElementById('btn-backup')?.addEventListener('click', () => {
    const data = getTimeblockData(state.personalDate);
    if (Object.keys(data).length === 0) {
      alert('No hay datos en este día para respaldar.');
      return;
    }
    const history = JSON.parse(localStorage.getItem('zentry_timeblock_history') || '[]');
    const existingIndex = history.findIndex(h => h.date === state.personalDate);
    
    if (existingIndex >= 0) {
      history[existingIndex].timestamp = new Date().toISOString();
      history[existingIndex].data = JSON.parse(JSON.stringify(data));
    } else {
      history.push({
        id: Date.now().toString(),
        date: state.personalDate,
        timestamp: new Date().toISOString(),
        data: JSON.parse(JSON.stringify(data))
      });
    }
    localStorage.setItem('zentry_timeblock_history', JSON.stringify(history));
    syncTimeblockHistory(history);
    
    // Show visual feedback
    const btn = document.getElementById('btn-backup');
    const originalText = btn.innerHTML;
    btn.innerHTML = qzIcon('check', 16);
    setTimeout(() => {
      if (btn) btn.innerHTML = originalText;
    }, 2000);
  });

  document.getElementById('btn-history')?.addEventListener('click', () => {
    renderHistoryView(container);
  });

  // Timeblock editing
  container.querySelectorAll('.timeblock-text').forEach(input => {
    input.addEventListener('input', (e) => {
      const slotDiv = e.target.closest('.timeblock-slot');
      if (slotDiv) {
        slotDiv.classList.toggle('has-text', !!e.target.value.trim());
      }
    });

    input.addEventListener('blur', (e) => {
      const time = e.target.dataset.time;
      const val = e.target.value.trim();
      const data = getTimeblockData(state.personalDate);
      if (!data[time]) data[time] = {};
      
      if (val) {
        data[time].text = val;
        data[time].source = data[time].source || 'manual';
      } else if (!data[time].details) {
        // Only delete if details are also empty
        delete data[time];
      } else {
        data[time].text = '';
      }
      saveTimeblockData(state.personalDate, data);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.target.blur();
        // Focus next slot
        const allInputs = [...container.querySelectorAll('.timeblock-text')];
        const idx = allInputs.indexOf(e.target);
        if (idx < allInputs.length - 1) allInputs[idx + 1].focus();
      }
    });

    input.addEventListener('paste', async (e) => {
      const pastedText = (e.clipboardData || window.clipboardData).getData('text');
      if (pastedText && pastedText.includes('"type":"zentry-timeblock"')) {
        try {
          const parsed = JSON.parse(pastedText);
          if (parsed.type === 'zentry-timeblock') {
            e.preventDefault();
            const time = e.target.dataset.time;
            const data = getTimeblockData(state.personalDate);
            data[time] = parsed.data;
            saveTimeblockData(state.personalDate, data);
            renderEspacioPersonal(container);
          }
        } catch(err) {}
      }
    });
  });

  // Timeblock details textarea
  container.querySelectorAll('.timeblock-details-text').forEach(textarea => {
    textarea.addEventListener('blur', (e) => {
      const time = e.target.dataset.time;
      const val = e.target.value.trim();
      const data = getTimeblockData(state.personalDate);
      if (!data[time]) data[time] = {};
      
      data[time].details = val;
      
      if (!val && !data[time].text) {
        delete data[time];
      }
      saveTimeblockData(state.personalDate, data);
    });
  });

  // Timeblock checkbox completion
  container.querySelectorAll('.timeblock-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', (e) => {
      const time = e.target.dataset.time;
      const isChecked = e.target.checked;
      const data = getTimeblockData(state.personalDate);
      if (!data[time]) data[time] = {};
      
      data[time].completed = isChecked;
      saveTimeblockData(state.personalDate, data);
      
      // Update visual state immediately
      const slotDiv = e.target.closest('.timeblock-slot');
      if (slotDiv) {
        if (isChecked) slotDiv.classList.add('is-completed');
        else slotDiv.classList.remove('is-completed');
      }
    });
  });

  // Expand buttons
  container.querySelectorAll('.timeblock-expand-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const time = e.target.dataset.time;
      const detailsId = `details-${time.replace(':', '-')}`;
      const detailsEl = document.getElementById(detailsId);
      const slotDiv = e.target.closest('.timeblock-slot');
      if (detailsEl) {
        if (detailsEl.style.display === 'none') {
          detailsEl.style.display = 'block';
          e.target.style.transform = 'rotate(180deg)';
          if (slotDiv) slotDiv.classList.add('is-expanded');
        } else {
          detailsEl.style.display = 'none';
          e.target.style.transform = 'rotate(0deg)';
          if (slotDiv) slotDiv.classList.remove('is-expanded');
        }
      }
    });
  });

  // Type buttons
  container.querySelectorAll('.timeblock-type-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const time = e.target.dataset.time;
      const type = e.target.dataset.type;
      const data = getTimeblockData(state.personalDate);
      if (!data[time]) data[time] = {};
      
      if (data[time].type === type) {
        delete data[time].type; // Deselect
      } else {
        data[time].type = type;
      }
      saveTimeblockData(state.personalDate, data);
      renderEspacioPersonal(container);
    });
  });

  // Brick buttons
  container.querySelectorAll('.timeblock-brick-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const time = e.target.dataset.time;
      const data = getTimeblockData(state.personalDate);
      if (!data[time]) data[time] = {};
      
      data[time].isBrick = !data[time].isBrick;
      
      saveTimeblockData(state.personalDate, data);
      renderEspacioPersonal(container);
    });
  });

  // Action: Delete Block
  container.querySelectorAll('.timeblock-delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const time = e.target.closest('.timeblock-action-btn').dataset.time;
      const data = getTimeblockData(state.personalDate);
      if (data[time]) {
        delete data[time];
        saveTimeblockData(state.personalDate, data);
        renderEspacioPersonal(container);
      }
    });
  });

  // Action: Copy Block
  container.querySelectorAll('.timeblock-copy-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const time = e.target.closest('.timeblock-action-btn').dataset.time;
      const data = getTimeblockData(state.personalDate);
      if (data[time]) {
        const payload = JSON.stringify({ type: 'zentry-timeblock', data: data[time] });
        try {
          await navigator.clipboard.writeText(payload);
          const orig = btn.innerHTML;
          btn.innerHTML = '✅';
          setTimeout(() => btn.innerHTML = orig, 1000);
        } catch (err) {
          console.error(err);
        }
      }
    });
  });

  // Drag and Drop for Reordering Timeblocks
  let draggedTime = null;
  container.querySelectorAll('.timeblock-slot').forEach(slot => {
    slot.addEventListener('dragstart', (e) => {
      draggedTime = slot.dataset.time;
      e.dataTransfer.effectAllowed = 'move';
      slot.style.opacity = '0.5';
    });
    slot.addEventListener('dragend', (e) => {
      slot.style.opacity = '1';
      draggedTime = null;
      container.querySelectorAll('.timeblock-slot').forEach(s => {
        s.style.borderBottom = '1px solid rgba(214,200,250,0.12)';
        s.style.background = '';
      });
    });
    slot.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      slot.style.background = 'rgba(214,200,250,0.2)';
    });
    slot.addEventListener('dragleave', (e) => {
      slot.style.background = '';
    });
    slot.addEventListener('drop', (e) => {
      e.preventDefault();
      slot.style.background = '';
      const targetTime = slot.dataset.time;
      if (draggedTime && draggedTime !== targetTime) {
        const data = getTimeblockData(state.personalDate);
        if (data[draggedTime]) {
          const sourceData = JSON.parse(JSON.stringify(data[draggedTime]));
          const targetData = data[targetTime] ? JSON.parse(JSON.stringify(data[targetTime])) : null;
          
          data[targetTime] = sourceData;
          if (targetData) {
            data[draggedTime] = targetData;
          } else {
            delete data[draggedTime];
          }
          saveTimeblockData(state.personalDate, data);
          renderEspacioPersonal(container);
        }
      }
    });
  });
  // Google Calendar Sync Event
  container.querySelectorAll('.btn-gcal-sync').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const time = e.target.dataset.time;
      const data = getTimeblockData(state.personalDate)[time];
      
      if (!data || !data.text) {
        alert("El bloque está vacío. Escribe una tarea primero.");
        return;
      }
      
      const gasUrl = localStorage.getItem('gcal_gas_url');
      if (!gasUrl) {
        alert("No has configurado tu URL de Apps Script. Por favor presiona 'Conectar Calendar'.");
        return;
      }

      // Convert slot time to RFC3339 format considering local timezone
      const slotDate = new Date(`${state.personalDate}T${time}:00`);
      const startDateTime = slotDate.toISOString();
      const endDateTime = new Date(slotDate.getTime() + 15 * 60000).toISOString();

      const eventBody = {
        action: 'createEvent',
        summary: data.text,
        description: data.details || '',
        start: startDateTime,
        end: endDateTime
      };

      try {
        btn.textContent = "⌛ Guardando...";
        btn.disabled = true;
        // Apps Script requires POST, usually sent as text/plain or application/x-www-form-urlencoded
        await fetch(gasUrl, {
          method: 'POST',
          body: JSON.stringify(eventBody)
        });

        // We assume success if fetch resolves, since no-cors or redirect might hide true status
        btn.textContent = "✅ Guardado";
        setTimeout(() => {
          btn.textContent = "📅 Guardar en Calendar";
          btn.disabled = false;
        }, 3000);
      } catch (err) {
        console.error(err);
        alert('Error de red al guardar en Calendar vía Apps Script.');
        btn.textContent = "📅 Guardar en Calendar";
        btn.disabled = false;
      }
    });
  });

  // Current time indicator
  if (isToday) {
    updateCurrentTimeLine();
    // Update every 60 seconds
    if (window._timeblockInterval) clearInterval(window._timeblockInterval);
    window._timeblockInterval = setInterval(updateCurrentTimeLine, 60000);

    // Scroll to current time
    setTimeout(() => {
      const line = document.getElementById('current-time-line');
      if (line) {
        line.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        // Fallback to timeblock slot of current hour
        const currentHourStr = String(new Date().getHours()).padStart(2, '0') + ':00';
        const currentSlot = document.querySelector(`.timeblock-slot[data-time="${currentHourStr}"]`);
        if (currentSlot) {
          currentSlot.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }, 300);
  }



  // Google Calendar connect button
  document.getElementById('gcal-connect')?.addEventListener('click', () => {
    const gcalModal = document.getElementById('gcal-modal');
    if (!gcalModal) return;
    
    const gasUrlInput = document.getElementById('gcal-gas-url');
    if (gasUrlInput) gasUrlInput.value = localStorage.getItem('gcal_gas_url') || '';
    
    gcalModal.classList.add('show');
    
    const closeBtn = document.getElementById('gcal-modal-close');
    const cancelBtn = document.getElementById('gcal-modal-cancel');
    const saveBtn = document.getElementById('gcal-modal-save');
    
    const hideGcalModal = () => {
      gcalModal.classList.remove('show');
    };
    
    closeBtn?.addEventListener('click', hideGcalModal);
    cancelBtn?.addEventListener('click', hideGcalModal);
    gcalModal.addEventListener('click', (e) => {
      if (e.target === gcalModal) hideGcalModal();
    });
    
    saveBtn?.addEventListener('click', async () => {
      const gasUrl = gasUrlInput?.value.trim();
      if (!gasUrl) {
        alert('Por favor ingresa una URL de Apps Script válida.');
        return;
      }
      localStorage.setItem('gcal_gas_url', gasUrl);
      localStorage.removeItem('gcal_client_id');
      localStorage.removeItem('gcal_access_token');
      localStorage.removeItem('gcal_token_expires');
      
      hideGcalModal();
      await loadCalendarEvents();
      const workspaceContent = document.getElementById('workspace-content');
      if (workspaceContent) renderEspacioPersonal(workspaceContent);
    });
  });

  // ==============================================================================
  // TIMEBLOCKING VIEW MODE: DRAG-TO-CREATE & QUADRANT EDITING ENGINE
  // ==============================================================================

  // Modal de Cuadrante (Crear / Editar / Eliminar)
  const openQuadrantModal = (quadrant, isNew = false) => {
    // Eliminar modal previo si existiese
    document.getElementById('tb-quadrant-modal-root')?.remove();

    const modalRoot = document.createElement('div');
    modalRoot.id = 'tb-quadrant-modal-root';
    modalRoot.className = 'tb-quadrant-modal-backdrop';

    const defaultColors = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#ef4444', '#64748b'];

    modalRoot.innerHTML = `
      <div class="tb-quadrant-modal" role="dialog" aria-modal="true">
        <div class="tb-modal-header">
          <h3 class="tb-modal-title">${isNew ? '✨ Nuevo Bloque de Horas' : '✏️ Editar Bloque de Horas'}</h3>
          <button type="button" class="tb-modal-close-btn" id="tb-modal-close" title="Cerrar">✕</button>
        </div>
        <div class="tb-modal-body">
          <div class="tb-modal-time-badge">
            <span>⏱️</span>
            <span>${formatTime12h(quadrant.startTime)} — ${formatTime12h(quadrant.endTime)}</span>
          </div>

          <div>
            <label class="tb-modal-label" for="tb-quad-title">Título o Enfoque del Bloque</label>
            <input type="text" id="tb-quad-title" class="tb-modal-input" placeholder="Ej: Deep Work, Diseño, Reunión, Gimnasio..." value="${(quadrant.title || '').replace(/"/g, '&quot;')}" autofocus>
          </div>

          <div>
            <label class="tb-modal-label">Color del Bloque (Estilo Paint Libre)</label>
            <div class="tb-color-picker-row">
              <input type="color" id="tb-quad-color" class="tb-color-native-input" value="${quadrant.color || '#8b5cf6'}" title="Elegir cualquier color con paleta">
              <div class="tb-color-presets">
                ${defaultColors.map(c => `
                  <div class="tb-color-preset-dot" data-color="${c}" style="background-color: ${c};" title="${c}"></div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <div class="tb-modal-footer">
          ${!isNew ? `
            <button type="button" class="tb-modal-btn-delete" id="tb-modal-delete">
              <span>🗑️</span> Eliminar
            </button>
          ` : ''}
          <button type="button" class="tb-modal-btn-save" id="tb-modal-save">
            ${isNew ? 'Crear Bloque' : 'Guardar Cambios'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modalRoot);

    const inputTitle = modalRoot.querySelector('#tb-quad-title');
    const inputColor = modalRoot.querySelector('#tb-quad-color');
    const closeBtn = modalRoot.querySelector('#tb-modal-close');
    const saveBtn = modalRoot.querySelector('#tb-modal-save');
    const deleteBtn = modalRoot.querySelector('#tb-modal-delete');

    setTimeout(() => inputTitle?.focus(), 50);

    // Seleccionar color de presets rápidos
    modalRoot.querySelectorAll('.tb-color-preset-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        if (inputColor) inputColor.value = dot.dataset.color;
      });
    });

    const closeModal = () => {
      modalRoot.remove();
    };

    closeBtn?.addEventListener('click', closeModal);
    modalRoot.addEventListener('click', (e) => {
      if (e.target === modalRoot) closeModal();
    });

    // Guardar
    const saveAction = () => {
      const title = inputTitle?.value.trim() || 'Bloque sin título';
      const color = inputColor?.value || '#8b5cf6';

      const currentQuadrants = getTimeblockQuadrants(state.personalDate);
      if (isNew) {
        currentQuadrants.push({
          id: quadrant.id || ('quad_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5)),
          startTime: quadrant.startTime,
          endTime: quadrant.endTime,
          title,
          color
        });
      } else {
        const idx = currentQuadrants.findIndex(q => q.id === quadrant.id);
        if (idx !== -1) {
          currentQuadrants[idx].title = title;
          currentQuadrants[idx].color = color;
        }
      }

      saveTimeblockQuadrants(state.personalDate, currentQuadrants);
      closeModal();
      renderEspacioPersonal(container);
    };

    saveBtn?.addEventListener('click', saveAction);
    inputTitle?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        saveAction();
      } else if (e.key === 'Escape') {
        closeModal();
      }
    });

    // Eliminar
    deleteBtn?.addEventListener('click', () => {
      if (confirm('¿Deseas eliminar este bloque de horas?')) {
        let currentQuadrants = getTimeblockQuadrants(state.personalDate);
        currentQuadrants = currentQuadrants.filter(q => q.id !== quadrant.id);
        saveTimeblockQuadrants(state.personalDate, currentQuadrants);
        closeModal();
        renderEspacioPersonal(container);
      }
    });
  };

  // Interacción en la vista estándar: Clic en la barra indicadora vertical
  container.querySelectorAll('.timeblock-quadrant-indicator').forEach(ind => {
    ind.addEventListener('click', (e) => {
      e.stopPropagation();
      const qId = ind.dataset.quadrantId;
      const quad = quadrants.find(q => q.id === qId);
      if (quad) {
        openQuadrantModal(quad, false);
      }
    });
  });

  // ==============================================================================
  // TIMEBLOCKING VIEW MODE: RESIZE, DRAG-TO-MOVE & DRAG-TO-CREATE ENGINE
  // ==============================================================================
  if (isViewMode) {
    const grid = container.querySelector('#timeblock-grid');

    // Mapeo de otros cuadrantes para verificación de colisiones y límites
    const getOtherQuadsMapped = (currentId) => {
      return quadrants
        .filter(q => q.id !== currentId)
        .map(q => ({
          ...q,
          startIdx: slots.findIndex(s => s.time === q.startTime),
          endIdx: slots.findIndex(s => s.time === q.endTime)
        }))
        .filter(q => q.startIdx !== -1 && q.endIdx !== -1);
    };

    // --- 1 & 2. GESTIÓN DE BLOQUES: REDIMENSIÓN POR BORDES Y ARRASTRE VERTICAL ---
    container.querySelectorAll('.timeblock-view-card').forEach(card => {
      const qId = card.dataset.quadrantId;
      const quad = quadrants.find(q => q.id === qId);
      if (!quad) return;

      const timeEl = card.querySelector('.timeblock-view-card-time');

      // 1. REDIMENSIÓN POR BORDES (TOP & BOTTOM) CON ESTRICTA NO SUPERPOSICIÓN
      card.querySelectorAll('.timeblock-card-resize-handle').forEach(handle => {
        const handleType = handle.dataset.handle; // 'top' | 'bottom'

        const startResize = (startClientY, e) => {
          if (e.button !== undefined && e.button !== 0) return;
          e.preventDefault();
          e.stopPropagation();

          const currentStartIdx = slots.findIndex(s => s.time === quad.startTime);
          const currentEndIdx = slots.findIndex(s => s.time === quad.endTime);
          if (currentStartIdx === -1 || currentEndIdx === -1) return;

          const others = getOtherQuadsMapped(quad.id);

          // Límites estrictos para impedir físicamente cualquier superposición
          let minAllowedIdx = 0;
          let maxAllowedIdx = slots.length - 1;

          if (handleType === 'top') {
            const preceding = others.filter(o => o.endIdx < currentStartIdx);
            minAllowedIdx = preceding.length > 0 ? Math.max(...preceding.map(o => o.endIdx + 1)) : 0;
            maxAllowedIdx = currentEndIdx; // Mínimo 1 slot (startIdx <= endIdx)
          } else {
            // handleType === 'bottom'
            minAllowedIdx = currentStartIdx; // Mínimo 1 slot (endIdx >= startIdx)
            const succeeding = others.filter(o => o.startIdx > currentEndIdx);
            maxAllowedIdx = succeeding.length > 0 ? Math.min(...succeeding.map(o => o.startIdx - 1)) : slots.length - 1;
          }

          let activeStartIdx = currentStartIdx;
          let activeEndIdx = currentEndIdx;

          card.classList.add('is-resizing');
          document.body.style.userSelect = 'none';

          const onMove = (clientY) => {
            if (!grid) return;
            const gridRect = grid.getBoundingClientRect();
            const relativeY = clientY - gridRect.top;
            const hoveredIdx = Math.floor(relativeY / 38);

            if (handleType === 'top') {
              const clamped = Math.max(minAllowedIdx, Math.min(maxAllowedIdx, hoveredIdx));
              if (clamped !== activeStartIdx) {
                activeStartIdx = clamped;
                const topPx = activeStartIdx * 38;
                const heightPx = (activeEndIdx - activeStartIdx + 1) * 38;
                card.style.top = `${topPx + 2}px`;
                card.style.height = `${heightPx - 4}px`;
                if (timeEl) {
                  timeEl.textContent = `${formatTime12h(slots[activeStartIdx].time)} - ${formatTime12h(slots[activeEndIdx].time)}`;
                }
              }
            } else {
              // bottom
              const clamped = Math.max(minAllowedIdx, Math.min(maxAllowedIdx, hoveredIdx));
              if (clamped !== activeEndIdx) {
                activeEndIdx = clamped;
                const heightPx = (activeEndIdx - activeStartIdx + 1) * 38;
                card.style.height = `${heightPx - 4}px`;
                if (timeEl) {
                  timeEl.textContent = `${formatTime12h(slots[activeStartIdx].time)} - ${formatTime12h(slots[activeEndIdx].time)}`;
                }
              }
            }
          };

          const onEnd = () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleTouchEnd);
            window.removeEventListener('touchcancel', handleTouchEnd);
            document.body.style.userSelect = '';
            card.classList.remove('is-resizing');

            if (activeStartIdx !== currentStartIdx || activeEndIdx !== currentEndIdx) {
              quad.startTime = slots[activeStartIdx].time;
              quad.endTime = slots[activeEndIdx].time;
              saveTimeblockQuadrants(state.personalDate, quadrants);
              renderEspacioPersonal(container);
            }
          };

          const handleMouseMove = (moveEv) => onMove(moveEv.clientY);
          const handleMouseUp = () => onEnd();
          const handleTouchMove = (moveEv) => {
            if (moveEv.touches && moveEv.touches.length > 0) {
              moveEv.preventDefault();
              onMove(moveEv.touches[0].clientY);
            }
          };
          const handleTouchEnd = () => onEnd();

          window.addEventListener('mousemove', handleMouseMove);
          window.addEventListener('mouseup', handleMouseUp);
          window.addEventListener('touchmove', handleTouchMove, { passive: false });
          window.addEventListener('touchend', handleTouchEnd);
          window.addEventListener('touchcancel', handleTouchEnd);
        };

        handle.addEventListener('mousedown', (e) => startResize(e.clientY, e));
        handle.addEventListener('touchstart', (e) => {
          if (e.touches && e.touches.length === 1) {
            startResize(e.touches[0].clientY, e);
          }
        }, { passive: false });
      });

      // 2. ARRASTRE VERTICAL COMPLETO (DEJAR PRESIONADO Y MOVER) Y CLIC SIMPLE PARA EDITAR
      const startCardMove = (startClientX, startClientY, e) => {
        if (e.target.closest('.timeblock-card-resize-handle')) return;
        if (e.button !== undefined && e.button !== 0) return;

        const currentStartIdx = slots.findIndex(s => s.time === quad.startTime);
        const currentEndIdx = slots.findIndex(s => s.time === quad.endTime);
        if (currentStartIdx === -1 || currentEndIdx === -1) return;

        const durationSlots = currentEndIdx - currentStartIdx + 1;
        const initialTopPx = currentStartIdx * 38 + 2;
        const others = getOtherQuadsMapped(quad.id);

        if (!grid) return;
        const gridRect = grid.getBoundingClientRect();
        const initialHoveredIdx = Math.floor((startClientY - gridRect.top) / 38);
        const grabOffsetSlots = Math.max(0, Math.min(durationSlots - 1, initialHoveredIdx - currentStartIdx));

        let hasMoved = false;
        let targetStartIdx = currentStartIdx;
        let targetEndIdx = currentEndIdx;
        let hasCollision = false;

        const onMove = (clientX, clientY) => {
          const distX = clientX - startClientX;
          const distY = clientY - startClientY;

          if (!hasMoved) {
            if (Math.hypot(distX, distY) > 5) {
              hasMoved = true;
              card.classList.add('is-moving');
              document.body.style.userSelect = 'none';
            } else {
              return;
            }
          }

          const currentGridRect = grid.getBoundingClientRect();
          const hoveredIdx = Math.floor((clientY - currentGridRect.top) / 38);
          const rawStart = hoveredIdx - grabOffsetSlots;
          targetStartIdx = Math.max(0, Math.min(slots.length - durationSlots, rawStart));
          targetEndIdx = targetStartIdx + durationSlots - 1;

          card.style.top = `${targetStartIdx * 38 + 2}px`;

          // Comprobación de colisión: solapan si max(a,c) <= min(b,d)
          hasCollision = others.some(o => Math.max(targetStartIdx, o.startIdx) <= Math.min(targetEndIdx, o.endIdx));

          if (hasCollision) {
            card.classList.add('has-collision');
            if (timeEl) {
              timeEl.textContent = `⚠️ Superposición (${formatTime12h(slots[targetStartIdx].time)} - ${formatTime12h(slots[targetEndIdx].time)})`;
            }
          } else {
            card.classList.remove('has-collision');
            if (timeEl) {
              timeEl.textContent = `${formatTime12h(slots[targetStartIdx].time)} - ${formatTime12h(slots[targetEndIdx].time)}`;
            }
          }
        };

        const onEnd = () => {
          window.removeEventListener('mousemove', handleMouseMove);
          window.removeEventListener('mouseup', handleMouseUp);
          window.removeEventListener('touchmove', handleTouchMove);
          window.removeEventListener('touchend', handleTouchEnd);
          window.removeEventListener('touchcancel', handleTouchEnd);
          document.body.style.userSelect = '';
          card.classList.remove('is-moving', 'has-collision');

          if (!hasMoved) {
            // Clic simple sin arrastre: abrir modal de edición
            openQuadrantModal(quad, false);
            return;
          }

          if (hasCollision) {
            // Revertir a la posición original sin superponer
            card.style.top = `${initialTopPx}px`;
            if (timeEl) {
              timeEl.textContent = `${formatTime12h(quad.startTime)} - ${formatTime12h(quad.endTime)}`;
            }
            return;
          }

          if (targetStartIdx !== currentStartIdx) {
            quad.startTime = slots[targetStartIdx].time;
            quad.endTime = slots[targetEndIdx].time;
            saveTimeblockQuadrants(state.personalDate, quadrants);
            renderEspacioPersonal(container);
          } else {
            card.style.top = `${initialTopPx}px`;
          }
        };

        const handleMouseMove = (moveEv) => onMove(moveEv.clientX, moveEv.clientY);
        const handleMouseUp = () => onEnd();
        const handleTouchMove = (moveEv) => {
          if (moveEv.touches && moveEv.touches.length > 0) {
            moveEv.preventDefault();
            onMove(moveEv.touches[0].clientX, moveEv.touches[0].clientY);
          }
        };
        const handleTouchEnd = () => onEnd();

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('touchmove', handleTouchMove, { passive: false });
        window.addEventListener('touchend', handleTouchEnd);
        window.addEventListener('touchcancel', handleTouchEnd);
      };

      card.addEventListener('mousedown', (e) => startCardMove(e.clientX, e.clientY, e));
      card.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 1) {
          startCardMove(e.touches[0].clientX, e.touches[0].clientY, e);
        }
      }, { passive: false });
    });

    // --- 3. MOTOR DRAG-TO-CREATE SOBRE LA CUADRÍCULA CON PROTECCIÓN ANTI-SUPERPOSICIÓN ---
    let isDragging = false;
    let dragStartSlot = null;
    let dragCurrentSlot = null;
    let previewEl = null;

    const getSlotIndexFromTime = (timeStr) => slots.findIndex(s => s.time === timeStr);

    const clampCreationSlot = (startSlot, currentSlot) => {
      const idx1 = getSlotIndexFromTime(startSlot);
      let idx2 = getSlotIndexFromTime(currentSlot);
      if (idx1 === -1 || idx2 === -1) return idx2;

      const others = quadrants.map(q => ({
        startIdx: getSlotIndexFromTime(q.startTime),
        endIdx: getSlotIndexFromTime(q.endTime)
      })).filter(q => q.startIdx !== -1 && q.endIdx !== -1);

      if (idx2 >= idx1) {
        // Arrastre hacia abajo: no puede pasar el inicio del siguiente cuadrante
        const succeeding = others.filter(o => o.startIdx > idx1);
        const maxAllowed = succeeding.length > 0 ? Math.min(...succeeding.map(o => o.startIdx - 1)) : slots.length - 1;
        idx2 = Math.min(idx2, maxAllowed);
      } else {
        // Arrastre hacia arriba: no puede pasar el final del cuadrante anterior
        const preceding = others.filter(o => o.endIdx < idx1);
        const minAllowed = preceding.length > 0 ? Math.max(...preceding.map(o => o.endIdx + 1)) : 0;
        idx2 = Math.max(idx2, minAllowed);
      }
      return idx2;
    };

    const updateDragPreview = () => {
      if (!isDragging || !dragStartSlot || !dragCurrentSlot || !grid) return;

      const idx1 = getSlotIndexFromTime(dragStartSlot);
      const idx2 = clampCreationSlot(dragStartSlot, dragCurrentSlot);
      if (idx1 === -1 || idx2 === -1) return;

      const minIdx = Math.min(idx1, idx2);
      const maxIdx = Math.max(idx1, idx2);

      const topPx = minIdx * 38;
      const heightPx = (maxIdx - minIdx + 1) * 38;

      if (!previewEl) {
        previewEl = document.createElement('div');
        previewEl.className = 'timeblock-drag-preview';
        grid.appendChild(previewEl);
      }

      previewEl.style.top = `${topPx + 2}px`;
      previewEl.style.height = `${heightPx - 4}px`;
      const timeStartStr = slots[minIdx].time;
      const timeEndStr = slots[maxIdx].time;
      previewEl.innerHTML = `<span>➕ ${formatTime12h(timeStartStr)} — ${formatTime12h(timeEndStr)}</span>`;
    };

    const cleanupDrag = () => {
      isDragging = false;
      dragStartSlot = null;
      dragCurrentSlot = null;
      if (previewEl) {
        previewEl.remove();
        previewEl = null;
      }
    };

    const handleCreateMouseUp = () => {
      if (!isDragging) return;

      const idx1 = getSlotIndexFromTime(dragStartSlot);
      const idx2 = clampCreationSlot(dragStartSlot, dragCurrentSlot);

      if (idx1 !== -1 && idx2 !== -1) {
        const minIdx = Math.min(idx1, idx2);
        const maxIdx = Math.max(idx1, idx2);
        const startTime = slots[minIdx].time;
        const endTime = slots[maxIdx].time;

        cleanupDrag();

        // Abrir modal para configurar el bloque creado
        openQuadrantModal({
          id: 'quad_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
          startTime,
          endTime,
          title: '',
          color: '#8b5cf6'
        }, true);
      } else {
        cleanupDrag();
      }
      window.removeEventListener('mouseup', handleCreateMouseUp);
      window.removeEventListener('touchend', handleCreateMouseUp);
      window.removeEventListener('touchcancel', handleCreateMouseUp);
      window.removeEventListener('mousemove', handleCreateMouseMove);
    };

    const handleCreateMouseMove = (e) => {
      if (!isDragging || !grid) return;
      const gridRect = grid.getBoundingClientRect();
      const hoveredIdx = Math.max(0, Math.min(slots.length - 1, Math.floor((e.clientY - gridRect.top) / 38)));
      if (slots[hoveredIdx] && slots[hoveredIdx].time !== dragCurrentSlot) {
        dragCurrentSlot = slots[hoveredIdx].time;
        updateDragPreview();
      }
    };

    // Escuchar mousedown y touchstart en las áreas vacías de slots
    container.querySelectorAll('.timeblock-view-slot-area').forEach(slotArea => {
      slotArea.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return; // solo botón izquierdo
        e.preventDefault();
        isDragging = true;
        dragStartSlot = slotArea.dataset.time;
        dragCurrentSlot = slotArea.dataset.time;
        updateDragPreview();
        window.addEventListener('mousemove', handleCreateMouseMove);
        window.addEventListener('mouseup', handleCreateMouseUp);
      });

      slotArea.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1) return;
        isDragging = true;
        dragStartSlot = slotArea.dataset.time;
        dragCurrentSlot = slotArea.dataset.time;
        updateDragPreview();
        window.addEventListener('touchend', handleCreateMouseUp, { passive: true });
        window.addEventListener('touchcancel', handleCreateMouseUp, { passive: true });
      }, { passive: true });
    });

    const handleTouchMoveGrid = (e) => {
      if (!isDragging || !e.touches || e.touches.length === 0 || !grid) return;
      const touch = e.touches[0];
      const gridRect = grid.getBoundingClientRect();
      const hoveredIdx = Math.max(0, Math.min(slots.length - 1, Math.floor((touch.clientY - gridRect.top) / 38)));
      if (slots[hoveredIdx] && slots[hoveredIdx].time !== dragCurrentSlot) {
        dragCurrentSlot = slots[hoveredIdx].time;
        updateDragPreview();
      }
    };

    grid.addEventListener('touchmove', handleTouchMoveGrid, { passive: true });
  }
}

function renderHistoryView(container) {
  const history = JSON.parse(localStorage.getItem('zentry_timeblock_history') || '[]');
  
  let historyHtml = '';
  if (history.length === 0) {
    historyHtml = '<div style="padding: 40px; color: var(--text-muted); text-align: center; font-size: 16px;">No hay historial de backups guardados.</div>';
  } else {
    // Sort descending by timestamp
    history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    historyHtml = history.map((h, i) => {
      const ts = new Date(h.timestamp).toLocaleString();
      const numBlocks = Object.keys(h.data || {}).length;
      
      let detailsHtml = '';
      if (numBlocks > 0) {
        const sortedTimes = Object.keys(h.data).sort();
        detailsHtml = sortedTimes.map(time => {
          const b = h.data[time];
          
          let typeLabel = '';
          let typeColor = 'transparent';
          if (b.type === 'importante') {
            typeLabel = 'IMP';
            typeColor = '#4a5160'; // Gris oscuro
          } else if (b.type === 'productivo') {
            typeLabel = 'PROD';
            typeColor = '#d4af37'; // Dorado
          } else if (b.type === 'etc') {
            typeLabel = 'ETC...';
            typeColor = '#f57c00'; // Naranja
          }
          
          const boxHtml = b.completed 
            ? `<div style="width: 36px; height: 36px; border-radius: 0px; border: 2px solid #111111; display: flex; align-items: center; justify-content: center; background: #c2be9f;"><span style="color:#111111; font-size: 18px; font-weight:bold;">✓</span></div>`
            : `<div style="width: 36px; height: 36px; border-radius: 0px; border: 1px solid #c2be9f; display: flex; align-items: center; justify-content: center; background: #ffffff;"></div>`;

          return `
            <div style="display: flex; gap: 12px; margin-bottom: 8px; padding: 12px; background: #ffffff; border-radius: 0px; box-shadow: 0 2px 6px rgba(194,190,159,0.1); border: 1px solid #c2be9f;">
              <div style="display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding-top: 4px;">
                ${boxHtml}
              </div>
              <div style="flex: 1;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <div style="font-size: 13px; font-weight: 700; color: #111111; font-family: 'Space Mono', monospace;">${time}</div>
                  ${typeLabel ? `<div style="font-size: 11px; font-weight: bold; color: ${typeColor}; border: 1px solid ${typeColor}; padding: 2px 8px; border-radius: 0px; letter-spacing: 0.5px; font-family: 'Space Mono', monospace;">${typeLabel}</div>` : ''}
                </div>
                <div style="font-size: 14px; margin-top: 4px; color: #111111;">${b.text || 'Sin título'}</div>
                ${b.details ? `<div style="font-size: 13px; color: var(--qz-text-muted); margin-top: 6px; white-space: pre-wrap; background: #fdfdfc; padding: 8px; border-radius: 0px; border: 1px solid #c2be9f; font-family: 'Space Mono', monospace;">${b.details}</div>` : ''}
              </div>
            </div>
          `;
        }).join('');
      } else {
        detailsHtml = '<div style="font-size: 13px; color: var(--qz-text-muted);">Día sin bloques registrados.</div>';
      }

      return `
        <div class="history-card" style="background: rgba(255,255,255,0.95); padding: 20px; border-radius: 0px; margin-bottom: 15px; border: 1px solid #c2be9f; box-shadow: 0 4px 15px rgba(194,190,159,0.12);">
          <div style="display: flex; justify-content: space-between; align-items: center; cursor: pointer;" onclick="document.getElementById('history-details-${i}').style.display = document.getElementById('history-details-${i}').style.display === 'none' ? 'block' : 'none'">
            <div>
              <div style="font-weight: 700; font-size: 16px; margin-bottom: 5px; font-family: 'Space Grotesk', sans-serif;">📅 ${h.date}</div>
              <div style="font-size: 12px; color: var(--qz-text-muted); font-family: 'Space Mono', monospace;">Backup guardado el: ${ts}</div>
            </div>
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="background: #111111; color: #ffffff; padding: 6px 12px; border-radius: 0px; font-size: 12px; font-weight: 700; font-family: 'Space Mono', monospace; border: 1px solid #c2be9f;">${numBlocks} bloques registrados</span>
              <button style="background: none; border: none; font-size: 18px; cursor: pointer; color: #111111;">⌄</button>
            </div>
          </div>
          <div id="history-details-${i}" style="display: none; margin-top: 15px; padding-top: 15px; border-top: 1px solid #c2be9f;">
            <div style="margin-bottom: 15px; text-align: right;">
              <button class="btn-edit-history" data-date="${h.date}" style="background: #111111; color: #ffffff; border: 1px solid #c2be9f; padding: 6px 14px; border-radius: 0px; font-size: 12px; font-weight: 700; cursor: pointer; font-family: 'Space Mono', monospace;">✏️ Editar este día</button>
            </div>
            ${detailsHtml}
          </div>
        </div>
      `;
    }).join('');
  }

  container.innerHTML = `
    <div class="espacio-personal-header">
      <button id="btn-back-to-espacio" style="background:none; border:none; color:var(--text-main); font-weight:500; cursor:pointer; display:flex; align-items:center; gap:6px;">${qzIcon('arrowLeft', 15)} Volver a Espacio Personal</button>
      <h2 style="display:flex; align-items:center; gap:8px;">${qzIcon('history', 20)} Historial de Backups</h2>
      <div style="width: 220px;"></div>
    </div>
    <div class="history-container" style="max-width: 800px; margin: 30px auto; padding: 0 20px;">
      ${historyHtml}
    </div>
  `;

  document.getElementById('btn-back-to-espacio')?.addEventListener('click', () => {
    renderEspacioPersonal(container);
  });
  
  container.querySelectorAll('.btn-edit-history').forEach(btn => {
    btn.addEventListener('click', (e) => {
      state.personalDate = e.target.dataset.date;
      renderEspacioPersonal(container);
    });
  });
}

function updateCurrentTimeLine() {
  const line = document.getElementById('current-time-line');
  if (!line) return;
  const pos = getCurrentTimePosition();
  if (pos !== null) {
    line.style.top = pos + 'px';
    line.style.display = 'block';
  } else {
    line.style.display = 'none';
  }
}





// ─── TASK DEADLINE / SCHEDULE HELPER FUNCTIONS ──────────────────────────────
const MONTH_NAMES_ES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

function formatDateShort(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length < 3) return dateStr;
  const day = parseInt(parts[2], 10);
  const monthIdx = parseInt(parts[1], 10) - 1;
  const monthName = MONTH_NAMES_ES[monthIdx] || parts[1];
  return `${day} ${monthName}`;
}

function formatTaskDeadlineText(deadline) {
  if (!deadline) return null;
  
  if (typeof deadline === 'string') {
    return `📅 ${formatDateShort(deadline)}`;
  }
  
  if (deadline.type === 'single') {
    if (!deadline.singleDate) return null;
    const formattedDate = formatDateShort(deadline.singleDate);
    if (deadline.singleTime) {
      return `⏰ ${formattedDate} · ${deadline.singleTime}`;
    }
    return `📅 ${formattedDate}`;
  }
  
  if (deadline.type === 'range') {
    const start = formatDateShort(deadline.startDate);
    const end = formatDateShort(deadline.endDate);
    if (start && end) {
      const timeStart = deadline.startTime ? ` ${deadline.startTime}` : '';
      const timeEnd = deadline.endTime ? ` ${deadline.endTime}` : '';
      return `📆 ${start}${timeStart} ➔ ${end}${timeEnd}`;
    } else if (end) {
      return `📅 Hasta ${end}`;
    } else if (start) {
      return `📅 Desde ${start}`;
    }
    return null;
  }
  
  if (deadline.type === 'multiple') {
    const slots = Array.isArray(deadline.slots) ? deadline.slots.filter(s => s && s.date) : [];
    if (slots.length === 0) return null;
    if (slots.length === 1) {
      const s = slots[0];
      const timeInfo = (s.startTime && s.endTime) ? ` ${s.startTime}-${s.endTime}` : (s.startTime ? ` ${s.startTime}` : '');
      return `⏱️ ${formatDateShort(s.date)}${timeInfo}`;
    }
    const datesSummary = slots.map(s => formatDateShort(s.date).split(' ')[0]).join(', ');
    return `⏱️ ${slots.length} bloques (${datesSummary})`;
  }
  
  return null;
}

function getDeadlineBadgeInfo(deadline) {
  if (!deadline) return null;
  const text = formatTaskDeadlineText(deadline);
  if (!text) return null;
  
  const todayStr = getLocalDateString();
  let targetDate = null;
  
  if (typeof deadline === 'string') {
    targetDate = deadline;
  } else if (deadline.type === 'single') {
    targetDate = deadline.singleDate;
  } else if (deadline.type === 'range') {
    targetDate = deadline.endDate || deadline.startDate;
  } else if (deadline.type === 'multiple' && Array.isArray(deadline.slots) && deadline.slots.length > 0) {
    targetDate = deadline.slots[deadline.slots.length - 1].date;
  }
  
  let statusClass = 'is-future';
  if (targetDate) {
    if (targetDate < todayStr) {
      statusClass = 'is-overdue';
    } else if (targetDate === todayStr) {
      statusClass = 'is-today';
    }
  }
  
  return {
    text,
    statusClass,
    fullTitle: text
  };
}

// Render Kanban board lists based on active filters
function renderKanbanCards() {
  const cardsPendiente = document.getElementById('cards-pendiente');
  const cardsProgreso = document.getElementById('cards-progreso');
  const cardsCompletado = document.getElementById('cards-completado');

  cardsPendiente.innerHTML = '';
  cardsProgreso.innerHTML = '';
  cardsCompletado.innerHTML = '';

  let cPendiente = 0;
  let cProgreso = 0;
  let cCompletado = 0;

  // Filter Tasks
  state.tasks.forEach(task => {
    // 0. Backlog mode unit filter (Quarz | Zentry | Personal | Global)
    if (!matchTaskUnit(task, state.backlogMode)) return;

    // 1. Vertical filter (Bypass for personal tasks so Keep reminders always display)
    const taskUnit = (task.origin || task.unit || '').toLowerCase();
    if (state.filters.vertical !== 'all' && taskUnit !== 'personal' && !task.keepNoteId && !taskUnit.includes('keep')) {
      const v = state.filters.vertical; // 'tec', 'prod', 'mkt'
      if (v === 'tec' && !task.id.startsWith('TEC')) return;
      if (v === 'prod' && !task.id.startsWith('PROD')) return;
      if (v === 'mkt' && !task.id.startsWith('MKT')) return;
    }

    // 2. Priority filter
    if (state.filters.priority !== 'all') {
      if (task.priority.toLowerCase() !== state.filters.priority.toLowerCase()) return;
    }

    const card = document.createElement('div');
    card.className = 'kanban-card';
    card.setAttribute('draggable', 'true');
    
    // Drag and Drop card event listeners
    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', task.id);
      card.classList.add('dragging');
    });
    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
    });
    
    let pClass = 'priority-media';
    if (task.priority.toLowerCase() === 'alta') pClass = 'priority-high';
    if (task.priority.toLowerCase() === 'baja') pClass = 'priority-baja';

    // Assignee initials
    let initials = 'UA';
    if (task.assignedTo) {
      initials = task.assignedTo.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    }

    let deadlineBadgeHtml = '';
    if (task.deadline) {
      const badgeInfo = getDeadlineBadgeInfo(task.deadline);
      if (badgeInfo && badgeInfo.text) {
        deadlineBadgeHtml = `<div class="card-deadline-badge ${badgeInfo.statusClass}" title="${badgeInfo.fullTitle}">${badgeInfo.text}</div>`;
      }
    }

    card.innerHTML = `
      <div class="card-header">
        <span class="card-id">${task.id}</span>
        <span class="card-priority ${pClass}">${task.priority}</span>
      </div>
      <div class="card-body">${task.description}</div>
      ${deadlineBadgeHtml}
      <div class="card-footer">
        <span class="card-origin">Unidad: ${task.origin || 'Quarz'}</span>
        <span class="card-assignee">
          <div class="assignee-avatar">${initials}</div>
          <span>${task.assignedTo || 'Unassigned'}</span>
        </span>
      </div>
    `;

    // Click on Card opens the edit modal (or routes to Keep if it is a Keep reminder)
    card.addEventListener('click', (e) => {
      if (e.target.closest('.card-action-checkbox')) return;
      if (task.keepNoteId || (task.origin && task.origin.includes('Keep'))) {
        window.location.hash = '#ideas';
        return;
      }
      openTaskModalForEdit(task);
    });

    const cleanStatus = task.status.toLowerCase().replace(/\s+/g, '');
    if (cleanStatus.includes('pendiente') || cleanStatus.includes('hacer') || cleanStatus.includes('todo')) {
      cardsPendiente.appendChild(card);
      cPendiente++;
    } else if (cleanStatus.includes('progreso') || cleanStatus.includes('curso') || cleanStatus.includes('proceso')) {
      cardsProgreso.appendChild(card);
      cProgreso++;
    } else {
      cardsCompletado.appendChild(card);
      cCompletado++;
    }
  });

  document.getElementById('count-pendiente').textContent = cPendiente;
  document.getElementById('count-progreso').textContent = cProgreso;
  document.getElementById('count-completado').textContent = cCompletado;
  renderBacklogCalendar();
}

// Router Logic
function handleRouting() {
  const cleanPathname = (window.location.pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';
  const rawHash = window.location.hash || '';

  // Backpage directa /merry o pestaña #merry desde Quarz
  if (cleanPathname === '/remote' || rawHash.toLowerCase() === '#remote') {
    state.activeView = 'remote';
    renderers.remote();
    return;
  }

  if (cleanPathname === '/merry' || rawHash.toLowerCase() === '#merry') {
    unmountDivinaBackpage();
    state.activeView = 'merry';
    if (cleanPathname !== '/merry' && window.history && window.history.replaceState) {
      try { window.history.replaceState({}, '', '/merry'); } catch (_) {}
    }
    mountMerryBackpage({
      onExit: () => {
        if (window.history && window.history.replaceState) {
          try { window.history.replaceState({}, '', '/'); } catch (_) {}
        }
        window.location.hash = '#home';
        handleRouting();
      }
    });
    return;
  }

  // Backpage directa /divina o pestaña #divina desde Holding
  if (cleanPathname === '/divina' || rawHash.toLowerCase() === '#divina') {
    unmountMerryBackpage();
    state.activeView = 'divina';
    if (cleanPathname !== '/divina' && window.history && window.history.replaceState) {
      try { window.history.replaceState({}, '', '/divina'); } catch (_) {}
    }
    mountDivinaBackpage({
      onExit: () => {
        if (window.history && window.history.replaceState) {
          try { window.history.replaceState({}, '', '/'); } catch (_) {}
        }
        window.location.hash = '#home';
        handleRouting();
      }
    });
    return;
  }

  // Asegurar desmontaje de /merry y /divina al navegar a cualquier otra vista
  unmountMerryBackpage();
  unmountDivinaBackpage();

  const hash = rawHash || '#home';
  
  // Set data-module on body to preserve Zentry colorimetry when accessing Zentry views
  const isZentryView = hash.includes('demobook') || hash.includes('demo') || hash.includes('accesos') || hash.includes('precierres') || hash.includes('demofeatures') || hash.includes('repertorio') || hash.includes('prospeccion') || hash.includes('gestion-comercial') || hash.includes('branding') || hash.includes('iacontext') || hash === '#backlog/zentry';
  if (isZentryView) {
    document.body.setAttribute('data-module', 'zentry');
  } else {
    document.body.setAttribute('data-module', 'hub');
  }

  // Reset minimal-view by default
  const workspace = document.querySelector('.workspace');
  document.documentElement.classList.remove('embedded-app-locked');
  document.body.classList.remove('embedded-app-locked', 'erp-expanded-mode');
  if (workspace) {
    workspace.classList.remove('minimal-view');
    workspace.classList.remove('backlog-view'); // Reset backlog view full width
    workspace.classList.remove('full-width-view');
    workspace.classList.remove('repertorio-view-active');
    workspace.classList.remove('backlog-home-collage');
    workspace.classList.remove('demobook-tablet-fixed');
    workspace.classList.remove('rhizome-home-active');
    workspace.classList.remove('typedown-fixed-view');
    workspace.classList.remove('embedded-app-locked');
  }

  // Restore elements that might be hidden by Espacio Personal
  const pageBanner = document.getElementById('page-banner');
  const wsHeader = document.querySelector('.workspace-header');
  if (pageBanner) pageBanner.style.display = '';
  if (wsHeader) wsHeader.style.display = '';

  // Highlight active Nav Link
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
  });

  if (hash === '#home' || hash === '#' || hash === '') {
    lockPersonalAccess();
    state.activeView = 'home';
    resetRhizomeState();
    renderers.home();
    return;
  }

  if (hash.startsWith('#doc/')) {
    lockPersonalAccess();
    state.activeView = 'doc';
    state.activeDocPath = hash.replace('#doc/', '');
    buildDocTree(); // Rebuild tree to show active state
    renderers.doc(state.activeDocPath);
  } else if (hash.startsWith('#backlog')) {
    state.activeView = 'backlog';
    if (hash === '#backlog/zentry') {
      lockPersonalAccess();
      state.backlogMode = 'zentry';
      document.body.setAttribute('data-module', 'zentry');
    } else if (hash === '#backlog/quarz') {
      lockPersonalAccess();
      state.backlogMode = 'quarz';
      document.body.setAttribute('data-module', 'quarz');
    } else if (hash === '#backlog/personal-board') {
      state.backlogMode = 'personal-board';
      document.body.setAttribute('data-module', 'quarz');
    } else if (hash === '#backlog/protocolo-30dias') {
      lockPersonalAccess();
      state.backlogMode = 'protocolo-30dias';
      document.body.setAttribute('data-module', 'quarz');
    } else if (hash === '#backlog/personal') {
      state.backlogMode = 'personal';
      document.body.setAttribute('data-module', 'quarz');
    } else if (hash === '#backlog/journal') {
      lockPersonalAccess();
      state.backlogMode = 'journal';
      document.body.setAttribute('data-module', 'quarz');
    } else if (hash === '#backlog/global') {
      lockPersonalAccess();
      state.backlogMode = 'global';
      document.body.setAttribute('data-module', 'quarz');
    } else {
      lockPersonalAccess();
      state.backlogMode = 'selection';
      document.body.setAttribute('data-module', 'quarz');
    }
    const navLink = document.querySelector(`.nav-link[data-view="backlog"]`);
    if (navLink) navLink.classList.add('active');
    
    buildDocTree(); // Clear tree highlights
    renderers.backlog();
  } else {
    lockPersonalAccess();
    state.activeView = hash.replace('#', '');
    let navLink = document.querySelector(`.nav-link[data-view="${state.activeView}"]`);
    if (!navLink && (state.activeView === 'demo' || state.activeView === 'demobook' || state.activeView === 'precierres' || state.activeView === 'demofeatures' || state.activeView === 'repertorio')) {
      navLink = document.querySelector(`.nav-link[data-view="demo"], .nav-link[data-view="demobook"]`);
    } else if (!navLink && (state.activeView === 'gestion-comercial' || state.activeView === 'prospeccion')) {
      navLink = document.querySelector(`.nav-link[data-view="prospeccion"], .nav-link[data-view="gestion-comercial"]`);
    }
    if (navLink) navLink.classList.add('active');
    
    buildDocTree(); // Clear tree highlights

    if (renderers[state.activeView]) {
      renderers[state.activeView]();
    } else if (state.activeView === 'gestion-comercial' && renderers.prospeccion) {
      renderers.prospeccion();
    } else if (state.activeView === 'demobook' && renderers.demo) {
      renderers.demo();
    } else if (state.activeView === 'demo' && renderers.demobook) {
      renderers.demobook();
    } else {
      renderers.backlog();
    }
  }
}

// Smooth View Enter/Exit Transition Orchestrator (Race-Safe & Transform-Clean)
let _routeTransitionTimer = null;
let _routeTransitionSeq = 0;
let _lastRenderedRouteKey = '';

function getCurrentRouteKey() {
  const cleanPath = (window.location.pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';
  const rawHash = (window.location.hash || '#home').trim();
  return `${cleanPath}|${rawHash}`;
}

function playAndCleanAnimation(el, className, fallbackMs = 450) {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    el.classList.remove(className);
    el.removeEventListener('animationend', onEnd);
  };
  const onEnd = (ev) => {
    if (ev.target === el) cleanup();
  };
  el.addEventListener('animationend', onEnd);
  window.setTimeout(cleanup, fallbackMs);
}

function applyViewEntranceAnimation() {
  const container = document.getElementById('workspace-content') || document.querySelector('.workspace-content');
  if (!container) return;

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  container.classList.remove('qz-view-exiting', 'qz-view-entering');

  if (prefersReduced) return;

  // Cleanly animate content and remove class on completion so fixed/sticky
  // children and GPU layers are never trapped by a lingering transform
  playAndCleanAnimation(container, 'qz-view-entering', 420);

  // Coordinate header & properties entry with body (only when visible)
  const wsHeader = document.querySelector('.workspace-header');
  if (wsHeader && wsHeader.style.display !== 'none') {
    playAndCleanAnimation(wsHeader, 'qz-header-entering', 360);
  }
  const propBlock = document.getElementById('properties-block');
  if (propBlock && propBlock.style.display !== 'none') {
    playAndCleanAnimation(propBlock, 'qz-header-entering', 360);
  }

  // Skip card stagger inside fullscreen Rhizome Home (it has its own choreography)
  const ws = document.querySelector('.workspace');
  if (ws && ws.classList.contains('rhizome-home-active')) return;

  // Gently stagger first 8 major cards/columns/sections and clean up after finish
  const items = container.querySelectorAll(
    '.demobook-card-minimal, .kanban-column, .keep-card, .bento-card, .consolidated-boards-card, .crm-embedded-section, .keep-entry-card, .glass-panel, .wt-compact-card'
  );
  items.forEach((el, idx) => {
    if (idx < 8) {
      el.style.setProperty('--stagger-i', String(idx));
      el.classList.remove('qz-stagger-item');
      void el.offsetWidth;
      el.classList.add('qz-stagger-item');

      const delayMs = idx * 34;
      let cleaned = false;
      const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        el.classList.remove('qz-stagger-item');
        el.style.removeProperty('--stagger-i');
        el.removeEventListener('animationend', onEnd);
      };
      const onEnd = (ev) => {
        if (ev.target === el) cleanup();
      };
      el.addEventListener('animationend', onEnd);
      window.setTimeout(cleanup, 380 + delayMs);
    }
  });
}

function handleRoutingWithTransition() {
  const nextRouteKey = getCurrentRouteKey();
  if (nextRouteKey === _lastRenderedRouteKey && !_routeTransitionTimer) {
    return;
  }

  const container = document.getElementById('workspace-content') || document.querySelector('.workspace-content');
  const seq = ++_routeTransitionSeq;

  if (_routeTransitionTimer) {
    clearTimeout(_routeTransitionTimer);
    _routeTransitionTimer = null;
  }

  // Close overlays & drawers gracefully before switching routes
  closeSidebarMobile();
  closeRhizomePopup();

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!container || prefersReduced) {
    _lastRenderedRouteKey = nextRouteKey;
    handleRouting();
    const ws = document.querySelector('.workspace');
    if (ws) ws.scrollTop = 0;
    return;
  }

  container.classList.remove('qz-view-entering');
  container.classList.add('qz-view-exiting');

  _routeTransitionTimer = setTimeout(() => {
    _routeTransitionTimer = null;
    if (seq !== _routeTransitionSeq) return;
    _lastRenderedRouteKey = getCurrentRouteKey();
    handleRouting();
    const ws = document.querySelector('.workspace');
    if (ws) ws.scrollTop = 0;
    applyViewEntranceAnimation();
  }, 145);
}

// Listen to Hash Changes & Back/Forward on /merry (deduplicated via route key)
window.addEventListener('hashchange', handleRoutingWithTransition);
window.addEventListener('popstate', () => {
  if (getCurrentRouteKey() !== _lastRenderedRouteKey) {
    handleRoutingWithTransition();
  }
});
initNavExplorer();

// PWA Service Worker & Install Handler
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      console.log('QZ-Hub ServiceWorker registrado con éxito:', reg);
    }).catch((err) => {
      console.warn('QZ-Hub ServiceWorker no registrado:', err);
    });
  });
}

let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const pwaBtn = document.getElementById('pwa-install-btn');
  if (pwaBtn) {
    pwaBtn.style.display = 'inline-flex';
  }
});

document.addEventListener('click', (e) => {
  if (e.target && (e.target.id === 'pwa-install-btn' || e.target.closest('#pwa-install-btn'))) {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('Usuario aceptó instalar QZ-Hub PWA');
        }
        deferredPrompt = null;
        const pwaBtn = document.getElementById('pwa-install-btn');
        if (pwaBtn) pwaBtn.style.display = 'none';
      });
    } else {
      alert('📱 Cómo instalar QZ-Hub en tu Celular:\n\n• En Android (Chrome / Edge): Toca los 3 puntos (⋮) arriba a la derecha ➔ Toca "Añadir a la pantalla de inicio" o "Instalar aplicación".\n• En iPhone (Safari): Toca el botón Compartir (⎋) abajo al centro ➔ Toca "Añadir a la pantalla de inicio".');
    }
  }
});

// Helper to check if current device uses persistent topbar + drawer mode (all smartphones & tablets in portrait or landscape)
function isTouchOrTabletMode() {
  return window.innerWidth <= 1180 || (window.matchMedia('(pointer: coarse)').matches && window.innerWidth <= 1366);
}

function syncMobileMenuButtonState() {
  const app = document.getElementById('app');
  const btn = document.getElementById('sidebar-toggle-mobile');
  if (!app || !btn) return;
  const isOpen = app.classList.contains('sidebar-mobile-open');
  btn.classList.toggle('is-open', isOpen);
  btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  const label = btn.querySelector('.qz-menu-btn-label');
  if (label) label.textContent = isOpen ? 'Cerrar' : 'Menú';
}

// Sidebar Toggle Event Handlers (Desktop, Tablet & Mobile)
function toggleSidebarMobile() {
  const app = document.getElementById('app');
  const willOpen = !app.classList.contains('sidebar-mobile-open');
  app.classList.toggle('sidebar-mobile-open', willOpen);
  // Mutual exclusion: close Keep right drawer if main sidebar opens
  if (willOpen) {
    document.getElementById('keep-right-sidebar')?.classList.remove('drawer-open');
    document.getElementById('keep-drawer-backdrop')?.classList.remove('open');
  }
  syncMobileMenuButtonState();
}

function closeSidebarMobile() {
  const app = document.getElementById('app');
  app?.classList.remove('sidebar-mobile-open');
  syncMobileMenuButtonState();
}

const handleToggleSidebar = () => {
  const app = document.getElementById('app');
  if (isTouchOrTabletMode()) {
    toggleSidebarMobile();
  } else {
    app.classList.toggle('sidebar-collapsed');
    const isCollapsed = app.classList.contains('sidebar-collapsed');
    localStorage.setItem('sidebar_collapsed', isCollapsed ? 'true' : 'false');
  }
};

document.getElementById('sidebar-toggle')?.addEventListener('click', handleToggleSidebar);
document.getElementById('sidebar-header-toggle')?.addEventListener('click', handleToggleSidebar);

// 80% Translucent Rhizome Popup triggers (icon-only QUARZ SVG button on Desktop, Tablet & Mobile)
document.getElementById('sidebar-toggle-mobile')?.addEventListener('click', openRhizomePopup);
document.getElementById('desktop-rhizome-pill')?.addEventListener('click', openRhizomePopup);
document.getElementById('rhizome-popup-overlay')?.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'rhizome-popup-overlay') {
    closeRhizomePopup();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeRhizomePopup();
    document.querySelectorAll('.modal-overlay.show, .modal-overlay.active').forEach((m) => {
      m.classList.remove('show', 'active');
    });
  }
});

// Viewport resize transition-freeze guard (prevents cross-breakpoint jump glitches)
let _qzResizeTimer = null;
window.addEventListener('resize', () => {
  document.documentElement.classList.add('qz-resizing');
  if (_qzResizeTimer) clearTimeout(_qzResizeTimer);
  _qzResizeTimer = setTimeout(() => {
    document.documentElement.classList.remove('qz-resizing');
    _qzResizeTimer = null;
  }, 140);
}, { passive: true });

// Sidebar Backdrop Click Event Handler
document.getElementById('sidebar-backdrop')?.addEventListener('click', () => {
  closeSidebarMobile();
});

// Recalculate viewport height & keep UI stable on orientation change (iOS/iPadOS/Android)
window.addEventListener('orientationchange', () => {
  setTimeout(() => {
    const vh = window.visualViewport ? Math.round(window.visualViewport.height) : window.innerHeight;
    if (vh > 200) {
      document.documentElement.style.setProperty('--app-height', `${vh}px`);
    }
    window.scrollTo(0, 0);
    syncMobileMenuButtonState();
  }, 150);
});

// Auto-close sidebar on mobile when navigating links
document.querySelectorAll('.sidebar-nav a').forEach(link => {
  link.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      closeSidebarMobile();
    }
  });
});

// Load Sidebar Collapsed State (Default collapsed on mobile)
if (window.innerWidth <= 768) {
  document.getElementById('app')?.classList.add('sidebar-collapsed');
} else {
  const sidebarCollapsed = localStorage.getItem('sidebar_collapsed') === 'true';
  if (sidebarCollapsed) {
    document.getElementById('app')?.classList.add('sidebar-collapsed');
  }
}

// Drag-and-drop vertical position calculation helper
function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll('.kanban-card:not(.dragging)')];
  
  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// Drag & Drop Setup
function setupDragAndDrop() {
  const columns = [
    { el: document.getElementById('cards-pendiente'), status: 'Pendiente' },
    { el: document.getElementById('cards-progreso'), status: 'En curso' },
    { el: document.getElementById('cards-completado'), status: 'Completado' }
  ];

  columns.forEach(col => {
    if (!col.el) return;
    
    col.el.addEventListener('dragover', (e) => {
      e.preventDefault();
      col.el.classList.add('drag-over');
      
      const afterElement = getDragAfterElement(col.el, e.clientY);
      const draggingCard = document.querySelector('.kanban-card.dragging');
      if (draggingCard) {
        if (afterElement == null) {
          col.el.appendChild(draggingCard);
        } else {
          col.el.insertBefore(draggingCard, afterElement);
        }
      }
    });

    col.el.addEventListener('dragleave', () => {
      col.el.classList.remove('drag-over');
    });

    col.el.addEventListener('drop', (e) => {
      e.preventDefault();
      col.el.classList.remove('drag-over');
      const taskId = e.dataTransfer.getData('text/plain');
      const taskIndex = state.tasks.findIndex(t => t.id === taskId);
      if (taskIndex === -1) return;
      
      const task = state.tasks[taskIndex];
      // Update status
      task.status = col.status;
      
      // Determine the position of the dropped card relative to other cards in the column
      const children = [...col.el.querySelectorAll('.kanban-card')];
      const newIndexInColumn = children.findIndex(child => child.querySelector('.card-id').textContent === taskId);
      
      // Remove from array
      state.tasks.splice(taskIndex, 1);
      
      if (newIndexInColumn === children.length - 1) {
        // Drop at the end
        if (children.length > 1) {
          const prevCardId = children[newIndexInColumn - 1].querySelector('.card-id').textContent;
          const prevTaskIndex = state.tasks.findIndex(t => t.id === prevCardId);
          state.tasks.splice(prevTaskIndex + 1, 0, task);
        } else {
          state.tasks.push(task);
        }
      } else {
        // Drop before a visible sibling card
        const nextCardId = children[newIndexInColumn + 1].querySelector('.card-id').textContent;
        const nextTaskIndex = state.tasks.findIndex(t => t.id === nextCardId);
        state.tasks.splice(nextTaskIndex, 0, task);
      }
      
      localStorage.setItem('zentry_tasks', JSON.stringify(state.tasks)); syncTasks(state.tasks);
      renderKanbanCards();
    });
  });
}

// Modal View Elements
const modal = document.getElementById('task-modal');
const modalTaskId = document.getElementById('modal-task-id');
const modalClose = document.getElementById('modal-close');
const taskForm = document.getElementById('task-form');
const taskDesc = document.getElementById('task-desc');
const taskPriority = document.getElementById('task-priority');
const taskStatus = document.getElementById('task-status');
const taskAssignee = document.getElementById('task-assignee');
const taskActionType = document.getElementById('task-action-type');
const taskActionCustom = document.getElementById('task-action-custom');
const taskDeleteBtn = document.getElementById('task-delete-btn');
const taskGoRef = document.getElementById('task-go-ref');

// Toggle Custom Input based on Action Type selection
taskActionType.addEventListener('change', (e) => {
  if (e.target.value === 'Otro') {
    taskActionCustom.style.display = 'block';
    taskActionCustom.required = true;
  } else {
    taskActionCustom.style.display = 'none';
    taskActionCustom.required = false;
    taskActionCustom.value = '';
  }
});


// Modal Deadline State
let currentDeadlineMode = 'none';
let multipleSlotsState = [];

function setDeadlineMode(mode) {
  currentDeadlineMode = mode;
  document.querySelectorAll('.deadline-mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
  
  const pSingle = document.getElementById('deadline-panel-single');
  const pRange = document.getElementById('deadline-panel-range');
  const pMultiple = document.getElementById('deadline-panel-multiple');
  
  if (pSingle) pSingle.style.display = mode === 'single' ? 'block' : 'none';
  if (pRange) pRange.style.display = mode === 'range' ? 'block' : 'none';
  if (pMultiple) pMultiple.style.display = mode === 'multiple' ? 'block' : 'none';
}

function renderMultipleSlotsList() {
  const container = document.getElementById('multiple-slots-list');
  if (!container) return;
  container.innerHTML = '';
  
  if (multipleSlotsState.length === 0) {
    container.innerHTML = '<div style="font-size: 11.5px; color: var(--text-muted); font-style: italic; padding: 4px;">No hay bloques asignados. Haz clic en "Agregar Día / Horario".</div>';
    return;
  }
  
  multipleSlotsState.forEach((slot, idx) => {
    const row = document.createElement('div');
    row.className = 'slot-item-row';
    row.innerHTML = `
      <input type="date" class="form-input-date slot-date" value="${slot.date || ''}" title="Fecha del bloque" />
      <input type="time" class="form-input-time slot-start-time" value="${slot.startTime || ''}" placeholder="Inicio" title="Hora inicio" />
      <input type="time" class="form-input-time slot-end-time" value="${slot.endTime || ''}" placeholder="Fin" title="Hora fin" />
      <button type="button" class="btn-remove-slot" data-index="${idx}" title="Eliminar este bloque">🗑️</button>
    `;
    
    row.querySelector('.slot-date').addEventListener('change', (e) => {
      multipleSlotsState[idx].date = e.target.value;
    });
    row.querySelector('.slot-start-time').addEventListener('change', (e) => {
      multipleSlotsState[idx].startTime = e.target.value;
    });
    row.querySelector('.slot-end-time').addEventListener('change', (e) => {
      multipleSlotsState[idx].endTime = e.target.value;
    });
    row.querySelector('.btn-remove-slot').addEventListener('click', () => {
      multipleSlotsState.splice(idx, 1);
      renderMultipleSlotsList();
    });
    
    container.appendChild(row);
  });
}

// Bind Deadline Mode Switchers
document.querySelectorAll('.deadline-mode-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const mode = e.currentTarget.dataset.mode;
    setDeadlineMode(mode);
    if (mode === 'multiple' && multipleSlotsState.length === 0) {
      multipleSlotsState.push({ date: state.personalDate || getLocalDateString(), startTime: '09:00', endTime: '10:00' });
      renderMultipleSlotsList();
    }
  });
});

document.getElementById('btn-clear-deadline')?.addEventListener('click', () => {
  setDeadlineMode('none');
  const sDate = document.getElementById('task-single-date');
  const sTime = document.getElementById('task-single-time');
  const rStartDate = document.getElementById('task-range-start-date');
  const rStartTime = document.getElementById('task-range-start-time');
  const rEndDate = document.getElementById('task-range-end-date');
  const rEndTime = document.getElementById('task-range-end-time');
  if (sDate) sDate.value = '';
  if (sTime) sTime.value = '';
  if (rStartDate) rStartDate.value = '';
  if (rStartTime) rStartTime.value = '';
  if (rEndDate) rEndDate.value = '';
  if (rEndTime) rEndTime.value = '';
  multipleSlotsState = [];
  renderMultipleSlotsList();
});

document.getElementById('btn-add-multiple-slot')?.addEventListener('click', () => {
  multipleSlotsState.push({ date: state.personalDate || getLocalDateString(), startTime: '09:00', endTime: '10:00' });
  renderMultipleSlotsList();
});

// Open Modal for Editing
function openTaskModalForEdit(task) {
  state.currentEditingTask = task;
  
  modalTaskId.textContent = task.id;
  taskDesc.value = task.description || '';
  taskPriority.value = task.priority || 'Media';
  
  // Map internal status string to select value
  const cleanStatus = task.status.toLowerCase().replace(/\s+/g, '');
  if (cleanStatus.includes('pendiente') || cleanStatus.includes('hacer') || cleanStatus.includes('todo')) {
    taskStatus.value = 'Pendiente';
  } else if (cleanStatus.includes('progreso') || cleanStatus.includes('curso') || cleanStatus.includes('proceso')) {
    taskStatus.value = 'En curso';
  } else {
    taskStatus.value = 'Completado';
  }
  
  taskAssignee.value = task.assignedTo === 'Agente' ? 'Agente' : 'Jose Angel';
  
  const currentUnit = (task.origin || 'Quarz').trim();
  if (currentUnit.toLowerCase() === 'zentry') {
    taskActionType.value = 'Zentry';
  } else if (currentUnit.toLowerCase() === 'personal') {
    taskActionType.value = 'Personal';
  } else {
    taskActionType.value = 'Quarz';
  }
  taskActionCustom.style.display = 'none';
  
  // Populate deadline
  const sDate = document.getElementById('task-single-date');
  const sTime = document.getElementById('task-single-time');
  const rStartDate = document.getElementById('task-range-start-date');
  const rStartTime = document.getElementById('task-range-start-time');
  const rEndDate = document.getElementById('task-range-end-date');
  const rEndTime = document.getElementById('task-range-end-time');
  
  if (sDate) sDate.value = '';
  if (sTime) sTime.value = '';
  if (rStartDate) rStartDate.value = '';
  if (rStartTime) rStartTime.value = '';
  if (rEndDate) rEndDate.value = '';
  if (rEndTime) rEndTime.value = '';
  multipleSlotsState = [];
  
  if (task.deadline) {
    if (typeof task.deadline === 'string') {
      setDeadlineMode('single');
      if (sDate) sDate.value = task.deadline;
    } else if (task.deadline.type === 'single') {
      setDeadlineMode('single');
      if (sDate) sDate.value = task.deadline.singleDate || '';
      if (sTime) sTime.value = task.deadline.singleTime || '';
    } else if (task.deadline.type === 'range') {
      setDeadlineMode('range');
      if (rStartDate) rStartDate.value = task.deadline.startDate || '';
      if (rStartTime) rStartTime.value = task.deadline.startTime || '';
      if (rEndDate) rEndDate.value = task.deadline.endDate || '';
      if (rEndTime) rEndTime.value = task.deadline.endTime || '';
    } else if (task.deadline.type === 'multiple') {
      setDeadlineMode('multiple');
      multipleSlotsState = Array.isArray(task.deadline.slots) ? JSON.parse(JSON.stringify(task.deadline.slots)) : [];
      renderMultipleSlotsList();
    } else {
      setDeadlineMode('none');
    }
  } else {
    setDeadlineMode('none');
  }

  // Show Delete and Ref buttons
  taskDeleteBtn.style.display = 'block';
  if (task.origin || task.id) {
    taskGoRef.style.display = 'block';
  } else {
    taskGoRef.style.display = 'none';
  }
  
  // Open modal animation
  modal.classList.add('show');
}

// Open Modal for Creating
function openTaskModalForCreate() {
  state.currentEditingTask = null;
  
  // Auto-generate task ID based on active filters
  let prefix = 'TASK';
  if (state.filters.vertical === 'tec') prefix = 'TEC';
  else if (state.filters.vertical === 'prod') prefix = 'PROD';
  else if (state.filters.vertical === 'mkt') prefix = 'MKT';
  
  const matches = state.tasks.filter(t => t.id.startsWith(prefix));
  let nextNum = 1;
  if (matches.length > 0) {
    const ids = matches.map(t => {
      const parts = t.id.split('-');
      const num = parseInt(parts[parts.length - 1]);
      return isNaN(num) ? 0 : num;
    });
    nextNum = Math.max(...ids) + 1;
  }
  
  const paddedNum = String(nextNum).padStart(2, '0');
  modalTaskId.textContent = `Crear Nueva Tarea (${prefix}-${paddedNum})`;
  
  // Clear fields
  taskDesc.value = '';
  taskPriority.value = 'Media';
  taskStatus.value = 'Pendiente';
  taskAssignee.value = 'Jose Angel';
  
  if (state.backlogMode === 'personal' || state.backlogMode === 'personal-board') {
    taskActionType.value = 'Personal';
  } else if (state.backlogMode === 'zentry') {
    taskActionType.value = 'Zentry';
  } else {
    taskActionType.value = 'Quarz';
  }
  taskActionCustom.style.display = 'none';
  taskActionCustom.value = '';

  // Reset deadline inputs
  setDeadlineMode('none');
  const sDate = document.getElementById('task-single-date');
  const sTime = document.getElementById('task-single-time');
  const rStartDate = document.getElementById('task-range-start-date');
  const rStartTime = document.getElementById('task-range-start-time');
  const rEndDate = document.getElementById('task-range-end-date');
  const rEndTime = document.getElementById('task-range-end-time');
  if (sDate) sDate.value = '';
  if (sTime) sTime.value = '';
  if (rStartDate) rStartDate.value = '';
  if (rStartTime) rStartTime.value = '';
  if (rEndDate) rEndDate.value = '';
  if (rEndTime) rEndTime.value = '';
  multipleSlotsState = [];
  renderMultipleSlotsList();
  
  // Hide Delete and Ref buttons for new task
  taskDeleteBtn.style.display = 'none';
  taskGoRef.style.display = 'none';
  
  modal.classList.add('show', 'active');
}

// Close Modal
function closeModal() {
  modal.classList.remove('show', 'active');
}

// Bind Modal Close listeners
modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

// Delete Task Handler
taskDeleteBtn.addEventListener('click', () => {
  if (state.currentEditingTask && confirm('¿Estás seguro de que deseas eliminar esta tarea?')) {
    state.tasks = state.tasks.filter(t => t.id !== state.currentEditingTask.id);
    localStorage.setItem('zentry_tasks', JSON.stringify(state.tasks)); syncTasks(state.tasks);
    closeModal();
    renderKanbanCards();
  }
});

// Go to Reference Document Handler
taskGoRef.addEventListener('click', () => {
  if (!state.currentEditingTask) return;
  const task = state.currentEditingTask;
  closeModal();
  
  if (task.origin && task.origin.includes('Keep')) {
    window.location.hash = '#ideas';
  } else {
    // Navigate based on prefix
    if (task.id.startsWith('TEC')) {
      window.location.hash = '#doc/02-arquitectura-tecnica/README.md';
    } else if (task.id.startsWith('MKT')) {
      window.location.hash = '#doc/03-marketing-y-ventas/README.md';
    } else {
      window.location.hash = '#doc/01-vision-y-producto/README.md';
    }
  }
});

// Form Submit Handler
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const desc = taskDesc.value.trim();
  const priority = taskPriority.value;
  const status = taskStatus.value; // 'Pendiente', 'En curso', 'Completado'
  const assignee = taskAssignee.value;
  
  let origin = taskActionType.value || 'Quarz';
  if (taskActionType.value === 'Otro') {
    origin = taskActionCustom.value.trim() || 'Otro';
  }
  
  // Serialize deadline based on selected mode
  let deadline = null;
  if (currentDeadlineMode === 'single') {
    const singleDate = document.getElementById('task-single-date')?.value || '';
    const singleTime = document.getElementById('task-single-time')?.value || '';
    if (singleDate) {
      deadline = { type: 'single', singleDate, singleTime };
    }
  } else if (currentDeadlineMode === 'range') {
    const startDate = document.getElementById('task-range-start-date')?.value || '';
    const startTime = document.getElementById('task-range-start-time')?.value || '';
    const endDate = document.getElementById('task-range-end-date')?.value || '';
    const endTime = document.getElementById('task-range-end-time')?.value || '';
    if (startDate || endDate) {
      deadline = { type: 'range', startDate, startTime, endDate, endTime };
    }
  } else if (currentDeadlineMode === 'multiple') {
    const validSlots = multipleSlotsState.filter(s => s && s.date);
    if (validSlots.length > 0) {
      deadline = { type: 'multiple', slots: validSlots };
    }
  }

  if (state.currentEditingTask) {
    // Edit Mode
    const task = state.tasks.find(t => t.id === state.currentEditingTask.id);
    if (task) {
      task.description = desc;
      task.priority = priority;
      task.status = status;
      task.assignedTo = assignee;
      task.origin = origin;
      task.deadline = deadline;
    }
  } else {
    // Create Mode
    // Calculate final ID
    let prefix = 'TASK';
    if (state.filters.vertical === 'tec') prefix = 'TEC';
    else if (state.filters.vertical === 'prod') prefix = 'PROD';
    else if (state.filters.vertical === 'mkt') prefix = 'MKT';
    
    const matches = state.tasks.filter(t => t.id.startsWith(prefix));
    let nextNum = 1;
    if (matches.length > 0) {
      const ids = matches.map(t => {
        const parts = t.id.split('-');
        const num = parseInt(parts[parts.length - 1]);
        return isNaN(num) ? 0 : num;
      });
      nextNum = Math.max(...ids) + 1;
    }
    const paddedNum = String(nextNum).padStart(2, '0');
    const finalId = `${prefix}-${paddedNum}`;
    
    state.tasks.push({
      id: finalId,
      description: desc,
      priority: priority,
      status: status,
      assignedTo: assignee,
      origin: origin,
      deadline: deadline
    });
  }
  
  localStorage.setItem('zentry_tasks', JSON.stringify(state.tasks)); syncTasks(state.tasks);
  closeModal();
  renderKanbanCards();
});

// Initial Load
checkOAuthCallback();
buildDocTree();
try {
  _lastRenderedRouteKey = getCurrentRouteKey();
  handleRouting();
} finally {
  document.documentElement.classList.add('qz-app-ready');
}


// ==============================================================================
// MOBILE/TABLET FULLSCREEN BUTTON & iOS ANTI-ZOOM / KEYBOARD VIEWPORT GUARD
// ==============================================================================
(function initMobileUXGuards() {
  // 1. Botón de Fullscreen en la barra superior (solo tablets y smartphones)
  const fsBtn = document.getElementById('mobile-fullscreen-btn');
  if (fsBtn) {
    const updateFsIcon = () => {
      const isFs = Boolean(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.body.classList.contains('ios-immersive-fullscreen')
      );
      fsBtn.textContent = isFs ? '✕' : '⛶';
      fsBtn.title = isFs ? 'Salir de pantalla completa' : 'Pantalla completa';
      fsBtn.classList.toggle('is-active', isFs);
    };

    fsBtn.addEventListener('click', async () => {
      const docEl = document.documentElement;
      const isNativeFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);

      try {
        if (isNativeFs) {
          if (document.exitFullscreen) await document.exitFullscreen();
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
          document.body.classList.remove('ios-immersive-fullscreen');
        } else if (docEl.requestFullscreen) {
          await docEl.requestFullscreen();
        } else if (docEl.webkitRequestFullscreen) {
          docEl.webkitRequestFullscreen();
        } else {
          // Fallback inmersivo para iOS Safari (iPhone)
          document.body.classList.toggle('ios-immersive-fullscreen');
          window.scrollTo(0, 1);
        }
      } catch (_) {
        document.body.classList.toggle('ios-immersive-fullscreen');
        window.scrollTo(0, 1);
      }
      updateFsIcon();
    });

    document.addEventListener('fullscreenchange', updateFsIcon);
    document.addEventListener('webkitfullscreenchange', updateFsIcon);
  }

  // 2. Bloquear doble-tap zoom y pinch-zoom accidental en iOS
  let lastTouchEnd = 0;
  document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
        e.preventDefault();
      }
    }
    lastTouchEnd = now;
  }, { passive: false });

  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });

  // 3. Sincronización de visualViewport en iOS para apertura/cierre de teclado sin romper el layout
  if (window.visualViewport) {
    const syncViewport = () => {
      const vh = Math.round(window.visualViewport.height);
      if (vh > 200) {
        document.documentElement.style.setProperty('--app-height', `${vh}px`);
      }
      if (window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }
    };
    window.visualViewport.addEventListener('resize', syncViewport);
    window.visualViewport.addEventListener('scroll', syncViewport);
  }

  // Al salir de un input en iOS, restaurar scroll raíz para evitar desfase de barra superior
  document.addEventListener('focusout', (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') {
      setTimeout(() => window.scrollTo(0, 0), 60);
    }
  });
})();


// ==============================================================================
// ANTI PULL-TO-REFRESH TOUCH GUARD (iOS SAFARI & ANDROID CHROME)
// ==============================================================================
(function initAntiPullToRefresh() {
  let startY = 0;
  let scrollEl = null;

  function findScrollableParent(target) {
    let el = target;
    while (el && el !== document.body && el !== document.documentElement) {
      const style = window.getComputedStyle(el);
      const overflowY = style.overflowY;
      if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
        return el;
      }
      el = el.parentElement;
    }
    return null;
  }

  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    startY = e.touches[0].clientY;
    scrollEl = findScrollableParent(e.target);
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (e.touches.length !== 1) return;
    const currentY = e.touches[0].clientY;
    const pullingDown = currentY > startY;

    if (pullingDown) {
      if (!scrollEl || scrollEl.scrollTop <= 0) {
        e.preventDefault();
      }
    }
  }, { passive: false });
})();
