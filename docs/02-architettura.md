# 02 · Architettura del frontend

> Architettura del backend: [`docs/06-architettura.md`](https://github.com/andrea-bertaglia/shift-planner-backend/blob/main/docs/06-architettura.md).

## Principi

- **Next.js (App Router)** usato in modo semplice: ogni pagina è un componente client (`'use client'`) che chiama
  il backend FastAPI con `fetch`. Nessuna logica nei componenti server, nessuna API route di Next.
- Il frontend **mostra, non decide**: problemi, ore e copertura arrivano già calcolati dal backend.
- Tutte le chiamate passano da `services/` → `lib/api.js`, che aggiunge il token e traduce gli errori.

## Struttura delle cartelle

```
shift-planner-frontend/
├── app/                       # App Router di Next.js
│   ├── layout.jsx             # html, font, <ThemeProvider>, <AuthProvider>, <Toaster>
│   ├── globals.css            # Tailwind e variabili dei colori (chiaro in :root, scuro in .dark)
│   ├── page.jsx               # "/" → reindirizza in base al ruolo (o a /login)
│   ├── not-found.jsx          # pagina 404, segue il tema scelto
│   ├── login/page.jsx
│   ├── pianificazione/page.jsx    # responsabile: timeline dei giorni + vista settimanale + avvisi
│   ├── dipendenti/page.jsx        # responsabile: elenco
│   ├── dipendenti/[id]/page.jsx   # responsabile: dettaglio + competenze + indisponibilità
│   ├── competenze/page.jsx        # responsabile
│   ├── fabbisogno/page.jsx        # responsabile
│   └── miei-turni/page.jsx        # dipendente
├── components/
│   ├── ui/                    # componenti shadcn/ui (generati, non si modificano a mano)
│   ├── Navbar.jsx             # voci diverse per responsabile e dipendente, logout
│   ├── PulsanteTema.jsx       # sole/luna nella Navbar: passa da tema chiaro a scuro
│   ├── ProteggiPagina.jsx     # mostra la pagina solo se loggato e con il ruolo giusto
│   ├── MessaggioErrore.jsx    # mostra errore.messaggio
│   ├── SelettoreSettimana.jsx # ← settimana →  e schede Lun … Dom / Settimana
│   ├── TimelineGiorno.jsx     # asse orario + una RigaTimeline per dipendente + righe di copertura
│   ├── RigaTimeline.jsx       # intestazione e barre dei turni
│   ├── RigaAsse.jsx           # struttura di ogni riga: intestazione a sinistra, asse con le tacche a destra
│   ├── RigaCopertura.jsx      # fasce sotto fabbisogno di una competenza
│   ├── TabellaSettimana.jsx   # vista d'insieme: dipendenti × giorni
│   ├── FormTurno.jsx          # mostra anche le ore residue del dipendente scelto
│   ├── PannelloAvvisi.jsx     # problemi della settimana; il clic apre il giorno ed evidenzia turno o fascia
│   ├── PubblicaSettimana.jsx  # stato (Bozza / Pubblicata il …), pulsante "Pubblica" e conferma degli avvisi
│   ├── FormSalva.jsx          # parte comune dei form: invio, errore del backend, Salva/Annulla
│   ├── Campo.jsx              # etichetta + campo (o menu a tendina)
│   ├── CampiFascia.jsx        # giorno, inizio, fine (indisponibilità e fabbisogno)
│   ├── FormDipendente.jsx
│   ├── StatoDipendente.jsx    # etichetta Attivo/Inattivo
│   ├── Indisponibilita.jsx    # fasce di indisponibilità di un dipendente
│   ├── RigaElenco.jsx         # riga con Modifica ed Elimina
│   └── PulsanteConferma.jsx   # chiede conferma prima di agire
├── context/
│   └── AuthContext.jsx        # utente, login(), logout(); salva il token in localStorage
├── services/                  # una funzione per ogni rotta del backend usata dal frontend
│   ├── autenticazione.js
│   ├── dipendenti.js
│   ├── competenze.js
│   ├── indisponibilita.js
│   ├── fabbisogno.js
│   ├── settimane.js           # include pubblicaSettimana()
│   └── turni.js
├── lib/
│   ├── api.js                 # UNICO punto con fetch: base URL, token, errori → ErroreApi
│   ├── useDati.js             # hook: carica i dati di una pagina e li ricarica dopo una modifica
│   ├── date.js                # formattazione date/ore in it-IT, calcolo lunedì, ecc.
│   ├── timeline.js            # converte un orario in posizione (%) sull'asse della timeline
│   ├── righe.js               # righe dei dipendenti e filtro, comuni a timeline e vista settimanale
│   ├── colori.js              # colore di una competenza in base al suo id
│   └── utils.js               # cn() di shadcn
├── .env.example               # NEXT_PUBLIC_API_URL=http://localhost:8000
└── components.json · eslint.config.mjs · jsconfig.json · next.config.mjs · package.json
```

**Linguaggio:** JavaScript (`.jsx` / `.js`).

**`next.config.mjs`:** `cacheComponents` è attivo. Cambiando pagina, Next.js nasconde quella precedente invece di eliminarla:
tornando indietro si ritrova com'era (es. il giorno scelto nella pianificazione), con i dati ricaricati dal backend.

**Timeline:** costruita a mano, senza librerie di calendario. Ogni riga è un `div` con `position: relative`;
ogni turno è un `div` con `position: absolute` e `left`/`width` in percentuale, calcolati da `lib/timeline.js`
sull'asse 06:00 → 02:00 del giorno dopo (20 ore, costanti `ORA_INIZIO_ASSE` e `ORA_FINE_ASSE`).
Un turno compare nel giorno in cui inizia, anche se finisce dopo mezzanotte. Se esce dall'asse la barra si ferma al bordo
con un simbolo e l'orario scritto resta quello vero: "→" se finisce dopo le 02:00, "←" se inizia prima delle 06:00.
Una barra con "←" è larga almeno 2 ore, così anche un turno 01:00–05:00, tutto fuori dall'asse, si vede.
Turni contemporanei nella stessa riga (es. due "Da assegnare") vanno su corsie diverse, una sotto l'altra.
Le righe di copertura usano i problemi `COPERTURA_INSUFFICIENTE`, che il backend ha già unito in fasce; da `copertura`
si ricava solo quali competenze hanno un fabbisogno quel giorno. Le fasce seguono le stesse regole delle barre.
Le ore residue e la copertura arrivano già calcolate dal backend (`riepilogo_ore`, `copertura`): il frontend
le mostra soltanto. Unico calcolo lato client: nel form, `residuo − durata del turno` per il suggerimento di US-08.

### Flusso tipico: salvare un turno

```
FormTurno  →  services/turni.creaTurno(dati)  →  lib/api.js  POST /turni
   ├─ 201 → ricarica GET /settimane/{data} → chiude il pannello → toast "Turno salvato" (+ avvisi)
   └─ ErroreApi codice TURNO_NON_VALIDO → errore.messaggio nel form (contiene già tutti i problemi); i dati restano
```

## Autenticazione

- `services/autenticazione.js` chiama `POST /login`; `AuthContext` salva `access_token` in `localStorage` e tiene l'utente nello stato.
- `lib/api.js` aggiunge `Authorization: Bearer <token>` a ogni richiesta.
- All'avvio `AuthContext` legge il token e chiama `GET /me`; se fallisce, logout.
- `ProteggiPagina` riceve il ruolo richiesto: non autenticato → `/login`; ruolo sbagliato → messaggio "Non hai i permessi per questa pagina".

## Tema chiaro/scuro

- **Variabili:** `app/globals.css`. Ogni colore ha il valore chiaro in `:root` e quello scuro in `.dark`;
  il blocco `@theme inline` le trasforma in classi Tailwind (`--avviso` → `bg-avviso`).
- **Provider:** `ThemeProvider` di `next-themes` in `app/layout.jsx`. Mette o toglie la classe `dark` su `<html>`
  e salva la scelta in `localStorage` (chiave `theme`); senza una scelta salvata segue il sistema operativo.
- **Pulsante:** `components/PulsanteTema.jsx`, dentro la `Navbar`. In `/login` la Navbar non c'è: il tema si applica, ma non si cambia.

## Gestione degli errori

- `lib/api.js` è l'**unico** punto in cui si chiama `fetch`. Se la risposta non è ok, legge il JSON e
  lancia un `ErroreApi` con `status`, `codice`, `messaggio`, `dettagli`.
- Se il backend non risponde (server spento), `lib/api.js` lancia un `ErroreApi` con codice
  `SERVER_NON_RAGGIUNGIBILE` e messaggio "Impossibile contattare il server. È avviato?".
- `401` → logout automatico e redirect a `/login`.
- I componenti mostrano **sempre** `errore.messaggio` all'utente (componente `MessaggioErrore`),
  e usano `errore.codice` solo per decidere cosa fare (es. `AVVISI_DA_CONFERMARE` → apri la conferma).
- Nessun `alert()`: errori in un riquadro nel form o nella pagina; esiti in un toast (shadcn `sonner`).
