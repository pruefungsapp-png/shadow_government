/* Figuren, Bürgerbriefe, Gedächtnis, Szenarien und Erfolge. Texte stehen in welt-inhalte.js. */
(function (root) {
  const knoten = typeof module !== "undefined" && module.exports;
  if (knoten) require("./inhalte.js");
  const DATEN = knoten ? require("./daten.js") : root.DATEN;
  const E = DATEN.ERW;

  DATEN.REGELN.MECHANIKEN.push("figuren", "briefe", "gedaechtnis");

  /* Wiederkehrende Personen: Kapitel erscheinen im Abstand von mindestens anderthalb Jahren. */
  DATEN.FIGUREN = {
    nora: { bild: "p_journalistin", name: "Nora Falk", kapitel: ["nora1", "nora2", "nora3"] },
    brandt: { bild: "p_fraktion", name: "Viktor Brandt", kapitel: ["brandt1", "brandt2", "brandt3"] },
    kast: { bild: "p_general", name: "Adrian Kast", kapitel: ["kast1", "kast2", "kast3"] },
    sam: { bild: "p_partner", name: "Sam", kapitel: ["sam1", "sam2", "sam3"], partner: true }
  };

  /* Startlagen. werte werden gesetzt, alter in Jahren. */
  DATEN.SZENARIEN = {
    frei: {},
    bankrott: { werte: { k: 24, w: 34 } },
    pulverfass: { werte: { z: 28, v: 34 } },
    misstrauen: { werte: { p: 32 }, faehrte: 25 },
    wiederaufbau: { werte: { w: 30, v: 32, k: 32, z: 62 } },
    spaet: { alter: 55, geld: 25 }
  };

  const alle = w => Object.values(w).every(v => v >= 70);
  /* p: was über das laufende Spiel hinaus bekannt ist: { laender, urteil } */
  DATEN.ERFOLGE = {
    jahr1: s => s.monat >= 13,
    jahre10: s => s.monat >= 121,
    jahre30: s => s.monat >= 361,
    puenktlich: s => s.monat >= 121 && s.verpasst === 0,
    davongekommen: s => s.verpasst >= 1 && s.ende !== "hinrichtung",
    bluete: s => alle(s.werte),
    krisenfest: s => s.krisenUeberstanden >= 3,
    stifter: s => s.gestiftet >= 100,
    forscher: s => Object.values(s.forschung).reduce((a, f) => a + f.stufe, 0) >= 3,
    familie: s => s.familie.partner && s.familie.kinder >= 2,
    schatten: s => s.monat >= 61 && s.aufsehen === 0 && s.faehrte < 10,
    prunk: s => s.besitz.length >= 4,
    methusalem: s => s.alter >= 90 * 12,
    weltreise: (s, p) => p.laender >= 3,
    segen: (s, p) => !!s.ende && s.monat >= 61 && p.urteil === "segen"
  };
  const neueErfolge = (s, p, bekannt) => Object.keys(DATEN.ERFOLGE).filter(id => !bekannt[id] && DATEN.ERFOLGE[id](s, p));

  const alt = { ergaenze: E.ergaenze, beginn: E.beginn, planen: E.planen, besonderes: E.besonderes };

  E.ergaenze = s => {
    alt.ergaenze(s);
    for (const m of DATEN.REGELN.MECHANIKEN) if (s.regeln.an[m] === undefined) s.regeln.an[m] = true;
    if (!s.figuren) s.figuren = {};
    if (!s.briefe) s.briefe = [];
    return s;
  };
  E.beginn = s => {
    const z = DATEN.SZENARIEN[s.szenario] || {};
    Object.assign(s.werte, z.werte);
    alt.beginn(s);
    if (z.faehrte) s.faehrte = Math.max(s.faehrte, z.faehrte);
    // Alter und Startgeld gelten nur für ein neues Leben, nicht beim Umzug.
    if (z.alter && s.alter === DATEN.STARTALTER * 12) { s.alter = z.alter * 12; s.geld = z.geld; }
  };
  E.besonderes = (s, d, extra, bericht) => {
    alt.besonderes(s, d, extra, bericht);
    if (extra.naehe && d.figur) s.figuren[d.figur].naehe += extra.naehe;
    if (extra.echo && s.regeln.an.gedaechtnis) s.folgen.push({ id: extra.echo[0], monat: s.monat + extra.echo[1] });
  };
  E.planen = (s, zufall, bericht) => {
    alt.planen(s, zufall, bericht);
    if (s.regeln.an.figuren && s.runde >= 4 && !s.folgen.some(f => DATEN.FIGURDOSSIERS.has(f.id))) {
      for (const [id, f] of Object.entries(DATEN.FIGUREN)) {
        if (f.partner && !s.familie.partner) continue;
        const st = s.figuren[id] || { kapitel: 0, naehe: 0, ab: 0 };
        if (st.kapitel < f.kapitel.length && s.monat >= st.ab && zufall() < 0.05) {
          s.folgen.push({ id: f.kapitel[st.kapitel], monat: s.monat });
          s.figuren[id] = { kapitel: st.kapitel + 1, naehe: st.naehe, ab: s.monat + 18 };
          break;
        }
      }
    }
    // Bürger schreiben über das, was gerade am stärksten drückt oder freut.
    if (s.regeln.an.briefe && s.runde > 2 && zufall() < 0.1) {
      const felder = Object.entries(s.werte).sort((a, b) => Math.abs(b[1] - 50) - Math.abs(a[1] - 50));
      const [k, v] = felder[Math.floor(zufall() * 3)];
      const key = k + (v >= 50 ? "+" : "-");
      s.briefe.unshift({ monat: s.monat, key, nr: Math.floor(zufall() * 2) });
      s.briefe = s.briefe.slice(0, 8);
      bericht.brief = s.briefe[0];
    }
  };

  DATEN.WELT = { neueErfolge };
})(typeof window !== "undefined" ? window : globalThis);
