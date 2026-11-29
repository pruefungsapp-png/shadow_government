/* Länder, private Aktionen und Dossiers. Alle Startwerte und Ereignisse sind frei erfunden.
   Werte: w Wirtschaft, v Zufriedenheit, k Staatskasse, z Zusammenhalt, g Regierung, p Rückhalt im Parlament.
   Option: [Text, Folge, Effekte, {privat: Mrd. $, folge: [Dossier-ID, Monate]}] */
(function (root) {
  const WERTE = {
    w: { name: "Wirtschaft" },
    v: { name: "Zufriedenheit" },
    k: { name: "Staatskasse" },
    z: { name: "Zusammenhalt", ende: "Bei 0: Bürgerkrieg" },
    g: { name: "Regierung", ende: "Bei 0: Kollaps" },
    p: { name: "Parlament", ende: "Schützt dich bei Abstimmungen" }
  };

  const LAENDER = {
    de: { name: "Deutschland", kammer: "Bundestag", sitze: 630, bild: "de",
      profil: "Solide Kasse, alternde Gesellschaft, zähe Verfahren.",
      start: { w: 58, v: 52, k: 62, z: 66, g: 58, p: 55 } },
    us: { name: "USA", kammer: "Repräsentantenhaus", sitze: 435, bild: "us",
      profil: "Starke Wirtschaft, tiefe Gräben, hohe Schulden.",
      start: { w: 70, v: 48, k: 38, z: 42, g: 55, p: 50 } },
    fr: { name: "Frankreich", kammer: "Nationalversammlung", sitze: 577, bild: "fr",
      profil: "Streikfreudiges Land mit knappem Haushalt.",
      start: { w: 54, v: 42, k: 40, z: 52, g: 44, p: 48 } },
    br: { name: "Brasilien", kammer: "Abgeordnetenkammer", sitze: 513, bild: "br",
      profil: "Reich an Rohstoffen, große Ungleichheit, Koalitionen auf Zeit.",
      start: { w: 52, v: 48, k: 42, z: 46, g: 48, p: 46 } },
    jp: { name: "Japan", kammer: "Unterhaus", sitze: 465, bild: "jp",
      profil: "Hoher Zusammenhalt, schrumpfende Bevölkerung, Erdbebengefahr.",
      start: { w: 55, v: 52, k: 34, z: 76, g: 60, p: 54 } },
    in: { name: "Indien", kammer: "Lok Sabha", sitze: 543, bild: "in",
      profil: "Schnelles Wachstum, enorme Vielfalt, überlastete Infrastruktur.",
      start: { w: 66, v: 46, k: 44, z: 46, g: 56, p: 52 } }
  };

  const AKTIONEN = [
    { id: "netz", name: "Informanten", preis: 0.8, sperre: 1, eff: {},
      text: "Zeigt für diesen Monat die genauen Folgen jeder Option." },
    { id: "hilfe", name: "Stiller Hilfsfonds", preis: 3, sperre: 3, eff: { v: 6 },
      text: "Anonyme Hilfe für Familien in Not." },
    { id: "vermittler", name: "Vermittler vor Ort", preis: 2.5, sperre: 3, eff: { z: 6 },
      text: "Bezahlte Schlichter in zerstrittenen Regionen." },
    { id: "ansiedlung", name: "Werke ansiedeln", preis: 4, sperre: 4, eff: { w: 6 },
      text: "Du finanzierst Fabriken. Gewinne fließen nicht an dich zurück." },
    { id: "spende", name: "Haushaltsloch stopfen", preis: 5, sperre: 4, eff: { k: 6 },
      text: "Eine anonyme Spende an die Staatskasse." },
    { id: "abgeordnete", name: "Abgeordnete umwerben", preis: 3.5, sperre: 3, eff: { p: 10 },
      text: "Projekte in Wahlkreisen, die dir Wohlwollen sichern." }
  ];

  const D = (id, bild, titel, text, optionen, extra) => Object.assign({ id, bild, titel, text, optionen }, extra || {});

  const DOSSIERS = [
    /* Wirtschaft und Haushalt */
    D("werk", "wirtschaft", "Ein Autozulieferer wankt", "Ein großer Arbeitgeber meldet Zahlungsprobleme. 30.000 Stellen hängen direkt daran, weitere in der Region.", [
      ["Mit Staatsgeld retten", "Die Werke laufen weiter. Andere Branchen fragen schon an.", { w: 4, v: 5, k: -10, p: 2 }],
      ["Insolvenz zulassen, Umschulung zahlen", "Ein harter Schnitt. Die Region bleibt monatelang unruhig.", { w: -3, v: -6, k: -4, z: -3 }, { folge: ["umschulung", 6] }],
      ["Übergangskredit aus deinem Vermögen", "Niemand erfährt, woher das Geld kam. Die Stellen sind vorerst sicher.", { w: 4, v: 4 }, { privat: 4 }]
    ]),
    D("umschulung", "wirtschaft", "Die Umschulungen greifen", "Ein halbes Jahr nach der Werksschließung haben viele neue Arbeit gefunden. Die Frage ist, ob das Programm bleibt.", [
      ["Programm dauerhaft machen", "Die Betriebe finden leichter Fachkräfte.", { w: 7, v: 4, k: -6 }],
      ["Auslaufen lassen", "Die Kasse atmet auf.", { w: 2, k: 4, v: -3 }]
    ], { nurFolge: true }),
    D("inflation", "wirtschaft", "Die Preise ziehen an", "Lebensmittel und Mieten werden spürbar teurer. Das Finanzministerium will deine Linie.", [
      ["Zinsen deutlich anheben lassen", "Die Teuerung bremst, die Konjunktur auch.", { w: -7, v: 3, k: -2, g: 2 }],
      ["Direkte Zuschüsse an Haushalte", "Spürbare Entlastung, teuer erkauft.", { v: 8, k: -11, w: 1 }],
      ["Abwarten", "Die Preise steigen weiter.", { v: -8, g: -4, p: -2 }, { folge: ["lohnstreik", 3] }]
    ]),
    D("lohnstreik", "protest", "Generalstreik angekündigt", "Nach Monaten hoher Preise wollen mehrere Gewerkschaften gemeinsam die Arbeit niederlegen.", [
      ["Lohnabschluss staatlich stützen", "Der Streik wird abgesagt.", { v: 6, k: -9, w: -1 }],
      ["Hart bleiben", "Züge stehen, Häfen auch. Die Fronten verhärten sich.", { w: -7, z: -8, v: -4, k: 2 }],
      ["Runden Tisch einberufen", "Zäh, aber beide Seiten reden wieder.", { z: 4, w: -3, g: -2, p: 2 }]
    ], { nurFolge: true }),
    D("rente", "wirtschaft", "Das Rentensystem rechnet sich nicht", "Gutachter warnen: In wenigen Jahren klafft eine große Lücke.", [
      ["Rentenalter anheben", "Fiskalisch richtig, politisch ein Beben.", { k: 12, v: -11, z: -4, g: -4 }],
      ["Beiträge erhöhen", "Alle zahlen etwas mehr.", { k: 8, w: -5, v: -4 }],
      ["Reform vertagen", "Ruhe, vorerst.", { v: 2, k: -6, p: 1 }, { folge: ["rente", 14] }]
    ]),
    D("steuer", "wirtschaft", "Steuerpaket auf dem Tisch", "Die Koalition streitet, wer entlastet und wer belastet werden soll.", [
      ["Unternehmenssteuern senken", "Investitionen ziehen an. Kritiker sprechen von Geschenken.", { w: 7, k: -7, v: -3 }],
      ["Spitzensteuer erhöhen", "Mehr Einnahmen, Teile der Wirtschaft drohen mit Abwanderung.", { k: 8, w: -5, v: 3, z: -2 }],
      ["Kleine Einkommen entlasten", "Die Stimmung hellt sich auf.", { v: 7, k: -7, w: 2 }]
    ]),
    D("schulden", "wirtschaft", "Ratingagentur droht mit Abstufung", "Ohne Sparsignal wird frisches Geld für den Staat teurer.", [
      ["Sparpaket beschließen", "Die Märkte beruhigen sich. Auf der Straße gärt es.", { k: 13, v: -9, z: -3, w: -2 }],
      ["Wachstum versprechen und investieren", "Eine Wette auf die Zukunft.", { w: 5, k: -9, g: 1 }],
      ["Zinsaufschlag selbst auffangen", "Dein Geld fließt still in Anleihen, die du verfallen lässt.", { k: 7, g: 3 }, { privat: 5 }]
    ], { wenn: s => s.k < 55 }),
    D("angebot", "wirtschaft", "Ein diskretes Angebot", "Ein Baukonzern bietet dir 800 Millionen Dollar, wenn er den Großauftrag für neue Autobahnen bekommt.", [
      ["Offen ausschreiben lassen", "Das beste Angebot gewinnt. Der Konzern ist verärgert.", { w: 3, k: 3, g: 2, p: -3 }],
      ["Auftrag vergeben, Geld dem Staat zukommen lassen", "Du darfst dich nicht bereichern. Das Geld landet im Haushalt, der Beigeschmack bleibt.", { k: 6, z: -4, g: -5, p: 4 }]
    ]),
    D("boom", "wirtschaft", "Unerwartete Mehreinnahmen", "Die Steuerschätzung fällt überraschend gut aus. Alle Ressorts melden Wünsche an.", [
      ["Schulden tilgen", "Solide. Begeisterung sieht anders aus.", { k: 12, p: 1 }],
      ["In Schulen und Netze investieren", "Die Wirkung kommt mit der Zeit.", { w: 6, v: 4, k: 1 }],
      ["Bürgergeschenk verteilen", "Kurzer Jubel.", { v: 9, z: 3, k: -2 }]
    ]),
    D("digital", "wirtschaft", "Verwaltung am Limit", "Anträge dauern Monate. Ein Umbau der Behörden-IT wäre teuer und unbequem.", [
      ["Großumbau starten", "Es knirscht, aber der Staat wird schneller.", { w: 5, g: 5, k: -8, v: -1 }],
      ["Flickwerk weiterführen", "Billig heute, teuer morgen.", { k: 2, g: -5, v: -3 }]
    ]),

    /* Protest und Gesellschaft */
    D("demo", "protest", "Hunderttausende auf den Straßen", "Eine breite Bewegung fordert bezahlbaren Wohnraum.", [
      ["Staatliches Bauprogramm", "Die Proteste ebben ab.", { v: 8, z: 4, k: -10, w: 2 }],
      ["Mietendeckel", "Mieter atmen auf, Investoren ziehen sich zurück.", { v: 6, w: -6, z: 1 }],
      ["Räumung der Plätze anordnen", "Die Bilder gehen um die Welt.", { z: -11, v: -7, g: -4, p: 3 }]
    ]),
    D("migration", "protest", "Streit über Zuwanderung", "Kommunen melden Überlastung, Betriebe fehlende Arbeitskräfte. Beide Lager werden lauter.", [
      ["Arbeitsvisa ausweiten, Kommunen fördern", "Die Wirtschaft begrüßt es, ein Teil des Landes nicht.", { w: 6, k: -6, z: -4 }],
      ["Zuzug stark begrenzen", "Ein Lager jubelt, das andere fühlt sich übergangen.", { w: -5, v: 2, z: -3, p: 3 }],
      ["Parteiübergreifenden Kompromiss erzwingen", "Niemand ist glücklich, alle können damit leben.", { z: 5, g: -4, k: -3 }]
    ]),
    D("leak", "protest", "Gerüchte über eine Schattenmacht", "Ein Reporter recherchiert, wer in diesem Land wirklich entscheidet. Dein Name steht in seinen Notizen.", [
      ["Redaktion unter Druck setzen", "Die Geschichte erscheint nicht. Journalisten merken sich das.", { z: -5, g: -4, p: 2 }],
      ["Ignorieren", "Der Artikel erscheint ohne Namen. Das Misstrauen wächst.", { g: -5, p: -6, z: -2 }],
      ["Recherche mit Stiftungsgeld umlenken", "Der Reporter erhält ein großzügiges Stipendium für ein anderes Thema.", { p: 3 }, { privat: 2.5 }]
    ]),
    D("bildung", "protest", "Schulen fallen zurück", "Neue Vergleichstests zeigen deutliche Rückstände. Eltern und Lehrkräfte machen Druck.", [
      ["Lehrkräfte massiv einstellen", "Die Wirkung ist langsam, aber echt.", { v: 5, w: 3, k: -9 }],
      ["Lehrplan zentral umbauen", "Die Regionen wehren sich gegen die Eingriffe.", { w: 3, z: -5, g: -2 }],
      ["Förderprogramm selbst bezahlen", "Tausende Nachhilfeplätze entstehen aus dem Nichts.", { v: 5, w: 2 }, { privat: 3 }]
    ]),
    D("medien", "protest", "Wellen von Falschmeldungen", "Erfundene Nachrichten heizen die Stimmung im Netz an.", [
      ["Plattformen streng regulieren", "Weniger Hetze, lauter Streit über Zensur.", { z: 4, w: -2, v: -3, p: -2 }],
      ["Medienbildung fördern", "Ein langer Weg.", { z: 4, k: -5 }],
      ["Nichts tun", "Die Lager entfernen sich weiter.", { z: -8, g: -2 }]
    ]),
    D("region", "protest", "Eine Region will mehr Eigenständigkeit", "Ein wirtschaftsstarker Landesteil verlangt eigene Steuern und droht mit einem Referendum.", [
      ["Autonomie zugestehen", "Die Lage entspannt sich. Der Gesamtstaat verliert Einnahmen.", { z: 6, k: -7, g: -3 }],
      ["Referendum verbieten", "Rechtlich sauber, emotional verheerend.", { z: -12, g: 3, p: 3 }],
      ["Investitionsabkommen anbieten", "Geld gegen Geduld.", { z: 4, k: -6, w: 2 }]
    ], { wenn: s => s.z < 65 }),
    D("polizei", "protest", "Nacht der Ausschreitungen", "Nach einem umstrittenen Polizeieinsatz brennen Autos in mehreren Städten.", [
      ["Unabhängige Untersuchung", "Vertrauen kehrt langsam zurück.", { z: 5, v: 2, g: -3, p: -2 }],
      ["Ausgangssperren verhängen", "Ruhe auf den Straßen, Wut in den Vierteln.", { z: -7, g: 3, v: -4 }],
      ["Vermittler und Jugendzentren finanzieren", "Du bezahlst, was der Haushalt nicht hergibt.", { z: 7, v: 2 }, { privat: 3 }]
    ], { wenn: s => s.z < 60 }),

    /* Katastrophen und Infrastruktur */
    D("flut", "katastrophe", "Jahrhunderthochwasser", "Ganze Ortschaften stehen unter Wasser. Der Einsatzstab wartet auf deine Freigabe.", [
      ["Sofortiger Wiederaufbaufonds", "Die Hilfe kommt schnell an.", { v: 6, z: 4, g: 3, k: -11 }],
      ["Nur Nothilfe, Rest über Versicherungen", "Viele fühlen sich im Stich gelassen.", { k: -3, v: -8, z: -4, g: -3 }],
      ["Aus eigener Tasche aufstocken", "Spenden unbekannter Herkunft retten Existenzen.", { v: 7, z: 4, k: -3 }, { privat: 4 }]
    ]),
    D("netzausfall", "land", "Stromnetz am Anschlag", "Nach mehreren Ausfällen fordern Betreiber eine Grundsatzentscheidung.", [
      ["Netze ausbauen", "Teuer, aber stabil.", { w: 5, k: -10, g: 2 }],
      ["Alte Kraftwerke länger laufen lassen", "Schnell und billig. Umweltverbände laufen Sturm.", { w: 3, v: -4, z: -3 }, { folge: ["duerre", 8] }],
      ["Industrie rationieren", "Die Lichter bleiben an, die Bänder stehen.", { w: -8, v: 1, g: -2 }]
    ]),
    D("duerre", "land", "Der trockene Sommer", "Flüsse führen Niedrigwasser, Ernten verdorren, Wasser wird rationiert.", [
      ["Landwirtschaft entschädigen", "Die Höfe überleben.", { v: 4, k: -9, w: 1 }],
      ["Strenge Wassergesetze", "Vernünftig und unbeliebt.", { w: -3, v: -4, g: -1, k: 2 }, { folge: ["wasserdank", 9] }],
      ["Auf Regen hoffen", "Er kommt zu spät.", { w: -6, v: -5, z: -3 }]
    ]),
    D("wasserdank", "land", "Die Wasserreform zahlt sich aus", "Während Nachbarländer rationieren, bleiben deine Speicher gefüllt.", [
      ["Erfolg an die Regierung abgeben", "Das Kabinett sonnt sich darin.", { g: 8, v: 4 }],
      ["Wasser an Nachbarn verkaufen", "Gute Einnahmen für den Staat.", { k: 8, w: 3, v: -2 }]
    ], { nurFolge: true }),
    D("bruecke", "land", "Eine Brücke stürzt ein", "Gutachten zeigen: Hunderte weitere Bauwerke sind marode.", [
      ["Sanierungsprogramm auflegen", "Baustellen im ganzen Land.", { w: 3, g: 3, k: -10, v: -1 }],
      ["Nur das Nötigste sperren", "Umwege kosten Zeit und Vertrauen.", { w: -5, v: -5, g: -4, k: 1 }]
    ]),

    /* Gesundheit */
    D("pflege", "gesundheit", "Kliniken schlagen Alarm", "Pflegekräfte kündigen reihenweise. Stationen müssen schließen.", [
      ["Gehälter deutlich anheben", "Die Abwanderung stoppt.", { v: 7, k: -9, g: 2 }],
      ["Kliniken zusammenlegen", "Effizienter, aber die Wege werden weit.", { k: 5, v: -7, z: -2 }],
      ["Prämien aus deinem Vermögen", "Ein Fonds ohne Gesicht hält die Stationen offen.", { v: 6 }, { privat: 3.5 }]
    ]),
    D("virus", "gesundheit", "Neuer Erreger breitet sich aus", "Die Fallzahlen verdoppeln sich wöchentlich. Fachleute raten zu raschem Handeln.", [
      ["Harte Beschränkungen", "Die Kurve flacht ab, das Land leidet.", { w: -9, v: -4, z: -4, g: 3, k: -5 }],
      ["Testen und gezielt schützen", "Ein aufwendiger Mittelweg.", { k: -8, w: -3, v: 1 }],
      ["Laufen lassen", "Die Kliniken geraten außer Kontrolle.", { v: -10, g: -8, z: -4, w: -3 }]
    ]),
    D("medikament", "gesundheit", "Medikamente werden knapp", "Lieferketten reißen. Apotheken rationieren wichtige Arzneien.", [
      ["Eigene Produktion fördern", "Langfristig sicher.", { w: 3, v: 3, k: -7 }],
      ["Teuer auf dem Weltmarkt kaufen", "Schnelle Abhilfe.", { v: 4, k: -6 }],
      ["Aussitzen", "Patienten bleiben unversorgt.", { v: -8, g: -4 }]
    ]),

    /* Sicherheit */
    D("cyber", "sicherheit", "Hackerangriff auf Behörden", "Unbekannte legen Meldeämter und Zahlungssysteme lahm und fordern Lösegeld.", [
      ["Nicht zahlen, alles neu aufbauen", "Wochen im Notbetrieb, aber kein Präzedenzfall.", { w: -4, k: -6, g: 2, v: -2 }],
      ["Lösegeld aus der Staatskasse", "Die Systeme laufen. Die nächsten Täter notieren sich das.", { k: -8, g: -4, p: -2 }, { folge: ["cyber", 7] }],
      ["Private Spezialisten anheuern", "Deine Leute knacken die Verschlüsselung.", { g: 3, w: 1 }, { privat: 3 }]
    ]),
    D("ueberwachung", "sicherheit", "Sicherheitsgesetz nach Anschlagsplan", "Behörden vereitelten knapp eine Tat und verlangen weitreichende Befugnisse.", [
      ["Befugnisse gewähren", "Mehr Kontrolle, mehr Misstrauen.", { g: 4, p: 4, z: -5, v: -3 }],
      ["Nur mit richterlicher Aufsicht", "Ein austarierter Entwurf.", { z: 2, g: 1, k: -3 }],
      ["Ablehnen", "Teile des Parlaments sind entsetzt.", { z: 3, p: -8, g: -2 }]
    ]),
    D("militaer", "sicherheit", "Die Armee fordert Geld", "Die Führung meldet leere Depots und veraltetes Gerät.", [
      ["Sonderbudget bewilligen", "Die Truppe ist zufrieden.", { k: -10, g: 5, p: 3, w: 2 }],
      ["Absagen", "In den Kasernen wächst der Unmut.", { k: 2, g: -7, p: -3 }]
    ]),
    D("putsch", "sicherheit", "Offiziere planen etwas", "Dein Netzwerk meldet geheime Treffen unzufriedener Offiziere.", [
      ["Verhaften lassen", "Der Spuk endet, Fragen bleiben.", { g: 6, z: -5, p: -2 }],
      ["Forderungen erfüllen", "Teurer Frieden.", { g: 3, k: -9, p: 2 }],
      ["Die Sache laufen lassen", "Die Verschwörer fühlen sich sicher.", { g: -14, z: -7 }]
    ], { wenn: s => s.g < 42 }),

    /* Außenpolitik */
    D("zoll", "aussen", "Handelskonflikt eskaliert", "Ein großer Partner verhängt Strafzölle auf eure Exporte.", [
      ["Gegenzölle", "Stolz gewahrt, Geschäft verloren.", { w: -6, v: 2, g: 2, k: 2 }],
      ["Verhandeln und nachgeben", "Die Exporte laufen, die Opposition spricht von Schwäche.", { w: 3, g: -5, p: -3 }],
      ["Neue Märkte erschließen", "Kostet erst, bringt später.", { k: -6, w: 1 }, { folge: ["maerkte", 8] }]
    ]),
    D("maerkte", "aussen", "Neue Handelspartner zahlen sich aus", "Die Abkommen bringen volle Auftragsbücher.", [
      ["Gewinne investieren", "Der Aufschwung verbreitert sich.", { w: 9, v: 3 }],
      ["Rücklagen bilden", "Die Kasse füllt sich.", { k: 9, w: 3 }]
    ], { nurFolge: true }),
    D("hilfe_nachbar", "aussen", "Nachbarland in Not", "Nach einem Beben bittet ein Nachbar um Geld und Einsatzkräfte.", [
      ["Großzügig helfen", "Ansehen und Dankbarkeit.", { k: -7, g: 3, z: 3, p: 1 }],
      ["Symbolisch helfen", "Man nimmt es zur Kenntnis.", { k: -2, g: -2 }],
      ["Hilfsflüge selbst bezahlen", "Die Welt rätselt über den Spender.", { z: 3, g: 3 }, { privat: 2.5 }]
    ]),
    D("buendnis", "aussen", "Das Bündnis verlangt Truppen", "Partner erwarten euren Beitrag zu einem riskanten Auslandseinsatz.", [
      ["Teilnehmen", "Bündnistreue hat ihren Preis.", { k: -7, g: 3, v: -5, z: -3, p: 3 }],
      ["Nur Logistik und Geld", "Ein Kompromiss mit Murren.", { k: -4, g: -1 }],
      ["Ablehnen", "Zu Hause Beifall, draußen Kälte.", { v: 4, w: -4, g: -2, p: -3 }]
    ]),

    /* Parlament */
    D("haushalt", "land", "Haushaltsstreit im Parlament", "Ohne dein Machtwort platzt der Etat.", [
      ["Den Fraktionen Wünsche erfüllen", "Alle sind versorgt, die Kasse weniger.", { p: 9, g: 5, k: -10 }],
      ["Sparlinie durchdrücken", "Zähneknirschend wird abgestimmt.", { k: 8, p: -8, v: -3 }],
      ["Neu verhandeln lassen", "Wochen vergehen.", { g: -6, w: -2 }]
    ]),
    D("misstrauen", "land", "Misstrauensvotum", "Die Regierung wackelt. Abgeordnete warten auf ein Signal von dir.", [
      ["Kabinett stützen", "Knapp überstanden.", { g: 9, p: -4, k: -3 }],
      ["Minister austauschen", "Frische Gesichter, alte Probleme.", { g: 3, v: 3, p: -2 }],
      ["Fallen lassen", "Das Land taumelt in eine Hängepartie.", { g: -16, w: -4, z: -3 }]
    ], { wenn: s => s.g < 55 }),
    D("immunitaet", "land", "Das Parlament will Garantien", "Abgeordnete verlangen, dass du ihre Diäten und Privilegien ausbaust.", [
      ["Gewähren", "Im Plenum liebt man dich. Draußen nicht.", { p: 12, v: -7, k: -3, z: -2 }],
      ["Ablehnen", "Du machst dir Feinde.", { p: -10, v: 3, k: 1 }]
    ]),

    /* Länderspezifisch */
    D("de_bahn", "land", "Die Bahn bricht ein", "Verspätungen sind zum Standard geworden. Die Bahn verlangt ein Jahrzehnteprogramm.", [
      ["Voll finanzieren", "Baustellen überall, Hoffnung auch.", { w: 4, v: 2, k: -10 }],
      ["Nebenstrecken stilllegen", "Das Land abseits der Städte fühlt sich abgehängt.", { k: 5, v: -5, z: -4 }]
    ], { land: "de" }),
    D("de_foederal", "land", "Länder blockieren in der Länderkammer", "Ein zentrales Gesetz hängt fest. Die Länder wollen Geld sehen.", [
      ["Länderanteile erhöhen", "Plötzlich geht alles schnell.", { g: 6, p: 4, k: -8 }],
      ["Vermittlungsausschuss", "Es dauert.", { g: -4, w: -2, z: 2 }]
    ], { land: "de" }),
    D("de_energie", "wirtschaft", "Industrie klagt über Energiepreise", "Chemie- und Stahlwerke drohen mit Abwanderung.", [
      ["Industriestrom verbilligen", "Die Werke bleiben.", { w: 7, k: -9, v: -1 }],
      ["Ablehnen", "Erste Verlagerungen werden angekündigt.", { w: -8, k: 2, v: -3 }]
    ], { land: "de" }),
    D("us_shutdown", "land", "Regierungsstillstand droht", "Die Kammern finden keinen Haushalt. Behörden bereiten die Schließung vor.", [
      ["Übergangsetat erzwingen", "Aufschub mit hohen Kosten.", { g: 4, k: -7, p: -2 }],
      ["Stillstand riskieren", "Gehälter bleiben aus.", { g: -11, v: -6, w: -3, z: -3 }]
    ], { land: "us" }),
    D("us_waffen", "protest", "Debatte über Waffenrecht", "Nach einer Gewalttat steht das Land erneut vor der alten Streitfrage.", [
      ["Regeln verschärfen", "Ein Teil atmet auf, ein Teil rebelliert.", { v: 4, z: -7, p: -3 }],
      ["In Schutz und Beratung investieren", "Ein Weg, der wenig spaltet.", { k: -7, v: 2, z: 2 }],
      ["Schweigen", "Das Schweigen wird dir übel genommen.", { v: -5, z: -4 }]
    ], { land: "us" }),
    D("us_tech", "wirtschaft", "Tech-Konzerne zu mächtig?", "Wenige Firmen beherrschen ganze Märkte.", [
      ["Zerschlagen", "Mehr Wettbewerb, nervöse Börsen.", { w: -5, v: 5, p: -3 }],
      ["Gewähren lassen", "Die Kurse feiern.", { w: 6, v: -3, z: -2 }]
    ], { land: "us" }),
    D("fr_gelb", "protest", "Kreisverkehre besetzt", "Gegen höhere Spritsteuern formiert sich Widerstand vom Land.", [
      ["Steuer zurücknehmen", "Die Blockaden lösen sich.", { v: 7, z: 5, k: -8, g: -3 }],
      ["Durchhalten", "Jedes Wochenende neue Krawalle.", { k: 5, z: -10, v: -7, g: -4 }]
    ], { land: "fr" }),
    D("fr_dekret", "land", "Regieren ohne Abstimmung?", "Die Regierung will ein Gesetz am Plenum vorbei durchsetzen.", [
      ["Freigeben", "Schnell, aber die Opposition tobt.", { g: 3, p: -11, z: -4, k: 5 }],
      ["Abstimmen lassen", "Ein Risiko, das Respekt bringt.", { p: 6, g: -5 }]
    ], { land: "fr" }),
    D("fr_akw", "land", "Reaktoren in der Wartung", "Mehrere Kernkraftwerke müssen gleichzeitig vom Netz.", [
      ["Strom teuer importieren", "Teuer, aber verlässlich.", { k: -7, w: 1 }],
      ["Neue Reaktoren beschließen", "Ein Versprechen für übermorgen.", { w: 4, k: -9, z: -2 }]
    ], { land: "fr" }),
    D("br_wald", "land", "Der Regenwald brennt", "Satellitenbilder zeigen Rodungen in Rekordhöhe. Partnerländer drohen mit Boykott.", [
      ["Konsequent durchgreifen", "Die Brände gehen zurück, Teile der Agrarlobby schäumen.", { w: -3, k: -5, g: -3, p: -5, v: 3 }, { folge: ["maerkte", 7] }],
      ["Wegsehen", "Kurzfristig gut fürs Geschäft.", { w: 4, p: 3, z: -4, g: -4 }]
    ], { land: "br" }),
    D("br_favela", "sicherheit", "Gewalt in den Vorstädten", "Banden kontrollieren ganze Viertel.", [
      ["Militäreinsatz", "Harte Bilder, unsichere Wirkung.", { g: 3, z: -9, v: -2, p: 3 }],
      ["Schulen, Wege, Polizei vor Ort", "Mühsam und wirksam.", { z: 6, v: 4, k: -9 }]
    ], { land: "br" }),
    D("br_koalition", "land", "Die Koalition stellt Rechnungen", "Ein Parteienblock verlangt Mittel für seine Wahlkreise.", [
      ["Zahlen", "Die Mehrheit steht wieder.", { g: 7, p: 8, k: -9, z: -2 }],
      ["Verweigern", "Die Mehrheit bröckelt.", { g: -9, p: -7, k: 2, v: 2 }]
    ], { land: "br" }),
    D("jp_beben", "land", "Schweres Erdbeben", "Eine Küstenregion ist verwüstet. Jede Stunde zählt.", [
      ["Alle Kräfte und Mittel mobilisieren", "Vorbildlicher Einsatz.", { z: 4, g: 4, k: -11, w: -2 }],
      ["Regionen selbst organisieren lassen", "Die Hilfe stockt.", { v: -9, g: -9, k: -3 }]
    ], { land: "jp" }),
    D("jp_geburten", "gesundheit", "Geburtenzahl auf Tiefstand", "Ohne Kurswechsel schrumpft das Land rasant.", [
      ["Familienpaket", "Teuer, mit Wirkung in Jahrzehnten.", { v: 7, k: -10 }],
      ["Zuwanderung öffnen", "Die Betriebe atmen auf, die Debatte ist heftig.", { w: 6, z: -6, k: 2 }],
      ["Vertagen", "Die Zahlen sinken weiter.", { w: -4, g: -2 }]
    ], { land: "jp" }),
    D("jp_yen", "wirtschaft", "Die Währung rutscht ab", "Importe werden teurer, Exporteure freuen sich.", [
      ["Zinswende", "Die Schuldenlast drückt sofort.", { k: -7, v: 5, w: -3 }],
      ["Kurs laufen lassen", "Alltag wird teurer.", { w: 5, v: -6 }]
    ], { land: "jp" }),
    D("in_monsun", "katastrophe", "Monsun außer Kontrolle", "Überschwemmungen treffen Millionen Menschen.", [
      ["Nationale Rettungsaktion", "Die Versorgung funktioniert.", { v: 5, z: 4, k: -10 }],
      ["Den Bundesstaaten überlassen", "Arme Regionen sind überfordert.", { v: -8, z: -5, g: -3 }]
    ], { land: "in" }),
    D("in_bauern", "protest", "Bauern ziehen in die Hauptstadt", "Gegen eine Marktreform bilden sich riesige Protestlager.", [
      ["Reform zurückziehen", "Die Lager werden abgebaut.", { v: 6, z: 5, w: -4, g: -4 }],
      ["Reform durchsetzen", "Monatelange Blockaden.", { w: 5, z: -9, v: -5 }],
      ["Mindestpreise garantieren", "Der Kompromiss kostet.", { z: 4, v: 3, k: -9 }]
    ], { land: "in" }),
    D("in_sprache", "protest", "Streit um die Amtssprache", "Mehrere Bundesstaaten wehren sich gegen eine Vorgabe aus der Hauptstadt.", [
      ["Vielsprachigkeit festschreiben", "Die Regionen sind erleichtert.", { z: 7, p: -4, k: -2 }],
      ["Vorgabe durchziehen", "Straßenschlachten in mehreren Städten.", { z: -11, p: 5, g: -2 }]
    ], { land: "in" })
  ];

  /* Fassungen: chance = Wahrscheinlichkeit eines Zwischenfalls, haerte = Zuschlag bei Abstimmungen,
     schwund = alle so viele Monate sinkt der Rückhalt. Die Texte stehen in sprachen/. */
  const TOENE = {
    realistisch: { chance: 0, haerte: 0, schwund: 0, vorfaelle: [] },
    satire: { chance: 0.3, haerte: 0, schwund: 0, vorfaelle: [
      { p: -4 }, { v: 5 }, { k: -4 }, { g: 4 }, { w: 4 }, { z: -4 }, { p: 5 }, { v: -3, g: -2 } ] },
    thriller: { chance: 0.25, haerte: 0.08, schwund: 4, vorfaelle: [
      { p: -5 }, { g: -3 }, { z: -4 }, { p: 4, z: -2 }, { g: 3, v: -2 }, { k: -4 }, { p: -3, g: -2 }, { v: -4 } ] }
  };

  const API = { WERTE, LAENDER, AKTIONEN, DOSSIERS, TOENE };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.DATEN = API;
})(typeof window !== "undefined" ? window : globalThis);
