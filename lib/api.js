// lib/api.js · UNICO punto del frontend in cui si chiama fetch.
// Tutte le funzioni in services/ passano da qui: così indirizzo del backend,
// token e traduzione degli errori sono gestiti in un posto solo.

// Indirizzo del backend, letto da .env.local (es. http://localhost:8000).
// Il prefisso NEXT_PUBLIC_ rende la variabile disponibile anche nel browser.
const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Errore "parlante" del backend: stessi campi del formato unico
// { "errore": { "codice", "messaggio", "dettagli" } } più lo status HTTP.
// All'utente si mostra sempre `messaggio`; `codice` serve al codice per decidere cosa fare.
export class ErroreApi extends Error {
  constructor(status, codice, messaggio, dettagli = {}) {
    super(messaggio);
    this.name = 'ErroreApi';
    this.status = status;
    this.codice = codice;
    this.messaggio = messaggio;
    this.dettagli = dettagli;
  }
}

/**
 * Esegue una richiesta al backend e restituisce il JSON della risposta.
 * Esempio: await richiesta('/salute')  →  { stato: 'ok' }
 *          await richiesta('/competenze', { metodo: 'POST', corpo: { nome: 'Cassa' } })
 * Se qualcosa va storto lancia sempre un ErroreApi.
 */
export async function richiesta(percorso, { metodo = 'GET', corpo } = {}) {
  if (!API_URL) {
    throw new ErroreApi(
      0,
      'CONFIGURAZIONE_MANCANTE',
      'Indirizzo del backend non configurato: copia .env.example in .env.local e riavvia il frontend.',
    );
  }

  const intestazioni = {};
  if (corpo !== undefined) {
    intestazioni['Content-Type'] = 'application/json';
  }
  // Token JWT: verrà aggiunto qui in T17 (login), quando AuthContext lo salverà in localStorage:
  // intestazioni['Authorization'] = `Bearer ${token}`;

  let risposta;
  try {
    risposta = await fetch(`${API_URL}${percorso}`, {
      method: metodo,
      headers: intestazioni,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    // fetch fallisce senza risposta quando il server è spento o irraggiungibile.
    throw new ErroreApi(0, 'SERVER_NON_RAGGIUNGIBILE', 'Impossibile contattare il server. È avviato?');
  }

  // 204 No Content (es. dopo un DELETE): non c'è JSON da leggere.
  if (risposta.status === 204) {
    return null;
  }

  // Se il corpo non è JSON valido, dati resta null.
  const dati = await risposta.json().catch(() => null);

  if (!risposta.ok) {
    // Il backend risponde sempre { "errore": { codice, messaggio, dettagli } };
    // se per qualche motivo non è così, usiamo un messaggio generico.
    const errore = dati?.errore;
    throw new ErroreApi(
      risposta.status,
      errore?.codice ?? 'ERRORE_SCONOSCIUTO',
      errore?.messaggio ?? `Errore inatteso dal server (HTTP ${risposta.status}).`,
      errore?.dettagli ?? {},
    );
  }

  return dati;
}
