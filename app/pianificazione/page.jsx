'use client';

// /pianificazione · solo responsabile. Segnaposto: timeline e vista settimanale arrivano in T19–T22.
import ProteggiPagina from '@/components/ProteggiPagina';

export default function PaginaPianificazione() {
  return (
    <ProteggiPagina ruolo="responsabile">
      <main className="mx-auto w-full max-w-6xl p-6">
        <h1 className="text-xl font-semibold">Pianificazione</h1>
        <p className="mt-2 text-muted-foreground">In arrivo.</p>
      </main>
    </ProteggiPagina>
  );
}
