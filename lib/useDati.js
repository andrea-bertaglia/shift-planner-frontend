// lib/useDati.js · hook che carica i dati di una pagina e permette di ricaricarli dopo una modifica.
// Uso: const { dati, errore, ricarica } = useDati(elencoCompetenze);
//      const { dati, errore, ricarica } = useDati(dettaglioDipendente, id);
// Finché dati ed errore sono entrambi null, la pagina è in caricamento.
import { useCallback, useEffect, useState } from 'react';

export function useDati(servizio, parametro) {
  const [dati, setDati] = useState(null);
  const [errore, setErrore] = useState(null);

  // useCallback mantiene la stessa funzione finché servizio e parametro non cambiano:
  // senza, lo useEffect sotto ripartirebbe a ogni render, all'infinito.
  const ricarica = useCallback(() => {
    return servizio(parametro)
      .then((risposta) => {
        setDati(risposta);
        setErrore(null);
      })
      .catch(setErrore);
  }, [servizio, parametro]);

  // Primo caricamento, quando il componente compare sulla pagina.
  useEffect(() => {
    ricarica();
  }, [ricarica]);

  return { dati, errore, ricarica };
}
