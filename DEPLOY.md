# Déployer sur GitHub Pages

Guide complet, étape par étape. Temps total : ~15 minutes.

## Pré-requis

- Un compte GitHub (tu en as déjà un puisque ton portfolio y est)
- Un domaine que tu contrôles (probablement celui de ton portfolio)
- Un accès aux DNS de ton domaine (chez le registrar : Namecheap, Gandi, OVH, Cloudflare…)

## Étape 1 — Choisir le nom du sous-domaine

Mes recommandations, par ordre de préférence :

- **`bar.tondomaine.com`** — court, mémorisable, sans ambigüité
- `barexam.tondomaine.com` — plus explicite
- `dc-bar.tondomaine.com` — précis sur la juridiction
- `studyplan.tondomaine.com` — neutre, si tu veux garder le projet vague

Choisis et utilise cette valeur partout dans ce qui suit. Dans la suite je prends `bar.tondomaine.com` comme exemple.

## Étape 2 — Créer le repo GitHub

1. Va sur [github.com/new](https://github.com/new)
2. Repository name : **`operation-bar`** (ou ce que tu veux)
3. Description : `Bar exam prep dashboard — DC July 2026`
4. **Private** si tu veux (gratuit) ou Public si ça te dérange pas
5. Pas besoin de README / .gitignore / license, tu auras déjà les tiens
6. Clique **Create repository**

## Étape 3 — Pousser le contenu

Dans le dossier que tu as téléchargé (`site/`), ouvre un terminal et fais :

```bash
cd site
git init -b main
git add .
git commit -m "Initial commit — Operation Bar"
git remote add origin git@github.com:TONUSERNAME/operation-bar.git
git push -u origin main
```

Remplace `TONUSERNAME` par ton username GitHub.

> Si tu utilises HTTPS plutôt que SSH : `git remote add origin https://github.com/TONUSERNAME/operation-bar.git`

## Étape 4 — Activer GitHub Pages

1. Sur ton repo GitHub : **Settings** (en haut à droite) → **Pages** (sidebar gauche)
2. **Source** : choisis "Deploy from a branch"
3. **Branch** : `main` / `/ (root)` → **Save**
4. Attends 1-2 minutes. GitHub te donne une URL temporaire du type `https://tonusername.github.io/operation-bar/`

Vérifie que le site fonctionne sur cette URL d'abord. Si oui, on passe au custom domain.

## Étape 5 — Configurer le sous-domaine custom

### 5.1 — Côté GitHub

1. Settings → Pages → **Custom domain** : tape `bar.tondomaine.com` → **Save**
2. GitHub va dire "DNS check in progress" — c'est normal, on n'a pas encore fait le DNS.

### 5.2 — Côté DNS (chez ton registrar)

Va dans la zone DNS de ton domaine principal et **ajoute un enregistrement CNAME** :

| Type   | Nom (Host) | Valeur (Target)                  | TTL  |
|--------|-----------|-----------------------------------|------|
| CNAME  | `bar`     | `tonusername.github.io`           | 3600 |

> ⚠️ Attention : la valeur est `tonusername.github.io` **sans** `/operation-bar`. C'est GitHub qui route ensuite.

Selon ton registrar :
- **Namecheap** : Advanced DNS → Add New Record → CNAME Record
- **Gandi** : Domain → DNS Records → Add
- **OVH** : Domain → DNS zone → Add an entry
- **Cloudflare** : DNS → Records → Add Record (mets le proxy en "DNS only" — pas le nuage orange — sinon HTTPS GitHub ne marche pas)

### 5.3 — Attendre la propagation

Ça prend 5 min à 24 h selon le registrar. La plupart du temps c'est 10-15 minutes. Tu peux vérifier avec :

```bash
dig bar.tondomaine.com
```

Tu dois voir une réponse CNAME pointant vers `tonusername.github.io`.

### 5.4 — Activer HTTPS

Retourne sur GitHub Pages settings. Une fois que GitHub a validé le DNS (badge vert), coche **Enforce HTTPS**. Let's Encrypt génère un certificat automatiquement (encore 10-15 min).

**C'est fait.** Tu peux maintenant ouvrir `https://bar.tondomaine.com`.

## Étape 6 — Installer le bookmarklet

Va sur `https://bar.tondomaine.com/bookmarklet.html` et glisse le bouton "Logger MBE" dans ta barre de favoris.

## Étape 7 — Installer comme app sur ton téléphone

### iPhone / iPad (Safari)

1. Ouvre `https://bar.tondomaine.com` dans Safari
2. Tape le bouton **Partager** (carré + flèche vers le haut)
3. Scroll et choisis **« Sur l'écran d'accueil »**
4. Confirme le nom "Operation Bar"
5. L'icône bordeaux apparaît sur ton écran d'accueil. Tu l'ouvres comme une vraie app.

### Mac (Safari, macOS Sonoma+)

1. Ouvre le site dans Safari
2. Menu **Fichier → Ajouter au Dock**
3. L'app apparaît dans ton Dock comme une vraie app Mac.

### Android (Chrome) / Desktop Chrome

Une icône d'installation apparaît dans la barre d'adresse. Clique dessus.

## Mettre à jour le site plus tard

Tu modifies un fichier en local, puis :

```bash
git add .
git commit -m "Update flashcards Property"
git push
```

GitHub Pages redéploie automatiquement en 1-2 minutes. Le Service Worker du site est configuré pour vérifier les nouvelles versions à chaque ouverture.

## Troubleshooting

### Le site ne se charge pas sur le sous-domaine

- DNS pas encore propagé. Attends 15 min, retest.
- Vérifie que le CNAME pointe bien sur `tonusername.github.io` (pas avec `/operation-bar`).
- Sur Cloudflare : assure-toi que le proxy est en "DNS only" (gris, pas orange).

### "404 — There isn't a GitHub Pages site here"

- Vérifie que **GitHub Pages est activé** dans Settings → Pages.
- Vérifie que tu as bien un fichier `index.html` à la racine du repo (pas dans un sous-dossier).
- Attends 2-3 min après le premier push.

### Le HTTPS reste désactivé

- GitHub doit avoir validé le DNS d'abord. Vérifie qu'il y a un badge vert dans Settings → Pages.
- Si le badge reste rouge, c'est probablement un cache DNS. Essaie un autre DNS (ex : `dig @8.8.8.8 bar.tondomaine.com`).

### Le service worker ne s'enregistre pas en local

C'est normal : `localhost` est autorisé mais `file://` non. Utilise toujours `python3 -m http.server`.

### J'ai modifié le site mais je vois encore l'ancienne version

Le Service Worker cache agressivement. Pour forcer le rafraîchissement :
- DevTools → Application → Service Workers → **Unregister** → recharge
- Ou : version dans `sw.js` (change `CACHE = 'operation-bar-v2'` en `v3`)
