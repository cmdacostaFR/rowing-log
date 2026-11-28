# Rowing Log — Application PWA de suivi d'entraînement rameur

Application web progressive pour suivre vos séances d'entraînement de rameur en salle.
Enregistrez vos performances, suivez votre progression et exportez vos données.

## Caractéristiques principales

- **100% local** : aucune connexion serveur requise, toutes les données restent dans votre navigateur (IndexedDB)
- **Saisie rapide en tableau** : ajout de séances directement en ligne avec valeurs par défaut
- **7 colonnes ajustées** : Date, Temps, Tp Moy /500m, Distance, Cadence, FCM, FCMax
- **Agrégation par date** : les séances de même date sont fusionnées dans les statistiques et le graphique
- **Statistiques automatiques** : totaux, moyennes, records personnels, graphique de progression
- **Export multi-format** : CSV (pour Excel/Google Sheets), Markdown (documentation), JSON (sauvegarde)
- **Import / restauration** : réimportez une sauvegarde JSON pour récupérer toutes vos données
- **Thème sport adaptatif** : mode clair/sombre automatique avec palette bleu sportif
- **Responsive mobile-first** : optimisé pour iPhone Safari, Android et desktop
- **Installation PWA** : installable sur l'écran d'accueil comme une application native
- **Fonctionne hors-ligne** : Service Worker avec cache pour usage sans connexion

## Aperçu de l'interface

### Vue principale — Tableau des séances

```
┌───────────────────────────────────────────────────────────┐
│  Rowing Log                                   [📊] [⚙️]  │
├───────────────────────────────────────────────────────────┤
│  12 séances                    [+ Nouvel entraînement]   │
├───────────────────────────────────────────────────────────┤
│  Date       │Temps│/500m│ Dist │ Cad │ FCM │FCMax│Actions │
│─────────────┼─────┼─────┼──────┼─────┼─────┼─────┼────────│
│  28/11/2026 │ 20  │2:15 │ 5000 │  18 │ 120 │ 145 │[✏️][🗑️]│
│  27/11/2026 │ 30  │2:10 │ 7500 │  20 │ 125 │ 158 │[✏️][🗑️]│
│  26/11/2026 │ 20  │2:20 │ 5200 │  18 │ 118 │ 142 │[✏️][🗑️]│
└───────────────────────────────────────────────────────────┘
```

### Vue statistiques

```
┌───────────────────────────────────────┐
│  Vue d'ensemble                       │
│  ┌────────┐ ┌────────┐ ┌────────┐    │
│  │   12   │ │ 72 km  │ │ 5h30   │    │
│  │Séances │ │Dist.tot│ │Temps t.│    │
│  └────────┘ └────────┘ └────────┘    │
│  Records personnels                   │
│  ┌──────────────┐ ┌──────────────┐   │
│  │  8200 m      │ │  40 min      │   │
│  │ Meilleure d. │ │ Plus long    │   │
│  └──────────────┘ └──────────────┘   │
│  Progression (30 derniers jours)      │
│  📈 [graphique distance]             │
└───────────────────────────────────────┘
```

## Installation sur iPhone / Android

1. Ouvrez **Safari** (iPhone) ou **Chrome** (Android) et naviguez vers l'URL de l'application
2. Tapez sur le bouton **Partager** (carré avec flèche vers le haut sur iOS)
3. Sélectionnez **"Sur l'écran d'accueil"** (iOS) ou **"Installer l'application"** (Android)
4. Nommez l'app "Rowing Log" et tapez **"Ajouter"**
5. L'icône apparaît sur votre écran d'accueil

> **Important** : Safari peut purger les données d'un site inactif après plusieurs semaines.
> Pensez à exporter régulièrement vos données (voir section Export).

> **Guide complet** : Voir `GUIDE_INSTALLATION_IPHONE.md` pour des instructions détaillées pas à pas,
> incluant la mise en place sur GitHub Pages et les processus de mise à jour.

## Installation locale (développement)

```bash
# Cloner ou copier le dossier rowing-log
# Lancer un serveur HTTP local
npx serve .
# ou
python -m http.server 8080
```

Ouvrir http://localhost:8080 dans un navigateur.

## Utilisation

### Ajouter une séance d'entraînement

1. Cliquez sur le bouton **"+ Nouvel entraînement"** (ou **"+"** sur mobile)
2. Une nouvelle ligne apparaît en haut du tableau avec les valeurs par défaut :

| Champ | Par défaut | Plage | Description |
|-------|-----------|-------|-------------|
| **Date** | Aujourd'hui (JJ/MM/AAAA) | Toute date | Date de la séance. Saisie digits uniquement, les `/` s'insèrent automatiquement |
| **Temps** | 20 | 0-100 min | Durée de la séance |
| **Tp Moy /500m** | *(vide)* | M:SS (ex: 2:15) | Temps moyen aux 500m |
| **Distance** | *(vide)* | 0-9999 m | Distance parcourue |
| **Cadence** | 18 | 0-99 cpm | Coups par minute |
| **FCM** | 120 | 0-999 bpm | Fréquence cardiaque moyenne |
| **FCMax** | *(vide)* | 0-999 bpm | Fréquence cardiaque maximale |

> **Aucun champ n'est obligatoire.** Tous les champs peuvent être laissés vides ou à zéro.
> Les séances avec des données manquantes sont enregistrées normalement mais **ignorées
> dans le calcul des statistiques** du dashboard (seules les séances complètes contribuent
> aux moyennes correspondantes).
>
> **Saisie ergonomique** : lorsque vous cliquez dans un champ avec une valeur par défaut
> (ex: Cadence=18), le contenu est automatiquement sélectionné. Tapez directement votre
> nouvelle valeur sans avoir à effacer manuellement l'ancienne.

3. Saisissez ou ajustez les valeurs
4. Appuyez sur **Entrée** ou cliquez sur **✓** pour enregistrer
5. Appuyez sur **Echap** ou cliquez sur **✕** pour annuler

> La nouvelle séance s'insère entre l'en-tête des colonnes et la précédente session d'entraînement,
> puis le tableau se réorganise par date décroissante.

### Modifier une séance existante

1. Cliquez sur l'icône **✏️** (crayon) sur la ligne à modifier
2. La ligne devient éditable avec les valeurs actuelles
3. Modifiez les valeurs souhaitées
4. Validez avec **Entrée** ou **✓** / Annulez avec **Echap** ou **✕**

### Supprimer une séance

1. Cliquez sur l'icône **🗑️** (poubelle) sur la ligne à supprimer
2. Confirmez la suppression dans la fenêtre de dialogue
3. La séance est définitivement supprimée

### Consulter les statistiques

1. Cliquez sur l'icône **📊** (graphique) dans l'en-tête
2. Le dashboard affiche 3 vues d'ensemble, les records personnels et 9 graphiques de progression.

#### Vues d'ensemble (10 métriques chacune)

| Vue | Périmètre | Exemple |
|-----|-----------|---------|
| **Vue mensuelle** | Mois en cours uniquement | Novembre 2026 |
| **Vue annuelle** | Année en cours uniquement | Année 2026 |
| **Vue globale** | Toutes les séances enregistrées | Depuis le début |

Chaque vue affiche : Séances, Distance totale, Temps total, Distance moyenne, Temps moyen, Tp Moy /500m, Vitesse moyenne, Cadence moyenne, FCM moyenne, FCMax moyenne.

> **Agrégation par date** : Si plusieurs séances ont la même date (ex: 2 séances le 28/11),
> elles sont fusionnées en un seul point dans les graphiques (distances additionnées,
> métriques moyennées).

**Records personnels** (globaux) :
- Meilleure distance sur une séance
- Plus longue séance

#### Graphiques de progression (9 graphiques)

| # | Graphique | Données | Points |
|---|-----------|---------|--------|
| 1 | **Distance - Mois** | Mois en cours | 1 point par séance |
| 2 | **Distance - Année** | Année en cours | 1 point par mois (moyenne) |
| 3 | **Distance - Globale** | Toutes les séances | 1 point par année (moyenne) |
| 4 | **FCM - Mois** | Mois en cours | 1 point par séance |
| 5 | **FCM - Année** | Année en cours | 1 point par mois (moyenne) |
| 6 | **FCM - Globale** | Toutes les séances | 1 point par année (moyenne) |
| 7 | **Tp Moy /500m - Mois** | Mois en cours | 1 point par séance |
| 8 | **Tp Moy /500m - Année** | Année en cours | 1 point par mois (moyenne) |
| 9 | **Tp Moy /500m - Globale** | Toutes les séances | 1 point par année (moyenne) |

Chaque graphique nécessite au minimum 2 points de données pour s'afficher.

### Exporter vos données

**Pourquoi exporter ?**
Le navigateur peut supprimer les données d'un site inactif. L'export est votre sauvegarde fiable.

**Comment exporter ?**
1. Cliquez sur l'icône **⚙️** (Paramètres) dans l'en-tête
2. Choisissez le format d'export :

| Format | Usage | Bouton |
|--------|-------|--------|
| **CSV** | Pour Excel / Google Sheets | "Exporter CSV" |
| **Markdown** | Documentation avec stats + tableau | "Exporter Markdown" |
| **JSON** | Sauvegarde complète pour restauration | "Exporter JSON" |

#### Format CSV

```csv
Date,Temps (min),Tp Moy /500m,Distance (m),Cadence (cpm),FCM (bpm),FCMax (bpm)
28/11/2026,20,2:15,5000,18,120,145
27/11/2026,30,2:10,7500,20,125,158
```

#### Format Markdown

```markdown
# Rowing Log - Export du 28/11/2026

## Statistiques globales
- **Total séances** : 12
- **Distance totale** : 72.0 km
- **Temps total** : 5h 30min
...

## Séances d'entraînement

| Date | Temps (min) | Tp Moy /500m | Distance (m) | Cadence (cpm) | FCM (bpm) | FCMax (bpm) |
|------|-------------|--------------|--------------|---------------|-----------|-------------|
| 28/11/2026 | 20 | 2:15 | 5000 | 18 | 120 | 145 |
```

### Restaurer une sauvegarde

**Quand utiliser ?**
- Après une réinstallation de l'application
- Si le navigateur a purgé vos données
- Pour transférer vos données vers un autre appareil

**Comment restaurer ?**
1. ⚙️ Paramètres → **"Restaurer une sauvegarde"**
2. Sélectionnez votre fichier `rowing-log-backup-*.json`
3. Les séances sont importées et fusionnées avec les données existantes

### Réinitialiser les données

1. ⚙️ Paramètres → Administration → **"Tout supprimer"**
2. Confirmez dans la fenêtre de dialogue
3. Toutes les séances sont supprimées (action irréversible)

> **Conseil** : Exportez toujours vos données en JSON avant une réinitialisation.

## Validation des données

Aucun champ n'est obligatoire. L'application valide uniquement le **format** des données saisies :

| Règle | Message d'erreur |
|-------|------------------|
| Date au format JJ/MM/AAAA (si renseignée) | "Date invalide (format JJ/MM/AAAA)" |
| Tp Moy /500m au format M:SS (si renseigné) | "Tp Moy /500m invalide (format M:SS)" |
| Distance entre 0 et 9999 m (si renseignée) | "Distance invalide (0-9999 mètres)" |
| Temps entre 0 et 100 min (si renseigné) | "Temps invalide (0-100 minutes)" |
| Cadence entre 0 et 99 (si renseignée) | "Cadence invalide (0-99)" |
| FCM entre 0 et 999 (si renseignée) | "FCM invalide (0-999)" |
| FCMax entre 0 et 999 (si renseignée) | "FCMax invalide (0-999)" |
| FCMax >= FCM (si les deux sont renseignés) | "La FCMax doit être supérieure ou égale à la FCM" |

Les champs en erreur sont surlignés en rouge et un message toast indique le problème.

> **Dashboard** : seules les séances avec des données complètes sur un indicateur donné
> contribuent à la moyenne correspondante. Par exemple, une séance sans FCM n'est pas
> comptée dans la moyenne FCM.

## Structure du projet

```
rowing-log/
├── index.html                    # Page principale HTML (3 vues : Liste, Stats, Paramètres)
├── styles.css                    # Styles CSS responsive avec thème clair/sombre
├── db.js                         # Module IndexedDB (CRUD séances + statistiques)
├── app.js                        # Application principale (UI, validation, graphique)
├── exporter.js                   # Générateur d'exports CSV / Markdown
├── manifest.json                 # Manifest PWA (installation mobile)
├── sw.js                         # Service Worker (cache offline)
├── icons/                        # Icônes de l'application
│   ├── icon-192.png              # Icône 192x192 pixels
│   └── icon-512.png              # Icône 512x512 pixels
├── README.md                     # Cette documentation
└── GUIDE_INSTALLATION_IPHONE.md  # Guide d'installation et de mise à jour
```

## Architecture technique

### Technologies

- **HTML5 / CSS3** : responsive mobile-first avec variables CSS et safe-area iOS
- **JavaScript ES6+** : vanilla, sans framework ni dépendance externe
- **IndexedDB** : stockage local structuré et persistant
- **Canvas API** : graphique de progression natif (sans librairie)
- **Service Worker** : cache-first pour fonctionnement hors-ligne
- **PWA** : manifest pour installation sur mobile

### Schéma de la base de données (IndexedDB)

**Store : `sessions`**

| Champ | Type | Description |
|-------|------|-------------|
| `id` | UUID | Identifiant unique (clé primaire) |
| `date` | ISO String | Date de la séance |
| `temps` | Number | Durée en minutes |
| `tp500` | String | Temps moyen /500m au format "M:SS" |
| `distance` | Number | Distance en mètres |
| `cadence` | Number | Coups par minute |
| `fcm` | Number | Fréquence cardiaque moyenne |
| `fcmax` | Number | Fréquence cardiaque maximale |
| `dateCrea` | ISO String | Date de création de l'entrée |
| `dateModif` | ISO String | Date de dernière modification |

**Index** : `date`, `dateCrea`

### Modules JavaScript

| Module | Responsabilité |
|--------|---------------|
| `db.js` | Couche d'accès aux données : init, CRUD, stats, import/export, réinitialisation |
| `app.js` | Interface utilisateur : navigation, rendu tableau, saisie inline, validation, graphique canvas, toasts |
| `exporter.js` | Génération des fichiers d'export CSV et Markdown avec statistiques |

### Thème visuel

**Mode clair** :
| Élément | Couleur | Code |
|---------|---------|------|
| Primaire | Bleu sportif | `#0077b6` |
| Secondaire | Cyan énergique | `#00b4d8` |
| Accent | Bleu clair | `#48cae4` |
| Succès | Vert aquatique | `#2a9d8f` |
| Arrière-plan | Gris clair | `#f0f4f8` |

**Mode sombre** (automatique via `prefers-color-scheme: dark`) :
| Élément | Couleur | Code |
|---------|---------|------|
| Primaire | Cyan clair | `#48cae4` |
| Secondaire | Bleu pastel | `#90e0ef` |
| Arrière-plan | Bleu nuit | `#0d1117` |
| Surface | Gris foncé | `#161b22` |

## Données et confidentialité

Toutes vos données restent 100% locales dans votre navigateur. Aucune information n'est
envoyée à un serveur. Vous êtes propriétaire de vos données et pouvez les exporter à
tout moment au format CSV, Markdown ou JSON.

## Hébergement sur GitHub Pages

L'application est conçue pour être hébergée gratuitement sur GitHub Pages.
Consultez le fichier `GUIDE_INSTALLATION_IPHONE.md` pour les instructions complètes :
- Création du compte GitHub
- Publication de l'application
- Installation sur iPhone/Android
- Processus de mise à jour

### Résumé rapide

```bash
# 1. Créer un dépôt GitHub "rowing-log"
# 2. Uploader tous les fichiers
# 3. Settings → Pages → Source: main / root
# 4. URL : https://VOTRE-NOM.github.io/rowing-log/
```

## Mise à jour de l'application

Voir `GUIDE_INSTALLATION_IPHONE.md` pour les instructions détaillées de mise à jour.

**Résumé** :
1. Remplacez les fichiers modifiés sur GitHub (ou localement)
2. GitHub Pages se met à jour automatiquement en 1-2 minutes
3. Sur mobile, rafraîchissez la page dans Safari/Chrome
4. Si nécessaire, supprimez et réinstallez l'icône de l'écran d'accueil

**Vos données ne sont PAS perdues** lors d'une mise à jour. Les séances sont stockées
dans IndexedDB (votre navigateur), pas dans les fichiers de l'application.

En cas de problème de cache sur Safari :
1. Réglages → Safari → Avancé → Données de sites
2. Supprimer les données github.io
3. Réinstaller l'application depuis Safari

## Historique des versions

### Version 1.2 (Novembre 2026)
- **Dashboard complet avec 3 vues d'ensemble** : mensuelle (mois en cours), annuelle (année en cours), globale (toutes séances)
- **9 graphiques de progression** : Distance, FCM et Tp Moy /500m, chacun décliné en mois/année/global
- Les graphiques mensuels affichent 1 point par séance, les annuels 1 point par mois (moyenne), les globaux 1 point par année (moyenne)
- Records personnels affichés après la vue globale
- Service Worker : cache incrémenté en v3

**Fichiers modifiés** : `index.html`, `app.js`, `db.js`, `sw.js`, `README.md`

**Mise à jour** : Remplacez les fichiers listés ci-dessus sur GitHub.

### Version 1.1 (Novembre 2026)

**Nouvelles fonctionnalités** :
- **Nouvelle colonne "Tp Moy /500m"** : temps moyen aux 500 mètres au format M:SS, insérée entre Temps et Distance
- **Agrégation par date** : les séances de même date sont fusionnées en un seul point dans le graphique et les statistiques (distances additionnées, cadence/FCM/FCMax/tp500 moyennées)
- Tp Moy /500m moyen ajouté au tableau de bord statistiques
- Export CSV et Markdown mis à jour avec la colonne Tp Moy /500m

**Améliorations de la saisie** :
- **Aucun champ obligatoire** : tous les champs (y compris Distance, FCM, FCMax) peuvent être laissés vides ou à zéro. La ligne est enregistrée normalement ; les séances avec données manquantes sont simplement ignorées dans les statistiques correspondantes du dashboard
- **Saisie date améliorée** : seuls les chiffres sont saisis, les `/` s'insèrent automatiquement (pas besoin de taper les séparateurs)
- **Sélection au focus** : cliquer dans un champ numérique (Cadence, FCM, etc.) sélectionne la valeur existante — il suffit de taper la nouvelle valeur sans effacer manuellement l'ancienne
- **Date fallback** : si la date est vide ou invalide, la date du jour est automatiquement utilisée
- Service Worker : cache incrémenté en v2

**Fichiers modifiés** : `index.html`, `app.js`, `db.js`, `exporter.js`, `styles.css`, `sw.js`, `README.md`

**Mise à jour** : Remplacez tous les fichiers listés ci-dessus sur GitHub. Voir `GUIDE_INSTALLATION_IPHONE.md` section "Mettre à jour l'application". Vos données existantes sont conservées et restent compatibles (le champ `tp500` est optionnel).

### Version 1.0 (Novembre 2026)
- Version initiale
- Tableau de saisie avec 6 colonnes (Date, Temps, Distance, Cadence, FCM, FCMax)
- Saisie rapide en ligne avec valeurs par défaut
- Modification et suppression de séances
- Tableau de bord statistiques (9 métriques + records)
- Graphique de progression sur 30 jours (Canvas natif)
- Export CSV, Markdown et JSON
- Import/restauration de sauvegarde JSON
- Thème sport adaptatif clair/sombre
- Configuration PWA complète (manifest + service worker)
- Responsive mobile-first

## Licence

MIT License — Libre d'utilisation et de modification.

---

**Version** : 1.2
**Application** : Rowing Log
**Date** : Novembre 2026
