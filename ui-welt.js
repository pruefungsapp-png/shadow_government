/* Klang, lebendes Zimmer, Einführung, Briefe, Erfolge und Galerie. ui.js reicht in "k" weiter, was gebraucht wird. */
(function () {
  const D = window.DATEN;
  const ERFOLGE = "schattenregierung-erfolge", AHNEN = "schattenregierung-ahnen";
  const lies = (key, leer) => { try { return JSON.parse(localStorage.getItem(key)) || leer; } catch (e) { return leer; } };
  const schreib = (key, wert) => { try { localStorage.setItem(key, JSON.stringify(wert)); } catch (e) { /* ohne Speicher spielbar */ } };

  /* ---------- Klang: alles wird im Browser erzeugt, es gibt keine Tondateien ---------- */
  const klang = (() => {
    let ctx = null, haupt = null, rauschen = null;
    function starte() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (ctx) { ctx.resume(); return true; }
      ctx = new AC();
      haupt = ctx.createGain(); haupt.gain.value = 0.7; haupt.connect(ctx.destination);
      rauschen = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      const daten = rauschen.getChannelData(0);
      for (let i = 0; i < daten.length; i++) daten[i] = Math.random() * 2 - 1;
      // Regen: gefiltertes Rauschen in Dauerschleife
      const regen = quelle(900, 0.6, 0.02); regen.src.loop = true; regen.src.start();
      return true;
    }
    function quelle(freq, guete, laut) {
      const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), v = ctx.createGain();
      src.buffer = rauschen; filter.type = "bandpass"; filter.frequency.value = freq; filter.Q.value = guete; v.gain.value = laut;
      src.connect(filter).connect(v).connect(haupt);
      return { src, v };
    }
    function stoss(freq, guete, laut, dauer) {
      if (!ctx || ctx.state !== "running") return;
      const q = quelle(freq, guete, laut), t = ctx.currentTime;
      q.v.gain.setValueAtTime(laut, t); q.v.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
      q.src.start(t, Math.random()); q.src.stop(t + dauer);
    }
    return {
      starte,
      stoppe: () => ctx && ctx.suspend(),
      papier: () => stoss(3200, 0.7, 0.12, 0.25),
      ticken: () => stoss(2000, 12, 0.5, 0.05),
      raunen: () => { for (let i = 0; i < 8; i++) setTimeout(() => stoss(300 + Math.random() * 300, 2, 0.14, 0.7), i * 280); },
      glocke: () => {
        if (!ctx || ctx.state !== "running") return;
        const t = ctx.currentTime;
        for (const [f, d] of [[523, 0], [784, 0.12]]) {
          const o = ctx.createOscillator(), v = ctx.createGain();
          o.frequency.value = f; v.gain.setValueAtTime(0.09, t + d); v.gain.exponentialRampToValueAtTime(0.0001, t + d + 1.2);
          o.connect(v).connect(haupt); o.start(t + d); o.stop(t + d + 1.2);
        }
      }
    };
  })();

  /* ---------- Musik: ein Titel je Szene, mit weicher Überblendung ---------- */
  const musik = (() => {
    const DATEIEN = {
      titel: "title", realistisch: "realistisch.com", satire: "satire.com", thriller: "thriller.com", krise: "krise.com",
      abstimmung: "abstimmung.com", zuhause: "zuhause.com", endeLand: "endeLand.com", lebensende: "lebensende.com"
    };
    const LAUT = 0.45, SCHRITT = 0.03; // je 80 ms, also gut eine Sekunde Blende
    const spuren = {};
    function takt(szene) {
      if (szene && DATEIEN[szene] && !spuren[szene]) {
        const a = new Audio(`Musik/${DATEIEN[szene]}.mp3`);
        a.loop = true; a.volume = 0; spuren[szene] = a;
      }
      for (const [name, a] of Object.entries(spuren)) {
        if (name === szene) {
          // Ohne vorherigen Klick lehnt der Browser ab; der nächste Takt versucht es erneut.
          if (a.paused && !a.error) a.play().catch(() => {});
          a.volume = Math.min(LAUT, a.volume + SCHRITT);
        } else if (!a.paused) {
          a.volume = Math.max(0, a.volume - SCHRITT);
          if (a.volume === 0) { a.pause(); if (name === "abstimmung" || name.endsWith("nde") || name === "endeLand") a.currentTime = 0; }
        }
      }
    }
    return { takt, spuren };
  })();

  window.UI_WELT = function (k) {
    const { S, E, L, t, esc, land, oeffne, schliesse, jahre, geld } = k;
    const w = (key, werte = {}) => String(L().ui.w[key]).replace(/\{(\w+)\}/g, (m, n) => (n in werte ? werte[n] : m));
    const W = () => L().ui.w;

    /* ---------- Dein Zimmer ---------- */
    function zimmer(s) {
      const monat = (s.alter % 12), zeit = monat < 2 || monat === 11 ? "winter" : monat < 5 ? "fruehling" : monat < 8 ? "sommer" : "herbst";
      const stimmung = (s.werte.v + s.werte.z) / 2, warm = s.befinden / 100;
      const himmel = stimmung < 35 ? ["#2a1a1c", "#5a2a22"] : { winter: ["#14203a", "#3a4d6e"], fruehling: ["#1a2a48", "#6a6f8f"], sommer: ["#1d2d55", "#b0764f"], herbst: ["#1e2238", "#7a5a44"] }[zeit];
      const wetter = Array.from({ length: stimmung < 35 ? 46 : 22 }, (_, i) => {
        const x = 118 + (i * 37 % 92), y = 16 + (i * 53 % 74);
        if (zeit === "winter") return `<circle cx="${x}" cy="${y}" r="1.1" fill="#e8eefc" opacity=".8"/>`;
        if (zeit === "herbst" && i % 3 === 0) return `<path d="M${x} ${y}q4 -3 6 1q-4 3 -6 -1z" fill="#c4763a"/>`;
        if (zeit === "sommer" && stimmung >= 35) return i < 8 ? `<circle cx="${x}" cy="${y / 2 + 8}" r=".8" fill="#fff6d8"/>` : "";
        return `<line x1="${x}" y1="${y}" x2="${x - 2}" y2="${y + 6}" stroke="#a9c0e6" stroke-width=".6" opacity=".6"/>`;
      }).join("");
      const haeuser = [[116, 70, 16], [133, 58, 12], [146, 76, 18], [165, 50, 10], [176, 66, 20], [197, 74, 15]].map(([x, y, b], i) =>
        `<rect x="${x}" y="${y}" width="${b}" height="${98 - y}" fill="#0d121d"/>${stimmung > 25 + i * 8 ? `<rect x="${x + 3}" y="${y + 5}" width="2.5" height="3" fill="#e3a857"/><rect x="${x + b - 6}" y="${y + 13}" width="2.5" height="3" fill="#e3a857"/>` : ""}`).join("");
      const feuer = s.werte.z < 20 ? `<circle cx="150" cy="94" r="7" fill="#e0653c" opacity=".7"/><circle cx="188" cy="95" r="5" fill="#e0653c" opacity=".6"/>` : "";
      const hat = x => s.besitz.includes(x);
      const rahmen = (x, y, b, h, farbe) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="${farbe}" stroke="#a8844e" stroke-width="1.4"/>`;
      let dinge = "";
      if (hat("kunst")) dinge += rahmen(24, 24, 40, 28, "#3b4f6b") + `<circle cx="38" cy="36" r="6" fill="#c9624a"/><path d="M26 50l14-12 10 8 8-6 4 10z" fill="#d9b160"/>`;
      if (hat("insel")) dinge += rahmen(72, 28, 18, 14, "#4f8aa0") + `<path d="M81 39v-7m0 0q-5-3-6 1m6-1q5-3 6 1" stroke="#2f6b45" stroke-width="1.5" fill="none"/>`;
      if (hat("yacht")) dinge += `<path d="M226 62h30l-6 7h-18zM240 61v-16l12 14z" fill="#d8d2c2"/>`;
      if (hat("jet")) dinge += `<path d="M268 40l26 3-26 3-3-3zM276 42l-4-10 12 11zM276 44l-4 9 11-9z" fill="#c9ced8"/>`;
      if (hat("villa")) dinge += `<path d="M262 69v-9l10-7 10 7v9z" fill="#b08968"/>`;
      if (hat("verein")) dinge += `<circle cx="298" cy="64" r="6" fill="#e9e4d8"/><path d="M298 60l4 3-2 5h-4l-2-5z" fill="#222"/>`;
      if (s.familie.partner) dinge += rahmen(52, 82, 12, 14, "#55455e") + `<circle cx="58" cy="87" r="3" fill="#e2b99a"/><path d="M53 95q5-7 10 0z" fill="#c98b8b"/>`;
      for (let i = 0; i < s.familie.kinder; i++) dinge += rahmen(68 + i * 12, 86, 9, 10, "#45605e") + `<circle cx="${72.5 + i * 12}" cy="90" r="2.2" fill="#e2b99a"/>`;
      if (s.schutz.wache) dinge += `<circle cx="296" cy="82" r="7" fill="#05070b"/><path d="M283 130q0-40 13-40t13 40z" fill="#05070b"/>`;
      if (s.schutz.wohnung) dinge += `<rect x="262" y="82" width="10" height="8" fill="#a8844e"/><path d="M264 82v-3a3 3 0 0 1 6 0v3" stroke="#a8844e" stroke-width="1.5" fill="none"/>`;
      const haare = s.alter >= 70 * 12 ? "#d9d9d9" : s.alter >= 50 * 12 ? "#8d8a86" : "#241c18";
      const buckel = s.alter >= 70 * 12 ? 5 : 0;
      const stapel = Array.from({ length: Math.min(9, 1 + s.zusagen.length * 2 + s.folgen.length + (s.krise ? 4 : 0)) }, (_, i) =>
        `<rect x="${84 + (i % 2) * 2}" y="${106 - i * 2.4}" width="22" height="2" fill="#d8d0bb"/>`).join("");
      return `<svg class="zimmer" viewBox="0 0 320 150" role="img" aria-label="${esc(W().zimmer)}">
        <defs><linearGradient id="himmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${himmel[0]}"/><stop offset="1" stop-color="${himmel[1]}"/></linearGradient>
        <radialGradient id="schein"><stop offset="0" stop-color="#ffcf7a" stop-opacity="${(0.2 + warm * 0.5).toFixed(2)}"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient></defs>
        <rect width="320" height="150" fill="#17131c"/><rect y="118" width="320" height="32" fill="#221813"/>
        <rect x="114" y="12" width="100" height="88" fill="url(#himmel)"/>${haeuser}${feuer}${wetter}
        <path d="M114 12h100v88h-100zM164 12v88M114 42h100" stroke="#4a3b30" stroke-width="3" fill="none"/>
        <path d="M104 6h16q-2 50 -8 104h-8zM224 6h-16q2 50 8 104h8z" fill="#2c1f2e"/>
        ${dinge}<rect x="216" y="70" width="100" height="3" fill="#4a3426"/>
        <circle cx="40" cy="92" r="46" fill="url(#schein)"/><path d="M32 82h16l-4-10h-8zM39 82h2v26h-2z" fill="#c99a52"/>
        <rect x="14" y="108" width="104" height="6" fill="#5a3d29"/><rect x="20" y="114" width="5" height="30" fill="#3d291c"/><rect x="108" y="114" width="5" height="30" fill="#3d291c"/>${stapel}
        <g transform="translate(0 ${buckel})"><circle cx="150" cy="${92}" r="9" fill="#0a0c12"/><path d="M141 90q1-11 11-10t8 11q-9-6-19-1z" fill="${haare}"/><path d="M132 ${150 - buckel}q0-50 18-50t18 50z" fill="#0a0c12"/></g>
      </svg>`;
    }

    /* ---------- Einführung, Figuren, Briefe ---------- */
    function tipp(s) {
      if (!s.tutorial || s.runde > 6) return "";
      return `<div class="banner tipp"><strong>${w("tippTitel", { n: s.runde })}</strong><p>${W().tipps[s.runde - 1]}</p><button class="text" data-tu="tippEnde">${w("tippEnde")}</button></div>`;
    }
    function figurKopf(s, d) {
      const f = d.figur && D.FIGUREN[d.figur];
      if (!f) return null;
      const n = f.kapitel.indexOf(d.id) + 1;
      return `<div class="figur"><img src="bilder/${f.bild}.jpg" alt="" onerror="this.remove()"><div><strong>${f.name}</strong><br><span class="leise klein">${w("kapitel", { n })}</span></div></div>`;
    }
    const briefText = b => W().briefTexte[b.key][b.nr];
    const brief = b => `<blockquote class="brief"><small>${w("briefVon", { m: b.monat })}</small><p>${briefText(b)}</p></blockquote>`;
    const briefbereich = s => (s.regeln.an.briefe && s.briefe.length ? k.bereich("briefe", w("briefe"), s.briefe.map(brief).join("")) : "");

    /* ---------- Erfolge und frühere Leben ---------- */
    function pruefe() {
      const stand = k.stand(), s = stand.spiel;
      if (!s) return [];
      const bekannt = lies(ERFOLGE, {});
      const laender = new Set(stand.verlauf.map(v => v.land).concat(s.land)).size;
      const neu = D.WELT.neueErfolge(s, { laender, urteil: E().urteil(s) }, bekannt);
      if (neu.length) { for (const id of neu) bekannt[id] = 1; schreib(ERFOLGE, bekannt); klang.glocke(); }
      return neu;
    }
    const erfolgMeldung = ids => ids.map(id => `<p class="erfolg">★ ${w("erfolgNeu", { x: W().erfolgNamen[id][0] })}</p>`).join("");
    function erfasse() {
      const stand = k.stand(), s = stand.spiel;
      if (!s || s.erfasst || !S.ENDGUELTIG.includes(s.ende)) return;
      const ahnen = lies(AHNEN, []);
      ahnen.unshift({ laender: [...new Set(stand.verlauf.map(v => v.land).concat(s.land))], alter: jahre(s.alter),
        monate: stand.verlauf.reduce((a, v) => a + v.monate, s.monat), ende: s.ende, urteil: E().urteil(s) });
      schreib(AHNEN, ahnen.slice(0, 20));
      s.erfasst = true; k.sichern();
    }
    function galerie() {
      const bekannt = lies(ERFOLGE, {}), ahnen = lies(AHNEN, []);
      const gut = ahnen.filter(a => Array.isArray(a.laender) && a.laender.every(id => D.LAENDER[id]) && L().ui.ende[a.ende] && L().ui.urteile[a.urteil]);
      oeffne(() => `<div class="worte"><h2>${w("galerie")}</h2>
        <h3>${w("erfolge")} (${Object.keys(D.ERFOLGE).filter(id => bekannt[id]).length}/${Object.keys(D.ERFOLGE).length})</h3>
        <div class="erfolge">${Object.keys(D.ERFOLGE).map(id => `<div class="${bekannt[id] ? "da" : ""}"><strong>${bekannt[id] ? "★" : "☆"} ${W().erfolgNamen[id][0]}</strong><small>${W().erfolgNamen[id][1]}</small></div>`).join("")}</div>
        <h3>${w("ahnen")}</h3>
        ${gut.length ? gut.map(a => `<div class="ahn"><strong>${L().ui.ende[a.ende][0]} · ${a.laender.map(id => land(id).name).join(", ")}</strong>
          <span class="klein">${w("ahnZeile", { a: Number(a.alter), m: Number(a.monate) })}</span><span class="klein leise">${L().ui.urteile[a.urteil]}</span></div>`).join("") : `<p class="leise">${w("ahnenLeer")}</p>`}
        <button class="haupt" data-tu="schliessen">${w("schliessen")}</button></div>`);
    }

    /* ---------- Vertrag: Startlage und Einführung ---------- */
    const vertrag = stand => `<fieldset><legend>${w("szenario")}</legend>${Object.keys(D.SZENARIEN).map(id => `<label class="haken"><input type="radio" name="szenario" id="sz-${id}" value="${id}" ${stand.szenario === id ? "checked" : ""}>
        <span><strong>${W().szenarien[id][0]}</strong><br><span class="leise klein">${W().szenarien[id][1]}</span></span></label>`).join("")}</fieldset>
      <label class="haken"><input type="checkbox" id="einfuehrung" ${stand.einfuehrung ? "checked" : ""}><span>${w("einfuehrung")}</span></label>`;

    setInterval(() => musik.takt(k.stand().klang && !document.hidden ? k.szene() : null), 80);

    const tonKnopf = () => `<button class="klang" data-tu="klang" aria-pressed="${!!k.stand().klang}">♪ ${w(k.stand().klang ? "tonAn" : "tonAus")}</button>`;
    // Browser erlauben Klang erst nach einem Klick.
    document.addEventListener("click", () => { if (k.stand().klang) klang.starte(); }, { once: true, capture: true });

    const tun = {
      klang: () => {
        const stand = k.stand();
        stand.klang = !stand.klang;
        stand.klang ? klang.starte() : klang.stoppe();
        k.sichern();
        document.querySelectorAll('[data-tu="klang"]').forEach(b => { b.outerHTML = tonKnopf(); });
      },
      galerie,
      tippEnde: () => { k.stand().spiel.tutorial = false; k.nachZug(); }
    };

    return { musik, zimmer, tipp, figurKopf, brief, briefbereich, pruefe, erfolgMeldung, erfasse, vertrag, tonKnopf, tun, klang, name: w };
  };
})();
