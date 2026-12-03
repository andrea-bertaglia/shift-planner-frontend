'use client';

// /dipendenti/[id] · solo responsabile: dati, competenze, stato e indisponibilità di un dipendente (US-03, US-05).
// La cartella si chiama [id] perché quel pezzo di indirizzo cambia: /dipendenti/3 → id = '3'.
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import FormDipendente from '@/components/FormDipendente';
import Indisponibilita from '@/components/Indisponibilita';
import MessaggioErrore from '@/components/MessaggioErrore';
import ProteggiPagina from '@/components/ProteggiPagina';
import PulsanteConferma from '@/components/PulsanteConferma';
import StatoDipendente from '@/components/StatoDipendente';
import { Button } from '@/components/ui/button';
import { useDati } from '@/lib/useDati';
import { dettaglioDipendente, modificaDipendente } from '@/services/dipendenti';

// Suspense: Next.js prepara la pagina in anticipo, quando l'id non si conosce ancora.
// Fino ad allora mostra il fallback.
export default function PaginaDipendente() {
  return (
    <Suspense fallback={<p className="p-6 text-muted-foreground">Caricamento…</p>}>
      <ProteggiPagina ruolo="responsabile">
        <SchedaDipendente />
      </ProteggiPagina>
    </Suspense>
  );
}

function SchedaDipendente() {
  const { id } = useParams();
  const { dati: dipendente, errore, ricarica } = useDati(dettaglioDipendente, id);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <Link href="/dipendenti" className="text-sm underline underline-offset-4">
        Tutti i dipendenti
      </Link>

      {/* Con un id inesistente il backend risponde "Il dipendente con id 99 non esiste." */}
      <MessaggioErrore errore={errore} />
      {!dipendente && !errore && <p className="text-muted-foreground">Caricamento…</p>}

      {dipendente && (
        <>
          <DatiDipendente dipendente={dipendente} ricarica={ricarica} />
          <Indisponibilita dipendenteId={dipendente.id} />
        </>
      )}
    </main>
  );
}

function DatiDipendente({ dipendente, ricarica }) {
  const [formAperto, setFormAperto] = useState(false);

  async function dopoSalvataggio() {
    await ricarica();
    setFormAperto(false);
  }

  // Un dipendente non si elimina mai: si disattiva, e si può riattivare.
  async function cambiaStato() {
    await modificaDipendente(dipendente.id, { attivo: !dipendente.attivo });
    await ricarica();
  }

  const nomeCompleto = `${dipendente.nome} ${dipendente.cognome}`;
  const competenze = dipendente.competenze.map((competenza) => competenza.nome).join(', ');

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 text-xl font-semibold break-words">{nomeCompleto}</h1>
        <StatoDipendente attivo={dipendente.attivo} />
      </div>

      {formAperto ? (
        <FormDipendente
          dipendente={dipendente}
          onSalvato={dopoSalvataggio}
          onAnnulla={() => setFormAperto(false)}
        />
      ) : (
        <>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Matricola</dt>
            <dd>{dipendente.matricola}</dd>
            <dt className="text-muted-foreground">Monte ore</dt>
            <dd>{dipendente.monte_ore.toLocaleString('it-IT')} ore a settimana</dd>
            <dt className="text-muted-foreground">Competenze</dt>
            <dd>{competenze || 'Nessuna'}</dd>
          </dl>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setFormAperto(true)}>
              Modifica dati
            </Button>
            <PulsanteConferma
              testo={dipendente.attivo ? 'Disattiva' : 'Riattiva'}
              domanda={`${dipendente.attivo ? 'Disattivare' : 'Riattivare'} ${nomeCompleto}?`}
              descrizione={
                dipendente.attivo
                  ? 'Non comparirà più tra i dipendenti a cui assegnare un turno.'
                  : 'Tornerà tra i dipendenti a cui assegnare un turno.'
              }
              onConferma={cambiaStato}
            />
          </div>
        </>
      )}
    </section>
  );
}
