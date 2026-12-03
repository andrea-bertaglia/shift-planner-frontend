// lib/date.js · date e orari in italiano.

// La posizione nell'elenco è il numero usato dal backend: GIORNI[0] = 'Lunedì' … GIORNI[6] = 'Domenica'.
export const GIORNI = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'];

// Le date senza orario sono stringhe "2026-12-07", come nel backend: si confrontano con === e con >.

/**
 * Data e ora italiane di un istante, qualunque sia il fuso del browser.
 * Esempio: inOraItaliana('2026-12-07T09:00:00+01:00')  →  { data: '2026-12-07', ora: '09:00' }
 */
export function inOraItaliana(istante) {
  // 'sv-SE' (svedese) serve solo per il formato: scrive "2026-12-07 09:00:00", facile da dividere.
  const testo = new Date(istante).toLocaleString('sv-SE', { timeZone: 'Europe/Rome' });
  const [data, ora] = testo.split(' ');
  return { data, ora: ora.slice(0, 5) };
}

// aggiungiGiorni('2026-12-07', -7)  →  '2026-11-30'
// new Date('2026-12-07') è mezzanotte UTC: usando solo funzioni UTC il giorno non può slittare.
export function aggiungiGiorni(data, giorni) {
  const risultato = new Date(data);
  risultato.setUTCDate(risultato.getUTCDate() + giorni);
  return risultato.toISOString().slice(0, 10);
}

// numeroGiorno('2026-12-07')  →  0 (lunedì), come nel backend. getUTCDay invece parte da domenica.
export function numeroGiorno(data) {
  return (new Date(data).getUTCDay() + 6) % 7;
}

// Il lunedì della settimana in corso, in Italia.
export function lunediCorrente() {
  const oggi = inOraItaliana(new Date()).data;
  return aggiungiGiorni(oggi, -numeroGiorno(oggi));
}

// formattaData('2026-12-07')  →  '07/12'
export function formattaData(data) {
  const [, mese, giorno] = data.split('-');
  return `${giorno}/${mese}`;
}

// scriviDataOra('2026-12-07T09:00:00+01:00')  →  '07/12/2026 alle 09:00'
export function scriviDataOra(istante) {
  const { data, ora } = inOraItaliana(istante);
  return `${formattaData(data)}/${data.slice(0, 4)} alle ${ora}`;
}

// Toglie i minuti quando sono zero: oraBreve('09:00')  →  '09', oraBreve('09:30')  →  '09:30'
export function oraBreve(ora) {
  return ora.replace(':00', '');
}

// Arrotonda ai centesimi di ora, come fa il backend: 40 − 39.67 in JavaScript dà 0.3299999…
export function arrotondaOre(ore) {
  return Math.round(ore * 100) / 100;
}

// durataOre('2026-12-07T22:00', '2026-12-08T02:00')  →  4
export function durataOre(inizio, fine) {
  const millisecondi = new Date(fine) - new Date(inizio);
  return arrotondaOre(millisecondi / (1000 * 60 * 60));
}
