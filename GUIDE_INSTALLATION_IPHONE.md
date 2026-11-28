# Guide d'Installation — Rowing Log sur iPhone / Android

## Comprendre les options (avant de commencer)

L'application "Rowing Log" est une **application web** (pas une app de l'App Store ou du Play Store).
Pour l'utiliser sur votre téléphone, vous avez **deux options** :

| Option | Difficulté | Avantages | Inconvénients |
|--------|------------|-----------|---------------|
| **Option A : GitHub Pages** | Facile | Gratuit, accessible partout, mises à jour simples | Nécessite un compte GitHub |
| **Option B : Depuis votre PC** | Technique | Pas de compte nécessaire | PC doit être allumé et sur le même WiFi |

**Recommandation** : Commencez par l'**Option A** (GitHub Pages) — c'est la plus simple et la plus fiable !

---

# OPTION A : Hébergement sur GitHub Pages (Recommandé)

Cette option publie votre application sur internet gratuitement. Une fois publiée, vous pourrez y accéder depuis n'importe où.

## Étape 1 : Créer un compte GitHub (5 minutes)

> Si vous avez déjà un compte GitHub, passez à l'étape 2.

1. Sur votre **ordinateur**, ouvrez votre navigateur
2. Allez sur : **https://github.com**
3. Cliquez sur **"Sign up"** (en haut à droite)
4. Remplissez :
   - Votre email
   - Un mot de passe
   - Un nom d'utilisateur (ex: `votre-prenom`)
5. Suivez les étapes de vérification
6. Confirmez votre email (vérifiez votre boîte mail)

## Étape 2 : Créer un dépôt pour votre application (3 minutes)

1. Connectez-vous sur **https://github.com**
2. Cliquez sur le bouton vert **"New"** (ou le **+** en haut à droite → "New repository")
3. Remplissez :
   - **Repository name** : `rowing-log`
   - **Description** : `Suivi d'entraînement rameur`
   - Cochez **"Public"**
   - **NE PAS** cocher "Add a README file"
4. Cliquez sur **"Create repository"**

## Étape 3 : Envoyer les fichiers de l'application (5 minutes)

### Méthode simple (glisser-déposer) :

1. Sur la page de votre nouveau dépôt, cliquez sur **"uploading an existing file"**
2. Ouvrez l'Explorateur Windows et naviguez vers le dossier de l'application :
   ```
   C:\Users\BZHK1590\Desktop\Atelier_VSCode\rowing-log
   ```
3. Sélectionnez **TOUS les fichiers** (Ctrl+A) :
   - `index.html`
   - `styles.css`
   - `app.js`
   - `db.js`
   - `exporter.js`
   - `manifest.json`
   - `sw.js`
   - `README.md`
   - `GUIDE_INSTALLATION_IPHONE.md`
4. Glissez-les dans la zone de dépôt sur GitHub
5. En bas de la page, cliquez sur **"Commit changes"**

### Ajouter le dossier icons :

6. Dans votre dépôt, cliquez sur **"Add file"** → **"Upload files"**
7. Créez d'abord le dossier : cliquez sur **"Add file"** → **"Create new file"**
8. Tapez `icons/icon-192.png` dans le champ de nom (cela crée le dossier automatiquement)
9. Annulez cette création et uploadez plutôt les fichiers :
   - Retournez dans votre dépôt
   - Cliquez sur **"Add file"** → **"Upload files"**
   - Glissez les deux fichiers du dossier `icons/` : `icon-192.png` et `icon-512.png`
   - **Attention** : GitHub ne gère pas les sous-dossiers par glisser-déposer
   - Alternative : glissez directement le **dossier `icons`** entier

> **Astuce** : Si le glisser-déposer du dossier ne fonctionne pas, vous pouvez aussi
> utiliser GitHub Desktop (application gratuite) ou la ligne de commande Git.

## Étape 4 : Activer GitHub Pages (2 minutes)

1. Dans votre dépôt `rowing-log`, cliquez sur **"Settings"** (onglet en haut)
2. Dans le menu de gauche, cliquez sur **"Pages"**
3. Sous **"Source"**, sélectionnez :
   - Branch : **"main"**
   - Folder : **"/ (root)"**
4. Cliquez sur **"Save"**
5. Attendez 1-2 minutes...
6. Rafraîchissez la page. Une bannière verte apparaît avec l'URL :
   ```
   Your site is live at https://VOTRE-NOM.github.io/rowing-log/
   ```

**Notez cette URL** — c'est l'adresse de votre application !

## Étape 5 : Installer sur iPhone (2 minutes)

Maintenant, prenez votre **iPhone** :

1. Ouvrez **Safari** (le navigateur avec l'icône boussole bleue)
   > Utilisez obligatoirement Safari, pas Chrome ou Firefox !

2. Tapez l'URL de votre application dans la barre d'adresse :
   ```
   https://VOTRE-NOM.github.io/rowing-log/
   ```

3. Attendez que la page se charge complètement

4. Tapez sur l'icône **Partager** :
   - C'est le carré avec une flèche vers le haut
   - Il se trouve en bas de l'écran (ou en haut sur iPad)

   ```
   ┌─────────────────────────┐
   │                         │
   │   [Rowing Log]          │
   │                         │
   │                         │
   └─────────────────────────┘
        ↑
      [ ⬆️ ] ← Ce bouton
   ```

5. Faites défiler les options et tapez sur **"Sur l'écran d'accueil"**
   (en anglais : "Add to Home Screen")

   ```
   ┌─────────────────────────────┐
   │ Copier                      │
   │ Ajouter un signet           │
   │ Ajouter à la liste...       │
   │ ─────────────────────────── │
   │ 📱 Sur l'écran d'accueil    │ ← Celui-ci !
   │ ─────────────────────────── │
   │ Envoyer par email           │
   └─────────────────────────────┘
   ```

6. Sur l'écran suivant :
   - Le nom sera pré-rempli "Rowing Log"
   - Tapez **"Ajouter"** en haut à droite

7. **C'est terminé !**
   - L'icône "Rowing Log" apparaît sur votre écran d'accueil
   - Tapez dessus pour ouvrir l'application en mode plein écran

## Étape 5 bis : Installer sur Android (2 minutes)

1. Ouvrez **Chrome** sur votre téléphone Android
2. Naviguez vers `https://VOTRE-NOM.github.io/rowing-log/`
3. Chrome affiche une bannière **"Installer Rowing Log"** en bas de l'écran
   - Si la bannière n'apparaît pas : tapez sur **⋮** (menu) → **"Installer l'application"**
4. Tapez **"Installer"**
5. L'icône apparaît sur votre écran d'accueil

---

# OPTION B : Depuis votre PC (Alternative)

Cette option permet de tester l'application sans la publier sur internet.
Votre téléphone et votre PC doivent être sur le **même réseau WiFi**.

## Prérequis

- Votre PC doit être **allumé** pendant l'utilisation
- Téléphone et PC sur le **même réseau WiFi**
- Python installé sur votre PC (ou Node.js)

## Étape 1 : Lancer le serveur web

1. Ouvrez **PowerShell** :
   - Tapez `PowerShell` dans la recherche Windows
   - Cliquez sur "Windows PowerShell"

2. Tapez cette commande et appuyez sur Entrée :
   ```
   cd "C:\Users\BZHK1590\Desktop\Atelier_VSCode\rowing-log"
   ```

3. Lancez le serveur (au choix) :

   **Avec Python** (préinstallé sur beaucoup de PC) :
   ```
   python -m http.server 8080
   ```

   **Avec Node.js** (si installé) :
   ```
   npx serve .
   ```

4. Des messages apparaissent. Le serveur est lancé sur :
   ```
   http://localhost:8080
   ```

5. **Gardez cette fenêtre ouverte** (ne la fermez pas)

## Étape 2 : Trouver l'adresse IP de votre PC

1. Dans PowerShell, ouvrez un nouvel onglet ou tapez :
   ```
   ipconfig
   ```

2. Cherchez la ligne **"Adresse IPv4"** (ex: `192.168.1.42`)

3. Votre adresse complète sera : `http://192.168.1.42:8080`

## Étape 3 : Accéder depuis votre téléphone

1. Vérifiez que votre téléphone est connecté au **même WiFi** que votre PC
2. Ouvrez **Safari** (iPhone) ou **Chrome** (Android)
3. Tapez l'adresse :
   ```
   http://192.168.1.XX:8080
   ```
   (Remplacez XX par vos vrais chiffres)
4. L'application s'affiche !
5. Pour l'installer sur l'écran d'accueil, suivez l'**Étape 5** de l'Option A

> **Limitation** : L'application ne fonctionnera que si votre PC est allumé et le serveur lancé.
> Après la première visite, le Service Worker permettra un usage hors-ligne limité.

---

# Après l'installation

## Première utilisation

1. Ouvrez l'application Rowing Log
2. L'écran affiche "Aucune séance enregistrée"
3. Tapez sur **"+ Nouvel entraînement"**
4. Saisissez les données de votre première séance :
   - La date est pré-remplie avec aujourd'hui
   - Le temps est à 20 min par défaut
   - Saisissez la distance parcourue
   - La cadence est à 18 par défaut
   - La FCM est à 120 par défaut
   - Saisissez la FCMax
5. Validez avec **✓** ou la touche Entrée

## Sauvegarder vos données

**Important** : Le navigateur peut effacer les données d'un site après plusieurs semaines d'inactivité.

Pour éviter de perdre vos séances :
1. Allez dans ⚙️ Paramètres
2. Tapez sur **"Exporter JSON"** pour une sauvegarde complète
3. Le fichier `rowing-log-backup-YYYY-MM-DD.json` est téléchargé
4. Faites ceci **régulièrement** ou après chaque séance importante

**Pour une utilisation dans un tableur** :
- Utilisez **"Exporter CSV"** pour ouvrir vos données dans Excel ou Google Sheets

---

# Mettre à jour l'application

Quand une nouvelle version de Rowing Log est disponible (nouvelles fonctionnalités, corrections),
voici comment l'installer.

## Dois-je mettre à jour ?

Vous devez mettre à jour **uniquement si** :
- De nouvelles fonctionnalités ont été ajoutées que vous souhaitez
- Un bug a été corrigé
- On vous a fourni de nouveaux fichiers (app.js, styles.css, etc.)

**Vos données ne sont PAS perdues** lors d'une mise à jour. Les séances que vous avez
enregistrées sont stockées dans votre navigateur (IndexedDB), pas dans les fichiers de l'application.

---

## Option A : Mise à jour sur GitHub Pages

> C'est la méthode si vous avez suivi l'Option A pour l'installation.

### Méthode 1 : Remplacement fichier par fichier (simple)

**Pour chaque fichier à mettre à jour** :

1. Sur votre **ordinateur**, allez sur **https://github.com** et connectez-vous
2. Cliquez sur votre dépôt **"rowing-log"**
3. Cliquez sur le nom du fichier à modifier (ex: `app.js`)
4. Cliquez sur l'icône **crayon** (Edit this file) en haut à droite
   ```
   ┌────────────────────────────────────────┐
   │  app.js                    [🗑️] [✏️]  │  ← Cliquez sur le crayon
   │──────────────────────────────────────│
   │  const RowingApp = ...              │
   │  ...                                 │
   └────────────────────────────────────────┘
   ```
5. Sélectionnez **TOUT** le contenu (Ctrl+A)
6. Collez le **nouveau contenu** du fichier (Ctrl+V)
   - Ouvrez le nouveau fichier sur votre PC avec le Bloc-notes
   - Copiez tout son contenu (Ctrl+A puis Ctrl+C)
   - Collez-le dans GitHub (Ctrl+V)
7. En bas de la page, cliquez sur **"Commit changes"**
8. Dans la fenêtre qui s'ouvre, cliquez à nouveau sur **"Commit changes"**

**Répétez pour chaque fichier modifié** :
- `app.js` (logique de l'application)
- `styles.css` (apparence)
- `index.html` (structure de la page)
- `db.js` (base de données)
- `exporter.js` (exports)
- `sw.js` (Service Worker — **pensez à incrémenter CACHE_NAME**)

### Méthode 2 : Remplacement en masse (avancé)

1. Supprimez tous les fichiers du dépôt :
   - Pour chaque fichier : cliquez dessus → icône 🗑️ → "Commit changes"
2. Uploadez tous les nouveaux fichiers d'un coup :
   - **"Add file"** → **"Upload files"**
   - Glissez tous les fichiers
   - **"Commit changes"**

### Méthode 3 : Avec Git en ligne de commande (technique)

```bash
# Cloner votre dépôt
git clone https://github.com/VOTRE-NOM/rowing-log.git
cd rowing-log

# Remplacer les fichiers
# (copiez les nouveaux fichiers dans ce dossier)

# Envoyer les modifications
git add .
git commit -m "Mise à jour v1.X"
git push origin main
```

GitHub Pages se met à jour automatiquement en 1-2 minutes après chaque commit.

### Rafraîchir sur votre téléphone

Après avoir mis à jour les fichiers sur GitHub :

1. Ouvrez **Safari** (iPhone) ou **Chrome** (Android) — pas l'icône de l'écran d'accueil
2. Tapez l'adresse de votre application :
   ```
   https://VOTRE-NOM.github.io/rowing-log/
   ```
3. **Faites glisser vers le bas** pour rafraîchir la page
4. Attendez 10-20 secondes
5. Fermez le navigateur
6. **Supprimez l'ancienne icône** de votre écran d'accueil :
   - iPhone : appuyez longtemps sur l'icône → "Supprimer le signet"
   - Android : appuyez longtemps → "Désinstaller"
7. **Réinstallez** l'application depuis le navigateur (Partager → Sur l'écran d'accueil)

**C'est terminé !** Votre application est maintenant à jour.

---

## Option B : Mise à jour locale (depuis votre PC)

> C'est la méthode si vous avez suivi l'Option B pour l'installation.

### Étape unique : Remplacer les fichiers sur votre PC

1. Les nouveaux fichiers vous sont fournis (par email, clé USB, etc.)
2. Copiez-les dans le dossier de l'application :
   ```
   C:\Users\BZHK1590\Desktop\Atelier_VSCode\rowing-log
   ```
3. Windows demande : "Remplacer les fichiers existants ?" → Cliquez **"Oui"**

**C'est tout !** La prochaine fois que vous ouvrez l'application sur votre téléphone,
elle utilisera automatiquement les nouveaux fichiers.

> **Note** : Si l'application était déjà ouverte, fermez-la complètement et rouvrez-la.

---

## Mettre à jour le Service Worker

Le Service Worker (`sw.js`) met en cache les fichiers pour un usage hors-ligne.
Lors d'une mise à jour, il faut **incrémenter le nom du cache** pour forcer le rechargement :

Ouvrez `sw.js` et changez la ligne :
```javascript
// Avant
const CACHE_NAME = 'rowing-log-v1';

// Après (incrémentez le numéro)
const CACHE_NAME = 'rowing-log-v2';
```

Cela force le navigateur à télécharger les nouveaux fichiers lors de la prochaine visite.

---

# Questions fréquentes

### L'application ne s'ouvre pas en mode "app" (plein écran)
- Assurez-vous d'avoir utilisé **Safari** sur iPhone (pas Chrome/Firefox)
- L'icône doit être sur l'écran d'accueil, pas dans les favoris
- Vérifiez que le fichier `manifest.json` est bien présent dans votre dépôt

### Je n'ai pas d'icône personnalisée
- Vérifiez que le dossier `icons/` avec `icon-192.png` et `icon-512.png` est bien uploadé sur GitHub
- L'icône peut mettre quelques minutes à apparaître après l'installation

### "Sur l'écran d'accueil" n'apparaît pas
- Vérifiez que vous êtes bien dans **Safari**
- Essayez de faire défiler le menu de partage vers le bas
- Si l'option n'est pas visible, essayez de fermer et rouvrir Safari

### L'application ne fonctionne pas hors-ligne
- C'est normal pour la **première visite** : le Service Worker doit d'abord mettre en cache les fichiers
- Après une visite complète avec connexion internet, l'application fonctionnera hors-ligne
- Si ça ne marche toujours pas, vérifiez que `sw.js` est bien présent dans votre dépôt

### Mes données ont disparu
- Le navigateur peut purger les données d'un site inactif
- Restaurez votre dernière sauvegarde JSON : ⚙️ → "Restaurer une sauvegarde"
- **Prévention** : exportez régulièrement en JSON

### L'application affiche une ancienne version après mise à jour
1. Videz le cache du navigateur :
   - **iPhone** : Réglages → Safari → Effacer historique, données de site
   - **Android** : Chrome → ⋮ → Paramètres → Confidentialité → Effacer les données de navigation
2. Réinstallez l'application depuis le navigateur
3. Vérifiez que `CACHE_NAME` dans `sw.js` a été incrémenté

### Comment transférer mes données vers un autre appareil ?
1. Sur l'appareil source : ⚙️ → **"Exporter JSON"**
2. Envoyez le fichier JSON par email, AirDrop, ou cloud
3. Sur l'appareil cible : ⚙️ → **"Restaurer une sauvegarde"** → sélectionnez le fichier

### Comment savoir quelle version j'utilise ?
1. Ouvrez Rowing Log
2. Allez dans ⚙️ Paramètres
3. En bas de la page, vous verrez : `Rowing Log v1.0`

---

# Résumé des étapes (Option A recommandée)

```
1. Créer un compte GitHub (si nécessaire)
2. Créer un dépôt "rowing-log"
3. Uploader tous les fichiers de l'application
4. Activer GitHub Pages dans Settings → Pages
5. Sur iPhone Safari : visiter l'URL → Partager → Sur l'écran d'accueil
6. Commencer à enregistrer vos séances !
```

**Temps total estimé : 15-20 minutes**

---

# Résumé du processus de mise à jour

```
1. Remplacer les fichiers modifiés sur GitHub (éditer ou réuploader)
2. Incrémenter CACHE_NAME dans sw.js si le Service Worker a changé
3. Attendre 1-2 minutes que GitHub Pages se mette à jour
4. Sur mobile : rafraîchir dans Safari/Chrome
5. Si nécessaire : supprimer et réinstaller l'icône de l'écran d'accueil
```

**Vos données sont toujours conservées** dans le navigateur, indépendamment des fichiers de l'application.

---

*Guide créé le 28 novembre 2026 — Rowing Log v1.0*
