# Anni

La tua vita, anno per anno. Un'app per telefono (iOS e Android) che mostra la tua crescita come una linea temporale orizzontale:

- **Anni passati**: una o più foto per ogni anno, scelte dal rullino.
- **Anno in corso**: foto e obiettivi.
- **Anni futuri**: obiettivi scritti come post-it colorati, da segnare come raggiunti.

Stile: sfondo nero con griglia di puntini, card colorate e luminose, numeri a matrice di punti e superfici in vetro. Su iPhone con iOS 26 usa il vero **Liquid Glass** di Apple (`expo-glass-effect`); su iOS precedenti una sfocatura di sistema; su Android un vetro smerigliato disegnato.

**Privacy**: tutto resta sul telefono. Le foto vengono copiate dentro l'app (cartella documenti), i dati in AsyncStorage. Nessun account, nessun cloud.

## Provarla sul telefono (Expo Go)

1. Installa **Expo Go** dall'App Store o dal Play Store.
2. Sul computer (serve [Node.js](https://nodejs.org) 20 o più recente):
   ```bash
   git clone https://github.com/F3meee/anni.git
   cd anni
   npm install
   npx expo start
   ```
3. Inquadra il QR code che appare nel terminale: con la Fotocamera su iPhone, dentro Expo Go su Android. Telefono e computer devono essere sulla stessa rete Wi-Fi (altrimenti usa `npx expo start --tunnel`).

## Struttura

```
App.tsx                      avvio: onboarding o timeline
src/Home.tsx                 schermata principale (carosello + timeline)
src/store.tsx                stato dell'app e azioni
src/storage.ts               salvataggio locale di dati e foto
src/components/Glass.tsx     superfici Liquid Glass con fallback
src/components/YearCard.tsx  la card di ogni anno
src/components/YearSheet.tsx dettaglio anno: foto e post-it
src/components/DotDigits.tsx numeri a puntini
```

## Comandi utili

```bash
npx tsc --noEmit   # controllo dei tipi
npx expo-doctor    # controllo delle dipendenze
```

Per pubblicarla sugli store in futuro: `npx eas-cli@latest build` (vedi la documentazione di EAS).
