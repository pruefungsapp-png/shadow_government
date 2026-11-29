/* Zuschaltbare Mechaniken und Schwierigkeit. Reine Logik; Dossiers und Texte stehen in inhalte.js.
   s.regeln = { stufen: {name: 0 leicht | 1 normal | 2 schwer}, an: {mechanik: true|false} } */
(function (root) {
  const knoten = typeof module !== "undefined" && module.exports;
  if (knoten) require("./lebenszeit.js");
  const DATEN = knoten ? require("./daten.js") : root.DATEN;

  const STUFEN = {
    verluste: [0.7, 1, 1.15],      // Faktor auf negative Folgen von Beschlüssen
    abnutzung: [0, 1, 2],         // Verschleiß der Regierung
    abstimmung: [-0.1, 0, 0.04],   // Zuschlag bei Hinrichtungsabstimmungen
    hinweise: [0, 1, 2],          // 0 genaue Folgen, 1 Punkte, 2 nichts
    haeufigkeit: [0.5, 1, 1.6],   // Krisen, Weltgeschehen, Jagd, Angebote
    start: [8, 0, -5]             // Zuschlag auf die Startwerte
  };
  const MECHANIKEN = ["bilanz", "fraktionen", "richtlinien", "krisen", "jagd", "familie", "versprechen", "welt", "ausstieg", "freischalten"];
  const vorgabe = (stufe = 1) => ({
    stufen: Object.fromEntries(Object.keys(STUFEN).map(k => [k, stufe])),
    an: Object.fromEntries(MECHANIKEN.map(k => [k, true]))
  });
  const wert = (s, name) => STUFEN[name][s.regeln.stufen[name]];

  /* Ab welcher Runde ein Bereich erscheint, wenn schrittweise freigeschaltet wird. */
  const FREI_AB = { milliarden: 1, speichern: 1, bilanz: 2, privat: 3, fraktionen: 4, berater: 6, richtlinien: 8, erlasse: 10, projekte: 12, forschung: 18 };
  const frei = (s, bereich) => !s.regeln.an.freischalten || s.runde >= (FREI_AB[bereich] || 1);

  const FRAKTIONEN = [
    { id: "markt", felder: ["w", "k"], sitze: 30 }, { id: "sozial", felder: ["v", "z"], sitze: 30 },
    { id: "staat", felder: ["g", "k"], sitze: 22 }, { id: "region", felder: ["z", "w"], sitze: 18 }
  ];
  const WAHLPERIODE = 48;
  const WELT = [
    { w: -6, k: -4 }, { w: -8, v: -3 }, { k: -5, z: -3 }, { w: 8, v: 2 }, { z: -6, v: -2 },
    { w: 3, z: 3 }, { w: 5, k: 4 }, { v: -5, k: -3 }, { k: 6 }, { z: 4, g: 3 }
  ];
  const KRISEN = {
    pandemie: { stufen: ["kr_pan1", "kr_pan2", "kr_pan3"], last: { v: -1, w: -1 } },
    finanz: { stufen: ["kr_fin1", "kr_fin2", "kr_fin3"], last: { w: -1, k: -1 } },
    energie: { stufen: ["kr_en1", "kr_en2", "kr_en3"], last: { v: -1, z: -1 } }
  };
  const RICHTLINIEN = { menschen: ["v", "z"], kasse: ["k", "w"], macht: ["g", "p"], ausgleich: null };
  const BEVOELKERUNG = { de: 84, us: 335, fr: 68, br: 203, jp: 124, in: 1430, gb: 68, it: 59, es: 48, at: 9, ch: 9, ca: 40, mx: 130, za: 62 };

  const begrenzen = x => Math.max(0, Math.min(100, Math.round(x)));
  const anwenden = (s, eff) => { for (const k in eff) s.werte[k] = begrenzen(s.werte[k] + eff[k]); };

  /* Fehlende Felder ergänzen: für neue Spiele und ältere Spielstände. */
  function ergaenze(s) {
    if (!s.regeln) s.regeln = vorgabe();
    const leer = {
      fraktionen: FRAKTIONEN.map(f => ({ id: f.id, sitze: f.sitze, abstand: 0 })), naechsteWahl: WAHLPERIODE,
      geschichte: [], richtlinien: {}, krise: null, krisenRuhe: 0, krisenUeberstanden: 0,
      faehrte: 0, jagdStufe: 0, familie: { partner: false, kinder: 0 }, angebot: null, zusagen: [],
      gestiftet: 0
    };
    for (const k in leer) if (s[k] === undefined) s[k] = leer[k];
    return s;
  }
  function beginn(s) {
    const plus = wert(s, "start");
    for (const k in s.werte) if (k !== "p") s.werte[k] = begrenzen(s.werte[k] + plus); // Der Rückhalt hat eigene Regler.
    s.geschichte = [Object.values(s.werte)];
    s.anfang = Object.assign({}, s.werte);
  }

  /* ---------- Fraktionen ---------- */
  const wohlwollen = (s, f) => begrenzen(s.werte.p + f.abstand);
  function ausgleichen(s) {
    const mittel = s.fraktionen.reduce((a, f) => a + f.sitze * f.abstand, 0) / 100;
    for (const f of s.fraktionen) f.abstand = Math.max(-40, Math.min(40, f.abstand - mittel));
  }
  function stimmung(s, eff) {
    for (const f of s.fraktionen) {
      const felder = FRAKTIONEN.find(x => x.id === f.id).felder;
      f.abstand = f.abstand * 0.96 + felder.reduce((a, k) => a + (eff[k] || 0), 0) * 0.6;
    }
    ausgleichen(s);
  }
  /* Stimmen für die Hinrichtung, je Fraktion nach ihrem Wohlwollen. */
  function stimmen(s, sitze, anteil) {
    if (!s.regeln.an.fraktionen) return Math.round(sitze * anteil(s.werte.p));
    return Math.min(sitze, Math.round(s.fraktionen.reduce((a, f) => a + sitze * f.sitze / 100 * anteil(wohlwollen(s, f)), 0)));
  }
  function wahl(s, zufall) {
    const gewicht = s.fraktionen.map(f => {
      const felder = FRAKTIONEN.find(x => x.id === f.id).felder;
      const sorge = felder.reduce((a, k) => a + (50 - s.werte[k]), 0) / felder.length; // Unzufriedene Themen stärken ihr Lager.
      return f.sitze * Math.max(0.4, 1 + (zufall() - 0.5) * 0.5 + sorge / 150);
    });
    const summe = gewicht.reduce((a, b) => a + b, 0);
    s.fraktionen.forEach((f, i) => { f.sitze = Math.max(5, Math.round(gewicht[i] / summe * 100)); f.abstand *= 0.3; });
    s.fraktionen[0].sitze += 100 - s.fraktionen.reduce((a, f) => a + f.sitze, 0);
    ausgleichen(s);
    s.werte.p = begrenzen((s.werte.p + 50) / 2);
  }

  /* ---------- Versprechen ---------- */
  function annehmen(s) {
    const a = s.angebot;
    if (s.ende || !a || s.zusagen.length >= 2) return false;
    anwenden(s, { p: a.bonus });
    s.zusagen.push({ fraktion: a.fraktion, feld: a.feld, ziel: a.ziel, faellig: s.monat + a.dauer });
    s.angebot = null;
    return true;
  }

  /* ---------- Richtlinien ---------- */
  function setzeRichtlinie(s, bereich, art) {
    if (art in RICHTLINIEN) s.richtlinien[bereich] = art; else delete s.richtlinien[bereich];
    return true;
  }
  /* Welche Option die Richtlinie wählt; null, wenn das Dossier zu dir gehört. */
  function routine(s, d, effekte) {
    if (!s.regeln.an.richtlinien || d.nurFolge) return null;
    const art = s.richtlinien[d.bild];
    if (!art || Object.values(s.werte).some(v => v <= 20)) return null;
    let beste = null, punkte = -Infinity;
    d.optionen.forEach((o, i) => {
      if (o[3] && o[3].privat) return; // Dein Geld gibt niemand ohne dich aus.
      const e = effekte(s, d, i), felder = RICHTLINIEN[art];
      const p = felder ? felder.reduce((a, k) => a + (e[k] || 0) * 3, 0) + Object.values(e).reduce((a, b) => a + b, 0)
        : Math.min(0, ...Object.values(e)) * 3 + Object.values(e).reduce((a, b) => a + b, 0);
      if (p > punkte) { punkte = p; beste = i; }
    });
    return beste;
  }

  /* ---------- Rundenende, vor den Monaten ---------- */
  function runde(s, eff, zufall, bericht) {
    const an = s.regeln.an, h = wert(s, "haeufigkeit");
    if (an.fraktionen) stimmung(s, eff);
    if (an.welt && s.runde > 2 && zufall() < 0.07 * h) {
      bericht.welt = Math.floor(zufall() * WELT.length);
      anwenden(s, WELT[bericht.welt]);
    }
    if (s.krise) anwenden(s, KRISEN[s.krise.id].last);
  }

  /* ---------- Jeder Monat ---------- */
  function monat(s, zufall, bericht) {
    const an = s.regeln.an, h = wert(s, "haeufigkeit");
    if (an.fraktionen && s.monat >= s.naechsteWahl) { wahl(s, zufall); s.naechsteWahl += WAHLPERIODE; bericht.wahlen = true; }
    s.zusagen = s.zusagen.filter(z => {
      if (s.monat < z.faellig) return true;
      const gehalten = s.werte[z.feld] >= z.ziel;
      anwenden(s, gehalten ? { p: 6 } : { p: -15, g: -3 });
      bericht.zusagen.push({ fraktion: z.fraktion, gehalten });
      return false;
    });
    if (an.jagd) {
      s.faehrte = Math.min(100, s.faehrte + 0.15 * h + Math.max(0, s.aufsehen - 30) / 40 * h);
      if (bericht.spur === "entdeckt" && !bericht.spurGezaehlt) { s.faehrte = Math.min(100, s.faehrte + 10); bericht.spurGezaehlt = true; }
      if (s.faehrte >= 100) {
        anwenden(s, { p: -15 });
        s.aufsehen = begrenzen(s.aufsehen + 25);
        s.faehrte = 60; bericht.enttarnt = true;
      }
    }
  }

  /* ---------- Nach den Monaten: was als Nächstes auf den Tisch kommt ---------- */
  function planen(s, zufall, bericht) {
    const an = s.regeln.an, h = wert(s, "haeufigkeit");
    const jetzt = id => { if (!s.folgen.some(f => f.id === id)) s.folgen.push({ id, monat: s.monat }); };

    if (an.krisen) {
      if (s.krise && !s.krise.offen && s.monat >= s.krise.naechste) { s.krise.offen = true; jetzt(KRISEN[s.krise.id].stufen[s.krise.phase]); }
      else if (!s.krise && s.runde > 8 && s.monat >= s.krisenRuhe && zufall() < 0.025 * h) {
        const ids = Object.keys(KRISEN), id = ids[Math.floor(zufall() * ids.length)];
        s.krise = { id, phase: 0, naechste: s.monat, offen: true };
        jetzt(KRISEN[id].stufen[0]);
        bericht.krisenbeginn = id;
      }
    }
    if (an.jagd) {
      const schwellen = [30, 60, 90];
      if (s.jagdStufe < 3 && s.faehrte >= schwellen[s.jagdStufe]) { s.jagdStufe += 1; jetzt("jagd" + s.jagdStufe); }
    }
    if (an.familie && !s.folgen.some(f => f.id.startsWith("fam_"))) {
      const alter = s.alter / 12, fa = s.familie;
      if (!fa.partner && s.runde >= 6 && alter < 60 && zufall() < 0.03) jetzt("fam_begegnung");
      else if (fa.partner && fa.kinder < 2 && alter < 48 && zufall() < 0.02) jetzt("fam_kind");
      else if (fa.partner && (s.faehrte >= 50 || s.aufsehen >= 60) && zufall() < 0.04 * h) jetzt("fam_erpressung");
      else if (fa.partner && zufall() < 0.015) jetzt("fam_zeit");
    }
    if (an.versprechen) {
      if (s.angebot && s.monat >= s.angebot.bis) s.angebot = null;
      if (!s.angebot && s.zusagen.length < 2 && s.runde > 3 && zufall() < 0.07 * h) {
        const f = FRAKTIONEN[Math.floor(zufall() * FRAKTIONEN.length)];
        const feld = f.felder[Math.floor(zufall() * f.felder.length)];
        s.angebot = { fraktion: f.id, feld, ziel: Math.min(90, s.werte[feld] + 5), dauer: Math.max(8, s.tempo * 3), bonus: 10, bis: s.monat + Math.max(3, s.tempo * 2) };
        bericht.angebot = true;
      }
    }
    if (an.bilanz) {
      s.geschichte.push(Object.values(s.werte));
      if (s.geschichte.length > 240) s.geschichte = s.geschichte.filter((_, i) => i % 2 === 0);
    }
    if (an.freischalten) bericht.neu = Object.keys(FREI_AB).filter(k => FREI_AB[k] === s.runde + 1);
  }

  /* Besondere Wirkungen einzelner Optionen. */
  function besonderes(s, d, extra, bericht) {
    if (extra.faehrte) s.faehrte = Math.max(0, Math.min(100, s.faehrte + extra.faehrte));
    if (extra.befinden) s.befinden = begrenzen(s.befinden + extra.befinden);
    if (extra.familie === "partner") s.familie.partner = true;
    if (extra.familie === "kind") s.familie.kinder += 1;
    if (extra.familie === "trennung") { s.familie = { partner: false, kinder: 0 }; s.befinden = begrenzen(s.befinden - 20); }
    if (s.krise && KRISEN[s.krise.id].stufen[s.krise.phase] === d.id) {
      s.krise.phase += 1; s.krise.offen = false; s.krise.naechste = s.monat + 3;
      if (s.krise.phase >= KRISEN[s.krise.id].stufen.length) {
        bericht.krisenende = s.krise.id; s.krise = null; s.krisenRuhe = s.monat + 36; s.krisenUeberstanden += 1;
        anwenden(s, { p: 3, g: 3 });
      }
    }
  }

  /* Die größte Veränderung wird zur Schlagzeile. */
  function schlagzeile(delta) {
    const gross = Object.entries(delta).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
    return !gross || Math.abs(gross[1]) < 3 ? "ruhig" : gross[0] + (gross[1] > 0 ? "+" : "-");
  }
  function urteil(s) {
    const mittel = w => (w.w + w.v + w.k + w.z) / 4;
    const unterschied = mittel(s.werte) - mittel(s.anfang || s.werte);
    return unterschied >= 8 ? "segen" : unterschied >= -8 ? "verwalter" : "verhaengnis";
  }
  /* Frei erfundene Schätzung in Millionen Menschen. */
  function preis(s) {
    const p = BEVOELKERUNG[s.land] || 50;
    return s.ende === "buergerkrieg" ? { vertrieben: p * 0.09, armut: p * 0.15 } : { vertrieben: p * 0.01, armut: p * 0.08 };
  }

  DATEN.REGELN = { STUFEN, MECHANIKEN, FREI_AB, FRAKTIONEN, WELT, KRISEN, RICHTLINIEN, WAHLPERIODE, BEVOELKERUNG, vorgabe };
  DATEN.ERW = { ergaenze, beginn, wert, frei, wohlwollen, stimmen, annehmen, setzeRichtlinie, routine, runde, monat, planen, besonderes, schlagzeile, urteil, preis };
})(typeof window !== "undefined" ? window : globalThis);
