/*
  ============================================================
  DONNÉES DU VOYAGE: le seul fichier à modifier pour le contenu.
  ============================================================
  - Dates au format "AAAA-MM-JJ", heures au format "HH:MM".
  - Ne mets PAS de numéros de passeport ni de données bancaires ici:
    le site est public (voir README.md).
*/

const TRIP = {
  titre: "Thaïlande décembre 2026",
  sousTitre: "Notre carnet de voyage",
  // Bandeau affiché en haut des pages tant que le programme n'est pas complet (mettre "" pour le retirer)
  // Rappels affichés en haut de toutes les pages entre "du" et "au" (inclus).
  // tache : titre d'une tâche de aFaire ; quand elle passe à fait: true, le rappel disparaît.
  rappels: [
    { du: "2026-12-01", au: "2026-12-10", texte: "🛂 Le 8 décembre : remplir la carte d'arrivée TDAC, une par personne", tache: "Carte d'arrivée en ligne (TDAC)" },
    { du: "2026-12-17", au: "2026-12-20", texte: "✈️ Vol retour AF157 : enregistrement en ligne le 19 déc. à partir de 05:55 (heure de Thaïlande)", tache: "Enregistrement en ligne du vol retour AF157" },
  ],
  bandeau: "Programme en cours de préparation : certains transferts et excursions ne sont pas encore réservés (voir l'onglet À faire).",

  debut: "2026-12-10",
  fin: "2026-12-20",
  // Décollage du vol AF156, pour le décompte de l'accueil (heure de Paris, d'où le +01:00)
  decollage: "2026-12-10T15:50:00+01:00",

  // Taux de change approximatif pour le convertisseur (1 € = ...)
  taux: { THB: 38 },

  // Point n° 1 sur la carte du parcours (les étapes sont ensuite numérotées 2, 3…)
  departCarte: { ville: "Aéroport de Phuket", gps: [8.1101, 98.3058], date: "2026-12-11", note: "Point de départ : arrivée le 11 déc. à 09:25 (AF156) · retour le 20 déc. à 11:55 (AF157)" },

  // Grandes étapes (une par hébergement). "au" = jour du départ.
  etapes: [
    // photo : image dans le dossier img/ (licences libres, crédits dans l'onglet Infos et le README)
    { pays: "thailande", ville: "Khao Sok", du: "2026-12-11", au: "2026-12-13", photo: "img/khao-sok.jpg", gps: [8.9019, 98.6249] },
    { pays: "thailande", ville: "Railay", du: "2026-12-13", au: "2026-12-16", photo: "img/railay.jpg", gps: [8.0149, 98.8416] },
    { pays: "thailande", ville: "Koh Yao Yai", du: "2026-12-16", au: "2026-12-19", photo: "img/koh-yao-yai.jpg", gps: [8.0321, 98.6020] },
    { pays: "thailande", ville: "Phuket · Nai Yang", du: "2026-12-19", au: "2026-12-20", photo: "img/nai-yang.jpg", gps: [8.1010, 98.3050] },
  ],

  // Programme jour par jour
  // type (pour l'icône) : vol, train, transport, hotel, temple, visite, nature, spa,
  //                       bateau, plage, repas, shopping, bagages, fete, soiree, autre
  jours: [
    {
      date: "2026-12-10",
      photo: "img/depart.svg",
      ville: "Paris",
      titre: "Départ !",
      activites: [
        { heure: "12:50", titre: "Arrivée à l'aéroport Paris CDG, terminal 2E", type: "transport", note: "3 h avant le vol international, pour déposer les valises tranquillement" },
        { heure: "15:50", titre: "Vol AF156 Paris CDG → Phuket", type: "vol", note: "Air France · Boeing 777-300 · environ 11 h 35 de vol, nuit à bord. Atterrissage le 11 à 09:25 heure de Phuket (6 h de plus qu'en France)" },
      ],
    },
    {
      date: "2026-12-11",
      ville: "Phuket → Khao Sok",
      titre: "Arrivée à Phuket · route vers la jungle",
      activites: [
        { heure: "09:25", titre: "Arrivée à Phuket (HKT), terminal international", type: "vol", note: "Immigration et bagages. Retirer des bahts au distributeur de l'aéroport et acheter une carte SIM si besoin", lieu: "Phuket International Airport", gps: [8.1101, 98.3058] },
        { heure: "10:30", titre: "Transfert en minivan jusqu'à Khao Sok", type: "transport", note: "✅ Réservé et payé. Après les bagages, sortir par la porte 2 (Exit door 2, dehors) : le chauffeur attend avec une pancarte à notre nom. Si on ne le trouve pas, appeler ou écrire sur WhatsApp au +66 95 424 5381. Environ 2 h 30 à 3 h de route jusqu'au Magical Mountain View Resort, pause déjeuner en chemin" },
        { heure: "14:00", titre: "Installation au Magical Mountain View Resort", type: "hotel", note: "Arrivée à partir de 14:00 (jusqu'à 21:00). Deux piscines, vue sur les montagnes", lieu: "Magical Mountain View Resort, 292/1 Moo 7 Khlong Sok, Phanom, Surat Thani", gps: [8.9019, 98.6249] },
        { titre: "Repos, piscine et premières vues sur les pitons calcaires", type: "nature", note: "Journée tranquille après la nuit dans l'avion" },
        { heure: "17:00", titre: "Visite du centre de Khao Sok", type: "visite", note: "Balade dans le petit village à l'entrée du parc national : restaurants, cafés et boutiques" },
        { titre: "Dîner à l'hôtel", type: "repas", note: "Au Magical Mountain View Resort" },
      ],
    },
    {
      date: "2026-12-12",
      ville: "Khao Sok",
      titre: "Le lac Cheow Lan",
      activites: [
        { heure: "07:00", titre: "Piscine", type: "hotel", note: "Baignade au resort avant l'excursion" },
        { heure: "07:45", titre: "Petit-déjeuner", type: "repas", note: "Au resort" },
        { heure: "08:45", titre: "Excursion au lac Cheow Lan, de 08:45 à 17:30", type: "bateau", note: "✅ Réservé : « 1 Day Lake Tour – Diamond Cave », bateau partagé, guide anglophone.\n\n08:45 – 09:15 · Prise en charge à l'hôtel. Arrêt au 7-Eleven en chemin : dernier distributeur de billets, anti-moustique, crème solaire, en-cas\n09:30 · Arrivée à l'embarcadère du barrage de Ratchaprapha\n10:00 · Bateau longtail sur le lac, entre les pitons calcaires\n10:45 · Les 3 rochers calcaires, le site phare du lac : arrêt photos\n11:00 · Diamond Cave, grotte à stalactites et stalagmites (30 min)\n11:30 · Longtail (10 min), puis randonnée jusqu'à la forêt marécageuse (environ 30 min de marche à l'aller, autant au retour)\n12:30 · Longtail jusqu'au restaurant flottant\n12:45 · Déjeuner au restaurant flottant\n13:30 · Baignade, kayak ou farniente (1 à 2 h)\n15:30 · Retour en bateau vers l'embarcadère\n16:30 · Minivan vers Khao Sok\n17:30 · Retour à l'hôtel\nLe programme peut légèrement changer selon la météo.\n\nÀ emporter : maillot de bain, vêtements secs de rechange, petite serviette ; chaussures fermées pour la grotte et la randonnée, tongs pour le bateau ; lampe frontale ou de poche, anti-moustique, crème solaire, lunettes de soleil, sac étanche, liquide.\nFournis : eau, déjeuner, kayaks, transports.\n\nDéjà payé : 2 000 THB par personne. À payer sur place en liquide : entrée du parc national, 340 THB par personne (1 360 THB pour 4), plus 20 THB par personne pour l'embarcadère.", lieu: "Ratchaprapha Dam, Cheow Lan Lake", gps: [8.9721, 98.8058] },
        { titre: "Dîner", type: "repas" },
      ],
    },
    {
      date: "2026-12-13",
      ville: "Khao Sok → Railay",
      titre: "De la jungle à la mer",
      activites: [
        { heure: "07:00", titre: "Piscine", type: "hotel", note: "Dernière baignade au resort" },
        { heure: "08:30", titre: "Petit-déjeuner", type: "repas", note: "Au resort, puis valises" },
        { heure: "10:00", titre: "Check-out et départ du Magical Mountain View Resort", type: "hotel" },
        { heure: "10:00", titre: "Route vers l'embarcadère", type: "transport", note: "Environ 2 h de voiture. Il n'y a pas de route jusqu'à Railay : la fin du trajet se fait en bateau" },
        { heure: "12:00", titre: "Bateau jusqu'à Railay", type: "bateau", note: "Environ 40 min, arrivée vers 12:40. Garder à portée de main ce qui craint l'eau : selon la plage, on descend parfois du bateau les pieds dans l'eau avec les valises" },
        { heure: "12:45", titre: "Arrivée à Railay et déjeuner", type: "repas", note: "Les chambres sont prêtes à partir de 14:00 : déposer les valises à la réception du Railay Phutawan Resort et déjeuner en attendant" },
        { heure: "14:00", titre: "Installation au Railay Phutawan Resort", type: "hotel", note: "L'hôtel est sur la colline entre les deux plages : environ 10 min à pied de Railay West et 5 à 7 min de Railay East", lieu: "Railay Phutawan Resort, 516 Moo 2, Railay Beach, Ao Nang, Krabi", gps: [8.0149, 98.8416] },
        { heure: "18:00", titre: "Coucher de soleil sur la plage de Railay West", type: "plage", note: "Le soleil se couche vers 18:10, derrière les îles", lieu: "Railay West Beach", gps: [8.0118, 98.8372] },
        { titre: "Dîner à Railay", type: "repas" },
      ],
    },
    {
      date: "2026-12-14",
      ville: "Railay",
      titre: "Phra Nang et les falaises",
      activites: [
        { titre: "Matin : plage de Phra Nang et grotte de la princesse", type: "plage", note: "À pied depuis Railay East par le chemin au pied des falaises (environ 15 min). Y aller tôt, avant les bateaux d'excursion. Une des plus belles plages de Thaïlande", lieu: "Phra Nang Cave Beach, Railay", gps: [8.0059, 98.8377] },
        { titre: "Déjeuner", type: "repas" },
        { titre: "Après-midi : kayak le long des falaises ou massage thaï", type: "spa", note: "Kayaks à louer sur la plage de Railay West. Pour les plus sportifs seulement : le point de vue et le lagon de Railay, une montée très raide avec des cordes (chaussures fermées)" },
        { titre: "Coucher de soleil et dîner", type: "repas" },
      ],
    },
    {
      date: "2026-12-15",
      ville: "Railay",
      titre: "Excursion des 4 îles",
      activites: [
        { titre: "Matin : excursion des 4 îles en bateau longtail", type: "bateau", note: "À réserver sur place, la veille, dans une agence de Railay. Une demi-journée : Phra Nang, Koh Poda, Koh Tup et son banc de sable à marée basse, Chicken Island. Snorkeling. Droit d'entrée du parc marin à payer en plus", lieu: "Koh Poda, Krabi", gps: [7.9697, 98.8080] },
        { titre: "Déjeuner", type: "repas" },
        { titre: "Après-midi : piscine et repos", type: "hotel" },
        { titre: "Dernière soirée à Railay", type: "soiree" },
      ],
    },
    {
      date: "2026-12-16",
      ville: "Railay → Koh Yao Yai",
      titre: "Cap sur Koh Yao Yai",
      activites: [
        { heure: "11:30", titre: "Check-out du Railay Phutawan Resort", type: "hotel", note: "Au plus tard" },
        { titre: "Bateau Railay → Koh Yao Yai", type: "bateau", note: "⚠️ Pas encore réservé. Speedboats partagés depuis le ponton de Railay East jusqu'à l'embarcadère de Klong Hia, en fin de matinée ou début d'après-midi selon la saison (35 min à 1 h 10). Puis taxi jusqu'à l'hôtel, de l'autre côté de l'île. Demander aussi à Koh Yao Yai Village s'ils organisent le transfert", lieu: "Klong Hia Pier, Koh Yao Yai", gps: [8.0855, 98.5641] },
        { heure: "14:00", titre: "Installation au Koh Yao Yai Village", type: "hotel", note: "Arrivée de 14:00 à 18:00. Plage de l'hôtel face à la baie de Phang Nga et ses pitons", lieu: "Koh Yao Yai Village, 78 Moo 4, Koh Yao Yai, Phang Nga", gps: [8.0321, 98.6020] },
        { titre: "Plage de l'hôtel et baignade", type: "plage" },
        { titre: "Dîner au resort", type: "repas" },
      ],
    },
    {
      date: "2026-12-17",
      ville: "Koh Yao Yai",
      titre: "Koh Yao Yai, au calme",
      activites: [
        { titre: "Matin : plage, piscine et kayak", type: "plage", note: "Côté est de l'île : le soleil se lève sur les pitons de la baie" },
        { titre: "Déjeuner", type: "repas" },
        { titre: "Après-midi : tour de l'île", type: "visite", note: "En songthaew (taxi collectif) ou en scooter. Rizières, hévéas, villages de pêcheurs. La plage de Laem Had au nord, avec son banc de sable à marée basse", lieu: "Laem Had Beach, Koh Yao Yai", gps: [8.0676, 98.5922] },
        { titre: "Dîner", type: "repas" },
      ],
    },
    {
      date: "2026-12-18",
      ville: "Koh Yao Yai",
      titre: "La baie de Phang Nga",
      activites: [
        { titre: "Excursion en bateau dans la baie de Phang Nga", type: "bateau", note: "⚠️ À réserver (à l'hôtel). Koh Yao Yai est au milieu de la baie : départ de l'île. Selon l'excursion : îles Hong et leurs lagons en kayak, l'île de James Bond, le village sur pilotis de Koh Panyee", lieu: "Koh Panyee, Phang Nga", gps: [8.3359, 98.5029] },
        { titre: "Fin de journée au resort", type: "hotel" },
        { titre: "Dernière soirée sur l'île", type: "soiree" },
      ],
    },
    {
      date: "2026-12-19",
      ville: "Koh Yao Yai → Phuket",
      titre: "Retour à Phuket · Nai Yang",
      activites: [
        { titre: "Check-out du Koh Yao Yai Village", type: "hotel", note: "Départ entre 8:00 et 12:00" },
        { titre: "Bateau Koh Yao Yai → Phuket, puis taxi jusqu'à l'hôtel", type: "bateau", note: "⚠️ Pas encore réservé : demander à l'hôtel. Speedboat d'environ 30 à 40 min jusqu'à Phuket (embarcadère de Bang Rong ou Ao Po), puis environ 30 min de taxi jusqu'à l'hôtel, à côté de l'aéroport" },
        { heure: "14:00", titre: "Installation au Himaphan Boutique Resort", type: "hotel", note: "Arrivée à partir de 14:00. À moins de 1 km de l'aéroport : parfait pour le vol du lendemain", lieu: "Himaphan Boutique Resort, 60/16 Soi Naiyang 16, Sakhu, Thalang, Phuket", gps: [8.1010, 98.3050] },
        { heure: "17:00", titre: "Plage de Nai Yang et coucher de soleil", type: "plage", note: "Environ 3 km de l'hôtel, 5 à 10 min en taxi ou Grab. Plage calme bordée de filaos. Coucher de soleil vers 18:15", lieu: "Nai Yang Beach, Phuket", gps: [8.0904, 98.2977] },
        { titre: "Dîner de poissons et fruits de mer sur la plage", type: "repas", note: "Les petits restaurants les pieds dans le sable de Nai Yang" },
        { titre: "Valises pour le retour", type: "bagages" },
      ],
    },
    {
      date: "2026-12-20",
      ville: "Phuket → Paris",
      titre: "Retour à Paris",
      activites: [
        { heure: "08:30", titre: "Check-out du Himaphan Boutique Resort", type: "hotel", note: "Départ possible jusqu'à 13:00, mais on part tôt pour le vol. L'aéroport est à quelques minutes" },
        { heure: "08:55", titre: "Arrivée à l'aéroport de Phuket, terminal international", type: "transport", note: "3 h avant le vol" },
        { heure: "11:55", titre: "Vol AF157 Phuket → Paris CDG", type: "vol", note: "Air France · Boeing 777-300 · environ 13 h 10 de vol. Départ du terminal international (I)" },
        { heure: "19:05", titre: "Arrivée à Paris CDG, terminal 2E", type: "vol", note: "Heure de Paris, le même jour" },
      ],
    },
  ],

  // =====================================================================
  // À FAIRE (onglet "À faire")
  //   titre  : court, en gras          detail : précision (facultatif)
  //   icone  : emoji                   date   : jour concerné ("AAAA-MM-JJ", facultatif)
  //   fait   : true = réglé (n'est plus affiché)
  // =====================================================================

  // Points à vérifier / questions en suspens
  aVerifier: [
    { icone: "🛶", date: "2026-12-13", titre: "Comment arriver à Railay avec les valises", detail: "Pas de route jusqu'à Railay. Soit le minivan nous dépose à Ao Nang et le longtail nous débarque dans l'eau sur la plage de Railay West, soit il nous dépose à Ao Nam Mao et le bateau arrive au ponton de Railay East, plus près de l'hôtel. Demander au Railay Phutawan ce qu'ils conseillent, et s'ils peuvent organiser tout le trajet." },
    { icone: "🚤", date: "2026-12-16", titre: "Trajet Railay → Koh Yao Yai", detail: "Demander à Koh Yao Yai Village s'ils organisent le transfert depuis Railay (bateau + taxi sur l'île), sinon prendre un speedboat partagé Railay East → Klong Hia. Arrivée à l'hôtel avant 18:00." },
  ],

  // Choses à faire avant ou pendant le voyage
  aFaire: [
    { icone: "🛂", date: "2026-12-08", titre: "Carte d'arrivée en ligne (TDAC)", detail: "À faire le 8 décembre : obligatoire pour entrer en Thaïlande, un formulaire par personne, accepté seulement dans les 3 jours avant l'arrivée (pas avant le 8 déc.). Gratuit, uniquement sur le site officiel tdac.immigration.go.th : attention aux faux sites payants. Pour remplir : Nationality → « FRA : FRENCH » ; Country of Residence → « FRA : FRENCH REPUBLIC » ; City/State of Residence → la région où l'on habite. Garder le QR code reçu sur le téléphone." },
    { icone: "🏦", date: "2026-12-07", titre: "Prévenir la banque du voyage à l'étranger", detail: "Signaler le séjour en Thaïlande du 10 au 20 déc. (dans l'appli ou auprès du conseiller) pour éviter un blocage de carte. En profiter pour vérifier les plafonds de paiement et de retrait à l'étranger, et les frais par retrait." },
    { icone: "📱", date: "2026-12-08", titre: "Prendre un forfait téléphone pour la Thaïlande", detail: "La Thaïlande est hors de l'Union européenne : sans option, l'internet mobile coûte très cher. Au choix : option internationale chez son opérateur, eSIM à installer avant le départ, ou carte SIM thaïe à l'aéroport de Phuket (passeport demandé). Vérifier avant que le téléphone accepte les eSIM ou une autre carte SIM." },
    { icone: "✈️", date: "2026-12-09", titre: "Enregistrement en ligne du vol aller AF156", detail: "Vol AF156 du 10 déc. : ouvert 30 h avant le vol (le 9 vers 10:00), sur airfrance.fr ou l'appli. Choisir les sièges." },
    { icone: "✈️", date: "2026-12-19", titre: "Enregistrement en ligne du vol retour AF157", detail: "Vol AF157 du 20 déc. à 11:55 : ouvert 30 h avant, soit le 19 déc. à partir de 05:55 heure de Thaïlande (le 18 à 23:55 heure de Paris). Sur airfrance.fr ou l'appli, avant de quitter Koh Yao Yai. Choisir les sièges et garder les cartes d'embarquement sur le téléphone." },
    { icone: "🚐", date: "2026-12-13", titre: "Réserver le transfert Khao Sok → Railay", detail: "Départ de l'hôtel à 10:00 : environ 2 h de voiture jusqu'à l'embarcadère, puis environ 40 min de bateau jusqu'à Railay." },
    { icone: "🚤", date: "2026-12-16", titre: "Réserver le bateau Railay → Koh Yao Yai", detail: "Voir le point à vérifier : transfert de l'hôtel ou speedboat partagé." },
    { icone: "🚤", date: "2026-12-19", titre: "Réserver le retour Koh Yao Yai → Phuket", detail: "Demander à Koh Yao Yai Village : speedboat jusqu'à Phuket et taxi jusqu'au Himaphan Boutique Resort, à côté de l'aéroport." },
    { icone: "🏝️", date: "2026-12-18", titre: "Excursion dans la baie de Phang Nga", detail: "À réserver avec l'hôtel en arrivant à Koh Yao Yai (îles Hong, James Bond Island, Koh Panyee selon l'excursion)." },
  ],

  // Bingo des saveurs (accueil) : 16 cases, 4 × 4, cochées sur le téléphone de chacun
  bingo: [
    { emoji: "🍜", nom: "Pad thaï" },
    { emoji: "🍲", nom: "Tom yum" },
    { emoji: "🍛", nom: "Curry massaman" },
    { emoji: "🥬", nom: "Curry vert" },
    { emoji: "🥗", nom: "Som tam" },
    { emoji: "🍚", nom: "Khao pad (riz sauté)" },
    { emoji: "🍢", nom: "Satay" },
    { emoji: "🍝", nom: "Mee hokkien" },
    { emoji: "🥭", nom: "Riz gluant à la mangue" },
    { emoji: "🫓", nom: "Roti banane" },
    { emoji: "🥤", nom: "Shake de fruits" },
    { emoji: "🍺", nom: "Bière Singha ou Chang" },
    { emoji: "🧋", nom: "Cha yen (thé glacé)" },
    { emoji: "☕", nom: "Oliang (café glacé)" },
    { emoji: "🍋", nom: "Nam manao (citronnade)" },
    { emoji: "🫖", nom: "Nam anchan (thé bleu)" },
  ],

  // Check-list à cocher (onglet "À faire") : chacun coche sur son téléphone
  valise: [
    { items: ["Carte d'arrivée TDAC remplie (formalité d'entrée en Thaïlande)", "Enregistrement en ligne du vol aller AF156 fait", "Enregistrement en ligne du vol retour AF157 fait"] },
  ],

  // Liste de valise (onglet "À faire") : chacun coche sur son téléphone, ce qui est coché disparaît de la liste
  bagages: [
    { groupe: "📄 Papiers et argent", items: [
      "Passeport (valable au moins 6 mois après le retour)",
      "QR code de la carte TDAC sur le téléphone",
      "Cartes d'embarquement Air France sur le téléphone",
      "Carte bancaire, et une deuxième carte de secours",
      "Quelques euros en liquide",
      "Attestation d'assurance voyage",
      "Permis de conduire et permis international (si scooter)",
    ] },
    { groupe: "🔌 Électronique", items: [
      "Téléphone et son chargeur",
      "Adaptateur de prise (voir Infos)",
      "Batterie externe (en cabine, jamais en soute)",
      "Écouteurs",
      "Pochette étanche pour le téléphone",
    ] },
    { groupe: "👕 Vêtements", items: [
      "Maillots de bain (au moins 2)",
      "T-shirts et hauts légers",
      "Shorts et jupes",
      "Tenue qui couvre épaules et genoux (temples, Koh Yao Yai)",
      "Pantalon léger pour les soirées et les moustiques",
      "Pull ou sweat (avion et minivans climatisés)",
      "K-way ou veste de pluie légère",
      "Sous-vêtements et chaussettes",
      "Pyjama",
    ] },
    { groupe: "👟 Chaussures", items: [
      "Sandales qui vont dans l'eau",
      "Tongs",
      "Baskets légères (marche dans la jungle à Khao Sok)",
    ] },
    { groupe: "☀️ Plage et soleil", items: [
      "Crème solaire indice 50 (si possible sans danger pour les coraux)",
      "Après-soleil",
      "Lunettes de soleil",
      "Chapeau ou casquette",
      "Serviette de plage ou paréo",
      "Sac étanche pour les bateaux",
      "Masque et tuba",
    ] },
    { groupe: "💊 Santé et toilette", items: [
      "Anti-moustique zone tropicale",
      "Médicaments habituels et ordonnances",
      "Trousse à pharmacie : paracétamol, anti-diarrhéique, pansements, désinfectant",
      "Médicament contre le mal de mer (bateaux)",
      "Gel hydroalcoolique et mouchoirs",
      "Trousse de toilette (liquides de moins de 100 ml en cabine)",
    ] },
    { groupe: "✈️ Pour l'avion", items: [
      "Petit sac à dos (avion, puis excursions)",
      "Gourde vide (à remplir après la sécurité)",
      "Coussin de voyage, masque et bouchons d'oreilles",
      "Une tenue de rechange dans le bagage cabine",
    ] },
  ],

  // Réservations, affichées dans l'onglet "Réservations"
  // ref : seule la fin est affichée (le site est public). Les références complètes sont dans les e-mails.
  reservations: {
    vols: [
      {
        titre: "Paris ⇄ Phuket",
        pays: ["thailande"],
        compagnie: "Air France",
        segments: [
          { vol: "AF156", de: "Paris CDG", deTerm: "T2E", depart: "2026-12-10 15:50", a: "Phuket HKT", aTerm: "Intern.", arrivee: "2026-12-11 09:25" },
          { vol: "AF157", de: "Phuket HKT", deTerm: "Intern.", depart: "2026-12-20 11:55", a: "Paris CDG", aTerm: "T2E", arrivee: "2026-12-20 19:05" },
        ],
        note: "Boeing 777-300, classe Economy. Enregistrement en ligne 30 h avant chaque vol sur airfrance.fr ou l'appli.",
      },
    ],
    hebergements: [
      {
        titre: "Magical Mountain View Resort",
        sousTitre: "Khao Sok · au bord du parc national",
        du: "2026-12-11", au: "2026-12-13",
        adresse: "292/1 Moo 7 Khlong Sok, Khao Sok, Phanom, Surat Thani 84250",
        maps: "Magical Mountain View Resort, Khao Sok",
        detail: "Arrivée à partir de 14:00 · départ jusqu'à 12:00",
        statut: "Confirmé",
        ref: "•••0947",
      },
      {
        titre: "Railay Phutawan Resort",
        sousTitre: "Railay · 2 chambres Deluxe Double",
        du: "2026-12-13", au: "2026-12-16",
        adresse: "516 Moo 2, Railay Beach, Ao Nang, Krabi 81000",
        maps: "Railay Phutawan Resort",
        detail: "Arrivée à partir de 14:00 · départ jusqu'à 11:30 · Booking.com",
        statut: "Confirmé",
        ref: "•••8107",
        note: "Sur la colline entre Railay West (10 min à pied) et Railay East (5 à 7 min). Accès uniquement en bateau.",
      },
      {
        titre: "Koh Yao Yai Village",
        sousTitre: "Koh Yao Yai · 4 étoiles, face à la baie de Phang Nga",
        du: "2026-12-16", au: "2026-12-19",
        adresse: "78 Moo 4, Koh Yao Yai, Amphoe Koh Yao, Phang Nga 82160",
        maps: "Koh Yao Yai Village",
        detail: "Arrivée 14:00 – 18:00 · départ 8:00 – 12:00 · payé sur Booking.com",
        statut: "Confirmé",
      },
      {
        titre: "Himaphan Boutique Resort",
        sousTitre: "Phuket · Nai Yang, 2 Superior Villa Garden View",
        du: "2026-12-19", au: "2026-12-20",
        adresse: "60/16 Soi Naiyang 16, Moo 1, Sakhu, Thalang, Phuket 83110",
        maps: "Himaphan Boutique Resort, Phuket",
        detail: "Arrivée à partir de 14:00 · départ jusqu'à 13:00 · Booking.com",
        statut: "Confirmé",
        ref: "•••8723",
        note: "À moins de 1 km de l'aéroport. Plage de Nai Yang à environ 3 km.",
      },
    ],
    transports: [
      { titre: "Minivan aéroport de Phuket → Magical Mountain View Resort", date: "2026-12-11", heure: "09:25", statut: "Payé", detail: "Prise en charge à l'aéroport de Phuket après le vol AF156 (atterrissage 09:25), environ 2 h 30 à 3 h de route jusqu'à Khao Sok.", note: "Après les bagages, sortir par la porte 2 (Exit door 2, dehors) : le chauffeur attend avec une pancarte à notre nom. Sinon, appeler ou écrire sur WhatsApp à Jum, du resort.", tel: "+66954245381", whatsapp: "+66954245381" },
    ],
    activites: [
      { titre: "Excursion au lac Cheow Lan (bateau partagé)", date: "2026-12-12", heure: "08:45", statut: "Payé", detail: "« 1 Day Lake Tour – Diamond Cave » (bateau partagé), pour 4. Prise en charge à l'hôtel entre 08:45 et 09:15, retour entre 17:00 et 17:30. 2 000 THB par personne, déjà payé.", alerte: "À payer sur place en liquide : entrée du parc national, 340 THB par personne (1 360 THB pour 4), plus 20 THB par personne pour l'embarcadère.", lieu: "Ratchaprapha Dam, Cheow Lan Lake", tel: "+66954245381", whatsapp: "+66954245381" },
    ],
  },

  // Infos pratiques (onglet "Infos")
  infos: {
    thailande: {
      nom: "Thaïlande",
      nomLocal: "ประเทศไทย",
      photo: "img/thailande.jpg",
      drapeau: "🇹🇭",
      fuseau: "Asia/Bangkok",
      monnaie: "Baht (THB)",
      fiches: [
        { titre: "Urgences", lignes: ["Police touristique : 1155 (anglais)", "Police : 191", "Urgences médicales : 1669"] },
        { titre: "Entrée en Thaïlande", lignes: ["Passeport valable encore 6 mois après l'arrivée", "Pas de visa pour un séjour touristique court", "Carte d'arrivée en ligne (TDAC) à remplir avant le vol : voir À faire"] },
        { titre: "Décalage horaire", lignes: ["+6 h par rapport à la France en décembre", "Quand il est midi à Phuket, il est 6 h à Paris"] },
        { titre: "Électricité", lignes: ["Prises types A, B, C et O, 220 V", "Les prises françaises passent souvent, adaptateur conseillé"] },
        { titre: "Argent", lignes: ["Frais fixes à chaque retrait (environ 220 THB) : retirer de grosses sommes d'un coup", "Garder du liquide pour les bateaux, taxis et petits restaurants", "Négocier dans les marchés", "Pourboire apprécié mais pas obligatoire"] },
        { titre: "Météo en décembre", lignes: ["Saison sèche sur la mer d'Andaman : soleil, mer calme et claire", "Environ 25 à 32 °C", "Soleil très fort : crème solaire et chapeau, même par temps voilé"] },
        { titre: "Savoir-vivre", lignes: ["Épaules et genoux couverts dans les temples", "Koh Yao Yai est une île surtout musulmane : tenue correcte en dehors de la plage, alcool discret", "Ne jamais critiquer la famille royale", "Ne pas toucher la tête des gens"] },
        { titre: "Spécialités à goûter", lignes: ["Pad thaï : nouilles de riz sautées, crevettes ou poulet, cacahuètes", "Tom yum goong : soupe épicée et acidulée aux crevettes, citronnelle et galanga", "Massaman : curry doux aux cacahuètes et pommes de terre, d'origine musulmane, très présent dans le Sud", "Gaeng som et curry jaune du Sud (gaeng lueang) : au poisson, très relevés", "Som tam : salade de papaye verte (demander « mai phet » pour moins épicé)", "Curry vert (gaeng khiao wan) : au lait de coco et basilic thaï, souvent bien relevé", "Khao pad : riz sauté, simple et jamais trop épicé", "Satay : brochettes marinées, sauce aux cacahuètes", "Poisson et fruits de mer grillés au bord de l'eau, à Railay et Koh Yao Yai", "Khao niao mamuang : riz gluant à la mangue et au lait de coco"] },
        { titre: "Spécialités de Phuket", lignes: ["Mee hokkien : nouilles jaunes sautées aux fruits de mer", "Moo hong : porc braisé au poivre noir et à la sauce soja", "Khanom jeen : vermicelles de riz servis avec un curry, souvent au petit-déjeuner", "Ananas de Phuket, petit et très sucré"] },
        { titre: "À boire et en dessert", lignes: ["Noix de coco fraîche, à boire à la paille", "Cha yen : thé glacé au lait, orange vif", "Oliang : café noir glacé et sucré, à la thaïe", "Nam manao : citronnade au citron vert, sucrée et salée", "Nam anchan : infusion de fleurs de pois papillon, d'un bleu vif qui vire au violet avec du citron", "Bières thaïes : Singha et Chang, bien fraîches", "Shakes de fruits frais : mangue, ananas, fruit de la passion", "Roti : crêpe à la banane et au lait concentré, sur les stands de rue", "Sur Koh Yao Yai, île surtout musulmane : cuisine halal, peu de porc et d'alcool"] },
        { titre: "Santé", lignes: ["Boire de l'eau en bouteille", "Anti-moustique, surtout à Khao Sok le soir", "Bien s'hydrater avec la chaleur"] },
      ],
      phrases: [
        { fr: "Bonjour", local: "Sawasdee khrap (homme) / kha (femme)" },
        { fr: "Merci", local: "Khop khun khrap / kha" },
        { fr: "Pas de souci", local: "Mai pen rai" },
        { fr: "Combien ?", local: "Tao rai ?" },
        { fr: "Pas épicé, s'il vous plaît", local: "Mai phet" },
        { fr: "Délicieux", local: "Aroi" },
      ],
      credits: "Photos : V. Argenberg (CC BY 4.0, Wikimedia Commons), Koshyk (CC BY), Avec un sac sur le dos (CC BY), Andy Mitchell (CC BY-SA) sur Flickr, Unsplash",
    },
  },
};
