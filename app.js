/* Carnet de voyage : rendu des pages à partir de data.js */
(function () {
  "use strict";

  const app = document.getElementById("app");
  const T = window.TRIP || TRIP;
  const root = document.documentElement;

  // ---------- Utilitaires ----------
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const parseDate = (s) => {
    const [y, m, d] = String(s).slice(0, 10).split("-").map(Number);
    return new Date(y, m - 1, d);
  };
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayISO = () => iso(new Date());
  const addDays = (s, n) => { const d = parseDate(s); d.setDate(d.getDate() + n); return iso(d); };
  const dayDiff = (a, b) => Math.round((parseDate(b) - parseDate(a)) / 86400000);
  const fmtDate = (s, opts = { weekday: "long", day: "numeric", month: "long" }) =>
    parseDate(s).toLocaleDateString("fr-FR", opts);
  const fmtShort = (s) => fmtDate(s, { day: "numeric", month: "short" });
  const nuits = (n) => `${n} nuit${n > 1 ? "s" : ""}`;
  // Liste en français : "A, B & C"
  const listeFR = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} & ${l[l.length - 1]}`);
  const mapsUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  const store = {
    get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* navigation privée */ } },
  };

  // Un seul pays pour ce voyage (le code garde la notion de pays du carnet Japon & Thaïlande)
  const PAYS = {
    thailande: { label: "Thaïlande", flag: "🇹🇭", tz: "Asia/Bangkok", devise: "THB" },
  };
  const TYPE_ICON = {
    transport: "🚕", train: "🚆", vol: "✈️", hotel: "🏨", visite: "📷", repas: "🍜",
    temple: "🛕", sanctuaire: "⛩️", onsen: "♨️", spa: "💆", bateau: "🛥️", the: "🍵",
    velo: "🚲", bagages: "🧳", fete: "🎍", shopping: "🛍️", nature: "🌿", plage: "🌊",
    soiree: "🌙", autre: "📍",
  };

  // ---------- Données dérivées ----------
  const jours = [...(T.jours || [])].sort((a, b) => a.date.localeCompare(b.date));
  const etapes = [...(T.etapes || [])].sort((a, b) => a.du.localeCompare(b.du));
  const debut = T.debut || etapes[0]?.du;
  const fin = T.fin || etapes[etapes.length - 1]?.au;
  const paysDe = () => "thailande";
  const RANGE = { thailande: { du: debut, au: fin } };
  // Décompte jusqu'au décollage (heures et minutes), mis à jour toutes les 30 s
  const decollage = T.decollage ? new Date(T.decollage) : null;
  const resteAvantDecollage = () => {
    if (!decollage) return "";
    const min = Math.ceil((decollage - Date.now()) / 60000);
    if (min <= 0) return "";
    const j = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60;
    return `${j ? `${j} j ` : ""}${h} h ${String(m).padStart(2, "0")} min`;
  };
  // Étape (ville) d'une date : celle qui couvre la date, sinon celle qu'on quitte ce jour-là
  const etapeDe = (date) =>
    etapes.find((e) => date >= e.du && date < e.au) ||
    [...etapes].reverse().find((e) => e.au === date && e.pays === paysDe(date)) ||
    null;
  const photoDe = (date) => (T.jours || []).find((j) => j.date === date)?.photo || etapeDe(date)?.photo || T.infos?.[paysDe(date)]?.photo;
  // Un séjour appartient au pays de sa dernière nuit (ex. hôtel de Bangkok réservé dès le 2 janv.)
  const derniereNuit = (h) => addDays(h.au, -1);
  const hebergementDe = (e) => (T.reservations?.hebergements || []).find((h) => h.du <= e.du && e.du < h.au);


  // ---------- Pays affiché ----------
  let pays = "thailande";

  function setPays(p, { remember = true } = {}) {
    pays = p;
    if (remember) store.set("pays", p);
    root.dataset.pays = p;
    document.querySelectorAll(".switch button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.pays === p)));
    document.querySelector('meta[name="theme-color"]').setAttribute("content", "#062c33");
    // Pastille de l'onglet "À faire" : points ouverts du pays affiché
    const n = openCount(T.aVerifier) + openCount(T.aFaire);
    const badge = document.getElementById("tab-count");
    if (badge) { badge.textContent = n; badge.hidden = !n; }
  }

  // ---------- Morceaux réutilisables ----------
  const mapLink = (q, label = "Itinéraire") =>
    q ? `<a class="chip" href="${mapsUrl(q)}" target="_blank" rel="noopener">📍 ${esc(label)}</a>` : "";
  const telLink = (t) => (t ? `<a class="chip" href="tel:${esc(t)}">📞 Appeler</a>` : "");
  const waLink = (t) =>
    t ? `<a class="chip" href="https://wa.me/${esc(String(t).replace(/\D/g, ""))}" target="_blank" rel="noopener">💬 WhatsApp</a>` : "";
  const notice = () => (T.bandeau ? `<div class="notice">${esc(T.bandeau)}</div>` : "");

  // ---------- Météo des étapes (Open-Meteo : gratuit, sans clé) ----------
  // Relue à chaque ouverture de l'app (au plus toutes les 3 h), gardée sur le téléphone pour le mode hors-ligne.
  const METEO_KEY = "carnet-thailande-meteo";
  const METEO_TTL = 3 * 3600 * 1000;
  let meteo = (() => { try { return JSON.parse(localStorage.getItem(METEO_KEY)); } catch { return null; } })();
  const wmo = (c) =>
    c === 0 ? ["☀️", "Ensoleillé"] : c <= 2 ? ["🌤️", "Quelques nuages"] : c === 3 ? ["☁️", "Couvert"]
    : c <= 48 ? ["🌫️", "Brume"] : c <= 57 ? ["🌦️", "Bruine"] : c <= 67 ? ["🌧️", "Pluie"]
    : c <= 77 ? ["🌨️", "Neige"] : c <= 82 ? ["🌦️", "Averses"] : ["⛈️", "Orages"];
  const datesVoyage = () => { const l = []; for (let d = debut; d <= fin; d = addDays(d, 1)) l.push(d); return l; };
  const meteoDe = (date) => meteo?.jours?.[date] || null;
  const meteoCourt = (date, sep = " · ") => {
    const m = meteoDe(date);
    if (!m) return "";
    const [ic, lib] = wmo(m.code);
    return `<span title="${lib}">${ic}</span> ${Math.round(m.max)}° / ${Math.round(m.min)}°${m.pluie != null ? `${sep}<span title="Risque de pluie dans la journée">💧 ${m.pluie} %</span>` : ""}`;
  };
  const meteoListeHTML = () => {
    const lignes = datesVoyage().filter((d) => etapeDe(d) && meteoDe(d));
    if (!lignes.length) return `<p class="muted small">${navigator.onLine === false ? "Météo indisponible hors connexion." : "Chargement de la météo…"}</p>`;
    const maj = new Date(meteo.maj).toLocaleString("fr-FR", { weekday: "short", hour: "2-digit", minute: "2-digit" });
    return `
      <ul class="plain meteo-liste">${lignes.map((d) => `
        <li><a href="#/programme/${d}">
          <span class="meteo-date">${fmtDate(d, { weekday: "short", day: "numeric" })}</span>
          <span class="meteo-lieu">${esc(etapeDe(d).ville.split(" · ").pop())}</span>
          <span class="meteo-val">${meteoCourt(d, "  ")}</span>
        </a></li>`).join("")}</ul>
      <p class="muted small meteo-note">💧 = risque qu'il pleuve au moins un peu dans la journée · Mise à jour ${maj} · au-delà de 5 à 7 jours, la prévision reste indicative · Données <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p>`;
  };
  const meteoRafraichirPage = () => {
    document.querySelectorAll("[data-meteo]").forEach((el) => { el.innerHTML = meteoCourt(el.dataset.meteo); });
    document.querySelectorAll("[data-meteo-liste]").forEach((el) => { el.innerHTML = meteoListeHTML(); });
  };
  let meteoEnCours = false;
  async function chargerMeteo() {
    if (meteoEnCours || (meteo && Date.now() - meteo.maj < METEO_TTL)) return;
    const lieux = etapes.filter((e) => e.gps);
    if (!lieux.length) return;
    meteoEnCours = true;
    try {
      const url = "https://api.open-meteo.com/v1/forecast"
        + `?latitude=${lieux.map((e) => e.gps[0]).join(",")}&longitude=${lieux.map((e) => e.gps[1]).join(",")}`
        + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max"
        + "&timezone=Asia%2FBangkok&past_days=10&forecast_days=16";
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      let data = await res.json();
      if (!Array.isArray(data)) data = [data];
      const jours = {};
      datesVoyage().forEach((d) => {
        const i = lieux.indexOf(etapeDe(d)), dl = data[i]?.daily;
        const k = dl ? dl.time.indexOf(d) : -1;
        if (k >= 0 && dl.weather_code[k] != null) {
          jours[d] = { code: dl.weather_code[k], max: dl.temperature_2m_max[k], min: dl.temperature_2m_min[k], pluie: dl.precipitation_probability_max?.[k] ?? null };
        }
      });
      meteo = { maj: Date.now(), jours };
      try { localStorage.setItem(METEO_KEY, JSON.stringify(meteo)); } catch { /* stockage indisponible */ }
    } catch { /* hors connexion : on garde la dernière météo connue */ }
    meteoEnCours = false;
    meteoRafraichirPage();
  }

  // ---------- Coucher du soleil (calcul astronomique, marche hors connexion) ----------
  const RAD = Math.PI / 180;
  const coucherSoleil = (date, [lat, lon]) => {
    const [y, m, d] = date.split("-").map(Number);
    const n = Math.round((Date.UTC(y, m - 1, d, 12) - Date.UTC(2000, 0, 1, 12)) / 86400000);
    const js = n - lon / 360;
    const M = (357.5291 + 0.98560028 * js) % 360;
    const C = 1.9148 * Math.sin(M * RAD) + 0.02 * Math.sin(2 * M * RAD) + 0.0003 * Math.sin(3 * M * RAD);
    const L = (M + C + 180 + 102.9372) % 360;
    const jt = 2451545 + js + 0.0053 * Math.sin(M * RAD) - 0.0069 * Math.sin(2 * L * RAD);
    const dec = Math.asin(Math.sin(L * RAD) * Math.sin(23.4397 * RAD));
    const w = Math.acos((Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(dec)) / (Math.cos(lat * RAD) * Math.cos(dec))) / RAD;
    return new Date((jt + w / 360 - 2440587.5) * 86400000)
      .toLocaleTimeString("fr-FR", { timeZone: "Asia/Bangkok", hour: "2-digit", minute: "2-digit" });
  };
  // Seulement les soirs passés sur place (pas le jour où l'on quitte l'étape)
  const coucherDe = (date) => {
    const e = etapeDe(date);
    return e?.gps && date >= e.du && date < e.au ? coucherSoleil(date, e.gps) : "";
  };

  // ---------- Check-list à cocher (sur ce téléphone) ----------
  const VALISE_KEY = "carnet-thailande-valise";
  const valiseCoche = () => { try { return JSON.parse(localStorage.getItem(VALISE_KEY)) || {}; } catch { return {}; } };
  const valiseSave = (v) => { try { localStorage.setItem(VALISE_KEY, JSON.stringify(v)); } catch { /* stockage indisponible */ } };
  const valiseHTML = () => {
    const groupes = T.valise || [];
    if (!groupes.length) return "";
    const c = valiseCoche(), tous = groupes.flatMap((g) => g.items);
    const faits = tous.filter((i) => c[i]).length;
    return `
      <section id="valise">
        <div class="section-head"><h2>✅ Formalités</h2><span class="muted" data-valise-compte>${faits} / ${tous.length}</span></div>
        <p class="muted small group-sub">Chacun coche sur son téléphone.</p>
        <div class="progress"><span data-valise-barre style="width:${Math.round((faits / tous.length) * 100)}%"></span></div>
        ${groupes.map((g) => `
          ${g.groupe ? `<h3 class="valise-groupe">${esc(g.groupe)}</h3>` : ""}
          <ul class="todo">${g.items.map((i) => `
            <li class="${c[i] ? "done" : ""}" data-valise="${esc(i)}" role="checkbox" aria-checked="${!!c[i]}" tabindex="0">
              <span class="todo-mark">${c[i] ? "✓" : ""}</span><span class="txt">${esc(i)}</span>
            </li>`).join("")}</ul>`).join("")}
        ${faits ? `<button type="button" class="chip" data-valise-reset>Tout décocher</button>` : ""}
      </section>`;
  };

  // ---------- Liste de valise : ce qui est coché disparaît (sur ce téléphone) ----------
  const SAC_KEY = "carnet-thailande-bagages";
  const sacCoche = () => { try { return JSON.parse(localStorage.getItem(SAC_KEY)) || {}; } catch { return {}; } };
  const sacSave = (v) => { try { localStorage.setItem(SAC_KEY, JSON.stringify(v)); } catch { /* stockage indisponible */ } };
  const sacLi = (i, fait) => `
    <li class="${fait ? "done" : ""}" data-sac="${esc(i)}" role="checkbox" aria-checked="${fait}" tabindex="0">
      <span class="todo-mark">${fait ? "✓" : ""}</span><span class="txt">${esc(i)}</span>
    </li>`;
  const sacHTML = () => {
    const groupes = T.bagages || [];
    if (!groupes.length) return "";
    const c = sacCoche(), tous = groupes.flatMap((g) => g.items), faits = tous.filter((i) => c[i]);
    const restants = groupes.map((g) => ({ ...g, items: g.items.filter((i) => !c[i]) })).filter((g) => g.items.length);
    return `
      <section id="bagages">
        <div class="section-head"><h2>🧳 Valise</h2><span class="muted">${faits.length} / ${tous.length}</span></div>
        <p class="muted small group-sub">Coche ce qui est dans la valise : ça disparaît de la liste. Chacun coche sur son téléphone.</p>
        <div class="progress"><span style="width:${Math.round((faits.length / tous.length) * 100)}%"></span></div>
        ${restants.length
          ? restants.map((g) => `
            <h3 class="valise-groupe">${esc(g.groupe)}</h3>
            <ul class="todo">${g.items.map((i) => sacLi(i, false)).join("")}</ul>`).join("")
          : `<div class="sac-fini">🎉 Valise bouclée !</div>`}
        ${faits.length ? `
          <details class="sac-faits"${sacOuvert ? " open" : ""}>
            <summary>Déjà dans la valise (${faits.length})</summary>
            <p class="muted small">Touche un objet pour le remettre dans la liste.</p>
            <ul class="todo">${faits.map((i) => sacLi(i, true)).join("")}</ul>
            <button type="button" class="chip" data-sac-reset>Tout remettre dans la liste</button>
          </details>` : ""}
      </section>`;
  };
  let sacOuvert = false;

  // ---------- Bingo des saveurs (sur ce téléphone) ----------
  const BINGO_KEY = "carnet-thailande-bingo";
  const bingoCoche = () => { try { return JSON.parse(localStorage.getItem(BINGO_KEY)) || {}; } catch { return {}; } };
  const LIGNES = [
    [0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15],
    [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
    [0, 5, 10, 15], [3, 6, 9, 12],
  ];
  const bingoEtat = () => {
    const cases = (T.bingo || []).slice(0, 16), c = bingoCoche();
    const ok = cases.map((x) => !!c[x.nom]);
    const lignes = cases.length === 16 ? LIGNES.filter((l) => l.every((i) => ok[i])).length : 0;
    return { cases, ok, n: ok.filter(Boolean).length, lignes };
  };
  const bingoMessage = ({ n, lignes, cases }) =>
    n === cases.length ? "🏆 Carton plein ! Vous avez tout goûté."
    : lignes ? `🎉 Bingo ! ${lignes} ligne${lignes > 1 ? "s" : ""} complète${lignes > 1 ? "s" : ""}.`
    : n ? "Encore un effort : une ligne complète, et c'est bingo !"
    : "Touchez une case à chaque nouvelle saveur goûtée.";
  const bingoHTML = () => {
    const e = bingoEtat();
    if (!e.cases.length) return "";
    return `
        <section id="bingo">
          <div class="section-head"><h2>🍜 Bingo des saveurs</h2><span class="muted" data-bingo-compte>${e.n} / ${e.cases.length}</span></div>
          <div class="bingo-grille">${e.cases.map((x, i) => `
            <button type="button" class="bingo-case${e.ok[i] ? " on" : ""}" data-bingo="${esc(x.nom)}" aria-pressed="${e.ok[i]}">
              <span class="bingo-emoji" aria-hidden="true">${x.emoji}</span><span class="bingo-nom">${esc(x.nom)}</span>
            </button>`).join("")}</div>
          <p class="bingo-msg${e.lignes ? " gagne" : ""}" data-bingo-msg>${bingoMessage(e)}</p>
          <p class="muted small">Chacun coche sur son téléphone : comparez vos grilles ! Descriptions dans l'onglet Infos.</p>
        </section>`;
  };

  // ---------- Rappels en haut de l'app ----------
  const rappelHTML = () => {
    const t = todayISO();
    const faits = new Set((T.aFaire || []).filter((x) => x.fait).map((x) => x.titre));
    return (T.rappels || [])
      .filter((r) => t >= r.du && t <= r.au && !faits.has(r.tache))
      .map((r) => `<a class="rappel" href="#/afaire">${esc(r.texte)}<span aria-hidden="true">→</span></a>`).join("");
  };

  // ---------- Notes de 0 à 5 étoiles ----------
  // Gardés sur ce téléphone seulement (localStorage), à partager avec le bouton de l'onglet Infos.
  const AVIS_KEY = "carnet-thailande-avis";
  const avisTous = () => { try { return JSON.parse(localStorage.getItem(AVIS_KEY)) || {}; } catch { return {}; } };
  const avisMaj = (id, champ, val) => {
    const all = avisTous(), v = { ...(all[id] || {}), [champ]: val };
    if (typeof v.note !== "number") delete all[id]; else all[id] = v;
    try { localStorage.setItem(AVIS_KEY, JSON.stringify(all)); } catch { /* stockage indisponible */ }
  };
  const SANS_AVIS = new Set(["vol", "transport", "train", "bagages"]);
  const etoiles = (n) => (typeof n === "number" ? "★".repeat(n) + "☆".repeat(5 - n) : "");
  const avisHTML = (date, a) => {
    if (!date || SANS_AVIS.has(a.type)) return "";
    const id = `${date}|${a.titre}`, v = avisTous()[id] || {};
    const n = typeof v.note === "number" ? v.note : null;
    const stars = [1, 2, 3, 4, 5].map((i) =>
      `<button type="button" class="star${n !== null && i <= n ? " on" : ""}" data-note="${i}" aria-label="${i} étoile${i > 1 ? "s" : ""}">${n !== null && i <= n ? "★" : "☆"}</button>`).join("");
    return `
      <div class="avis" data-avis="${esc(id)}">
        <div class="avis-row">
          <button type="button" class="star zero${n === 0 ? " on" : ""}" data-note="0" aria-label="0 étoile">0</button>${stars}
        </div>
      </div>`;
  };

  const activite = (a, date) => `
    <li class="tl-item">
      <div class="tl-time">${esc(a.heure || "")}</div>
      <div class="tl-dot" aria-hidden="true">${TYPE_ICON[a.type] || TYPE_ICON.autre}</div>
      <div class="tl-body">
        <div class="tl-title">${esc(a.titre)}</div>
        ${a.note ? `<div class="tl-note">${esc(a.note)}</div>` : ""}
        ${avisHTML(date, a)}
      </div>
    </li>`;

  const segHTML = (s) => {
    const [dd, dh] = s.depart.split(" "), [ad, ah] = s.arrivee.split(" ");
    const plus = dayDiff(dd, ad);
    return `
      <div class="flight">
        <div class="fl-end"><b>${esc(dh)}</b><span>${esc(s.de)}${s.deTerm ? ` · ${esc(s.deTerm)}` : ""}</span></div>
        <div class="fl-mid"><span class="fl-line"></span><span class="fl-no">✈ ${esc(s.vol || "")} · ${fmtShort(dd)}</span><span class="fl-line"></span></div>
        <div class="fl-end"><b>${esc(ah)}${plus > 0 ? `<sup>+${plus}</sup>` : ""}</b><span>${esc(s.a)}${s.aTerm ? ` · ${esc(s.aTerm)}` : ""}</span></div>
      </div>`;
  };

  const statut = (s) => (s ? `<span class="badge ${/prévu|à /i.test(s) ? "todo" : "ok"}">${esc(s)}</span>` : "");
  const extras = (x) => `
    ${x.alerte ? `<div class="alert">⚠️ ${esc(x.alerte)}</div>` : ""}
    ${x.note ? `<div class="info-line">ℹ️ ${esc(x.note)}</div>` : ""}
    ${x.ref ? `<div class="info-line">Réf. <code>${esc(x.ref)}</code></div>` : ""}`;

  // ---------- Carnet photo ----------
  // Une entrée par jour : { date, texte, photos: [{ src, legende }] }. Miniature carrée = même nom + "-mini".
  const journal = [...(T.journal || [])]
    .filter((j) => j.texte || j.photos?.length)
    .sort((a, b) => a.date.localeCompare(b.date));
  const journalDe = (date) => journal.find((j) => j.date === date);
  const photosDe = (j) => (j?.photos || []).map((p) => (typeof p === "string" ? { src: p } : p));
  const mini = (src) => src.replace(/\.jpe?g$/i, "-mini.jpg");

  const galerie = (j, max) => {
    const ps = photosDe(j);
    if (!ps.length) return "";
    const shown = max ? ps.slice(0, max) : ps;
    const reste = ps.length - shown.length;
    return `<div class="gallery n${Math.min(shown.length, 3)}">${shown.map((p, i) => `
      <button class="ph" data-lb="${esc(j.date)}" data-i="${i}" aria-label="Agrandir la photo ${i + 1}">
        <img src="${esc(ps.length === 1 ? p.src : mini(p.src))}" alt="${esc(p.legende || "")}" loading="lazy">
        ${reste > 0 && i === shown.length - 1 ? `<span class="ph-more">+${reste}</span>` : ""}
      </button>`).join("")}</div>`;
  };

  const carnet = (j, { entete = true, max } = {}) => `
    <article class="journal">
      ${entete ? `<a class="journal-head" href="#/programme/${esc(j.date)}">
        <b>${fmtDate(j.date)}</b><span class="muted small">${esc((etapeDe(j.date)?.ville || "").split(" · ").pop())}</span></a>` : ""}
      ${j.texte ? `<p class="journal-text">${esc(j.texte)}</p>` : ""}
      ${galerie(j, max)}
    </article>`;

  // ---------- Carte du voyage (Leaflet, chargé seulement quand une carte est affichée) ----------
  const lieuxCarte = jours.flatMap((j) =>
    (j.activites || []).map((a, i) => ({ ...a, date: j.date, i })).filter((a) => Array.isArray(a.gps)));
  const memeLieu = (a, b) => a && b && Math.abs(a[0] - b[0]) < 1e-4 && Math.abs(a[1] - b[1]) < 1e-4;
  const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  let leafletP = null, carte = null;

  const loadCSS = (href) => {
    if (document.querySelector(`link[href="${href}"]`)) return;
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = href;
    document.head.appendChild(l);
  };
  const loadJS = (src) => new Promise((ok, ko) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = ok;
    s.onerror = () => { s.remove(); ko(new Error(src)); };
    document.head.appendChild(s);
  });
  const loadLeaflet = () => leafletP || (leafletP = (async () => {
    loadCSS("https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css");
    await loadJS("https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js");
    return window.L;
  })().catch((e) => { leafletP = null; throw e; }));

  // Fond de carte vectoriel OpenFreeMap, avec les noms en français (sinon en alphabet latin)
  let fondP = null;
  const STYLE_FOND = "liberty"; // le style sombre rend les îles peu lisibles : fond clair dans les deux modes
  const loadFondFR = () => fondP || (fondP = (async () => {
    loadCSS("https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.css");
    await loadJS("https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.js");
    await loadJS("https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.0.22/leaflet-maplibre-gl.js");
    const style = await (await fetch(`https://tiles.openfreemap.org/styles/${STYLE_FOND}`)).json();
    const nom = ["coalesce", ["get", "name:fr"], ["get", "name:latin"], ["get", "name_en"], ["get", "name"]];
    style.layers.forEach((l) => {
      const tf = l.layout?.["text-field"];
      if (tf && JSON.stringify(tf).includes("name")) l.layout["text-field"] = nom;
    });
    return style;
  })().catch((e) => { fondP = null; throw e; }));
  const webgl = (() => { try { return !!document.createElement("canvas").getContext("webgl"); } catch { return false; } })();

  const carteHTML = ({ plein = false } = {}) => `
    <div class="map-wrap ${plein ? "full" : ""}">
      <div class="map" id="map"><div class="map-msg">🗺️ Chargement de la carte…</div></div>
      <div class="map-hint" id="map-hint" hidden></div>
      ${plein ? "" : `<a class="map-full" href="#/carte" aria-label="Carte en plein écran">⤢</a>`}
    </div>`;

  async function initCarte({ focusDate, focusIdx, plein = false } = {}) {
    const el = document.getElementById("map");
    if (!el) return;
    let L;
    try { L = await loadLeaflet(); } catch {
      el.querySelector(".map-msg").textContent = "🗺️ Carte indisponible sans connexion";
      return;
    }
    if (!el.isConnected) return; // on a changé de page entre-temps
    el.innerHTML = "";
    const hint = document.getElementById("map-hint");
    const t = todayISO();
    const map = (carte = L.map(el, { zoomControl: plein, scrollWheelZoom: plein, zoomSnap: 0.5 }));
    const osm = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
    // Fond en français ; si impossible (vieux téléphone, réseau), fond OpenStreetMap classique
    const fondClassique = () => {
      el.classList.add("raster");
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: osm }).addTo(map);
    };
    if (webgl) {
      loadFondFR().then((style) => {
        if (carte !== map) return;
        L.maplibreGL({ style, attribution: `<a href="https://openfreemap.org">OpenFreeMap</a> ${osm}` }).addTo(map);
      }).catch(() => { if (carte === map) fondClassique(); });
    } else fondClassique();

    const mesEtapes = etapes.filter((e) => e.pays === pays && e.gps);
    // Point de départ (aéroport) en n° 1, puis les étapes
    const depart = T.departCarte?.gps ? { ...T.departCarte, depart: true } : null;
    const pointsCarte = depart ? [depart, ...mesEtapes] : mesEtapes;
    const etapeProche = (gps) => mesEtapes.reduce((b, e) => (!b || dist2(e.gps, gps) < dist2(b.gps, gps) ? e : b), null);
    // Lieux du pays affiché, sans ceux qui sont déjà l'hébergement d'une étape ; regroupés par endroit
    const groupes = [];
    lieuxCarte
      .filter((a) => paysDe(a.date) === pays && !pointsCarte.some((e) => memeLieu(e.gps, a.gps)))
      .forEach((a) => {
        const g = groupes.find((x) => memeLieu(x.gps, a.gps));
        g ? g.items.push(a) : groupes.push({ gps: a.gps, items: [a] });
      });

    const quand = (a) => `${fmtDate(a.date, { weekday: "short", day: "numeric", month: "short" })}${a.heure ? ` · ${esc(a.heure)}` : ""}`;
    const lieuxLayer = L.layerGroup();
    const markers = new Map();
    groupes.forEach((g) => {
      const a0 = g.items[0];
      const aujourdhui = g.items.some((a) => a.date === (focusDate || t)); // lieux du jour mis en avant
      const icon = L.divIcon({
        className: "", iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -14],
        html: `<span class="pin ${aujourdhui ? "today" : ""}">${TYPE_ICON[a0.type] || "📍"}</span>`,
      });
      const m = L.marker(g.gps, { icon, title: a0.titre }).bindPopup(`
        <div class="pop">
          ${g.items.map((a) => `<b>${esc(a.titre)}</b><span class="pop-when">${quand(a)}</span>
            <span class="pop-links"><a href="#/programme/${a.date}">Voir la journée</a><a href="${mapsUrl(a.lieu)}" target="_blank" rel="noopener">Maps ↗</a></span>`).join("")}
        </div>`, { maxWidth: 240 });
      lieuxLayer.addLayer(m);
      g.items.forEach((a) => markers.set(`${a.date}/${a.i}`, m));
    });

    // Parcours entre les étapes
    const accent = getComputedStyle(root).getPropertyValue("--accent").trim() || "#c8323c";
    if (mesEtapes.length > 1) {
      L.polyline(pointsCarte.map((e) => e.gps), { color: accent, weight: 3, opacity: 0.8, dashArray: "6 8" }).addTo(map);
    }
    // Lieux autour d'une étape (rayon d'environ 25 km : on laisse de côté aéroports et ports lointains)
    const lieuxDe = (e) => groupes.filter((g) => etapeProche(g.gps) === e && dist2(g.gps, e.gps) < 0.25 ** 2).map((g) => g.gps);
    // Marqueur d'étape(s). Vu de loin, les étapes très proches (les 2 séjours à Tokyo) n'en font qu'un.
    const marqueurEtapes = (liste) => {
      const nums = liste.map((e) => pointsCarte.indexOf(e) + 1);
      const ici = liste.some((e) => e.du && t >= e.du && t < e.au);
      const large = nums.length > 1;
      const icon = L.divIcon({
        className: "", iconSize: [large ? 46 : 34, 34], iconAnchor: [large ? 23 : 17, 17], popupAnchor: [0, -16],
        html: `<span class="pin-etape ${ici ? "now" : ""}">${nums.join("·")}</span>`,
      });
      // Popup ouvert sur la carte (pas sur le marqueur, qui peut être remplacé pendant le zoom)
      const html = `<div class="pop">${liste.map((e, k) => {
          if (e.depart) return `
            <b>${nums[k]}. ✈️ ${esc(e.ville)}</b>
            <span class="pop-when">${esc(e.note || "")}</span>
            <span class="pop-links"><a href="#/programme/${e.date}">Le programme</a></span>`;
          const h = hebergementDe(e);
          return `
            <b>${nums[k]}. ${esc(e.ville)}</b>
            <span class="pop-when">${fmtShort(e.du)} → ${fmtShort(e.au)} · ${nuits(dayDiff(e.du, e.au))}</span>
            ${h ? `<span class="pop-when">🏨 ${esc(h.titre)}</span>` : ""}
            <span class="pop-links"><a href="#/programme/${e.du}">Le programme</a>${h ? `<a href="${mapsUrl(h.maps || h.adresse)}" target="_blank" rel="noopener">Maps ↗</a>` : ""}</span>`;
        }).join("")}</div>`;
      const ouvrir = () => L.popup({ maxWidth: 240, offset: [0, -14] }).setLatLng(liste[0].gps).setContent(html).openOn(map);
      return L.marker(liste[0].gps, { icon, title: liste.map((e) => e.ville).join(" / "), zIndexOffset: 1000 })
        .on("click", () => {
          const pts = [...liste.map((e) => e.gps), ...liste.flatMap(lieuxDe)];
          if (pts.length < 2) return ouvrir();
          map.once("moveend", ouvrir);
          map.flyToBounds(pts, { padding: [44, 44], maxZoom: 15, duration: 0.8 });
        });
    };
    const PROCHE = 0.04 ** 2; // environ 4 km
    const amas = [];
    pointsCarte.forEach((e) => {
      const a = amas.find((x) => dist2(x[0].gps, e.gps) < PROCHE);
      a ? a.push(e) : amas.push([e]);
    });
    const etapesLoin = L.layerGroup(amas.map(marqueurEtapes));
    const etapesPres = L.layerGroup(pointsCarte.map((e) => marqueurEtapes([e])));

    // Les lieux n'apparaissent qu'en zoomant (sinon ils se superposent)
    const SEUIL = 10.5;
    const majLieux = () => {
      const voir = map.getZoom() >= SEUIL;
      if (voir && !map.hasLayer(lieuxLayer)) lieuxLayer.addTo(map);
      if (!voir && map.hasLayer(lieuxLayer)) map.removeLayer(lieuxLayer);
      const [on, off] = map.getZoom() >= 12 ? [etapesPres, etapesLoin] : [etapesLoin, etapesPres];
      if (map.hasLayer(off)) map.removeLayer(off);
      if (!map.hasLayer(on)) on.addTo(map);
      if (hint) {
        hint.hidden = false;
        hint.textContent = voir ? `📍 ${groupes.length} lieux du programme` : "Touchez une étape pour voir ses lieux";
      }
    };
    map.on("zoomend", majLieux);

    // Vue de départ : le jour demandé, sinon aujourd'hui pendant le voyage, sinon tout le parcours
    const R = RANGE[pays];
    const jourVu = focusDate || (t >= R.du && t <= R.au ? t : null);
    const ptsJour = jourVu ? lieuxCarte.filter((a) => a.date === jourVu).map((a) => a.gps) : [];
    const etapeJour = jourVu && etapeDe(jourVu);
    if (etapeJour?.gps && !focusDate) ptsJour.push(etapeJour.gps);
    if (ptsJour.length) map.fitBounds(ptsJour, { paddingTopLeft: [40, 50], paddingBottomRight: [40, 50], maxZoom: 15 });
    else if (mesEtapes.length) map.fitBounds(mesEtapes.map((e) => e.gps), { paddingTopLeft: [44, 50], paddingBottomRight: [44, 56], maxZoom: 12 });
    else map.setView([8.4, 98.6], 8);
    majLieux();
    if (focusIdx != null) markers.get(`${focusDate}/${focusIdx}`)?.openPopup();
  }

  // Points encore ouverts pour le pays affiché, dans l'ordre des dates (sans date à la fin)
  const openList = (l) => (l || [])
    .filter((t) => !t.fait && (t.pays || pays) === pays)
    .sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"));
  const openCount = (l) => openList(l).length;

  // ---------- Accueil ----------
  function pageAccueil() {
    const P = T.infos[pays], R = RANGE[pays], t = todayISO();
    const nbJours = dayDiff(R.du, R.au) + 1;
    const mesEtapes = etapes.filter((e) => e.pays === pays);

    let countdown;
    if (resteAvantDecollage()) {
      countdown = `<b data-countdown>${resteAvantDecollage()}</b><span>avant le décollage</span>`;
    } else if (!decollage && t < debut) {
      const n = dayDiff(t, debut);
      countdown = `<b>J-${n}</b><span>avant le départ</span>`;
    } else if (t >= R.du && t <= R.au) {
      countdown = `<b>Jour ${dayDiff(R.du, t) + 1}</b><span>sur ${nbJours}</span>`;
    } else {
      countdown = `<b>Khop khun</b><span>c'était magnifique</span>`;
    }

    // Journée mise en avant
    const focusDate = t >= R.du && t <= R.au ? t : R.du;
    const focus = jours.find((j) => j.date === focusDate);
    const focusLabel = focusDate === t ? "Aujourd'hui" : "Le grand départ";

    const v = openCount(T.aVerifier), f = openCount(T.aFaire);

    return `
      <section class="hero" style="--photo:url('${esc(P.photo)}')">
        <div class="hero-content">
          <div class="hero-kicker">${esc(P.nomLocal || "")}</div>
          <h1>${esc(P.nom)}</h1>
          <p class="hero-dates">${fmtDate(R.du, { day: "numeric", month: "long" })} → ${fmtDate(R.au, { day: "numeric", month: "long" })} · ${nbJours} jours</p>
          <div class="hero-count">${countdown}</div>
        </div>
      </section>

      <div class="page-pad">
        ${v + f ? `
        <a class="pending" href="#/afaire">
          ${v ? `<span class="pill warn">❓ ${v} à vérifier</span>` : ""}
          ${f ? `<span class="pill">⬜ ${f} à faire</span>` : ""}
          <span class="pending-go">Voir →</span>
        </a>` : ""}

        ${focus ? `
        <section>
          <div class="section-head"><h2>${focusLabel}</h2><span class="muted">${fmtDate(focus.date, { weekday: "short", day: "numeric", month: "short" })}</span></div>
          <a class="day-card" href="#/programme/${focus.date}">
            <div class="day-card-photo" style="--photo:url('${esc(photoDe(focus.date))}')">
              <span class="day-card-title">${esc(focus.titre)}</span>
            </div>
            <ul class="mini-list">
              ${(focus.activites || []).slice(0, 4).map((a) => `<li><span>${TYPE_ICON[a.type] || "📍"}</span><span class="mini-time">${esc(a.heure || "")}</span><span class="mini-title">${esc(a.titre)}</span></li>`).join("")}
            </ul>
            <span class="more">Voir la journée →</span>
          </a>
        </section>` : ""}

        <section>
          <div class="section-head"><h2>🗺️ Notre parcours</h2><a class="muted small" href="#/carte">Plein écran →</a></div>
          ${carteHTML()}
        </section>

        <section>
          <div class="section-head"><h2>Les étapes</h2><span class="muted">${mesEtapes.length} étape${mesEtapes.length > 1 ? "s" : ""}</span></div>
          <div class="stops">
            ${mesEtapes.map((e) => {
              const h = hebergementDe(e);
              const now = t >= e.du && t < e.au;
              return `
              <a class="stop ${now ? "now" : ""}" href="#/programme/${e.du}" style="--photo:url('${esc(e.photo || P.photo)}')">
                <span class="stop-nights">${nuits(dayDiff(e.du, e.au))}</span>
                <span class="stop-info">
                  <b>${esc(e.ville)}</b>
                  <span>${fmtShort(e.du)} → ${fmtShort(e.au)}</span>
                  ${e.gps ? `<span class="stop-sun">🌅 Coucher du soleil vers ${coucherSoleil(e.du, e.gps)}</span>` : ""}
                  ${h ? `<span class="stop-hotel">🏨 ${esc(h.titre)}</span>` : ""}
                </span>
              </a>`;
            }).join("")}
          </div>
        </section>

        ${notice()}

        <section>
          <div class="section-head"><h2>🌤️ Météo des étapes</h2></div>
          <div class="card" data-meteo-liste>${meteoListeHTML()}</div>
        </section>
      </div>`;
  }

  // ---------- Programme ----------
  function pageProgramme(dateParam) {
    const R = RANGE[pays], t = todayISO();
    const dates = [];
    for (let d = R.du; d <= R.au; d = addDays(d, 1)) dates.push(d);
    let sel = dates.includes(dateParam) ? dateParam : dates.includes(t) ? t : dates[0];
    const idx = dates.indexOf(sel);
    const jour = jours.find((j) => j.date === sel);
    const e = etapeDe(sel);
    const n = dayDiff(debut, sel) + 1;

    const strip = dates.map((d) => {
      const has = jours.some((j) => j.date === d);
      return `
        <a class="strip-day ${d === sel ? "sel" : ""} ${d === t ? "today" : ""} ${has ? "" : "empty"} ${journalDe(d) ? "has-photos" : ""}" href="#/programme/${d}" data-date="${d}">
          <span class="sd-wd">${fmtDate(d, { weekday: "short" }).replace(".", "")}</span>
          <span class="sd-num">${parseDate(d).getDate()}</span>
          <span class="sd-city">${esc((etapeDe(d)?.ville || "").split(" · ").pop() || jours.find((j) => j.date === d)?.ville || "Vol")}</span>
        </a>`;
    }).join("");

    const titre = jour?.titre || (e ? `Journée libre à ${e.ville.split(" · ").pop()}` : "Journée libre");
    const body = jour?.activites?.length
      ? `<p class="tz-note">🕐 Toutes les heures sont en heure locale${jour.activites.some((a) => a.type === "vol") ? ", celle de l'aéroport concerné" : ""}</p>
         <ol class="timeline">${jour.activites.map((a) => activite(a, jour.date)).join("")}</ol>`
      : `<div class="empty-day">🌴<p>Rien de prévu pour l'instant.<br>Profitez !</p></div>`;
    const jj = journalDe(sel);
    const notreJournee = jj ? `
      <section class="day-journal">
        <div class="section-head"><h2>📸 Notre journée</h2>${photosDe(jj).length ? `<span class="muted">${photosDe(jj).length} photo${photosDe(jj).length > 1 ? "s" : ""}</span>` : ""}</div>
        ${carnet(jj, { entete: false })}
        <div class="section-head"><h2>🗓️ Le programme</h2></div>
      </section>` : "";

    return `
      <div class="strip" id="strip">${strip}</div>
      <section class="day-hero" style="--photo:url('${esc(photoDe(sel))}')">
        <div class="day-hero-content">
          <span class="day-hero-kicker">Jour ${n} · ${fmtDate(sel)}${sel === t ? " · aujourd'hui" : ""}</span>
          <h1>${esc(titre)}</h1>
          ${jour?.ville || e ? `<span class="day-hero-city">📍 ${esc(jour?.ville || e.ville)}</span>` : ""}
          ${etapeDe(sel) ? `<span class="day-hero-meteo" data-meteo="${sel}">${meteoCourt(sel)}</span>` : ""}
          ${coucherDe(sel) ? `<span class="day-hero-sun">🌅 Coucher du soleil ${coucherDe(sel)}</span>` : ""}
          ${lieuxCarte.some((a) => a.date === sel) ? `<a class="day-hero-map" href="#/carte/${sel}">🗺️ Carte du jour</a>` : ""}
        </div>
      </section>
      <div class="page-pad" id="day-body">
        ${notreJournee}
        ${body}
        <nav class="day-nav">
          ${idx > 0 ? `<a data-dir="prev" href="#/programme/${dates[idx - 1]}">← ${fmtDate(dates[idx - 1], { weekday: "short", day: "numeric" })}</a>` : "<span></span>"}
          ${idx < dates.length - 1 ? `<a data-dir="next" href="#/programme/${dates[idx + 1]}">${fmtDate(dates[idx + 1], { weekday: "short", day: "numeric" })} →</a>`
            : "<span></span>"}
        </nav>
      </div>`;
  }

  // ---------- Réservations ----------
  function pageReservations() {
    const R = T.reservations || {};
    const inPays = (d) => d && paysDe(d) === pays;
    const section = (titre, items, render) =>
      items?.length ? `<div class="section-head"><h2>${titre}</h2><span class="muted">${items.length}</span></div>${items.map(render).join("")}` : "";

    const vol = (v) => `
      <div class="card">
        <div class="card-head"><b>${esc(v.titre)}</b><span class="muted small">${esc([v.compagnie, v.agence].filter(Boolean).join(" · "))}</span></div>
        ${(v.segments || []).map(segHTML).join("")}
        <div class="tz-note">🕐 Heures locales de chaque aéroport</div>
        ${v.bagages ? `<div class="info-line">🧳 ${esc(v.bagages)}</div>` : ""}
        ${extras(v)}
      </div>`;

    const heb = (h) => {
      const e = etapeDe(derniereNuit(h));
      return `
      <div class="card hotel">
        <div class="hotel-photo" style="--photo:url('${esc(e?.photo || T.infos[pays].photo)}')">
          <span class="hotel-nights">${nuits(dayDiff(h.du, h.au))}</span>
          ${statut(h.statut)}
        </div>
        <div class="hotel-body">
          <b class="hotel-name">${esc(h.titre)}</b>
          ${h.sousTitre ? `<div class="muted small">${esc(h.sousTitre)}</div>` : ""}
          <div class="hotel-dates">${fmtDate(h.du, { weekday: "short", day: "numeric", month: "short" })} → ${fmtDate(h.au, { weekday: "short", day: "numeric", month: "short" })}</div>
          ${h.detail ? `<div class="muted small">${esc(h.detail)}</div>` : ""}
          ${h.adresse ? `<div class="muted small">${esc(h.adresse)}</div>` : ""}
          ${h.adresse || h.tel || h.whatsapp ? `<div class="chips">${h.adresse ? mapLink(h.maps || h.adresse, "Carte") : ""}${telLink(h.tel)}${waLink(h.whatsapp)}</div>` : ""}
          ${extras(h)}
        </div>
      </div>`;
    };

    const generic = (x) => `
      <div class="card">
        <div class="card-head"><b>${esc(x.titre)}</b>${statut(x.statut)}</div>
        ${x.date ? `<div>${fmtDate(x.date)}${x.heure ? ` · <b>${esc(x.heure)}</b>` : ""}</div>` : ""}
        ${x.detail ? `<div class="muted small">${esc(x.detail)}</div>` : ""}
        ${x.lieu || x.tel || x.whatsapp ? `<div class="chips">${x.lieu ? mapLink(x.lieu, "Carte") : ""}${telLink(x.tel)}${waLink(x.whatsapp)}</div>` : ""}
        ${extras(x)}
      </div>`;

    const body =
      section("🏨 Hébergements", (R.hebergements || []).filter((h) => inPays(derniereNuit(h))), heb) +
      section("✈️ Vols", (R.vols || []).filter((v) => (v.pays || []).includes(pays)), vol) +
      section("🚄 Transports", (R.transports || []).filter((x) => inPays(x.date)), generic) +
      section("🎟️ Activités", (R.activites || []).filter((x) => inPays(x.date)), generic);

    return `<div class="page-pad top">
      <h1 class="page-title">Réservations <span>${PAYS[pays].flag}</span></h1>
      ${body || `<p class="muted">Aucune réservation pour l'instant.</p>`}
    </div>`;
  }

  // ---------- À faire ----------
  function pageAFaire() {
    const P = T.infos[pays];
    const verif = openList(T.aVerifier), faire = openList(T.aFaire);
    const task = (t, kind) => `
      <li class="task ${kind}">
        <span class="task-icon" aria-hidden="true">${esc(t.icone || (kind === "warn" ? "❓" : "📌"))}</span>
        <div class="task-body">
          <div class="task-top">
            <b>${esc(t.titre || t.texte)}</b>
            ${t.date ? `<span class="task-date">${fmtDate(t.date, { day: "numeric", month: "short" })}</span>` : ""}
          </div>
          ${t.detail ? `<p>${esc(t.detail)}</p>` : ""}
        </div>
      </li>`;
    const group = (titre, sous, list, kind) => list.length ? `
      <section>
        <div class="section-head"><h2>${titre}</h2><span class="count-pill ${kind}">${list.length}</span></div>
        <p class="muted small group-sub">${sous}</p>
        <ul class="tasks">${list.map((t) => task(t, kind)).join("")}</ul>
      </section>` : "";

    return `
      <section class="hero small todo-hero" style="--photo:url('${esc(P.photo)}')">
        <div class="hero-content">
          <div class="hero-kicker">À préparer ${PAYS[pays].flag}</div>
          <h1>${esc(P.nom)}</h1>
          <div class="todo-stats">
            <div class="stat warn"><b>${verif.length}</b><span>à vérifier</span></div>
            <div class="stat"><b>${faire.length}</b><span>à faire</span></div>
          </div>
        </div>
      </section>
      <div class="page-pad">
        ${verif.length + faire.length ? `
          ${group("À vérifier", "Questions à trancher et points à confirmer", verif, "warn")}
          ${group("À faire", "À réserver, acheter ou préparer", faire, "do")}
          <p class="credits">Chaque point disparaît de la liste une fois réglé.</p>`
        : `<div class="all-done">🎉<h2>Tout est prêt pour la Thaïlande !</h2><p class="muted">Plus rien à vérifier ni à faire.</p></div>`}
        ${valiseHTML()}
        ${sacHTML()}
        ${bingoHTML()}
      </div>`;
  }

  // ---------- Infos ----------
  function pageInfos() {
    const P = T.infos[pays];
    const code = PAYS[pays].devise;
    const taux = T.taux?.[code];
    return `
      <section class="hero small" style="--photo:url('${esc(P.photo)}')">
        <div class="hero-content">
          <div class="hero-kicker">${esc(P.nomLocal || "")}</div>
          <h1>Infos ${esc(P.nom)}</h1>
        </div>
      </section>
      <div class="page-pad">
        <div class="card time-card">
          <div><span class="muted small">Heure locale</span><b data-tz="${esc(P.fuseau)}"></b></div>
          <div><span class="muted small">En France</span><b data-tz="Europe/Paris"></b></div>
        </div>

        ${taux ? `
        <div class="card">
          <div class="card-head"><b>💱 Convertisseur</b><span class="muted small">1 € ≈ ${taux} ${code}</span></div>
          <div class="conv">
            <label><span>${code}</span><input type="number" inputmode="decimal" id="conv-local" placeholder="0"></label>
            <span aria-hidden="true">⇄</span>
            <label><span>EUR</span><input type="number" inputmode="decimal" id="conv-eur" placeholder="0"></label>
          </div>
        </div>` : ""}

        <div class="fiches">
          ${(P.fiches || []).map((f) => `
            <div class="card fiche">
              <b>${esc(f.titre)}</b>
              <ul class="plain">${f.lignes.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
            </div>`).join("")}
        </div>

        ${avisListe().length ? `
        <div class="section-head"><h2>⭐ Mes notes</h2><span class="muted small">sur ce téléphone</span></div>
        <div class="card">
          <ul class="plain avis-liste">${avisListe().map((a) => `<li><span><b>${esc(a.titre)}</b> <span class="muted small">${fmtShort(a.date)}</span>${typeof a.note === "number" ? `<br><span class="stars-ro">${etoiles(a.note)}</span> <span class="muted small">${a.note}/5</span>` : ""}</span></li>`).join("")}</ul>
          <button type="button" class="chip" data-partager-avis>📤 Partager mes notes</button>
        </div>` : ""}

        ${P.phrases?.length ? `
        <div class="section-head"><h2>💬 Phrases utiles</h2></div>
        <div class="card">
          <dl class="phrases">${P.phrases.map((p) => `<div><dt>${esc(p.fr)}</dt><dd>${esc(p.local)}</dd></div>`).join("")}</dl>
        </div>` : ""}

        <p class="credits">${esc(P.credits || "")}</p>
      </div>`;
  }

  // ---------- Carnet complet ----------
  function pageJournal() {
    const P = T.infos[pays];
    const mes = journal.filter((j) => paysDe(j.date) === pays).reverse();
    const nbPhotos = mes.reduce((n, j) => n + photosDe(j).length, 0);
    return `
      <section class="hero small" style="--photo:url('${esc(P.photo)}')">
        <div class="hero-content">
          <div class="hero-kicker">Notre carnet ${PAYS[pays].flag}</div>
          <h1>${esc(P.nom)} en photos</h1>
          ${nbPhotos ? `<p class="hero-dates">${mes.length} jour${mes.length > 1 ? "s" : ""} · ${nbPhotos} photo${nbPhotos > 1 ? "s" : ""}</p>` : ""}
        </div>
      </section>
      <div class="page-pad">
        ${mes.length ? mes.map((j) => carnet(j)).join("")
          : `<div class="empty-day">📸<p>Pas encore de photos.<br>Elles arriveront pendant le voyage !</p></div>`}
      </div>`;
  }

  // ---------- Carte plein écran ----------
  function pageCarte(date) {
    const jour = /^\d{4}-\d{2}-\d{2}$/.test(date || "") ? date : null;
    return `
      <div class="map-page">
        <div class="map-bar">
          <b>🗺️ ${jour ? `Carte du ${fmtDate(jour, { weekday: "short", day: "numeric", month: "short" })}` : `${esc(T.infos[pays].nom)} : notre parcours`}</b>
          ${jour ? `<a class="chip" href="#/programme/${jour}">← La journée</a>` : `<a class="chip" href="#/accueil">← Accueil</a>`}
        </div>
        ${carteHTML({ plein: true })}
      </div>`;
  }

  // ---------- Visionneuse photo ----------
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.hidden = true;
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-label", "Photo");
  lb.innerHTML = `
    <span class="lb-count"></span>
    <button class="lb-close" aria-label="Fermer">✕</button>
    <button class="lb-prev" aria-label="Photo précédente">‹</button>
    <figure><img alt=""><figcaption></figcaption></figure>
    <button class="lb-next" aria-label="Photo suivante">›</button>`;
  document.body.appendChild(lb);
  const lbImg = lb.querySelector("img"), lbCap = lb.querySelector("figcaption"), lbCount = lb.querySelector(".lb-count");
  let lbList = [], lbI = 0;

  function lbShow(i) {
    lbI = (i + lbList.length) % lbList.length;
    const p = lbList[lbI];
    lbImg.src = p.src;
    lbImg.alt = p.legende || "";
    lbCap.textContent = p.legende || "";
    lbCap.hidden = !p.legende;
    lbCount.textContent = lbList.length > 1 ? `${lbI + 1} / ${lbList.length}` : "";
    lb.classList.toggle("single", lbList.length < 2);
    if (lbList.length > 1) new Image().src = lbList[(lbI + 1) % lbList.length].src; // précharge la suivante
  }
  function lbOpen(date, i) {
    lbList = photosDe(journalDe(date));
    if (!lbList.length) return;
    lb.hidden = false;
    document.body.classList.add("lb-open");
    history.pushState({ lb: 1 }, ""); // le bouton retour du téléphone ferme la photo
    lbShow(i);
    lb.querySelector(".lb-close").focus();
  }
  function lbHide() {
    lb.hidden = true;
    document.body.classList.remove("lb-open");
    lbImg.removeAttribute("src");
  }
  const lbClose = () => (history.state?.lb ? history.back() : lbHide());
  window.addEventListener("popstate", () => { if (!lb.hidden) lbHide(); });
  lb.querySelector(".lb-close").addEventListener("click", lbClose);
  lb.querySelector(".lb-prev").addEventListener("click", () => lbShow(lbI - 1));
  lb.querySelector(".lb-next").addEventListener("click", () => lbShow(lbI + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.tagName === "FIGURE") lbClose(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") lbClose();
    else if (e.key === "ArrowLeft") lbShow(lbI - 1);
    else if (e.key === "ArrowRight") lbShow(lbI + 1);
  });
  let lx = null, ly = null;
  lb.addEventListener("touchstart", (e) => { lx = e.touches[0].clientX; ly = e.touches[0].clientY; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (lx === null) return;
    const dx = e.changedTouches[0].clientX - lx, dy = e.changedTouches[0].clientY - ly;
    lx = null;
    if (Math.abs(dy) > 100 && Math.abs(dy) > Math.abs(dx)) lbClose(); // glisser vers le bas : fermer
    else if (Math.abs(dx) > 50 && lbList.length > 1) lbShow(lbI + (dx < 0 ? 1 : -1));
  });

  // ---------- Routeur ----------
  const ROUTES = { accueil: pageAccueil, programme: pageProgramme, reservations: pageReservations, afaire: pageAFaire, infos: pageInfos, carte: pageCarte };

  function render({ keepScroll = false } = {}) {
    const [route, param, param2] = location.hash.replace(/^#\/?/, "").split("/");
    const page = ROUTES[route] ? route : route === "itineraire" ? "programme" : "accueil";

    // Un jour d'un autre pays dans l'URL : on bascule sur ce pays
    if ((page === "programme" || page === "carte") && param && /^\d{4}-\d{2}-\d{2}$/.test(param) && paysDe(param) !== pays) setPays(paysDe(param));

    // Quitter la page pendant que le fond de carte charge encore fait lever une AbortError sans conséquence
    if (carte) { try { carte.remove(); } catch (e) {} carte = null; }
    app.innerHTML = rappelHTML() + ROUTES[page](param);
    if (page === "accueil") initCarte();
    if (page === "carte") initCarte({ plein: true, focusDate: /^\d{4}-\d{2}-\d{2}$/.test(param || "") ? param : null, focusIdx: param2 != null && param2 !== "" ? Number(param2) : null });
    app.dataset.page = page;
    document.querySelectorAll(".tabbar a").forEach((a) =>
      a.setAttribute("aria-current", a.dataset.tab === page ? "page" : "false"));
    if (!keepScroll) window.scrollTo(0, 0);
    if (page === "infos") bindInfos();
    if (page === "programme") bindProgramme();
    chargerMeteo();
    tick();
  }

  function bindProgramme() {
    const strip = document.getElementById("strip");
    strip?.querySelector(".sel")?.scrollIntoView({ inline: "center", block: "nearest" });
    // Balayer à gauche / à droite pour changer de jour
    const body = document.getElementById("day-body");
    let x0 = null, y0 = null;
    body?.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    body?.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const target = body.querySelector(dx < 0 ? ".day-nav [data-dir='next']" : ".day-nav [data-dir='prev']");
      if (target?.getAttribute("href")) location.hash = target.getAttribute("href");
    });
  }

  function bindInfos() {
    const loc = document.getElementById("conv-local"), eur = document.getElementById("conv-eur");
    if (!loc) return;
    const taux = T.taux[PAYS[pays].devise];
    loc.addEventListener("input", () => { eur.value = loc.value ? (loc.value / taux).toFixed(2) : ""; });
    eur.addEventListener("input", () => { loc.value = eur.value ? Math.round(eur.value * taux) : ""; });
  }

  // Sélecteur de pays (barre du haut + boutons dans les pages)
  document.querySelectorAll(".switch button").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.dataset.pays === pays) return;
      setPays(b.dataset.pays);
      const route = location.hash.replace(/^#\/?/, "").split("/")[0];
      if (route === "programme" || route === "itineraire") location.hash = "#/programme";
      else if (route === "carte") location.hash = "#/carte";
      else render();
    }));
  app.addEventListener("click", (e) => {
    const av = e.target.closest("[data-avis] button");
    if (av) {
      const box = av.closest("[data-avis]");
      const n = Number(av.dataset.note), avant = avisTous()[box.dataset.avis]?.note;
      const note = avant === n ? null : n; // retoucher la même note l'efface
      box.querySelectorAll("[data-note]").forEach((b) => {
        const i = Number(b.dataset.note), on = note !== null && (i === 0 ? note === 0 : i <= note);
        b.classList.toggle("on", on);
        if (i > 0) b.textContent = on ? "★" : "☆";
      });
      avisMaj(box.dataset.avis, "note", note);
      return;
    }
    const it = e.target.closest("[data-valise]");
    if (it) {
      const c = valiseCoche(), k = it.dataset.valise;
      if (c[k]) delete c[k]; else c[k] = true;
      valiseSave(c);
      it.classList.toggle("done", !!c[k]);
      it.setAttribute("aria-checked", String(!!c[k]));
      it.querySelector(".todo-mark").textContent = c[k] ? "✓" : "";
      const tous = (T.valise || []).flatMap((g) => g.items), faits = tous.filter((i) => c[i]).length;
      document.querySelector("[data-valise-compte]").textContent = `${faits} / ${tous.length}`;
      document.querySelector("[data-valise-barre]").style.width = `${Math.round((faits / tous.length) * 100)}%`;
      return;
    }
    const sac = e.target.closest("[data-sac]");
    if (sac) {
      if (sac.classList.contains("partant")) return;
      const c = sacCoche(), k = sac.dataset.sac;
      sacOuvert = !!document.querySelector(".sac-faits[open]");
      if (c[k]) {
        delete c[k];
        sacSave(c);
        render({ keepScroll: true });
      } else {
        c[k] = true;
        sacSave(c);
        sac.classList.add("done", "partant");
        sac.querySelector(".todo-mark").textContent = "✓";
        setTimeout(() => render({ keepScroll: true }), 450);
      }
      return;
    }
    if (e.target.closest("[data-sac-reset]")) {
      if (confirm("Remettre tous les objets dans la liste ?")) { sacSave({}); sacOuvert = false; render({ keepScroll: true }); }
      return;
    }
    if (e.target.closest("[data-valise-reset]")) {
      if (confirm("Tout décocher ?")) { valiseSave({}); render({ keepScroll: true }); }
      return;
    }
    const bc = e.target.closest("[data-bingo]");
    if (bc) {
      const c = bingoCoche(), k = bc.dataset.bingo, avant = bingoEtat().lignes;
      if (c[k]) delete c[k]; else c[k] = true;
      try { localStorage.setItem(BINGO_KEY, JSON.stringify(c)); } catch { /* stockage indisponible */ }
      bc.classList.toggle("on", !!c[k]);
      bc.setAttribute("aria-pressed", String(!!c[k]));
      const etat = bingoEtat(), msg = document.querySelector("[data-bingo-msg]");
      document.querySelector("[data-bingo-compte]").textContent = `${etat.n} / ${etat.cases.length}`;
      msg.textContent = bingoMessage(etat);
      msg.classList.toggle("gagne", etat.lignes > 0);
      if (etat.lignes > avant) { msg.classList.remove("fete"); void msg.offsetWidth; msg.classList.add("fete"); }
      return;
    }
    const partager = e.target.closest("[data-partager-avis]");
    if (partager) { partagerAvis(partager); return; }
    const ph = e.target.closest("[data-lb]");
    if (ph) { lbOpen(ph.dataset.lb, Number(ph.dataset.i)); return; }
    const b = e.target.closest("[data-goto]");
    if (!b) return;
    setPays(b.dataset.goto);
    location.hash = "#/programme";
  });

  // Texte de toutes les notes, partagé (WhatsApp, SMS, e-mail…) ou copié
  const avisListe = () => Object.entries(avisTous())
    .map(([id, v]) => { const [date, titre] = id.split("|"); return { date, titre, ...v }; })
    .filter((a) => typeof a.note === "number").sort((a, b) => a.date.localeCompare(b.date));
  async function partagerAvis(btn) {
    const texte = `Nos notes · ${T.titre}\n\n` + avisListe().map((a) =>
      `${fmtDate(a.date, { weekday: "short", day: "numeric", month: "short" })} · ${a.titre}${typeof a.note === "number" ? ` · ${etoiles(a.note)} ${a.note}/5` : ""}`).join("\n");
    try {
      if (navigator.share) await navigator.share({ text: texte });
      else { await navigator.clipboard.writeText(texte); btn.textContent = "✅ Copié"; }
    } catch { /* partage annulé */ }
  }

  // Horloge du pays affiché
  const timeIn = (tz) => new Date().toLocaleTimeString("fr-FR", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
  function tick() {
    document.getElementById("clock").textContent = `🕐 ${timeIn(PAYS[pays].tz)}`;
    document.querySelectorAll("[data-tz]").forEach((el) => (el.textContent = timeIn(el.dataset.tz)));
    const cd = document.querySelector("[data-countdown]");
    if (cd) { const r = resteAvantDecollage(); if (r) cd.textContent = r; else render(); }
  }
  setInterval(tick, 30000);
  setInterval(chargerMeteo, 30 * 60 * 1000);
  window.addEventListener("online", chargerMeteo);

  // Pastille du nombre de points ouverts

  setPays(pays, { remember: false });
  window.addEventListener("hashchange", () => render());
  render();

  // Mode hors-ligne
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    // Quand une nouvelle version s'installe, on recharge une fois pour l'afficher tout de suite
    const hadController = !!navigator.serviceWorker.controller;
    let reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloading) return;
      reloading = true;
      location.reload();
    });
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
      // L'app installée reste souvent ouverte en arrière-plan : on vérifie les mises à jour au retour
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") reg.update().catch(() => {});
      });
    }).catch(() => {});
  }
})();
