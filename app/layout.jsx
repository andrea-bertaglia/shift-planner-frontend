import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';

// Font caricati da next/font; le variabili CSS sono usate da Tailwind/shadcn in globals.css.
const geistSans = Geist({
  variable: '--font-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata = {
  title: 'Shift Planner',
  description: 'Pianificazione settimanale dei turni di lavoro',
};

// Layout comune a tutte le pagine: AuthProvider rende utente e token disponibili ovunque,
// la Navbar compare solo quando qualcuno è collegato.
export default function RootLayout({ children }) {
  return (
    <html lang="it" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <Navbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
