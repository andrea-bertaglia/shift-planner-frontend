'use client';

// components/ProteggiPagina.jsx · mostra il contenuto solo all'utente collegato con il ruolo giusto.
// Uso: <ProteggiPagina ruolo="responsabile"> ... </ProteggiPagina>
// Attenzione: è solo una comodità dell'interfaccia. La protezione vera la fa il backend,
// che rifiuta con 401/403 ogni richiesta senza token valido o con il ruolo sbagliato.
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function ProteggiPagina({ ruolo, children }) {
  const { utente, caricamento } = useAuth();
  const router = useRouter();

  // Non autenticato → al login (solo dopo il controllo iniziale, altrimenti
  // rimanderemmo al login anche chi ha un token valido non ancora verificato).
  useEffect(() => {
    if (!caricamento && !utente) {
      router.replace('/login');
    }
  }, [caricamento, utente, router]);

  // Durante il controllo iniziale (o mentre parte il redirect) non mostriamo il contenuto protetto.
  if (caricamento || !utente) {
    return <p className="p-6 text-muted-foreground">Caricamento…</p>;
  }

  if (utente.ruolo_accesso !== ruolo) {
    return <p className="p-6 font-medium text-destructive">Non hai i permessi per questa pagina</p>;
  }

  return children;
}
