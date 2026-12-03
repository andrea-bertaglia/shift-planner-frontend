'use client';

// /pianificazione · solo responsabile: i turni della settimana, un giorno alla volta (US-07, US-08).
import { useState } from 'react';
import Campo from '@/components/Campo';
import FormTurno from '@/components/FormTurno';
import MessaggioErrore from '@/components/MessaggioErrore';
import ProteggiPagina from '@/components/ProteggiPagina';
import SelettoreSettimana from '@/components/SelettoreSettimana';
import TimelineGiorno from '@/components/TimelineGiorno';
import { Button } from '@/components/ui/button';
import { aggiungiGiorni, lunediCorrente } from '@/lib/date';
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

function Settimana({ lunedi, giorno, competenzaId, onCambiaCompetenza }) {
  const { dati, errore, ricarica } = useDati(caricaPianificazione, lunedi);
  // Quale form è aperto: null = nessuno, 'nuovo' = creazione, un turno = modifica di quel turno.
  const [formAperto, setFormAperto] = useState(null);

  if (errore?.codice === 'SETTIMANA_NON_TROVATA') {
    return <SettimanaMancante lunedi={lunedi} messaggio={errore.messaggio} onCreata={ricarica} />;
  }
  if (errore && !dati) return <MessaggioErrore errore={errore} />;
  if (!dati) return <p className="text-muted-foreground">Caricamento…</p>;

  const opzioni = dati.competenze.map((competenza) => ({ valore: competenza.id, testo: competenza.nome }));
  const data = aggiungiGiorni(lunedi, giorno);

  return (
    <>
      {/* Se fallisce solo l'aggiornamento dopo un salvataggio, la timeline resta visibile sotto l'errore. */}
      <MessaggioErrore errore={errore} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="w-48">
          <Campo
            etichetta="Filtra per competenza"
            opzioni={[{ valore: '', testo: 'Tutte' }, ...opzioni]}
            value={competenzaId ?? ''}
            onChange={(evento) => onCambiaCompetenza(evento.target.value ? Number(evento.target.value) : null)}
          />
        </div>
        <Button onClick={() => setFormAperto('nuovo')}>Nuovo turno</Button>
      </div>
      <TimelineGiorno
        data={data}
        settimana={dati.settimana}
        dipendenti={dati.dipendenti}
        competenzaId={competenzaId}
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
