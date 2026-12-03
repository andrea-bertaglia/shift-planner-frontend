@AGENTS.md

# Shift Planner · Frontend

Interfaccia Next.js per pianificare a mano i turni settimanali di un piccolo punto vendita (~20 dipendenti).
Il backend FastAPI, le specifiche funzionali e il contratto delle API sono nella repository `shift-planner-backend`
(in locale: `../shift-planner-backend`, in particolare `docs/01-specifiche.md` e `docs/03-api.md`).

## Documentazione

| File | Contenuto |
|---|---|
| `docs/01-interfaccia.md` | Pagine, timeline, vista settimanale, form, pubblicazione |
| `docs/02-architettura.md` | Struttura delle cartelle, autenticazione, gestione degli errori |
| `docs/03-roadmap.md` | Task del frontend con "Fatto quando" |
| `docs/04-convenzioni.md` | Nomi, stile, git |
| `docs/05-decisioni.md` | Motivazioni delle scelte |
| `../shift-planner-backend/docs/01-specifiche.md` | User story e criteri di accettazione |
| `../shift-planner-backend/docs/03-api.md` | Contratto delle API |

## Stack

Next.js (App Router) in **JavaScript**, pagine `'use client'` che chiamano FastAPI con `fetch`, Tailwind CSS, shadcn/ui.
Login: `POST /login` → `access_token`, `GET /me`; token in `localStorage`.

## Comandi

```bash
npm run dev      # http://localhost:3000 (il backend deve essere avviato su :8000)
npm run lint
npm run build
```

## Regole

1. Il frontend **mostra, non decide**: problemi, ore residue e copertura arrivano dal backend. Unico calcolo ammesso:
   `residuo − durata del turno` nel form, come suggerimento.
2. Tutte le chiamate passano da `services/` → `lib/api.js`. Mai `fetch` dentro un componente.
3. Agli utenti si mostra sempre `errore.messaggio`; `errore.codice` serve solo a decidere cosa fare.
4. Ogni pagina gestisce caricamento, errore e dati.
5. Stili solo con Tailwind e shadcn/ui. Niente librerie di calendario: timeline e tabella settimanale sono fatte a mano.
6. Campi JSON in `snake_case` come nel backend, senza conversioni.
7. Mai leggere, stampare o mettere su git `.env.local`.
8. Se serve una rotta o un campo che il contratto delle API non prevede, fermati e segnalalo: va prima aggiunto al backend.
9. Codice semplice, solo quello che serve al task. Nuove librerie solo se motivate in `docs/05-decisioni.md`.
10. Colori solo tramite le variabili del tema in `app/globals.css` (classi semantiche di shadcn e variabili per competenze
    e stati), mai scritti a mano nei componenti. Ogni pagina deve funzionare in tema chiaro e scuro.

## Git

- Un task della roadmap = un branch (`t19-timeline-giorno`) = una pull request verso `main`, merge con squash.
- **Commit, push, apertura e merge delle pull request solo dopo conferma esplicita dell'utente.**
