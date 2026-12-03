// services/dipendenti.js · rotte dei dipendenti.
// Dipendente = { id, matricola, nome, cognome, monte_ore, attivo, competenze: [{ id, nome }] }
import { richiesta } from '@/lib/api';

export function elencoDipendenti() {
  return richiesta('/dipendenti');
}

export function dettaglioDipendente(id) {
  return richiesta(`/dipendenti/${id}`);
}

// dati = { matricola, nome, cognome, monte_ore, competenze_ids }. Errore possibile: MATRICOLA_GIA_USATA.
export function creaDipendente(dati) {
  return richiesta('/dipendenti', { metodo: 'POST', corpo: dati });
}

// Bastano i campi da cambiare: per disattivare un dipendente si invia { attivo: false }.
export function modificaDipendente(id, dati) {
  return richiesta(`/dipendenti/${id}`, { metodo: 'PATCH', corpo: dati });
}
