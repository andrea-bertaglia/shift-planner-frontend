'use client';

// /miei-turni · solo dipendente: i propri turni pubblicati, giorno per giorno (US-14).
import MessaggioErrore from '@/components/MessaggioErrore';
import ProteggiPagina from '@/components/ProteggiPagina';
import { coloreCompetenza } from '@/lib/colori';
import { formattaData, GIORNI, inOraItaliana, numeroGiorno, scriviDataOra } from '@/lib/date';
import { useDati } from '@/lib/useDati';
import { mieiTurni } from '@/services/turni';

export default function PaginaMieiTurni() {
  return (
    <ProteggiPagina ruolo="dipendente">
      <MieiTurni />
    </ProteggiPagina>
  );
}

function MieiTurni() {
  const { dati: turni, errore } = useDati(mieiTurni);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 sm:p-6">
      <h1 className="text-xl font-semibold">I miei turni</h1>

      <MessaggioErrore errore={errore} />
      {!turni && !errore && <p className="text-muted-foreground">Caricamento…</p>}
      {turni?.length === 0 && (
        <p className="text-muted-foreground">
          Nessun turno pubblicato da questa settimana in poi. Li vedrai qui quando il responsabile li pubblica.
        </p>
      )}
      {turni && <ElencoGiorni turni={turni} />}
    </main>
  );
}

// Una sezione per ogni giorno che ha almeno un turno.
function ElencoGiorni({ turni }) {
  const oggi = inOraItaliana(new Date()).data;
  // Un turno sta nel giorno in cui inizia. Set toglie le date ripetute e mantiene l'ordine.
  const date = [...new Set(turni.map((turno) => inOraItaliana(turno.inizio).data))];

  return date.map((data) => (
    <section key={data} className="flex flex-col gap-2">
      <h2 className="flex items-center gap-2 font-medium">
        {scriviGiorno(data)}
        {data === oggi && (
          <span className="rounded-md bg-primary px-2 py-0.5 text-sm text-primary-foreground">Oggi</span>
        )}
      </h2>
      <ul className="flex flex-col gap-2">
        {turni
          .filter((turno) => inOraItaliana(turno.inizio).data === data)
          .map((turno) => (
            <Turno key={turno.id} turno={turno} />
          ))}
      </ul>
    </section>
  ));
}

function Turno({ turno }) {
  const inizio = inOraItaliana(turno.inizio);
  const fine = inOraItaliana(turno.fine);

  return (
    <li className="flex flex-col items-start gap-2 rounded-lg border p-3">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <span className="text-lg font-semibold">
          {inizio.ora}–{fine.ora}
        </span>
        <span className={`rounded-md px-2 py-0.5 text-sm ${coloreCompetenza(turno.competenza.id)}`}>
          {turno.competenza.nome}
        </span>
      </div>
      {fine.data !== inizio.data && (
        <p className="text-sm text-muted-foreground">Finisce il giorno dopo ({scriviGiorno(fine.data).toLowerCase()})</p>
      )}
      {turno.modificato_dopo_pubblicazione && (
        <p className="rounded-md bg-avviso px-2 py-0.5 text-sm text-avviso-foreground">
          Modificato il {scriviDataOra(turno.aggiornato_il)}
        </p>
      )}
    </li>
  );
}

// scriviGiorno('2026-12-07')  →  'Lunedì 07/12'
function scriviGiorno(data) {
  return `${GIORNI[numeroGiorno(data)]} ${formattaData(data)}`;
}
