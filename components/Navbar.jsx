'use client';

// components/Navbar.jsx · barra in alto, visibile solo a chi è collegato.
// Le voci dipendono dal ruolo (pagine da docs/01-interfaccia.md, alcune arrivano nei task successivi).
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import PulsanteTema from '@/components/PulsanteTema';
import { Button } from '@/components/ui/button';

const VOCI = {
  responsabile: [
    { href: '/pianificazione', testo: 'Pianificazione' },
    { href: '/dipendenti', testo: 'Dipendenti' },
    { href: '/competenze', testo: 'Competenze' },
    { href: '/fabbisogno', testo: 'Fabbisogno' },
  ],
  dipendente: [{ href: '/miei-turni', testo: 'I miei turni' }],
};

export default function Navbar() {
  const { utente, logout } = useAuth();

  if (!utente) return null;

  // Il dipendente ha nome e cognome; il responsabile ha solo l'email (vedi GET /me).
  const nome = utente.dipendente ? `${utente.dipendente.nome} ${utente.dipendente.cognome}` : utente.email;
  const voci = VOCI[utente.ruolo_accesso] ?? [];

  return (
    <header className="border-b">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <span className="font-semibold">Shift Planner</span>
        {voci.map((voce) => (
          <Link key={voce.href} href={voce.href} className="text-sm text-muted-foreground hover:text-foreground">
            {voce.testo}
          </Link>
        ))}
        <div className="ml-auto flex items-center gap-3">
          <span className="text-sm">{nome}</span>
          <PulsanteTema />
          <Button variant="outline" size="sm" onClick={logout}>
            Esci
          </Button>
        </div>
      </nav>
    </header>
  );
}
