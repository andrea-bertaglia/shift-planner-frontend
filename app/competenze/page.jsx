'use client';

// /competenze · solo responsabile: elenco, creazione, rinomina ed eliminazione (US-04).
import { useState } from 'react';
import Campo from '@/components/Campo';
import FormSalva from '@/components/FormSalva';
import MessaggioErrore from '@/components/MessaggioErrore';
import ProteggiPagina from '@/components/ProteggiPagina';
import RigaElenco from '@/components/RigaElenco';
import { Button } from '@/components/ui/button';
import { useDati } from '@/lib/useDati';
import { creaCompetenza, elencoCompetenze, eliminaCompetenza, modificaCompetenza } from '@/services/competenze';

// Il contenuto è un componente a parte: così i dati si chiedono al backend solo dopo il controllo di ProteggiPagina.
export default function PaginaCompetenze() {
  return (
    <ProteggiPagina ruolo="responsabile">
      <Competenze />
    </ProteggiPagina>
  );
}

function Competenze() {
  const { dati: competenze, errore, ricarica } = useDati(elencoCompetenze);
  // Quale form è aperto: null = nessuno, 'nuova' = creazione, un id = modifica di quella competenza.
  const [formAperto, setFormAperto] = useState(null);

  async function dopoSalvataggio() {
    await ricarica();
    setFormAperto(null);
  }

  async function elimina(id) {
    await eliminaCompetenza(id);
    await ricarica();
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">Competenze</h1>
        <Button onClick={() => setFormAperto('nuova')}>Nuova</Button>
      </div>

      {formAperto === 'nuova' && (
        <FormCompetenza onSalvato={dopoSalvataggio} onAnnulla={() => setFormAperto(null)} />
      )}

      <MessaggioErrore errore={errore} />
      {!competenze && !errore && <p className="text-muted-foreground">Caricamento…</p>}
      {competenze?.length === 0 && <p className="text-muted-foreground">Nessuna competenza.</p>}

      <ul className="divide-y">
        {competenze?.map((competenza) => (
          <li key={competenza.id} className="py-2">
            {formAperto === competenza.id ? (
              <FormCompetenza
                competenza={competenza}
                onSalvato={dopoSalvataggio}
                onAnnulla={() => setFormAperto(null)}
              />
            ) : (
              <RigaElenco
                nome={competenza.nome}
                onModifica={() => setFormAperto(competenza.id)}
                onElimina={() => elimina(competenza.id)}
              >
                {competenza.nome}
              </RigaElenco>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}

// Senza `competenza` ne crea una nuova.
function FormCompetenza({ competenza, onSalvato, onAnnulla }) {
  async function salva(valori) {
    const dati = { nome: valori.get('nome') };
    if (competenza) {
      await modificaCompetenza(competenza.id, dati);
    } else {
      await creaCompetenza(dati);
    }
    await onSalvato();
  }

  return (
    <FormSalva onSalva={salva} onAnnulla={onAnnulla}>
      <Campo etichetta="Nome" name="nome" defaultValue={competenza?.nome} autoFocus />
    </FormSalva>
  );
}
