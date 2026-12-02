'use client';

// Home provvisoria (T16): controlla che il backend risponda a GET /salute.
// In T17 diventerà il reindirizzamento in base al ruolo dell'utente.
import { useEffect, useState } from 'react';
import { controllaSalute } from '@/services/salute';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
  // Tre stati della pagina: 'caricamento' → 'ok' oppure 'errore'.
  const [stato, setStato] = useState('caricamento');
  const [messaggioErrore, setMessaggioErrore] = useState('');
  // Cambiare questo numero fa ripartire lo useEffect (pulsante "Riprova").
  const [tentativo, setTentativo] = useState(0);

  // useEffect esegue la chiamata dopo che la pagina è stata mostrata nel browser,
  // e di nuovo ogni volta che cambia `tentativo`.
  useEffect(() => {
    async function verifica() {
      try {
        const dati = await controllaSalute();
        if (dati?.stato === 'ok') {
          setStato('ok');
        } else {
          setMessaggioErrore('Il backend ha risposto, ma non con lo stato atteso.');
          setStato('errore');
        }
      } catch (errore) {
        // lib/api.js lancia sempre un ErroreApi: all'utente mostriamo il suo messaggio.
        setMessaggioErrore(errore.messaggio ?? 'Errore inatteso.');
        setStato('errore');
      }
    }
    verifica();
  }, [tentativo]);

  function riprova() {
    setStato('caricamento');
    setTentativo((n) => n + 1);
  }

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Shift Planner</CardTitle>
          <CardDescription>Collegamento con il backend</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {stato === 'caricamento' && <p className="text-muted-foreground">Controllo del backend in corso…</p>}

          {stato === 'ok' && <p className="font-medium text-green-700">Backend ok</p>}

          {stato === 'errore' && (
            <>
              <p className="text-destructive">{messaggioErrore}</p>
              <Button variant="outline" onClick={riprova}>
                Riprova
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
