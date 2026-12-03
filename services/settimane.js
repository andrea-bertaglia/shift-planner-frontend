// services/settimane.js · settimane di pianificazione. `lunedi` è una data come "2026-12-07".
import { richiesta } from '@/lib/api';

// { settimana, turni, problemi, riepilogo_ore, copertura }. Errore possibile: SETTIMANA_NON_TROVATA.
export function dettaglioSettimana(lunedi) {
  return richiesta(`/settimane/${lunedi}`);
}

export function creaSettimana(lunedi) {
  return richiesta('/settimane', { metodo: 'POST', corpo: { data_inizio: lunedi } });
}

// Errori possibili: SETTIMANA_CON_ERRORI (problemi bloccanti) e AVVISI_DA_CONFERMARE, entrambi con dettagli.problemi.
// Con confermaAvvisi = true la settimana viene pubblicata anche se ci sono avvisi.
export function pubblicaSettimana(lunedi, confermaAvvisi) {
  return richiesta(`/settimane/${lunedi}/pubblica`, { metodo: 'POST', corpo: { conferma_avvisi: confermaAvvisi } });
}
