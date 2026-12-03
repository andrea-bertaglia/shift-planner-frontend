# 03 · Roadmap del frontend

> La numerazione dei task è comune alle due repository: i task T00–T15 e la parte BE di T23–T26 sono nella roadmap
> del backend, [`docs/07-roadmap.md`](https://github.com/andrea-bertaglia/shift-planner-backend/blob/main/docs/07-roadmap.md).
> Il frontend parte quando il backend ha raggiunto il traguardo MVP (T15).
> Spunta la casella quando il task rispetta il "Fatto quando".

## Come si lavora un task

1. Branch dedicato da `main` aggiornato (`t19-timeline-giorno`).
2. Implementazione a piccoli passi, con il backend avviato in locale.
3. `npm run lint` e `npm run build` senza errori; prova manuale seguendo il "Fatto quando".
4. Casella del task spuntata qui sotto, commit, push e pull request verso `main` (cosa cambia, come provarlo).
5. Revisione della PR e merge con squash: un commit per task su `main`.

---

## Fase 4 · Frontend MVP

- [x] **T16 · Repository e scheletro Next.js**
  Node 20+, GitHub CLI. Repository GitHub `shift-planner-frontend` collegata come `origin`.
  La cartella contiene già `docs/`, `README.md`, `CLAUDE.md`, `.gitignore`, `.env.example`: generare il progetto con
  `create-next-app` (JavaScript, Tailwind, App Router) in una cartella temporanea e spostarne qui i file, **senza** la sua
  cartella `.git` e unendo `.gitignore` e `README.md`. Se viene generato `AGENTS.md`, va lasciato e importato in testa a
  `CLAUDE.md` con la riga `@AGENTS.md`. Poi shadcn/ui, `lib/api.js`, `.env.local`. Nel backend il CORS ammette `http://localhost:3000`.
  *Fatto quando:* la home chiama `GET /salute` e mostra "Backend ok"; `git push` funziona.
- [x] **T17 · Login e protezione pagine** (US-01) — `AuthContext`, `/login`, `ProteggiPagina`, `Navbar`, redirect in base al ruolo, logout su 401.
  *Fatto quando:* login con entrambi gli account demo; credenziali errate mostrano il messaggio del backend; un dipendente su `/pianificazione` vede "Non hai i permessi".
- [x] **T17b · Tema chiaro/scuro** — variabili dei colori per competenze e stati in `globals.css`, `next-themes`, `PulsanteTema` nella `Navbar` (vedi D20).
  *Fatto quando:* il pulsante cambia tema su tutte le pagine esistenti; la scelta resta dopo il ricaricamento; al primo accesso si segue il tema del sistema operativo; nessun "lampo" di tema sbagliato al caricamento.
- [x] **T18 · Pagine anagrafica** (US-02 … US-06) — `/competenze`, `/dipendenti`, `/dipendenti/[id]` (con indisponibilità), `/fabbisogno`.
  *Fatto quando:* ogni operazione CRUD funziona e gli errori del backend (es. `MATRICOLA_GIA_USATA`) compaiono nel form.
- [x] **T19 · Timeline del giorno** (US-07) — `SelettoreSettimana`, `TimelineGiorno`, `RigaTimeline`, `lib/timeline.js`, ore residue, filtro per competenza, "Crea settimana". Solo visualizzazione.
  *Fatto quando:* la settimana demo mostra le barre nella posizione giusta, incluso un turno che supera la mezzanotte.
- [x] **T20 · Form turno** (US-08) — crea/modifica/elimina dalla timeline, ore residue nel form, errori bloccanti nel form, avvisi in toast.
  *Fatto quando:* un turno sovrapposto mostra l'errore del backend nel form; un turno oltre il residuo mostra il suggerimento e, dopo il salvataggio, l'avviso.
- [x] **T21 · Avvisi e copertura** (US-09, US-11) — `PannelloAvvisi`, `RigaCopertura` in fondo alla timeline.
  *Fatto quando:* gli avvisi della settimana demo compaiono nel pannello; cliccandone uno si apre il giorno giusto.
- [x] **T22 · Vista settimanale** (US-10, US-12) — `TabellaSettimana`, passaggio timeline ↔ settimana.

> 🎯 **Traguardo MVP completo:** la demo (docs/01) funziona fino al punto 7.

## Fase 5 · Priorità alta (parte frontend)

- [x] **T23-FE · Pubblicazione** (US-13) — pulsante "Pubblica" con finestra di conferma avvisi, stato della settimana. Richiede T23-BE.
- [x] **T24-FE · I miei turni** (US-14) — pagina `/miei-turni` responsive, etichetta "Modificato il …". Richiede T24-BE.

> 🎯 **Traguardo demo:** tutta la scaletta della demo funziona.

## Fase 6 · Rifinitura

- [x] **T25-FE · Pulizia** — README aggiornato, nessun `console.log` di debug, lint e build puliti.
- [ ] **T26-FE · Prova generale** — clonare entrambe le repository in una cartella nuova e avviare tutto seguendo solo i README.

## Estensioni (parte frontend)

- [ ] E1 · Pulsante "Duplica settimana"
- [ ] E3 · Validazione in tempo reale nel form (usa `POST /settimane/{data}/valida`)
- [ ] E4 · Pagina in cui il dipendente modifica le proprie indisponibilità
- [ ] E7 · Drag & drop delle barre sulla timeline
- [ ] E8 · Creazione account dipendente dal responsabile
- [ ] E9 · Creare un turno cliccando uno spazio vuoto della timeline (ora arrotondata ai 30 minuti)
