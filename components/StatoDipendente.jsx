// components/StatoDipendente.jsx · etichetta "Attivo" o "Inattivo".
export default function StatoDipendente({ attivo }) {
  const colori = attivo ? 'bg-ok text-ok-foreground' : 'bg-muted text-foreground';
  return <span className={`rounded-md px-2 py-0.5 text-sm ${colori}`}>{attivo ? 'Attivo' : 'Inattivo'}</span>;
}
