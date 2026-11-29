/* Weitere Länder mit eigenen Dossiers in vier Sprachen. Startwerte und Ereignisse sind frei erfunden.
   Eine Zeile je Dossier: id, bild, [Effekte je Option], dann je Sprache [Titel, Lage, [[Wahl, Folge], …]]
   und je Fassung [Titel, Lage]. */
(function (root) {
  const knoten = typeof module !== "undefined" && module.exports;
  if (knoten) for (const c of ["de", "en", "fr", "es"]) require("./sprachen/" + c + ".js");
  const DATEN = knoten ? require("./daten.js") : root.DATEN;
  const S = root.SPRACHEN || globalThis.SPRACHEN;

  /* kammer, sitze, Startwerte, dann je Sprache: [Name, Profil, Umzug, "in …", Abstimmung, Urteil] */
  function neuesLand(id, sitze, start, t) {
    const [name, profil, umzug, ort, votum, urteil] = t.de;
    DATEN.LAENDER[id] = { name, kammer: "", sitze, bild: id, profil, start };
    S.de.laender[id] = { umzug, in: ort, votum, urteil };
    for (const c of ["en", "fr", "es"]) {
      const [n, p, u, o, v, r] = t[c];
      S[c].laender[id] = { name: n, profil: p, umzug: u, in: o, votum: v, urteil: r };
    }
  }

  function neuesDossier(land, id, bild, effekte, t) {
    const [titel, text, wahlen] = t.de;
    DATEN.DOSSIERS.push({ id, bild, land, titel, text, optionen: wahlen.map(([w, f], i) => [w, f, effekte[i]]) });
    for (const c of ["en", "fr", "es"]) S[c].dossiers[id] = t[c];
    for (const c in t.satire) {
      S[c].ton.satire[id] = t.satire[c];
      S[c].ton.thriller[id] = t.thriller[c];
    }
  }

  const werte = (w, v, k, z, g, p) => ({ w, v, k, z, g, p });

  /* ---------- Vereinigtes Königreich ---------- */
  neuesLand("gb", 650, werte(55, 46, 40, 52, 50, 52), {
    de: ["Großbritannien", "Alte Institutionen, teure Mieten, ein Gesundheitsdienst am Limit.", "Nach Großbritannien ziehen", "in Großbritannien", "Das Unterhaus stimmt über deine Hinrichtung ab", "Das Unterhaus hat entschieden."],
    en: ["United Kingdom", "Old institutions, dear rents, a health service at its limit.", "Move to the United Kingdom", "in the United Kingdom", "The House of Commons votes on your execution", "The House of Commons has decided."],
    fr: ["Royaume-Uni", "Vieilles institutions, loyers chers, un système de santé à bout.", "S’installer au Royaume-Uni", "au Royaume-Uni", "La Chambre des communes vote sur ton exécution", "La Chambre des communes a tranché."],
    es: ["Reino Unido", "Instituciones antiguas, alquileres caros, sanidad al límite.", "Mudarse al Reino Unido", "en el Reino Unido", "La Cámara de los Comunes vota tu ejecución", "La Cámara de los Comunes ha decidido."]
  });
  neuesDossier("gb", "gb_nhs", "gesundheit", [{ v: 8, k: -10, g: 2 }, { k: 3, v: -6, z: -4 }], {
    de: ["Wartelisten auf Rekordniveau", "Millionen warten auf Behandlungen im staatlichen Gesundheitsdienst.", [["Milliardenpaket auflegen", "Die Schlangen werden kürzer."], ["Private Anbieter einbinden", "Schneller für manche, empörend für viele."]]],
    en: ["Waiting lists at a record", "Millions are waiting for treatment in the national health service.", [["Launch a multi-billion package", "The queues get shorter."], ["Bring in private providers", "Faster for some, outrageous to many."]]],
    fr: ["Listes d’attente record", "Des millions de personnes attendent des soins du service public de santé.", [["Lancer un plan de plusieurs milliards", "Les files raccourcissent."], ["Faire appel au privé", "Plus rapide pour certains, scandaleux pour beaucoup."]]],
    es: ["Listas de espera récord", "Millones esperan tratamiento en la sanidad pública.", [["Aprobar un paquete multimillonario", "Las colas se acortan."], ["Recurrir a proveedores privados", "Más rápido para algunos, indignante para muchos."]]],
    satire: { de: ["Schlange stehen als Therapie", "Die Wartezeit ist so lang, dass viele Leiden von selbst in Rente gehen."], en: ["Queueing as therapy", "The wait is so long that many ailments retire on their own."], fr: ["La file d’attente comme remède", "L’attente est si longue que bien des maux partent à la retraite."], es: ["La cola como terapia", "La espera es tan larga que muchas dolencias se jubilan solas."] },
    thriller: { de: ["Die zweite Liste", "Es gibt eine inoffizielle Warteliste. Wer darauf steht, wird nicht mehr gerufen."], en: ["The second list", "There is an unofficial waiting list. Those on it are never called."], fr: ["La seconde liste", "Il existe une liste officieuse. Ceux qui y figurent ne sont jamais appelés."], es: ["La segunda lista", "Existe una lista oficiosa. A quien figura en ella no lo llaman jamás."] }
  });
  neuesDossier("gb", "gb_union", "protest", [{ z: 6, g: -5, k: -2 }, { g: 3, z: -10, p: 4 }], {
    de: ["Ein Landesteil will gehen", "Die Regionalregierung im Norden verlangt eine Abstimmung über die Unabhängigkeit.", [["Mehr Befugnisse anbieten", "Die Forderung wird vorerst leiser."], ["Abstimmung verweigern", "Die Einheit steht auf dem Papier."]]],
    en: ["Part of the country wants out", "The devolved government in the north demands a vote on independence.", [["Offer more powers", "The demand quietens for now."], ["Refuse the vote", "Unity holds on paper."]]],
    fr: ["Une nation veut partir", "Le gouvernement régional du nord réclame un vote sur l’indépendance.", [["Offrir plus de compétences", "La revendication s’apaise pour un temps."], ["Refuser le vote", "L’union tient sur le papier."]]],
    es: ["Una parte quiere irse", "El gobierno autónomo del norte exige votar la independencia.", [["Ofrecer más competencias", "La exigencia se calma por ahora."], ["Negar la votación", "La unión se sostiene sobre el papel."]]],
    satire: { de: ["Scheidung mit Dudelsack", "Der Norden möchte sich trennen und fragt schon, wer die Teekanne bekommt."], en: ["Divorce with bagpipes", "The north wants a split and is already asking who gets the teapot."], fr: ["Divorce avec cornemuse", "Le nord veut rompre et demande déjà qui garde la théière."], es: ["Divorcio con gaita", "El norte quiere separarse y ya pregunta quién se queda la tetera."] },
    thriller: { de: ["Der Brief aus dem Norden", "Pläne für eine eigene Verwaltung liegen fertig in den Schubladen."], en: ["The letter from the north", "Plans for a separate administration lie ready in the drawers."], fr: ["La lettre du nord", "Les plans d’une administration séparée sont prêts dans les tiroirs."], es: ["La carta del norte", "Los planes de una administración propia esperan en los cajones."] }
  });

  /* ---------- Italien ---------- */
  neuesLand("it", 400, werte(50, 46, 30, 52, 42, 46), {
    de: ["Italien", "Hohe Schulden, kurzlebige Regierungen, starker Süden-Norden-Graben.", "Nach Italien ziehen", "in Italien", "Die Abgeordnetenkammer stimmt über deine Hinrichtung ab", "Die Abgeordnetenkammer hat entschieden."],
    en: ["Italy", "High debt, short-lived governments, a deep north–south divide.", "Move to Italy", "in Italy", "The Chamber of Deputies votes on your execution", "The Chamber of Deputies has decided."],
    fr: ["Italie", "Dette élevée, gouvernements éphémères, fracture nord-sud.", "S’installer en Italie", "en Italie", "La Chambre des députés vote sur ton exécution", "La Chambre des députés a tranché."],
    es: ["Italia", "Mucha deuda, gobiernos fugaces, brecha entre norte y sur.", "Mudarse a Italia", "en Italia", "La Cámara de Diputados vota tu ejecución", "La Cámara de Diputados ha decidido."]
  });
  neuesDossier("it", "it_sueden", "wirtschaft", [{ w: 6, z: 6, k: -9 }, { k: 4, z: -7, v: -3 }], {
    de: ["Der Süden blutet aus", "Junge Menschen verlassen die südlichen Regionen in Scharen.", [["Investitionsprogramm Süd", "Erste Betriebe siedeln sich an."], ["Mittel in starke Regionen lenken", "Der Norden dankt, der Süden vergisst nicht."]]],
    en: ["The south is bleeding out", "Young people are leaving the southern regions in droves.", [["Investment plan for the south", "The first firms move in."], ["Steer funds to strong regions", "The north is grateful, the south will not forget."]]],
    fr: ["Le sud se vide", "Les jeunes quittent en masse les régions du sud.", [["Plan d’investissement pour le sud", "Les premières entreprises s’installent."], ["Flécher les fonds vers les régions fortes", "Le nord remercie, le sud n’oublie pas."]]],
    es: ["El sur se desangra", "Los jóvenes abandonan en masa las regiones del sur.", [["Plan de inversión para el sur", "Llegan las primeras empresas."], ["Dirigir fondos a las regiones fuertes", "El norte lo agradece, el sur no olvida."]]],
    satire: { de: ["Letzter macht das Licht aus", "In manchen Dörfern ist der Bürgermeister zugleich der einzige Wähler."], en: ["Last one turns off the light", "In some villages the mayor is also the only voter."], fr: ["Le dernier éteint la lumière", "Dans certains villages, le maire est aussi le seul électeur."], es: ["El último apaga la luz", "En algunos pueblos el alcalde es además el único votante."] },
    thriller: { de: ["Wer den Süden hält", "Wo der Staat fehlt, bieten andere Arbeit an. Sie vergessen keine Schuld."], en: ["Who holds the south", "Where the state is absent, others offer work. They forget no debt."], fr: ["Qui tient le sud", "Là où l’État manque, d’autres offrent du travail. Ils n’oublient aucune dette."], es: ["Quién manda en el sur", "Donde falta el Estado, otros ofrecen trabajo. No olvidan ninguna deuda."] }
  });
  neuesDossier("it", "it_krise", "land", [{ g: 8, p: 3, k: -7 }, { g: -10, p: 5, w: -3 }], {
    de: ["Die Koalition zerfällt wieder", "Ein Partner droht, die Regierung noch diese Woche zu verlassen.", [["Mit Posten und Mitteln halten", "Die Regierung bleibt, vorerst."], ["Ziehen lassen", "Neue Mehrheiten müssen mühsam gesucht werden."]]],
    en: ["The coalition is falling apart again", "A partner threatens to leave the government this week.", [["Keep them with posts and funds", "The government stays, for now."], ["Let them go", "New majorities must be painfully assembled."]]],
    fr: ["La coalition se défait encore", "Un allié menace de quitter le gouvernement cette semaine.", [["Le retenir avec postes et crédits", "Le gouvernement reste, pour l’instant."], ["Le laisser partir", "Il faut péniblement chercher une nouvelle majorité."]]],
    es: ["La coalición se rompe otra vez", "Un socio amenaza con salir del gobierno esta semana.", [["Retenerlo con cargos y fondos", "El gobierno sigue, de momento."], ["Dejarlo marchar", "Toca buscar a duras penas otra mayoría."]]],
    satire: { de: ["Regierung Nummer wieder neu", "Die Kabinettsfotos werden nur noch mit abwischbaren Namensschildern gedruckt."], en: ["Government number whatever", "Cabinet photos are now printed with wipeable name tags."], fr: ["Gouvernement numéro suivant", "Les photos du cabinet sont désormais imprimées avec des noms effaçables."], es: ["Gobierno número siguiente", "Las fotos del gabinete ya se imprimen con rótulos borrables."] },
    thriller: { de: ["Das Abendessen", "Der Koalitionspartner wurde mit der Opposition gesehen. Es gibt Aufnahmen."], en: ["The dinner", "The coalition partner was seen with the opposition. There are recordings."], fr: ["Le dîner", "L’allié a été vu avec l’opposition. Il existe des enregistrements."], es: ["La cena", "El socio fue visto con la oposición. Hay grabaciones."] }
  });

  /* ---------- Spanien ---------- */
  neuesLand("es", 350, werte(55, 48, 38, 46, 48, 48), {
    de: ["Spanien", "Wachsender Tourismus, knappe Wohnungen, selbstbewusste Regionen.", "Nach Spanien ziehen", "in Spanien", "Das Abgeordnetenhaus stimmt über deine Hinrichtung ab", "Das Abgeordnetenhaus hat entschieden."],
    en: ["Spain", "Booming tourism, scarce housing, assertive regions.", "Move to Spain", "in Spain", "The Congress of Deputies votes on your execution", "The Congress of Deputies has decided."],
    fr: ["Espagne", "Tourisme en plein essor, logements rares, régions affirmées.", "S’installer en Espagne", "en Espagne", "Le Congrès des députés vote sur ton exécution", "Le Congrès des députés a tranché."],
    es: ["España", "Turismo en auge, vivienda escasa, regiones reivindicativas.", "Mudarse a España", "en España", "El Congreso de los Diputados vota tu ejecución", "El Congreso de los Diputados ha decidido."]
  });
  neuesDossier("es", "es_tourismus", "protest", [{ v: 6, w: -5, z: 2 }, { w: 6, v: -6, z: -3 }], {
    de: ["Zu viele Gäste", "In Küstenstädten protestieren Einheimische gegen Ferienwohnungen und Massenandrang.", [["Ferienwohnungen begrenzen", "Die Mieten beruhigen sich."], ["Wachstum laufen lassen", "Die Kassen klingeln, die Anwohner kochen."]]],
    en: ["Too many visitors", "In coastal cities residents protest against holiday lets and crowds.", [["Limit holiday lets", "Rents calm down."], ["Let growth run", "Tills ring, residents seethe."]]],
    fr: ["Trop de visiteurs", "Sur la côte, les habitants manifestent contre les locations touristiques et la foule.", [["Limiter les locations touristiques", "Les loyers se calment."], ["Laisser croître", "Les caisses sonnent, les riverains bouillent."]]],
    es: ["Demasiados turistas", "En las ciudades costeras los vecinos protestan contra los pisos turísticos.", [["Limitar los pisos turísticos", "Los alquileres se moderan."], ["Dejar que crezca", "Suenan las cajas, hierven los vecinos."]]],
    satire: { de: ["Liegestuhl-Aufstand", "Anwohner bespritzen Touristen mit Wasserpistolen. Das wird prompt als Attraktion gebucht."], en: ["Deckchair uprising", "Residents squirt tourists with water pistols. It is promptly booked as an attraction."], fr: ["La révolte du transat", "Les habitants arrosent les touristes au pistolet à eau. C’est aussitôt vendu comme attraction."], es: ["La rebelión de la tumbona", "Los vecinos mojan a turistas con pistolas de agua. Ya se vende como atracción."] },
    thriller: { de: ["Die Käufer", "Ganze Straßenzüge wechseln über Briefkastenfirmen den Besitzer."], en: ["The buyers", "Whole streets change hands through shell companies."], fr: ["Les acheteurs", "Des rues entières changent de mains via des sociétés écrans."], es: ["Los compradores", "Calles enteras cambian de dueño mediante sociedades pantalla."] }
  });
  neuesDossier("es", "es_region", "protest", [{ z: 7, p: -6, k: -3 }, { z: -11, p: 6, g: 2 }], {
    de: ["Streit um die Regionen", "Eine Regionalregierung verlangt eine eigene Steuerhoheit.", [["Verhandeln und zugestehen", "Der Konflikt kühlt ab."], ["Strikt ablehnen", "Hunderttausende gehen auf die Straße."]]],
    en: ["Row over the regions", "A regional government demands control over its own taxes.", [["Negotiate and concede", "The conflict cools."], ["Refuse flatly", "Hundreds of thousands take to the streets."]]],
    fr: ["Querelle des régions", "Un gouvernement régional réclame sa propre autonomie fiscale.", [["Négocier et céder", "Le conflit refroidit."], ["Refuser net", "Des centaines de milliers descendent dans la rue."]]],
    es: ["Pulso territorial", "Un gobierno autonómico exige soberanía fiscal propia.", [["Negociar y ceder", "El conflicto se enfría."], ["Negarse en redondo", "Cientos de miles salen a la calle."]]],
    satire: { de: ["Jedem sein Finanzamt", "Nach der Region möchte nun auch ein Stadtviertel eigene Steuern."], en: ["A tax office for everyone", "After the region, a single neighbourhood now wants its own taxes too."], fr: ["À chacun son fisc", "Après la région, un quartier réclame à son tour ses impôts."], es: ["A cada cual su Hacienda", "Tras la región, ahora un barrio quiere sus propios impuestos."] },
    thriller: { de: ["Die verschwundenen Urnen", "In einem Lager stehen Wahlurnen bereit, von denen offiziell niemand weiß."], en: ["The hidden ballot boxes", "Ballot boxes wait in a warehouse that officially nobody knows about."], fr: ["Les urnes cachées", "Des urnes attendent dans un entrepôt dont officiellement personne ne sait rien."], es: ["Las urnas ocultas", "En una nave esperan urnas de las que oficialmente nadie sabe nada."] }
  });

  /* ---------- Österreich ---------- */
  neuesLand("at", 183, werte(57, 56, 48, 64, 52, 52), {
    de: ["Österreich", "Wohlhabend und gemütlich, mit wackligen Koalitionen.", "Nach Österreich ziehen", "in Österreich", "Der Nationalrat stimmt über deine Hinrichtung ab", "Der Nationalrat hat entschieden."],
    en: ["Austria", "Prosperous and comfortable, with shaky coalitions.", "Move to Austria", "in Austria", "The National Council votes on your execution", "The National Council has decided."],
    fr: ["Autriche", "Aisée et paisible, avec des coalitions fragiles.", "S’installer en Autriche", "en Autriche", "Le Conseil national vote sur ton exécution", "Le Conseil national a tranché."],
    es: ["Austria", "Próspera y apacible, con coaliciones frágiles.", "Mudarse a Austria", "en Austria", "El Consejo Nacional vota tu ejecución", "El Consejo Nacional ha decidido."]
  });
  neuesDossier("at", "at_ibiza", "sicherheit", [{ g: 3, z: 2, p: -8 }, { g: -10, z: -5, p: 3 }], {
    de: ["Ein heimliches Video", "Aufnahmen zeigen ein Regierungsmitglied beim Anbieten von Staatsaufträgen.", [["Sofort entlassen und aufklären", "Schmerzhaft, aber glaubwürdig."], ["Aussitzen", "Die Affäre frisst die Regierung auf."]]],
    en: ["A secret video", "Footage shows a member of government offering state contracts.", [["Dismiss at once and investigate", "Painful but credible."], ["Sit it out", "The affair eats the government alive."]]],
    fr: ["Une vidéo clandestine", "Des images montrent un membre du gouvernement proposant des marchés publics.", [["Limoger et enquêter", "Douloureux mais crédible."], ["Faire le dos rond", "L’affaire dévore le gouvernement."]]],
    es: ["Un vídeo secreto", "Las imágenes muestran a un miembro del gobierno ofreciendo contratos públicos.", [["Destituir e investigar", "Doloroso pero creíble."], ["Aguantar el chaparrón", "El escándalo devora al gobierno."]]],
    satire: { de: ["Urlaubsvideo mit Folgen", "Ein Minister verkauft im Feriendomizil das halbe Land, gut ausgeleuchtet."], en: ["Holiday video with consequences", "A minister sells half the country from a holiday villa, nicely lit."], fr: ["Vidéo de vacances", "Un ministre vend la moitié du pays depuis une villa, bien éclairé."], es: ["Vídeo de vacaciones", "Un ministro vende medio país desde un chalé, muy bien iluminado."] },
    thriller: { de: ["Die versteckte Kamera", "Wer filmte, ist unbekannt. Es soll noch weitere Bänder geben."], en: ["The hidden camera", "Nobody knows who filmed. There are said to be more tapes."], fr: ["La caméra cachée", "On ignore qui a filmé. Il y aurait d’autres bandes."], es: ["La cámara oculta", "Nadie sabe quién grabó. Dicen que hay más cintas."] }
  });
  neuesDossier("at", "at_gas", "wirtschaft", [{ w: 3, v: 4, g: -3, p: -2 }, { w: -6, k: -5, g: 4 }], {
    de: ["Gas aus einer Hand", "Fast die gesamte Versorgung hängt an einem einzigen Lieferanten.", [["Vertrag verlängern", "Billig und bequem, Partner runzeln die Stirn."], ["Rasch umsteigen", "Teuer, aber unabhängiger."]]],
    en: ["All gas from one hand", "Almost the entire supply depends on a single provider.", [["Extend the contract", "Cheap and easy, partners frown."], ["Switch quickly", "Costly but more independent."]]],
    fr: ["Un seul fournisseur de gaz", "La quasi-totalité de l’approvisionnement dépend d’un seul acteur.", [["Prolonger le contrat", "Facile et bon marché, les partenaires froncent les sourcils."], ["Changer vite", "Cher mais plus indépendant."]]],
    es: ["Gas de una sola mano", "Casi todo el suministro depende de un único proveedor.", [["Prorrogar el contrato", "Barato y cómodo; los socios fruncen el ceño."], ["Cambiar deprisa", "Caro pero más independiente."]]],
    satire: { de: ["Gemütlich abhängig", "Man hat Alternativen geprüft, und zwar beim Kaffee."], en: ["Comfortably dependent", "Alternatives were examined, over coffee."], fr: ["Dépendance confortable", "Les alternatives ont été étudiées, autour d’un café."], es: ["Cómodamente dependientes", "Se estudiaron alternativas, tomando café."] },
    thriller: { de: ["Der Vertrag im Anhang", "Eine geheime Klausel bindet das Land länger, als irgendwer zugibt."], en: ["The annex", "A secret clause binds the country longer than anyone admits."], fr: ["L’annexe", "Une clause secrète lie le pays plus longtemps qu’on ne l’avoue."], es: ["El anexo", "Una cláusula secreta ata al país más de lo que nadie admite."] }
  });

  /* ---------- Schweiz ---------- */
  neuesLand("ch", 200, werte(70, 62, 68, 70, 58, 50), {
    de: ["Schweiz", "Reich und stabil, aber das Volk stimmt über alles ab.", "In die Schweiz ziehen", "in der Schweiz", "Der Nationalrat stimmt über deine Hinrichtung ab", "Der Nationalrat hat entschieden."],
    en: ["Switzerland", "Rich and stable, but the people vote on everything.", "Move to Switzerland", "in Switzerland", "The National Council votes on your execution", "The National Council has decided."],
    fr: ["Suisse", "Riche et stable, mais le peuple vote sur tout.", "S’installer en Suisse", "en Suisse", "Le Conseil national vote sur ton exécution", "Le Conseil national a tranché."],
    es: ["Suiza", "Rica y estable, pero el pueblo lo vota todo.", "Mudarse a Suiza", "en Suiza", "El Consejo Nacional vota tu ejecución", "El Consejo Nacional ha decidido."]
  });
  neuesDossier("ch", "ch_initiative", "protest", [{ v: 3, z: 3, w: -5 }, { w: 3, z: -7, p: 4, v: -4 }], {
    de: ["Eine Volksinitiative gewinnt", "Das Stimmvolk hat etwas beschlossen, das die Wirtschaft für gefährlich hält.", [["Wortgetreu umsetzen", "Das Volk fühlt sich ernst genommen."], ["Bis zur Unkenntlichkeit verwässern", "Die Wirtschaft atmet auf, das Vertrauen sinkt."]]],
    en: ["A popular initiative wins", "Voters have approved something that business calls dangerous.", [["Implement it to the letter", "People feel taken seriously."], ["Water it down beyond recognition", "Business breathes out, trust sinks."]]],
    fr: ["Une initiative populaire l’emporte", "Le peuple a adopté un texte que l’économie juge dangereux.", [["L’appliquer à la lettre", "Les citoyens se sentent respectés."], ["Le vider de sa substance", "L’économie respire, la confiance baisse."]]],
    es: ["Triunfa una iniciativa popular", "El electorado ha aprobado algo que la economía considera peligroso.", [["Aplicarla al pie de la letra", "La gente se siente escuchada."], ["Aguarla hasta dejarla irreconocible", "La economía respira, la confianza cae."]]],
    satire: { de: ["Abstimmung Nummer siebenhundert", "Das Volk hat entschieden. Welche Frage es war, wird noch geprüft."], en: ["Referendum number seven hundred", "The people have spoken. Which question it was is being checked."], fr: ["Votation numéro sept cents", "Le peuple a tranché. On vérifie encore sur quelle question."], es: ["Referéndum número setecientos", "El pueblo ha hablado. Aún se comprueba cuál era la pregunta."] },
    thriller: { de: ["Das gekaufte Ja", "Die Kampagne hatte Geldgeber, deren Namen nirgends auftauchen."], en: ["The bought yes", "The campaign had backers whose names appear nowhere."], fr: ["Le oui acheté", "La campagne avait des financeurs dont les noms n’apparaissent nulle part."], es: ["El sí comprado", "La campaña tuvo financiadores cuyos nombres no constan."] }
  });
  neuesDossier("ch", "ch_bank", "wirtschaft", [{ w: 4, k: -11, v: -5 }, { w: -10, v: 2, g: -4 }], {
    de: ["Eine Großbank wankt", "Über das Wochenende muss entschieden werden, ehe die Börsen öffnen.", [["Mit Staatsgarantien retten", "Die Märkte beruhigen sich, die Wut bleibt."], ["Abwickeln lassen", "Sauber im Prinzip, brutal in der Praxis."]]],
    en: ["A big bank is wobbling", "A decision is needed over the weekend, before markets open.", [["Rescue it with state guarantees", "Markets calm, anger remains."], ["Wind it down", "Clean in principle, brutal in practice."]]],
    fr: ["Une grande banque vacille", "Il faut trancher ce week-end, avant l’ouverture des marchés.", [["La sauver avec des garanties publiques", "Les marchés se calment, la colère reste."], ["La liquider", "Propre en principe, brutal en pratique."]]],
    es: ["Se tambalea un gran banco", "Hay que decidir este fin de semana, antes de que abran las bolsas.", [["Rescatarlo con avales públicos", "Los mercados se calman, la rabia queda."], ["Liquidarlo", "Limpio en teoría, brutal en la práctica."]]],
    satire: { de: ["Tresor mit Loch", "Die Bank versichert, alles sei sicher, nur eben woanders."], en: ["A vault with a hole", "The bank insists everything is safe, just somewhere else."], fr: ["Le coffre percé", "La banque assure que tout est en sûreté, simplement ailleurs."], es: ["La caja con agujero", "El banco asegura que todo está a salvo, solo que en otro sitio."] },
    thriller: { de: ["Wochenende der Schredder", "Während verhandelt wird, verschwinden in der Zentrale Akten."], en: ["Weekend of the shredders", "While talks go on, files vanish at headquarters."], fr: ["Le week-end des broyeuses", "Pendant les négociations, des dossiers disparaissent au siège."], es: ["El fin de semana de las trituradoras", "Mientras se negocia, desaparecen expedientes en la sede."] }
  });

  /* ---------- Kanada ---------- */
  neuesLand("ca", 343, werte(60, 52, 50, 60, 54, 50), {
    de: ["Kanada", "Rohstoffreich und weitläufig, mit teurem Wohnraum.", "Nach Kanada ziehen", "in Kanada", "Das Unterhaus stimmt über deine Hinrichtung ab", "Das Unterhaus hat entschieden."],
    en: ["Canada", "Resource-rich and vast, with expensive housing.", "Move to Canada", "in Canada", "The House of Commons votes on your execution", "The House of Commons has decided."],
    fr: ["Canada", "Riche en ressources, immense, au logement coûteux.", "S’installer au Canada", "au Canada", "La Chambre des communes vote sur ton exécution", "La Chambre des communes a tranché."],
    es: ["Canadá", "Rico en recursos, inmenso, con vivienda cara.", "Mudarse a Canadá", "en Canadá", "La Cámara de los Comunes vota tu ejecución", "La Cámara de los Comunes ha decidido."]
  });
  neuesDossier("ca", "ca_pipeline", "wirtschaft", [{ w: 8, k: 4, z: -8, v: -2 }, { z: 3, w: -5, p: -3 }], {
    de: ["Die neue Pipeline", "Die Trasse führt durch Land, auf das indigene Gemeinschaften Anspruch erheben.", [["Bau genehmigen", "Das Geschäft läuft, die Blockaden beginnen."], ["Stoppen und neu verhandeln", "Respekt gewonnen, Einnahmen vertagt."]]],
    en: ["The new pipeline", "The route crosses land claimed by Indigenous communities.", [["Approve construction", "Business flows, blockades begin."], ["Halt and renegotiate", "Respect gained, revenue postponed."]]],
    fr: ["Le nouvel oléoduc", "Le tracé traverse des terres revendiquées par des communautés autochtones.", [["Autoriser le chantier", "Les affaires tournent, les barrages commencent."], ["Suspendre et renégocier", "Du respect gagné, des recettes reportées."]]],
    es: ["El nuevo oleoducto", "El trazado cruza tierras reclamadas por comunidades indígenas.", [["Autorizar las obras", "El negocio fluye, empiezan los bloqueos."], ["Parar y renegociar", "Se gana respeto, se aplazan ingresos."]]],
    satire: { de: ["Ein Rohr für alle Fälle", "Die Umweltprüfung kommt zu dem Schluss, dass Elche Rohre mögen."], en: ["A pipe for all seasons", "The environmental review concludes that moose like pipes."], fr: ["Un tuyau pour tous", "L’étude d’impact conclut que les orignaux aiment les tuyaux."], es: ["Un tubo para todo", "El estudio ambiental concluye que a los alces les gustan las tuberías."] },
    thriller: { de: ["Die Karte ohne Namen", "In den Planungsunterlagen fehlen ganze Dörfer."], en: ["The map without names", "Whole villages are missing from the planning files."], fr: ["La carte sans noms", "Des villages entiers manquent dans les dossiers du projet."], es: ["El mapa sin nombres", "En los planos faltan aldeas enteras."] }
  });
  neuesDossier("ca", "ca_waldbrand", "land", [{ z: 3, v: 5, k: -9 }, { v: -8, w: -4, g: -4 }], {
    de: ["Die Wälder brennen", "Rauch zieht über die Großstädte, ganze Orte werden geräumt.", [["Alle Kräfte aufbieten", "Die Fronten halten."], ["Provinzen allein lassen", "Die Hilfe kommt zu spät."]]],
    en: ["The forests are burning", "Smoke drifts over the big cities, whole towns are evacuated.", [["Throw everything at it", "The fire lines hold."], ["Leave it to the provinces", "Help arrives too late."]]],
    fr: ["Les forêts brûlent", "La fumée recouvre les grandes villes, des localités sont évacuées.", [["Mobiliser tous les moyens", "Les fronts tiennent."], ["Laisser faire les provinces", "Les secours arrivent trop tard."]]],
    es: ["Arden los bosques", "El humo cubre las grandes ciudades y se evacúan pueblos enteros.", [["Movilizar todos los medios", "Las líneas aguantan."], ["Dejarlo a las provincias", "La ayuda llega tarde."]]],
    satire: { de: ["Nationalduft Rauch", "Das Tourismusamt wirbt nun mit besonders stimmungsvollen Sonnenuntergängen."], en: ["Smoke, the national scent", "The tourism board now advertises especially atmospheric sunsets."], fr: ["La fumée, parfum national", "L’office du tourisme vante désormais des couchers de soleil très évocateurs."], es: ["Humo, aroma nacional", "Turismo anuncia ahora atardeceres de lo más sugerentes."] },
    thriller: { de: ["Brandherde mit Muster", "Mehrere Feuer begannen zur selben Stunde."], en: ["A pattern in the fires", "Several blazes started in the same hour."], fr: ["Des foyers trop réguliers", "Plusieurs incendies ont démarré à la même heure."], es: ["Un patrón en el fuego", "Varios incendios empezaron a la misma hora."] }
  });

  /* ---------- Mexiko ---------- */
  neuesLand("mx", 500, werte(52, 50, 42, 40, 52, 52), {
    de: ["Mexiko", "Junge Gesellschaft, starke Industrie, mächtige Kartelle.", "Nach Mexiko ziehen", "in Mexiko", "Die Abgeordnetenkammer stimmt über deine Hinrichtung ab", "Die Abgeordnetenkammer hat entschieden."],
    en: ["Mexico", "A young society, strong industry, powerful cartels.", "Move to Mexico", "in Mexico", "The Chamber of Deputies votes on your execution", "The Chamber of Deputies has decided."],
    fr: ["Mexique", "Société jeune, industrie forte, cartels puissants.", "S’installer au Mexique", "au Mexique", "La Chambre des députés vote sur ton exécution", "La Chambre des députés a tranché."],
    es: ["México", "Sociedad joven, industria fuerte, cárteles poderosos.", "Mudarse a México", "en México", "La Cámara de Diputados vota tu ejecución", "La Cámara de Diputados ha decidido."]
  });
  neuesDossier("mx", "mx_kartell", "sicherheit", [{ z: -9, g: 2, p: 3, v: -3 }, { z: 6, v: 4, k: -9 }, { z: 2, g: -9, v: 1 }], {
    de: ["Ein Kartell greift nach einer Stadt", "Bewaffnete haben die Zufahrten abgeriegelt.", [["Militär schicken", "Schüsse in den Straßen."], ["Justiz und Perspektiven stärken", "Langsam kehrt der Staat zurück."], ["Stillschweigend dulden", "Ruhe, deren Preis der Staat zahlt."]]],
    en: ["A cartel is seizing a town", "Armed men have sealed the access roads.", [["Send in the military", "Gunfire in the streets."], ["Strengthen courts and prospects", "The state slowly returns."], ["Quietly tolerate it", "Calm, paid for by the state."]]],
    fr: ["Un cartel s’empare d’une ville", "Des hommes armés bouclent les accès.", [["Envoyer l’armée", "Des tirs dans les rues."], ["Renforcer la justice et les perspectives", "L’État revient lentement."], ["Tolérer en silence", "Un calme que l’État paie."]]],
    es: ["Un cártel toma una ciudad", "Hombres armados han cerrado los accesos.", [["Enviar al ejército", "Tiros en las calles."], ["Reforzar la justicia y las oportunidades", "El Estado regresa poco a poco."], ["Tolerarlo en silencio", "Una calma que paga el Estado."]]],
    satire: { de: ["Neue Stadtverwaltung", "Die Besetzer stellen Quittungen aus. Das Rathaus ist beeindruckt."], en: ["New town management", "The occupiers issue receipts. The town hall is impressed."], fr: ["Nouvelle municipalité", "Les occupants délivrent des reçus. La mairie est impressionnée."], es: ["Nueva administración", "Los ocupantes dan recibos. El ayuntamiento está impresionado."] },
    thriller: { de: ["Die Stadt schweigt", "Der Bürgermeister geht nicht ans Telefon. Auf der Gehaltsliste stehen bekannte Namen."], en: ["The town goes quiet", "The mayor does not answer. Familiar names are on the payroll."], fr: ["La ville se tait", "Le maire ne répond plus. Des noms connus figurent sur la liste des paies."], es: ["La ciudad calla", "El alcalde no contesta. En la nómina hay nombres conocidos."] }
  });
  neuesDossier("mx", "mx_wasser", "land", [{ v: 6, w: 3, k: -10 }, { w: 2, v: -7, z: -4 }], {
    de: ["Der Hauptstadt geht das Wasser aus", "Die Speicher sind fast leer, ganze Viertel werden aus Tankwagen versorgt.", [["Leitungsnetz sanieren", "Teuer und überfällig."], ["Wasser zuteilen", "Reiche Viertel finden Wege, arme nicht."]]],
    en: ["The capital is running dry", "Reservoirs are nearly empty, whole districts rely on tankers.", [["Rebuild the pipe network", "Costly and overdue."], ["Ration water", "Rich districts find ways, poor ones do not."]]],
    fr: ["La capitale manque d’eau", "Les réserves sont presque vides, des quartiers vivent de camions-citernes.", [["Rénover le réseau", "Cher et urgent depuis longtemps."], ["Rationner", "Les quartiers riches se débrouillent, les pauvres non."]]],
    es: ["La capital se queda sin agua", "Los embalses están casi vacíos y barrios enteros dependen de pipas.", [["Renovar la red", "Caro y pendiente desde hace años."], ["Racionar", "Los barrios ricos se apañan, los pobres no."]]],
    satire: { de: ["Dusche nach Losentscheid", "Das Amt empfiehlt, sich beim Zähneputzen Wasser nur vorzustellen."], en: ["Showers by lottery", "The agency advises merely imagining water when brushing your teeth."], fr: ["La douche au tirage au sort", "L’administration conseille d’imaginer l’eau en se brossant les dents."], es: ["Ducha por sorteo", "La administración recomienda imaginar el agua al cepillarse."] },
    thriller: { de: ["Angezapfte Leitungen", "Wasser verschwindet unterwegs. Die Abnehmer sind einflussreich."], en: ["Tapped pipelines", "Water vanishes on the way. The takers are influential."], fr: ["Conduites détournées", "L’eau disparaît en route. Les preneurs sont influents."], es: ["Tuberías pinchadas", "El agua desaparece por el camino. Quienes la toman son influyentes."] }
  });

  /* ---------- Südafrika ---------- */
  neuesLand("za", 400, werte(44, 42, 36, 42, 48, 48), {
    de: ["Südafrika", "Vielfältig und rohstoffreich, mit hoher Arbeitslosigkeit und Stromausfällen.", "Nach Südafrika ziehen", "in Südafrika", "Die Nationalversammlung stimmt über deine Hinrichtung ab", "Die Nationalversammlung hat entschieden."],
    en: ["South Africa", "Diverse and resource-rich, with high unemployment and power cuts.", "Move to South Africa", "in South Africa", "The National Assembly votes on your execution", "The National Assembly has decided."],
    fr: ["Afrique du Sud", "Diverse et riche en ressources, avec chômage élevé et coupures de courant.", "S’installer en Afrique du Sud", "en Afrique du Sud", "L’Assemblée nationale vote sur ton exécution", "L’Assemblée nationale a tranché."],
    es: ["Sudáfrica", "Diversa y rica en recursos, con mucho paro y apagones.", "Mudarse a Sudáfrica", "en Sudáfrica", "La Asamblea Nacional vota tu ejecución", "La Asamblea Nacional ha decidido."]
  });
  neuesDossier("za", "za_strom", "land", [{ w: 8, v: 4, k: -10 }, { w: -7, v: -6, g: -3, k: 2 }, { w: 6, k: 2, z: -4, p: -3 }], {
    de: ["Stundenlang kein Strom", "Geplante Abschaltungen lähmen Betriebe und Haushalte.", [["Kraftwerke sanieren", "Die Ausfälle werden seltener."], ["Weiter abschalten", "Die Geduld ist aufgebraucht."], ["Private Erzeuger zulassen", "Neue Anbieter liefern, Gewerkschaften protestieren."]]],
    en: ["Hours without power", "Scheduled blackouts paralyse firms and households.", [["Repair the power stations", "Outages become rarer."], ["Keep cutting", "Patience is used up."], ["Admit private producers", "New suppliers deliver, unions protest."]]],
    fr: ["Des heures sans courant", "Les délestages paralysent entreprises et foyers.", [["Remettre les centrales en état", "Les coupures se raréfient."], ["Continuer à délester", "La patience est épuisée."], ["Ouvrir aux producteurs privés", "De nouveaux acteurs livrent, les syndicats protestent."]]],
    es: ["Horas sin luz", "Los cortes programados paralizan empresas y hogares.", [["Reparar las centrales", "Los apagones escasean."], ["Seguir cortando", "Se agota la paciencia."], ["Admitir productores privados", "Llegan nuevos suministros; los sindicatos protestan."]]],
    satire: { de: ["Romantik per Dekret", "Der Stromversorger wirbt für Abendessen bei Kerzenschein, täglich und unfreiwillig."], en: ["Romance by decree", "The utility promotes candlelit dinners, daily and involuntary."], fr: ["Romantisme obligatoire", "Le fournisseur vante les dîners aux chandelles, quotidiens et forcés."], es: ["Romanticismo por decreto", "La eléctrica promociona cenas a la luz de las velas, diarias y forzosas."] },
    thriller: { de: ["Sabotage im Kraftwerk", "Ausfälle häufen sich dort, wo Wartungsverträge neu vergeben werden."], en: ["Sabotage at the plant", "Failures cluster where maintenance contracts are up for grabs."], fr: ["Sabotage à la centrale", "Les pannes se multiplient là où les contrats d’entretien sont remis en jeu."], es: ["Sabotaje en la central", "Las averías se concentran donde se renuevan los contratos."] }
  });
  neuesDossier("za", "za_arbeit", "protest", [{ v: 6, z: 4, k: -9 }, { w: 7, v: -4, z: -3 }], {
    de: ["Eine Generation ohne Arbeit", "Viele junge Menschen haben noch nie eine feste Stelle gehabt.", [["Öffentliches Jobprogramm", "Hunderttausende finden Beschäftigung."], ["Auflagen für Firmen lockern", "Neue Stellen entstehen, der Schutz sinkt."]]],
    en: ["A generation without work", "Many young people have never had a steady job.", [["Public works programme", "Hundreds of thousands find employment."], ["Loosen rules for firms", "New jobs appear, protections shrink."]]],
    fr: ["Une génération sans emploi", "Beaucoup de jeunes n’ont jamais eu d’emploi stable.", [["Programme d’emplois publics", "Des centaines de milliers trouvent un travail."], ["Alléger les règles pour les entreprises", "Des postes naissent, les protections reculent."]]],
    es: ["Una generación sin empleo", "Muchos jóvenes nunca han tenido un trabajo estable.", [["Programa público de empleo", "Cientos de miles encuentran ocupación."], ["Flexibilizar normas a las empresas", "Surgen puestos, baja la protección."]]],
    satire: { de: ["Berufserfahrung erwünscht", "Gesucht: Einsteiger mit zehn Jahren Erfahrung und unter zwanzig."], en: ["Experience required", "Wanted: entry-level staff, under twenty, with ten years' experience."], fr: ["Expérience exigée", "Recherche débutants de moins de vingt ans avec dix ans d’expérience."], es: ["Se requiere experiencia", "Se buscan principiantes menores de veinte con diez años de experiencia."] },
    thriller: { de: ["Wer sie anwirbt", "In den Vierteln werben Fremde Arbeitslose an. Niemand sagt, wofür."], en: ["Who is recruiting", "Strangers are hiring the jobless in the townships. Nobody says what for."], fr: ["Qui recrute", "Des inconnus engagent des chômeurs dans les quartiers. Nul ne dit pour quoi."], es: ["Quién recluta", "Desconocidos contratan parados en los barrios. Nadie dice para qué."] }
  });
})(typeof window !== "undefined" ? window : globalThis);
