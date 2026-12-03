// services/turni.js · rotte dei turni.
// dati = { settimana_id, competenza_id, dipendente_id, inizio, fine }; dipendente_id null = da assegnare.
// inizio e fine si inviano in ora italiana, senza fuso: "2026-12-07T09:00".
import { richiesta } from '@/lib/api';

// { turno, avvisi }. Errore possibile: TURNO_NON_VALIDO (il messaggio spiega perché).
export function creaTurno(dati) {
  return richiesta('/turni', { metodo: 'POST', corpo: dati });
}

// Stessa risposta e stessi errori di creaTurno. settimana_id non si può cambiare, quindi non si invia.
export function modificaTurno(id, dati) {
  return richiesta(`/turni/${id}`, { metodo: 'PATCH', corpo: dati });
}

export function eliminaTurno(id) {
  return richiesta(`/turni/${id}`, { metodo: 'DELETE' });
}
