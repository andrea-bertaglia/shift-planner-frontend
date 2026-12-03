// components/RigaElenco.jsx · riga di un elenco con i pulsanti Modifica ed Elimina.
// nome = testo completo della riga: serve nella finestra di conferma e a chi usa un lettore di schermo.
import PulsanteConferma from '@/components/PulsanteConferma';
import { Button } from '@/components/ui/button';

export default function RigaElenco({ nome, onModifica, onElimina, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="min-w-0 break-words">{children}</span>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onModifica} aria-label={`Modifica ${nome}`}>
          Modifica
        </Button>
        <PulsanteConferma
          testo="Elimina"
          domanda="Confermi l'eliminazione?"
          descrizione={nome}
          onConferma={onElimina}
          aria-label={`Elimina ${nome}`}
        />
      </div>
    </div>
  );
}
