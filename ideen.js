/* Erweiterungen nach Ideen aus der Diskussion zur Prämisse:
   Berater, Großprojekte, Lotterie, eigene Erlasse mit Machtfülle, Rücknahme von Beschlüssen und neue Dossiers. */
(function (root) {
  const knoten = typeof module !== "undefined" && module.exports;
  if (knoten) require("./mehr-laender.js");
  const DATEN = knoten ? require("./daten.js") : root.DATEN;
  const S = root.SPRACHEN || globalThis.SPRACHEN;

  /* Wie weit trägt ein eigener Erlass? */
  const MACHT = { de: .8, us: .6, fr: 1.2, br: .9, jp: .9, in: 1, gb: 1.1, it: .7, es: .8, at: .8, ch: .5, ca: 1, mx: 1.1, za: .9 };
  for (const id in MACHT) DATEN.LAENDER[id].macht = MACHT[id];

  /* Berater mildern Verluste in ihrem Gebiet und geben Rat. Gehalt in Mrd. $ je Monat. */
  DATEN.BERATER = { oekonomie: { felder: ["w", "k"], gehalt: .4 }, gesellschaft: { felder: ["v", "z"], gehalt: .4 }, strategie: { felder: ["g", "p"], gehalt: .4 } };
  /* Großprojekte: Gesetz durchs Parlament (sofort), Bau aus deinem Geld, Ertrag nach der Bauzeit. */
  DATEN.PROJEKTE = {
    kern: { preis: 9, dauer: 18, sofort: { p: -5, z: -3 }, ertrag: { w: 16, k: 8 } },
    erneuerbar: { preis: 7, dauer: 10, sofort: { p: -4 }, ertrag: { w: 8, v: 6, k: 3 } },
    netze: { preis: 5, dauer: 12, sofort: { p: -3 }, ertrag: { w: 9, z: 5 } }
  };
  DATEN.ERLASSE = { umverteilen: { v: 7, z: 6, k: -10 }, vertraute: { g: 8, p: 8, z: -8 }, bauen: { w: 8, k: -8, p: -4 } };

  function neuesDossier(id, bild, optionen, t, extra = {}) {
    const [titel, text, wahlen] = t.de;
    DATEN.DOSSIERS.push(Object.assign({ id, bild, titel, text, optionen: wahlen.map(([w, f], i) => [w, f].concat(optionen[i])) }, extra));
    for (const c of ["en", "fr", "es"]) S[c].dossiers[id] = t[c];
    for (const c in t.satire) { S[c].ton.satire[id] = t.satire[c]; S[c].ton.thriller[id] = t.thriller[c]; }
  }

  neuesDossier("energiezukunft", "land", [
    [{ w: 3, k: -9, p: 2, z: -3 }, { folge: ["energieertrag", 14] }],
    [{ v: 4, k: -7, z: 1 }, { folge: ["energieertrag", 8] }],
    [{ w: -4, k: 3, g: -2 }]
  ], {
    de: ["Woher kommt der Strom von morgen?", "Alte Kraftwerke gehen bald vom Netz. Kernkraft liefert verlässlich, braucht aber Jahre. Wind und Sonne sind sauberer und schneller, verlangen aber Netze und Speicher.", [["Kernkraft beschleunigen", "Die Genehmigungen laufen. Der Ertrag lässt auf sich warten."], ["Wind, Sonne und Speicher ausbauen", "Die ersten Anlagen entstehen rasch."], ["Entscheidung vertagen", "Investoren warten ab."]]],
    en: ["Where will tomorrow's power come from?", "Old power stations are nearing the end. Nuclear is reliable but takes years. Wind and solar are cleaner and quicker but need grids and storage.", [["Fast-track nuclear", "Permits are moving. The payoff will take a while."], ["Build wind, solar and storage", "The first plants go up quickly."], ["Postpone the decision", "Investors wait."]]],
    fr: ["D’où viendra le courant de demain ?", "Les vieilles centrales arrivent en fin de vie. Le nucléaire est fiable mais long à bâtir. L’éolien et le solaire sont plus propres et rapides mais exigent réseaux et stockage.", [["Accélérer le nucléaire", "Les autorisations avancent. Le bénéfice attendra."], ["Développer éolien, solaire et stockage", "Les premières installations surgissent vite."], ["Reporter la décision", "Les investisseurs patientent."]]],
    es: ["¿De dónde vendrá la luz de mañana?", "Las viejas centrales se acercan a su fin. La nuclear es fiable pero tarda años. Eólica y solar son más limpias y rápidas, pero exigen redes y almacenamiento.", [["Acelerar la nuclear", "Los permisos avanzan. El beneficio tardará."], ["Impulsar eólica, solar y baterías", "Las primeras plantas se levantan pronto."], ["Aplazar la decisión", "Los inversores esperan."]]],
    satire: { de: ["Steckdosenfrage", "Alle wollen Strom. Niemand will, dass er in Sichtweite entsteht."], en: ["The socket question", "Everyone wants power. Nobody wants it made within sight."], fr: ["La question de la prise", "Tous veulent du courant. Nul ne veut le voir produire de sa fenêtre."], es: ["La cuestión del enchufe", "Todos quieren luz. Nadie quiere ver dónde se produce."] },
    thriller: { de: ["Das Energiekartell", "Wer den Zuschlag bekommt, kontrolliert das Land auf Jahrzehnte. Die Bieter wissen das."], en: ["The energy cartel", "Whoever wins the contract controls the country for decades. The bidders know it."], fr: ["Le cartel de l’énergie", "Qui remporte le marché tient le pays pour des décennies. Les candidats le savent."], es: ["El cártel energético", "Quien gane el contrato controlará el país durante décadas. Los aspirantes lo saben."] }
  });
  neuesDossier("energieertrag", "land", [[{ w: 9, k: 3 }], [{ v: 6, w: 4 }]], {
    de: ["Die neuen Anlagen liefern", "Deine Energieentscheidung zahlt sich aus. Wem soll der Gewinn nützen?", [["Industrie günstig versorgen", "Die Auftragsbücher füllen sich."], ["Strompreise für Haushalte senken", "Das spürt jeder."]]],
    en: ["The new plants deliver", "Your energy decision pays off. Who should benefit?", [["Cheap power for industry", "Order books fill up."], ["Cut household bills", "Everyone feels it."]]],
    fr: ["Les nouvelles installations produisent", "Ton choix énergétique porte ses fruits. À qui doit-il profiter ?", [["Courant bon marché pour l’industrie", "Les carnets de commandes se remplissent."], ["Baisser la facture des ménages", "Chacun le ressent."]]],
    es: ["Las nuevas plantas rinden", "Tu decisión energética da frutos. ¿A quién debe beneficiar?", [["Luz barata para la industria", "Se llenan las carteras de pedidos."], ["Bajar la factura a los hogares", "Todos lo notan."]]],
    satire: { de: ["Strom! Aus der Wand!", "Etwas Staatliches ist fertig geworden. Fachleute sind ratlos."], en: ["Power! From the wall!", "A public project got finished. Experts are baffled."], fr: ["Du courant ! Dans la prise !", "Un chantier public est terminé. Les experts sont déconcertés."], es: ["¡Luz! ¡Del enchufe!", "Una obra pública se ha terminado. Los expertos no se lo explican."] },
    thriller: { de: ["Streit um die Beute", "Kaum fließt der Strom, melden sich alle, die ihren Anteil erwarten."], en: ["Fight over the spoils", "As soon as the power flows, everyone expecting a cut shows up."], fr: ["La lutte pour le butin", "À peine le courant passe-t-il que tous réclament leur part."], es: ["La pelea por el botín", "En cuanto fluye la corriente aparecen todos los que esperan su parte."] }
  }, { nurFolge: true });
  neuesDossier("wortlaut", "sicherheit", [[{ g: 3, v: -2, k: -3 }], [{ g: -4, p: 4, v: 2 }], [{ k: -2, z: 3 }, { privat: 2 }]], {
    de: ["Man nimmt dich beim Wort", "Eine beiläufige Bemerkung von dir wurde Buchstabe für Buchstabe zur Anordnung. Jetzt stehen Behörden still.", [["Dabei bleiben", "Niemand soll glauben, dass du schwankst."], ["Klarstellen und zurückrudern", "Das Parlament schätzt die Einsicht, das Kabinett weniger."], ["Den Schaden selbst bezahlen", "Die Sache verschwindet geräuschlos."]]],
    en: ["Taken at your word", "A passing remark of yours was turned into an order, letter by letter. Now whole agencies stand still.", [["Stick with it", "Nobody should think you waver."], ["Clarify and backtrack", "Parliament appreciates it, the cabinet less so."], ["Pay for the damage yourself", "The matter vanishes quietly."]]],
    fr: ["On te prend au mot", "Une remarque en l’air est devenue un ordre appliqué à la lettre. Des administrations sont à l’arrêt.", [["Maintenir", "Que nul ne te croie hésitant."], ["Préciser et reculer", "Le parlement apprécie, le gouvernement moins."], ["Payer toi-même les dégâts", "L’affaire disparaît sans bruit."]]],
    es: ["Al pie de la letra", "Un comentario tuyo de pasada se convirtió en orden, palabra por palabra. Hay organismos paralizados.", [["Mantenerlo", "Que nadie piense que dudas."], ["Aclarar y recular", "El parlamento lo agradece; el gabinete, menos."], ["Pagar tú los daños", "El asunto desaparece sin ruido."]]],
    satire: { de: ["„Kaffee für alle“", "Du hast Kaffee bestellt. Das Land importiert seitdem nichts anderes."], en: ["“Coffee for everyone”", "You asked for coffee. The country has imported nothing else since."], fr: ["« Du café pour tous »", "Tu as demandé un café. Le pays n’importe plus rien d’autre."], es: ["«Café para todos»", "Pediste un café. Desde entonces el país no importa otra cosa."] },
    thriller: { de: ["Wer hat das gesagt?", "Der Befehl trägt deine Worte, doch du hast ihn nie so gemeint. Jemand hat nachgeholfen."], en: ["Who said that?", "The order quotes you, but you never meant it so. Someone gave it a push."], fr: ["Qui a dit ça ?", "L’ordre cite tes mots, mais tu ne l’entendais pas ainsi. Quelqu’un a poussé."], es: ["¿Quién dijo eso?", "La orden cita tus palabras, pero no querías decir eso. Alguien la empujó."] }
  });
  neuesDossier("einsam", "land", [[{ g: 2, p: -2 }], [{ z: 2, p: 3 }, { privat: 1.5 }], [{ g: -3, p: 2, v: 1 }]], {
    de: ["Niemand spricht mit dir", "Alle hören dir zu, keiner redet mit dir. Im Parlament wächst die Angst vor der stummen Macht.", [["Distanz wahren", "Der Apparat funktioniert. Wärmer wird niemand."], ["Anonyme Briefe und Geschenke schicken", "Die Furcht lässt ein wenig nach."], ["Mehr dem Kabinett überlassen", "Die Abgeordneten atmen auf, die Linie verschwimmt."]]],
    en: ["Nobody talks to you", "Everyone listens, nobody speaks with you. Fear of the silent power grows in parliament.", [["Keep your distance", "The machine works. Nobody warms to you."], ["Send anonymous letters and gifts", "The dread eases a little."], ["Leave more to the cabinet", "Deputies relax, the course blurs."]]],
    fr: ["Personne ne te parle", "Tous t’écoutent, nul ne te parle. Au parlement grandit la peur de ce pouvoir muet.", [["Garder tes distances", "La machine tourne. Nul ne s’attache à toi."], ["Envoyer lettres et cadeaux anonymes", "La crainte recule un peu."], ["Laisser plus au gouvernement", "Les députés respirent, le cap se brouille."]]],
    es: ["Nadie habla contigo", "Todos te escuchan, nadie conversa contigo. En el parlamento crece el miedo al poder mudo.", [["Mantener la distancia", "La maquinaria funciona. Nadie te toma cariño."], ["Enviar cartas y regalos anónimos", "El temor afloja un poco."], ["Dejar más al gabinete", "Los diputados respiran, el rumbo se difumina."]]],
    satire: { de: ["Selbstgespräche", "Dein Zimmerfarn ist inzwischen dein engster Berater."], en: ["Talking to yourself", "Your house fern is now your closest confidant."], fr: ["Monologues", "Ta fougère est devenue ton plus proche confident."], es: ["Monólogos", "Tu helecho es ya tu confidente más cercano."] },
    thriller: { de: ["Schritte im Flur", "Der Bäcker bedient dich, ohne dich anzusehen. Jemand führt Buch über deine Wege."], en: ["Footsteps in the hall", "The baker serves you without looking up. Someone logs where you go."], fr: ["Des pas dans le couloir", "Le boulanger te sert sans te regarder. Quelqu’un note tes trajets."], es: ["Pasos en el pasillo", "El panadero te atiende sin mirarte. Alguien anota tus recorridos."] }
  });

  const TEXTE = {
    de: { berater: "Berater", beraterHinweis: "Du darfst Berater anstellen. Sie mildern Verluste in ihrem Gebiet um etwa ein Drittel und sagen dir, wozu sie raten.", anstellen: "Anstellen", entlassen: "Entlassen", proMonat: "je Monat", raet: "Rat: {x}",
      beraterNamen: { oekonomie: "Wirtschaftsberatung", gesellschaft: "Gesellschaftsforschung", strategie: "Politische Strategie" },
      projekte: "Großprojekte", projekteHinweis: "Du bringst das Gesetz durchs Parlament, eine Firma baut mit deinem Geld. Der Ertrag geht ans Land.", laeuft: "Fertig in Monat {n}.", fertig: "Fertiggestellt: {x}", dauer: "Bauzeit {n} Monate.",
      projektNamen: { kern: "Kernkraftwerke", erneuerbar: "Wind, Sonne, Speicher", netze: "Bahn und Netze" },
      erlasse: "Eigene Erlasse", erlasseHinweis: "Du musst nicht warten, bis man dich fragt. Machtfülle in {land}: {m} %.", erlassNamen: { umverteilen: "Geld in arme Regionen lenken", vertraute: "Vertraute auf Schlüsselposten", bauen: "Bauvorhaben anordnen" },
      lotterie: "Lotterie für arme Gemeinden", lotterieText: "Du gibst alles weg, was du hast (höchstens 12), per Los an arme Gemeinden. Ab 2.", ruecknahme: "Letzten Beschluss zurücknehmen", ruecknahmeText: "Die Folgen werden aufgehoben. Ausgegebenes Geld bleibt weg. Kostet Regierung 5 und Parlament 4.", zurueckgenommen: "Beschluss zurückgenommen", macht: "Machtfülle {m} %" },
    en: { berater: "Advisors", beraterHinweis: "You may hire advisors. They soften losses in their field by about a third and tell you what they recommend.", anstellen: "Hire", entlassen: "Dismiss", proMonat: "a month", raet: "Advice: {x}",
      beraterNamen: { oekonomie: "Economic advice", gesellschaft: "Social research", strategie: "Political strategy" },
      projekte: "Major projects", projekteHinweis: "You push the law through parliament, a company builds with your money. The country reaps the return.", laeuft: "Ready in month {n}.", fertig: "Completed: {x}", dauer: "Takes {n} months.",
      projektNamen: { kern: "Nuclear power stations", erneuerbar: "Wind, solar, storage", netze: "Rail and grids" },
      erlasse: "Your own decrees", erlasseHinweis: "You need not wait to be asked. Reach of power in {land}: {m}%.", erlassNamen: { umverteilen: "Steer money to poor regions", vertraute: "Put trusted people in key posts", bauen: "Order construction works" },
      lotterie: "Lottery for poor communities", lotterieText: "You give away all you have (at most 12) to poor communities by lot. Needs 2.", ruecknahme: "Reverse the last decision", ruecknahmeText: "Its effects are undone. Money spent stays spent. Costs Government 5 and Parliament 4.", zurueckgenommen: "Decision reversed", macht: "Reach of power {m}%" },
    fr: { berater: "Conseillers", beraterHinweis: "Tu peux engager des conseillers. Ils réduisent d’un tiers environ les pertes dans leur domaine et te disent ce qu’ils recommandent.", anstellen: "Engager", entlassen: "Renvoyer", proMonat: "par mois", raet: "Conseil : {x}",
      beraterNamen: { oekonomie: "Conseil économique", gesellschaft: "Étude de la société", strategie: "Stratégie politique" },
      projekte: "Grands projets", projekteHinweis: "Tu fais voter la loi, une entreprise construit avec ton argent. Le pays en tire les fruits.", laeuft: "Prêt au mois {n}.", fertig: "Achevé : {x}", dauer: "Durée {n} mois.",
      projektNamen: { kern: "Centrales nucléaires", erneuerbar: "Éolien, solaire, stockage", netze: "Rail et réseaux" },
      erlasse: "Tes propres décrets", erlasseHinweis: "Inutile d’attendre qu’on te consulte. Étendue du pouvoir {land} : {m} %.", erlassNamen: { umverteilen: "Orienter l’argent vers les régions pauvres", vertraute: "Placer tes fidèles aux postes clés", bauen: "Ordonner des chantiers" },
      lotterie: "Loterie pour les communes pauvres", lotterieText: "Tu donnes tout ce que tu as (12 au plus) à des communes pauvres tirées au sort. Dès 2.", ruecknahme: "Annuler la dernière décision", ruecknahmeText: "Ses effets sont levés. L’argent dépensé reste dépensé. Coûte 5 au Gouvernement et 4 au Parlement.", zurueckgenommen: "Décision annulée", macht: "Étendue du pouvoir {m} %" },
    es: { berater: "Asesores", beraterHinweis: "Puedes contratar asesores. Suavizan en un tercio las pérdidas en su área y te dicen qué recomiendan.", anstellen: "Contratar", entlassen: "Despedir", proMonat: "al mes", raet: "Consejo: {x}",
      beraterNamen: { oekonomie: "Asesoría económica", gesellschaft: "Estudios sociales", strategie: "Estrategia política" },
      projekte: "Grandes proyectos", projekteHinweis: "Sacas la ley en el parlamento y una empresa construye con tu dinero. El fruto es para el país.", laeuft: "Listo en el mes {n}.", fertig: "Terminado: {x}", dauer: "Tarda {n} meses.",
      projektNamen: { kern: "Centrales nucleares", erneuerbar: "Eólica, solar, baterías", netze: "Tren y redes" },
      erlasse: "Decretos propios", erlasseHinweis: "No hace falta esperar a que te pregunten. Alcance del poder {land}: {m} %.", erlassNamen: { umverteilen: "Llevar dinero a regiones pobres", vertraute: "Poner a tu gente en puestos clave", bauen: "Ordenar obras" },
      lotterie: "Lotería para comunidades pobres", lotterieText: "Regalas todo lo que tienes (12 como máximo) a comunidades pobres por sorteo. Desde 2.", ruecknahme: "Revocar la última decisión", ruecknahmeText: "Sus efectos se anulan. El dinero gastado no vuelve. Cuesta 5 de Gobierno y 4 de Parlamento.", zurueckgenommen: "Decisión revocada", macht: "Alcance del poder {m} %" }
  };
  for (const c in TEXTE) Object.assign(S[c].ui, TEXTE[c]);
})(typeof window !== "undefined" ? window : globalThis);
