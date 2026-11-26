# Fiche Amazon Appstore — MedPlusTV

Textes à copier dans la console. Visuels dans ce dossier.

## Identité

- Titre : `MedPlusTV`
- Catégorie suggérée : Business (ou Health & Fitness)
- Langue de la fiche : français (France)
- Prix : gratuit
- Assistance : `contact@medplus.tv`
- Politique de confidentialité : `https://app.medplus.tv/#/privacy`

## Description courte

Affichage dynamique pour les salles d'attente des professionnels de santé.

## Description longue

MedPlusTV transforme l'écran de votre salle d'attente en support d'information pour vos
patients. L'application diffuse en boucle les vidéos de prévention et les diapositives que
vous gérez depuis votre espace MedPlusTV : horaires, équipe, informations pratiques, messages
de santé publique.

L'installation tient en une étape : saisissez l'adresse email de votre compte MedPlusTV sur
l'écran, ouvrez le lien reçu par email, l'écran est associé à votre structure. Les contenus
sont ensuite téléchargés sur l'appareil et la diffusion continue même en cas de coupure
réseau.

MedPlusTV s'adresse aux professionnels de santé disposant d'un compte MedPlusTV. L'application
ne collecte aucune donnée sur les personnes présentes en salle d'attente.

## Points clés

- Diffusion en boucle de vidéos et de diapositives, sans intervention
- Association de l'écran par simple lien email
- Contenus stockés sur l'appareil : lecture sans connexion permanente
- Programmation gérée à distance depuis l'espace web MedPlusTV
- Pilotage à la télécommande : pause, suivant, précédent, son

## Mots-clés

affichage dynamique, salle d'attente, cabinet médical, santé, prévention, écran, signalétique

## Visuels

| Champ console | Fichier |
|---|---|
| Small icon 114x114 | `icone-114x114.png` |
| Large icon 512x512 | `icone-512x512.png` |
| Fire TV app icon 1280x720 | `icone-fire-tv-1280x720.png` |
| Fire TV background 1920x1080 | `arriere-plan-fire-tv-1920x1080.png` |
| Promotional image 1024x500 (facultatif) | `promo-1024x500.png` |
| Screenshots Fire TV 1920x1080 (3 à 10) | `captures/*.png` |

Les captures viennent du rendu web de l'app avec un contenu de démonstration (cabinet
fictif). Elles peuvent être remplacées par des captures prises sur un Fire TV :

```bash
adb exec-out screencap -p > capture.png
```

## Instructions de test (champ « Testing instructions », en anglais)

Remplacer les deux valeurs entre chevrons au moment de la saisie. Ne pas les committer.

```
MedPlusTV is a digital signage app for medical waiting rooms. A screen must be paired
with an account before it plays content.

1. Launch the app. On the "Associez cet écran" screen, enter this e-mail address with the
   remote and select "Envoyer le lien": <VALIDATOR_EMAIL>
2. On a computer or phone, open https://app.medplus.tv/#/validation and enter this access
   code: <VALIDATOR_ACCESS_CODE>
3. The waiting TV appears in the list. Click "Connecter la TV". No e-mail is sent for this
   reviewer address.
4. The TV shows a short welcome sequence, downloads its content, then plays videos and
   slides in a loop.

Remote: any key shows the control bar (previous, play/pause, next, mute, menu). The
play/pause, rewind and fast-forward keys act directly. Back returns from the menu to
playback.
```
