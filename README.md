# Abstract redeneervermogen — oefensite

Oefensite voor de test **abstract redeneervermogen** van de federale screening (BOSA / werkenvoor.be),
in het Nederlands en het Frans.

> Onofficieel: deze site is niet verbonden aan BOSA of werkenvoor.be. De officiële demo's vind je op
> [werkenvoor.be](https://www.werkenvoor.be/nl/solliciteren/selectietesten/testinhoud/test-abstract-redeneervermogen).

## Soorten vragen

- **Reeksen:** vier figuren, welke figuur volgt? (positie, rotatie, vol/leeg, vormen, kleur, aantal, lijnen, grootte)
- **Knoppen met figuren:** wat doet elke knop van de paddenstoel met een figuur? Naar het voorbeeld van de officiële demo.
- **Knoppen met letters:** dezelfde opbouw, met bewerkingen op lettercombinaties.
- **Dobbelstenen:** variant voor niveau B en C volgens kandidaten. In plaats van knoppen staan er 1 tot 3 dobbelstenen;
  elk aantal ogen is een vaste bewerking (kleur, vorm, lijnen, grootte, volgorde) op een figuur van 1 tot 3 vormen.
- **Domino's:** een oudere Selor/Hudson-variant (vooral niveau A), opgebouwd zoals de oefeningen in de boeken van
  L. Dubois: een basisscherm met 2 à 3 voorbeelden en daarna 2 vragen met dezelfde sleutel, elk met 5 antwoorden.
  Een grote figuur met een kleine erin; de ene helft van de domino werkt op de grote figuur, de andere op de kleine.
  Elk aantal ogen is een vaste bewerking: vorm, kleur, horizontale, verticale of schuine lijn, X of +.

Alle vragen worden willekeurig gegenereerd. Na elk antwoord volgt een uitleg met de regels en een strategie om fout
antwoorden weg te strepen. Resultaten worden alleen in de browser bewaard (localStorage).

## Lokaal gebruiken

Open `app/index.html` in een browser. Er is geen server of build nodig.

## Tests

```sh
node app/tests/puzzles.test.js
node app/tests/knoppen.test.js
node app/tests/domino.test.js
```

De tests controleren onder meer dat elke vraag precies één juist antwoord heeft en dat de vier antwoorden er
zichtbaar verschillend uitzien.

## Publiceren

Elke push naar `main` draait de tests en publiceert de map `app/` op GitHub Pages
(zie `.github/workflows/pages.yml`).

De map `mockups/` bevat de eerste ontwerpvoorstellen en wordt niet gepubliceerd.
