# Doelcheck

Startproject voor een basisschool-app. Deze versie draait als React-app met Vite.

## Wat staat er nu klaar?

- Een eerste React-mock-up als web-app voor dagelijkse rekenleschecks.
- Een rustige visuele basis die past bij gebruik op school.
- Een flow voor klasnaam, rekenmethode, leerlingnummers, rekendoel en status per leerling.
- Klaar voor Netlify: de app draait online en bewaart data lokaal in de browser.
- Optioneel later: echte accounts en online opslag via een aparte database.

## Pilot doelnetwerk

Voor de pilot staat er een handelingsgericht doelnetwerk in de analysepagina. Na een lescheck zie je direct welke leerlingen extra instructie nodig hebben, welke regulier mee kunnen en welke verrijking aankunnen. De vervolgdoelen worden automatisch gekoppeld op betekenis, blok en les.

Zie [PILOT_DOELNETWERK.md](/Users/pieterjanvisser/Documents/Doelcheck/PILOT_DOELNETWERK.md) voor de pilotinstructies en waar je de regels kunt aanpassen.

## App starten

Gebruik deze map:

```bash
cd /Users/pieterjanvisser/Documents/Doelcheck
```

Installeer pakketten als dat nog niet is gebeurd:

```bash
npm install
```

Start de app:

```bash
npm run dev
```

Open daarna de lokale link die Vite toont, meestal:

```text
http://127.0.0.1:5173/
```

## Netlify en data

Netlify host de website. Dat betekent: leerkrachten kunnen Doelcheck openen via een webadres.

Netlify is niet automatisch een database. In deze versie worden vinkjes daarom lokaal in de browser bewaard. Dat is genoeg om Doelcheck weer te gebruiken op hetzelfde apparaat en in dezelfde browser.

Wil je later dat een leerkracht inlogt en dezelfde data terugziet op een andere computer, dan moet er naast Netlify nog een database/auth-oplossing aan vast. Supabase is daar een mogelijke route voor, maar niet verplicht voor de huidige bruikbare versie.

## Installatie op deze Mac

Deze basisdelen zijn nodig:

1. **Apple Command Line Tools**

   Open de Terminal-app en voer uit:

   ```bash
   xcode-select --install
   ```

   Dit installeert onder andere Git en bouwgereedschap dat veel projecten nodig hebben.

2. **Node.js met npm**

   Installeer Node.js via de officiele website:

   <https://nodejs.org/>

   Kies de LTS-versie. Controleer daarna in Terminal:

   ```bash
   node --version
   npm --version
   ```

3. **Git**

   Na installatie van de Apple Command Line Tools zou dit moeten werken:

   ```bash
   git --version
   ```

## Volgende stap

De huidige focus is rekenen. Mogelijke volgende stappen:

- rekendoelen uitbreiden naar een echte doelenbibliotheek per groep
- koppeling maken tussen methodes, blokken/lessen en SLO-doelen
- leschecks opslaan per datum en klas
- rapportages exporteren voor gesprekken en overdracht

- vercel redeploy
