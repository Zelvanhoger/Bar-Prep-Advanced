# CHANGELOG

Toutes les modifications notables de **Operation Bar** sont documentées ici.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), et le projet adhère au [Semantic Versioning](https://semver.org/lang/fr/).

---

## [Unreleased]

Aucun changement en cours.

---

## [0.5.2] — 2026-05-15

### Added

- **🎲 Quick quiz** — bouton "Quick quiz" dans la toolbar des flashcards. Tire 10 cartes aléatoires parmi les 8 decks (matières MBE prioritaires + BA), mode flip + Su/Pas su comme le drill, avec scoring en live (`3 / 10 · Score : 2 · Evidence`) et verdict final coloré à la fin (`🎯 Excellent` / `👌 Solide` / `🔄 À retravailler` / `⚠ Reprends les outlines`). Boutons "Refaire un quiz" et "Terminer" en fin de série. Mutuellement exclusif avec drill et SRS. Aussi accessible via `Cmd+K → "Quick quiz"`.
- **🔖 Marque-pages dans les outlines** — bouton étoile (icône bookmark) à droite de chaque règle dans la section Outlines. Toggle on/off, persistance localStorage. Vue agrégée en haut de la section : "★ Mes marque-pages — N règles" groupée par matière, click sur un pill = scroll-to-rule avec flash visuel. Bouton "Afficher/Masquer". Backup inclus dans les exports JSON/Gist.
- **📅 Calendrier des reviews SRS — 7 jours** — nouvelle carte dans Analytics, vue histogramme vertical jour-par-jour des cartes dues. Today highlighté en bordeaux, segment rouge en bas des bars indiquant les cartes en retard. Tooltip détaillé au hover (date complète + nombre + overdue). Mise à jour automatique après chaque rating SRS.

### Changed

- **Dark mode polish** — audit complet des composants v0.5.0/0.5.1 :
  - Bug corrigé : variable `--c-bg-soft` (inexistante) remplacée par `--c-surface` partout dans la search outline et l'empty state — le fond de la barre de recherche était cassé.
  - `btn-srs` hover tints adaptés à la palette dark (couleurs warm bad/warn/good éclaircies).
  - Maturity bar SRS : couleurs vives en dark (#E08574 / #D8B463 / #88B377) au lieu des teintes light moins lisibles sur fond sombre.
  - Goal bar gradient "complete" : utilise `var(--c-gold)` au lieu de `#6B8A5E` hardcodé (rendu plus cohérent en dark).
  - `scratchpad-textarea`, `outline-search`, `bookmark-pill` : surface explicite en dark pour meilleure définition.
- **Backup version** bumpée à v3 (inclut `outline_bookmarks`). Les v2 et v1 restent importables (les nouvelles clés seront simplement absentes).
- **Service Worker** bump v6 → v7.

### Technical

- `flashState` étendu avec `quizMode`, `quizDeck`, `quizIdx`, `quizScore`, `quizAnswered`. Mutex bidirectionnel avec drill et SRS via `endQuickQuiz()` / `toggleQuickQuiz()`.
- `recordDrill`, `flipFlash`, `nextFlash`, `prevFlash` interceptés en mode quiz pour bloquer la navigation libre.
- `renderOutlineContent` étendu (override propre) pour injecter le bouton bookmark sur chaque rule.
- 1 nouvelle clé localStorage : `outline_bookmarks` (array de `{outline, sectionTitle, rule, addedAt}`).
- `computeUpcomingReviews(daysAhead)` parcourt tous les decks et bucketise par jour, gère les overdue (mis dans le bucket "today").

---

## [0.5.1] — 2026-05-15

Patch d'améliorations ciblées sur la friction quotidienne : recherche, export, robustesse.

### Added

- **🔍 Recherche dans les outlines** — input de filtrage en haut de la section Outlines (section 04). Filtre en live les ~250 règles condensées de la matière active, surligne les correspondances en fond bordeaux discret, compteur "X / Y règles" à droite, bouton ✕ pour effacer, `Esc` aussi. Recherche insensible aux accents et à la casse. Empty state explicite quand rien ne matche.
- **📊 Export CSV des Simulés** — bouton "Exporter en CSV" dans la toolbar de la section Simulés (cohérent avec MBE et Essais). Inclut le **score estimé /400** calculé automatiquement (barème DC : MBE % × 2 + MEE × 2 + MPT × 2).
- **🌱 Maturité des cartes SRS** — nouvelle stat dans le panneau SRS des flashcards : bar stackée Apprentissage (<7j de stabilité, rose) / Jeune (7-30j, ambre) / Mature (≥30j, vert sauge) avec décompte par catégorie. Permet de voir d'un coup d'œil combien de cartes sont vraiment ancrées long-terme.
- **🎯 Indicateurs "dues" sur le select des flashcards** — le dropdown matière affiche `(17 cartes · 5 dues)` quand il y a des cartes à réviser SRS dans le deck. Pas besoin d'entrer en mode SRS pour voir où il faut aller. Rafraîchi automatiquement après chaque rating.

### Changed

- **`store.set()`** retourne désormais `true`/`false` et gère les erreurs de quota localStorage : toast d'alerte une fois par 30s pour ne pas spammer, log console silencieux, l'app ne crashe plus si le storage est plein.
- **Service Worker** bump v5 → v6.

### Fixed

- `scrollIntoView` du command palette protégé par feature detection (déjà fait en interne en v0.5.0).

### Technical

- Aucune dépendance externe ajoutée.
- 1 nouveau bloc CSS (~150 lignes : `outline-search-*`, `outline-mark`, `srs-maturity-*`).
- Pattern de surlignage : split sur version normalisée du texte, reconstitution avec `<mark class="outline-mark">` autour des matches.

---

## [0.5.0] — 2026-05-15

### Added — Productivité & rétention

- **🎯 Spaced repetition (FSRS-like)** sur toutes les flashcards — algo simplifié inspiré de FSRS avec deux paramètres par carte (stabilité en jours, difficulté 1-10). Bouton "Révision SRS" dans la toolbar des flashcards qui exclut le mode drill. Queue calculée par date due, nouvelles cartes mises devant. Quatre boutons Again / Hard / Good / Easy après chaque flip, raccourcis clavier `1` / `2` / `3` / `4`, preview de l'intervalle suivant pour chaque rating. Historique des reviews stocké (cap 5000) pour calcul de rétention. Pas de retour arrière en mode SRS (anti-cheat).
- **⌘K Command palette** — overlay style Linear/Raycast déclenché par `Cmd/Ctrl + K`. Fuzzy search diacritic-insensitive sur ~30 actions groupées en 5 catégories : Navigation (10 sections), Actions (log MBE/essai/simulé, lancer SRS/drill/Pomodoro, éditer objectifs), Préférences (thème), Backup (JSON + Gist), Outlines par matière. Navigation `↑`/`↓` + `↵`, fermeture `Esc`. Aucune dépendance externe.
- **◎ Goal tracker hebdo** — objectifs par semaine ISO (Questions MBE, Essais MEE/MPT, Pomodoros focus) avec valeurs par défaut adaptées à la phase Barbri (Learning : 200Q/2 essais/24 pomos · Practice : 300Q/4 essais · Finition : taper à 200Q). Trois cartes progress bars sur Dashboard ET Today, marquage "complet" en bordeaux quand atteint, modale d'édition pour customiser, bouton "Restaurer les valeurs Barbri". Calcul live depuis MBE log, essay log et pomodoro log.

### Added — Bonus embarqués

- **📝 Bloc-notes du jour** — scratchpad libre dans la section Aujourd'hui, sauvegarde automatique debounce 500ms par date, chips des 5 dernières notes pour réimporter le contenu. Compte aussi comme jour d'étude si la note dépasse 10 caractères.
- **⏱ Log Pomodoro détaillé** — chaque session focus/pause horodatée et stockée (cap 200), nouvelle carte dans Analytics avec regroupement par jour, pellets symboliques (◉ focus / ◯ short / ◌ long) et tooltips. Total min de focus par jour.
- **📈 Rétention SRS** — carte Analytics avec histogramme journalier 30j (% de cartes "bien rappelées" pour les reviews avec daysSince ≥ 1), code couleur (bordeaux <65 %, neutre 65-80 %, vert ≥80 %), badge stats par deck en mode SRS (dues / apprises / nouvelles / rétention 30j).

### Changed

- **Service Worker** bump v3 → v5 pour invalider le cache et servir les nouvelles fonctionnalités.
- **Sauvegarde Gist** étendue : inclut maintenant `fsrs_state`, `fsrs_history`, `pomodoro_log`, `goals_by_week`, `daily_notes`.
- **Section Aujourd'hui** étendue avec carte objectifs + scratchpad sous le contenu principal.
- **Flashcards toolbar** : bouton "Révision SRS" ajouté entre le mode drill et les actions de navigation. Mode SRS et mode drill mutuellement exclusifs.

### Fixed

- `scrollIntoView` du command palette protégé par feature detection (évite crash sur environnements headless type jsdom, pas d'impact navigateurs réels).

### Technical

- Aucune dépendance externe ajoutée — FSRS implémenté à la main, command palette en vanilla JS.
- Total LOC : ~2990 JS (+1500 vs v0.4), ~2100 CSS, ~790 HTML.
- 5 nouvelles clés localStorage : `fsrs_state`, `fsrs_history`, `pomodoro_log`, `goals_by_week`, `daily_notes`.

---

## [0.5.0] — 2026-05-15

### Added — Productivité & rétention

- **🧠 Spaced repetition (FSRS-like) sur les flashcards** — algorithme de répétition espacée maison inspiré de FSRS. Chaque carte a un état persistant `{stability, difficulty, due, reps, lapses}`. Boutons de notation à 4 niveaux (`Again` / `Hard` / `Good` / `Easy`) avec preview live de l'intervalle suivant pour chaque rating. Queue de révision filtrée sur les cartes dont la date `due` est passée + cartes jamais vues prioritaires. Raccourcis clavier `1`/`2`/`3`/`4` après le flip. Toggle `Révision SRS` dans la toolbar flashcards (en plus du Mode drill, qui reste disponible). Banner d'info au top avec compteurs (à réviser / nouvelles / apprises) + ligne stats sous la carte (Dues, Apprises, Nouvelles, Rétention 30j).
- **⌨️ Command Palette `Cmd/Ctrl + K`** — modal flottant avec recherche fuzzy (insensible aux accents) sur ~30 actions : navigation entre les 10 sections, log MBE/essais/simulés direct, démarrer drill ou révision SRS, lancer un Pomodoro Focus, basculer le thème, ouvrir un outline par matière, backup JSON ou Gist. Navigation clavier (↑/↓/Enter/Esc), résultats groupés par catégorie, preview du raccourci. Backdrop blur, animations soignées.
- **🎯 Goal tracker hebdomadaire** — objectifs auto-générés selon la phase Barbri courante (Learning, Transition, Practice, Finition) : questions MBE, essais MEE/MPT, sessions Pomodoro. Carte goals sur le Dashboard (3 progress bars) et sur Aujourd'hui (vue compacte). Modal d'édition pour personnaliser par semaine ISO, bouton `Restaurer les valeurs Barbri` pour revenir au défaut. Progression calculée en live depuis les logs MBE, essais et Pomodoro de la semaine en cours.
- **📝 Bloc-notes du jour (scratchpad)** — éditeur de notes texte par date sur la section Aujourd'hui. Auto-save à 500 ms de debounce, indicateur visuel `✓ Enregistré`. Marque automatiquement la journée comme `study day` si > 10 caractères (impact streak). Chips de navigation vers les 5 dernières notes existantes avec restauration confirmée.
- **⏱️ Log Pomodoro détaillé** — chaque session terminée est tracée avec `{ts, mode, durationMin}`. Nouvelle carte `Sessions Pomodoro récentes` sur la section Analytics, groupée par jour (14 derniers), pellets visuels pour chaque session avec heure, distinction focus / pause. Cap à 200 sessions stockées.
- **📊 Rétention SRS** — nouvelle carte sur Analytics : histogramme journalier sur 30 jours du % de cartes bien rappelées (rating ≥ 3) parmi les reviews avec intervalle ≥ 1 jour. Indicateur global de rétention dans le header de la carte.

### Changed

- **Backup payload v1 → v2** — inclut désormais `fsrs_state`, `fsrs_history`, `pomodoro_log`, `goals_by_week`, `daily_notes`. La restauration depuis un backup v1 reste compatible (les nouveaux champs sont simplement absents).
- **Service Worker v3 → v4** — invalidation cache pour servir la nouvelle UI.
- **navigate()** — déclenche désormais aussi le re-render de la section Aujourd'hui (pour rafraîchir goals + scratchpad).
- **pomodoroFinish()** — pousse chaque session dans `pomodoro_log` et déclenche les renders de goals + log analytics.

### Technical

- Aucune dépendance externe ajoutée — algo FSRS, fuzzy search et histogramme SVG en code natif.
- Algorithme SRS pragmatique (pas du vrai FSRS-5 calibré, mais respecte la structure stability/difficulty/due et donne des intervalles cohérents). Si besoin de précision théorique plus tard, swap par `ts-fsrs` ou équivalent.
- Storage : 5 nouvelles clés localStorage (`fsrs_state`, `fsrs_history`, `pomodoro_log`, `goals_by_week`, `daily_notes`). Cap historique à 5000 reviews / 200 pomodoros pour éviter le bloat.
- Total LOC : ~2700 JS, ~2200 CSS, ~730 HTML.

---

## [0.4.0] — 2026-05-14

### Added — Add-ons productivité

- **🌙 Dark mode** — palette nuit chaude (encre profonde tirant chaude `#14110D`, accent bordeaux éclairci `#C9657A` pour le contraste), toggle dans la sidebar, raccourci clavier `Cmd/Ctrl + J`, mémorisation de la préférence en localStorage, détection automatique du système (`prefers-color-scheme`) au premier chargement. Mise à jour du meta `theme-color` pour la barre de statut PWA.
- **🔥 Streak tracker** — compteur de jours consécutifs d'activité avec icône flamme dans le footer sidebar, animation discrète quand actif aujourd'hui. Hooké à toutes les actions productives : sessions MBE, essais, simulés, drill flashcards, sessions Pomodoro. Reset automatique si une journée est sautée. Stockage en localStorage (`study_days`).
- **⏱️ Pomodoro timer** — widget flottant avec ring SVG progressif, 3 modes (Focus 25 min / Pause 5 / Pause 15), auto-switch entre Focus et Pause après chaque session, longue pause toutes les 4 sessions. Notification sonore via Web Audio API (deux bips), Browser Notification API si autorisée. Comptage des sessions du jour persisté. Le titre de l'onglet affiche le temps restant pendant un Focus. Raccourci clavier `P` pour ouvrir/fermer le widget.
- **📊 Section Analytics** (Section 09) — nouvelle section dédiée avec :
  - Heatmap d'activité GitHub-style sur les 71 jours de prep, niveau d'intensité par jour (5 niveaux), aujourd'hui surligné, jours futurs grisés, tooltips au survol
  - Courbe MBE cumulative en SVG natif avec lignes de référence (25/50/65/75 %)
  - Barchart Pomodoro 14 derniers jours
  - 4 stats supplémentaires : streak actuel, record streak, total jours d'étude (+ % du calendrier), temps MBE total + min/question moyen
  - Table de performance par matière détaillée avec sparklines des 5 dernières sessions et indicateur de tendance (▲/▼/—)
- **📤 Backup GitHub Gist** — sauvegarde/restauration des données locales via l'API GitHub. Création d'un Personal Access Token avec scope `gist` (lien direct fourni), sauvegarde dans un Gist privé, restauration avec confirmation. Token stocké uniquement en localStorage. Bouton additionnel "Télécharger JSON local" pour export hors-ligne.

### Changed

- **Réorganisation de la navigation** — 10 sections numérotées (au lieu de 9) : ajout de Section 09 Analytics. Tactiques passe de 09 à 10.
- **Service Worker** bump v2 → v3 pour invalider le cache et servir les nouvelles fonctionnalités.
- **Footer sidebar** restructuré pour accueillir countdown + streak côte à côte, suivi des 3 actions (Pomodoro, Thème, Bookmarklet).
- **Transitions thème** — toutes les surfaces et bordures animées en 0.4s `cubic-bezier` lors du switch dark/light.

### Technical

- Aucune dépendance externe ajoutée — charts en SVG natif, audio en Web Audio API.
- Total LOC : ~1500 JS, ~1700 CSS, ~640 HTML.

---

## [0.3.0] — 2026-05-14

### Added — PWA & déploiement

- **PWA installable** — `manifest.webmanifest` complet (icônes maskable, theme color, shortcuts), Service Worker (`sw.js`) avec stratégie network-first pour HTML et cache-first pour assets, fonctionnement offline une fois l'app ouverte.
- **Icônes** — génération des icônes PWA (192×192, 512×512, 180×180 Apple, favicons 16/32) avec le logo "B" bordeaux sur fond ivoire.
- **Bookmarklet Barbri** — script JS injectable dans Barbri Learn pour logger une session MBE en 5 secondes via une modale stylée, sans changer d'onglet. Génération dynamique de l'URL en fonction du domaine de déploiement (auto-adapté).
- **Page d'installation** (`bookmarklet.html`) — guide visuel avec drag-and-drop du bookmarklet vers la barre de favoris, instructions iPhone/iPad pour PWA via "Sur l'écran d'accueil", troubleshooting.
- **Auto-ouverture sur "Aujourd'hui"** — pendant la période de prep (20 mai → 28 juillet), l'app s'ouvre directement sur la tâche du jour au lancement, plutôt que sur le Dashboard.
- **Handler URL params** — l'app accepte `?mbe=1&q=25&c=18&subject=Torts&notes=...` pour import direct depuis le bookmarklet, avec toast de confirmation et nettoyage de l'URL après import.

### Added — Documentation

- **`DEPLOY.md`** — guide complet de déploiement sur GitHub Pages avec sous-domaine custom : 7 étapes détaillées, troubleshooting (DNS, HTTPS, cache SW), recommandations de naming (`bar.tondomaine.com`).
- **`README.md`** — refonte avec features, structure, raccourcis clavier, instructions PWA install (iOS/Mac/Chrome).
- **`.nojekyll`** + **`.gitignore`** + **`404.html`** — fichiers de configuration pour GitHub Pages.

### Technical

- Tous les fichiers prêts pour push direct à la racine d'un repo GitHub Pages.
- Test end-to-end Playwright du bookmarklet : injection sur page tierce → modale → redirect → session enregistrée.

---

## [0.2.0] — 2026-05-13

### Added — Enrichissement contenu

- **Outlines** — 2 nouveaux outlines complets :
  - **Business Associations** (8 sections, 35+ règles) : Agency, Partnership, LLP/LLC, Corp formation/shareholders/directors/officers, Fundamental changes, Securities (Rule 10b-5, Section 16b)
  - **MEE-only (survol)** (4 sections) : Conflict of Laws, Family Law, Trusts & Estates, Secured Transactions (UCC Art. 9) — les 4 matières retirées du MEE en juillet 2026 mais possibles au MPT
  - Total : 9 onglets, 66 sections, ~250 règles condensées
- **Flashcards** — 2 nouveaux decks :
  - **Business Associations** (20 cartes)
  - **★ Highly-Tested cross-matières** (30 cartes des règles les plus testées au MEE, taguées par matière)
  - Total : 176 cartes sur 9 decks
- **Mode Drill** — quiz interactif sur les flashcards. Tu retournes une carte puis marques "Su" (K) / "Pas su" (J). Stats par matière persistées (hit, miss, %), carte suivante automatique. Bouton "Mode drill" dans la toolbar des flashcards.
- **Section Simulés** (Section 08) — log des practice bar exams Barbri avec :
  - Formulaire : date, type (MBE 100/200, MEE 6, MPT 2, Full Barbri), scores MBE % / MEE /60 / MPT /40, notes
  - 2 cartes contextuelles : barème DC (266/400 = pass, pondération MBE 50 % · MEE 30 % · MPT 20 %) et lecture des résultats
  - Table chronologique avec coloration MBE par seuil
- **Export CSV** — boutons "Exporter en CSV" sur MBE Tracker et Essais, avec BOM UTF-8 pour Excel.
- **Tracker Excel** — ajout d'un 6ème onglet **Simulés** avec calcul automatique total /400 (`MBE × 200 + MEE × 2 + MPT × 2`), color scale autour de 266.

### Changed

- Navigation : 9 sections numérotées (Simulés en 08, Tactiques en 09).
- Bouton "Tout effacer" sur MBE Tracker avec confirmation.

---

## [0.1.0] — 2026-05-13

### Added — Version initiale du site

- **Site statique** sans backend, sans dépendance hors Google Fonts.
- **Design éditorial sophistiqué** :
  - Palette ivoire (`#F4EFE6`) / bordeaux (`#7C1F2C`) / encre (`#1A1815`) / navy (`#1F2533`)
  - Typographie : Fraunces (display), Inter (body), JetBrains Mono (data)
  - Custom cursor sur desktop (dot + ring suiveur)
  - Background noise + grid subtil
- **8 sections principales** :
  - **01 Dashboard** — countdown jours/semaines, 4 KPI stats (MBE global %, total questions, essais rendus, phase actuelle), today card auto-calculée, grille de performance par matière (8 matières MBE), roadmap des 10 phases cliquables
  - **02 Planning 10 semaines** — du 20 mai au 27 juillet 2026, jour par jour, avec thème de semaine, lectures, MBE cible, essais à rendre, avertissements "À surveiller"
  - **03 Aujourd'hui** — tâche du jour calculée selon la date courante et le planning Barbri
  - **04 Outlines condensés** — 7 matières MBE (Torts, Contracts, Crim, Evidence, Property, Con Law, Civ Pro), 58 sections, ~200 règles
  - **05 Flashcards** — 7 decks, 126 cartes au total, retournement 3D au clic, raccourcis clavier (Espace, ←, →, R), mélange, reprise
  - **06 MBE Tracker** — log des sessions (date, matière, Q/OK/%, temps, notes), 4 stats consolidées, table avec coloration par % de réussite, suppression par ligne
  - **07 Essais** — log MEE & MPT (date, type, matière, sujet, self-score /10, soumis Oui/Non/En attente), validations par liste
  - **08 Tactiques** — 6 cartes de synthèse stratégique (MBE 50 %, MEE 30 %, MPT 20 %, Hygiène, Barbri Premium, Red flags)
- **Données** — persistance localStorage, aucun serveur, aucune télémétrie.
- **Responsive** — desktop, tablette, mobile.
- **Données Barbri** :
  - Plan 10 semaines détaillé (basé sur le rythme Barbri standard et le format DC UBE classique pour juillet 2026)
  - Outlines couvrant les 7 matières MBE (~250 règles)
  - 126 flashcards initiales

---

## Versionnage

- **MAJOR.MINOR.PATCH**
- **MAJOR** : refonte d'architecture ou breaking change UX (ex : changement de stockage, suppression de section)
- **MINOR** : nouvelle section, nouvelle feature significative, nouveau module
- **PATCH** : bugfix, ajustement visuel, amélioration de performance, mise à jour de contenu mineure

---

## Sources & contexte

- **Cible** : DC Bar Exam, juillet 2026 (28-29 juillet)
- **Format** : UBE classique (MEE + MPT + MBE) — DC ne passe au NextGen qu'en février 2028
- **Préparation associée** : Barbri Premium, 10 semaines, ~40 h/semaine
- **Public visé** : utilisateur unique (perso), pas open source

---

## Roadmap potentielle (non engagée)

Idées en réserve pour des versions ultérieures, à valider :

- **0.6.x** — Achievements / milestones (à activer ou non — risque gamification)
- **0.6.x** — Notifications push pour Pomodoro et rappels d'objectifs (via Web Push API + opt-in)
- **0.6.x** — Statistiques cross-matières plus fines (par sous-règle, par type d'erreur)
- **0.7.x** — Mode étude collaborative (partage de progression entre Gist multiples) — à arbitrer
- **1.0.0** — Stable freeze pour le sprint final juillet 2026

---

*Document maintenu manuellement. Pour toute modification du site, ajouter une entrée ici avant de bumper la version.*
