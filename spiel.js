/* Spielregeln ohne Oberfläche. Der Zustand ist reines JSON und lässt sich speichern.
   s.monat zählt die Monate im Land, s.alter das Lebensalter in Monaten, s.runde die Entscheidungen. */
(function (root) {
  const DATEN = typeof module !== "undefined" && module.exports ? require("./daten.js") : root.DATEN;
  const { LAENDER, AKTIONEN, DOSSIERS, WERTE, TOENE } = DATEN;
  const EINKOMMEN = 1; // Mrd. $ pro Monat
  const begrenzen = x => Math.max(0, Math.min(100, Math.round(x)));
  const rund = x => Math.round(x * 1e8) / 1e8; // genau bis 10 $
  const finde = id => DOSSIERS.find(d => d.id === id);
  const ENDGUELTIG = ["hinrichtung", "tod", "attentat"];
  const E = () => DATEN.ERW; // zuschaltbare Mechaniken aus regeln.js

  /* person: was beim Landeswechsel mitkommt (Alter, Lebenszeit, Vermögen, Lebensstil, Forschung). */
  function neuesSpiel(landId, zufall = Math.random, ton = "realistisch", { tempo = 1, person = null, regeln = null, szenario = "frei" } = {}) {
    const mindestens = LAENDER[landId].alter * 12;
    const ich = person ? JSON.parse(JSON.stringify(person)) : {
      alter: DATEN.STARTALTER * 12,
      // Natürliche Lebenszeit: mindestens der Landesdurchschnitt, mit Glück bis zu zwölf Jahre mehr.
      grund: mindestens + Math.floor(zufall() * 145), bonus: 0, zehrung: 0,
      geld: EINKOMMEN,
      leben: Object.fromEntries(Object.keys(DATEN.LEBEN).map(k => [k, 1])),
      befinden: 60, aufsehen: 0, besitz: [], forschung: {}
    };
    ich.grund = Math.max(ich.grund, mindestens);
    const s = Object.assign(ich, {
      land: landId, ton, tempo, monat: 1, runde: 1,
      werte: Object.assign({}, LAENDER[landId].start),
      sperren: {}, netz: false, verpasst: 0, berater: [], projekte: {}, schutz: {},
      folgen: [], zuletzt: {}, letzte: null, dossier: null, chronik: [], ende: null
    });
    if (regeln) s.regeln = JSON.parse(JSON.stringify(regeln));
    s.szenario = szenario;
    E().ergaenze(s);
    E().beginn(s);
    // Schuld am Zusammenbruch des letzten Landes wiegt nach.
    if (s.schuld) { s.befinden = begrenzen(s.befinden - 25); delete s.schuld; }
    s.dossier = waehleDossier(s, zufall);
    return s;
  }
  const PERSOENLICH = ["alter", "grund", "bonus", "zehrung", "geld", "leben", "befinden", "aufsehen", "besitz", "forschung", "familie", "faehrte", "gestiftet", "schuld", "figuren"];
  const person = s => {
    const p = Object.fromEntries(PERSOENLICH.map(k => [k, s[k]]).filter(x => x[1] !== undefined));
    if (s.regeln.an.ausstieg && (s.ende === "buergerkrieg" || s.ende === "kollaps")) p.schuld = true;
    if (p.faehrte) p.faehrte = p.faehrte / 2; // Im neuen Land kennt dich noch fast niemand.
    return p;
  };

  const lebensende = s => s.grund + s.bonus - s.zehrung;
  /* Was man selbst absehen kann: der Durchschnitt samt Forschung und Raubbau, ohne das Glück. */
  const erwartung = s => LAENDER[s.land].alter * 12 + s.bonus - s.zehrung;
  const restRunden = s => Math.max(0, Math.ceil((erwartung(s) - s.alter) / s.tempo));

  function waehleDossier(s, zufall = Math.random) {
    const faellig = s.folgen.findIndex(f => f.monat <= s.monat);
    if (faellig >= 0) return s.folgen.splice(faellig, 1)[0].id;
    const passend = DOSSIERS.filter(d =>
      !d.nurFolge && (!d.land || d.land === s.land) && (!d.wenn || d.wenn(s.werte, s)));
    let frei = passend.filter(d => !(d.id in s.zuletzt) || s.runde - s.zuletzt[d.id] > 14);
    if (!frei.length) frei = passend;
    // Landestypische Dossiers kommen häufiger vor.
    const topf = frei.flatMap(d => (d.land ? [d, d, d] : [d]));
    return topf[Math.floor(zufall() * topf.length)].id;
  }

  function anwenden(s, eff) {
    for (const key in eff) s.werte[key] = begrenzen(s.werte[key] + eff[key]);
  }
  function pruefeEnde(s) {
    if (s.werte.z <= 0) s.ende = "buergerkrieg";
    else if (s.werte.g <= 0) s.ende = "kollaps";
    return s.ende;
  }
  const bezahlbar = (s, betrag) => s.geld + 1e-9 >= betrag;
  const zahle = (s, betrag) => (s.geld = rund(Math.max(0, s.geld - betrag)));

  /* ---------- Deine Milliarden ---------- */
  const aktionMoeglich = (s, a) => !s.ende && bezahlbar(s, a.preis) && (s.sperren[a.id] || 0) <= s.monat;
  function aktion(s, id) {
    const a = AKTIONEN.find(x => x.id === id);
    if (!a || !aktionMoeglich(s, a)) return false;
    zahle(s, a.preis);
    s.sperren[a.id] = s.monat + a.sperre;
    if (a.id === "netz") s.netz = true; else s.gestiftet = rund(s.gestiftet + a.preis);
    anwenden(s, a.eff);
    return true;
  }
  const lotterieMoeglich = s => !s.ende && s.geld >= 2 && (s.sperren.lotterie || 0) <= s.monat;
  function lotterie(s) {
    if (!lotterieMoeglich(s)) return false;
    const n = Math.min(12, s.geld);
    zahle(s, n);
    s.gestiftet = rund(s.gestiftet + n);
    s.sperren.lotterie = s.monat + 6;
    anwenden(s, { v: Math.round(n * 1.2), z: Math.round(n * 0.8) });
    return true;
  }

  /* ---------- Berater ---------- */
  /* Wirkung einer Option samt Vertrauensbonus für privates Geld und Schutz durch Berater. */
  function effekte(s, d, index) {
    const [, , eff, extra = {}] = d.optionen[index];
    const e = Object.assign({}, eff);
    const harte = E().wert(s, "verluste");
    for (const k in e) if (e[k] < 0) e[k] = -Math.round(-e[k] * harte);
    if (extra.privat) { e.v = (e.v || 0) + 1; e.p = (e.p || 0) + 2; }
    for (const id of s.berater)
      for (const k of DATEN.BERATER[id].felder) if (e[k] < 0) e[k] = -Math.round(-e[k] * 0.67);
    return e;
  }
  function rat(s, d, id) {
    const felder = DATEN.BERATER[id].felder;
    const punkte = d.optionen.map((o, i) => felder.reduce((a, k) => a + (effekte(s, d, i)[k] || 0), 0));
    return punkte.indexOf(Math.max(...punkte));
  }
  function berater(s, id) {
    const i = s.berater.indexOf(id);
    if (i >= 0) s.berater.splice(i, 1);
    else if (!s.ende && bezahlbar(s, DATEN.BERATER[id].gehalt)) { zahle(s, DATEN.BERATER[id].gehalt); s.berater.push(id); }
    else return false;
    return true;
  }

  /* ---------- Großprojekte, Erlasse, Rücknahme ---------- */
  const projektMoeglich = (s, id) => !s.ende && !s.projekte[id] && bezahlbar(s, DATEN.PROJEKTE[id].preis);
  function projekt(s, id) {
    if (!projektMoeglich(s, id)) return false;
    const p = DATEN.PROJEKTE[id];
    zahle(s, p.preis);
    s.gestiftet = rund(s.gestiftet + p.preis);
    s.projekte[id] = { fertig: s.monat + p.dauer, geliefert: false };
    anwenden(s, p.sofort);
    pruefeEnde(s);
    return true;
  }
  function erlassWirkung(s, id) {
    const m = LAENDER[s.land].macht || 1;
    return Object.fromEntries(Object.entries(DATEN.ERLASSE[id]).map(([k, n]) => [k, Math.round(n * m)]));
  }
  function erlass(s, id) {
    if (s.ende || (s.erlassAb || 0) > s.monat) return false;
    anwenden(s, erlassWirkung(s, id));
    s.erlassAb = s.monat + 4;
    pruefeEnde(s);
    return true;
  }
  const ruecknahmeMoeglich = s => !s.ende && !!s.letzte && (s.ruecknahmeAb || 0) <= s.monat;
  function ruecknahme(s) {
    if (!ruecknahmeMoeglich(s)) return false;
    const l = s.letzte;
    anwenden(s, Object.fromEntries(Object.entries(l.delta).map(([k, n]) => [k, -n])));
    anwenden(s, { g: -5, p: -4 });
    if (l.folge) s.folgen = s.folgen.filter(f => !(f.id === l.folge.id && f.monat === l.folge.monat));
    s.chronik.unshift({ monat: s.monat, id: l.id, wahl: -2 });
    s.letzte = null;
    s.ruecknahmeAb = s.monat + 6;
    pruefeEnde(s);
    return true;
  }

  /* ---------- Forschung ---------- */
  const forschungPreis = (s, id) => DATEN.FORSCHUNG[id].preis * Math.pow(2, (s.forschung[id] || {}).stufe || 0);
  function forschungMoeglich(s, id) {
    const f = s.forschung[id] || { stufe: 0 };
    return !s.ende && !f.fertig && f.stufe < 3 && bezahlbar(s, forschungPreis(s, id));
  }
  function forschen(s, id) {
    if (!forschungMoeglich(s, id)) return false;
    s.gestiftet = rund(s.gestiftet + forschungPreis(s, id));
    zahle(s, forschungPreis(s, id));
    const f = s.forschung[id] || { stufe: 0 };
    s.forschung[id] = { stufe: f.stufe, fertig: s.alter + DATEN.FORSCHUNG[id].dauer };
    return true;
  }

  /* ---------- Privatleben und Schutz ---------- */
  const schutzKosten = s => Object.keys(s.schutz).reduce((a, k) => a + (s.schutz[k] ? DATEN.SCHUTZ[k].monat : 0), 0);
  const kostenProMonat = s => Object.entries(s.leben).reduce((a, [k, i]) => a + DATEN.LEBEN[k].preise[i], schutzKosten(s));
  /* Kritisch wird es, wenn man auffällt oder das Parlament sich abwendet. */
  const kritisch = s => s.aufsehen >= 40 || s.werte.p <= 30;
  const abwehr = s => 1 - Object.keys(s.schutz).reduce((a, k) => a * (s.schutz[k] ? 1 - DATEN.SCHUTZ[k].abwehr : 1), 1);
  const schutzMoeglich = (s, id) => !s.ende && (!!s.schutz[id] || (kritisch(s) && bezahlbar(s, DATEN.SCHUTZ[id].einmal)));
  function schutz(s, id) {
    if (!schutzMoeglich(s, id)) return false;
    if (!s.schutz[id]) zahle(s, DATEN.SCHUTZ[id].einmal);
    s.schutz[id] = !s.schutz[id];
    return true;
  }
  function stufe(s, gut, i) {
    if (s.ende || !DATEN.LEBEN[gut] || !(i >= 0 && i <= 3)) return false;
    s.leben[gut] = i;
    return true;
  }
  const kaufMoeglich = (s, id) => !s.ende && !s.besitz.includes(id) && bezahlbar(s, DATEN.KAEUFE[id].preis);
  function kaufen(s, id) {
    if (!kaufMoeglich(s, id)) return false;
    const k = DATEN.KAEUFE[id];
    zahle(s, k.preis);
    s.besitz.push(id);
    s.befinden = begrenzen(s.befinden + k.befinden);
    s.aufsehen = begrenzen(s.aufsehen + k.aufsehen);
    return true;
  }

  /* ---------- Ein Monat vergeht ---------- */
  function monatVergeht(s, zufall, bericht) {
    s.monat += 1;
    s.alter += 1;
    s.geld = rund(s.geld + EINKOMMEN);

    // Wer sein Leben nicht bezahlen kann, lebt wieder bescheiden.
    if (kostenProMonat(s) > s.geld) {
      for (const k in s.leben) s.leben[k] = Math.min(s.leben[k], 1);
      s.schutz = {};
    }
    const summe = feld => Object.entries(s.leben).reduce((a, [k, i]) => a + DATEN.LEBEN[k][feld][i], 0);
    const ziel = 18 + summe("befinden") + Math.min(15, s.besitz.length * 4);
    s.befinden = begrenzen(s.befinden + (ziel - s.befinden) / 3);
    s.aufsehen = begrenzen(s.aufsehen + summe("aufsehen") - 3);
    zahle(s, kostenProMonat(s));

    // Raubbau kostet Lebenszeit, gute Versorgung schenkt etwas dazu.
    const raubbau = (s.leben.gesundheit === 0 ? 0.25 : 0) + (s.leben.essen === 0 ? 0.1 : 0) + (s.befinden <= 25 ? 0.3 : 0);
    s.zehrung = rund(s.zehrung + raubbau);
    if (raubbau === 0) s.bonus = rund(s.bonus + [0, 0, 0.03, 0.08][s.leben.gesundheit]);

    s.berater = s.berater.filter(id => {
      const lohn = DATEN.BERATER[id].gehalt;
      if (!bezahlbar(s, lohn)) return false;
      zahle(s, lohn);
      return true;
    });
    for (const [id, p] of Object.entries(s.projekte))
      if (!p.geliefert && s.monat >= p.fertig) { p.geliefert = true; anwenden(s, DATEN.PROJEKTE[id].ertrag); bericht.fertig.push(id); }
    for (const [id, f] of Object.entries(s.forschung))
      if (f.fertig && s.alter >= f.fertig) {
        const d = DATEN.FORSCHUNG[id], erfolg = zufall() < d.chance;
        f.fertig = null;
        if (erfolg) { f.stufe += 1; anwenden(s, d.eff); s.bonus += d.jahre * 12; }
        bericht.forschung.push({ id, erfolg });
      }

    if (s.aufsehen >= 40 && zufall() < (s.aufsehen - 30) / 400) {
      if (zufall() < abwehr(s)) bericht.spur = "abgewehrt";
      else { bericht.spur = "entdeckt"; anwenden(s, { p: -5, z: -2 }); }
    }
    if (s.aufsehen >= 70 && zufall() < (s.aufsehen - 60) / 3000) {
      if (zufall() < abwehr(s)) bericht.spur = "anschlagAbgewehrt";
      else s.ende = "attentat";
    }
    if (!s.ende) E().monat(s, zufall, bericht);
    if (!s.ende && s.alter >= lebensende(s)) s.ende = "tod";
    if (!s.ende) pruefeEnde(s);
  }

  /* Laufende Wechselwirkungen am Rundenende. */
  function drift(werte) {
    const e = {};
    const plus = (k, n) => (e[k] = (e[k] || 0) + n);
    if (werte.w >= 62) plus("k", 2);
    if (werte.w <= 38) { plus("k", -2); plus("v", -1); }
    if (werte.w <= 22) plus("v", -2);
    if (werte.v <= 32) { plus("z", -2); plus("g", -2); }
    if (werte.v >= 66) { plus("g", 1); plus("z", 1); }
    if (werte.k <= 18) { plus("g", -3); plus("w", -1); }
    if (werte.z <= 25) { plus("w", -2); plus("g", -1); }
    // Die Zeit heilt ein wenig, aber nur im Mittelfeld.
    for (const k of ["w", "v", "k"]) if (werte[k] > 22 && werte[k] < 45) plus(k, 1);
    return e;
  }

  function einBeschluss(s, index, zufall) {
    const d = finde(s.dossier);
    const opt = d.optionen[index];
    if (!opt) return null;
    const extra = opt[3] || {};
    if (extra.privat && !bezahlbar(s, extra.privat)) return null;
    const vorher = Object.assign({}, s.werte);
    const eff = effekte(s, d, index);
    if (extra.privat) { zahle(s, extra.privat); s.gestiftet = rund(s.gestiftet + extra.privat); }
    anwenden(s, eff);
    const folge = extra.folge ? { id: extra.folge[0], monat: s.monat + extra.folge[1] } : null;
    if (folge) s.folgen.push(folge);
    // Für eine spätere Rücknahme: was dieser Beschluss tatsächlich bewegt hat.
    s.letzte = { id: d.id, folge, delta: Object.fromEntries(Object.keys(WERTE).map(k => [k, s.werte[k] - vorher[k]]).filter(x => x[1])) };
    s.chronik.unshift({ monat: s.monat, id: d.id, wahl: index });
    return abschluss(s, d, vorher, index, eff, extra, zufall);
  }

  /* Dein Beschluss, danach erledigen die Richtlinien die Routinefälle (höchstens sechs am Stück). */
  function entscheide(s, index, zufall = Math.random) {
    if (s.ende) return null;
    E().ergaenze(s);
    const vorher = Object.assign({}, s.werte);
    const r = einBeschluss(s, index, zufall);
    return r && richtlinienLauf(s, r, vorher, zufall);
  }
  function richtlinienLauf(s, r, vorher, zufall) {
    r.auto = [];
    while (!s.ende && r.auto.length < 6) {
      const i = E().routine(s, finde(s.dossier), effekte);
      if (i === null) break;
      const letzte = s.letzte;
      const n = einBeschluss(s, i, zufall);
      s.letzte = letzte; // Zurücknehmen lässt sich nur, was du selbst entschieden hast.
      s.chronik[0].auto = true;
      r.auto.push({ id: n.dossier.id, wahl: i });
      for (const k of ["fertig", "forschung", "zusagen", "neu"]) r[k] = r[k].concat(n[k]);
      for (const k of ["spur", "welt", "enttarnt", "krisenbeginn", "krisenende", "angebot", "brief"])
        if (n[k] !== undefined && n[k] !== null) r[k] = n[k];
      if (n.wahlen) r.wahlen = true;
    }
    r.ende = s.ende;
    r.delta = unterschied(vorher, s.werte);
    r.schlagzeile = E().schlagzeile(r.delta);
    return r;
  }
  const unterschied = (a, b) => Object.fromEntries(Object.keys(WERTE).map(k => [k, b[k] - a[k]]).filter(x => x[1]));

  /* Frist verstrichen: Das Parlament stimmt über deine Hinrichtung ab. */
  function verpasse(s, zufall = Math.random) {
    if (s.ende) return null;
    E().ergaenze(s);
    const d = finde(s.dossier);
    const vorher = Object.assign({}, s.werte);
    s.verpasst += 1;
    const sitze = LAENDER[s.land].sitze;
    const streuung = (zufall() - 0.5) * 0.14;
    const zuschlag = TOENE[s.ton].haerte + E().wert(s, "abstimmung") + 0.1 * (s.verpasst - 1) + streuung;
    const ja = E().stimmen(s, sitze, p => Math.max(0.03, Math.min(0.97, 0.83 - p * 0.0072 + zuschlag)));
    const abstimmung = { ja, nein: sitze - ja, sitze, hingerichtet: ja > sitze / 2 };
    s.chronik.unshift({ monat: s.monat, id: d.id, wahl: -1 });
    if (abstimmung.hingerichtet) {
      s.ende = "hinrichtung";
      return { dossier: d, abstimmung, delta: {}, ende: s.ende };
    }
    s.letzte = null;
    const strafe = { g: -8, v: -4, z: -3, p: -6 };
    anwenden(s, strafe);
    const r = abschluss(s, d, vorher, -1, strafe, {}, zufall);
    r.auto = [];
    r.schlagzeile = E().schlagzeile(r.delta);
    r.abstimmung = abstimmung;
    return r;
  }

  function abschluss(s, d, vorher, wahl, eff, extra, zufall) {
    s.zuletzt[d.id] = s.runde;
    const bericht = { fertig: [], forschung: [], zusagen: [], neu: [], spur: null };
    E().besonderes(s, d, extra, bericht);
    const ton = TOENE[s.ton];
    let vorfall = null;
    if (ton.chance && zufall() < ton.chance) {
      vorfall = Math.floor(zufall() * ton.vorfaelle.length);
      anwenden(s, ton.vorfaelle[vorfall]);
    }
    if (ton.schwund && s.runde % ton.schwund === 0) anwenden(s, { p: -2 });
    E().runde(s, eff, zufall, bericht);
    anwenden(s, drift(s.werte));
    // Regierungen nutzen sich ab, nach einigen Jahren etwas schneller.
    const abnutzung = E().wert(s, "abnutzung");
    const takt = [6, 3, 2][s.regeln.stufen.abnutzung];
    // Auf "schnell" kommt der doppelte Verschleiß erst später.
    if (abnutzung >= 0 && s.runde % takt === 0) anwenden(s, { g: s.runde > (abnutzung > 1 ? 90 : 60) && abnutzung > 0 ? -2 : -1 });
    if (s.befinden <= 25) anwenden(s, { g: -1 });

    if (!pruefeEnde(s))
      for (let i = 0; i < s.tempo && !s.ende; i++) monatVergeht(s, zufall, bericht);
    if (!s.ende) {
      E().planen(s, zufall, bericht);
      s.runde += 1;
      s.netz = false;
      s.dossier = waehleDossier(s, zufall);
    }
    return Object.assign({ dossier: d, wahl, vorfall, delta: unterschied(vorher, s.werte), ende: s.ende }, bericht);
  }

  const annehmen = s => E().annehmen(s);
  const API = { annehmen, EINKOMMEN, ENDGUELTIG, neuesSpiel, person, lebensende, erwartung, restRunden, entscheide, verpasse, aktion, aktionMoeglich,
    lotterie, lotterieMoeglich, effekte, rat, berater, projekt, projektMoeglich, erlass, erlassWirkung, ruecknahme, ruecknahmeMoeglich,
    forschen, forschungMoeglich, forschungPreis, schutz, schutzMoeglich, kritisch, abwehr, stufe, kaufen, kaufMoeglich, kostenProMonat, finde, drift };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.SPIEL = API;
})(typeof window !== "undefined" ? window : globalThis);
