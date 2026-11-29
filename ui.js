/* Oberfläche: Bildschirme, Sprachen, Fassungen, Frist-Uhr, Spielstand. */
(function () {
  const { WERTE, LAENDER, AKTIONEN, TOENE } = window.DATEN;
  const SPRACHEN = window.SPRACHEN;
  const S = window.SPIEL;
  const E = () => window.DATEN.ERW;
  let M = null; // Oberfläche der zuschaltbaren Mechaniken
  let W = null; // Zimmer, Figuren, Klang, Galerie
  let gezeigt = ""; // Welches Dossier zuletzt auf den Tisch kam
  const app = document.getElementById("app");
  const ebene = document.getElementById("ebene");
  const SPEICHER = "schattenregierung-v3";
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const browserSprache = () => {
    const s = (navigator.language || "de").slice(0, 2);
    return SPRACHEN[s] ? s : "en";
  };
  const leer = () => ({ spiel: null, person: null, verlauf: [], uhr: 60, rest: 60, tempo: 1, ton: "realistisch", regeln: window.DATEN.REGELN.vorgabe(), szenario: "frei", einfuehrung: true, klang: true, sprache: browserSprache() });

  // spiel: laufender Fluch. verlauf: frühere Länder. uhr: Sekunden je Monat (0 = ohne Uhr).
  let stand = leer();
  try { Object.assign(stand, JSON.parse(localStorage.getItem(SPEICHER)) || {}); } catch (e) { /* ohne Speicher spielbar */ }
  if (!SPRACHEN[stand.sprache]) stand.sprache = "de";
  if (stand.spiel) E().ergaenze(stand.spiel);
  // Ältere Spielstände kennen die neuen Mechaniken noch nicht.
  for (const m of window.DATEN.REGELN.MECHANIKEN) if (stand.regeln.an[m] === undefined) stand.regeln.an[m] = true;
  const sichern = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(stand)); } catch (e) { /* egal */ } };

  let ansicht = "titel";
  let vertragLand = null;
  let zuletzt = 0;

  /* ---------- Texte in der gewählten Sprache ---------- */
  const L = () => SPRACHEN[stand.sprache];
  const t = (key, werte = {}) => String(L().ui[key]).replace(/\{(\w+)\}/g, (m, k) => (k in werte ? werte[k] : m));
  const fuelle = (text, werte) => text.replace(/\{(\w+)\}/g, (m, k) => (k in werte ? werte[k] : m));
  const gross = s => s.charAt(0).toUpperCase() + s.slice(1);
  const geld = n => L().geld.replace("{n}", n.toLocaleString(L().locale, { minimumFractionDigits: 1, maximumFractionDigits: 3 }));
  /* Preise des Alltags reichen von ein paar hundert bis zu Millionen Dollar. */
  const preis = n => new Intl.NumberFormat(L().locale, { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", notation: "compact", maximumFractionDigits: 1 }).format(n * 1e9);
  const jahre = monate => Math.floor(monate / 12);
  const endgueltig = s => !!s && S.ENDGUELTIG.includes(s.ende);
  /* Länge eines Monats in Sekunden: Stress verkürzt, Wohlbefinden verlängert die Frist. */
  const fristDauer = () => {
    const b = stand.spiel && stand.spiel.befinden;
    return stand.uhr * (b <= 25 ? 0.75 : b >= 80 ? 1.15 : 1);
  };
  const wertName = k => (L().werte ? L().werte[k][0] : WERTE[k].name);
  const wertHinweis = k => (L().werte ? L().werte[k][1] : WERTE[k].ende) || "";
  const land = id => Object.assign({}, LAENDER[id], L().laender[id]);
  const aktionText = a => (L().aktionen ? L().aktionen[a.id] : [a.name, a.text]);
  const tonDerRunde = () => (stand.spiel ? stand.spiel.ton : stand.ton);

  /* Ein Dossier in Sprache und Fassung: { titel, text, optionen: [[Wahl, Folge, Effekte, Extra]] } */
  function dossier(id, ton = tonDerRunde()) {
    const d = S.finde(id);
    const fremd = L().dossiers && L().dossiers[id];
    const farbe = L().ton[ton] && L().ton[ton][id];
    return {
      id, bild: d.bild, figur: d.figur,
      titel: farbe ? farbe[0] : fremd ? fremd[0] : d.titel,
      text: farbe ? farbe[1] : fremd ? fremd[1] : d.text,
      optionen: d.optionen.map((o, i) => (fremd ? [fremd[2][i][0], fremd[2][i][1], o[2], o[3]] : o))
    };
  }

  const bild = (name, alt = "") =>
    `<div class="bild"><img src="bilder/${name}.jpg" alt="${esc(alt)}" onerror="this.remove()"></div>`;

  const sprachwahl = () => `<nav class="sprachen" aria-label="${esc(t("sprache"))}"><button class="spei" data-tu="speicher">${t("speichern")}</button>${W.tonKnopf()}${Object.values(SPRACHEN).map(s =>
    `<button data-tu="sprache" data-id="${s.code}" lang="${s.code}" aria-pressed="${s.code === stand.sprache}">${s.eigenname}</button>`).join("")}</nav>`;

  function rahmen() {
    document.documentElement.lang = stand.sprache;
    document.documentElement.dataset.fassung = ansicht === "spiel" || ansicht === "vertrag" ? tonDerRunde() : "realistisch";
    document.title = t("name");
  }

  /* ---------- Bildschirme ---------- */
  function zeigeTitel() {
    ansicht = "titel"; rahmen();
    const s = stand.spiel;
    const tot = endgueltig(s);
    app.innerHTML = `${sprachwahl()}
      <section class="held">
        ${bild("titel", t("heldAlt"))}
        <div class="worte">
          <h1>${esc(t("name"))}</h1>
          <p>${t("intro")}</p>
          <div class="zeile">
            ${s && !s.ende ? `<button class="haupt" data-tu="weiter">${t("weiterregieren", { land: land(s.land).name, n: s.monat })} · ${L().toene[s.ton][0]}</button>`
              : `<button class="haupt" data-tu="wahl">${t(tot ? "neuesLeben" : "annehmen")}</button>`}
            <button data-tu="galerie">${W.name("galerie")}</button>
          </div>
        </div>
      </section>
      <section class="regeln">${L().ui.regeln.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join("")}</section>
      ${s || stand.verlauf.length ? `<p class="klein" style="margin-top:28px"><button class="text" data-tu="loeschen">${t("loeschenLink")}</button></p>` : ""}`;
  }

  function zeigeWahl() {
    ansicht = "wahl"; rahmen();
    const benutzt = new Set(stand.verlauf.map(v => v.land));
    app.innerHTML = `${sprachwahl()}
      <div class="kopfblock"><h2>${t("wo")}</h2><p class="leise">${t("woText")}</p></div>
      <div class="laender">${Object.keys(LAENDER).map(id => { const l = land(id); return `
        <button class="land" data-tu="land" data-id="${id}" ${benutzt.has(id) ? "disabled" : ""}>
          ${bild(l.bild)}
          <span class="worte"><h3>${l.name}</h3><span class="leise">${benutzt.has(id) ? t("schonRegiert") : l.profil}</span>
          <span class="klein zahl">${t("startwerte", l.start)}<br>${t("macht", { m: Math.round(l.macht * 100) })} · ${t("landAlter", { e: l.alter })}</span></span>
        </button>`; }).join("")}</div>
      <p style="margin-top:20px"><button class="text" data-tu="titel">${t("zurueck")}</button></p>`;
  }

  function zeigeVertrag(id) {
    ansicht = "vertrag"; vertragLand = id; rahmen();
    const l = land(id);
    const angehakt = document.getElementById("neunzig")?.checked;
    app.innerHTML = `${sprachwahl()}
      <section class="vertrag">${bild(l.bild)}<div class="worte">
        <h2>${l.name}</h2>
        <label class="haken"><input type="checkbox" id="neunzig" ${angehakt ? "checked" : ""}><span>${t("haken")}</span></label>
        <fieldset><legend>${t("fassung")}</legend>
          ${Object.keys(TOENE).map(ton => `<label class="haken"><input type="radio" name="ton" id="ton-${ton}" value="${ton}" ${stand.ton === ton ? "checked" : ""}>
            <span><strong>${L().toene[ton][0]}</strong><br><span class="leise klein">${L().toene[ton][1]}</span></span></label>`).join("")}
        </fieldset>
        <p class="klein">${t("lebenszeit", { a: stand.person ? jahre(stand.person.alter) : window.DATEN.STARTALTER, e: l.alter })}</p>
        <fieldset><legend>${t("tempoFrage")}</legend>
          ${[1, 3, 12].map(w => `<label class="haken"><input type="radio" name="tempo" id="tempo${w}" value="${w}" ${stand.tempo === w ? "checked" : ""}><span>${t("tempo" + w)}</span></label>`).join("")}
        </fieldset>
        ${W.vertrag(stand)}
        ${M.auswahl(stand.regeln)}
        <fieldset><legend>${t("monatLang")}</legend>
          ${[60, 30, 0].map(w => `<label class="haken"><input type="radio" name="uhr" id="uhr${w}" value="${w}" ${stand.uhr === w ? "checked" : ""}><span>${t("uhr" + w)}</span></label>`).join("")}
        </fieldset>
        <div class="zeile"><button class="haupt" id="annehmen" data-tu="start" data-id="${id}" ${angehakt ? "" : "disabled"}>${l.umzug}</button>
          <button data-tu="wahl">${t("anderesLand")}</button></div>
      </div></section>`;
    document.getElementById("neunzig").addEventListener("change", e => (document.getElementById("annehmen").disabled = !e.target.checked));
    app.querySelectorAll('input[type="radio"]').forEach(r => r.addEventListener("change", () => {
      stand[r.name] = r.name === "ton" || r.name === "szenario" ? r.value : Number(r.value);
      sichern(); rahmen();
    }));
    document.getElementById("einfuehrung").addEventListener("change", e => { stand.einfuehrung = e.target.checked; sichern(); });
    M.auswahlBinden(app, stand.regeln, () => { sichern(); neuZeichnenVertrag(); });
  }
  function neuZeichnenVertrag() { const y = scrollY; zeigeVertrag(vertragLand); scrollTo(0, y); }

  const effektMarken = eff => Object.entries(eff).filter(x => x[1]).map(([k, n]) =>
    `<span class="${n > 0 ? "plus" : "minus"}">${wertName(k)} ${n > 0 ? "+" : "−"}${Math.abs(n)}</span>`).join("");

  /* Aufklappbare Bereiche merken sich ihren Zustand über das Neuzeichnen hinweg. */
  const offen = new Set(["milliarden"]);
  const bereich = (id, titel, inhalt) =>
    `<details data-bereich="${id}" ${offen.has(id) ? "open" : ""}><summary><h3>${titel}</h3></summary>${inhalt}</details>`;
  const knopf = (tu, id, titel, rechts, text, aktiv, an = false) =>
    `<button class="aktion ${an ? "an" : ""}" data-tu="${tu}" data-id="${id}" ${aktiv ? "" : "disabled"}>
      <strong>${titel}</strong><span class="zahl preis">${rechts}</span><small>${text}</small></button>`;

  function werkzeuge(s, l) {
    const D = window.DATEN;
    const geldbereich = AKTIONEN.map(a => {
      const gesperrt = (s.sperren[a.id] || 0) > s.monat;
      const [name, text] = aktionText(a);
      return knopf("aktion", a.id, name, geld(a.preis),
        `${text} ${Object.entries(a.eff).map(([k, n]) => `${wertName(k)} +${n}.`).join(" ")}${gesperrt ? " " + t("wiederAb", { n: s.sperren[a.id] }) : ""}`, S.aktionMoeglich(s, a));
    }).join("") + knopf("lotterie", "x", t("lotterie"), geld(Math.max(2, Math.min(12, s.geld))),
      t("lotterieText") + ((s.sperren.lotterie || 0) > s.monat ? " " + t("wiederAb", { n: s.sperren.lotterie }) : ""), S.lotterieMoeglich(s));
    const beraterbereich = `<p class="klein leise">${t("beraterHinweis")}</p>` + Object.entries(D.BERATER).map(([id, b]) => {
      const da = (s.berater || []).includes(id);
      return knopf("berater", id, L().ui.beraterNamen[id], `${geld(b.gehalt)} ${t("proMonat")}`,
        `${b.felder.map(wertName).join(", ")}. <u>${t(da ? "entlassen" : "anstellen")}</u>`, da || s.geld + 1e-9 >= b.gehalt, da);
    }).join("");
    const projektbereich = `<p class="klein leise">${t("projekteHinweis")}</p>` + Object.entries(D.PROJEKTE).map(([id, p]) => {
      const lauf = (s.projekte || {})[id];
      const status = lauf ? (lauf.geliefert ? t("fertig", { x: "✓" }) : t("laeuft", { n: lauf.fertig })) : t("dauer", { n: p.dauer });
      return knopf("projekt", id, L().ui.projektNamen[id], geld(p.preis),
        `${status}<span class="marken">${effektMarken(p.sofort)} → ${effektMarken(p.ertrag)}</span>`, S.projektMoeglich(s, id), !!lauf);
    }).join("");
    const erlassFrei = (s.erlassAb || 0) <= s.monat;
    const erlassbereich = `<p class="klein leise">${t("erlasseHinweis", { land: l.in, m: Math.round((l.macht || 1) * 100) })}${erlassFrei ? "" : " " + t("wiederAb", { n: s.erlassAb })}</p>` +
      Object.keys(D.ERLASSE).map(id => knopf("erlass", id, L().ui.erlassNamen[id], "", `<span class="marken">${effektMarken(S.erlassWirkung(s, id))}</span>`, erlassFrei)).join("") +
      knopf("ruecknahme", "x", t("ruecknahme"), "", t("ruecknahmeText") + ((s.ruecknahmeAb || 0) > s.monat ? " " + t("wiederAb", { n: s.ruecknahmeAb }) : ""), S.ruecknahmeMoeglich(s));
    const forschungsbereich = `<p class="klein leise">${t("forschungHinweis")}</p>` + Object.entries(D.FORSCHUNG).map(([id, f]) => {
      const lauf = s.forschung[id] || { stufe: 0 };
      const wirkung = effektMarken(f.eff) + (f.jahre ? `<span class="plus">${t("lebensjahre", { n: f.jahre })}</span>` : "");
      const status = lauf.fertig ? t("forschtNoch", { n: lauf.fertig - s.alter }) : t("chance", { c: Math.round(f.chance * 100), n: f.dauer });
      return knopf("forschen", id, L().ui.forschungNamen[id], lauf.stufe < 3 ? geld(S.forschungPreis(s, id)) : "✓",
        `${t("forschungStufe", { n: lauf.stufe })} ${status}<span class="marken">${wirkung}</span>`, S.forschungMoeglich(s, id), !!lauf.fertig);
    }).join("");
    const teile = [["milliarden", geldbereich], ["berater", beraterbereich], ["forschung", forschungsbereich], ["projekte", projektbereich], ["erlasse", erlassbereich], ["privat", privatbereich(s)]];
    return teile.filter(([id]) => E().frei(s, id)).map(([id, inhalt]) => bereich(id, t(id), inhalt)).join("") + M.bereiche(s);
  }

  function privatbereich(s) {
    const D = window.DATEN;
    const messer = (name, wert, hinweis, warnung) => `<div class="wert ${warnung ? "knapp" : ""}" title="${esc(hinweis)}">
      <div class="name"><span>${name}</span><span class="zahl">${wert}</span></div><div class="balken"><i style="width:${wert}%"></i></div></div>`;
    return `<p class="klein leise">${t("privatHinweis")}</p>
      <div class="selbst">${messer(t("befinden"), s.befinden, t("befindenHinweis"), s.befinden <= 25)}${messer(t("aufsehen"), s.aufsehen, t("aufsehenHinweis"), s.aufsehen >= 40)}${s.regeln.an.jagd ? messer(t("faehrte"), Math.round(s.faehrte), t("faehrteHinweis"), s.faehrte >= 60) : ""}</div>
      <p class="klein leise">${t("befindenHinweis")} ${t("aufsehenHinweis")}</p>
      ${Object.entries(D.LEBEN).map(([k, g]) => `<fieldset class="gut"><legend><span>${L().ui.gueter[k]}</span><span class="zahl preis">${preis(g.preise[s.leben[k]])}</span></legend>
        <div class="stufen">${L().ui.stufen.map((n, i) =>
          `<button data-tu="stufe" data-id="${k}:${i}" aria-pressed="${s.leben[k] === i}" title="${esc(preis(g.preise[i]))}">${n}</button>`).join("")}</div></fieldset>`).join("")}
      <p class="klein">${t("proMonatSumme", { x: preis(S.kostenProMonat(s)) })}</p>
      <h4>${t("schutzTitel")}</h4><p class="klein leise">${t("schutzHinweis")} ${t("schutzWert", { n: Math.round(S.abwehr(s) * 100) })}.</p>
      ${Object.entries(D.SCHUTZ).map(([id, g]) => knopf("schutz", id, L().ui.schutzNamen[id], `${preis(g.monat)} ${t("proMonat")}`,
        `${preis(g.einmal)} · <u>${t(s.schutz[id] ? "schutzAus" : "schutzEin")}</u>`, S.schutzMoeglich(s, id), !!s.schutz[id])).join("")}
      <h4>${t("kaeufe")}</h4>
      ${Object.entries(D.KAEUFE).map(([id, k]) => { const da = s.besitz.includes(id);
        return knopf("kaufen", id, L().ui.kaufNamen[id], da ? t("gekauft") : preis(k.preis), t("kaufWirkung", { b: k.befinden, a: k.aufsehen }), S.kaufMoeglich(s, id), da); }).join("")}`;
  }

  function marken(s, d, i) {
    const extra = d.optionen[i][3] || {};
    const stufe = s.regeln.stufen.hinweise, genau = s.netz || stufe === 0;
    let teile = [];
    if (genau || stufe === 1) {
      const eff = S.effekte(s, S.finde(d.id), i);
      teile = Object.entries(eff).filter(x => x[1]).map(([k, n]) => genau
        ? `<span class="${n > 0 ? "plus" : "minus"}">${wertName(k)} ${n > 0 ? "+" : "−"}${Math.abs(n)}</span>`
        : `<span>${wertName(k)} ${Math.abs(n) >= 7 ? "●●" : "●"}</span>`);
      teile = teile.concat(M.extraMarken(extra, genau));
    }
    for (const id of s.berater) if (S.rat(s, S.finde(d.id), id) === i) teile.push(`<span class="rat">${t("raet", { x: L().ui.beraterNamen[id] })}</span>`);
    if (extra.privat) teile.unshift(`<span class="preis">${t("kostet", { x: geld(extra.privat) })}</span>`);
    return teile.join("");
  }

  function zeigeSpiel() {
    ansicht = "spiel"; rahmen();
    const s = stand.spiel, l = land(s.land), d = dossier(s.dossier);
    const kennung = `${s.land}:${s.runde}:${s.dossier}`, neu = kennung !== gezeigt;
    if (neu) { gezeigt = kennung; W.klang.papier(); }
    app.innerHTML = `${sprachwahl()}
      <header class="leiste">
        <div><h2>${l.name}</h2><span class="leise">${t("monatKopf", { n: s.monat })} · ${t("alterKopf", { a: jahre(s.alter) })}, ${S.restRunden(s) ? t("restKopf", { n: S.restRunden(s) }) : t("ueberzeit")} · ${L().toene[s.ton][0]}${s.verpasst ? ` · ${t("versaeumt", { n: s.verpasst })}` : ""}</span></div>
        <div class="konto"><span class="leise klein">${t("vermoegen")}</span><br><b>${geld(s.geld)}</b></div>
      </header>
      <div class="werte">${Object.keys(WERTE).map(k => `
        <div class="wert ${s.werte[k] <= 25 ? "knapp" : ""}" title="${esc(wertHinweis(k))}">
          <div class="name"><span>${wertName(k)}</span><span class="zahl">${s.werte[k]}</span></div>
          <div class="balken"><i style="width:${s.werte[k]}%"></i></div></div>`).join("")}</div>
      <div class="tisch">
        <div class="haupt-spalte">${W.tipp(s)}${M.ueberDossier(s)}<article class="dossier ${neu ? "neu" : ""}">
          <div class="frist" id="frist">
            ${stand.uhr ? `<strong class="zahl" id="tage"></strong><div class="balken"><i id="uhrbalken"></i></div><button class="text" data-tu="pause">${t("pause")}</button>`
              : `<strong>${t("fristFest")}</strong>`}
          </div>
          ${W.figurKopf(s, d) || bild(d.bild === "land" ? l.bild : d.bild)}
          <div class="worte">
            <h2>${esc(d.titel)}</h2>
            <p class="frage">${esc(d.text)}</p>
            ${d.optionen.map((o, i) => {
              const zuTeuer = o[3] && o[3].privat > s.geld + 1e-9;
              return `<button class="wahl" data-tu="entscheide" data-id="${i}" ${zuTeuer ? "disabled" : ""}>
                <strong>${esc(o[0])}</strong><span class="marken">${marken(s, d, i)}</span></button>`;
            }).join("")}
            <button class="text" data-tu="verpassen" style="justify-self:start">${t("schweigenLink")}</button>
          </div>
        </article></div>
        <aside class="seite">
          ${W.zimmer(s)}
          ${werkzeuge(s, l)}
          ${W.briefbereich(s)}
          <section><h3>${t("chronik")}</h3>
            ${s.chronik.length ? `<ul class="chronik">${s.chronik.slice(0, 40).map(c => { const alt = dossier(c.id); return `
              <li><span class="leise">${t("monatKurz", { n: c.monat })} · ${esc(alt.titel)}</span>${c.auto ? " ↻" : ""}<br>${esc(c.wahl === -2 ? t("zurueckgenommen") : c.wahl < 0 ? t("fristVersaeumt") : alt.optionen[c.wahl][0])}</li>`; }).join("")}</ul>`
              : `<p class="leise klein">${t("chronikLeer")}</p>`}
          </section>
          <p class="klein leise">${t("hinweis")}</p>
        </aside>
      </div>`;
    app.querySelectorAll("[data-thema]").forEach(w => w.addEventListener("change", () => {
      E().setzeRichtlinie(stand.spiel, w.dataset.thema, w.value); sichern();
    }));
    zeigeUhr();
  }

  /* ---------- Überlagerungen ---------- */
  function oeffne(zeichne) {
    ebene.innerHTML = `<div class="blatt" role="dialog" aria-modal="true">${zeichne()}</div>`;
    ebene.hidden = false;
    app.inert = true;
    ebene.scrollTop = 0;
    const b = ebene.querySelector("button:not([hidden])");
    if (b) b.focus({ preventScroll: true });
  }
  function schliesse() { ebene.hidden = true; ebene.innerHTML = ""; app.inert = false; }

  const aenderungen = delta => Object.entries(delta).map(([k, n]) =>
    `<span class="${n > 0 ? "plus" : "minus"}">${wertName(k)} ${n > 0 ? "+" : "−"}${Math.abs(n)}</span>`).join("");

  const vorfallText = r => (r.vorfall === null || r.vorfall === undefined ? "" :
    `<p class="vorfall"><strong>${t("zwischenfall")}:</strong> ${L().vorfaelle[tonDerRunde()][r.vorfall]}</p>`);

  const fertigText = r => (r.fertig || []).map(id => `<p class="vorfall">${t("fertig", { x: L().ui.projektNamen[id] })}</p>`).join("") +
    (r.forschung || []).map(f => `<p class="vorfall">${t(f.erfolg ? "forschungErfolg" : "forschungFehl", { x: L().ui.forschungNamen[f.id] })}</p>`).join("") +
    (r.spur ? `<p class="vorfall">${t(r.spur)}</p>` : "");

  function zeigeFolge(r) {
    const erfolge = W.pruefe();
    oeffne(() => {
      const d = dossier(r.dossier.id), o = d.optionen[r.wahl];
      return `<div class="worte">
        <span class="leise">${esc(d.titel)} · ${esc(o[0])}</span>
        <h2>${esc(o[1])}</h2>
        ${M.meldungen(r)}${vorfallText(r)}${fertigText(r)}${r.brief ? W.brief(r.brief) : ""}${W.erfolgMeldung(erfolge)}
        <div class="marken">${aenderungen(r.delta) || t("keineAenderung")}</div>
        <button class="haupt" data-tu="${r.ende ? "ende" : "naechster"}">${t(r.ende ? "wasJetzt" : stand.spiel.tempo > 1 ? "runde" : "naechster")}</button>
      </div>`;
    });
  }

  function zeigeAbstimmung(r) {
    const a = r.abstimmung, id = stand.spiel.land;
    // Reihenfolge der Stimmen einmal festlegen, damit ein Sprachwechsel nichts neu würfelt.
    const stimmen = Array.from({ length: a.sitze }, (_, i) => (i < a.ja ? "ja" : "nein")).sort(() => Math.random() - 0.5);
    const sofort = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gezaehlt = sofort ? a.sitze : 0;
    oeffne(() => `<div class="worte">
      <span class="leise">${t("verstrichen")}</span>
      <h2>${land(id).votum}</h2>
      <div class="plenum" id="plenum">${stimmen.map((x, i) => `<i class="${i < gezaehlt ? x : ""}"></i>`).join("")}</div>
      <div class="stand"><span class="minus">${t("ja")} <span id="ja">0</span></span><span class="plus">${t("nein")} <span id="nein">0</span></span></div>
      <div id="urteil" hidden><p><strong>${t(a.hingerichtet ? "angenommen" : "abgelehnt")}</strong></p>
        ${a.hingerichtet ? "" : `<p class="leise">${t("niemand")}</p>${M.meldungen(r)}${vorfallText(r)}${fertigText(r)}<div class="marken">${aenderungen(r.delta)}</div>`}</div>
      <button class="haupt" id="weiterknopf" data-tu="${r.ende ? "ende" : "naechster"}" hidden>${t(r.ende ? "dasEnde" : "naechster")}</button>
    </div>`);
    const schritt = () => {
      const plenum = document.getElementById("plenum");
      if (!plenum) return;
      gezaehlt = Math.min(a.sitze, gezaehlt + (sofort ? 0 : 7));
      let ja = 0;
      for (let i = 0; i < gezaehlt; i++) {
        plenum.children[i].className = stimmen[i];
        if (stimmen[i] === "ja") ja++;
      }
      document.getElementById("ja").textContent = ja;
      document.getElementById("nein").textContent = gezaehlt - ja;
      if (gezaehlt < a.sitze) return setTimeout(schritt, 40);
      const knopf = document.getElementById("weiterknopf");
      document.getElementById("urteil").hidden = false;
      if (knopf.hidden) { knopf.hidden = false; knopf.focus({ preventScroll: true }); }
    };
    schritt();
  }

  function zeigeEnde() {
    const erfolge = W.pruefe();
    W.erfasse();
    oeffne(() => {
      const s = stand.spiel, l = land(s.land);
      const [titel, text] = L().ui.ende[s.ende];
      const nochFrei = Object.keys(LAENDER).some(id => id !== s.land && !stand.verlauf.some(v => v.land === id));
      const bisher = stand.verlauf.concat([{ land: s.land, monate: s.monat }]);
      return `${bild(s.ende === "kollaps" ? "ende" : "end_" + s.ende)}<div class="worte">
        <h2>${titel}</h2><p>${gross(fuelle(text, { in: l.in, urteil: l.urteil, alter: jahre(s.alter) }))}</p>
        <p class="zahl">${t("bilanzAlter", { a: jahre(s.alter) })} · ${t("bilanz", { n: s.monat, in: l.in, d: s.chronik.length, g: geld(s.geld) })}</p>
        ${M.endbericht(s)}${W.erfolgMeldung(erfolge)}
        <div class="marken">${bisher.map(v => `<span>${t("monate", { land: land(v.land).name, n: v.monate })}</span>`).join("")}</div>
        ${endgueltig(s) ? `<button class="haupt" data-tu="neuleben">${t("zumAnfang")}</button>`
          : `<button class="haupt" data-tu="fluchweiter">${t(nochFrei ? "neuesLand" : "vonVorn")}</button>`}
      </div>`;
    });
  }

  /* ---------- Frist-Uhr ---------- */
  function zeigeUhr() {
    const tage = document.getElementById("tage");
    if (!tage) return;
    const anteil = Math.max(0, Math.min(1, stand.rest / fristDauer()));
    tage.textContent = t("tage", { n: Math.ceil(anteil * 30) });
    document.getElementById("uhrbalken").style.width = anteil * 100 + "%";
    document.getElementById("frist").classList.toggle("eng", anteil < 0.3);
  }
  setInterval(() => {
    const jetzt = performance.now(), dauer = Math.min(1, (jetzt - zuletzt) / 1000);
    zuletzt = jetzt;
    if (ansicht !== "spiel" || !ebene.hidden || document.hidden || !stand.uhr || !stand.spiel || stand.spiel.ende) return;
    const vorher = Math.ceil(stand.rest);
    stand.rest -= dauer;
    zeigeUhr();
    if (stand.rest <= fristDauer() * 0.3 && Math.ceil(stand.rest) !== vorher) W.klang.ticken();
    if (stand.rest <= 0) return fristVorbei();
    if (Math.ceil(stand.rest) !== vorher) sichern();
  }, 200);

  function fristVorbei() {
    const r = S.verpasse(stand.spiel);
    stand.rest = fristDauer();
    sichern();
    W.klang.raunen();
    zeigeAbstimmung(r);
  }

  /* ---------- Bedienung ---------- */
  function nachZug() {
    const y = scrollY, aktiv = document.activeElement && document.activeElement.dataset;
    const wo = aktiv && aktiv.tu ? `[data-tu="${aktiv.tu}"][data-id="${aktiv.id}"]` : null;
    sichern(); zeigeSpiel(); scrollTo(0, y);
    if (wo) app.querySelector(wo)?.focus({ preventScroll: true });
    if (stand.spiel.ende) zeigeEnde();
  }
  document.addEventListener("toggle", e => {
    const id = e.target.dataset && e.target.dataset.bereich;
    if (id) e.target.open ? offen.add(id) : offen.delete(id);
  }, true);
  const oben = () => scrollTo(0, 0);
  const tun = {
    sprache: code => {
      stand.sprache = code; sichern();
      ({ titel: zeigeTitel, wahl: zeigeWahl, vertrag: () => zeigeVertrag(vertragLand), spiel: zeigeSpiel })[ansicht]();
    },
    titel: () => { zeigeTitel(); oben(); },
    wahl: () => { if (endgueltig(stand.spiel)) { stand.spiel = null; stand.person = null; stand.verlauf = []; sichern(); } zeigeWahl(); oben(); },
    land: id => { zeigeVertrag(id); oben(); },
    start: id => {
      stand.spiel = S.neuesSpiel(id, Math.random, stand.ton, { tempo: stand.tempo, person: stand.person, regeln: stand.regeln, szenario: stand.szenario });
      stand.spiel.tutorial = stand.einfuehrung && !stand.verlauf.length;
      stand.rest = stand.uhr;
      sichern(); zeigeSpiel(); oben();
    },
    weiter: () => { zeigeSpiel(); oben(); if (stand.uhr) tun.pause(); },
    entscheide: i => {
      const r = S.entscheide(stand.spiel, Number(i));
      if (!r) return;
      stand.rest = fristDauer();
      sichern(); zeigeFolge(r);
    },
    verpassen: () => oeffne(() => `<div class="worte"><h2>${t("wirklich")}</h2>
      <p>${t("wirklichText", { p: stand.spiel.werte.p })}</p>
      <div class="zeile"><button class="haupt" data-tu="schliessen">${t("zumDossier")}</button><button data-tu="schweigen">${t("verstreichen")}</button></div></div>`),
    schweigen: fristVorbei,
    aktion: id => { if (S.aktion(stand.spiel, id)) nachZug(); },
    lotterie: () => { if (S.lotterie(stand.spiel)) nachZug(); },
    stufe: id => { const [k, i] = id.split(":"); if (S.stufe(stand.spiel, k, Number(i))) nachZug(); },
    kaufen: id => { if (S.kaufen(stand.spiel, id)) nachZug(); },
    forschen: id => { if (S.forschen(stand.spiel, id)) nachZug(); },
    schutz: id => { if (S.schutz(stand.spiel, id)) nachZug(); },
    berater: id => { if (S.berater(stand.spiel, id)) nachZug(); },
    projekt: id => { if (S.projekt(stand.spiel, id)) nachZug(); },
    erlass: id => { if (S.erlass(stand.spiel, id)) nachZug(); },
    ruecknahme: () => { if (S.ruecknahme(stand.spiel)) nachZug(); },
    preset: i => { for (const n in stand.regeln.stufen) stand.regeln.stufen[n] = Number(i); sichern(); neuZeichnenVertrag(); },
    regler: id => { const [n, i] = id.split(":"); stand.regeln.stufen[n] = Number(i); sichern(); neuZeichnenVertrag(); },
    pause: () => oeffne(() => `<div class="worte"><h2>${t("uhrSteht")}</h2><p class="leise">${t("uhrText")}</p>
      <button class="haupt" data-tu="schliessen">${t("weiter")}</button></div>`),
    schliessen: schliesse,
    naechster: () => { schliesse(); zeigeSpiel(); oben(); },
    ende: zeigeEnde,
    fluchweiter: () => {
      const s = stand.spiel;
      stand.verlauf.push({ land: s.land, monate: s.monat, ende: s.ende });
      stand.person = S.person(s); // Du bist derselbe Mensch, nur woanders.
      if (Object.keys(LAENDER).every(id => stand.verlauf.some(v => v.land === id))) stand.verlauf = [];
      stand.spiel = null;
      sichern(); schliesse(); zeigeWahl(); oben();
    },
    neuleben: () => { schliesse(); zeigeTitel(); oben(); },
    loeschen: () => oeffne(() => `<div class="worte"><h2>${t("loeschenTitel")}</h2><p>${t("loeschenText")}</p>
      <div class="zeile"><button class="haupt" data-tu="schliessen">${t("behalten")}</button><button data-tu="wirklich">${t("loeschen")}</button></div></div>`),
    wirklich: () => { stand = Object.assign(leer(), { sprache: stand.sprache, klang: stand.klang }); sichern(); schliesse(); zeigeTitel(); } // Speicherplätze bleiben erhalten
  };
  M = window.UI_MEHR({
    S, E, L, t, esc, geld, land, wertName, dossier, jahre, bereich, knopf, oeffne, schliesse, sichern, nachZug,
    stand: () => stand,
    nachLaden: () => {
      if (stand.spiel && !stand.spiel.ende) { zeigeSpiel(); if (stand.uhr) tun.pause(); }
      else { zeigeTitel(); if (stand.spiel && !endgueltig(stand.spiel)) zeigeEnde(); }
      oben();
    }
  });
  /* Welche Musik gerade passt. */
  function szene() {
    const s = stand.spiel;
    if (!ebene.hidden && s) {
      if (document.getElementById("plenum")) return "abstimmung";
      if (s.ende && ebene.querySelector('[data-tu="neuleben"], [data-tu="fluchweiter"]')) return s.ende === "tod" ? "lebensende" : "endeLand";
    }
    if (ansicht !== "spiel" || !s) return "titel";
    if (/^(fam_|sam)/.test(s.dossier)) return "zuhause";
    if (s.krise) return "krise";
    return s.ton;
  }
  W = window.UI_WELT({ szene, S, E, L, t, esc, geld, land, jahre, bereich, oeffne, schliesse, sichern, nachZug, stand: () => stand });
  Object.assign(tun, M.tun, W.tun);
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-tu]");
    if (b && !b.disabled) tun[b.dataset.tu](b.dataset.id);
  });

  // Ein Ende, das vor dem Neuladen nicht bestätigt wurde, erscheint erneut.
  zeigeTitel();
  if (stand.spiel && stand.spiel.ende && !endgueltig(stand.spiel)) zeigeEnde();
})();
