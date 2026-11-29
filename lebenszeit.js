/* Lebenszeit, Forschung und Schutz. Preise in Mrd. $, Dauer in Monaten.
   Lebenserwartung: gerundete Richtwerte in Jahren. */
(function (root) {
  const knoten = typeof module !== "undefined" && module.exports;
  if (knoten) require("./privat.js");
  const DATEN = knoten ? require("./daten.js") : root.DATEN;
  const S = root.SPRACHEN || globalThis.SPRACHEN;

  DATEN.STARTALTER = 20;
  const ALTER = { de: 81, us: 79, fr: 83, br: 76, jp: 84, in: 72, gb: 81, it: 84, es: 84, at: 82, ch: 84, ca: 82, mx: 75, za: 66 };
  for (const id in ALTER) DATEN.LAENDER[id].alter = ALTER[id];

  /* Je Gebiet bis zu drei Stufen, jede doppelt so teuer. jahre: zusätzliche Lebenszeit. */
  DATEN.FORSCHUNG = {
    medizin: { preis: 8, dauer: 36, chance: .85, jahre: 3, eff: { v: 8 } },
    altern: { preis: 20, dauer: 60, chance: .6, jahre: 8, eff: {} },
    energie: { preis: 10, dauer: 48, chance: .75, jahre: 0, eff: { w: 12, k: 4 } },
    technik: { preis: 12, dauer: 36, chance: .75, jahre: 0, eff: { w: 14, z: -4 } },
    ernte: { preis: 6, dauer: 30, chance: .8, jahre: 0, eff: { v: 6, z: 5 } }
  };
  DATEN.SCHUTZ = {
    wohnung: { einmal: .05, monat: .001, abwehr: .6 },
    wache: { einmal: .001, monat: .002, abwehr: .6 }
  };

  const TEXTE = {
    de: { tempoFrage: "Wie viel Zeit vergeht je Entscheidung?", tempo1: "Ein Monat", tempo3: "Ein Vierteljahr", tempo12: "Ein Jahr",
      lebenszeit: "Du beginnst mit {a} Jahren. Durchschnittliche Lebenserwartung hier: {e} Jahre. Mit deinem Tod endet der Fluch.",
      alterKopf: "Alter {a}", restKopf: "erwartbar noch etwa {n} Runden", ueberzeit: "du lebst länger als der Durchschnitt", landAlter: "Lebenserwartung {e}", runde: "Nächste Runde",
      forschung: "Forschung", forschungHinweis: "Du bezahlst Labore. Der Erfolg ist nicht sicher, jede Stufe kostet doppelt so viel.", forschungStufe: "Stufe {n} von 3.", chance: "Erfolgsaussicht {c} %, Dauer {n} Monate.", forschtNoch: "Läuft noch {n} Monate.", lebensjahre: "+{n} Lebensjahre",
      forschungNamen: { medizin: "Medizin", altern: "Altersforschung", energie: "Energie", technik: "Künstliche Intelligenz", ernte: "Ernährung und Klima" },
      forschungErfolg: "Durchbruch: {x}", forschungFehl: "Fehlschlag: {x}. Das Geld ist verbraucht.",
      schutzTitel: "Schutz", schutzHinweis: "Erst wenn es kritisch wird (Auffälligkeit ab 40 oder Parlament bis 30). Schützt vor Entdeckung und Anschlägen, nicht vor einer Abstimmung.", schutzNamen: { wohnung: "Sichere Wohnung", wache: "Leibwache" }, schutzEin: "Einrichten", schutzAus: "Aufgeben", schutzWert: "Abwehr {n} %",
      anschlagAbgewehrt: "Jemand wollte dich töten. Dein Schutz hat es verhindert." },
    en: { tempoFrage: "How much time passes per decision?", tempo1: "One month", tempo3: "A quarter", tempo12: "A year",
      lebenszeit: "You start aged {a}. Average life expectancy here: {e} years. The curse ends when you die.",
      alterKopf: "Age {a}", restKopf: "about {n} rounds to be expected", ueberzeit: "you are outliving the average", landAlter: "Life expectancy {e}", runde: "Next round",
      forschung: "Research", forschungHinweis: "You fund laboratories. Success is not certain, each level costs twice as much.", forschungStufe: "Level {n} of 3.", chance: "Chance of success {c}%, takes {n} months.", forschtNoch: "{n} months to go.", lebensjahre: "+{n} years of life",
      forschungNamen: { medizin: "Medicine", altern: "Ageing research", energie: "Energy", technik: "Artificial intelligence", ernte: "Food and climate" },
      forschungErfolg: "Breakthrough: {x}", forschungFehl: "Failure: {x}. The money is spent.",
      schutzTitel: "Protection", schutzHinweis: "Only once things get critical (visibility 40 or more, or parliament at 30 or less). Guards against exposure and attacks, not against a vote.", schutzNamen: { wohnung: "Safe house", wache: "Bodyguards" }, schutzEin: "Set up", schutzAus: "Give up", schutzWert: "Defence {n}%",
      anschlagAbgewehrt: "Someone tried to kill you. Your protection prevented it." },
    fr: { tempoFrage: "Combien de temps passe par décision ?", tempo1: "Un mois", tempo3: "Un trimestre", tempo12: "Un an",
      lebenszeit: "Tu commences à {a} ans. Espérance de vie moyenne ici : {e} ans. La malédiction prend fin à ta mort.",
      alterKopf: "{a} ans", restKopf: "environ {n} tours à prévoir", ueberzeit: "tu dépasses la moyenne", landAlter: "Espérance de vie {e}", runde: "Tour suivant",
      forschung: "Recherche", forschungHinweis: "Tu finances des laboratoires. Le succès n’est pas garanti, chaque niveau coûte le double.", forschungStufe: "Niveau {n} sur 3.", chance: "Chances de succès {c} %, durée {n} mois.", forschtNoch: "Encore {n} mois.", lebensjahre: "+{n} années de vie",
      forschungNamen: { medizin: "Médecine", altern: "Recherche sur le vieillissement", energie: "Énergie", technik: "Intelligence artificielle", ernte: "Alimentation et climat" },
      forschungErfolg: "Percée : {x}", forschungFehl: "Échec : {x}. L’argent est dépensé.",
      schutzTitel: "Protection", schutzHinweis: "Seulement quand cela devient critique (visibilité dès 40 ou parlement à 30 au plus). Protège contre la découverte et les attentats, pas contre un vote.", schutzNamen: { wohnung: "Logement sécurisé", wache: "Gardes du corps" }, schutzEin: "Mettre en place", schutzAus: "Renoncer", schutzWert: "Défense {n} %",
      anschlagAbgewehrt: "On a voulu te tuer. Ta protection l’a empêché." },
    es: { tempoFrage: "¿Cuánto tiempo pasa por decisión?", tempo1: "Un mes", tempo3: "Un trimestre", tempo12: "Un año",
      lebenszeit: "Empiezas con {a} años. Esperanza de vida media aquí: {e} años. La maldición termina cuando mueres.",
      alterKopf: "{a} años", restKopf: "unas {n} rondas previsibles", ueberzeit: "superas la media", landAlter: "Esperanza de vida {e}", runde: "Siguiente ronda",
      forschung: "Investigación", forschungHinweis: "Pagas laboratorios. El éxito no está asegurado y cada nivel cuesta el doble.", forschungStufe: "Nivel {n} de 3.", chance: "Probabilidad de éxito {c} %, dura {n} meses.", forschtNoch: "Quedan {n} meses.", lebensjahre: "+{n} años de vida",
      forschungNamen: { medizin: "Medicina", altern: "Investigación del envejecimiento", energie: "Energía", technik: "Inteligencia artificial", ernte: "Alimentación y clima" },
      forschungErfolg: "Avance: {x}", forschungFehl: "Fracaso: {x}. El dinero se ha gastado.",
      schutzTitel: "Protección", schutzHinweis: "Solo cuando la cosa se pone crítica (visibilidad desde 40 o parlamento en 30 o menos). Protege de ser descubierto y de atentados, no de una votación.", schutzNamen: { wohnung: "Piso seguro", wache: "Escoltas" }, schutzEin: "Activar", schutzAus: "Dejar", schutzWert: "Defensa {n} %",
      anschlagAbgewehrt: "Alguien quiso matarte. Tu protección lo impidió." }
  };
  const ENDEN = {
    de: { tod: ["Lebensende", "Du stirbst {in} im Alter von {alter} Jahren. Mit dir endet der Fluch."], attentat: ["Attentat", "Jemand hat dich {in} gefunden. Du wurdest {alter} Jahre alt."], bilanzAlter: "Alter {a}" },
    en: { tod: ["The end of a life", "You die {in}, aged {alter}. The curse ends with you."], attentat: ["Assassination", "Someone found you {in}. You lived to {alter}."], bilanzAlter: "Age {a}" },
    fr: { tod: ["Fin de vie", "Tu meurs {in} à {alter} ans. La malédiction s’éteint avec toi."], attentat: ["Attentat", "Quelqu’un t’a trouvé {in}. Tu auras vécu {alter} ans."], bilanzAlter: "{a} ans" },
    es: { tod: ["Fin de la vida", "Mueres {in} a los {alter} años. La maldición acaba contigo."], attentat: ["Atentado", "Alguien dio contigo {in}. Viviste {alter} años."], bilanzAlter: "{a} años" }
  };
  for (const c in TEXTE) {
    const ui = S[c].ui;
    Object.assign(ui, TEXTE[c]);
    ui.ende = Object.assign({}, ui.ende, { tod: ENDEN[c].tod, attentat: ENDEN[c].attentat });
    ui.bilanzAlter = ENDEN[c].bilanzAlter;
  }
})(typeof window !== "undefined" ? window : globalThis);
