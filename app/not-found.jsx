// app/not-found.jsx · Next.js la mostra per ogni indirizzo che non esiste (404).
// Sostituisce quella predefinita, che segue il sistema operativo e non il tema scelto dall'utente.
import Link from 'next/link';

export default function PaginaNonTrovata() {
  return (
    <main className="mx-auto w-full max-w-6xl p-6">
      <h1 className="text-xl font-semibold">Pagina non trovata</h1>
      <p className="mt-2 text-muted-foreground">L&apos;indirizzo non esiste o la pagina non è ancora disponibile.</p>
      <Link href="/" className="mt-4 inline-block underline underline-offset-4">
        Torna alla pagina iniziale
      </Link>
    </main>
  );
}
