# Pilot Doelnetwerk

Deze versie maakt van een lescheck meteen een praktisch analyse-overzicht voor de volgende les.

## Wat ziet de leerkracht?

Ga naar **Analyses** na het invullen van een lescheck.

Bovenaan staan drie groepen:

- **Extra instructie**: leerlingen met `Nog niet`.
- **Regulier mee**: leerlingen met `Naar behoren`.
- **Verrijking**: leerlingen met `Heel goed`.

Daaronder staat het **Doelnetwerk**:

- het gekozen doel van vandaag;
- eerdere voorwaardelijke doelen met dezelfde betekenislaag;
- als die ontbreken: vergelijkbare doelen uit de vorige jaargroep, alleen bij groep 4 t/m 8;
- vervolgdoelen in latere blokken of lessen;
- per vervolgdoel welke leerlingen mogelijk opnieuw aandacht nodig hebben.

## Hoe werkt de koppeling nu?

Voor de pilot koppelt DoelCheck doelen automatisch op basis van:

- rekendomein;
- onderwerp, zoals getalbegrip, basisbewerkingen, breuken, meten of meetkunde;
- volgorde binnen groep, blok en les.

Voorbeeld: als een leerling uitvalt op een doel rond basisbewerkingen, zoekt DoelCheck latere doelen in hetzelfde onderwerp en toont die als mogelijke vervolgdoelen.

Bij groep 4 t/m 8 kijkt DoelCheck ook een jaar terug als er in de huidige jaargroep geen eerdere voorwaardelijke doelen zijn. Die doelen tellen niet mee in scores, percentages of leerlinganalyses. Ze zijn alleen bedoeld als semantische voorkennis voor de leerkracht.

## Hoe pas je dit aan?

De belangrijkste instellingen staan in:

`src/main.jsx`

Zoek naar:

```js
const pilotGoalNetworkSettings = {
  maxPrerequisites: 3,
  maxFollowUps: 6,
  maxRiskPupils: 8,
};
```

Aanpassen:

- `maxPrerequisites`: hoeveel eerdere doelen je wilt tonen.
- `maxFollowUps`: hoeveel vervolgdoelen je wilt tonen.
- `maxRiskPupils`: hoeveel leerlingnummers per vervolgdoel zichtbaar zijn.

De inhoudelijke indeling staat in dezelfde file bij:

```js
function topicForGoal(goal) {
```

Daar kun je zoekwoorden toevoegen. Bijvoorbeeld: als een doel met `tafels` bij basisbewerkingen moet horen, voeg je `tafel` toe aan de regel met optellen, aftrekken, vermenigvuldigen en delen.

## Feedbackvragen voor maandag

Gebruik deze vragen in de eerste feedbackronde:

1. Kloppen de drie groepen leerlingen voor jouw lesvoorbereiding?
2. Helpt het Doelnetwerk om te zien waar een leerling later opnieuw kan uitvallen?
3. Zijn de vervolgdoelen te ruim, te smal of precies goed gekoppeld?
4. Mis je een kolom, label of leerlingactie om morgen direct te kunnen handelen?
5. Wil je dit overzicht per les, per blok of allebei?

## Belangrijke pilot-afspraak

Deze versie is bedoeld om te leren of het overzicht didactisch klopt. De koppelingen zijn nog semantisch/heuristisch, niet handmatig gevalideerd per methodeblok. Na feedback kunnen de doelrelaties preciezer worden gemaakt.
