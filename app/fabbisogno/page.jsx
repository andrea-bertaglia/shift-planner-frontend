'use client';

// /fabbisogno · solo responsabile: quante persone servono, giorno per giorno (US-06).
import { useState } from 'react';
import CampiFascia, { leggiFascia } from '@/components/CampiFascia';
import Campo from '@/components/Campo';
import FormSalva from '@/components/FormSalva';
import MessaggioErrore from '@/components/MessaggioErrore';
import ProteggiPagina from '@/components/ProteggiPagina';
import RigaElenco from '@/components/RigaElenco';
import { Button } from '@/components/ui/button';
import { GIORNI } from '@/lib/date';
import { useDati } from '@/lib/useDati';
import { elencoCompetenze } from '@/services/competenze';
import { creaFabbisogno, elencoFabbisogno, eliminaFabbisogno, modificaFabbisogno } from '@/services/fabbisogno';

export default function PaginaFabbisogno() {
  return (
    <ProteggiPagina ruolo="responsabile">
      <Fabbisogno />
    </ProteggiPagina>
  );
}

function Fabbisogno() {
  const { dati: righe, errore, ricarica } = useDati(elencoFabbisogno);
  // Quale form è aperto: null = nessuno, 'nuova' = creazione, un id = modifica di quella riga.
  const [formAperto, setFormAperto] = useState(null);

  async function dopoSalvataggio() {
    await ricarica();
    setFormAperto(null);
  }

  async function elimina(id) {
    await eliminaFabbisogno(id);
    await ricarica();
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">Fabbisogno</h1>
        <Button onClick={() => setFormAperto('nuova')}>Nuova riga</Button>
      </div>

      {formAperto === 'nuova' && (
        <FormFabbisogno onSalvato={dopoSalvataggio} onAnnulla={() => setFormAperto(null)} />
      )}

      <MessaggioErrore errore={errore} />
      {!righe && !errore && <p className="text-muted-foreground">Caricamento…</p>}

      {righe &&
        GIORNI.map((giorno, numero) => {
          const righeDelGiorno = righe.filter((riga) => riga.giorno_settimana === numero);
          return (
            <section key={giorno}>
              <h2 className="font-medium">{giorno}</h2>
              {righeDelGiorno.length === 0 && <p className="py-2 text-muted-foreground">Nessuna riga.</p>}
              <ul className="divide-y">
                {righeDelGiorno.map((riga) => (
                  <li key={riga.id} className="py-2">
                    {formAperto === riga.id ? (
                      <FormFabbisogno
                        riga={riga}
                        onSalvato={dopoSalvataggio}
                        onAnnulla={() => setFormAperto(null)}
                      />
                    ) : (
                      <RigaElenco
                        nome={`${giorno} ${riga.inizio}–${riga.fine}, ${riga.competenza.nome}`}
                        onModifica={() => setFormAperto(riga.id)}
                        onElimina={() => elimina(riga.id)}
                      >
                        {riga.inizio}–{riga.fine} · {riga.competenza.nome} · minimo {riga.minimo}
                      </RigaElenco>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
    </main>
  );
}

// Senza `riga` ne crea una nuova.
function FormFabbisogno({ riga, onSalvato, onAnnulla }) {
  const { dati: competenze, errore } = useDati(elencoCompetenze);

  async function salva(valori) {
    const dati = {
      ...leggiFascia(valori),
      competenza_id: Number(valori.get('competenza_id')),
      minimo: Number(valori.get('minimo')),
    };
    if (riga) {
      await modificaFabbisogno(riga.id, dati);
    } else {
      await creaFabbisogno(dati);
    }
    await onSalvato();
  }

  if (errore) return <MessaggioErrore errore={errore} />;
  if (!competenze) return <p className="text-muted-foreground">Caricamento…</p>;

  return (
    <FormSalva onSalva={salva} onAnnulla={onAnnulla}>
      <div className="grid gap-4 sm:grid-cols-3">
        <CampiFascia fascia={riga} />
        <Campo
          etichetta="Competenza"
          name="competenza_id"
          opzioni={competenze.map((competenza) => ({ valore: competenza.id, testo: competenza.nome }))}
          defaultValue={riga?.competenza.id}
          required
        />
        <Campo etichetta="Persone (minimo)" name="minimo" type="number" defaultValue={riga?.minimo ?? 1} />
      </div>
    </FormSalva>
  );
}
