'use client';

// /pianificazione · solo responsabile: i turni di un giorno (timeline) o di tutta la settimana (tabella), con avvisi, copertura e pubblicazione (US-07 … US-13).
import { useEffect, useState } from 'react';
import Campo from '@/components/Campo';
import FormTurno from '@/components/FormTurno';
import MessaggioErrore from '@/components/MessaggioErrore';
import PannelloAvvisi from '@/components/PannelloAvvisi';
import ProteggiPagina from '@/components/ProteggiPagina';
import PubblicaSettimana from '@/components/PubblicaSettimana';
import SelettoreSettimana from '@/components/SelettoreSettimana';
import TabellaSettimana from '@/components/TabellaSettimana';
import TimelineGiorno from '@/components/TimelineGiorno';
import { Button } from '@/components/ui/button';
import { aggiungiGiorni, inOraItaliana, lunediCorrente, numeroGiorno } from '@/lib/date';
import { idElemento } from '@/lib/timeline';
import { useDati } from '@/lib/useDati';
import { elencoCompetenze } from '@/services/competenze';
import { elencoDipendenti } from '@/services/dipendenti';
import { creaSettimana, dettaglioSettimana } from '@/services/settimane';

export default function PaginaPianificazione() {
  return (
    <ProteggiPagina ruolo="responsabile">
      <Pianificazione />
    </ProteggiPagina>
  );
}

function Pianificazione() {
  const [lunedi, setLunedi] = useState(lunediCorrente);
  const [giorno, setGiorno] = useState(0); // 0 = lunedì … 6 = domenica, null = scheda "Settimana"
  const [competenzaId, setCompetenzaId] = useState(null); // filtro delle righe: null = tutte

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold">Pianificazione</h1>
      <SelettoreSettimana lunedi={lunedi} giorno={giorno} onCambiaLunedi={setLunedi} onCambiaGiorno={setGiorno} />
      {/* Cambiando key, React butta via il componente e ne crea uno nuovo per l'altra settimana:
          una risposta in ritardo arriva al componente vecchio e non può sovrascrivere quella giusta. */}
      <Settimana
        key={lunedi}
        lunedi={lunedi}
        giorno={giorno}
        competenzaId={competenzaId}
        onCambiaGiorno={setGiorno}
        onCambiaCompetenza={setCompetenzaId}
      />
    </main>
  );
}

// Le tre richieste partono insieme; Promise.all aspetta che siano arrivate tutte.
async function caricaPianificazione(lunedi) {
  const [settimana, dipendenti, competenze] = await Promise.all([
    dettaglioSettimana(lunedi),
    elencoDipendenti(),
    elencoCompetenze(),
  ]);
  return { settimana, dipendenti, competenze };
}

function Settimana({ lunedi, giorno, competenzaId, onCambiaGiorno, onCambiaCompetenza }) {
  const { dati, errore, ricarica } = useDati(caricaPianificazione, lunedi);
  // Quale form è aperto: null = nessuno, 'nuovo' = creazione, un turno = modifica di quel turno.
  const [formAperto, setFormAperto] = useState(null);
  // L'ultimo problema cliccato nel pannello avvisi.
  const [problemaAperto, setProblemaAperto] = useState(null);

  // useEffect parte dopo che React ha disegnato il giorno giusto: solo allora la barra esiste nella pagina.
  // Il focus fa da evidenziazione (classi focus:ring…) e permette di aprire subito il turno con Invio.
  // Sta qui e non in TimelineGiorno, che a ogni ritorno dalla scheda "Settimana" rinasce: lo ripeterebbe senza un clic.
  useEffect(() => {
    if (!problemaAperto) return;
    const elemento = document.getElementById(idElemento(problemaAperto));
    elemento?.scrollIntoView({ block: 'center', inline: 'start' });
    elemento?.focus({ preventScroll: true });
  }, [problemaAperto]);

  if (errore?.codice === 'SETTIMANA_NON_TROVATA') {
    return <SettimanaMancante lunedi={lunedi} messaggio={errore.messaggio} onCreata={ricarica} />;
  }
  if (errore && !dati) return <MessaggioErrore errore={errore} />;
  if (!dati) return <p className="text-muted-foreground">Caricamento…</p>;

  const opzioni = dati.competenze.map((competenza) => ({ valore: competenza.id, testo: competenza.nome }));
  // Il giorno della timeline, già impostato in un turno nuovo. Dalla scheda "Settimana" si parte dal lunedì.
  const data = aggiungiGiorni(lunedi, giorno ?? 0);

  function apriProblema(problema) {
    const turno = dati.settimana.turni.find((turno) => turno.id === problema.turno_id);
    // Un turno sta nel giorno in cui inizia; una fascia scoperta ha la sua data nei dettagli.
    onCambiaGiorno(numeroGiorno(turno ? inOraItaliana(turno.inizio).data : problema.dettagli.data));
    // La copia { ...problema } è un oggetto nuovo: così anche un secondo clic sullo stesso avviso ha effetto.
    setProblemaAperto({ ...problema });
  }

  function cambiaFiltro(evento) {
    setProblemaAperto(null); // da qui in poi decide solo il filtro
    onCambiaCompetenza(evento.target.value ? Number(evento.target.value) : null);
  }

  return (
    <>
      {/* Se fallisce solo l'aggiornamento dopo un salvataggio, i turni restano visibili sotto l'errore. */}
      <MessaggioErrore errore={errore} />
      <PubblicaSettimana settimana={dati.settimana} onAggiorna={ricarica} />
      <PannelloAvvisi problemi={dati.settimana.problemi} onApri={apriProblema} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="w-48">
          <Campo
            etichetta="Filtra per competenza"
            opzioni={[{ valore: '', testo: 'Tutte' }, ...opzioni]}
            value={competenzaId ?? ''}
            onChange={cambiaFiltro}
          />
        </div>
        <Button onClick={() => setFormAperto('nuovo')}>Nuovo turno</Button>
      </div>
      {giorno === null ? (
        <TabellaSettimana
          settimana={dati.settimana}
          dipendenti={dati.dipendenti}
          competenzaId={competenzaId}
          onApriGiorno={onCambiaGiorno}
          onApriTurno={setFormAperto}
        />
      ) : (
        <TimelineGiorno
          data={data}
          settimana={dati.settimana}
          dipendenti={dati.dipendenti}
          competenzaId={competenzaId}
          problemaAperto={problemaAperto}
          onApriTurno={setFormAperto}
        />
      )}
      {formAperto && (
        <FormTurno
          turno={formAperto === 'nuovo' ? null : formAperto}
          data={data}
          settimana={dati.settimana}
          dipendenti={dati.dipendenti}
          competenze={dati.competenze}
          onSalvato={ricarica}
          onChiudi={() => setFormAperto(null)}
        />
      )}
    </>
  );
}

function SettimanaMancante({ lunedi, messaggio, onCreata }) {
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState(null);

  async function crea() {
    setInvio(true);
    setErrore(null);
    try {
      await creaSettimana(lunedi);
      await onCreata();
    } catch (err) {
      setErrore(err);
    }
    setInvio(false);
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <p>{messaggio}</p>
      <MessaggioErrore errore={errore} />
      <Button onClick={crea} disabled={invio}>
        Crea settimana
      </Button>
    </div>
  );
}
