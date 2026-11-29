/* Oberfläche der zuschaltbaren Mechaniken, der Schwierigkeitswahl und des Speicherns.
   ui.js reicht in "k" weiter, was beide brauchen. */
(function () {
  const D = window.DATEN;
  const PLAETZE = "schattenregierung-plaetze";
  const SPIELFELDER = ["spiel", "person", "verlauf", "uhr", "rest", "tempo", "ton", "regeln", "szenario"];

  window.UI_MEHR = function (k) {
    const { S, E, L, t, esc, geld, land, wertName, dossier, jahre, bereich, knopf, oeffne, schliesse } = k;
    const an = (s, m) => s.regeln.an[m];

    /* ---------- Schwierigkeit und Mechaniken vor dem Start ---------- */
    let einzelnOffen = false, mechanikOffen = false;
    function auswahl(regeln) {
      const werte = Object.values(regeln.stufen);
      const preset = werte.every(v => v === werte[0]) ? werte[0] : -1;
      return `<fieldset><legend>${t("schwierigkeit")}${preset < 0 ? ` · ${t("eigene")}` : ""}</legend>
          <div class="stufen drei">${L().ui.presets.map((n, i) => `<button data-tu="preset" data-id="${i}" aria-pressed="${preset === i}">${n}</button>`).join("")}</div></fieldset>
        <details class="mehr" id="einzeln" ${einzelnOffen ? "open" : ""}><summary>${t("einzeln")}</summary>
          ${Object.keys(D.REGELN.STUFEN).map(n => `<fieldset class="gut"><legend>${L().ui.stufenNamen[n]}</legend>
            <div class="stufen drei">${L().ui.stufenWerte[n].map((w, i) => `<button data-tu="regler" data-id="${n}:${i}" aria-pressed="${regeln.stufen[n] === i}">${w}</button>`).join("")}</div></fieldset>`).join("")}
        </details>
        <details class="mehr" id="mechaniken" ${mechanikOffen ? "open" : ""}><summary>${t("mechanikTitel")} (${Object.values(regeln.an).filter(Boolean).length}/${D.REGELN.MECHANIKEN.length})</summary>
          ${D.REGELN.MECHANIKEN.map(m => `<label class="haken"><input type="checkbox" data-mechanik="${m}" id="m-${m}" ${regeln.an[m] ? "checked" : ""}>
            <span><strong>${L().ui.mechanik[m][0]}</strong><br><span class="leise klein">${L().ui.mechanik[m][1]}</span></span></label>`).join("")}
        </details>`;
    }
    function auswahlBinden(wurzel, regeln, neu) {
      wurzel.querySelector("#einzeln").addEventListener("toggle", e => (einzelnOffen = e.target.open));
      wurzel.querySelector("#mechaniken").addEventListener("toggle", e => (mechanikOffen = e.target.open));
      wurzel.querySelectorAll("[data-mechanik]").forEach(c => c.addEventListener("change", () => { regeln.an[c.dataset.mechanik] = c.checked; neu(); }));
    }

    /* ---------- Anzeigen im Spiel ---------- */
    function ueberDossier(s) {
      let h = "";
      if (s.krise) h += `<p class="banner krise">${t("krisenBanner", { x: L().ui.krisenNamen[s.krise.id], n: Math.min(3, s.krise.phase + 1) })}</p>`;
      const a = s.angebot;
      if (a && an(s, "versprechen")) h += `<div class="banner"><strong>${t("angebotTitel")}</strong>
        <p>${t("angebotText", { f: L().ui.fraktionNamen[a.fraktion], b: a.bonus, w: wertName(a.feld), n: a.dauer, z: a.ziel })}</p>
        <button data-tu="annehmen">${t("annehmenKnopf")}</button></div>`;
      for (const z of s.zusagen) h += `<p class="banner klein">${t("zusageOffen", { f: L().ui.fraktionNamen[z.fraktion], w: wertName(z.feld), z: z.ziel, m: z.faellig })} (${wertName(z.feld)}: ${s.werte[z.feld]})</p>`;
      return h;
    }

    function kurven(s) {
      const reihen = s.geschichte;
      return `<div class="kurven">${Object.keys(D.WERTE).map((key, j) => {
        const punkte = reihen.map((r, i) => `${(reihen.length < 2 ? 0 : i / (reihen.length - 1) * 100).toFixed(1)},${(38 - r[j] * 0.36).toFixed(1)}`);
        if (punkte.length < 2) punkte.push(`100,${punkte[0].split(",")[1]}`);
        return `<figure><figcaption><span>${wertName(key)}</span><span class="zahl">${reihen[0][j]} → ${s.werte[key]}</span></figcaption>
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="20" x2="100" y2="20"/><polyline points="${punkte.join(" ")}"/></svg></figure>`;
      }).join("")}</div>`;
    }

    function bereiche(s) {
      const frei = id => E().frei(s, id);
      let h = "";
      if (an(s, "bilanz") && frei("bilanz")) h += bereich("bilanz", t("bilanzTitel"), `<p class="klein leise">${t("verlauf")}</p>${kurven(s)}
        <p class="klein">${t("gestiftet", { x: geld(s.gestiftet) })}<br>${t("krisenZahl", { n: s.krisenUeberstanden })}</p>`);
      if (an(s, "fraktionen") && frei("fraktionen")) h += bereich("fraktionen", t("fraktionen"), s.fraktionen.map(f => {
        const felder = D.REGELN.FRAKTIONEN.find(x => x.id === f.id).felder, w = E().wohlwollen(s, f);
        return `<div class="wert fraktion ${w <= 35 ? "knapp" : ""}"><div class="name"><span>${L().ui.fraktionNamen[f.id]}</span><span class="zahl">${w}</span></div>
          <div class="balken"><i style="width:${w}%"></i></div><small class="leise">${t("sitzeAnteil", { n: f.sitze, x: felder.map(wertName).join(", ") })}</small></div>`;
      }).join("") + `<p class="klein leise">${t("naechsteWahl", { n: Math.max(0, s.naechsteWahl - s.monat) })}</p>`);
      if (an(s, "richtlinien") && frei("richtlinien")) h += bereich("richtlinien", t("richtlinien"), `<p class="klein leise">${t("richtlinienHinweis")}</p>` +
        Object.keys(L().ui.themen).map(th => `<label class="thema"><span>${L().ui.themen[th]}</span><select data-thema="${th}" id="thema-${th}">
          ${Object.entries(L().ui.richtlinienArten).map(([art, name]) => `<option value="${art}" ${(s.richtlinien[th] || "selbst") === art ? "selected" : ""}>${name}</option>`).join("")}</select></label>`).join(""));
      const fa = s.familie;
      if (an(s, "familie") && (fa.partner || s.runde >= 6 || !an(s, "freischalten"))) h += bereich("beziehungen", t("beziehungen"),
        `<p class="klein">${fa.partner ? t("partner") : t("allein")}${fa.kinder ? " " + t("kinder", { n: fa.kinder }) : ""}</p>`);
      return h;
    }

    /* Zusätzliche Marken einer Option: Fährte, Befinden, Familie. */
    function extraMarken(extra, genau) {
      const zahl = (name, n, gut) => genau ? `<span class="${gut ? "plus" : "minus"}">${name} ${n > 0 ? "+" : "−"}${Math.abs(n)}</span>` : `<span>${name} ●</span>`;
      const teile = [];
      if (extra.faehrte) teile.push(zahl(t("faehrte"), extra.faehrte, extra.faehrte < 0));
      if (extra.befinden) teile.push(zahl(t("befinden"), extra.befinden, extra.befinden > 0));
      if (extra.familie) teile.push(`<span>${L().ui.wirkFamilie[extra.familie]}</span>`);
      return teile;
    }

    /* Alles, was in der Runde außer deinem Beschluss geschehen ist. */
    function meldungen(r) {
      const s = k.stand().spiel, p = x => `<p class="vorfall">${x}</p>`;
      let h = "";
      if (an(s, "bilanz") && r.schlagzeile) h += `<div class="zeitung"><small>${t("zeitung")}</small><strong>${L().ui.schlagzeilen[r.schlagzeile]}</strong></div>`;
      if (r.auto && r.auto.length) h += `<div class="vorfall"><strong>${t("autoTitel", { n: r.auto.length })}</strong><ul>${r.auto.map(a => { const d = dossier(a.id); return `<li>${esc(d.titel)}: ${esc(d.optionen[a.wahl][0])}</li>`; }).join("")}</ul></div>`;
      if (r.welt !== undefined) h += p(`<strong>${t("welt")}:</strong> ${L().ui.weltEreignisse[r.welt]}`);
      if (r.wahlen) h += p(t("wahlMeldung"));
      for (const z of r.zusagen || []) h += p(t(z.gehalten ? "zusageGut" : "zusageSchlecht", { f: L().ui.fraktionNamen[z.fraktion] }));
      if (r.krisenbeginn) h += p(t("krisenBeginn", { x: L().ui.krisenNamen[r.krisenbeginn] }));
      if (r.krisenende) h += p(t("krisenEnde", { x: L().ui.krisenNamen[r.krisenende] }));
      if (r.enttarnt) h += p(t("enttarnt"));
      if (r.angebot && s.angebot) h += p(t("angebotNeu"));
      if (r.neu && r.neu.length) {
        const namen = { privat: "privat", fraktionen: "fraktionen", berater: "berater", richtlinien: "richtlinien", erlasse: "erlasse", projekte: "projekte", forschung: "forschung", bilanz: "bilanzTitel" };
        const liste = r.neu.filter(n => namen[n] && (!(n in s.regeln.an) || s.regeln.an[n])).map(n => t(namen[n]));
        if (liste.length) h += p(t("freigeschaltet", { x: liste.join(", ") }));
      }
      return h;
    }

    function endbericht(s) {
      let h = "";
      if (an(s, "ausstieg") && (s.ende === "buergerkrieg" || s.ende === "kollaps")) {
        const p = E().preis(s);
        const menschen = n => new Intl.NumberFormat(L().locale, { notation: "compact", maximumFractionDigits: 1 }).format(n * 1e6);
        h += `<div class="vorfall"><strong>${t("preisTitel")}</strong><p>${t("preisText", { v: menschen(p.vertrieben), a: menschen(p.armut) })}</p></div>`;
      }
      if (an(s, "bilanz")) h += `<p><strong>${L().ui.urteile[E().urteil(s)]}</strong></p>${kurven(s)}
        <p class="klein">${t("gestiftet", { x: geld(s.gestiftet) })} · ${t("krisenZahl", { n: s.krisenUeberstanden })}</p>`;
      return h;
    }

    /* ---------- Speichern und Laden (nur auf diesem Gerät) ---------- */
    const plaetze = () => { try { return JSON.parse(localStorage.getItem(PLAETZE)) || {}; } catch (e) { return {}; } };
    const abbild = () => Object.fromEntries(SPIELFELDER.map(f => [f, k.stand()[f]]));
    let notiz = "";

    /* Fremde Dateien dürfen nur aus bekannten Kennungen und Zahlen bestehen. */
    function harmlos(x, tiefe = 0) {
      if (tiefe > 8) return false;
      if (x === null || typeof x === "boolean") return true;
      if (typeof x === "number") return Number.isFinite(x);
      if (typeof x === "string") return /^[\w+-]{0,40}$/.test(x);
      return typeof x === "object" && Object.entries(x).every(([key, v]) => /^[\w+-]{0,40}$/.test(key) && harmlos(v, tiefe + 1));
    }
    function gueltig(st) {
      try {
        if (!st || !harmlos(st) || !Array.isArray(st.verlauf) || !st.verlauf.every(v => D.LAENDER[v.land])) return false;
        const s = st.spiel;
        if (s === null) return !!st.person;
        return !!(D.LAENDER[s.land] && D.TOENE[s.ton] && S.finde(s.dossier) &&
          Object.keys(D.WERTE).every(key => typeof s.werte[key] === "number") &&
          Array.isArray(s.chronik) && s.chronik.every(c => { const d = S.finde(c.id); return d && c.wahl < d.optionen.length; }) &&
          typeof s.geld === "number" && s.leben && Array.isArray(s.folgen) && Array.isArray(s.berater) && s.forschung && s.projekte && s.schutz);
      } catch (e) { return false; }
    }
    function uebernehmen(st) {
      if (!gueltig(st)) { notiz = t("ungueltig"); return zeigeSpeicher(); }
      const alt = k.stand();
      for (const f of SPIELFELDER) if (st[f] !== undefined) alt[f] = JSON.parse(JSON.stringify(st[f]));
      if (alt.spiel) E().ergaenze(alt.spiel);
      k.sichern(); notiz = "";
      schliesse(); k.nachLaden();
    }
    const info = st => st.spiel ? t("standInfo", { land: land(st.spiel.land).name, a: jahre(st.spiel.alter), m: st.spiel.monat })
      : t("alterKopf", { a: jahre(st.person.alter) });

    function zeigeSpeicher() {
      const alle = plaetze(), da = !!(k.stand().spiel || k.stand().person);
      oeffne(() => `<div class="worte"><h2>${t("speichern")}</h2><p class="leise klein">${t("speicherHinweis")}</p>
        <p class="klein" role="status" id="notiz">${notiz}</p>
        ${[1, 2, 3].map(n => { const p = alle[n], ok = p && gueltig(p); return `<div class="platz"><span><strong>${t("platz", { n })}</strong><br><span class="leise klein">${ok ? info(p) : t("leerPlatz")}</span></span>
          <button data-tu="platzSichern" data-id="${n}" ${da ? "" : "disabled"}>${t("sichernKnopf")}</button>
          <button data-tu="platzLaden" data-id="${n}" ${ok ? "" : "disabled"}>${t("ladenKnopf")}</button></div>`; }).join("")}
        <div class="zeile">
          ${window.claude ? "" : `<button data-tu="alsDatei" ${da ? "" : "disabled"}>${t("alsDatei")}</button>`}
          <button data-tu="alsText" ${da ? "" : "disabled"}>${t("alsText")}</button>
        </div>
        <label class="datei"><span>${t("ausDatei")}</span><input type="file" id="datei" accept=".json,application/json"></label>
        <label class="datei"><span>${t("textFeld")}</span><textarea id="text" rows="3" spellcheck="false"></textarea></label>
        <div class="zeile"><button data-tu="ausText">${t("ausText")}</button><button class="haupt" data-tu="speicherZu">${t("zurueck")}</button></div>
      </div>`);
      document.getElementById("datei").addEventListener("change", e => {
        const f = e.target.files[0];
        if (!f) return;
        if (f.size > 1e6) { notiz = t("ungueltig"); return zeigeSpeicher(); }
        f.text().then(lies);
      });
    }
    function lies(text) {
      let st = null;
      try { st = JSON.parse(text); } catch (e) { /* unten gemeldet */ }
      uebernehmen(st);
    }
    function sichereIn(n) {
      const alle = plaetze();
      alle[n] = abbild();
      try { localStorage.setItem(PLAETZE, JSON.stringify(alle)); notiz = t("gespeichert"); } catch (e) { notiz = t("speicherFehler"); }
      zeigeSpeicher();
    }
    const melde = x => { document.getElementById("notiz").textContent = x; };

    const tun = {
      annehmen: () => { if (S.annehmen(k.stand().spiel)) k.nachZug(); },
      speicher: () => { notiz = ""; zeigeSpeicher(); },
      speicherZu: () => schliesse(),
      platzSichern: n => {
        if (!plaetze()[n]) return sichereIn(n);
        oeffne(() => `<div class="worte"><h2>${t("ueberschreiben", { n })}</h2><p>${t("ueberschreibenText")}</p>
          <div class="zeile"><button class="haupt" data-tu="speicher">${t("abbrechen")}</button><button data-tu="platzErsetzen" data-id="${n}">${t("ja2")}</button></div></div>`);
      },
      platzErsetzen: sichereIn,
      platzLaden: n => uebernehmen(plaetze()[n]),
      alsDatei: () => {
        const url = URL.createObjectURL(new Blob([JSON.stringify(abbild())], { type: "application/json" }));
        const a = Object.assign(document.createElement("a"), { href: url, download: "schattenregierung-spielstand.json" });
        document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
      alsText: () => {
        const feld = document.getElementById("text");
        feld.value = JSON.stringify(abbild());
        const markiere = () => { feld.select(); melde(t("markiert")); };
        navigator.clipboard ? navigator.clipboard.writeText(feld.value).then(() => melde(t("kopiert")), markiere) : markiere();
      },
      ausText: () => lies(document.getElementById("text").value.trim())
    };

    return { auswahl, auswahlBinden, ueberDossier, bereiche, extraMarken, meldungen, endbericht, tun };
  };
})();
