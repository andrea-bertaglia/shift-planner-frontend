# 05 · Decisioni del frontend

> Formato: decisione · motivazione · alternativa scartata.
> Decisioni del backend e comuni: [`docs/09-decisioni.md`](https://github.com/andrea-bertaglia/shift-planner-backend/blob/main/docs/09-decisioni.md).

<a id="d01"></a>
**D01 · Next.js usato "in modo semplice"**
Pagine client (`'use client'`) che chiamano FastAPI con `fetch`. Il backend FastAPI contiene già tutta la logica, quindi a Next serve solo il rendering lato client.
Scartato: React + Vite (routing e struttura da configurare a mano); logica lato server di Next (concetti in più, nessun beneficio qui).

<a id="d12"></a>
**D12 · Timeline giornaliera come vista di lavoro, tabella settimanale come riepilogo**
Il responsabile pianifica un giorno alla volta: sulla timeline sovrapposizioni, buchi di copertura e ore residue
si vedono subito. A fine lavoro passa alla tabella dipendenti × giorni per controllare la settimana intera.
Entrambe costruite a mano con Tailwind. Scartato: calendario verticale stile Google Calendar (illeggibile con
20 persone), librerie di calendario (la vista per persona di FullCalendar è a pagamento, poco controllo sul layout).

<a id="d13"></a>
**D13 · Token JWT in localStorage, scadenza 8 ore**
Soluzione semplice, adeguata al contesto. Limite noto: uno script malevolo nella pagina potrebbe leggerlo;
in produzione si userebbe un cookie `HttpOnly`. Scartato per ora: cookie (CORS e CSRF più complessi).

<a id="d16"></a>
**D16 · Due repository: `shift-planner-backend` e `shift-planner-frontend`**
Ognuna ha la propria documentazione e rimanda all'altra. Il contratto delle API sta nel backend; il frontend lo consuma.

<a id="d20"></a>
**D20 · Tema chiaro/scuro con `next-themes`**
È la soluzione indicata da shadcn/ui per Next.js: mette la classe `dark` su `<html>`, ricorda la scelta in `localStorage`,
al primo accesso segue il sistema operativo e applica il tema prima che la pagina venga disegnata (nessun "lampo").
I colori stanno tutti in `globals.css`, con un valore chiaro e uno scuro per ogni variabile.
Scartato: gestione a mano con uno script nostro (più codice delicato da scrivere e spiegare); solo `prefers-color-scheme`
in CSS (l'utente non potrebbe scegliere).

Colori delle competenze (T19): sei colori generici assegnati in base all'`id`, perché le competenze le crea il responsabile.
Rinominare una competenza non ne cambia il colore; oltre sei i colori si ripetono, ma il nome è sempre scritto sulla barra.
Scartato: una variabile per nome (`cassa`, `cucina`, `sala`), che lascerebbe senza colore le competenze nuove o rinominate.

<a id="d21"></a>
**D21 · Toast con `sonner`**
È il componente indicato da shadcn/ui per i messaggi brevi ("Turno salvato"): si chiama `toast(...)` da qualunque punto
e il messaggio resta visibile anche dopo la chiusura del pannello. Segue il tema scelto con `next-themes`.
Scartato: toast scritti a mano (coda, tempi e accessibilità da gestire).
