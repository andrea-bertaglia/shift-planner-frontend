'use client';

// /miei-turni · solo dipendente. Segnaposto: l'elenco dei turni pubblicati arriva in T24-FE.
import ProteggiPagina from '@/components/ProteggiPagina';

export default function PaginaMieiTurni() {
  return (
    <ProteggiPagina ruolo="dipendente">
      <main className="mx-auto w-full max-w-6xl p-6">
        <h1 className="text-xl font-semibold">I miei turni</h1>
        <p className="mt-2 text-muted-foreground">In arrivo.</p>
      </main>
    </ProteggiPagina>
  );
}
