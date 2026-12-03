// components/CampiFascia.jsx · giorno, ora di inizio e ora di fine: servono sia alle indisponibilità sia al fabbisogno.
import Campo from '@/components/Campo';
import { GIORNI } from '@/lib/date';

const OPZIONI_GIORNI = GIORNI.map((giorno, numero) => ({ valore: numero, testo: giorno }));

// fascia = riga da modificare, oppure undefined per una riga nuova.
export default function CampiFascia({ fascia }) {
  return (
    <>
      <Campo
        etichetta="Giorno"
        name="giorno_settimana"
        opzioni={OPZIONI_GIORNI}
        defaultValue={fascia?.giorno_settimana}
      />
      <Campo etichetta="Inizio" name="inizio" type="time" defaultValue={fascia?.inizio} />
      <Campo etichetta="Fine" name="fine" type="time" defaultValue={fascia?.fine} />
    </>
  );
}

// I valori dei tre campi, nel formato che si aspetta il backend.
export function leggiFascia(valori) {
  return {
    giorno_settimana: Number(valori.get('giorno_settimana')),
    inizio: valori.get('inizio'),
    fine: valori.get('fine'),
  };
}
