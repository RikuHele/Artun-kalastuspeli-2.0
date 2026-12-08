# Arskan Kalastuspeli 2

#### Tiimi: Aatos, Alex, Arttu, Riku

## Pelin idea ja toiminnallisuus

Pelissä tarkoitus on kalastaa, myydä saadut kalat ja tienata rahaa. Kalastusmekaniikka toimii Quick Time Eventeillä (QTE), joissa pelaajan pitää painaa satunnaista näppäintä kolmen sekunnin aikarajan sisällä. Täysi-ikäiset pelaajat saavat pääsyn kauppaan, josta voi ostaa kaljaa, tikkareita tai soutuveneitä.

Kalastaessa onkeen saattaa tarttua myös roskaa, jolloin pelaajalla on mahdollisuus joko heittää roska takaisin veteen tai heittää se roskiin. Heittämällä roskia roskiin pelaajaa palkitaan luontopisteillä ja palkalla.

Kaupan tuotteet toimivat merkkipaaluna näytön sivussa, jolla voit seurata pelin edistymistä.

Pelillä ei ole yhtä loppupistettä, tavoite on päästä mahdollisimman korkealle tulostaulukossa. Pelaaja saa kalastaa niin kauan kuin itse haluaa. Peliin on mahdollista palata myöhemmin alussa annetulla tallennuskoodilla.

## Teknologia pelin taustalla

### Ohjelman sisäiset teknologiat

Ohjelman backend toimii Pythonilla, frontend käyttää HTML, JavaScript ja CSS koodia. Data siirtyy JSON-tiedostoilla ja pelaajien tallennukset ovat myös JSON-tiedostossa palvelimella.

Pelin sisällä näkyy myös tulostaulukko, jossa parhaat kymmenen pelaajaa on listattu käytetyn rahan perusteella.

Pelin toiminnan mahdollistaa flask, joka hakee tietoja muista tiedostoista käyttäen GET ja POST metodeja.

### Palvelin

Peli pyörii omalla kotipalvelimella paikallisesti. Cloudflare tunneli mahdollistaa turvallisen sivuston julkaisun omalla domainilla julkiseen verkkoon.
Palvelin käyttää Unraid-käyttöjärjestelmää. Palvelimella on oma yhden levyn SSD-pool (120gb SATA), joka on pyhitetty web-sivujen hostaamiselle. Unraidin sisällä pyörii web server dockerin sisällä, jolle on määritelty oma paikallinen osoite ja portti, Cloudflare yhdistää tähän kyseiseen IP-osoitteeseen ja porttiin. Web serverille on mahdollista päivittää GitHubista uusin versio, palvelimen resurssien säästämiseksi tarvittaessa ohjelma rakennetaan GitHubin pilvityökalulla ja palvelin saa vain päivitetyt toimivat tiedostot.

## Ohjeet

Peli pyörii jatkuvasti palvelimella, joten sitä pääsee pelaamaan mistä tahansa, milloin tahansa, kunhan sinulla on internet-yhteys.

Pelin aloitussivulla on kattavat ohjeet pelin pelaamiseen.

Pelin osoite:
https://kalapeli.ikonen.dev/

## Työnjako

Alkuun jaoimme työtehtävät niin, että kaikilla oli oma osa-alueensa. Arttu teki Pythonilla QTE systeemiä, Riku loi HTML tiedostot ja perustan sivustolle, Aatos teki kauppasivulle pohjan, Alex hoiti CSS tyylittelyä.

Kun meillä oli pohja luotuna, siirryimme ryhmätyöskentelyyn kampuksella. Hoidimme sivuston loppuun yhdessä niin, että kaikki pääsivät osallistumaan tasapuolisesti.

Projektin valmistuttua Aatos otti vastuun sivuston hostaamisesta omalla palvelimella.
