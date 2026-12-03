'use client';

// context/AuthContext.jsx · chi è collegato, condiviso da tutte le pagine.
// Il Provider sta in app/layout.jsx; qualunque componente legge i dati con useAuth().
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CHIAVE_TOKEN, registraGestore401 } from '@/lib/api';
import * as autenticazione from '@/services/autenticazione';

const AuthContext = createContext(null);

// Pagina iniziale in base al ruolo (US-01).
export function paginaIniziale(utente) {
  if (!utente) return '/login';
  return utente.ruolo_accesso === 'responsabile' ? '/pianificazione' : '/miei-turni';
}

export function AuthProvider({ children }) {
  const router = useRouter();
  const [utente, setUtente] = useState(null);
  // true finché non sappiamo se c'è una sessione valida (controllo iniziale con GET /me).
  const [caricamento, setCaricamento] = useState(true);

  // Dimentica token e utente, poi torna al login.
  // useCallback mantiene la stessa funzione tra un render e l'altro (serve allo useEffect sotto).
  const logout = useCallback(() => {
    localStorage.removeItem(CHIAVE_TOKEN);
    setUtente(null);
    router.replace('/login');
  }, [router]);

  // POST /login: salva il token e ricorda l'utente; restituisce l'utente per il redirect.
  // Se le credenziali sono errate l'ErroreApi arriva al chiamante (la pagina di login lo mostra).
  async function login(email, password) {
    const dati = await autenticazione.login(email, password);
    localStorage.setItem(CHIAVE_TOKEN, dati.access_token);
    setUtente(dati.utente);
    return dati.utente;
  }

  // All'avvio (una volta): diciamo a lib/api.js cosa fare su un 401,
  // poi controlliamo con GET /me se il token salvato è ancora valido.
  useEffect(() => {
    registraGestore401(logout);

    async function controllaSessione() {
      if (localStorage.getItem(CHIAVE_TOKEN)) {
        try {
          setUtente(await autenticazione.me());
        } catch {
          // Token scaduto o manomesso (401: lib/api.js ha già chiamato logout)
          // oppure server spento: in ogni caso si riparte dal login.
          logout();
        }
      }
      setCaricamento(false);
    }
    controllaSessione();
  }, [logout]);

  return <AuthContext.Provider value={{ utente, caricamento, login, logout }}>{children}</AuthContext.Provider>;
}

// Hook di comodo: const { utente, logout } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
