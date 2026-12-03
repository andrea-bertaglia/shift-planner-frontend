// lib/timeline.js · funzioni pure che trasformano gli orari in posizioni sull'asse della timeline.
// Le ore si contano dalla mezzanotte del giorno mostrato: 26 sono le 02:00 del giorno dopo.
import { inOraItaliana } from '@/lib/date';

export const ORA_INIZIO_ASSE = 6;
export const ORA_FINE_ASSE = 26;

// Larghezza minima di una barra, in ore: così anche un turno brevissimo si vede.
const DURATA_MINIMA = 0.5;
// Per i turni che iniziano prima dell'asse serve più spazio: l'orario deve restare leggibile.
const DURATA_MINIMA_PRIMA_DELL_ASSE = 2;

// Le ore da segnare sull'asse: [6, 7, … 26].
export const TACCHE = [];
for (let ora = ORA_INIZIO_ASSE; ora <= ORA_FINE_ASSE; ora++) {
  TACCHE.push(ora);
}

// Posizione di un'ora sull'asse: 6 → 0 (inizio), 16 → 50 (metà), 26 → 100 (fine).
export function percentuale(ore) {
  return ((ore - ORA_INIZIO_ASSE) / (ORA_FINE_ASSE - ORA_INIZIO_ASSE)) * 100;
}

// Posizione e larghezza di una barra, pronte per l'attributo style.
export function stileBarra({ inizio, fine }) {
  return { left: `${percentuale(inizio)}%`, width: `${percentuale(fine) - percentuale(inizio)}%` };
}

// oraInNumero('09:30')  →  9.5
function oraInNumero(ora) {
  const [ore, minuti] = ora.split(':').map(Number);
  return ore + minuti / 60;
}

/**
 * Da dove a dove va disegnata una barra, in ore dalla mezzanotte del giorno mostrato.
 * Se esce dall'asse la barra si ferma al bordo, e iniziaPrima / finisceDopo dicono da che lato.
 */
function calcolaBarra(oraInizio, oraFine) {
  const iniziaPrima = oraInizio < ORA_INIZIO_ASSE;
  const finisceDopo = oraFine > ORA_FINE_ASSE;

  const inizio = Math.max(oraInizio, ORA_INIZIO_ASSE);
  const durataMinima = iniziaPrima ? DURATA_MINIMA_PRIMA_DELL_ASSE : DURATA_MINIMA;
  const fine = Math.min(Math.max(oraFine, inizio + durataMinima), ORA_FINE_ASSE);

  return { inizio, fine, iniziaPrima, finisceDopo };
}

// La barra di un turno, nel giorno in cui il turno inizia: le 02:00 del giorno dopo diventano 26.
export function barraDelTurno(turno) {
  const inizio = inOraItaliana(turno.inizio);
  const fine = inOraItaliana(turno.fine);
  const oreInPiu = fine.data > inizio.data ? 24 : 0;

  return { turno, ...calcolaBarra(oraInNumero(inizio.ora), oraInNumero(fine.ora) + oreInPiu) };
}

// La barra di una fascia scoperta (problema COPERTURA_INSUFFICIENTE): inizia e finisce nello stesso giorno.
export function barraDellaFascia(problema) {
  const { inizio, fine } = problema.dettagli;
  return { problema, ...calcolaBarra(oraInNumero(inizio), oraInNumero(fine)) };
}

/**
 * Divide le barre in corsie (una sopra l'altra) così due barre nello stesso orario non si coprono.
 * Serve soprattutto alla riga "Da assegnare". Turni e fasce arrivano dal backend già in ordine di inizio.
 */
export function dividiInCorsie(barre) {
  const corsie = [];
  for (const barra of barre) {
    // La prima corsia in cui l'ultima barra è già finita; se non c'è, se ne apre una nuova.
    const libera = corsie.find((corsia) => corsia.at(-1).fine <= barra.inizio);
    if (libera) {
      libera.push(barra);
    } else {
      corsie.push([barra]);
    }
  }
  return corsie;
}

// L'id HTML della barra o della fascia a cui si riferisce un problema: serve per trovarla nella pagina.
export function idElemento({ turno_id, dettagli }) {
  return turno_id !== null ? `turno-${turno_id}` : `copertura-${dettagli.competenza_id}-${dettagli.inizio}`;
}
