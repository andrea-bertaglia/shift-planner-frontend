// components/MessaggioErrore.jsx · mostra all'utente errore.messaggio (mai il codice).
export default function MessaggioErrore({ errore }) {
  if (!errore) return null;
  return (
    <p role="alert" className="rounded-lg bg-errore px-3 py-2 text-sm text-errore-foreground">
      {errore.messaggio ?? 'Errore inatteso.'}
    </p>
  );
}
