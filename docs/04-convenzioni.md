# 04 · Convenzioni del frontend

> Convenzioni comuni e del backend: [`docs/08-convenzioni.md`](https://github.com/il-tuo-username/shift-planner-backend/blob/main/docs/08-convenzioni.md).

## Nomi

| Cosa | Stile | Esempio |
|---|---|---|
| Componenti React e i loro file | `PascalCase` | `FormTurno.jsx`, `TimelineGiorno.jsx` |
| Funzioni e variabili | `camelCase` | `creaTurno()`, `settimanaCorrente` |
| File in `services/` e `lib/` | minuscolo | `turni.js`, `timeline.js` |
| Campi JSON scambiati con il backend | `snake_case`, senza conversione | `data_inizio`, `ore_pianificate` |

Termini di dominio in italiano, come nel glossario del backend (**competenza**, **indisponibilità**, **responsabile**); niente accenti nei nomi di codice.

## JavaScript / React

- Componenti funzione, hook (`useState`, `useEffect`), niente classi.
- Tutte le chiamate al backend passano da `services/` → `lib/api.js`. Mai `fetch` dentro un componente.
- Ogni pagina gestisce tre stati: **caricamento**, **errore** (`MessaggioErrore`), **dati**.
- Stili solo con Tailwind e componenti shadcn/ui; niente CSS sparso.
- **Colori solo tramite le variabili del tema** (`app/globals.css`), mai scritti a mano nei componenti (no `bg-white`, `text-red-600`, `#fff`):
  - classi semantiche di shadcn: `bg-background`, `text-foreground`, `border`, `bg-muted`, `text-muted-foreground`…
  - variabili nostre, sempre in coppia sfondo + testo: competenze tramite `coloreCompetenza(id)` di `lib/colori.js` (variabili `--competenza-1` … `--competenza-6`),
    stati `bg-avviso text-avviso-foreground` (anche `errore`, `ok`), `tratteggio-indisponibile text-indisponibile-foreground` per le indisponibilità.
  - un colore nuovo si aggiunge con il valore chiaro in `:root` e quello scuro in `.dark`, contrasto testo/sfondo almeno 4.5:1.
  - le classi Tailwind si scrivono per intero: `` `bg-competenza-${n}` `` non viene generata.
- Date mostrate sempre in formato italiano tramite `lib/date.js` (`lun 07/12`, `09:00`).

- Linguaggio: JavaScript (`.jsx` / `.js`), niente TypeScript.
- Nessun `console.log` di debug nei commit.

## Verifiche prima di ogni commit

`npm run lint` e `npm run build` senza errori, prova manuale nel browser con il backend avviato.

## Git

- Branch `main` sempre funzionante, si modifica solo tramite pull request.
- Un branch per task: `t19-timeline-giorno`. Una pull request per task, titolo `T19 · Timeline del giorno`,
  descrizione con cosa cambia e come provarlo.
- Messaggi di commit al presente: `T19: aggiunge le barre dei turni alla timeline`.
- Merge con **squash**: su `main` resta un commit per task.
- Mai su git: `.env.local`, `node_modules/`, `.next/`.
