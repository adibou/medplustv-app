# Publication Amazon Appstore (Fire TV)

État : préparé dans le repo, première soumission à faire dans la console Amazon.

## Ce qui est en place

- Profil EAS `amazon` (`eas.json`) : même build que `production` (canal OTA `production`,
  `EXPO_TV=1`) mais en **APK** et avec `APP_STORE=amazon`.
- `app.config.js` : quand `APP_STORE=amazon`, `android.software.leanback` passe en
  `required="false"` et les permissions inutiles sont retirées. Sans la variable, la config
  est celle de `app.json` (build Google Play inchangé).
- Touches média de la télécommande gérées dans `MainScreen` (lecture/pause, suivant, précédent).
- Workflow `Build Amazon Appstore APK` (lancement manuel) : build EAS + APK en artefact.
- Visuels et textes de la fiche : `store/amazon/`.

## Compatibilité

| Appareils | Système | Statut |
|---|---|---|
| Fire TV Stick 1re/2e gén., Basic Edition | Fire OS 5 (API 22) | Exclus (`minSdk` 24) |
| Stick 4K 1re gén., Fire TV 3e gén., Cube 1re gén. | Fire OS 6 | Compatibles |
| Stick 3e gén., Lite, 4K Max 1re gén., Stick HD 2024, Cube 2e/3e gén. | Fire OS 7 | Compatibles |
| Stick 4K 2e gén., 4K Max 2e gén., 4K Plus (2025) | Fire OS 8 | Compatibles |
| Stick 4K Select (2025), Stick HD (2026), Stick 4K 3e gén. (2026) | **Vega OS** | **Non compatibles** |

Vega OS n'exécute pas les APK Android. Seules voies : le *Cloud App Program* d'Amazon (sur
sélection, app déjà publiée ; lecture de fichiers téléchargés en local non confirmée) ou un
portage React Native for Vega. À vérifier avant tout achat de matériel pour un client.

L'APK embarque `armeabi-v7a` (obligatoire : les Fire TV sont en 32 bits) et `arm64-v8a`.

## Produire l'APK

Via GitHub : Actions > *Build Amazon Appstore APK* > *Run workflow*, puis télécharger
l'artefact `medplustv-amazon-apk`. Ou en local :

```bash
npm run build:amazon
```

## Tester sur un Fire TV Stick avant soumission

1. Sur le Stick : Paramètres > Ma Fire TV > Options pour les développeurs > activer
   *Débogage ADB*. (Si le menu est absent : Ma Fire TV > À propos, 7 appuis sur le nom de
   l'appareil.)
2. Relever l'adresse IP : Paramètres > Ma Fire TV > À propos > Réseau.
3. Depuis un poste sur le même réseau :

```bash
adb connect <ip>:5555
```

```bash
adb install -r medplustv-amazon-<version>.apk
```

À contrôler : association par email, synchronisation, lecture en boucle vidéos + diapositives,
navigation au pavé directionnel, touche Retour (menu → lecture), touches lecture/pause et
avance/retour, texte non rogné sur les bords.

Amazon re-signe l'APK : la version installée par `adb` et celle du store n'ont pas la même
signature. Désinstaller la version de test avant d'installer celle du store.

## Première soumission (console, manuelle)

L'API de soumission ne sert qu'aux mises à jour : la première version passe par
<https://developer.amazon.com/apps-and-games/console>.

1. Compte développeur (gratuit) + vérification d'identité (pièce d'identité du titulaire,
   raison sociale conforme au Kbis).
2. *Add new app > Android*. Titre : `MedPlusTV`.
3. **Upload** de l'APK. Appareils : cocher uniquement les Fire TV. DRM : *No*.
4. **Fiche** : textes de `store/amazon/fiche.md`, visuels de `store/amazon/`.
5. Politique de confidentialité : `https://app.medplus.tv/#/privacy`.
6. Classification du contenu : aucun contenu sensible, pas d'achats intégrés, pas de publicité.
   Données collectées : adresse email (association de l'écran), informations techniques de
   l'appareil.
7. Instructions de test : bloc dédié de `store/amazon/fiche.md`, en y renseignant l'email et
   le code valideur (ne pas les committer).
8. Soumettre. Délai de revue non garanti par Amazon (compter environ une semaine).

## Mises à jour

- JS seul : EAS Update sur le canal `production` (workflow existant sur `main`) — les écrans
  Fire TV le reçoivent comme les Android TV.
- Natif (nouvelle dépendance native, montée de SDK, changement de `version`) : nouvel APK à
  soumettre. Automatisable ensuite via l'App Submission API (profil de sécurité à créer dans
  la console : *Tools & Services > API Access*).
