/**
 * Banco de dados local no navegador (IndexedDB + fallback localStorage).
 * Persiste todas as configurações, filtros/aba ativa, participantes e vencedores.
 */

(function () {
  const DB_NAME = "SorteioPJ_DB";
  const DB_VERSION = 2;
  const STORE_NAME = "app_state";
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
        extraSteps: [],
        activeTab: "setup",
        filterSearch: "",
        filterSeller: "",
        filterCartela: ""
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

  function idbGet(store, key) {
    return new Promise((resolve, reject) => {
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function readFromIDB() {
    const db = await openIDB();
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);

    const [meta, config, tickets, winners, legacyMain] = await Promise.all([
      idbGet(store, "meta"),
      idbGet(store, "config"),
      idbGet(store, "tickets"),
      idbGet(store, "winners"),
      idbGet(store, "main")
    ]);

    if (config && Array.isArray(tickets)) {
      return {
        version: meta?.version || 3,
        updatedAt: meta?.updatedAt || legacyMain?.updatedAt || new Date(0).toISOString(),
        config,
        tickets,
        winners: Array.isArray(winners) ? winners : []
      };
    }

    return legacyMain || null;
  }

  async function writeToIDB(state) {
    const db = await openIDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put({ version: state.version, updatedAt: state.updatedAt }, "meta");
      store.put(state.config, "config");
      store.put(state.tickets, "tickets");
      store.put(state.winners, "winners");
      store.put(state, "main");
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error("Erro ao gravar no IndexedDB"));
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

  function pickNewestState(idbState, lsState) {
    if (!idbState) return lsState;
    if (!lsState) return idbState;
    const tIdb = Date.parse(idbState.updatedAt || 0) || 0;
    const tLs = Date.parse(lsState.updatedAt || 0) || 0;
    return tLs > tIdb ? lsState : idbState;
  }

  function normalizeState(raw) {
    const fallback = createDefaultState();
    if (!raw || typeof raw !== "object") return fallback;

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

    if (!["setup", "participants", "draw"].includes(cfg.activeTab)) {
      cfg.activeTab = "setup";
    }
    if (isLegacyV1) {
      cfg.extraSteps = [];
    }

    let tickets = Array.isArray(raw.tickets) && raw.tickets.length > 0
      ? raw.tickets.slice()
      : fallback.tickets;

    if (isLegacyV1) {
      tickets = tickets.filter((t) => t.comprador !== "Teste Mobile");
    }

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
      let idbState = null;
      try {
        idbState = await readFromIDB();
        storageEngineLabel = "IndexedDB";
      } catch {
        storageEngineLabel = "localStorage";
      }

      const lsState = readFromLS();
      const newest = pickNewestState(idbState, lsState);
      const normalized = normalizeState(newest);
      await this.save(normalized);
      return normalized;
    },

    async save(state) {
      state.version = 3;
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
