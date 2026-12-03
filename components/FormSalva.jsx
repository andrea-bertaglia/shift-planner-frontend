'use client';

// components/FormSalva.jsx · la parte comune a tutti i form: invio, errore del backend, pulsanti Salva e Annulla.
// I campi li mette chi lo usa; onSalva riceve i valori scritti dall'utente: valori.get('nome').
// Se onSalva lancia un errore, il form resta aperto con quello che l'utente ha scritto.
import { useState } from 'react';
import MessaggioErrore from '@/components/MessaggioErrore';
import { Button } from '@/components/ui/button';

export default function FormSalva({ onSalva, onAnnulla, children }) {
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState(null);

  async function gestisciInvio(evento) {
    evento.preventDefault(); // niente ricarica della pagina
    const valori = new FormData(evento.currentTarget); // legge tutti i campi del form tramite il loro "name"
    setInvio(true);
    setErrore(null);
    try {
      await onSalva(valori);
    } catch (err) {
      setErrore(err);
    }
    setInvio(false);
  }

  return (
    <form onSubmit={gestisciInvio} className="flex w-full flex-col gap-4 rounded-lg border p-4">
      {children}
      <MessaggioErrore errore={errore} />
      <div className="flex gap-2">
        <Button type="submit" disabled={invio}>
          {invio ? 'Salvataggio…' : 'Salva'}
        </Button>
        <Button variant="outline" onClick={onAnnulla} disabled={invio}>
          Annulla
        </Button>
      </div>
    </form>
  );
}
