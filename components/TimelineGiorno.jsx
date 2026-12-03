// components/TimelineGiorno.jsx · i turni di un giorno: asse orario, una riga per dipendente, "Da assegnare" e copertura.
// data = "2026-12-07"; competenzaId = null mostra tutti i dipendenti.
// onApriTurno(turno) viene chiamata al clic su una barra.
// problemaAperto = il problema cliccato nel pannello avvisi (o null): il suo turno o la sua fascia va evidenziato.
import { useEffect } from 'react';
import RigaAsse from '@/components/RigaAsse';
import RigaCopertura from '@/components/RigaCopertura';
import RigaTimeline from '@/components/RigaTimeline';
import StatoDipendente from '@/components/StatoDipendente';
import { inOraItaliana } from '@/lib/date';
import { idElemento, percentuale, TACCHE } from '@/lib/timeline';

export default function TimelineGiorno({
  data,
  settimana,
  dipendenti,
  competenzaId,
  problemaAperto,
  onApriTurno,
}) {
  const { turni, problemi, riepilogo_ore, copertura } = settimana;

  // useEffect parte dopo che React ha disegnato il giorno giusto: solo allora la barra esiste nella pagina.
  // Il focus fa da evidenziazione (classi focus:ring…) e permette di aprire subito il turno con Invio.
  useEffect(() => {
    if (!problemaAperto) return;
    const elemento = document.getElementById(idElemento(problemaAperto));
    elemento?.scrollIntoView({ block: 'center', inline: 'start' });
    elemento?.focus({ preventScroll: true });
  }, [problemaAperto]);

  // Un turno compare solo nel giorno in cui inizia, anche se finisce dopo mezzanotte.
  const turniDelGiorno = turni.filter((turno) => inOraItaliana(turno.inizio).data === data);

  // riepilogo_ore contiene i dipendenti attivi più i disattivati che hanno ancora turni nella settimana.
  const righe = riepilogo_ore.map((ore) => ({
    ore,
    dipendente: dipendenti.find((dipendente) => dipendente.id === ore.dipendente_id),
    turni: turniDelGiorno.filter((turno) => turno.dipendente?.id === ore.dipendente_id),
  }));

  // Filtro: chi ha la competenza, più chi quel giorno ha comunque un turno in quella competenza.
  // Il turno aperto dal pannello avvisi si vede sempre, qualunque sia il filtro.
  const righeVisibili = righe.filter(
    (riga) =>
      competenzaId === null ||
      riga.dipendente?.competenze.some((competenza) => competenza.id === competenzaId) ||
      riga.turni.some((turno) => turno.competenza.id === competenzaId || turno.id === problemaAperto?.turno_id),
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
