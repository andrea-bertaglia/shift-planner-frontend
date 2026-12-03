# Shift Planner · Frontend

Interfaccia web per la pianificazione settimanale dei turni di lavoro di un piccolo team
(es. un negozio o un fast food con ~20 dipendenti).

Il **responsabile** costruisce i turni giorno per giorno su una timeline, vede ore residue, avvisi e fasce
scoperte, e controlla il risultato in una vista settimanale prima di pubblicarlo. Il **dipendente** consulta i
propri turni pubblicati, anche da telefono.

**Stack:** Next.js (React) · Tailwind CSS · shadcn/ui

**Backend e specifiche funzionali:** [shift-planner-backend](https://github.com/andrea-bertaglia/shift-planner-backend) (FastAPI).

> Progetto finale del corso di coding.

## Requisiti

- Node.js 24 (la versione con cui il progetto è provato). Va bene anche la 22, dalla 22.13 in poi:
  Next.js 16.5 chiede almeno la 20.9, altre librerie del progetto la 22.13.
- Il backend avviato: senza, la pagina di login si apre ma non si può accedere.

## Avvio in locale

I comandi sono per macOS e Linux e si eseguono nell'ordine.

### 1. Avviare il backend

Segui i passi di [«Avvio in locale» nel README del backend](https://github.com/andrea-bertaglia/shift-planner-backend#avvio-in-locale),
compresi i dati di prova: servono per accedere. Alla fine `http://localhost:8000/docs` deve aprirsi nel browser.
Lascia il backend acceso e continua in **un altro terminale**.

### 2. Scaricare il progetto

Da una cartella a tua scelta, fuori da quella del backend:

```bash
git clone https://github.com/andrea-bertaglia/shift-planner-frontend.git
cd shift-planner-frontend
```

### 3. Librerie

```bash
npm install
```

Gli avvisi `npm warn` sono normali: l'importante è che il comando finisca senza `npm error`.

### 4. Configurazione

```bash
cp .env.example .env.local
```

`.env.local` contiene l'indirizzo del backend. In locale il valore va bene così.

### 5. Avvio

```bash
npm run dev
```

Apri `http://localhost:3000` e accedi con uno degli account di prova qui sotto. Usa proprio `localhost` e la porta 3000:
il backend accetta richieste solo da quell'indirizzo. Se la porta è occupata, Next.js ne sceglie un'altra e l'accesso non funziona.

### Altri comandi

```bash
npm run lint                           # controllo del codice con ESLint
npm run build                          # build di produzione
npm start                              # avvia la build di produzione
```

## Account di prova (solo dati fittizi)

| Ruolo | Email | Password |
|---|---|---|
| Responsabile | responsabile@demo.it | demo1234 |
| Dipendente (D001 Mario Rossi) | mario.rossi@demo.it | demo1234 |

## Documentazione

- [Interfaccia](docs/01-interfaccia.md)
- [Architettura](docs/02-architettura.md)
- [Roadmap](docs/03-roadmap.md)
- [Convenzioni](docs/04-convenzioni.md)
- [Decisioni](docs/05-decisioni.md)

## Come è stato sviluppato

Il progetto è stato progettato e realizzato con un workflow assistito dall'AI (Claude Code). Specifiche, modello dei dati, contratto delle API e piano di lavoro (cartella docs/) sono stati definiti prima di scrivere codice. Ogni task della roadmap è stato sviluppato su un branch dedicato, verificato con test e prove manuali e integrato tramite pull request dopo la mia revisione.
