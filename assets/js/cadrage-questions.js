/* Questionnaire de cadrage de l'outil de gestion GWIT : paliers, sections et questions.
   Les valeurs enregistrées sont les libellés affichés.
   purpose : ce que le palier construit dans l'outil ; why : à quoi sert la question. */
(function () {
  var ACTIVITES = {
    supervision: "Supervision de travaux et contrôle terrain",
    expertise: "Analyse et revue de rapports de tiers pour un donneur d'ordre",
    qos: "Benchmarking QoS et audits de réseaux",
    inge: "Ingénierie télécom (études, plans directeurs, optimisation)",
    deploi: "Déploiement et installations télécom",
    conseilTel: "Conseil et formation télécom",
    infra: "Infrastructures et réseaux informatiques",
    cyber: "Cybersécurité et continuité",
    logiciel: "Logiciels et applications",
    materiel: "Fourniture de matériel et de licences",
    support: "Maintenance, support et infogérance",
    formIt: "Formations informatiques aux entreprises",
  };

  function act(keys) {
    return { q: "p1_activites", any: keys.map(function (k) { return ACTIVITES[k]; }) };
  }

  var M = {
    cockpit: "Cockpit de la Direction (indicateurs, alertes)",
    droits: "Utilisateurs, rôles et droits d'accès",
    clients: "Clients, affaires et appels d'offres",
    projets: "Projets et missions (jalons, livrables, temps passé)",
    facturation: "Devis, facturation et encaissements",
    supervision: "Supervision terrain (agents, contrôles, rapports au client)",
    revue: "Revue et expertise de rapports de tiers",
    qos: "Campagnes de benchmarking QoS",
    deploi: "Déploiement terrain et recette (PV, réserves, as-built)",
    qhse: "Contrôle QHSE avant intervention",
    achats: "Achats, stocks et négoce de matériel",
    licences: "Licences, garanties et renouvellements",
    support: "Support, maintenance et niveaux de service",
    formations: "Formations (sessions, participants, attestations)",
    equipes: "Équipes, experts consultants et sous-traitants",
    equipements: "Équipements de mesure et véhicules",
    depenses: "Dépenses, frais de mission et trésorerie",
    documents: "Documents et historique des modifications",
    portail: "Espace client en ligne",
    horsligne: "Application terrain utilisable sans connexion",
  };

  var activityModules = {};
  activityModules[ACTIVITES.supervision] = [M.supervision, M.qhse, M.equipes, M.horsligne];
  activityModules[ACTIVITES.expertise] = [M.revue, M.equipes];
  activityModules[ACTIVITES.qos] = [M.qos, M.equipements, M.depenses];
  activityModules[ACTIVITES.inge] = [M.equipes];
  activityModules[ACTIVITES.deploi] = [M.deploi, M.qhse, M.achats, M.equipements];
  activityModules[ACTIVITES.conseilTel] = [M.formations];
  activityModules[ACTIVITES.infra] = [M.achats];
  activityModules[ACTIVITES.cyber] = [M.support];
  activityModules[ACTIVITES.logiciel] = [M.licences];
  activityModules[ACTIVITES.materiel] = [M.achats, M.licences];
  activityModules[ACTIVITES.support] = [M.support, M.licences];
  activityModules[ACTIVITES.formIt] = [M.formations];

  window.GWIT_CADRAGE = {
    version: "2026-12-08b",
    baseModules: [M.cockpit, M.droits, M.clients, M.projets, M.facturation, M.documents],
    activityModules: activityModules,
    noteTypes: [
      { id: "besoin", label: "Besoin", hint: "ce que l'outil doit faire" },
      { id: "aspiration", label: "Aspiration", hint: "ce que vous visez à terme" },
      { id: "recommandation", label: "Recommandation", hint: "une façon de faire que vous conseillez" },
      { id: "contrainte", label: "Contrainte", hint: "une limite ou un interdit" },
      { id: "question", label: "Question", hint: "un point à nous poser ou à éclaircir" },
    ],
    paliers: [
      {
        id: "p1",
        title: "Vision et priorités",
        lead: "Ce que l'outil doit changer pour GWIT, et comment vous voulez piloter l'entreprise.",
        purpose: {
          why: "Ce palier fixe le cap. Il décide quelles activités l'outil couvre et ce que vous verrez en premier chaque matin.",
          builds: [
            "la liste des activités prises en charge, qui adapte la suite du questionnaire",
            "votre écran d'accueil : les indicateurs que vous choisissez ici",
            "la mesure du succès du projet, à laquelle nous nous engagerons",
          ],
        },
        sections: [
          {
            questions: [
              { id: "p1_activites", type: "multi", label: "Quelles activités l'outil doit-il couvrir ?", help: "Les questions des paliers suivants s'adaptent à votre choix.", why: "Chaque activité cochée ajoute à l'outil son propre circuit de travail (par exemple : mission de supervision, dossier de revue de rapport, campagne de mesures). Une activité oubliée ici devra être ajoutée plus tard, à un coût plus élevé.", options: Object.keys(ACTIVITES).map(function (k) { return ACTIVITES[k]; }), other: true },
              { id: "p1_autres_activites", type: "textarea", label: "Décrivez vos autres activités, même ponctuelles ou en projet", why: "L'outil doit pouvoir accueillir une activité nouvelle sans être refait. Connaître vos projets d'activité nous permet de le prévoir dès la conception." },
              { id: "p1_douleurs", type: "multi", label: "Qu'est-ce qui vous freine le plus aujourd'hui ?", why: "Ce sont les problèmes que la première version doit régler en priorité. Ils orientent l'ordre de construction.", options: [
                "Informations dispersées (Excel, WhatsApp, e-mails, papier)",
                "Pas de vision en temps réel sur les projets et les missions",
                "Rapports des agents terrain difficiles à collecter et à vérifier",
                "Retards sur les échéances et les jalons",
                "Rentabilité par projet ou par client difficile à connaître",
                "Relances clients et encaissements",
                "Suivi du matériel, du stock et des équipements",
                "Coordination des sous-traitants et des experts",
                "Dossiers d'appels d'offres longs à préparer",
                "Rapports clients longs à produire",
                "Contrôle de la sécurité des équipes sur le terrain",
                "Savoir-faire concentré sur quelques personnes",
              ], other: true },
              { id: "p1_probleme_un", type: "textarea", label: "Si l'outil ne devait régler qu'un seul problème, lequel serait-ce ?", why: "C'est la fonction que nous livrerons en premier et sur laquelle vous jugerez l'outil." },
              { id: "p1_resultats", type: "textarea", label: "Quels résultats concrets attendez-vous dans 12 mois ?", placeholder: "Exemple : connaître chaque lundi la marge de chaque mission en cours.", why: "Ces résultats deviennent les critères de réussite inscrits dans la proposition. Nous les mesurerons avec vous." },
              { id: "p1_indicateurs", type: "multi", label: "Quels indicateurs voulez-vous voir dès l'ouverture de l'outil ?", why: "Chaque indicateur coché devient une tuile de votre écran d'accueil. Un clic sur le chiffre ouvrira le détail (la mission, la facture, l'agent concerné).", options: [
                "Chiffre d'affaires par univers (Télécoms, Informatique)",
                "Marge par projet, par client et par ligne de service",
                "Carnet de commandes",
                "Encaissements et créances échues",
                "Avancement des projets et jalons en retard",
                "Agents présents sur le terrain et missions du jour",
                "Rapports en attente de revue ou de validation",
                "Occupation des équipes et des experts",
                "Respect des délais promis aux clients",
                "Offres en cours et taux de succès",
                "Stock et matériel immobilisé",
                "Incidents et contrôles de sécurité terrain",
                "Satisfaction des clients",
              ], other: true },
              { id: "p1_frequence", type: "single", label: "À quel rythme pilotez-vous l'activité ?", why: "Fixe la fréquence des alertes et des récapitulatifs automatiques que vous recevrez.", options: ["Chaque jour", "Chaque semaine", "Chaque mois"] },
              { id: "p1_supports", type: "multi", label: "Sous quelle forme voulez-vous recevoir ces informations ?", why: "Détermine si nous développons un récapitulatif par e-mail, par WhatsApp ou un affichage pour vos réunions.", options: ["À l'écran sur ordinateur", "Sur le téléphone", "Rapport PDF par e-mail", "Résumé par WhatsApp", "Réunion avec un tableau projeté"] },
              { id: "p1_ambition", type: "single", label: "Quelle ambition donnez-vous à cet outil ?", why: "Un outil qui sera un jour proposé à d'autres entreprises se conçoit différemment dès le départ (séparation des données de chaque entreprise cliente). C'est peu coûteux à prévoir maintenant, très coûteux à ajouter ensuite.", options: [
                "Outil interne à GWIT",
                "Outil interne, ouvert ensuite à nos clients (suivi de leurs missions)",
                "Outil interne qui pourra être proposé à d'autres entreprises par notre pôle Logiciels",
              ] },
            ],
          },
        ],
      },
      {
        id: "p2",
        title: "Organisation et utilisateurs",
        lead: "Qui utilisera l'outil, qui valide quoi, et jusqu'où l'ouvrir à l'extérieur.",
        purpose: {
          why: "Ce palier dessine les comptes et les droits. Chacun ne verra que ce qui le concerne, et chaque décision importante passera par la bonne personne.",
          builds: [
            "les profils d'utilisateurs et ce que chacun peut voir, saisir ou valider",
            "les circuits de validation (devis, achats, rapports, factures)",
            "les accès réservés aux agents terrain, sous-traitants ou clients",
            "le dimensionnement technique et le coût d'exploitation, selon le nombre d'utilisateurs",
          ],
        },
        sections: [
          {
            questions: [
              { id: "p2_effectifs", type: "counts", label: "Combien de personnes par profil utiliseront l'outil ?", help: "Une estimation suffit.", why: "Chaque profil reçoit un écran adapté : un agent terrain voit ses missions du jour sur téléphone, un analyste voit ses rapports à revoir, la Direction voit tout. Le nombre de personnes fixe la taille du serveur et le coût d'exploitation.", rows: [
                "Direction", "Opérations et chefs de projet", "Agents et superviseurs terrain", "Analystes et experts (revue de rapports)",
                "Ingénieurs et consultants", "Techniciens", "Commercial", "Administration et finance", "Achats et logistique",
                "Support informatique", "Formateurs",
              ] },
              { id: "p2_externes", type: "multi", label: "Quels acteurs extérieurs devront y accéder ?", why: "Un accès extérieur demande un espace séparé et sécurisé. Par exemple, un donneur d'ordre qui consulte l'avancement de sa mission ou un sous-traitant qui dépose son rapport.", options: ["Agents ou superviseurs non salariés", "Sous-traitants", "Experts consultants indépendants", "Clients et donneurs d'ordre", "Fournisseurs", "Partenaires", "Aucun"] },
              { id: "p2_implantations", type: "text", label: "Implantations et zones d'intervention", placeholder: "Exemple : siège à Abidjan, missions dans toute la Côte d'Ivoire et dans la sous-région.", why: "Sert à organiser les missions par zone et à prévoir le travail sans réseau dans les zones mal couvertes." },
              { id: "p2_entites", type: "single", label: "L'outil doit-il gérer plusieurs sociétés ou entités ?", why: "Plusieurs entités impliquent des factures, des comptes et des tableaux de bord séparés. C'est une décision d'architecture à prendre dès le début.", options: ["Non, GWIT uniquement", "Oui, dès le départ", "Plus tard"] },
              { id: "p2_entites_detail", type: "text", label: "Lesquelles ?", when: { q: "p2_entites", any: ["Oui, dès le départ", "Plus tard"] } },
              { id: "p2_validations", type: "textarea", label: "Qui valide quoi aujourd'hui ?", placeholder: "Exemple : un rapport d'agent est validé par le superviseur, puis par le chef de projet avant envoi au client ; les devis au-delà de 5 000 000 FCFA sont validés par le gérant.", why: "Chaque validation décrite ici devient une étape dans l'outil : la personne suivante est prévenue, rien ne part au client sans l'accord prévu." },
              { id: "p2_seuil", type: "number", label: "Montant à partir duquel votre validation est obligatoire (FCFA)", suffix: "FCFA", why: "Au-delà de ce montant, l'outil bloquera l'envoi d'un devis ou d'une commande tant que vous ne l'avez pas validé." },
              { id: "p2_droits", type: "single", label: "Voulez-vous pouvoir créer et modifier vous-même les rôles et les droits d'accès ?", why: "Si oui, nous livrons un écran pour adapter les droits quand l'organisation change, sans nous appeler.", options: ["Oui, sans faire appel à un développeur", "Non, des rôles fixes suffisent"] },
              { id: "p2_referent", type: "text", label: "Qui sera le référent du projet chez GWIT, et son suppléant ?", why: "Le référent valide les écrans au fil de la construction et participe à la démonstration de chaque étape." },
            ],
          },
        ],
      },
      {
        id: "p3",
        title: "Activités et processus",
        lead: "Comment chaque activité se déroule aujourd'hui. Seules les activités choisies au palier 1 apparaissent.",
        purpose: {
          why: "C'est le cœur du sur-mesure. Nous reproduisons dans l'outil la façon dont GWIT travaille réellement, étape par étape, plutôt que d'imposer un logiciel standard.",
          builds: [
            "le circuit de chaque activité : de la demande du client jusqu'à la facture",
            "les fiches et formulaires que vos équipes rempliront (rapport d'agent, grille de revue, PV…)",
            "les documents que l'outil produira automatiquement pour vos clients",
            "les alertes : mission en retard, rapport non rendu, délai client dépassé",
          ],
        },
        sections: [
          {
            title: "Commercial et appels d'offres",
            questions: [
              { id: "p3_origine", type: "multi", label: "D'où viennent vos affaires ?", why: "Permet de suivre d'où viennent vos contrats et lesquels rapportent le plus.", options: ["Appels d'offres publics", "Consultations privées", "Contrats-cadres et clients récurrents", "Partenaires constructeurs ou intégrateurs", "Site web et réseaux sociaux", "Recommandations"], other: true },
              { id: "p3_offres_mois", type: "single", label: "Combien d'offres ou de devis émettez-vous par mois ?", why: "Au-delà de quelques offres par mois, un suivi des opportunités avec relances devient rentable.", options: ["Moins de 5", "5 à 15", "15 à 40", "Plus de 40"] },
              { id: "p3_parcours", type: "textarea", label: "Décrivez le parcours d'une affaire, du premier contact à la commande signée.", why: "Ce parcours devient les étapes de votre suivi commercial. Vous verrez à tout moment où en est chaque affaire." },
              { id: "p3_besoins_com", type: "multi", label: "Que doit gérer l'outil côté commercial ?", why: "Chaque élément coché devient une fonction. Par exemple, la bibliothèque de références permet de constituer un dossier de soumission en quelques minutes.", options: [
                "Fiches clients et contacts", "Suivi des opportunités", "Veille et calendrier des appels d'offres",
                "Bibliothèque de références, attestations et CV pour les soumissions", "Génération des devis",
                "Cautions et garanties bancaires", "Bons de commande des clients", "Contrats-cadres et avenants",
              ], other: true },
              { id: "p3_demandes_site", type: "single", label: "Les demandes reçues par le site arrivent aujourd'hui dans un outil de suivi. Que faut-il en faire ?", why: "Évite de gérer deux listes de prospects en parallèle.", options: ["Le garder et le relier au nouvel outil", "Le remplacer par le nouvel outil", "Je ne sais pas"] },
            ],
          },
          {
            title: "Supervision de travaux et contrôle terrain",
            when: act(["supervision"]),
            questions: [
              { id: "p3_svn_donneurs", type: "multi", label: "Pour le compte de qui supervisez-vous ?", why: "Chaque donneur d'ordre a ses exigences de rapport. L'outil produira le rapport au format attendu par chacun.", options: ["Opérateurs télécoms", "TowerCo", "Régulateur", "État et collectivités", "Bailleurs et projets financés", "Entreprises privées"], other: true },
              { id: "p3_svn_objets", type: "multi", label: "Que supervisent vos agents ?", why: "Définit les grilles de contrôle que l'agent remplira sur son téléphone pour chaque type de travaux.", options: ["Déploiement de sites télécoms", "Génie civil et pylônes", "Énergie (groupes, solaire, batteries)", "Fibre optique et transmission", "Maintenance réalisée par des sous-traitants", "Installations informatiques et réseaux"], other: true },
              { id: "p3_svn_agents", type: "number", label: "Combien d'agents de supervision mobilisez-vous en période normale ?", why: "Dimensionne le planning et l'application mobile. Au-delà de quelques agents, la répartition automatique des missions fait gagner du temps." },
              { id: "p3_svn_volume", type: "single", label: "Combien de missions ou de visites de supervision par mois ?", why: "Indique le volume de rapports à traiter et donc l'intérêt d'automatiser leur vérification.", options: ["Moins de 20", "20 à 100", "100 à 500", "Plus de 500"] },
              { id: "p3_svn_remontee", type: "multi", label: "Comment les agents vous transmettent-ils leurs constats aujourd'hui ?", why: "Nous partons de vos habitudes pour que l'outil soit adopté sans résistance par les agents.", options: ["Photos et messages WhatsApp", "Fiches papier", "Fichiers Excel ou Word", "Appels téléphoniques", "Un outil du client"], other: true },
              { id: "p3_svn_capter", type: "multi", label: "Que doit enregistrer l'agent pendant une mission ?", why: "Chaque élément coché apparaîtra dans la fiche de mission de l'agent. Les photos datées et géolocalisées prouvent au client que la visite a bien eu lieu.", options: [
                "Arrivée et départ sur site (pointage)", "Grille de contrôle par type de travaux", "Non-conformités et réserves",
                "Photos datées et géolocalisées", "Avancement des travaux en pourcentage", "Présence et conformité de sécurité des équipes contrôlées",
                "Signature du responsable de chantier", "Rapport journalier", "Rapport hebdomadaire de synthèse au client",
              ], other: true },
              { id: "p3_svn_validation", type: "textarea", label: "Que se passe-t-il entre le constat de l'agent et le rapport remis au client ?", placeholder: "Exemple : l'agent envoie ses photos, le superviseur vérifie, le chef de projet rédige la synthèse, le gérant valide l'envoi.", why: "Ce circuit devient le parcours de validation des rapports : chacun sait ce qu'il a à vérifier et le client reçoit un rapport contrôlé." },
              { id: "p3_svn_facturation", type: "single", label: "Comment la supervision est-elle facturée ?", why: "Détermine ce que l'outil compte automatiquement pour préparer la facture : jours d'agent, visites, sites ou forfait.", options: ["Par jour d'agent", "Par visite ou par site", "Forfait mensuel", "Selon le contrat"] },
              { id: "p3_svn_reseau", type: "single", label: "Les agents ont-ils une connexion fiable sur les sites ?", why: "Si le réseau manque, l'application devra enregistrer sur le téléphone puis envoyer plus tard. C'est un choix technique structurant.", options: ["Oui, en général", "Souvent non", "Cela dépend des zones"] },
            ],
          },
          {
            title: "Analyse et revue de rapports de tiers",
            when: act(["expertise"]),
            questions: [
              { id: "p3_rev_demandeurs", type: "multi", label: "Qui vous confie ces analyses ?", why: "Chaque demandeur peut avoir son propre format d'avis et ses propres délais. L'outil les appliquera automatiquement.", options: ["Régulateur", "Opérateurs", "TowerCo", "État et bailleurs", "Entreprises privées"], other: true },
              { id: "p3_rev_types", type: "multi", label: "Quels documents analysez-vous ?", why: "Chaque type de document recevra sa grille d'analyse, pour que deux analystes jugent de la même façon.", options: ["Rapports de mesures de qualité de service", "Études et dossiers d'ingénierie", "Dossiers de fin de travaux (as-built)", "Rapports d'audit", "Offres techniques et dossiers d'appel d'offres", "Rapports de supervision d'autres prestataires"], other: true },
              { id: "p3_rev_volume", type: "single", label: "Combien de rapports par mois ?", why: "Fixe le besoin de répartition entre analystes et de suivi des délais.", options: ["Moins de 5", "5 à 20", "20 à 50", "Plus de 50"] },
              { id: "p3_rev_parcours", type: "textarea", label: "Décrivez le parcours d'un rapport, de sa réception à la remise de votre avis.", placeholder: "Exemple : réception par e-mail, affectation à un analyste, analyse selon une grille, relecture par un expert senior, validation du gérant, envoi de l'avis.", why: "Ce parcours devient les étapes du dossier de revue. Vous verrez qui a chaque rapport en main et depuis combien de jours." },
              { id: "p3_rev_grille", type: "single", label: "Utilisez-vous une grille d'analyse standard ?", why: "Une grille dans l'outil rend les avis homogènes, plus rapides à rédiger, et permet de comparer les prestataires analysés dans le temps.", options: ["Oui, une grille par type de document", "Oui, une grille commune", "Non, chaque analyste fait à sa façon", "Le demandeur fournit sa grille"] },
              { id: "p3_rev_livrable", type: "multi", label: "Que remettez-vous au demandeur ?", why: "L'outil pourra générer ces livrables à partir de l'analyse saisie, sans ressaisie dans Word.", options: ["Avis de conformité", "Rapport de revue détaillé", "Liste des écarts et des réserves", "Note de synthèse pour la direction du demandeur", "Présentation en réunion"], other: true },
              { id: "p3_rev_delai", type: "text", label: "Quels délais de remise vous impose-t-on ?", why: "L'outil comptera les jours restants pour chaque rapport et vous alertera avant le dépassement." },
              { id: "p3_rev_confidentialite", type: "single", label: "Ces documents sont-ils confidentiels ?", why: "Si oui, chaque dossier ne sera visible que par les analystes affectés, et chaque consultation sera tracée.", options: ["Oui, très sensibles", "Oui, pour certains demandeurs", "Non"] },
            ],
          },
          {
            title: "Benchmarking QoS et audits",
            when: act(["qos"]),
            questions: [
              { id: "p3_qos_types", type: "multi", label: "Quels types de campagnes menez-vous ?", why: "Chaque type de campagne aura son modèle de planification et de rapport.", options: ["Mesures en voiture (voix et données)", "Mesures à pied et en intérieur", "Comparaisons multi-opérateurs", "Audits pour le régulateur", "Mesures de l'expérience des usagers", "Audits d'infrastructures passives et actives"], other: true },
              { id: "p3_qos_clients", type: "multi", label: "Pour quels clients ?", options: ["Régulateur", "Opérateurs", "TowerCo", "Entreprises"] },
              { id: "p3_qos_volume", type: "single", label: "Combien de campagnes par an ?", options: ["1 à 3", "4 à 10", "Plus de 10"] },
              { id: "p3_qos_suivi", type: "multi", label: "Que faut-il suivre pendant une campagne ?", why: "Permet de connaître chaque soir l'avancement des mesures et le coût réel de la campagne.", options: [
                "Planification des zones et des parcours", "Équipes et véhicules mobilisés", "Kits et appareils de mesure (étalonnage, licences)",
                "Avancement quotidien des mesures", "Fichiers de mesures collectés", "Indicateurs et seuils de qualité",
                "Production et validation des rapports", "Frais de mission (carburant, hébergement, indemnités)",
              ], other: true },
              { id: "p3_qos_outils", type: "text", label: "Avec quels outils de mesure et de traitement travaillez-vous ?", why: "Nous vérifierons si l'outil peut récupérer leurs résultats directement." },
            ],
          },
          {
            title: "Ingénierie télécom",
            when: act(["inge"]),
            questions: [
              { id: "p3_inge_suivi", type: "multi", label: "Que faut-il suivre sur une mission d'ingénierie ?", why: "Le temps passé par consultant, rapproché du prix vendu, donne la marge réelle de chaque étude.", options: ["Livrables et leurs versions", "Validation des livrables par le client", "Temps passé par consultant", "Données d'entrée reçues du client", "Planning et jalons", "Coûts des experts externes"], other: true },
              { id: "p3_inge_detail", type: "textarea", label: "Précisions sur vos missions d'ingénierie" },
            ],
          },
          {
            title: "Déploiement et installations",
            when: act(["deploi"]),
            questions: [
              { id: "p3_deploi_volume", type: "single", label: "Combien de sites traitez-vous par an ?", options: ["Moins de 20", "20 à 100", "100 à 500", "Plus de 500"] },
              { id: "p3_deploi_suivi", type: "multi", label: "Que faut-il suivre sur un déploiement ?", why: "Chaque élément devient une étape du dossier de site, jusqu'au PV signé qui déclenche la facture.", options: [
                "Recherche de sites, baux et autorisations", "Planning de déploiement", "Affectation des équipes et sous-traitants",
                "Matériel envoyé sur chaque site", "Contrôles de sécurité avant intervention (habilitations, EPI)", "Photos datées et géolocalisées",
                "Recette, PV et réserves", "Dossiers de fin de travaux (as-built)", "Facturation par jalon",
              ], other: true },
            ],
          },
          {
            title: "Formations (télécoms et informatique)",
            when: act(["conseilTel", "formIt"]),
            questions: [
              { id: "p3_form_volume", type: "single", label: "Combien de sessions par an ?", options: ["Moins de 10", "10 à 30", "Plus de 30"] },
              { id: "p3_form_suivi", type: "multi", label: "Que faut-il gérer ?", why: "L'outil pourra produire convocations, feuilles de présence et attestations sans ressaisie.", options: [
                "Catalogue des formations", "Sessions en entreprise et sessions ouvertes", "Inscriptions et convocations", "Feuilles de présence",
                "Évaluations des participants", "Attestations et certificats", "Formateurs internes et externes", "Salles et matériel",
                "Dossiers de financement de la formation", "Facturation des sessions",
              ], other: true },
            ],
          },
          {
            title: "Projets informatiques (infrastructures, cybersécurité, logiciels)",
            when: act(["infra", "cyber", "logiciel"]),
            questions: [
              { id: "p3_it_types", type: "multi", label: "Quels projets informatiques menez-vous aujourd'hui ?", why: "Chaque type de projet reçoit son modèle d'étapes et de livrables, pour démarrer un nouveau projet en quelques minutes.", options: ["Câblage et réseaux d'entreprise", "Salles serveurs et virtualisation", "Audits et durcissement de sécurité", "Développement de logiciels et d'applications", "Sites web et portails", "Messagerie et outils collaboratifs", "Vidéosurveillance et contrôle d'accès"], other: true },
              { id: "p3_it_suivi", type: "multi", label: "Que faut-il gérer sur ces projets ?", why: "Ce qui est coché sera suivi projet par projet et, pour les échéances, déclenchera des alertes avant expiration.", options: [
                "Jalons, tâches et temps passé", "Documentation technique et schémas", "Inventaire du parc informatique des clients",
                "Constats d'audit et plans d'action", "Incidents de sécurité", "Développements : demandes, versions, recettes",
                "Hébergements et noms de domaine des clients", "Échéances de certificats, de licences et de domaines",
              ], other: true },
              { id: "p3_it_detail", type: "textarea", label: "Décrivez un projet informatique type, en détail", why: "Un exemple réel nous permet de vérifier que l'outil couvre tout le déroulé, y compris les cas particuliers." },
            ],
          },
          {
            title: "Fourniture de matériel et de licences",
            when: act(["materiel"]),
            questions: [
              { id: "p3_mat_stock", type: "single", label: "Comment gérez-vous le matériel ?", why: "Sans stock, l'outil suit des commandes ; avec un magasin, il gère aussi entrées, sorties et inventaires.", options: ["Achat à la commande, sans stock", "Petit stock tampon", "Un ou plusieurs magasins"] },
              { id: "p3_mat_suivi", type: "multi", label: "Que faut-il suivre ?", options: [
                "Catalogue et prix", "Fournisseurs et distributeurs", "Demandes de prix et comparaison des offres", "Commandes aux fournisseurs",
                "Importation et dédouanement", "Numéros de série", "Livraisons et bons de livraison", "Garanties et retours",
                "Licences et dates de renouvellement", "Marge par affaire",
              ], other: true },
            ],
          },
          {
            title: "Maintenance et support",
            when: act(["support"]),
            questions: [
              { id: "p3_sup_contrats", type: "number", label: "Combien de contrats de maintenance ou de support sont actifs ?" },
              { id: "p3_sup_suivi", type: "multi", label: "Que faut-il gérer ?", why: "L'outil chronométrera chaque demande et vous alertera avant que le délai promis au client soit dépassé.", options: [
                "Demandes d'assistance (tickets)", "Délais garantis par contrat", "Contrats et renouvellements", "Interventions préventives planifiées",
                "Rapports d'intervention signés", "Astreintes", "Facturation récurrente", "Base de solutions connues",
              ], other: true },
              { id: "p3_sup_canaux", type: "multi", label: "Par quels canaux vos clients vous sollicitent-ils ?", options: ["Téléphone", "WhatsApp", "E-mail", "Espace client en ligne"] },
            ],
          },
          {
            title: "Fonctions transverses",
            questions: [
              { id: "p3_transverses", type: "multi", label: "Quelles fonctions internes l'outil doit-il couvrir ?", why: "Ces fonctions alimentent le calcul de la marge réelle : sans les dépenses et les frais de mission, la marge reste estimée.", options: [
                "Achats et dépenses", "Équipements, outillage et véhicules", "Dossiers du personnel, congés et absences",
                "Habilitations et certifications des équipes", "Paie", "Notes de frais et missions", "Trésorerie et banques",
                "Documents et archives", "Sécurité et qualité (QHSE)",
              ], other: true },
              { id: "p3_compta", type: "single", label: "Comment est tenue la comptabilité ?", why: "Détermine le format d'export vers votre comptabilité, pour éviter toute ressaisie.", options: ["En interne, avec un logiciel comptable", "Par un cabinet externe", "Les deux"] },
            ],
          },
        ],
      },
      {
        id: "p4",
        title: "Données et outils existants",
        lead: "Ce que vous utilisez aujourd'hui, ce qu'il faut reprendre et ce qu'il faut relier.",
        purpose: {
          why: "Ce palier évite de repartir de zéro et de saisir deux fois la même information.",
          builds: [
            "le plan de reprise de vos fichiers existants au démarrage",
            "les connexions avec vos autres outils (messagerie, WhatsApp, comptabilité, banque)",
            "les modèles de documents que l'outil générera à vos couleurs",
          ],
        },
        sections: [
          {
            questions: [
              { id: "p4_outils", type: "multi", label: "Quels outils utilisez-vous aujourd'hui ?", why: "Ce qui marche bien chez vous sera conservé ou relié ; ce qui fait perdre du temps sera remplacé.", options: ["Excel ou Google Sheets", "WhatsApp", "Messagerie e-mail", "Logiciel comptable", "Logiciel de facturation", "Outil de suivi des demandes du site", "Registres papier"], other: true },
              { id: "p4_logiciels", type: "text", label: "Noms des logiciels utilisés (comptabilité, facturation, autres)" },
              { id: "p4_reprise", type: "multi", label: "Quelles données faut-il reprendre au démarrage ?", why: "Ces données seront importées et vérifiées avec vous avant la mise en service, pour que l'outil soit utile dès le premier jour.", options: ["Clients et contacts", "Projets et missions en cours", "Agents et leurs affectations", "Matériel et stock", "Contrats et échéances", "Personnel et habilitations", "Historique des factures", "Aucune"] },
              { id: "p4_volumes", type: "text", label: "Ordres de grandeur", placeholder: "Exemple : 150 clients, 40 missions en cours, 30 agents.", why: "Sert à estimer la charge de reprise et la taille du serveur." },
              { id: "p4_integrations", type: "multi", label: "Avec quoi l'outil doit-il communiquer ?", why: "Chaque connexion supprime une ressaisie. Certaines sont simples, d'autres ont un coût : ce choix entre dans le chiffrage.", options: ["Messagerie e-mail", "WhatsApp", "Mobile Money et paiement en ligne", "Banque", "Logiciel comptable", "Signature électronique", "Cartographie", "Agenda", "Microsoft 365 ou Google Workspace", "Facture normalisée électronique"], other: true },
              { id: "p4_documents", type: "multi", label: "Quels documents l'outil doit-il produire ?", why: "Chaque document coché sera généré en un clic, à l'image de GWIT, à partir des données déjà saisies.", options: ["Devis", "Factures", "Bons de commande", "Bons de livraison", "Rapports de supervision", "Avis et rapports de revue", "PV de recette", "Rapports d'intervention", "Rapports de campagne", "Attestations de formation", "Rapports de comité de pilotage"], other: true },
            ],
          },
        ],
      },
      {
        id: "p5",
        title: "Exigences et contraintes",
        lead: "Les conditions d'usage, de sécurité et de conformité à respecter.",
        purpose: {
          why: "Ce palier fixe les règles que l'outil doit respecter, en particulier vis-à-vis de vos clients opérateurs, du régulateur et de l'administration fiscale.",
          builds: [
            "le niveau de sécurité et de confidentialité des données",
            "le fonctionnement sur téléphone, avec ou sans réseau",
            "le lieu d'hébergement et les sauvegardes",
          ],
        },
        sections: [
          {
            questions: [
              { id: "p5_horsligne", type: "single", label: "Faut-il pouvoir travailler sans connexion sur le terrain ?", why: "Le travail sans réseau demande une application plus élaborée sur le téléphone. C'est l'un des choix qui pèsent le plus sur le délai et le coût.", options: ["Indispensable", "Utile", "Pas nécessaire"] },
              { id: "p5_appareils", type: "multi", label: "Sur quels appareils ?", options: ["Ordinateur", "Téléphone", "Tablette"] },
              { id: "p5_langues", type: "multi", label: "En quelles langues ?", why: "Une version anglaise est utile si vous livrez des rapports à des clients anglophones.", options: ["Français", "Anglais"] },
              { id: "p5_devises", type: "multi", label: "Avec quelles devises ?", options: ["FCFA", "Euro", "Dollar"] },
              { id: "p5_hebergement", type: "single", label: "Où l'outil doit-il être hébergé ?", why: "Détermine qui assure la disponibilité, les mises à jour de sécurité et les sauvegardes.", options: ["Sur un serveur sécurisé géré par notre équipe informatique", "Sur un serveur chez GWIT", "Sans préférence"] },
              { id: "p5_securite", type: "multi", label: "Quelles exigences de sécurité ?", why: "Vos clients opérateurs et le régulateur peuvent vous demander des garanties. Ce qui est coché sera en place et démontrable.", options: ["Double authentification", "Historique de qui a fait quoi", "Chiffrement des données sensibles", "Sauvegarde quotidienne avec test de restauration", "Cloisonnement des données par client et par mission", "Accès limité selon les horaires ou les lieux"] },
              { id: "p5_conformite", type: "multi", label: "Quelles obligations de conformité ?", options: ["Protection des données personnelles", "Exigences fiscales de facturation", "Exigences des opérateurs et du régulateur (confidentialité, sécurité)", "Démarche qualité (ISO 9001 ou équivalent)"], other: true },
              { id: "p5_interdits", type: "textarea", label: "Que l'outil ne doit-il surtout pas faire, ou changer ?", why: "Ces limites seront respectées et vérifiées à la recette." },
            ],
          },
        ],
      },
      {
        id: "p6",
        title: "Priorités, calendrier et budget",
        lead: "Ce qui doit venir en premier, à quelle échéance et dans quelle enveloppe.",
        purpose: {
          why: "Tout ne peut pas être livré en même temps. Ce palier décide ce qui entre dans la première version et ce qui vient ensuite.",
          builds: [
            "le contenu de la première version et des suivantes",
            "le calendrier de livraison et les étapes de démonstration",
            "le chiffrage et le mode de paiement de la proposition",
          ],
        },
        sections: [
          {
            questions: [
              { id: "p6_priorites", type: "priorities", label: "Classez chaque module", help: "« Pas concerné » retire le module du projet.", why: "« Indispensable au démarrage » = première version. « Important ensuite » = deuxième étape. Ce classement remplace nos hypothèses de phasage.", rows: Object.keys(M).map(function (k) { return M[k]; }), levels: ["Indispensable au démarrage", "Important ensuite", "Plus tard", "Pas concerné"] },
              { id: "p6_echeance", type: "date", label: "Date souhaitée pour la première mise en service", why: "Nous vous dirons si cette date est tenable avec le contenu choisi, ou ce qu'il faut décaler pour la tenir." },
              { id: "p6_echeance_raison", type: "text", label: "Qu'est-ce qui motive cette date ?" },
              { id: "p6_budget", type: "single", label: "Enveloppe envisagée pour la première version", why: "Permet de proposer un périmètre réaliste dès la première proposition, plutôt qu'un chiffrage hors de portée.", options: ["Moins de 5 millions FCFA", "5 à 10 millions FCFA", "10 à 20 millions FCFA", "20 à 40 millions FCFA", "Plus de 40 millions FCFA", "À définir après la proposition"] },
              { id: "p6_modele", type: "single", label: "Quel mode de financement préférez-vous ?", options: ["Paiement par étapes, puis abonnement mensuel d'exploitation", "Achat en une fois, puis contrat de maintenance", "À discuter"] },
              { id: "p6_formation", type: "multi", label: "Comment former les équipes ?", options: ["Session de prise en main", "Formation de référents internes", "Guide utilisateur", "Courtes vidéos"] },
              { id: "p6_atelier", type: "text", label: "Vos disponibilités pour un atelier de cadrage d'une demi-journée" },
            ],
          },
        ],
      },
      {
        id: "p7",
        title: "Votre organisation, vos questions",
        lead: "Expliquez avec vos mots comment vous voyez les choses, posez vos questions, faites vos recommandations.",
        purpose: {
          why: "Personne ne connaît GWIT mieux que vous. Ici, aucune case à cocher : votre vision de l'organisation prime sur nos hypothèses.",
          builds: [
            "l'organisation de l'outil telle que vous l'entendez",
            "des scénarios réels qui serviront de tests de recette (« l'outil fait-il ce que décrit le gérant ? »)",
            "la liste de vos questions, auxquelles nous répondrons par écrit avant l'atelier",
          ],
        },
        sections: [
          {
            title: "Comment vous entendez organiser les choses",
            questions: [
              { id: "p7_organisation", type: "textarea", label: "Comment voulez-vous organiser le travail avec l'outil ?", placeholder: "Qui fait quoi, qui contrôle qui, qui voit quoi, comment les missions sont attribuées, comment les informations remontent jusqu'à vous…", why: "Votre description devient la base de l'organisation des rôles, des écrans et des circuits de validation." },
              { id: "p7_journee_direction", type: "textarea", label: "Racontez votre journée idéale avec l'outil", placeholder: "Exemple : à 8 h, j'ouvre l'outil sur mon téléphone et je vois…", why: "Ce récit devient un scénario de test : à la livraison, nous le rejouerons avec vous." },
              { id: "p7_journee_terrain", type: "textarea", label: "Racontez la journée idéale d'un agent de supervision sur le terrain", why: "Sert à concevoir l'application mobile au plus près du travail réel de l'agent." },
              { id: "p7_journee_bureau", type: "textarea", label: "Racontez la journée idéale d'un analyste ou d'un chef de projet au bureau", why: "Sert à concevoir les écrans de traitement, de revue et de validation." },
            ],
          },
          {
            title: "Vos questions et recommandations",
            questions: [
              { id: "p7_questions", type: "textarea", label: "Les questions que vous voulez nous poser", help: "Sur le projet, la méthode, les délais, le coût, la sécurité, l'après-livraison… Vous pouvez aussi utiliser le bouton « Poser une question » à tout moment.", why: "Nous répondrons à chacune par écrit avant l'atelier." },
              { id: "p7_inspirations", type: "textarea", label: "Quels logiciels avez-vous vus ailleurs et appréciés ? Qu'aimiez-vous ?", why: "Nous en reprendrons les bonnes idées, adaptées à GWIT." },
              { id: "p7_reussite", type: "textarea", label: "Qu'est-ce qui vous fera dire, dans un an, que le projet est réussi ?" },
              { id: "p7_craintes", type: "textarea", label: "Quelles sont vos craintes sur ce projet ?", why: "Chaque crainte reçoit une réponse concrète dans la proposition (méthode, garantie ou étape de validation)." },
              { id: "p7_libre", type: "textarea", label: "Tout ce que vous souhaitez ajouter" },
            ],
          },
        ],
      },
    ],
  };
})();
