import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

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

// Layout comune a tutte le pagine: qui in T17 arriveranno AuthProvider e Navbar.
export default function RootLayout({ children }) {
  return (
    <html lang="it" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
