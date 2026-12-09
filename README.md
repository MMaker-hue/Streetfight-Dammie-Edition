# Streetfight – Dammie Edition (Straatgevecht)

Multiplayer vechtspel: de TV is de arena, telefoons zijn de controllers.

**Spelen:** open de site op de TV of laptop, en laat iedereen de QR-code scannen (of de 5-letterige code invullen op `speel.html`). Je kiest een vechter en speelt. Na een paar seconden op START drukken begint het gevecht.

- Er is geen eigen server nodig. De TV-pagina is de "server", de telefoons verbinden er rechtstreeks mee (WebRTC via PeerJS).
- Voor het verbinden is internet nodig. Het spel zelf loopt daarna rechtstreeks tussen telefoon en TV.
- Lettertypes, tekeningen en bibliotheken staan allemaal in deze repo.

Teksten, bijnamen en specials aanpassen: `characters.js`. Hoe de specials werken: `index.html`, onder `SPECIALS`.
