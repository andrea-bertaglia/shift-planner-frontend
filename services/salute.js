// services/salute.js · controllo che il backend sia acceso.
import { richiesta } from '@/lib/api';

// GET /salute → { "stato": "ok" }
export function controllaSalute() {
  return richiesta('/salute');
}
