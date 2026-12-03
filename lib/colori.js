// lib/colori.js · il colore di ogni competenza (variabili --competenza-1 … 6 in app/globals.css).

// Le classi sono scritte per intero: Tailwind genera solo quelle che trova nel codice,
// quindi una stringa costruita come `bg-competenza-${n}` resterebbe senza colore.
const COLORI = [
  'bg-competenza-1 text-competenza-1-foreground',
  'bg-competenza-2 text-competenza-2-foreground',
  'bg-competenza-3 text-competenza-3-foreground',
  'bg-competenza-4 text-competenza-4-foreground',
  'bg-competenza-5 text-competenza-5-foreground',
  'bg-competenza-6 text-competenza-6-foreground',
];

// Il colore dipende dall'id, non dal nome: rinominare una competenza non lo cambia.
// Il resto della divisione (%) fa ripartire dal primo colore: id 1 e id 7 hanno lo stesso.
export function coloreCompetenza(id) {
  return COLORI[(id - 1) % COLORI.length];
}
