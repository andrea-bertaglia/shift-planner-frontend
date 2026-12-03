// components/TabellaSettimana.jsx · tutta la settimana in una tabella: dipendenti × giorni (US-10, US-11, US-12).
// competenzaId = null mostra tutti i dipendenti.
// onApriGiorno(numero) viene chiamata al clic sull'intestazione di un giorno, onApriTurno(turno) al clic su un turno.
import { TriangleAlert } from 'lucide-react';
import StatoDipendente from '@/components/StatoDipendente';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { aggiungiGiorni, formattaData, GIORNI, inOraItaliana, oraBreve } from '@/lib/date';
import { creaRighe, rispettaFiltro } from '@/lib/righe';

// La prima colonna è "sticky": su schermi stretti resta visibile mentre la tabella scorre di lato.
// La linea a destra è disegnata con after: perché il bordo normale di una cella non seguirebbe lo scorrimento.
const PRIMA_COLONNA =
  'sticky left-0 z-10 min-w-32 max-w-32 bg-background after:absolute after:inset-y-0 after:right-0 after:border-r after:border-border sm:min-w-40 sm:max-w-40';

export default function TabellaSettimana({ settimana, dipendenti, competenzaId, onApriGiorno, onApriTurno }) {
  const { turni, problemi, riepilogo_ore } = settimana;
  // Le date delle sette colonne: ['2026-12-07', '2026-12-08', …]
  const date = GIORNI.map((_, numero) => aggiungiGiorni(settimana.settimana.data_inizio, numero));
  const righe = creaRighe(riepilogo_ore, dipendenti, turni).filter((riga) => rispettaFiltro(riga, competenzaId));

  return (
    // scroll-pl: spostandosi con Tab, un turno non resta nascosto sotto la prima colonna.
    // *: applica la classe al figlio, cioè al contenitore che scorre (lo crea <Table>).
    <div className="overflow-hidden rounded-lg border *:scroll-pl-34 sm:*:scroll-pl-42">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className={PRIMA_COLONNA}>Dipendente</TableHead>
            {date.map((data, numero) => (
              <TableHead key={data} className="px-1">
                <Button
                  variant="ghost"
                  size="sm"
                  title={`Apri la timeline di ${GIORNI[numero].toLowerCase()}`}
                  className="px-1 underline underline-offset-4"
                  onClick={() => onApriGiorno(numero)}
                >
                  {GIORNI[numero].slice(0, 3)} {formattaData(data)}
                </Button>
              </TableHead>
            ))}
            <TableHead>Ore</TableHead>
          </TableRow>
          <TableRow>
            <TableHead className={PRIMA_COLONNA}>Fasce scoperte</TableHead>
            {date.map((data) => (
              <TableHead key={data}>
                <FasceScoperte problemi={problemi} data={data} />
              </TableHead>
            ))}
            <TableHead />
          </TableRow>
        </TableHeader>

        <TableBody>
          {righe.map(({ ore, dipendente, turni }) => (
            <TableRow key={ore.dipendente_id}>
              <TableHead scope="row" className={PRIMA_COLONNA}>
                <div className="truncate font-normal" title={ore.nome_completo}>
                  <span className="text-muted-foreground">{ore.matricola}</span> {ore.nome_completo}
                </div>
                {dipendente?.attivo === false && <StatoDipendente attivo={false} />}
              </TableHead>
              <CelleGiorni date={date} turni={turni} problemi={problemi} onApriTurno={onApriTurno} />
              <TableCell>
                <OrePianificate ore={ore} />
              </TableCell>
            </TableRow>
          ))}

          <TableRow>
            <TableHead scope="row" className={PRIMA_COLONNA}>
              Da assegnare
            </TableHead>
            <CelleGiorni
              date={date}
              turni={turni.filter((turno) => !turno.dipendente)}
              problemi={problemi}
              onApriTurno={onApriTurno}
            />
            <TableCell />
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}

// Le sette celle di una riga. Un turno sta nel giorno in cui inizia, anche se finisce dopo mezzanotte.
function CelleGiorni({ date, turni, problemi, onApriTurno }) {
  return date.map((data) => (
    <TableCell key={data} className="px-1 align-top">
      <div className="flex flex-col gap-1">
        {turni
          .filter((turno) => inOraItaliana(turno.inizio).data === data)
          .map((turno) => (
            <Turno
              key={turno.id}
              turno={turno}
              problemi={problemi.filter((problema) => problema.turno_id === turno.id)}
              onApri={() => onApriTurno(turno)}
            />
          ))}
      </div>
    </TableCell>
  ));
}

function Turno({ turno, problemi, onApri }) {
  const inizio = oraBreve(inOraItaliana(turno.inizio).ora);
  const fine = oraBreve(inOraItaliana(turno.fine).ora);
  const conAvvisi = problemi.length > 0;

  return (
    <button
      type="button"
      onClick={onApri}
      title={problemi.map((problema) => problema.messaggio).join('\n')}
      className={`flex cursor-pointer items-center gap-1 rounded-md border px-1 py-0.5 text-left text-xs outline-none focus-visible:ring-3 focus-visible:ring-foreground ${
        conAvvisi ? 'border-avviso-foreground bg-avviso font-medium text-avviso-foreground' : 'hover:bg-muted'
      }`}
    >
      {conAvvisi && <TriangleAlert className="size-3.5 shrink-0" aria-label="Con avvisi" />}
      {inizio}–{fine} {turno.competenza.nome}
    </button>
  );
}

function FasceScoperte({ problemi, data }) {
  const numero = problemi.filter(
    (problema) => problema.codice === 'COPERTURA_INSUFFICIENTE' && problema.dettagli.data === data,
  ).length;

  return <Valore evidenziato={numero > 0}>{numero}</Valore>;
}

function OrePianificate({ ore }) {
  return (
    <Valore evidenziato={ore.differenza > 0}>
      {ore.ore_pianificate.toLocaleString('it-IT')} / {ore.monte_ore.toLocaleString('it-IT')} h
    </Valore>
  );
}

// Un numero che, se è da controllare, ha sfondo e simbolo ⚠: si nota anche senza distinguere i colori.
function Valore({ evidenziato, children }) {
  if (!evidenziato) return <span className="font-normal text-muted-foreground">{children}</span>;

  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-avviso px-1.5 py-0.5 font-medium text-avviso-foreground">
      <TriangleAlert className="size-3.5 shrink-0" aria-label="Da controllare" />
      {children}
    </span>
  );
}
