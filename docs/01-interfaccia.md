# 01 · Interfaccia — Shift Planner (frontend)

> Le **specifiche funzionali** (glossario, permessi, user story con criteri di accettazione) sono nella repository
> backend: [`docs/01-specifiche.md`](https://github.com/andrea-bertaglia/shift-planner-backend/blob/main/docs/01-specifiche.md). Questo documento descrive come il frontend le realizza.
> Il contratto delle API è in [`docs/03-api.md`](https://github.com/andrea-bertaglia/shift-planner-backend/blob/main/docs/03-api.md).

## Obiettivo

Interfaccia web di Shift Planner: il **responsabile** pianifica i turni giorno per giorno su una timeline e li
controlla in una vista settimanale; il **dipendente** consulta i propri turni pubblicati. Tutte le regole
(conflitti, indisponibilità, monte ore, copertura) sono calcolate dal backend: il frontend le mostra.

## Pagine

| Pagina | Chi | Contenuto | User story |
|---|---|---|---|
| `/login` | tutti | Form email + password | US-01 |
| `/pianificazione` | responsabile | Selettore settimana, schede Lun … Dom + "Settimana"; nella scheda di un giorno la timeline; nella scheda "Settimana" la tabella d'insieme; form turno in un pannello laterale; pannello avvisi; pulsante pubblica | US-07 … US-13 |
| `/dipendenti` | responsabile | Tabella dipendenti con filtro attivi/inattivi + pulsante "Nuovo" | US-02, US-03 |
| `/dipendenti/[id]` | responsabile | Dati anagrafici, competenze, indisponibilità del dipendente | US-03, US-05 |
| `/competenze` | responsabile | Elenco competenze modificabile | US-04 |
| `/fabbisogno` | responsabile | Elenco del fabbisogno giorno per giorno, modificabile | US-06 |
| `/miei-turni` | dipendente | Elenco turni pubblicati per giorno, leggibile da telefono | US-14 |

`/` reindirizza a `/pianificazione` (responsabile), `/miei-turni` (dipendente) o `/login` (non autenticato). Un indirizzo che non esiste mostra "Pagina non trovata".

## Pianificazione: timeline del giorno (vista di lavoro)

- Asse orario orizzontale dalle 06:00 alle 02:00 del giorno dopo, con tacche ogni ora.
- Una riga per dipendente attivo: a sinistra matricola, nome e **ore residue della settimana**
  (`monte_ore − ore_pianificate`, da `riepilogo_ore` del backend), evidenziate se negative.
- I turni sono barre posizionate sull'asse con orario e competenza, colorate per competenza; se il turno ha avvisi
  la barra ha il bordo evidenziato e un simbolo ⚠ (non solo il colore).
- Riga "Da assegnare" per i turni senza dipendente.
- Un dipendente disattivato resta visibile, con l'etichetta "Inattivo", nelle settimane in cui ha ancora turni.
- In fondo, una riga di copertura per ogni competenza con fabbisogno: le fasce sotto il minimo sono
  evidenziate con orario e indicazione "presenti/minimo" (es. "Cucina 1/2"); se non ce ne sono la riga dice "Coperta".
  Il filtro per competenza non le nasconde.
- Filtro per competenza (chi la possiede o quel giorno ha un turno di quella competenza; "Da assegnare" resta sempre visibile); clic su una barra → form del turno; pulsante "Nuovo turno" → form con il giorno già impostato.

## Pianificazione: pannello avvisi

Sopra la timeline, con tutti i problemi della settimana (icona, testo e colore per gravità). Cliccandone uno:

- **riguarda un turno** → si apre il giorno in cui il turno inizia e la sua barra viene evidenziata, anche se il filtro
  per competenza la nasconderebbe;
- **copertura insufficiente** → si apre il giorno e viene evidenziata la fascia scoperta;
- **monte ore superato** → non è cliccabile: riguarda tutta la settimana.

## Pianificazione: vista settimanale (riepilogo)

- Tabella: righe = dipendenti (+ "Da assegnare"), colonne = giorni, celle con i turni ("09–14 Cassa"), colorati se hanno avvisi.
- Ultima colonna: ore pianificate / monte ore, evidenziate se superate. Sotto ogni giorno: numero di fasce scoperte.
- Stesse righe della timeline: dipendenti attivi, più quelli disattivati che hanno ancora turni nella settimana.
- Clic sull'intestazione di un giorno → timeline di quel giorno; clic su un turno → form.
- "Nuovo turno" apre il form sul lunedì (il giorno si cambia nel form); dopo il salvataggio si resta nella tabella.
- Il filtro per competenza vale anche qui: chi la possiede o in settimana ha un turno di quella competenza.
- Clic su un avviso → si passa alla timeline del giorno, come dalle altre schede.

## Form del turno

Campi: giorno, ora inizio, ora fine, competenza, dipendente (facoltativo). Scelto il dipendente, il form mostra le
ore residue e, se la durata del turno le supera, il suggerimento "Mario Rossi ha 3 h residue, questo turno è di 4 h".
Se l'ora di fine è minore di quella di inizio il turno finisce il giorno dopo (22:00 → 02:00): il form lo scrive, insieme alla durata.
Si possono scegliere solo i dipendenti attivi; se il turno è già assegnato a uno disattivato, il form lo mostra come "(inattivo)".
Gli errori bloccanti restituiti dal backend compaiono nel form; gli avvisi in un toast e nel pannello avvisi.
Durante il salvataggio il pannello non si chiude, nemmeno con Esc: la richiesta è già partita.

## Pubblicazione

Pulsante "Pubblica": se il backend risponde `AVVISI_DA_CONFERMARE` si apre una finestra di conferma con l'elenco
degli avvisi; confermando si rimanda la richiesta con `conferma_avvisi: true`. Lo stato della settimana
("Bozza" / "Pubblicata il …") è sempre visibile in alto.

- Con problemi bloccanti il pulsante è disabilitato e sotto c'è scritto il motivo. Se compaiono dopo il caricamento della
  pagina, il backend risponde `SETTIMANA_CON_ERRORI`: il messaggio va in un toast e la settimana si ricarica.
- Una settimana pubblicata resta modificabile: una riga dice quanti turni sono stati aggiunti o modificati dopo la
  pubblicazione (quelli eliminati non si contano). "Pubblica di nuovo" aggiorna data e ora e azzera il conteggio.

## I miei turni

Turni pubblicati del dipendente collegato, dal lunedì della settimana in corso, raggruppati per giorno. Il giorno di oggi ha l'etichetta "Oggi".

- Un turno che supera la mezzanotte sta nel giorno in cui inizia, con la scritta "Finisce il giorno dopo (giovedì 04/03)".
- Un turno modificato dopo la pubblicazione ha l'etichetta "Modificato il 03/12/2026 alle 16:17".

## Demo finale (scaletta)

Prima della demo la settimana in corso deve contenere i turni di prova, in bozza. Se non è così, rilanciare `python seed.py`
nel backend (cancella tutti i dati e li ricrea).

1. Login come responsabile (`responsabile@demo.it`).
2. Aprire la settimana di demo (già popolata dal seed) sulla timeline del lunedì.
3. Creare un turno valido → salvato, residuo ore aggiornato.
4. Creare un turno sovrapposto → errore bloccante "parlante".
5. Assegnare un turno in una fascia di indisponibilità → salvato con avviso.
6. Mostrare una fascia sotto fabbisogno nella riga di copertura.
7. Passare alla vista settimanale.
8. Pubblicare (conferma avvisi) → login come dipendente → "I miei turni".
