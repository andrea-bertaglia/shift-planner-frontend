// services/competenze.js · rotte delle competenze. Competenza = { id, nome }
import { richiesta } from '@/lib/api';

export function elencoCompetenze() {
  return richiesta('/competenze');
}

// dati = { nome }. Errore possibile: COMPETENZA_GIA_ESISTENTE.
export function creaCompetenza(dati) {
  return richiesta('/competenze', { metodo: 'POST', corpo: dati });
}

export function modificaCompetenza(id, dati) {
  return richiesta(`/competenze/${id}`, { metodo: 'PATCH', corpo: dati });
}

// Errore possibile: COMPETENZA_IN_USO (il messaggio dice dove è usata).
export function eliminaCompetenza(id) {
  return richiesta(`/competenze/${id}`, { metodo: 'DELETE' });
}
