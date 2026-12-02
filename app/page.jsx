'use client';

// "/" · non ha contenuto: manda ognuno alla sua pagina iniziale
// (responsabile → /pianificazione, dipendente → /miei-turni, non collegato → /login).
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { paginaIniziale, useAuth } from '@/context/AuthContext';

export default function Home() {
  const { utente, caricamento } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!caricamento) {
      router.replace(paginaIniziale(utente));
    }
  }, [caricamento, utente, router]);

  return <p className="p-6 text-muted-foreground">Caricamento…</p>;
}
