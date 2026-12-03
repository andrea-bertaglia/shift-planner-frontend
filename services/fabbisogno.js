// services/fabbisogno.js · quante persone servono, per competenza e fascia oraria.
// Fabbisogno = { id, giorno_settimana, inizio, fine, competenza: { id, nome }, minimo }
import { richiesta } from '@/lib/api';

export function elencoFabbisogno() {
  return richiesta('/fabbisogno');
}

// dati = { giorno_settimana, inizio, fine, competenza_id, minimo }.
// Errori possibili: ORARIO_NON_VALIDO, FABBISOGNO_SOVRAPPOSTO.
export function creaFabbisogno(dati) {
  return richiesta('/fabbisogno', { metodo: 'POST', corpo: dati });
}

export function modificaFabbisogno(id, dati) {
  return richiesta(`/fabbisogno/${id}`, { metodo: 'PATCH', corpo: dati });
}

export function eliminaFabbisogno(id) {
  return richiesta(`/fabbisogno/${id}`, { metodo: 'DELETE' });
}
