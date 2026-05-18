# Operation Bar

Plateforme personnelle de préparation au DC Bar Exam — juillet 2026.

Site statique, sans backend, sans tracking. PWA installable. Aucune dépendance hors les Google Fonts.

## Lancer en local

```bash
python3 -m http.server 8080
```

Ouvre [http://localhost:8080](http://localhost:8080).

## Déployer sur GitHub Pages

Voir [`DEPLOY.md`](./DEPLOY.md).

## Features

- **Dashboard** — KPIs, countdown, performance par matière, roadmap 10 phases, objectifs hebdo
- **Planning 10 semaines** — jour par jour, du 20 mai au 27 juillet 2026
- **Aujourd'hui** — tâche du jour, objectifs hebdo, bloc-notes (l'app s'ouvre dessus par défaut pendant la prep)
- **Outlines** — 9 matières, ~250 règles condensées, recherche live + marque-pages
- **Flashcards** — 176 cartes, **mode drill** + **mode SRS** (spaced repetition FSRS-like) + **Quick quiz** (10 cartes random cross-matières)
- **MBE Tracker** — log de tes sessions, stats par matière, export CSV
- **Essais** — log MEE & MPT, export CSV
- **Simulés** — log avec calcul auto du total /400 (barème DC), export CSV
- **Analytics** — heatmap d'activité, courbe MBE, log Pomodoro, rétention SRS, calendrier des reviews à venir
- **Tactiques** — synthèse stratégique + backup GitHub Gist
- **Command palette** — `Cmd/Ctrl + K` pour naviguer et déclencher toute action
- **Pomodoro** — timer 25/5/15 avec log détaillé
- **Dark mode** + streak tracker

## Données

Tout est stocké en **localStorage** dans ton navigateur. Aucune donnée n'est envoyée nulle part. Backup possible vers GitHub Gist privé (section Tactiques) ou téléchargement JSON local.

## PWA / Install

- **iOS** : Safari → Partager → Sur l'écran d'accueil
- **macOS Sonoma+** : Safari → Fichier → Ajouter au Dock
- **Chrome / Edge** : icône d'installation dans la barre d'adresse

## Bookmarklet Barbri

Logger une session MBE depuis Barbri Learn en 5 secondes. Voir `bookmarklet.html` une fois déployé.

## Raccourcis clavier

| Touche | Action |
|--------|--------|
| `Cmd/Ctrl + K` | Ouvrir la command palette |
| `Cmd/Ctrl + J` | Basculer thème clair/sombre |
| `P` | Ouvrir/fermer le Pomodoro |
| `Espace` ou `→` | Carte suivante (flashcards) |
| `←` | Carte précédente |
| `R` | Retourner la carte |
| `K` / `J` | Marquer "Su" / "Pas su" (mode drill) |
| `1` / `2` / `3` / `4` | Rating Again/Hard/Good/Easy (mode SRS, carte retournée) |

## Stack

HTML/CSS/JS vanilla. Aucun build. Aucun framework. Service Worker pour offline.
