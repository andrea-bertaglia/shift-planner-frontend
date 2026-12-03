// components/RigaTimeline.jsx · una riga della timeline: intestazione e barre dei turni di un giorno.
// `problemi` sono quelli di tutta la settimana: ogni barra mostra solo i propri.
import { ArrowLeft, ArrowRight, TriangleAlert } from 'lucide-react';
import RigaAsse from '@/components/RigaAsse';
import { coloreCompetenza } from '@/lib/colori';
import { inOraItaliana } from '@/lib/date';
import { barraDelTurno, dividiInCorsie, stileBarra } from '@/lib/timeline';

export default function RigaTimeline({ intestazione, turni, problemi, onApriTurno }) {
  return (
    <RigaAsse intestazione={intestazione}>
      {dividiInCorsie(turni.map(barraDelTurno)).map((corsia) => (
        <div key={corsia[0].turno.id} className="relative h-12">
          {corsia.map((barra) => (
            <BarraTurno
              key={barra.turno.id}
              barra={barra}
              problemi={problemi.filter((problema) => problema.turno_id === barra.turno.id)}
              onApri={() => onApriTurno(barra.turno)}
            />
          ))}
        </div>
      ))}
    </RigaAsse>
  );
}

function BarraTurno({ barra, problemi, onApri }) {
  const { turno, iniziaPrima, finisceDopo } = barra;
  const orario = `${inOraItaliana(turno.inizio).ora}–${inOraItaliana(turno.fine).ora}`;
  const messaggi = problemi.map((problema) => problema.messaggio);
  const conAvvisi = problemi.length > 0;

  return (
    // Un <button> e non un <div>: si raggiunge con Tab e si apre con Invio, senza altro codice.
    <button
      type="button"
      id={`turno-${turno.id}`} // lo cerca il pannello avvisi (vedi idElemento in lib/timeline.js)
      onClick={onApri}
      // Passando il mouse si leggono orario, competenza e avvisi, anche se la barra è stretta.
      title={[`${orario} ${turno.competenza.nome}`, ...messaggi].join('\n')}
      className={`absolute inset-y-1 cursor-pointer overflow-hidden rounded-md px-1 py-0.5 text-left text-xs outline-none focus:z-1 focus:ring-3 focus:ring-foreground ${coloreCompetenza(turno.competenza.id)} ${
        conAvvisi ? 'border-2 border-avviso-foreground' : 'border border-current'
      }`}
      style={stileBarra(barra)}
    >
      <span className="block truncate font-medium">{orario}</span>
      <span className="flex items-center gap-1">
        {conAvvisi && <TriangleAlert className="size-3.5 shrink-0" aria-label="Con avvisi" />}
        {iniziaPrima && <ArrowLeft className="size-3.5 shrink-0" aria-label="Inizia prima delle 06:00" />}
        <span className="truncate">{turno.competenza.nome}</span>
        {finisceDopo && <ArrowRight className="ml-auto size-3.5 shrink-0" aria-label="Finisce dopo le 02:00" />}
      </span>
    </button>
  );
}
