# PeerQuizz

**Démo en ligne :** <https://tahlasandale.github.io/PeerQuizz/>

Quiz multijoueur P2P (WebRTC) installable comme PWA : l'hôte ouvre un salon, les joueurs le rejoignent via un code ou un QR Code, et tout le monde joue sans serveur applicatif.

## Lancer le projet

Un petit serveur local est nécessaire (service worker, caméra et certaines API navigateur ne fonctionnent pas en `file://`) :

```bash
cd ~/Documents/dev/PeerQuizz
python3 -m http.server 8080
```

Puis ouvrir <http://localhost:8080>. Le service worker est actif sur `localhost` et en HTTPS.

## Fonctionnalités

- **Accueil minimaliste** : Rejoindre, Héberger, Créer un quiz, installer l'application.
- **Hébergement P2P & Relais Wi-Fi** : salon `PQ-XXXX` via PeerJS (WebRTC) avec repli automatique sur relais WebSocket sécurisé (WSS) si le Wi-Fi bloque le P2P direct, synchronisation d'état, heartbeat ping/pong, reconnexion par `playerId`.
- **Partage** : code de session, lien `?room=PQ-XXXX` et QR Code.
- **Rejoindre** : saisie manuelle du code ou scan du QR Code à la caméra (jsQR).
- **Éditeur de quiz** : questions/réponses, bonne réponse, durée par question, réorganisation, import/export CSV, collage direct de CSV (ajout ou remplacement, blocs IA et tableurs supportés), sauvegarde automatique dans `localStorage`.
- **Partage sans serveur & Lien court** : le bouton **Partager** encode le quiz compressé en format compact `#v2=` (rétrocompatible `#v1=`), le raccourcit automatiquement via `is.gd` / `da.gd` pour un QR code très facile à scanner, avec bascule instantanée vers le lien complet autonome hors ligne.
- **Générateur de prompts IA** : prompt prêt à copier pour créer un quiz (sujet, public, langue, nombre de questions, durée).
- **Partie** : questions chronométrées, révélation, classement, podium final.
- **PWA** : manifeste, icônes maskables, installation sur mobile/desktop et app shell hors ligne.

## PWA

- `manifest.webmanifest` : nom, icônes 192/512, icône maskable, raccourcis Héberger / Rejoindre / Créer.
- `sw.js` : précache de l'app shell, des bibliothèques et des polices locales, stratégie network-first pour les navigations.
- `icons/` : icônes générées depuis `icons/icon.svg`.
- `?action=host`, `?action=join` et `?action=create` ouvrent directement le bon écran (raccourcis PWA).

Après une modification des fichiers de l'app shell, incrémenter `VERSION` dans `sw.js` pour forcer le renouvellement du cache.

## Dépendances

Bibliothèques servies localement dans `vendor/` (voir `vendor/LICENSES.md`) :

- PeerJS 1.5.4 — MIT
- QRCode.js 1.0.0 — MIT
- jsQR 1.4.0 — Apache-2.0
- pako 2.1.0 — MIT AND Zlib (repli de compression)
- Police Inter (variable, sous-ensembles latin/latin-ext) — SIL OFL 1.1

L'application ne dépend d'aucune ressource distante : elle fonctionne intégralement hors ligne une fois l'app shell mise en cache.

## Notes

Le transport de jeu est pair-à-pair : le PC de l'hôte sert de point de rendez-vous applicatif, mais il n'y a pas de backend à déployer. PeerJS utilise son cloud public pour la signalisation WebRTC.
