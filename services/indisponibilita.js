// services/indisponibilita.js · fasce ricorrenti in cui un dipendente non può lavorare.
// Indisponibilita = { id, dipendente_id, giorno_settimana, inizio, fine }
import { richiesta } from '@/lib/api';

export function elencoIndisponibilita(dipendenteId) {
  return richiesta(`/dipendenti/${dipendenteId}/indisponibilita`);
}

// dati = { giorno_settimana, inizio, fine }. Errore possibile: ORARIO_NON_VALIDO.
export function creaIndisponibilita(dipendenteId, dati) {
  return richiesta(`/dipendenti/${dipendenteId}/indisponibilita`, { metodo: 'POST', corpo: dati });
}

export function modificaIndisponibilita(id, dati) {
  return richiesta(`/indisponibilita/${id}`, { metodo: 'PATCH', corpo: dati });
}

export function eliminaIndisponibilita(id) {
  return richiesta(`/indisponibilita/${id}`, { metodo: 'DELETE' });
}
