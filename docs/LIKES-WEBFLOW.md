# Likes op de Webflow-site (heerlendoen.nl)

`scripts/hd-likes-webflow.js` is het eigen likesysteem voor de Webflow-site. Het vervangt de favorieten van
Jetboost en gebruikt dezelfde classes, dus hartjes, tellers, het likes-menu en de vier likes-pagina's werken
zonder wijziging in de Designer.

## Waarom

Op 30-11-2026 leverde Jetboost voor deze site nul actieve onderdelen (`boosters: []`). De hartjes, het zoekveld
en de filterknoppen deden daardoor niets op de live site. Dit script herstelt de likes. Zoeken en filters staan
er niet in.

## Inhangen in Webflow

1. **Site settings > Custom code > Head code:** haal het blok van Jetboost weg (`<script id="jetboost-script" ...>`).
   Het staat twee keer in de pagina; beide moeten weg.
2. Zet op die plek, in de **head** en **zonder `defer` of `async`**:

   ```html
   <script src="https://cdn.jsdelivr.net/gh/PendraStudio/lab-custom-code-projects-hd@7ab403d94454562f86d7a5ff3840ab8c02f3bdf0/scripts/hd-likes-webflow.js" integrity="sha384-QJLzRz4F8/DZVJoKxWf14nxcxrDWPCLXp94KTgpTUTWn3dn+0cvECm7o5LeatCJX" crossorigin="anonymous"></script>
   ```

   De hash in het adres is de commit die wordt uitgeleverd; die wijzigt nooit. `integrity` is de controlesom van
   het bestand: de browser weigert het script als het onderweg is aangepast. Een nieuwe versie zet je live door
   beide te vervangen. De controlesom maak je met
   `openssl dgst -sha384 -binary scripts/hd-likes-webflow.js | openssl base64 -A`.
3. Publiceer eerst naar het webflow.io-adres en test daar. Daarna pas naar heerlendoen.nl.

Zonder `defer` in de head staat het script er vóór de eerste weergave. Op een likes-pagina flitsen dan niet
eerst alle kaartjes in beeld (gemeten: hoogstens 1 zichtbaar kaartje per beeldje, tegen 100 met `defer`).

## Eén aanpassing in de Designer: likes-pagina van het centrum

Webflow toont hooguit 100 items per collectielijst en het centrum heeft er meer. Een like op een ondernemer
buiten de eerste 100 telt overal mee, maar verschijnt niet op `/heerlen-centrum-likes`.

Oplossing: dupliceer op die pagina de collectielijst en zet de kopie op **Start at 101, limit 100**. Laat de
classes staan (`jetboost-list-wrapper-m3qq`). Het script verbergt de tweede lijst en zet de gelikete kaartjes
daaruit in het eerste raster. Omklappen blijft werken, want de kaartjes staan al in de pagina als het
flipcard-script start.

## Bewaren in Supabase (standaard uit)

Likes staan in de browser van de bezoeker (`localStorage`, sleutel `hd:likes:v1`). Met
`data-sync="supabase"` op de script-tag gaan ze ook naar de tabel `likes` in Supabase, via een anonieme sessie
die pas bij de eerste like wordt gemaakt.

Dat staat uit omdat de database op 30-11-2026 niet bereikbaar was. Dit deel is dus niet tegen een echte
database getest. Zet het pas aan als de database terug is en test het dan op het webflow.io-adres.

## Getest

Op de echte live pagina's, met dit script in de browser op de plek van `jetboost.js` (er is niets aan Webflow
veranderd), 29 controles: liken en ontliken met echte muisklikken, tellers per lijst en totaal, herladen, de
vier lijsten en hun likes-pagina's, Duits en Engels, de kaart van het centrum, het likes-menu, een telefoon van
390 px, en een likes-pagina met een tweede lijst.

Niet getest: bewaren in Supabase, Safari en Firefox, een echte telefoon.

# Zoeken en filters op de Webflow-site

`scripts/hd-zoeken-filters-webflow.js` vervangt het zoeken en de filters van Jetboost op horeca, winkelen,
cultuur, hotspots, streetart en woonboulevard. Het is een los script naast de likes.

## Inhangen

In **Site settings > Custom code > Head code**, onder de regel van de likes:

```html
<script defer src="https://cdn.jsdelivr.net/gh/PendraStudio/lab-custom-code-projects-hd@317b512d600d8b60a3d9dfc6a1d7f7fb5a35e176/scripts/hd-zoeken-filters-webflow.js" integrity="sha384-jmfaf1m0XnmE/kQhMTZ7uImpi7rq9B9Mx9t5SSBwJikLGp9iPADg06e3xPe56/dq" crossorigin="anonymous"></script>
```

Het zoekveld werkt daarna meteen. De filterknoppen blijven zoals ze zijn tot de kaartjes hun filterwaarde hebben.

## Eén aanpassing in de Designer: de filterwaarde in het kaartje

Jetboost haalde het veld van zijn eigen server; in de pagina staat het niet. In elk kaartje zit al een embed met
de slug. Zet daar het filterveld bij, via "+ Add Field":

```html
<input type="hidden" class="jetboost-list-item" value="[Slug]" data-filter="[Uitlichten]" />
```

| Pagina | Veld |
|---|---|
| horeca, winkelen, cultuur, hotspots | Uitlichten |
| woonboulevard | Uitlichten winkels |
| streetart | Uitlichten type |

Een knop filtert op zijn eigen tekst. Bij streetart wijkt die af van het CMS (Beelden = Sculpturen, Murals =
Mural); dat staat in `ALIAS` in het script. Voor andere afwijkingen: `data-filter-value="..."` op de knop.

Zodra een pagina `data-filter` heeft, beginnen de knoppen daar neutraal (donker) en kleurt alleen de gekozen
knop. Nu staan ze in de Designer allemaal op actief.

Let op: in de export van juli 2026 heeft geen enkel item de waarde "Musea". Die knop op cultuur toont dan niets
tot er items met die optie zijn.

## Getest

29 controles op het testadres (`tools/likes-proef/proef-filters.mjs`), met `data-filter` alleen in de testbrowser
aan de kaartjes toegevoegd uit de CMS-export: zoeken (ook hoofdletters, accenten, Enter, geen treffer), elke
filterknop met echte muisklikken, filter en zoeken samen, alle zes pagina's, Duits en Engels, telefoon 390 px,
en een pagina zonder `data-filter`.

Niet getest: de echte veldwaarden uit Webflow (pas na de aanpassing in de Designer), Safari, Firefox, een echte
telefoon.
