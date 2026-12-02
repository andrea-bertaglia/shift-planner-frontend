# Shift Planner · Frontend

Interfaccia web per la pianificazione settimanale dei turni di lavoro di un piccolo team
(es. un negozio o un fast food con ~20 dipendenti).

Il **responsabile** costruisce i turni giorno per giorno su una timeline, vede ore residue, avvisi e fasce
scoperte, e controlla il risultato in una vista settimanale prima di pubblicarlo. Il **dipendente** consulta i
propri turni pubblicati, anche da telefono.

**Stack:** Next.js (React) · Tailwind CSS · shadcn/ui

**Backend e specifiche funzionali:** [shift-planner-backend](https://github.com/il-tuo-username/shift-planner-backend) (FastAPI).

> Progetto finale del corso di coding.

## Requisiti

- Node.js 20+
- Il backend avviato su `http://localhost:8000` (vedi il suo README)

## Avvio in locale

```bash
npm install
cp .env.example .env.local
npm run dev                            # http://localhost:3000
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
