// components/TimelineGiorno.jsx · i turni di un giorno: asse orario, una riga per dipendente, "Da assegnare" e copertura.
// data = "2026-12-07"; competenzaId = null mostra tutti i dipendenti.
// onApriTurno(turno) viene chiamata al clic su una barra.
// problemaAperto = il problema cliccato nel pannello avvisi (o null): il suo turno si vede anche con il filtro attivo.
import RigaAsse from '@/components/RigaAsse';
import RigaCopertura from '@/components/RigaCopertura';
import RigaTimeline from '@/components/RigaTimeline';
import StatoDipendente from '@/components/StatoDipendente';
import { inOraItaliana } from '@/lib/date';
import { creaRighe, rispettaFiltro } from '@/lib/righe';
import { percentuale, TACCHE } from '@/lib/timeline';

export default function TimelineGiorno({
  data,
  settimana,
  dipendenti,
  competenzaId,
  problemaAperto,
  onApriTurno,
}) {
  const { turni, problemi, riepilogo_ore, copertura } = settimana;

  // Un turno compare solo nel giorno in cui inizia, anche se finisce dopo mezzanotte.
  const turniDelGiorno = turni.filter((turno) => inOraItaliana(turno.inizio).data === data);

  // Il turno aperto dal pannello avvisi si vede sempre, qualunque sia il filtro.
  const righeVisibili = creaRighe(riepilogo_ore, dipendenti, turniDelGiorno).filter(
    (riga) =>
      rispettaFiltro(riga, competenzaId) || riga.turni.some((turno) => turno.id === problemaAperto?.turno_id),
  );

  // Le competenze con un fabbisogno in questo giorno. `copertura` ha una riga ogni 30 minuti:
  // la Map tiene una sola competenza per id.
  const slotDelGiorno = copertura.filter((slot) => slot.data === data);
  const competenzeRichieste = [...new Map(slotDelGiorno.map((slot) => [slot.competenza.id, slot.competenza])).values()];
  const fasceScoperte = problemi.filter(
    (problema) => problema.codice === 'COPERTURA_INSUFFICIENTE' && problema.dettagli.data === data,
  );

  return (
    // scroll-pl: portando in vista una barra, lascia libero lo spazio coperto dall'intestazione "sticky".
    <div className="scroll-pl-36 overflow-x-auto rounded-lg border sm:scroll-pl-52">
      <div className="min-w-270">
        <RigaAsse intestazione="Dipendente">
          {TACCHE.map((ora) => (
            <span
              key={ora}
              className="absolute top-1 -translate-x-1/2 bg-background text-xs text-muted-foreground"
              style={{ left: `${percentuale(ora)}%` }}
            >
              {String(ora % 24).padStart(2, '0')}:00
            </span>
          ))}
        </RigaAsse>

        {righeVisibili.map(({ ore, dipendente, turni }) => (
          <RigaTimeline
            key={ore.dipendente_id}
            intestazione={<IntestazioneDipendente ore={ore} attivo={dipendente?.attivo ?? true} />}
            turni={turni}
            problemi={problemi}
            onApriTurno={onApriTurno}
          />
        ))}

        <RigaTimeline
          intestazione={<span className="font-medium">Da assegnare</span>}
          turni={turniDelGiorno.filter((turno) => !turno.dipendente)}
          problemi={problemi}
          onApriTurno={onApriTurno}
        />

        {competenzeRichieste.map((competenza) => (
          <RigaCopertura
            key={competenza.id}
            competenza={competenza}
            problemi={fasceScoperte.filter((problema) => problema.dettagli.competenza_id === competenza.id)}
          />
        ))}
      </div>
    </div>
  );
}

function IntestazioneDipendente({ ore, attivo }) {
  const residuo = ore.monte_ore - ore.ore_pianificate;

  return (
    <>
      <div className="truncate" title={ore.nome_completo}>
        <span className="text-muted-foreground">{ore.matricola}</span> {ore.nome_completo}
      </div>
      <span
        className={`rounded-md text-xs ${
          residuo < 0 ? 'bg-avviso px-1.5 py-0.5 font-medium text-avviso-foreground' : 'text-muted-foreground'
        }`}
      >
        Residuo {residuo.toLocaleString('it-IT')} h
      </span>{' '}
      {!attivo && <StatoDipendente attivo={false} />}
    </>
  );
}
