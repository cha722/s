# Atelier Course — espace professeur

Application statique en français pour l'EPS. Aucun compte, serveur applicatif ou compilation nécessaire.

## Publier sur GitHub Pages

1. Décompresser le ZIP sur votre ordinateur.
2. Créer un dépôt GitHub (par exemple `atelier-course`). Dans le dépôt, choisir **Add file → Upload files**.
3. Téléverser le contenu du ZIP en gardant les dossiers : `index.html` doit se trouver à la racine du dépôt. Valider avec **Commit changes**.
4. Ouvrir **Settings → Pages**, choisir **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.
5. Ouvrir l'adresse indiquée par GitHub Pages une fois le déploiement effectué.

Ne jamais déposer de sauvegarde privée, de PDF d'élèves, ni de fichier contenant des résultats réels dans GitHub. Le ZIP du site ne contient que des exemples fictifs. Le logo CPF est repris du modèle fourni ; le professeur peut le remplacer dans Réglages (vérifier l'autorisation de publication du logo).

## Démarrage

- **Nouvelle classe** : nom de classe, puis élèves saisis à la main, collés ou importés.
- **Élèves & imports** : fichiers XLSX, DOCX, CSV/TSV/TXT et PDF à texte sélectionnable. Choisir la feuille/table et les colonnes Nom, Prénom, Groupe ; vérifier la liste proposée et confirmer. Les cellules vides des tableaux XLSX et DOCX sont préservées. Les anciens formats XLS/DOC sont à convertir. Un PDF scanné nécessite une transcription manuelle (pas d'OCR).
- **Groupes** : modifier les groupes manuellement ou proposer des groupes par proximité des temps valides, idéalement 4–5 élèves. Choisir si les mentions de blessure sont tolérées ; vérifier les propositions, fixer les groupes souhaités. Les cas sans temps exploitable nécessitent un choix du professeur.
- **Séances & résultats** : créer une date, saisir les trois courses, les quatre tours, les places et mentions. Un temps tel que `2:20` représente 140 secondes. Une seule disqualification remplace le total de la séance ; un motif est ajouté uniquement s'il est renseigné. Une séance incomplète n'est pas présentée comme un total complet.
- **Suivi des totaux** : choisir les dates, exclure les congés, modifier les valeurs si nécessaire. Les temps des trois courses sont additionnés, jamais moyennés.
- **Créer un PDF** : fiche vierge, résultats ou suivi des totaux. Prévisualiser et télécharger. Les PDF reprennent les tableaux bleus, le logo et la présentation des modèles. La pagination s'adapte au nombre d'élèves, de groupes ou de dates.
- **Compléter un PDF** : choisir un PDF existant, sélectionner un outil, cliquer pour écrire ou cocher, déplacer les ajouts, puis télécharger la copie. Les modifications sont visuelles et la copie est aplatie en images haute résolution ; elle ne conserve pas les champs interactifs, liens ou texte sélectionnable de l'original. Télécharger avant de quitter. Un rectangle blanc n'est pas une méthode de suppression sécurisée.
- **Réglages & sauvegarde** : télécharger un JSON privé ; importer ce JSON sur un autre navigateur. L'import ajoute une classe, sans écraser les autres. Les PDF produits par le site peuvent inclure des données de reprise optionnelles ; les PDF externes ne sont pas automatiquement convertis en séances complètes. Les données de reprise du suivi ne contiennent que les totaux affichés, pas les courses détaillées.

## Importer la classe existante (facultatif)

Une sauvegarde `Classe_4eC_donnees_PRIVEES.json` est fournie séparément du ZIP. Ouvrir l'application, choisir **Sauvegarder** pour exporter ses données si nécessaire, puis **Réglages & sauvegarde → Importer une sauvegarde** et sélectionner le fichier JSON privé. Elle reprend les 31 élèves, les groupes de la fiche vierge et les deux séances du 24/11/2026 et du 01/12/2026. Elle ne doit jamais être publiée sur GitHub.

## Connexion Internet et bibliothèques

Le site inclut JSZip (licence MIT) pour les imports Excel/Word. Pour lire et annoter les PDF externes, il charge PDF.js 4.10.38 depuis jsDelivr si les fichiers ne sont pas installés localement. Cette fonction nécessite donc une connexion Internet et un accès au CDN. Aucun document importé n'est transmis au CDN par le code du site. Pour éviter cette dépendance réseau, télécharger les deux fichiers de la même version et les placer dans `vendor/` :

- `https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs`
- `https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs`

PDF.js est sous licence Apache-2.0 ; inclure sa licence lors d'une redistribution locale. Les documents PDF ordinaires à texte sélectionnable sont pris en charge, mais l'extraction automatique peut manquer des noms ou confondre des colonnes. Toujours vérifier les propositions. Le mode avancé PDF externe n'a pas pu être testé de bout en bout dans l'environnement de création, qui n'a pas accès au CDN.

Pour essayer le site localement plutôt que GitHub Pages, lancer `python -m http.server 8000` dans le dossier extrait, puis ouvrir `http://localhost:8000`. L'ouverture directe de `index.html` avec `file://` n'est pas recommandée (restrictions des modules JavaScript).

## Confidentialité

Les données de classe sont stockées dans le navigateur (localStorage), sans chiffrement, et pas dans GitHub. Ne pas utiliser une session partagée sans précautions. La navigation privée, la suppression des données du site et le changement d'appareil peuvent effacer ou rendre inaccessibles les données. Télécharger régulièrement une sauvegarde privée. Aucune authentification ni synchronisation multi-utilisateur n'est fournie.

## Vérifications

`node --test tests/core.test.mjs` : tests unitaires (calculs, statuts, dates, import, sauvegarde et groupes). Les parcours de saisie, import XLSX/DOCX, aperçu et téléchargement des trois modèles, réouverture des PDF du site et sauvegarde locale ont été vérifiés dans Chromium. Le rendu des trois modèles avec 31 élèves a été vérifié ; le suivi tient sur une page et les fiches de groupes sur deux pages pour cette classe. Les exports utilisent un rendu haute résolution, non du texte PDF sélectionnable.
