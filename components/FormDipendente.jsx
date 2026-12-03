'use client';

// components/FormDipendente.jsx · crea un dipendente, oppure modifica quello ricevuto in `dipendente` (US-03).
// Dopo il salvataggio chiama onSalvato con il dipendente restituito dal backend.
import Campo from '@/components/Campo';
import FormSalva from '@/components/FormSalva';
import MessaggioErrore from '@/components/MessaggioErrore';
import { useDati } from '@/lib/useDati';
import { elencoCompetenze } from '@/services/competenze';
import { creaDipendente, modificaDipendente } from '@/services/dipendenti';

export default function FormDipendente({ dipendente, onSalvato, onAnnulla }) {
  const { dati: competenze, errore } = useDati(elencoCompetenze);

  async function salva(valori) {
    const dati = {
      matricola: valori.get('matricola'),
      nome: valori.get('nome'),
      cognome: valori.get('cognome'),
      monte_ore: Number(valori.get('monte_ore')),
      // getAll: le caselle hanno tutte lo stesso name, qui arrivano solo quelle spuntate.
      competenze_ids: valori.getAll('competenze_ids').map(Number),
    };
    const salvato = dipendente ? await modificaDipendente(dipendente.id, dati) : await creaDipendente(dati);
    await onSalvato(salvato);
  }

  // Il form compare solo con le competenze già caricate: altrimenti, salvando subito, si toglierebbero tutte.
  if (errore) return <MessaggioErrore errore={errore} />;
  if (!competenze) return <p className="text-muted-foreground">Caricamento…</p>;

  return (
    <FormSalva onSalva={salva} onAnnulla={onAnnulla}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etichetta="Matricola" name="matricola" defaultValue={dipendente?.matricola} />
        <Campo
          etichetta="Monte ore settimanale"
          name="monte_ore"
          type="number"
          step="any"
          defaultValue={dipendente?.monte_ore}
        />
        <Campo etichetta="Nome" name="nome" defaultValue={dipendente?.nome} />
        <Campo etichetta="Cognome" name="cognome" defaultValue={dipendente?.cognome} />
      </div>
      <fieldset>
        <legend className="text-sm font-medium">Competenze</legend>
        <div className="mt-2 flex flex-wrap gap-4">
          {competenze.map((competenza) => (
            <label key={competenza.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="competenze_ids"
                value={competenza.id}
                defaultChecked={dipendente?.competenze.some((c) => c.id === competenza.id)}
                className="size-4 accent-primary"
              />
              {competenza.nome}
            </label>
          ))}
        </div>
      </fieldset>
    </FormSalva>
  );
}
