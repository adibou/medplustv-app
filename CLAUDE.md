# medplustv-app

App **TV** (Android TV / Apple TV, aussi mobile/web) pour afficher la playlist vidéo d'un écran MedPlusTV. Expo 55, `react-native-tvos`, TypeScript, New Architecture activée.

Backend : voir le repo frère `medplustv-api` (Express 5 + Kysely). Backoffice : `medplustv-bo`.

## Commandes

- `npm start` — Expo dev server
- `npm run android` / `npm run ios` — build mobile
- `npm run prebuild:tv` — prebuild avec plugin TV (`EXPO_TV=1`) — **obligatoire avant `android`/`ios` pour cibler TV**
- `npm run prebuild` — prebuild sans TV
- `npm run lint` — ESLint via Expo
- Pas de typecheck script — utiliser `npx tsc --noEmit`
- Pas de tests

## Stack

- **Runtime** : `react-native@npm:react-native-tvos@0.83-stable` (fork officiel TV). L'`expo.install.exclude` empêche Expo de forcer un downgrade.
- **Navigation** : `@react-navigation/native-stack` v7 (screens natifs, mieux pour la TV que le stack JS)
- **Player** : `expo-video` (`useVideoPlayer` + `VideoView`). L'API `player.replace(uri)` + `player.play()` + listener `statusChange` pour enchaîner.
- **Storage** : `@react-native-async-storage/async-storage` (K/V) + `expo-file-system/legacy` (fichiers). L'API legacy est utilisée volontairement — la nouvelle API expo-file-system n'est pas encore adoptée ici.
- **Auth** : simple header `x-api-key` (format `{displayId}.{secret}`), stocké dans AsyncStorage.

## Architecture

```
src/
  api/
    endpoint.ts      # fetch wrappers vers l'API HTTP
    types.ts         # DTOs (LoopItem, PairPollResponse, etc.)
  components/
    TVButton.tsx     # bouton focusable télécommande (feedback focus)
  contexts/
    AuthContext.tsx  # status: loading | unauthenticated | onboarding | authenticated
  hooks/
    useDevicePairing.ts  # état machine du pairing (email → request → poll → confirmed/expired)
  navigation/
    RootNavigator.tsx    # switch Pairing ⇄ Main/Menu selon auth
  screens/
    PairingScreen.tsx    # saisie email, attente du clic sur le lien, feedback pairing
    MainScreen.tsx       # player fullscreen + overlay contrôles TV
    menu/
      MenuScreen.tsx     # test API, sync vidéos, dissociation
      components/MenuItem.tsx
  shared/
    storage.ts           # AsyncStorage helpers (apiKey, loopItems, videoIndex)
    video-downloader.ts  # syncVideos : télécharge/purge selon la playlist
```

## Flux clés

### Pairing (premier lancement)
1. `AuthContext` monte → check AsyncStorage → `unauthenticated` si vide
2. `PairingScreen` demande l'**email** de l'utilisateur (TextInput + clavier TV). `useDevicePairing.submitEmail` appelle `POST /pairing/request { email }` → `{ sessionToken, expiresAt }` (réponse neutre, que l'email soit connu ou non)
3. L'API envoie un **lien magique** par mail (`https://app.medplus.tv/#/pair?token=…`) : le clic connecte l'utilisateur au BO et associe l'écran. Valideurs stores : email `VALIDATOR_EMAIL` → pas de mail, la TV est connectée depuis la page publique BO `/#/validation`
4. Poll `GET /pairing/status?sessionToken=…` toutes les 5s. Trois issues : `pending` / `expired` (boutons « Recommencer » / « Changer d'adresse », pas de relance auto) / `confirmed` (retourne `apiKey`)
5. Sur `confirmed` → `authenticate(apiKey)` → stockage AsyncStorage → RootNavigator bascule sur `PostPairing` puis `Main`

### Sync vidéos (depuis MenuScreen)
1. `GET /displays/loop` (header `x-api-key`) → liste `LoopItem[]`
2. `storeLoopItems(items)` en AsyncStorage
3. `syncVideos` :
   - purge les fichiers/entrées de l'index dont l'id n'est plus dans la playlist
   - télécharge les nouveaux via `GET /videos/:id/stream` dans `documentDirectory/videos/{id}.mp4`
   - persiste `videoIndex` (map `id → localUri`) **après chaque fichier** pour résister aux coupures

### Lecture (MainScreen)
- Charge `loopItems` + `videoIndex` depuis AsyncStorage (**pas d'appel API**, tout est local)
- Filtre `type === 'video' && index[id]` → construit `playlist`
- Joue en boucle : listener `statusChange==='idle'` → next (modulo)
- **Garde-fous anti-gel** (cf. constantes en tête de `MainScreen`) :
  - fin de vidéo détectée par `playToEnd` (+ `idle` en secours), dédoublonnée par `seq` ;
  - statut `error` du player traité : log `video.error`, passage au suivant, et après 2 erreurs la vidéo passe `notfound` (retéléchargée à la sync suivante) ;
  - tout enchaînement passe par `runGuarded` (verrou + try/catch + repli sur la vidéo par défaut, log `player.advance.error`) — ne jamais rappeler `advance` directement ;
  - watchdog toutes les 10 s : élément qui dépasse sa durée + 30 s, ou vidéo dont la position n'avance plus depuis 30 s → log `player.stall` et passage forcé au suivant ;
  - pause : logs `player.pause` / `player.resume`, reprise auto après 10 min, pastille pause visible, focus initial sur « suivant » (pas sur pause).
- Téléchargements via `shared/verified-download.ts` : fichier `.part`, contrôle du code HTTP et de la taille (`video.size`) avant renommage. Un fichier local dont la taille ne correspond pas est retéléchargé. La purge ne supprime jamais la vidéo en cours de lecture (`shared/now-playing.ts`).
- Overlay bas : `⏮ ⏸/▶ ⏭ ☰`. Focus TV via `TouchableHighlight`. `useTVEventHandler('select')` déclenche l'action focus courante (fallback pour les remotes qui ne mappent pas 'select' sur `onPress`).

## Conventions (NON DÉRIVABLES)

### Indentation
- **4 espaces** (pas 2). Cohérent dans tout le repo.

### Composants TV
- **Toujours** utiliser `TouchableHighlight` (pas `Pressable`) pour les éléments focusables sur TV — voir `MenuItem.tsx` et `TVButton` dans `MainScreen`.
- **Pattern focus** : chaque composant focusable expose `onFocusChange(focused, action)` que l'écran parent utilise pour piper vers `useTVEventHandler`. Ça permet au bouton `select` de la remote de déclencher l'action même si `onPress` ne fire pas.
- `hasTVPreferredFocus` sur **exactement un** bouton par écran (focus initial).
- `underlayColor` sur `TouchableHighlight` pour un feedback visuel au press.

### Refs pour le player
- `MainScreen` maintient `playlistRef` / `currentIndexRef` / `pausedRef` en parallèle du state React. **Ne pas retirer** — le listener `statusChange` d'`expo-video` capture les closures, il faut lire la valeur courante via ref, sinon on lit toujours l'index initial.

### API endpoint
- Toujours passer par `src/api/endpoint.ts` — pas de `fetch` sauvage ailleurs.
- `API_BASE_URL` = `EXPO_PUBLIC_API_BASE_URL` sinon `http://10.0.2.2:3001` sur Android (emu) ou `http://localhost:3001`.
- Le préfixe `EXPO_PUBLIC_` est requis pour que la var soit injectée dans le bundle Expo — noter que `.env` contient `NO_EXPO_PUBLIC_API_BASE_URL=...` volontairement désactivée.

### Storage
- Clés préfixées `medplustv_` (namespace).
- Toutes les helpers dans `shared/storage.ts` — ne pas appeler `AsyncStorage` directement depuis les screens.

### Types API
- `src/api/types.ts` doit rester synchro avec les DTOs backend (`medplustv-api/src/displays/displays.types.ts` et `videos/`).
- Si un champ change côté API, mettre à jour ici + toutes les utilisations.

### i18n
- Textes en **français** en dur. Pas encore d'i18n.

## Points à connaître

- **`expo-file-system/legacy`** : le legacy est utilisé volontairement. La nouvelle API (imports `expo-file-system`) a une surface différente — ne pas migrer sans discuter.
- **Aucun handling des `slide`** : le code filtre `type === 'video'`. Les slides existent dans le type `LoopItem` mais ne sont pas rendues.
- **Pairing polling** : intervalle 5s, pas de backoff. La cleanup se fait via `AppState` (arrêt du poll quand l'app passe en background). Le dernier email saisi est persisté (`medplustv_pairing_email`) pour préremplir une ré-association.
- **Le `dissociateDisplay`** extrait le `displayId` en splittant l'apiKey sur `.` (format `{displayId}.{secret}`).

## Stores

- Google Play : profil EAS `production` (AAB).
- Amazon Appstore / Fire TV : profil EAS `amazon` (APK, `APP_STORE=amazon` lu par `app.config.js`). Procédure, compatibilité (Vega OS exclu) et fiche : `doc/publication-amazon-fire-tv.md`, `store/amazon/`.
- Toute variante par store passe par `app.config.js` — `app.json` reste la config commune.

## Git

- Branche principale : `main`. Travail sur `dev`.
- Commits en **français**, style Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`).
