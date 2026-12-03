# PeerQuizz

**Démo en ligne :** <https://tahlasandale.github.io/PeerQuizz/>

Quiz multijoueur P2P (WebRTC) dans un seul fichier HTML : l'hôte ouvre un salon, les joueurs le rejoignent via un code ou un QR Code, et tout le monde joue sans serveur applicatif.

## Lancer le projet

Le fichier `index.html` est autonome, mais les modules PeerJS / QRCode / jsQR sont chargés depuis des CDN. Un petit serveur local est recommandé (la caméra et certaines API navigateur ne fonctionnent pas en `file://`) :

```bash
cd ~/Documents/dev/PeerQuizz
python3 -m http.server 8080
```

Puis ouvrir <http://localhost:8080>.

## Fonctionnalités

- **Accueil minimaliste** : Rejoindre, Héberger, Créer un quiz.
- **Hébergement P2P** : salon `NEO-XXXX` via PeerJS, synchronisation d'état, heartbeat ping/pong, reconnexion par `playerId`.
- **Partage** : code de session, lien `?room=XXXX` et QR Code.
- **Rejoindre** : saisie manuelle du code ou scan du QR Code à la caméra (jsQR).
- **Éditeur de quiz** : questions/réponses, bonne réponse, durée par question, réorganisation, import/export CSV, sauvegarde automatique dans `localStorage`.
- **Générateur de prompts IA** : prompt prêt à copier pour créer un quiz (sujet, public, langue, nombre de questions, durée).
- **Partie** : questions chronométrées, révélation, classement, podium final.

## Dépendances CDN

- [PeerJS](https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js)
- [QRCode.js](https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js)
- [jsQR](https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js)
- Police Inter (Google Fonts)

## Notes

Le transport de jeu est pair-à-pair : le PC de l'hôte sert de point de rendez-vous applicatif, mais il n'y a pas de backend à déployer. PeerJS utilise son cloud public pour la signalisation WebRTC.
