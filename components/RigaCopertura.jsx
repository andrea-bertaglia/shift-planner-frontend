// components/RigaCopertura.jsx · copertura di una competenza in un giorno: le fasce sotto il minimo (US-11).
// `problemi` = avvisi COPERTURA_INSUFFICIENTE di quel giorno e di quella competenza, uno per fascia:
// gli slot da 30 minuti li ha già uniti il backend. Nessun problema = competenza coperta.
import { ArrowLeft, CircleCheck, TriangleAlert } from 'lucide-react';
import RigaAsse from '@/components/RigaAsse';
import { barraDellaFascia, dividiInCorsie, idElemento, stileBarra } from '@/lib/timeline';

export default function RigaCopertura({ competenza, problemi }) {
  return (
    <RigaAsse intestazione={<Intestazione competenza={competenza} coperta={problemi.length === 0} />}>
      {dividiInCorsie(problemi.map(barraDellaFascia)).map((corsia, indice) => (
        <div key={indice} className="relative h-12">
          {corsia.map((barra) => (
            <FasciaScoperta key={barra.problema.dettagli.inizio} barra={barra} competenza={competenza} />
          ))}
        </div>
      ))}
    </RigaAsse>
  );
}

function Intestazione({ competenza, coperta }) {
  const Icona = coperta ? CircleCheck : TriangleAlert;

  return (
    <>
      <div className="truncate" title={competenza.nome}>
        <span className="hidden text-muted-foreground sm:inline">Copertura</span> {competenza.nome}
      </div>
      <span
        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium ${
          coperta ? 'bg-ok text-ok-foreground' : 'bg-avviso text-avviso-foreground'
        }`}
      >
        <Icona className="size-3.5 shrink-0" aria-hidden />
        {coperta ? 'Coperta' : 'Sotto minimo'}
      </span>
    </>
  );
}

function FasciaScoperta({ barra, competenza }) {
  const { problema, iniziaPrima } = barra;
  const { inizio, fine, presenti, minimo } = problema.dettagli;

  return (
    <div
      id={idElemento(problema)}
      tabIndex={-1} // non si raggiunge con Tab, ma può ricevere il focus dal pannello avvisi
      title={problema.messaggio}
      className="absolute inset-y-1 overflow-hidden rounded-md border border-avviso-foreground bg-avviso py-0.5 text-center text-xs text-avviso-foreground outline-none focus:ring-3 focus:ring-foreground"
      style={stileBarra(barra)}
    >
      <span className="block truncate">
        {inizio}–{fine}
      </span>
      {/* Se la fascia è stretta si accorcia il nome, mai i numeri. */}
      <span className="flex justify-center font-medium">
        {iniziaPrima && <ArrowLeft className="size-3.5 shrink-0" aria-label="Inizia prima delle 06:00" />}
        <span className="truncate">{competenza.nome}&nbsp;</span>
        <span className="shrink-0">
          {presenti}/{minimo}
        </span>
      </span>
    </div>
  );
}
