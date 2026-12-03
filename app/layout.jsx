import { Geist } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import { Toaster } from '@/components/ui/sonner';

// Font caricato da next/font; la variabile CSS è usata da Tailwind/shadcn in globals.css.
const geistSans = Geist({
  variable: '--font-sans',
  subsets: ['latin'],
});

export const metadata = {
  title: 'Shift Planner',
  description: 'Pianificazione settimanale dei turni di lavoro',
};

// Layout comune a tutte le pagine: AuthProvider rende l'utente collegato disponibile ovunque,
// la Navbar compare solo quando qualcuno è collegato.
// ThemeProvider mette la classe "dark" su <html> prima che React parta: suppressHydrationWarning dice a React
// che quella differenza rispetto all'HTML del server è voluta (vale solo per gli attributi di <html>).
export default function RootLayout({ children }) {
  return (
    <html
      lang="it"
      className={`${geistSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AuthProvider>
            <Navbar />
            {children}
          </AuthProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
