'use client';

// components/PulsanteTema.jsx · passa dal tema chiaro a quello scuro e viceversa.
// next-themes salva la scelta in localStorage e mette (o toglie) la classe "dark" su <html>.
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';

export default function PulsanteTema() {
  // resolvedTheme è il tema che si vede davvero: 'light' o 'dark', anche quando la scelta è "sistema".
  const { resolvedTheme, setTheme } = useTheme();

  // L'icona la sceglie il CSS (dark:hidden / dark:block) e non JavaScript: il server non conosce il tema
  // dell'utente, quindi così HTML del server e del browser restano uguali (nessun errore di hydration).
  return (
    <Button
      variant="outline"
      size="icon-sm"
      aria-label="Cambia tema chiaro o scuro"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <Moon className="dark:hidden" />
      <Sun className="hidden dark:block" />
    </Button>
  );
}
