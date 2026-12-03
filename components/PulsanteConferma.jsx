'use client';

// components/PulsanteConferma.jsx · pulsante che chiede conferma prima di agire (elimina, disattiva, riattiva).
// Se il backend rifiuta (es. COMPETENZA_IN_USO) il messaggio compare nella finestra, che resta aperta.
import { useState } from 'react';
import MessaggioErrore from '@/components/MessaggioErrore';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

export default function PulsanteConferma({ testo, domanda, descrizione, onConferma, ...proprieta }) {
  const [aperta, setAperta] = useState(false);
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState(null);

  function apri() {
    setErrore(null); // via l'errore del tentativo precedente
    setAperta(true);
  }

  // Tasto Esc o Annulla. Durante l'invio si ignora: la richiesta è già partita, chiudere non la annullerebbe.
  function chiudi() {
    if (!invio) setAperta(false);
  }

  async function conferma() {
    setInvio(true);
    setErrore(null);
    try {
      await onConferma();
      setAperta(false);
    } catch (err) {
      setErrore(err);
    }
    setInvio(false);
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={apri} {...proprieta}>
        {testo}
      </Button>
      <AlertDialog open={aperta} onOpenChange={chiudi}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{domanda}</AlertDialogTitle>
            <AlertDialogDescription>{descrizione}</AlertDialogDescription>
          </AlertDialogHeader>
          <MessaggioErrore errore={errore} />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={invio}>Annulla</AlertDialogCancel>
            <Button onClick={conferma} disabled={invio}>
              {testo}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
