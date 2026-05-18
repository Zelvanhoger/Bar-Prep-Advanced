// data-plan.js — Le planning 10 semaines
window.BARBRI_PLAN = {
  examDate: "2026-07-28",
  startDate: "2026-05-20",
  weeks: [
    {
      num: 1,
      label: "Semaine 1",
      dates: "Mer 20 – Dim 24 mai",
      phase: "Lancement",
      phaseColor: "var(--c-very-light)",
      theme: "Lancement en douceur : Torts + premiers réflexes. Semaine courte (5 jours), pas de stress.",
      lectures: "Intro Barbri + Torts (full lecture ~4h) + Contracts intro (~2h)",
      mbeTarget: "100 questions (50 Torts + 50 diagnostic mixed)",
      essays: "Aucun — focus absorption + diagnostic",
      days: [
        { d: "Mer 20 mai", h: "5h", task: "Setup Barbri, lance le PSP, vidéo Welcome + intro MBE. Torts partie 1 (negligence)." },
        { d: "Jeu 21 mai", h: "7h", task: "Torts partie 2 (intentional torts) + partie 3 (strict liability/products). Outline en parallèle." },
        { d: "Ven 22 mai", h: "7h", task: "Finir Torts + 25 questions MBE Torts (analyse approfondie des erreurs)." },
        { d: "Sam 23 mai", h: "7h", task: "Contracts partie 1 (formation, UCC vs common law). 25 MBE Torts supplémentaires." },
        { d: "Dim 24 mai", h: "5h", task: "Diagnostic MBE 50 questions mixed (chronométré). Analyse + planning S2. Repos en soirée." }
      ],
      watch: "Ne panique pas si tu rates 60 % au diagnostic. La moyenne au début est ~40 %. La progression vient avec le volume."
    },
    {
      num: 2,
      label: "Semaine 2",
      dates: "Lun 25 – Dim 31 mai",
      phase: "Learning",
      phaseColor: "var(--c-very-light)",
      theme: "Première semaine pleine. Rythme Barbri. Premier essai MEE.",
      lectures: "Contracts complet + Criminal Law/Procedure + démarrage Evidence",
      mbeTarget: "200 questions (50 Contracts + 50 Crim + 100 mixed)",
      essays: "1 essai MEE rendu (probablement Contracts) — utilise Essay Architect d'abord",
      days: [
        { d: "Lun 25 mai (Memorial Day)", h: "6h", task: "Contracts partie 2 (defenses, parol evidence, third parties). Outline en parallèle." },
        { d: "Mar 26 mai", h: "7h", task: "Contracts partie 3 (breach, remedies). 30 MBE Contracts." },
        { d: "Mer 27 mai", h: "7h", task: "Criminal Law (homicide, inchoate, defenses). 20 MBE Contracts + 20 Crim." },
        { d: "Jeu 28 mai", h: "7h", task: "Criminal Procedure (4e/5e/6e Amendements, Miranda). 30 MBE Crim Law/Pro." },
        { d: "Ven 29 mai", h: "7h", task: "Evidence partie 1 (relevance, character, hearsay intro). 25 MBE mixed." },
        { d: "Sam 30 mai", h: "7h", task: "1er essai MEE Contracts en conditions (30 min). Auto-correction + soumets pour grading. 25 MBE." },
        { d: "Dim 31 mai", h: "5h", task: "Review erreurs semaine. Dashboard analytics. Plan S3. Coaching call si dispo." }
      ],
      watch: "Si tu n'as pas booké ton premier coaching call Barbri Premium, fais-le aujourd'hui. Les bons créneaux partent vite."
    },
    {
      num: 3,
      label: "Semaine 3",
      dates: "Lun 1 – Dim 7 juin",
      phase: "Learning",
      phaseColor: "var(--c-very-light)",
      theme: "La grosse semaine : Real Property + Con Law. Property est notoirement la plus difficile.",
      lectures: "Evidence (fin) + Real Property complet + Con Law (démarrage)",
      mbeTarget: "250 questions (50 Evidence + 100 Property + 50 Con Law + 50 mixed)",
      essays: "2 essais MEE rendus (Evidence + Crim Pro)",
      days: [
        { d: "Lun 1 juin", h: "7h", task: "Evidence partie 2 (hearsay exceptions FRE 803/804). 30 MBE Evidence." },
        { d: "Mar 2 juin", h: "7h", task: "Evidence partie 3 (impeachment, privileges) + 1 essai Evidence (30 min). 20 MBE." },
        { d: "Mer 3 juin", h: "7h", task: "Real Property partie 1 (estates, future interests, RAP). Dense — prends des notes manuscrites." },
        { d: "Jeu 4 juin", h: "7h", task: "Real Property partie 2 (landlord-tenant, easements, covenants). 30 MBE Property." },
        { d: "Ven 5 juin", h: "7h", task: "Real Property partie 3 (recording acts, mortgages). 30 MBE Property." },
        { d: "Sam 6 juin", h: "7h", task: "Con Law partie 1 (justiciability, federal powers). 1 essai Crim Pro." },
        { d: "Dim 7 juin", h: "5h", task: "Review semaine. 50 MBE mixed (chronométré, simulé d'une session d'1h40)." }
      ],
      watch: "Real Property est la matière où on rate le plus au MBE. Si tu es < 50 %, prévois un rattrapage Property en S6."
    },
    {
      num: 4,
      label: "Semaine 4",
      dates: "Lun 8 – Dim 14 juin",
      phase: "Learning",
      phaseColor: "var(--c-very-light)",
      theme: "Dernière semaine de « learning » des grosses matières MBE. Tu boucles les 7.",
      lectures: "Con Law (fin) + Civ Pro complet + Business Associations",
      mbeTarget: "300 questions (50 Con Law + 100 Civ Pro + 50 BA + 100 mixed)",
      essays: "2 essais MEE rendus (Property + Con Law)",
      days: [
        { d: "Lun 8 juin", h: "7h", task: "Con Law partie 2 (DPC, EPC, levels of scrutiny). 30 MBE Con Law." },
        { d: "Mar 9 juin", h: "7h", task: "Con Law partie 3 (First Amendment). 1 essai Property. 20 MBE." },
        { d: "Mer 10 juin", h: "7h", task: "Civ Pro partie 1 (SMJ, PJ, venue, Erie). 30 MBE Civ Pro." },
        { d: "Jeu 11 juin", h: "7h", task: "Civ Pro partie 2 (pleadings, joinder, class actions). 30 MBE." },
        { d: "Ven 12 juin", h: "7h", task: "Civ Pro partie 3 (discovery, MSJ, preclusion). 1 essai Con Law." },
        { d: "Sam 13 juin", h: "7h", task: "Business Associations (agency, partnership, corp, LLC). 25 MBE BA + 25 mixed." },
        { d: "Dim 14 juin", h: "5h", task: "Mid-point assessment Barbri. Review complet dashboard. 60 MBE cumulatives." }
      ],
      watch: "Tu viens de boucler les 7 matières MBE. Cap psychologique franchi. Le vrai travail : la PRATIQUE."
    },
    {
      num: 5,
      label: "Semaine 5",
      dates: "Lun 15 – Dim 21 juin",
      phase: "Transition",
      phaseColor: "var(--c-light-blue)",
      theme: "Transition : MEE-only allégés + démarrage MPT sérieux. Premier mini-simulé MBE.",
      lectures: "Conflict of Laws + Family Law + Trusts & Estates + Secured Trans (tous en survol) + MPT intensive",
      mbeTarget: "200 questions mixed",
      essays: "1 essai MEE + 2 MPT rendus (memo + brief)",
      days: [
        { d: "Lun 15 juin", h: "6h", task: "Conflict of Laws (3h survol) + Family Law (3h survol). Retirés du MEE — pas d'essai dédié." },
        { d: "Mar 16 juin", h: "6h", task: "Trusts & Estates (3h) + Secured Transactions (3h). 30 MBE mixed." },
        { d: "Mer 17 juin", h: "7h", task: "MPT lecture + 1er MPT en conditions (1h30). Auto-correction." },
        { d: "Jeu 18 juin", h: "7h", task: "2e MPT en conditions. Soumets les 2 pour grading. 30 MBE." },
        { d: "Ven 19 juin", h: "7h", task: "Mini-simulé MBE 100 questions (la moitié d'un vrai jour). Analyse approfondie." },
        { d: "Sam 20 juin", h: "7h", task: "1 essai MEE (sujet au hasard, vraie pioche). 40 MBE Property + Civ Pro." },
        { d: "Dim 21 juin", h: "5h", task: "Coaching call #2. Réajustement PSP pour S6-S10 selon faiblesses." }
      ],
      watch: "Si ton MBE est < 55 % au simulé du vendredi, reprioritise : plus de MBE, moins de lecture passive."
    },
    {
      num: 6,
      label: "Semaine 6",
      dates: "Lun 22 – Dim 28 juin",
      phase: "Mixed Practice",
      phaseColor: "var(--c-light-green)",
      theme: "Début du « mixed practice ». Plus de nouvelles vidéos. Pratique massive.",
      lectures: "Aucune nouvelle vidéo. Rapid Review Torts (1h) + Contracts (1h).",
      mbeTarget: "350 questions (50/jour, mixed sets)",
      essays: "3 essais MEE rendus (Torts, Contracts, Evidence)",
      days: [
        { d: "Lun 22 juin", h: "6h", task: "Rapid Review Torts. 50 MBE mixed. 1 essai Torts." },
        { d: "Mar 23 juin", h: "7h", task: "50 MBE mixed (chronométré). Revue erreurs Torts. CMR Torts lecture." },
        { d: "Mer 24 juin", h: "7h", task: "Rapid Review Contracts. 50 MBE mixed. 1 essai Contracts." },
        { d: "Jeu 25 juin", h: "7h", task: "50 MBE. CMR Contracts lecture. Soumets l'essai pour grading." },
        { d: "Ven 26 juin", h: "7h", task: "50 MBE mixed (à l'heure de l'examen : 9h-12h). 1 essai Evidence." },
        { d: "Sam 27 juin", h: "6h", task: "50 MBE. CMR Evidence. 1 MPT pour maintenir le rythme." },
        { d: "Dim 28 juin", h: "5h", task: "Analyse semaine. 50 MBE cumulatives. Repos en soirée — important." }
      ],
      watch: "Beaucoup ressentent un creux en S6 : impression de stagner. Normal. Le cerveau consolide. Continue."
    },
    {
      num: 7,
      label: "Semaine 7",
      dates: "Lun 29 juin – Dim 5 juillet",
      phase: "Mixed Practice",
      phaseColor: "var(--c-light-green)",
      theme: "Practice pure. Semaine intense. Vise 55-60 % au MBE en fin de semaine.",
      lectures: "CMR Crim Law/Pro + CMR Evidence + CMR Con Law",
      mbeTarget: "350 questions",
      essays: "3 essais MEE rendus (Crim Pro, Con Law, BA)",
      days: [
        { d: "Lun 29 juin", h: "7h", task: "CMR Crim Law/Pro. 50 MBE Crim. 1 essai Crim Pro." },
        { d: "Mar 30 juin", h: "7h", task: "50 MBE mixed. CMR Con Law. 1 essai Con Law." },
        { d: "Mer 1 juillet", h: "7h", task: "50 MBE. Direct Refresh activé sur tes points faibles." },
        { d: "Jeu 2 juillet", h: "7h", task: "50 MBE. CMR Evidence. 1 essai BA." },
        { d: "Ven 3 juillet", h: "6h", task: "50 MBE chronométré. Review intensive erreurs récurrentes." },
        { d: "Sam 4 juillet (Independence Day)", h: "5h", task: "Journée allégée : 50 MBE le matin. Repos après-midi (OK)." },
        { d: "Dim 5 juillet", h: "5h", task: "50 MBE cumulatives. Préparation mentale grand simulé S8." }
      ],
      watch: "Le 4 juillet, ralentis. Une journée à 50 % vaut mieux qu'une à 100 % suivie d'une crise."
    },
    {
      num: 8,
      label: "Semaine 8",
      dates: "Lun 6 – Dim 12 juillet",
      phase: "Simulé",
      phaseColor: "var(--c-light-green)",
      theme: "Le grand simulé Barbri. Conditions réelles. Mer+Jeu comme à l'examen.",
      lectures: "CMR Property + CMR Civ Pro + CMR BA",
      mbeTarget: "Simulé = 200 MBE. Hors simulé : 100 MBE de pratique.",
      essays: "Simulé inclut 6 MEE + 2 MPT",
      days: [
        { d: "Lun 6 juillet", h: "7h", task: "CMR Property (2h). 50 MBE Property. 1 essai Property." },
        { d: "Mar 7 juillet", h: "7h", task: "CMR Civ Pro. 50 MBE Civ Pro. 1 essai Civ Pro." },
        { d: "Mer 8 juillet", h: "8h", task: "SIMULÉ JOUR 1 — Matin : 6 MEE (3h). Après-midi : 2 MPT (3h). Conditions strictes." },
        { d: "Jeu 9 juillet", h: "8h", task: "SIMULÉ JOUR 2 — Matin : 100 MBE (3h). Après-midi : 100 MBE (3h). ÉPUISANT — c'est le but." },
        { d: "Ven 10 juillet", h: "4h", task: "Récupération. Analyse du simulé. Identification précise des trous." },
        { d: "Sam 11 juillet", h: "6h", task: "CMR BA. 50 MBE ciblées sur tes 2 pires matières du simulé." },
        { d: "Dim 12 juillet", h: "5h", task: "Coaching call #3 : debrief simulé. Plan d'attaque finale." }
      ],
      watch: "Score simulé MBE < 60 % ? Ne panique pas — la moyenne réelle à ce stade est ~58 %. Tu progresseras de 8-12 pts."
    },
    {
      num: 9,
      label: "Semaine 9",
      dates: "Lun 13 – Dim 19 juillet",
      phase: "Finition",
      phaseColor: "var(--c-light-gold)",
      theme: "Finition. Direct Refresh à fond. 2e lecture du CMR. Plus de nouveau matériel.",
      lectures: "CMR 2e lecture (toutes matières, ~30 min/matière)",
      mbeTarget: "300 questions via Direct Refresh ciblé",
      essays: "Highly-tested MEE : 4 essais sur les sujets les plus probables",
      days: [
        { d: "Lun 13 juillet", h: "7h", task: "CMR Torts + Contracts. 50 MBE Direct Refresh. 1 essai." },
        { d: "Mar 14 juillet", h: "7h", task: "CMR Crim + Evidence. 50 MBE. 1 essai." },
        { d: "Mer 15 juillet", h: "7h", task: "CMR Con Law + Civ Pro. 50 MBE. 1 essai." },
        { d: "Jeu 16 juillet", h: "7h", task: "CMR Property + BA. 50 MBE. 1 essai." },
        { d: "Ven 17 juillet", h: "6h", task: "MBE 50 mixed chronométré + 2e MPT de finition." },
        { d: "Sam 18 juillet", h: "6h", task: "Memorization day : tableaux clés (RAP, hearsay exceptions, Miranda). 50 MBE." },
        { d: "Dim 19 juillet", h: "5h", task: "Review CMR le plus faible. 30 MBE light. Repos en soirée." }
      ],
      watch: "À ce stade, ne lis PLUS les gros outlines. Que le CMR. Le cerveau consolide, pas d'ingestion neuve."
    },
    {
      num: 10,
      label: "Semaine 10",
      dates: "Lun 20 – Lun 27 juillet",
      phase: "Taper",
      phaseColor: "var(--c-light-gold)",
      theme: "Taper week. Volume en baisse, intensité maintenue. Sommeil non négociable.",
      lectures: "CMR 3e lecture (ultra-rapide). Black letter law flash cards.",
      mbeTarget: "150 MBE max (en baisse progressive)",
      essays: "Pas d'essais notés. Revue des essais passés notés par Barbri.",
      days: [
        { d: "Lun 20 juillet", h: "6h", task: "BLL : Torts + Contracts (flash + CMR). 40 MBE." },
        { d: "Mar 21 juillet", h: "6h", task: "BLL : Crim + Evidence. 40 MBE. Vérifie logistique (lieu, parking, ID)." },
        { d: "Mer 22 juillet", h: "6h", task: "BLL : Con Law + Civ Pro. 30 MBE. Imprime admission ticket." },
        { d: "Jeu 23 juillet", h: "5h", task: "BLL : Property + BA. 25 MBE. Test ExamSoft sur laptop." },
        { d: "Ven 24 juillet", h: "4h", task: "Quick CMR rotation. 15 MBE light. Repos après-midi." },
        { d: "Sam 25 juillet", h: "3h", task: "Lecture passive CMR matières faibles. AUCUNE pratique chronométrée. Couché 22h." },
        { d: "Dim 26 juillet", h: "2h", task: "Survol CMR le matin. Promenade. Prép matérielle. Couché 22h." },
        { d: "Lun 27 juillet", h: "0h", task: "REPOS TOTAL. Pas d'étude. Promenade, repas léger, couché 22h." }
      ],
      watch: "Le piège classique : pousser. Ne le fais pas. L'examen se joue sur sommeil + hydratation + confiance."
    }
  ]
};
