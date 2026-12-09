# Streetfight – Dammie Edition (Straatgevecht)

Multiplayer vechtspel: de TV is de arena, telefoons zijn de controllers.

**Spelen:** open de site op de TV of laptop, en laat iedereen de QR-code scannen (of de 5-letterige code invullen op `speel.html`). Je kiest een vechter en speelt. Na een paar seconden op START drukken begint het gevecht.

- Er is geen eigen server nodig. De TV-pagina is de "server". Berichten tussen TV en telefoons lopen via een gratis openbare MQTT-berichtenserver (EMQX, met HiveMQ en Mosquitto als reserve).
- TV en telefoons hebben internet nodig, maar hoeven niet op hetzelfde wifi-netwerk te zitten. 4G werkt ook.
- Lettertypes, tekeningen en bibliotheken staan allemaal in deze repo.

**Tegen de CPU:** klik in de lobby op **+ CPU** (meerdere keren mag) en kies het niveau met de oranje knop (Makkelijk, Normaal of Moeilijk). Met één telefoon en een CPU kun je al starten. **− CPU** haalt er weer een weg.

Teksten, bijnamen en specials aanpassen: `characters.js`. Hoe de specials werken: `index.html`, onder `SPECIALS`.
