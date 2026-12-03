// lib/timeline.js · funzioni pure che trasformano gli orari dei turni in posizioni sull'asse della timeline.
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

// Ore passate dalla mezzanotte di `giorno`: 09:30 → 9.5, le 02:00 del giorno dopo → 26.
function oreDaMezzanotte(istante, giorno) {
  const { data, ora } = inOraItaliana(istante);
  const [ore, minuti] = ora.split(':').map(Number);
  return ore + minuti / 60 + (data > giorno ? 24 : 0);
}

/**
 * Da dove a dove va disegnata la barra di un turno (in ore), nel giorno in cui il turno inizia.
 * Se il turno esce dall'asse la barra si ferma al bordo, e iniziaPrima / finisceDopo dicono da che lato.
 */
export function calcolaBarra(turno) {
  const giorno = inOraItaliana(turno.inizio).data;
  const inizioTurno = oreDaMezzanotte(turno.inizio, giorno);
  const fineTurno = oreDaMezzanotte(turno.fine, giorno);

  const iniziaPrima = inizioTurno < ORA_INIZIO_ASSE;
  const finisceDopo = fineTurno > ORA_FINE_ASSE;

  const inizio = Math.max(inizioTurno, ORA_INIZIO_ASSE);
  const durataMinima = iniziaPrima ? DURATA_MINIMA_PRIMA_DELL_ASSE : DURATA_MINIMA;
  const fine = Math.min(Math.max(fineTurno, inizio + durataMinima), ORA_FINE_ASSE);

  return { turno, inizio, fine, iniziaPrima, finisceDopo };
}

/**
 * Divide le barre in corsie (una sopra l'altra) così due turni nello stesso orario non si coprono.
 * Serve soprattutto alla riga "Da assegnare". I turni arrivano dal backend già in ordine di inizio.
 */
export function dividiInCorsie(turni) {
  const corsie = [];
  for (const barra of turni.map(calcolaBarra)) {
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
