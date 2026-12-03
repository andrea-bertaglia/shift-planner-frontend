// components/PannelloAvvisi.jsx · tutti i problemi della settimana, calcolati dal backend (US-09).
// onApri(problema) viene chiamata al clic su un problema che ha un punto preciso nella timeline.
import { CircleCheck, OctagonX, TriangleAlert } from 'lucide-react';

// Ogni gravità ha icona, testo e colore: si capisce anche senza distinguere i colori.
const GRAVITA = {
  bloccante: { Icona: OctagonX, testo: 'Bloccante', colore: 'bg-errore text-errore-foreground' },
  avviso: { Icona: TriangleAlert, testo: 'Avviso', colore: 'bg-avviso text-avviso-foreground' },
};

export default function PannelloAvvisi({ problemi, onApri }) {
  return (
    <section className="rounded-lg border text-sm">
      <h2 className="px-3 py-2 font-medium">Avvisi della settimana ({problemi.length})</h2>
      {problemi.length === 0 ? (
        <p className="flex items-center gap-2 border-t px-3 py-2 text-ok-foreground">
          <CircleCheck className="size-4 shrink-0" aria-hidden />
          Nessun problema in questa settimana.
        </p>
      ) : (
        // Una settimana appena creata può avere decine di avvisi: l'elenco scorre senza allungare la pagina.
        <ul className="max-h-56 overflow-y-auto border-t">
          {problemi.map((problema, indice) => (
            <li key={indice} className="border-b last:border-b-0">
              {siPuoAprire(problema) ? (
                <button
                  type="button"
                  onClick={() => onApri(problema)}
                  className="w-full cursor-pointer px-3 py-2 text-left underline-offset-4 outline-none hover:bg-muted hover:underline focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <Problema problema={problema} />
                </button>
              ) : (
                <div className="px-3 py-2">
                  <Problema problema={problema} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Un turno e una fascia scoperta stanno in un giorno preciso; il monte ore riguarda tutta la settimana.
function siPuoAprire(problema) {
  return problema.turno_id !== null || problema.codice === 'COPERTURA_INSUFFICIENTE';
}

function Problema({ problema }) {
  const { Icona, testo, colore } = GRAVITA[problema.gravita];

  return (
    <span className="flex items-start gap-2">
      <span className={`flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium ${colore}`}>
        <Icona className="size-3.5" aria-hidden />
        {testo}
      </span>
      <span>{problema.messaggio}</span>
    </span>
  );
}
