'use client';

// /pianificazione · solo responsabile: i turni della settimana, un giorno alla volta, con avvisi e copertura (US-07, US-08, US-09, US-11).
import { useState } from 'react';
import Campo from '@/components/Campo';
import FormTurno from '@/components/FormTurno';
import MessaggioErrore from '@/components/MessaggioErrore';
import PannelloAvvisi from '@/components/PannelloAvvisi';
import ProteggiPagina from '@/components/ProteggiPagina';
import SelettoreSettimana from '@/components/SelettoreSettimana';
import TimelineGiorno from '@/components/TimelineGiorno';
import { Button } from '@/components/ui/button';
import { aggiungiGiorni, inOraItaliana, lunediCorrente, numeroGiorno } from '@/lib/date';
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
  const [giorno, setGiorno] = useState(0); // 0 = lunedì … 6 = domenica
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

  if (errore?.codice === 'SETTIMANA_NON_TROVATA') {
    return <SettimanaMancante lunedi={lunedi} messaggio={errore.messaggio} onCreata={ricarica} />;
  }
  if (errore && !dati) return <MessaggioErrore errore={errore} />;
  if (!dati) return <p className="text-muted-foreground">Caricamento…</p>;

  const opzioni = dati.competenze.map((competenza) => ({ valore: competenza.id, testo: competenza.nome }));
  const data = aggiungiGiorni(lunedi, giorno);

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
      {/* Se fallisce solo l'aggiornamento dopo un salvataggio, la timeline resta visibile sotto l'errore. */}
      <MessaggioErrore errore={errore} />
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
      <TimelineGiorno
        data={data}
        settimana={dati.settimana}
        dipendenti={dati.dipendenti}
        competenzaId={competenzaId}
        problemaAperto={problemaAperto}
        onApriTurno={setFormAperto}
      />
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
