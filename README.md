# Terrasse-planlegger

En nettbasert planlegger og enkel CAD for terrasser. Lag prosjekt, kombiner flere seksjoner med ulik fundamentering, få automatisk materialliste (BOM), pris-estimat, byggeguide og advarsler om ugunstige kombinasjoner.

🌐 **Live:** https://larsflem.github.io/terrasse-planlegger/

## Kjør lokalt

```bash
npm install
npm run dev
```

Åpne `http://localhost:5173`.

## Bygg for produksjon

```bash
npm run build
npm run preview
```

## Deploy

Push til `main`-branch — GitHub Actions bygger og deployer automatisk til GitHub Pages.

## Funksjoner

- Flere seksjoner per prosjekt (kombiner f.eks. terrasse på grus + på plen)
- Top-down plantegning og sidesnitt
- Automatisk BOM med priser
- Eksport til PDF, CSV, PNG, JSON
- Auto-lagring i localStorage
- Advarsler om ugunstige kombinasjoner (fundament/terreng/dimensjoner)

## Stack

React 18 + Vite + react-konva + Zustand + jsPDF
