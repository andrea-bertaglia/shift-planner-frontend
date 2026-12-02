// components/MessaggioErrore.jsx · mostra all'utente errore.messaggio (mai il codice).
export default function MessaggioErrore({ errore }) {
  if (!errore) return null;
  return (
    <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {errore.messaggio ?? 'Errore inatteso.'}
    </p>
  );
}
