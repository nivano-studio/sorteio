/**
 * Controlador principal do Sorteio Rifa Mobile (Liquid Glass Red & White)
 */

(function () {
  let state = null;
  let activeTab = "setup";
  let isSpinning = false;
  let currentRoundWinner = null;
  let audioCtx = null;
  let confettiFrameId = null;

  const $ = (id) => document.getElementById(id);

  // ---------- ÍCONES VETORIAIS (SEM EMOJIS NA INTERFACE) ----------
  const ICONS = {
    soundOn: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2z"/></svg>`,
    search: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`
  };

  function createMedalSVG(pos, size = 34) {
    const palette =
      pos === 1
        ? { main: "#F5BF38", light: "#FFE68C", dark: "#C88200", ribbon: "#E11D38" }
        : pos === 2
        ? { main: "#D7DDE8", light: "#FFFFFF", dark: "#8C96A8", ribbon: "#990F24" }
        : { main: "#D98D54", light: "#F7BA8B", dark: "#9E5724", ribbon: "#6B0816" };

    return `
      <svg viewBox="0 0 40 40" width="${size}" height="${size}" fill="none" aria-hidden="true">
        <path d="M12 4h7l3 10h-7L12 4z" fill="${palette.ribbon}"/>
        <path d="M28 4h-7l-3 10h7L28 4z" fill="${palette.ribbon}" opacity="0.82"/>
        <circle cx="20" cy="24" r="12" fill="${palette.main}" stroke="${palette.light}" stroke-width="1.5"/>
        <circle cx="20" cy="24" r="9" fill="none" stroke="${palette.dark}" stroke-width="1" opacity="0.45"/>
        <text x="20" y="28" text-anchor="middle" fill="#1F1208" font-family="Fredoka, sans-serif" font-size="11" font-weight="700">${pos}</text>
      </svg>
    `;
  }

  // ---------- UTILITÁRIOS ----------
  function normalizeText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function secureRandomInt(max) {
    if (max <= 1) return 0;
    if (window.crypto && window.crypto.getRandomValues) {
      const array = new Uint32Array(1);
      const limit = Math.floor(0xffffffff / max) * max;
      let val;
      do {
        window.crypto.getRandomValues(array);
        val = array[0];
      } while (val >= limit);
      return val % max;
    }
    return Math.floor(Math.random() * max);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // ---------- ÁUDIO (WEB AUDIO API) ----------
  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTickSound(pitch = 520) {
    if (!state?.config?.somAtivo) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, ctx.currentTime);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.055);
  }

  function playWinFanfare() {
    if (!state?.config?.somAtivo) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  }

  // ---------- CONFETE (VERMELHO + BRANCO) ----------
  function launchConfetti() {
    const canvas = $("confetti-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#E11D38", "#FF4558", "#FFFFFF", "#FFD6DC", "#990F24"];
    const pieces = Array.from({ length: 110 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 12,
      vy: -Math.random() * 11 - 4,
      size: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      life: 0
    }));

    cancelAnimationFrame(confettiFrameId);
    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.vx *= 0.99;
        p.rot += p.vRot;
        p.life++;
        if (p.y < canvas.height + 30 && p.life < 160) {
          alive++;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, 1 - p.life / 160);
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
      if (alive > 0) {
        confettiFrameId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    confettiFrameId = requestAnimationFrame(frame);
  }

  // ---------- LÓGICA DE RODADAS E URNA ----------
  function getRoundSchedule() {
    const total = state.config.totalRodadas;
    const list = [];
    for (let i = 0; i < total; i++) {
      const premio = state.config.premios[i] || `${i + 1}º Prêmio`;
      list.push({ index: i, numero: i + 1, premio });
    }
    if (state.config.ordemPremios === "regressiva") {
      return list.reverse();
    }
    return list;
  }

  function getNextRoundSpec() {
    const schedule = getRoundSchedule();
    const drawnCount = state.winners.length;
    if (drawnCount >= schedule.length) return null;
    return {
      stepNumber: drawnCount + 1,
      totalSteps: schedule.length,
      ...schedule[drawnCount]
    };
  }

  function getEligiblePool() {
    const wonTicketIds = new Set(state.winners.map((w) => w.ticketId));
    const wonBuyers = new Set(state.winners.map((w) => normalizeText(w.comprador)));

    let pool = state.tickets.filter((t) => !wonTicketIds.has(t.id));

    if (!state.config.permitirRepeticao) {
      pool = pool.filter((t) => !wonBuyers.has(normalizeText(t.comprador)));
    }

    if (state.config.modoSorteio === "pessoa") {
      const seenBuyers = new Set();
      const uniquePool = [];
      for (const t of pool) {
        const key = normalizeText(t.comprador);
        if (!seenBuyers.has(key)) {
          seenBuyers.add(key);
          uniquePool.push(t);
        }
      }
      return uniquePool;
    }

    return pool;
  }

  // ---------- RENDERIZAÇÃO ----------
  function renderHeader() {
    $("header-title").textContent = state.config.titulo || "Rifa Pastoral da Juventude";
    $("header-subtitle").textContent = state.config.subtitulo || "Confraternização em Tutóia";
    $("sound-icon").innerHTML = state.config.somAtivo ? ICONS.soundOn : ICONS.soundOff;
    $("ribbon-tickets-count").textContent = `${state.tickets.length} bilhetes`;

    const nextRound = getNextRoundSpec();
    if (activeTab === "draw") {
      if (!nextRound && state.winners.length > 0 && !currentRoundWinner) {
        $("ribbon-status").textContent = "RANKING FINAL DOS VENCEDORES";
      } else if (currentRoundWinner) {
        $("ribbon-status").textContent = "TEMOS UM VENCEDOR!";
      } else {
        $("ribbon-status").textContent = "VAMOS VER QUEM É O SORTUDO";
      }
    } else if (activeTab === "participants") {
      $("ribbon-status").textContent = "LISTA DE PARTICIPANTES E PONTOS";
    } else {
      $("ribbon-status").textContent = "CONFIGURAÇÃO DO SORTEIO";
    }
  }

  function renderSetup() {
    $("input-raffle-title").value = state.config.titulo || "";
    $("input-raffle-subtitle").value = state.config.subtitulo || "";
    $("input-rounds-count").value = state.config.totalRodadas;
    $("setup-rounds-badge").textContent = `${state.config.totalRodadas} ${
      state.config.totalRodadas === 1 ? "rodada" : "rodadas"
    }`;
    $("select-prize-order").value = state.config.ordemPremios;
    $("select-draw-mode").value = state.config.modoSorteio;
    $("toggle-repeat-winner").checked = Boolean(state.config.permitirRepeticao);
    $("warnings-count").textContent = window.PDF_WARNINGS.length;

    const prizesList = $("prizes-list");
    prizesList.innerHTML = "";
    for (let i = 0; i < state.config.totalRodadas; i++) {
      const row = document.createElement("div");
      row.className = "prize-item";

      const badge = document.createElement("span");
      badge.className = "prize-num";
      badge.textContent = `${i + 1}º`;

      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = `Prêmio do ${i + 1}º lugar`;
      input.value = state.config.premios[i] || `${i + 1}º Prêmio`;
      input.addEventListener("input", async (e) => {
        state.config.premios[i] = e.target.value;
        await window.SorteioDB.save(state);
        if (activeTab === "draw") renderDrawView();
      });

      row.appendChild(badge);
      row.appendChild(input);
      prizesList.appendChild(row);
    }
  }

  function renderParticipants() {
    const sellers = Array.from(new Set(state.tickets.map((t) => t.vendedor).filter(Boolean))).sort();
    const cartelas = Array.from(new Set(state.tickets.map((t) => t.cartela).filter(Boolean))).sort();
    const uniqueBuyers = new Set(state.tickets.map((t) => normalizeText(t.comprador)));

    $("stat-tickets").textContent = state.tickets.length;
    $("stat-people").textContent = uniqueBuyers.size;
    $("stat-sellers").textContent = sellers.length;

    const sellerSelect = $("filter-seller");
    const prevSeller = state.config.filterSeller ?? sellerSelect.value;
    sellerSelect.innerHTML = '<option value="">Todos os vendedores</option>';
    sellers.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s;
      opt.textContent = s;
      sellerSelect.appendChild(opt);
    });
    sellerSelect.value = sellers.includes(prevSeller) ? prevSeller : "";

    const cartelaSelect = $("filter-cartela");
    const prevCartela = state.config.filterCartela ?? cartelaSelect.value;
    cartelaSelect.innerHTML = '<option value="">Todas cartelas</option>';
    cartelas.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = `Cartela ${c}`;
      cartelaSelect.appendChild(opt);
    });
    cartelaSelect.value = cartelas.includes(prevCartela) ? prevCartela : "";

    const datalist = $("sellers-datalist");
    datalist.innerHTML = "";
    sellers.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s;
      datalist.appendChild(opt);
    });

    const query = normalizeText($("input-search").value);
    const chosenSeller = sellerSelect.value;
    const chosenCartela = cartelaSelect.value;

    const filtered = state.tickets.filter((t) => {
      if (chosenSeller && t.vendedor !== chosenSeller) return false;
      if (chosenCartela && t.cartela !== chosenCartela) return false;
      if (query) {
        const hay = normalizeText(`${t.comprador} ${t.vendedor} ${t.cartela} ${t.ponto}`);
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const listEl = $("participants-list");
    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="glass-card" style="text-align:center;">
          <p class="muted-text" style="margin:0;">Nenhum participante encontrado para este filtro.</p>
        </div>`;
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach((t) => {
      const card = document.createElement("div");
      card.className = "ticket-card";

      const obsBadge = t.obs
        ? `<span class="ticket-badge obs" title="${escapeHTML(t.obs)}">${ICONS.alert}<span>Nota</span></span>`
        : "";

      card.innerHTML = `
        <div class="ticket-main">
          <div class="ticket-buyer">${escapeHTML(t.comprador)}</div>
          <div class="ticket-meta">
            <span class="ticket-badge">Cartela ${escapeHTML(t.cartela || "-")} • Ponto ${escapeHTML(t.ponto)}</span>
            <span>Vendedor: ${escapeHTML(t.vendedor || "Direto")}</span>
            ${obsBadge}
          </div>
        </div>
        <div class="ticket-actions">
          <button type="button" class="mini-btn" data-edit-id="${t.id}" title="Editar" aria-label="Editar">${ICONS.edit}</button>
          <button type="button" class="mini-btn danger" data-delete-id="${t.id}" title="Remover" aria-label="Remover">${ICONS.trash}</button>
        </div>
      `;
      fragment.appendChild(card);
    });

    listEl.innerHTML = "";
    listEl.appendChild(fragment);
  }

  function renderDrawView() {
    const roundBanner = $("draw-round-header");
    const stageBox = $("stage-box");
    const rankingScreen = $("ranking-screen");
    const recentBox = $("recent-winners-box");
    const nextRound = getNextRoundSpec();

    if (state.winners.length > 0 && (nextRound || currentRoundWinner)) {
      recentBox.classList.remove("hidden");
      $("recent-winners-list").innerHTML = state.winners
        .slice()
        .reverse()
        .map(
          (w) => `
          <div class="recent-row">
            <div>
              <strong>${escapeHTML(w.comprador)}</strong>
              <div class="recent-meta">${escapeHTML(w.premio)} • Cartela ${escapeHTML(
            w.cartela
          )} (${escapeHTML(w.ponto)})</div>
            </div>
            <span class="chip chip-red">Rodada ${w.rodada}</span>
          </div>`
        )
        .join("");
    } else {
      recentBox.classList.add("hidden");
    }

    if (currentRoundWinner) {
      roundBanner.classList.remove("hidden");
      stageBox.classList.remove("hidden", "state-idle", "state-spinning");
      stageBox.classList.add("state-winner");
      rankingScreen.classList.add("hidden");

      $("current-round-badge").textContent = `RODADA ${currentRoundWinner.rodada} DE ${state.config.totalRodadas}`;
      $("current-prize-title").textContent = currentRoundWinner.premio;

      $("stage-idle").classList.add("hidden");
      $("stage-spinning").classList.add("hidden");
      $("stage-winner").classList.remove("hidden");

      $("winner-prize-text").textContent = currentRoundWinner.premio;
      $("winner-name").textContent = currentRoundWinner.comprador;
      $("winner-ticket-info").textContent = `Cartela ${currentRoundWinner.cartela} • Ponto ${currentRoundWinner.ponto}`;
      $("winner-seller-info").textContent = `Vendedor: ${currentRoundWinner.vendedor || "Direto"}`;

      const hasMore = state.winners.length < state.config.totalRodadas;
      $("btn-next-round").innerHTML = hasMore
        ? `${ICONS.arrowRight}<span>Próxima Rodada</span>`
        : `${ICONS.trophy}<span>Ver Ranking Final</span>`;
      renderHeader();
      return;
    }

    if (!nextRound) {
      roundBanner.classList.add("hidden");
      stageBox.classList.add("hidden");
      recentBox.classList.add("hidden");
      rankingScreen.classList.remove("hidden");
      renderRankingScreen();
      renderHeader();
      return;
    }

    roundBanner.classList.remove("hidden");
    stageBox.classList.remove("hidden", "state-spinning", "state-winner");
    stageBox.classList.add("state-idle");
    rankingScreen.classList.add("hidden");

    $("stage-idle").classList.remove("hidden");
    $("stage-spinning").classList.add("hidden");
    $("stage-winner").classList.add("hidden");

    $("current-round-badge").textContent = `RODADA ${nextRound.stepNumber} DE ${nextRound.totalSteps}`;
    $("current-prize-title").textContent = nextRound.premio;

    const eligible = getEligiblePool();
    const modoLabel =
      state.config.modoSorteio === "pessoa" ? "participantes elegíveis" : "bilhetes na urna";
    $("eligible-summary").textContent = `${eligible.length} ${modoLabel} para esta rodada`;
    $("btn-spin-draw").disabled = eligible.length === 0;
    renderHeader();
  }

  function renderRankingScreen() {
    const winners = state.winners.slice();
    $("ranking-subtitle").textContent = `${state.config.titulo} • ${winners.length} ${
      winners.length === 1 ? "prêmio sorteado" : "prêmios sorteados"
    }`;
    $("ranking-total-badge").textContent = `${winners.length} ${winners.length === 1 ? "prêmio" : "prêmios"}`;

    const mainWinners = winners.filter((w) => !w.isExtra);
    const extraWinners = winners.filter((w) => w.isExtra);
    const orderedMain =
      state.config.ordemPremios === "regressiva" ? mainWinners.slice().reverse() : mainWinners;
    const ranked = [...orderedMain, ...extraWinners];

    const podiumEl = $("podium-grid");
    podiumEl.innerHTML = "";

    const top3 = ranked.slice(0, 3);
    let podiumSlots = [];
    if (top3.length === 1) {
      podiumSlots = [{ pos: 1, item: top3[0] }];
      podiumEl.style.gridTemplateColumns = "1fr";
    } else if (top3.length === 2) {
      podiumSlots = [
        { pos: 1, item: top3[0] },
        { pos: 2, item: top3[1] }
      ];
      podiumEl.style.gridTemplateColumns = "repeat(2, 1fr)";
    } else if (top3.length === 3) {
      podiumSlots = [
        { pos: 2, item: top3[1] },
        { pos: 1, item: top3[0] },
        { pos: 3, item: top3[2] }
      ];
      podiumEl.style.gridTemplateColumns = "repeat(3, 1fr)";
    }

    podiumSlots.forEach((slot) => {
      const div = document.createElement("div");
      div.className = `podium-col pos-${slot.pos}`;
      div.innerHTML = `
        <span class="podium-medal">${createMedalSVG(slot.pos, 38)}</span>
        <div class="podium-rank">${slot.pos}º Lugar</div>
        <div class="podium-name">${escapeHTML(slot.item.comprador)}</div>
        <div class="podium-prize">${escapeHTML(slot.item.premio)}</div>
        <span class="podium-ticket">${escapeHTML(slot.item.cartela)} • ${escapeHTML(slot.item.ponto)}</span>
      `;
      podiumEl.appendChild(div);
    });

    const fullList = $("ranking-full-list");
    fullList.innerHTML = ranked
      .map((w, idx) => {
        const pos = idx + 1;
        const posBadge = pos <= 3 ? createMedalSVG(pos, 32) : `${pos}º`;
        const topClass = pos <= 3 ? `top${pos}` : "";
        return `
          <div class="ranking-item">
            <div class="ranking-pos ${topClass}">${posBadge}</div>
            <div class="ranking-info">
              <strong>${escapeHTML(w.comprador)}</strong>
              <span>${escapeHTML(w.premio)}</span>
              <span>Cartela ${escapeHTML(w.cartela)} • Ponto ${escapeHTML(w.ponto)} • Vend.: ${escapeHTML(
          w.vendedor || "Direto"
        )}</span>
            </div>
          </div>`;
      })
      .join("");

    const tallyMap = new Map();
    winners.forEach((w) => {
      const key = normalizeText(w.comprador);
      if (!tallyMap.has(key)) {
        tallyMap.set(key, { nome: w.comprador, count: 0, premios: [] });
      }
      const entry = tallyMap.get(key);
      entry.count += 1;
      entry.premios.push(w.premio);
    });
    const tallyArr = Array.from(tallyMap.values()).sort((a, b) => b.count - a.count);
    const hasMulti = tallyArr.some((x) => x.count > 1);
    const personCard = $("ranking-by-person-card");

    if (hasMulti) {
      personCard.classList.remove("hidden");
      $("ranking-person-list").innerHTML = tallyArr
        .map(
          (p) => `
          <div class="ranking-item">
            <div class="ranking-pos">${p.count}x</div>
            <div class="ranking-info">
              <strong>${escapeHTML(p.nome)}</strong>
              <span>${escapeHTML(p.premios.join(" • "))}</span>
            </div>
          </div>`
        )
        .join("");
    } else {
      personCard.classList.add("hidden");
    }
  }

  // ---------- ANIMAÇÃO DO SORTEIO ----------
  function startDrawAnimation() {
    if (isSpinning) return;
    const nextRound = getNextRoundSpec();
    if (!nextRound) return;

    const pool = getEligiblePool();
    if (pool.length === 0) {
      showToast("Não há mais participantes elegíveis nesta urna!");
      return;
    }

    ensureAudioCtx();
    isSpinning = true;
    currentRoundWinner = null;

    const stageBox = $("stage-box");
    stageBox.classList.remove("state-idle", "state-winner");
    stageBox.classList.add("state-spinning");
    $("stage-idle").classList.add("hidden");
    $("stage-winner").classList.add("hidden");
    $("stage-spinning").classList.remove("hidden");

    const winnerTicket = pool[secureRandomInt(pool.length)];
    const totalSteps = 32;
    let step = 0;

    function runStep() {
      step++;
      const progress = step / totalSteps;
      const sample =
        step === totalSteps ? winnerTicket : pool[secureRandomInt(pool.length)];

      $("roulette-name").textContent = sample.comprador;
      $("roulette-meta").textContent = `Cartela ${sample.cartela || "-"} • Ponto ${sample.ponto}`;

      if (progress < 0.45) {
        $("suspense-status").textContent = "Misturando os bilhetes...";
      } else if (progress < 0.8) {
        $("suspense-status").textContent = "Quase lá... atenção!";
      } else {
        $("suspense-status").textContent = "Revelando o sortudo...";
      }

      playTickSound(440 + progress * 320);

      if (step < totalSteps) {
        const delay = 45 + Math.pow(progress, 2.2) * 230;
        setTimeout(runStep, delay);
      } else {
        finalizeRoundWinner(nextRound, winnerTicket);
      }
    }

    runStep();
  }

  async function finalizeRoundWinner(roundSpec, ticket) {
    const record = {
      rodada: roundSpec.stepNumber,
      premio: roundSpec.premio,
      isExtra: Array.isArray(state.config.extraSteps) && state.config.extraSteps.includes(roundSpec.stepNumber),
      ticketId: ticket.id,
      comprador: ticket.comprador,
      vendedor: ticket.vendedor,
      cartela: ticket.cartela,
      ponto: ticket.ponto,
      drawnAt: new Date().toISOString()
    };

    state.winners.push(record);
    currentRoundWinner = record;
    await window.SorteioDB.save(state);

    isSpinning = false;
    playWinFanfare();
    launchConfetti();
    renderDrawView();
  }

  // ---------- NAVEGAÇÃO ----------
  function switchTab(tabName, options = {}) {
    if (isSpinning) return;
    activeTab = tabName;

    document.querySelectorAll(".tab-view").forEach((el) => el.classList.remove("active"));
    $(`view-${tabName}`).classList.add("active");

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });

    if (tabName === "setup") renderSetup();
    if (tabName === "participants") renderParticipants();
    if (tabName === "draw") renderDrawView();
    renderHeader();

    if (state && state.config && state.config.activeTab !== tabName) {
      state.config.activeTab = tabName;
      window.SorteioDB.save(state);
    }

    if (!options.skipScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  // ---------- MODAIS ----------
  function openModal(id) {
    $(id).classList.remove("hidden");
  }

  function closeModal(id) {
    $(id).classList.add("hidden");
  }

  function openAddPersonModal(ticketToEdit = null) {
    if (ticketToEdit) {
      $("modal-person-title").textContent = "Editar Bilhete / Pessoa";
      $("person-edit-id").value = ticketToEdit.id;
      $("person-name").value = ticketToEdit.comprador;
      $("person-cartela").value = ticketToEdit.cartela;
      $("person-points").value = ticketToEdit.ponto;
      $("person-seller").value = ticketToEdit.vendedor;
      $("person-points-hint").textContent = "Editando um ponto individual desta cartela.";
    } else {
      $("modal-person-title").textContent = "Adicionar Nova Pessoa / Ponto";
      $("person-edit-id").value = "";
      $("person-name").value = "";
      $("person-cartela").value = "Extra";
      $("person-points").value = "";
      $("person-seller").value = "";
      $("person-points-hint").textContent =
        'Dica: se digitar "01, 02, 03", serão adicionados 3 bilhetes separados na urna.';
    }
    openModal("modal-person");
    setTimeout(() => $("person-name").focus(), 100);
  }

  function renderWarningsModal() {
    const container = $("warnings-list");
    container.innerHTML = window.PDF_WARNINGS.map(
      (w) => `
      <div class="warning-item">
        <strong>${escapeHTML(w.titulo)}</strong>
        <p>${escapeHTML(w.descricao)}</p>
        <button type="button" class="chip chip-red" data-filter-cartela="${escapeHTML(w.cartela)}">
          ${ICONS.search}<span>Ver Cartela ${escapeHTML(w.cartela)}</span>
        </button>
      </div>`
    ).join("");
  }

  // ---------- EVENTOS ----------
  function bindEvents() {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    $("btn-dock-quick-add").addEventListener("click", () => openAddPersonModal());

    $("btn-sound").addEventListener("click", async () => {
      state.config.somAtivo = !state.config.somAtivo;
      await window.SorteioDB.save(state);
      renderHeader();
      showToast(state.config.somAtivo ? "Som ativado" : "Som silenciado");
    });

    $("input-raffle-title").addEventListener("input", async (e) => {
      state.config.titulo = e.target.value;
      await window.SorteioDB.save(state);
      renderHeader();
    });

    $("input-raffle-subtitle").addEventListener("input", async (e) => {
      state.config.subtitulo = e.target.value;
      await window.SorteioDB.save(state);
      renderHeader();
    });

    async function updateRoundsCount(newCount, preserveInputFocus = false) {
      const clamped = Math.max(1, Math.min(50, Number(newCount) || 1));
      state.config.totalRodadas = clamped;
      while (state.config.premios.length < clamped) {
        state.config.premios.push(`${state.config.premios.length + 1}º Prêmio`);
      }
      await window.SorteioDB.save(state);
      renderSetup();
      if (preserveInputFocus) {
        $("input-rounds-count").focus();
      }
    }

    $("btn-rounds-minus").addEventListener("click", () => {
      updateRoundsCount(state.config.totalRodadas - 1);
    });
    $("btn-rounds-plus").addEventListener("click", () => {
      updateRoundsCount(state.config.totalRodadas + 1);
    });
    $("input-rounds-count").addEventListener("input", (e) => {
      const raw = e.target.value.trim();
      if (!raw) return;
      const num = Number(raw);
      if (num >= 1 && num <= 50) {
        updateRoundsCount(num, true);
      }
    });
    $("input-rounds-count").addEventListener("change", (e) => {
      updateRoundsCount(e.target.value);
    });

    $("select-prize-order").addEventListener("change", async (e) => {
      state.config.ordemPremios = e.target.value;
      await window.SorteioDB.save(state);
    });

    $("select-draw-mode").addEventListener("change", async (e) => {
      state.config.modoSorteio = e.target.value;
      await window.SorteioDB.save(state);
    });

    $("toggle-repeat-winner").addEventListener("change", async (e) => {
      state.config.permitirRepeticao = e.target.checked;
      await window.SorteioDB.save(state);
    });

    $("btn-save-config").addEventListener("click", async () => {
      state.config.titulo = $("input-raffle-title").value.trim() || window.RAFFLE_META.titulo;
      state.config.subtitulo = $("input-raffle-subtitle").value.trim() || window.RAFFLE_META.subtitulo;
      state.config.totalRodadas = Math.max(1, Math.min(50, Number($("input-rounds-count").value) || 1));
      state.config.ordemPremios = $("select-prize-order").value;
      state.config.modoSorteio = $("select-draw-mode").value;
      state.config.permitirRepeticao = Boolean($("toggle-repeat-winner").checked);

      const prizeInputs = $("prizes-list").querySelectorAll("input");
      prizeInputs.forEach((inp, idx) => {
        state.config.premios[idx] = inp.value.trim() || `${idx + 1}º Prêmio`;
      });

      await window.SorteioDB.save(state);
      renderSetup();
      renderHeader();
      const label = $("btn-save-config-label");
      label.textContent = "Configurações Salvas no Banco";
      setTimeout(() => {
        label.textContent = "Salvar Todas as Configurações no Banco";
      }, 2200);
      showToast("Todas as configurações foram salvas no banco local!");
    });

    $("btn-setup-add-person").addEventListener("click", () => openAddPersonModal());
    $("btn-go-participants").addEventListener("click", () => switchTab("participants"));
    $("btn-start-raffle").addEventListener("click", () => switchTab("draw"));

    $("input-search").addEventListener("input", async () => {
      state.config.filterSearch = $("input-search").value;
      renderParticipants();
      await window.SorteioDB.save(state);
    });
    $("filter-seller").addEventListener("change", async () => {
      state.config.filterSeller = $("filter-seller").value;
      renderParticipants();
      await window.SorteioDB.save(state);
    });
    $("filter-cartela").addEventListener("change", async () => {
      state.config.filterCartela = $("filter-cartela").value;
      renderParticipants();
      await window.SorteioDB.save(state);
    });
    $("btn-add-person").addEventListener("click", () => openAddPersonModal());

    $("participants-list").addEventListener("click", async (e) => {
      const editBtn = e.target.closest("[data-edit-id]");
      if (editBtn) {
        const ticket = state.tickets.find((t) => t.id === editBtn.dataset.editId);
        if (ticket) openAddPersonModal(ticket);
        return;
      }

      const delBtn = e.target.closest("[data-delete-id]");
      if (delBtn) {
        const id = delBtn.dataset.deleteId;
        const ticket = state.tickets.find((t) => t.id === id);
        if (!ticket) return;
        if (confirm(`Remover "${ticket.comprador}" (Cartela ${ticket.cartela} • Ponto ${ticket.ponto})?`)) {
          state.tickets = state.tickets.filter((t) => t.id !== id);
          await window.SorteioDB.save(state);
          renderParticipants();
          renderHeader();
          showToast("Bilhete removido.");
        }
      }
    });

    $("form-person").addEventListener("submit", async (e) => {
      e.preventDefault();
      const editId = $("person-edit-id").value;
      const nome = $("person-name").value.trim();
      const cartela = $("person-cartela").value.trim() || "Extra";
      const pontosRaw = $("person-points").value.trim();
      const vendedor = $("person-seller").value.trim() || "Adicionado no app";

      if (!nome || !pontosRaw) {
        showToast("Preencha nome e pelo menos um ponto.");
        return;
      }

      const pontos = pontosRaw
        .split(/[,;\s]+/)
        .map((p) => p.trim())
        .filter(Boolean);

      if (editId) {
        const idx = state.tickets.findIndex((t) => t.id === editId);
        if (idx >= 0) {
          state.tickets[idx] = {
            ...state.tickets[idx],
            comprador: nome,
            cartela,
            ponto: pontos[0].padStart(2, "0"),
            vendedor
          };
        }
        showToast("Bilhete atualizado!");
      } else {
        const stamp = Date.now();
        pontos.forEach((pt, i) => {
          state.tickets.unshift({
            id: `manual-${stamp}-${i}`,
            comprador: nome,
            vendedor,
            cartela,
            ponto: pt.padStart(2, "0"),
            obs: "",
            origem: "manual"
          });
        });
        showToast(
          pontos.length === 1
            ? `${nome} adicionado(a) com 1 ponto!`
            : `${nome} adicionado(a) com ${pontos.length} pontos!`
        );
      }

      await window.SorteioDB.save(state);
      closeModal("modal-person");
      renderParticipants();
      if (activeTab === "draw") renderDrawView();
      renderHeader();
    });

    $("btn-draw-add-person").addEventListener("click", () => openAddPersonModal());
    $("btn-spin-draw").addEventListener("click", startDrawAnimation);

    $("btn-next-round").addEventListener("click", () => {
      currentRoundWinner = null;
      renderDrawView();
    });

    $("btn-redraw-round").addEventListener("click", async () => {
      if (!currentRoundWinner) return;
      if (!confirm("Descartar este sorteio e sortear a rodada novamente?")) return;
      state.winners.pop();
      currentRoundWinner = null;
      await window.SorteioDB.save(state);
      renderDrawView();
      showToast("Rodada liberada para novo sorteio.");
    });

    $("btn-jump-ranking").addEventListener("click", () => {
      currentRoundWinner = null;
      $("draw-round-header").classList.add("hidden");
      $("stage-box").classList.add("hidden");
      $("recent-winners-box").classList.add("hidden");
      $("ranking-screen").classList.remove("hidden");
      renderRankingScreen();
    });

    $("btn-copy-whatsapp").addEventListener("click", async () => {
      const mainWinners = state.winners.filter((w) => !w.isExtra);
      const extraWinners = state.winners.filter((w) => w.isExtra);
      const orderedMain =
        state.config.ordemPremios === "regressiva" ? mainWinners.slice().reverse() : mainWinners;
      const ranked = [...orderedMain, ...extraWinners];
      const lines = [
        `*${state.config.titulo}*`,
        `_${state.config.subtitulo}_`,
        "",
        ...ranked.map(
          (w, i) =>
            `${i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}º`} *${w.comprador}* — ${
              w.premio
            } (Cartela ${w.cartela} • Ponto ${w.ponto})`
        )
      ];
      const text = lines.join("\n");
      try {
        await navigator.clipboard.writeText(text);
        showToast("Resultado copiado para colar no WhatsApp!");
      } catch {
        prompt("Copie o resultado abaixo:", text);
      }
    });

    $("btn-extra-round").addEventListener("click", async () => {
      const premio = prompt("Qual o prêmio da rodada extra?", `${state.config.totalRodadas + 1}º Prêmio (Extra)`);
      if (!premio) return;
      state.config.totalRodadas += 1;
      if (!Array.isArray(state.config.extraSteps)) state.config.extraSteps = [];
      state.config.extraSteps.push(state.config.totalRodadas);
      if (state.config.ordemPremios === "regressiva") {
        state.config.premios.unshift(premio.trim());
      } else {
        state.config.premios[state.config.totalRodadas - 1] = premio.trim();
      }
      currentRoundWinner = null;
      await window.SorteioDB.save(state);
      renderDrawView();
      showToast("Rodada extra adicionada!");
    });

    $("btn-restart-raffle").addEventListener("click", async () => {
      if (!confirm("Zerar os vencedores e iniciar um novo sorteio mantendo as pessoas e prêmios?")) {
        return;
      }
      state.winners = [];
      state.config.extraSteps = [];
      currentRoundWinner = null;
      await window.SorteioDB.save(state);
      renderDrawView();
      showToast("Sorteio reiniciado!");
    });

    $("btn-db-modal").addEventListener("click", () => {
      $("db-engine-name").textContent = window.SorteioDB.getEngineLabel();
      openModal("modal-db");
    });

    $("btn-export-json").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `backup-sorteio-pj-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Backup exportado!");
    });

    $("input-import-json").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed.tickets || !parsed.config) {
          throw new Error("Arquivo inválido");
        }
        state = {
          ...window.SorteioDB.createDefaultState(),
          ...parsed,
          config: {
            ...window.SorteioDB.createDefaultState().config,
            ...(parsed.config || {})
          }
        };
        state.version = 3;
        currentRoundWinner = null;
        await window.SorteioDB.save(state);
        closeModal("modal-db");
        $("input-search").value = state.config.filterSearch || "";
        switchTab(state.config.activeTab || "setup", { skipScroll: true });
        renderSetup();
        renderParticipants();
        if (activeTab === "draw") renderDrawView();
        renderHeader();
        showToast("Backup restaurado com sucesso!");
      } catch {
        showToast("Arquivo de backup inválido.");
      } finally {
        e.target.value = "";
      }
    });

    $("btn-reset-winners").addEventListener("click", async () => {
      if (!confirm("Limpar o histórico de vencedores e manter participantes e prêmios?")) return;
      state.winners = [];
      state.config.extraSteps = [];
      currentRoundWinner = null;
      await window.SorteioDB.save(state);
      closeModal("modal-db");
      if (activeTab === "draw") renderDrawView();
      showToast("Vencedores limpos!");
    });

    $("btn-reset-all").addEventListener("click", async () => {
      if (!confirm("Restaurar TUDO para a lista original do PDF? Alterações manuais serão perdidas.")) {
        return;
      }
      state = await window.SorteioDB.resetAllToOriginal();
      currentRoundWinner = null;
      closeModal("modal-db");
      $("input-search").value = "";
      switchTab("setup", { skipScroll: true });
      renderSetup();
      renderParticipants();
      renderHeader();
      showToast("Lista original restaurada!");
    });

    $("btn-open-warnings").addEventListener("click", () => {
      renderWarningsModal();
      openModal("modal-warnings");
    });

    $("warnings-list").addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-filter-cartela]");
      if (!btn) return;
      const cartelaQuery = btn.dataset.filterCartela.split("/")[0].trim();
      closeModal("modal-warnings");
      state.config.filterSearch = "";
      state.config.filterSeller = "";
      state.config.filterCartela = cartelaQuery;
      $("input-search").value = "";
      await window.SorteioDB.save(state);
      switchTab("participants");
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.add("hidden");
      });
    });
  }

  // ---------- INICIALIZAÇÃO ----------
  async function bootstrap() {
    state = await window.SorteioDB.init();
    bindEvents();
    $("input-search").value = state.config.filterSearch || "";
    renderSetup();
    renderParticipants();
    switchTab(state.config.activeTab || "setup", { skipScroll: true });
    renderHeader();
  }

  document.addEventListener("DOMContentLoaded", bootstrap);
})();
