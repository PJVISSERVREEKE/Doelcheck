# Onderzoeksnotitie - De Kersenboom wiki inspiratie

Datum: 2026-05-03
Doel: losse inspiratie en semantisch doorzoekbare notitie voor toekomstige ontwikkeling van DoelCheck. Niet bedoeld voor directe publicatie in de webapp.

## Context

Deze notitie vat bruikbare ontwerp- en productinzichten samen op basis van openbare informatie over Brede School De Kersenboom en de gedeelde wiki-link:

- https://dekersenboom.notion.site/Welkom-op-Brede-School-de-Kersenboom-a563121f625943efa6703baa3f44ce72
- https://www.bsdekersenboom.nl/onze-school/onze-school/
- https://www.bsdekersenboom.nl/onze-school/schoolplan/
- https://www.florentebasisscholen.nl/onze-scholen/school/brede-school-de-kersenboom/
- https://scholenopdekaart.nl/basisscholen/diemen/26320/de-kersenboom/

De Notion-pagina kon niet volledig automatisch worden uitgelezen, maar de beschikbare openbare bronnen geven wel richting voor taalgebruik, analysevormen en UI-prioriteiten.

## Semantische zoekwoorden

zichtbaar leren, samen leren, korte cyclus, formatief handelen, instructiegroepen, niveaugroepen, leerplein, zelfstandig werken, verlengde instructie, verrijking, sterke rekenaars, oudergesprek, rapportage, schooltaal, veilige feedback, eigenaarschap, verantwoordelijkheid, onderwijs op niveau, brede school, De Kersenboom, DoelCheck analyse, rekenanalyse, leerlingontwikkeling

## Bruikbare inzichten voor DoelCheck

### 1. Samen leren wij meer

De schooltaal lijkt sterk te leunen op samen leren, verantwoordelijkheid en zichtbaar leren. Voor DoelCheck betekent dit dat de app minder moet voelen als een kaal scorebord en meer als een hulpmiddel om de volgende onderwijsstap te kiezen.

UI-richting:

- Gebruik labels als `Volgende stap`, `Samen oefenen`, `Zelfstandig verder`, `Extra uitdaging`.
- Vermijd taal als `zwak`, `mislukt`, `rood`, `achterstand`.
- Gebruik professionele maar veilige taal: `aandacht`, `herhaling`, `fundament versterken`, `verrijking`.

Waarom behulpzaam:

Leerkrachten herkennen de taal van hun onderwijspraktijk sneller. De data voelt minder beoordelend en meer handelingsgericht.

### 2. Leren zichtbaar maken

DoelCheck kan sterker worden door ontwikkeling over tijd zichtbaar te maken, niet alleen de stand van vandaag.

UI-richting:

- Per leerling een groeilijn: `Blok 1 -> Blok 2 -> Blok 3`.
- Per domein tonen: hoeveel doelen zijn gezien, hoeveel zijn beheerst, welke doelen vragen herhaling.
- Tijdlijn met korte labels: `nog oefenen`, `op niveau`, `verdieping`.

Waarom behulpzaam:

Dit ondersteunt rapportages, oudergesprekken en intern overleg. Het laat groei zien en maakt losse observaties bruikbaar.

### 3. Onderwijs op niveau en niveaugroepen

De school werkt met onderwijs op niveau. DoelCheck kan data direct vertalen naar instructiegroepen.

UI-richting:

- Automatisch groepjes tonen na een lescheck:
  - `Verlengde instructie`
  - `Basisgroep`
  - `Zelfstandig verder`
  - `Verrijking`
- Per groepje de onderbouwing tonen: op welk lesdoel en welke laatste checks is dit gebaseerd?

Waarom behulpzaam:

De leerkracht hoeft de analyse niet zelf te vertalen naar actie. DoelCheck helpt direct bij de les van morgen.

### 4. Leerplein en zelfstandig werken

Leerpleinen en zelfstandig werken vragen om snelle organisatie van leerlingen op basis van wat zij nodig hebben.

UI-richting:

- Knop of paneel: `Maak werkgroepjes`.
- Suggesties per doel: wie oefent samen, wie werkt zelfstandig, wie krijgt extra uitdaging.
- Mogelijk later: printbare of projecteerbare groepsindeling.

Waarom behulpzaam:

De analyse wordt praktisch uitvoerbaar in de klasorganisatie.

### 5. Verrijking en sterke rekenaars

DoelCheck moet niet alleen problemen signaleren. Sterke leerlingen moeten ook zichtbaar blijven.

UI-richting:

- Apart signaal: `verrijking nodig`.
- Analysekaart voor leerlingen die vaak `heel goed` scoren.
- Suggestie: `compacten`, `verdiepende opdracht`, `extra uitdaging`.

Waarom behulpzaam:

Leerkrachten krijgen niet alleen zicht op achterblijvende leerlingen, maar ook op leerlingen die meer uitdaging nodig hebben.

### 6. Welbevinden en veiligheid

Hoewel DoelCheck nu alleen rekenen doet, moet de toon veilig en constructief blijven.

UI-richting:

- Geen hard rood als permanente leerlingstatus.
- Rood alleen gebruiken als tijdelijk signaal bij een lesdoel.
- Data formuleren als onderwijsbehoefte, niet als label op het kind.

Waarom behulpzaam:

Dit past bij een schoolcultuur waarin veiligheid, ontwikkeling en verantwoordelijkheid belangrijk zijn.

### 7. Kernwaarden als ontwerpfilter

Waarschijnlijk bruikbare waarden voor toekomstige toetsing van DoelCheck:

- Veiligheid: duidelijke bevestiging bij wissen, geen beschamende taal.
- Verantwoordelijkheid: leerkracht blijft eigenaar van interpretatie.
- Samen: analyses helpen bij groepsvorming en samenwerking.
- Vakkundigheid: data moet herleidbaar zijn naar concrete doelen.
- Duurzaamheid: eenvoudige workflows die dagelijks vol te houden zijn.

## Productconclusie

De sterkste richting voor DoelCheck is: minder dashboard om het dashboard, meer onderwijsactie.

Elke analyse zou uiteindelijk snel antwoord moeten geven op:

- Wie heeft herhaling nodig?
- Wie kan zelfstandig verder?
- Wie heeft verrijking nodig?
- Op welk lesdoel baseer ik dat?
- Hoe ontwikkelt dit kind zich over blokken heen?
- Welke instructiegroep kan ik morgen maken?

## Mogelijke toekomstige functies

- Analysepaneel `Morgen doen`.
- Automatische instructiegroepen per doel.
- Leerlinggroeilijn per blok.
- Verrijkingssignaal voor sterke rekenaars.
- Rapportagetekst in veilige, professionele schooltaal.
- Projecteerbare groepsindeling voor zelfstandig werken of leerplein.
