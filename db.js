/**
 * Banco de dados local no navegador (IndexedDB + fallback localStorage).
 * Dispensa qualquer servidor ou banco externo na Vercel.
 */

(function () {
  const DB_NAME = "SorteioPJ_DB";
  const DB_VERSION = 2;
  const STORE_NAME = "app_state";
  const STATE_KEY = "main";
  const LS_BACKUP_KEY = "sorteio_pj_state_v2";

  function createDefaultState() {
    return {
      version: 3,
      updatedAt: new Date().toISOString(),
      config: {
        titulo: window.RAFFLE_META.titulo,
        subtitulo: window.RAFFLE_META.subtitulo,
        totalRodadas: 3,
        premios: [
          "1º Prêmio",
          "2º Prêmio",
          "3º Prêmio"
        ],
        modoSorteio: "ponto", // 'ponto' | 'pessoa'
        permitirRepeticao: false,
        ordemPremios: "crescente", // 'crescente' | 'regressiva'
        somAtivo: true,
        extraSteps: []
      },
      tickets: window.buildInitialTickets(),
      winners: [] // [{ rodada, premio, isExtra, ticketId, comprador, vendedor, cartela, ponto, drawnAt }]
    };
  }

  function openIDB() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        return reject(new Error("IndexedDB indisponível"));
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("Erro ao abrir IndexedDB"));
    });
  }

  async function readFromIDB() {
    const db = await openIDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function writeToIDB(state) {
    const db = await openIDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(state, STATE_KEY);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  function readFromLS() {
    try {
      const raw = localStorage.getItem(LS_BACKUP_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeToLS(state) {
    try {
      localStorage.setItem(LS_BACKUP_KEY, JSON.stringify(state));
      localStorage.removeItem("sorteio_pj_state_v1");
      return true;
    } catch {
      return false;
    }
  }

  function normalizeState(raw) {
    const fallback = createDefaultState();
    if (!raw || typeof raw !== "object") return fallback;

    // Limpa ganhadores e dados de teste da versão anterior (v1)
    const isLegacyV1 = !raw.version || raw.version < 2;
    const isBeforeV3 = !raw.version || raw.version < 3;

    const cfg = { ...fallback.config, ...(raw.config || {}) };
    const total = Math.max(1, Math.min(50, Number(cfg.totalRodadas) || 3));
    cfg.totalRodadas = total;
    const premios = Array.isArray(cfg.premios) ? cfg.premios.slice() : [];
    while (premios.length < total) {
      premios.push(`${premios.length + 1}º Prêmio`);
    }
    cfg.premios = premios;
    if (isLegacyV1) {
      cfg.extraSteps = [];
    }

    let tickets = Array.isArray(raw.tickets) && raw.tickets.length > 0
      ? raw.tickets.slice()
      : fallback.tickets;

    if (isLegacyV1) {
      tickets = tickets.filter((t) => t.comprador !== "Teste Mobile");
    }

    // Sincroniza novos bilhetes adicionados na v3 (Cartelas 15C e 16A do Joaquim)
    if (isBeforeV3) {
      const existingIds = new Set(tickets.map((t) => t.id));
      for (const seedTicket of fallback.tickets) {
        if (seedTicket.vendedor === "Joaquim" && !existingIds.has(seedTicket.id)) {
          tickets.push(seedTicket);
        }
      }
    }

    const winners = isLegacyV1 ? [] : (Array.isArray(raw.winners) ? raw.winners : []);

    return {
      version: 3,
      updatedAt: raw.updatedAt || new Date().toISOString(),
      config: cfg,
      tickets,
      winners
    };
  }

  let storageEngineLabel = "IndexedDB";

  window.SorteioDB = {
    async init() {
      let saved = null;
      try {
        saved = await readFromIDB();
        storageEngineLabel = "IndexedDB";
      } catch {
        saved = readFromLS();
        storageEngineLabel = "localStorage";
      }

      if (!saved) {
        saved = readFromLS();
      }

      const normalized = normalizeState(saved);
      await this.save(normalized);
      return normalized;
    },

    async save(state) {
      state.updatedAt = new Date().toISOString();
      writeToLS(state);
      try {
        await writeToIDB(state);
        storageEngineLabel = "IndexedDB";
      } catch {
        storageEngineLabel = "localStorage";
      }
      return state;
    },

    getEngineLabel() {
      return storageEngineLabel;
    },

    async resetAllToOriginal() {
      const fresh = createDefaultState();
      await this.save(fresh);
      return fresh;
    },

    createDefaultState
  };
})();
