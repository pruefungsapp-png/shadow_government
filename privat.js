/* Privatleben: laufende Ausgaben in vier Stufen und einmalige Käufe. Preise in Mrd. $.
   befinden: Punkte je Stufe. aufsehen: wie sehr die Stufe auffällt (je Monat). */
(function (root) {
  const knoten = typeof module !== "undefined" && module.exports;
  if (knoten) require("./ideen.js");
  const DATEN = knoten ? require("./daten.js") : root.DATEN;
  const S = root.SPRACHEN || globalThis.SPRACHEN;

  const gut = (preise, aufsehen) => ({ preise, befinden: [0, 7, 10, 12.5], aufsehen });
  DATEN.LEBEN = {
    wohnen: gut([.0000012, .000006, .0001, .008], [0, 0, 2, 6]),
    essen: gut([.0000004, .0000015, .00002, .0006], [0, 0, 0, 2]),
    alltag: gut([.0000002, .000001, .000015, .0004], [0, 0, 0, 1]),
    gesundheit: gut([0, .000001, .00004, .002], [0, 0, 0, 1]),
    mobilitaet: gut([.0000002, .0000015, .00008, .015], [0, 0, 1, 7]),
    freizeit: gut([0, .000003, .0003, .02], [0, 0, 2, 6])
  };
  DATEN.KAEUFE = {
    jet: { preis: .09, befinden: 6, aufsehen: 14 },
    villa: { preis: .15, befinden: 7, aufsehen: 9 },
    insel: { preis: .35, befinden: 10, aufsehen: 6 },
    yacht: { preis: .5, befinden: 8, aufsehen: 20 },
    kunst: { preis: 1.2, befinden: 7, aufsehen: 12 },
    verein: { preis: 2.8, befinden: 12, aufsehen: 32 }
  };

  const TEXTE = {
    de: { privat: "Privatleben", privatHinweis: "Niemand weiß, wer du bist. Auffälliger Luxus ändert das. Schutz brauchst du erst, wenn du auffällst.",
      befinden: "Befinden", aufsehen: "Auffälligkeit", proMonatSumme: "Laufende Kosten: {x} je Monat",
      befindenHinweis: "Bis 25: Stress, die Frist läuft schneller und die Regierung leidet. Ab 80: mehr Zeit.", aufsehenHinweis: "Ab 40 kann dir jemand auf die Spur kommen.",
      stufen: ["Sparsam", "Normal", "Gehoben", "Luxus"],
      gueter: { wohnen: "Wohnen", essen: "Essen und Trinken", alltag: "Verbrauchsgüter", gesundheit: "Gesundheit", mobilitaet: "Mobilität", freizeit: "Freizeit und Reisen" },
      kaeufe: "Einmal etwas leisten", gekauft: "Gehört dir", kaufWirkung: "Befinden +{b}, Auffälligkeit +{a}",
      kaufNamen: { jet: "Privatjet", villa: "Villa am See", insel: "Eigene Insel", yacht: "Jacht", kunst: "Kunstsammlung", verein: "Fußballverein" },
      entdeckt: "Jemand ist dir auf die Spur gekommen. Im Parlament weiß man jetzt mehr über dich.", abgewehrt: "Jemand war dir auf der Spur. Dein Schutz hat ihn rechtzeitig abgelenkt." },
    en: { privat: "Private life", privatHinweis: "Nobody knows who you are. Conspicuous luxury changes that. You only need protection once you stand out.",
      befinden: "Wellbeing", aufsehen: "Visibility", proMonatSumme: "Running costs: {x} a month",
      befindenHinweis: "At 25 or less: stress, the deadline runs faster and the government suffers. From 80: more time.", aufsehenHinweis: "From 40 on someone may pick up your trail.",
      stufen: ["Frugal", "Normal", "Upscale", "Luxury"],
      gueter: { wohnen: "Housing", essen: "Food and drink", alltag: "Consumer goods", gesundheit: "Health", mobilitaet: "Transport", freizeit: "Leisure and travel" },
      kaeufe: "Treat yourself once", gekauft: "Yours", kaufWirkung: "Wellbeing +{b}, visibility +{a}",
      kaufNamen: { jet: "Private jet", villa: "Lakeside villa", insel: "Private island", yacht: "Yacht", kunst: "Art collection", verein: "Football club" },
      entdeckt: "Someone has picked up your trail. Parliament now knows more about you.", abgewehrt: "Someone was on your trail. Your protection led them astray in time." },
    fr: { privat: "Vie privée", privatHinweis: "Personne ne sait qui tu es. Un luxe voyant change la donne. La protection ne sert que si tu te fais remarquer.",
      befinden: "Bien-être", aufsehen: "Visibilité", proMonatSumme: "Dépenses courantes : {x} par mois",
      befindenHinweis: "À 25 ou moins : stress, le délai file plus vite et le gouvernement en pâtit. Dès 80 : plus de temps.", aufsehenHinweis: "Dès 40, quelqu’un peut remonter jusqu’à toi.",
      stufen: ["Sobre", "Normal", "Aisé", "Luxe"],
      gueter: { wohnen: "Logement", essen: "Nourriture et boissons", alltag: "Produits courants", gesundheit: "Santé", mobilitaet: "Déplacements", freizeit: "Loisirs et voyages" },
      kaeufe: "S’offrir quelque chose", gekauft: "À toi", kaufWirkung: "Bien-être +{b}, visibilité +{a}",
      kaufNamen: { jet: "Jet privé", villa: "Villa au bord du lac", insel: "Île privée", yacht: "Yacht", kunst: "Collection d’art", verein: "Club de football" },
      entdeckt: "Quelqu’un a retrouvé ta trace. Le parlement en sait désormais plus sur toi.", abgewehrt: "On suivait ta trace. Ta protection a détourné le curieux à temps." },
    es: { privat: "Vida privada", privatHinweis: "Nadie sabe quién eres. El lujo llamativo lo cambia. Solo necesitas protección si llamas la atención.",
      befinden: "Bienestar", aufsehen: "Visibilidad", proMonatSumme: "Gastos corrientes: {x} al mes",
      befindenHinweis: "Con 25 o menos: estrés, el plazo corre más y el gobierno sufre. Desde 80: más tiempo.", aufsehenHinweis: "A partir de 40 alguien puede dar con tu rastro.",
      stufen: ["Austero", "Normal", "Acomodado", "Lujo"],
      gueter: { wohnen: "Vivienda", essen: "Comida y bebida", alltag: "Bienes de consumo", gesundheit: "Salud", mobilitaet: "Transporte", freizeit: "Ocio y viajes" },
      kaeufe: "Darte un capricho", gekauft: "Es tuyo", kaufWirkung: "Bienestar +{b}, visibilidad +{a}",
      kaufNamen: { jet: "Avión privado", villa: "Villa junto al lago", insel: "Isla propia", yacht: "Yate", kunst: "Colección de arte", verein: "Club de fútbol" },
      entdeckt: "Alguien ha dado con tu rastro. En el parlamento ya saben más de ti.", abgewehrt: "Te seguían el rastro. Tu protección lo despistó a tiempo." }
  };
  for (const c in TEXTE) Object.assign(S[c].ui, TEXTE[c]);
})(typeof window !== "undefined" ? window : globalThis);
