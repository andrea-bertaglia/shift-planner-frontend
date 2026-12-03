'use client';

// components/Indisponibilita.jsx · fasce in cui un dipendente non può lavorare: elenco e modifiche (US-05).
import { useState } from 'react';
import CampiFascia, { leggiFascia } from '@/components/CampiFascia';
import FormSalva from '@/components/FormSalva';
import MessaggioErrore from '@/components/MessaggioErrore';
import RigaElenco from '@/components/RigaElenco';
import { Button } from '@/components/ui/button';
import { GIORNI } from '@/lib/date';
import { useDati } from '@/lib/useDati';
import {
  creaIndisponibilita,
  elencoIndisponibilita,
  eliminaIndisponibilita,
  modificaIndisponibilita,
} from '@/services/indisponibilita';

export default function Indisponibilita({ dipendenteId }) {
  const { dati: fasce, errore, ricarica } = useDati(elencoIndisponibilita, dipendenteId);
  // Quale form è aperto: null = nessuno, 'nuova' = creazione, un id = modifica di quella fascia.
  const [formAperto, setFormAperto] = useState(null);

  async function salva(valori) {
    const dati = leggiFascia(valori);
    if (formAperto === 'nuova') {
      await creaIndisponibilita(dipendenteId, dati);
    } else {
      await modificaIndisponibilita(formAperto, dati);
    }
    await ricarica();
    setFormAperto(null);
  }

  async function elimina(id) {
    await eliminaIndisponibilita(id);
    await ricarica();
  }

  // Lo stesso form serve per creare (senza fascia) e per modificare.
  function mostraForm(fascia) {
    return (
      <FormSalva onSalva={salva} onAnnulla={() => setFormAperto(null)}>
        <div className="grid gap-4 sm:grid-cols-3">
          <CampiFascia fascia={fascia} />
        </div>
      </FormSalva>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-medium">Indisponibilità</h2>
        <Button variant="outline" size="sm" onClick={() => setFormAperto('nuova')}>
          Nuova fascia
        </Button>
      </div>

      {formAperto === 'nuova' && mostraForm()}

      <MessaggioErrore errore={errore} />
      {!fasce && !errore && <p className="text-muted-foreground">Caricamento…</p>}
      {fasce?.length === 0 && <p className="text-muted-foreground">Nessuna fascia: sempre disponibile.</p>}

      <ul className="divide-y">
        {fasce?.map((fascia) => {
          const testo = `${GIORNI[fascia.giorno_settimana]} ${fascia.inizio}–${fascia.fine}`;
          return (
            <li key={fascia.id} className="py-2">
              {formAperto === fascia.id ? (
                mostraForm(fascia)
              ) : (
                <RigaElenco
                  nome={testo}
                  onModifica={() => setFormAperto(fascia.id)}
                  onElimina={() => elimina(fascia.id)}
                >
                  {testo}
                </RigaElenco>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
