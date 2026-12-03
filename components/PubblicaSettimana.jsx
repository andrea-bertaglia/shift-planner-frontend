'use client';

// components/PubblicaSettimana.jsx · stato della settimana (Bozza / Pubblicata il …) e pulsante per pubblicarla (US-13).
// settimana = risposta di GET /settimane/{data}; onAggiorna la ricarica.
import { useState } from 'react';
import { toast } from 'sonner';
import MessaggioErrore from '@/components/MessaggioErrore';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { formattaData, inOraItaliana } from '@/lib/date';
import { pubblicaSettimana } from '@/services/settimane';

export default function PubblicaSettimana({ settimana, onAggiorna }) {
  const { data_inizio, stato, pubblicata_il } = settimana.settimana;
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState(null);
  const [finestraAperta, setFinestraAperta] = useState(false);
  // La risposta AVVISI_DA_CONFERMARE del backend: il messaggio e l'elenco da mostrare nella finestra.
  const [richiestaConferma, setRichiestaConferma] = useState(null);

  const pubblicata = stato === 'pubblicata';
  const bloccanti = settimana.problemi.filter((problema) => problema.gravita === 'bloccante').length;
  const modificati = settimana.turni.filter((turno) => turno.modificato_dopo_pubblicazione).length;

  // Il primo tentativo parte senza conferma: è il backend a dire se ci sono avvisi da confermare.
  async function pubblica(confermaAvvisi) {
    setInvio(true);
    setErrore(null);
    try {
      await pubblicaSettimana(data_inizio, confermaAvvisi);
      await onAggiorna();
      setFinestraAperta(false);
      toast.success(`Settimana del ${formattaData(data_inizio)} pubblicata`);
    } catch (err) {
      if (err.codice === 'AVVISI_DA_CONFERMARE') {
        setRichiestaConferma(err);
        setFinestraAperta(true);
      } else if (err.codice === 'SETTIMANA_CON_ERRORI') {
        // I dati sono cambiati dopo il caricamento della pagina: ricaricandoli compaiono i problemi bloccanti.
        await onAggiorna();
        setFinestraAperta(false);
        toast.error(err.messaggio);
      } else {
        setErrore(err); // es. server spento: si può riprovare
      }
    }
    setInvio(false);
  }

  function chiudiFinestra() {
    if (invio) return; // la richiesta è già partita: chiudere non la annullerebbe
    setFinestraAperta(false);
    setErrore(null);
  }

  return (
    <section aria-label="Pubblicazione" className="flex flex-col gap-2 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`rounded-md px-2 py-0.5 font-medium ${pubblicata ? 'bg-ok text-ok-foreground' : 'bg-muted text-foreground'}`}
        >
          {pubblicata ? `Pubblicata il ${scriviDataOra(pubblicata_il)}` : 'Bozza'}
        </span>
        {/* focusableWhenDisabled: durante l'invio il pulsante non perde il focus, così chi usa la tastiera lo ritrova
            quando la finestra si chiude. */}
        <Button
          variant="outline"
          disabled={invio || bloccanti > 0}
          focusableWhenDisabled={invio}
          onClick={() => pubblica(false)}
        >
          {pubblicata ? 'Pubblica di nuovo' : 'Pubblica'}
        </Button>
      </div>
      {bloccanti > 0 && (
        <p className="text-errore-foreground">
          Non si può pubblicare: {bloccanti === 1 ? "c'è 1 problema bloccante" : `ci sono ${bloccanti} problemi bloccanti`}{' '}
          da correggere.
        </p>
      )}
      {modificati > 0 && (
        <p className="text-muted-foreground">
          {modificati === 1 ? '1 turno aggiunto o modificato' : `${modificati} turni aggiunti o modificati`} dopo la
          pubblicazione: i dipendenti vedono già le modifiche.
        </p>
      )}
      {/* Con la finestra aperta l'errore si legge lì dentro. */}
      {!finestraAperta && <MessaggioErrore errore={errore} />}

      <AlertDialog open={finestraAperta} onOpenChange={chiudiFinestra}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Pubblicare con avvisi?</AlertDialogTitle>
            <AlertDialogDescription>{richiestaConferma?.messaggio}</AlertDialogDescription>
          </AlertDialogHeader>
          {/* tabIndex: con Tab si arriva all'elenco e lo si scorre con le frecce. */}
          <ul
            tabIndex={0}
            aria-label="Avvisi da confermare"
            className="max-h-56 list-disc overflow-y-auto rounded-lg border py-2 pr-3 pl-7 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            {richiestaConferma?.dettagli.problemi.map((problema, indice) => (
              <li key={indice}>{problema.messaggio}</li>
            ))}
          </ul>
          <MessaggioErrore errore={errore} />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={invio}>Annulla</AlertDialogCancel>
            <Button onClick={() => pubblica(true)} disabled={invio}>
              Pubblica comunque
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

// scriviDataOra('2026-12-07T09:00:00+01:00')  →  '07/12/2026 alle 09:00'
function scriviDataOra(istante) {
  const { data, ora } = inOraItaliana(istante);
  return `${formattaData(data)}/${data.slice(0, 4)} alle ${ora}`;
}
