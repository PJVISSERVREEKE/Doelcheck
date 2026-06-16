# Doelcheck feedbackversie delen

Deze app is klaargemaakt als besloten feedbackversie.

## Niet vindbaar maken

Er zijn drie lagen toegevoegd:

- `noindex` metadata in `index.html`
- `public/robots.txt` met `Disallow: /`
- hostingheaders via `public/_headers` en `vercel.json`

Dit betekent: zoekmachines krijgen expliciet het verzoek deze testversie niet te indexeren.

## Belangrijk

Een link die je deelt is nog steeds bereikbaar voor iedereen die de link heeft. Dit is dus geschikt voor een besloten feedbackronde, maar nog geen beveiligde productieomgeving.

Voor echte afscherming is later een login of wachtwoordbescherming nodig.

## Delen

De app kan statisch worden gepubliceerd via bijvoorbeeld Vercel, Netlify of een andere hostingdienst. Publiceer de map via de normale build:

```bash
npm run build
```

De productieversie staat daarna in `dist`.
