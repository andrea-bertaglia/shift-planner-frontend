'use client';

// /login · form email + password (US-01).
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { paginaIniziale, useAuth } from '@/context/AuthContext';
import MessaggioErrore from '@/components/MessaggioErrore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function PaginaLogin() {
  const { utente, caricamento } = useAuth();
  const router = useRouter();

  // Già collegato → alla propria pagina iniziale.
  useEffect(() => {
    if (!caricamento && utente) {
      router.replace(paginaIniziale(utente));
    }
  }, [caricamento, utente, router]);

  if (caricamento || utente) {
    return <p className="p-6 text-muted-foreground">Caricamento…</p>;
  }

  return <FormLogin />;
}

// Componente a parte: con cacheComponents Next non elimina la pagina quando si va altrove, la nasconde con i suoi stati.
// Il form invece sparisce appena qualcuno è collegato, quindi dopo il logout riparte vuoto.
function FormLogin() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState(null);

  async function gestisciInvio(evento) {
    evento.preventDefault(); // niente ricarica della pagina
    setInvio(true);
    setErrore(null);
    try {
      const utenteCollegato = await login(email, password);
      router.replace(paginaIniziale(utenteCollegato));
    } catch (err) {
      // Es. 401 CREDENZIALI_ERRATE → "Email o password non corretti."
      // oppure SERVER_NON_RAGGIUNGIBILE → "Impossibile contattare il server. È avviato?"
      setErrore(err);
      setInvio(false);
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Shift Planner</CardTitle>
          <CardDescription>Accedi con email e password</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={gestisciInvio} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <MessaggioErrore errore={errore} />
            <Button type="submit" disabled={invio}>
              {invio ? 'Accesso in corso…' : 'Accedi'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
