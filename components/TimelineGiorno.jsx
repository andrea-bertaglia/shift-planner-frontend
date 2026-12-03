// components/TimelineGiorno.jsx · i turni di un giorno: asse orario, una riga per dipendente e "Da assegnare".
// data = "2026-12-07"; competenzaId = null mostra tutti i dipendenti.
// onApriTurno(turno) viene chiamata al clic su una barra.
import RigaAsse from '@/components/RigaAsse';
import RigaTimeline from '@/components/RigaTimeline';
import StatoDipendente from '@/components/StatoDipendente';
import { inOraItaliana } from '@/lib/date';
import { percentuale, TACCHE } from '@/lib/timeline';

export default function TimelineGiorno({ data, settimana, dipendenti, competenzaId, onApriTurno }) {
  const { turni, problemi, riepilogo_ore } = settimana;
  // Un turno compare solo nel giorno in cui inizia, anche se finisce dopo mezzanotte.
  const turniDelGiorno = turni.filter((turno) => inOraItaliana(turno.inizio).data === data);

  // riepilogo_ore contiene i dipendenti attivi più i disattivati che hanno ancora turni nella settimana.
  const righe = riepilogo_ore.map((ore) => ({
    ore,
    dipendente: dipendenti.find((dipendente) => dipendente.id === ore.dipendente_id),
    turni: turniDelGiorno.filter((turno) => turno.dipendente?.id === ore.dipendente_id),
  }));

  // Filtro: chi ha la competenza, più chi quel giorno ha comunque un turno in quella competenza.
  const righeVisibili = righe.filter(
    (riga) =>
      competenzaId === null ||
      riga.dipendente?.competenze.some((competenza) => competenza.id === competenzaId) ||
      riga.turni.some((turno) => turno.competenza.id === competenzaId),
  );

  return (
    <div className="overflow-x-auto rounded-lg border">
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
