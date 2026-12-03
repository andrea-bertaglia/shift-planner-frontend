// components/SelettoreSettimana.jsx · frecce per cambiare settimana e schede Lun … Dom + Settimana per scegliere la vista.
// lunedi = "2026-12-07"; giorno = 0 (lunedì) … 6 (domenica), oppure null = scheda "Settimana".
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { aggiungiGiorni, formattaData, GIORNI } from '@/lib/date';

export default function SelettoreSettimana({ lunedi, giorno, onCambiaLunedi, onCambiaGiorno }) {
  const domenica = aggiungiGiorni(lunedi, 6);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label="Settimana precedente"
          onClick={() => onCambiaLunedi(aggiungiGiorni(lunedi, -7))}
        >
          <ChevronLeft />
        </Button>
        <span className="font-medium">
          {formattaData(lunedi)} – {formattaData(domenica)}/{domenica.slice(0, 4)}
        </span>
        <Button
          variant="outline"
          size="icon"
          aria-label="Settimana successiva"
          onClick={() => onCambiaLunedi(aggiungiGiorni(lunedi, 7))}
        >
          <ChevronRight />
        </Button>
      </div>

      {/* Su telefono le otto schede stanno su due righe da quattro. */}
      <div className="grid grid-cols-4 gap-1 sm:grid-cols-8">
        {GIORNI.map((nome, numero) => (
          <Button
            key={nome}
            variant={numero === giorno ? 'default' : 'outline'}
            aria-pressed={numero === giorno}
            className="h-auto flex-col gap-0 px-1 py-1"
            onClick={() => onCambiaGiorno(numero)}
          >
            {nome.slice(0, 3)}
            <span className="text-xs font-normal">{formattaData(aggiungiGiorni(lunedi, numero))}</span>
          </Button>
        ))}
        <Button
          variant={giorno === null ? 'default' : 'outline'}
          aria-pressed={giorno === null}
          className="h-auto px-1 py-1"
          onClick={() => onCambiaGiorno(null)}
        >
          Settimana
        </Button>
      </div>
    </div>
  );
}
