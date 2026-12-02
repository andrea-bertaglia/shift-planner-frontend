// services/autenticazione.js · rotte di accesso del backend.
import { richiesta } from '@/lib/api';

// POST /login → { access_token, token_type, utente }
// Con credenziali errate lancia ErroreApi 401 CREDENZIALI_ERRATE.
export function login(email, password) {
  return richiesta('/login', { metodo: 'POST', corpo: { email, password } });
}

// GET /me → utente collegato: { id, email, ruolo_accesso, dipendente }
export function me() {
  return richiesta('/me');
}
