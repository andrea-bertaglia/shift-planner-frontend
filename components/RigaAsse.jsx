// components/RigaAsse.jsx · struttura comune alle righe della timeline: intestazione a sinistra, asse orario a destra.
// L'intestazione è "sticky": su schermi stretti resta visibile mentre la timeline scorre di lato.
import { percentuale, TACCHE } from '@/lib/timeline';

export default function RigaAsse({ intestazione, children }) {
  return (
    <div className="flex border-b last:border-b-0">
      <div className="sticky left-0 z-10 w-32 shrink-0 border-r bg-background px-2 py-1 text-sm sm:w-48">
        {intestazione}
      </div>
      <div className="relative mx-5 grow">
        {TACCHE.map((ora) => (
          <span key={ora} className="absolute inset-y-0 border-l" style={{ left: `${percentuale(ora)}%` }} />
        ))}
        {children}
      </div>
    </div>
  );
}
