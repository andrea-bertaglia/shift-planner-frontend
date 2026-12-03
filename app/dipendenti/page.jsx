'use client';

// /dipendenti · solo responsabile: tabella con filtro e creazione (US-02, US-03).
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Campo from '@/components/Campo';
import FormDipendente from '@/components/FormDipendente';
import MessaggioErrore from '@/components/MessaggioErrore';
import ProteggiPagina from '@/components/ProteggiPagina';
import StatoDipendente from '@/components/StatoDipendente';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useDati } from '@/lib/useDati';
import { elencoDipendenti } from '@/services/dipendenti';

const OPZIONI_FILTRO = [
  { valore: 'tutti', testo: 'Tutti' },
  { valore: 'attivi', testo: 'Attivi' },
  { valore: 'inattivi', testo: 'Inattivi' },
];

export default function PaginaDipendenti() {
  return (
    <ProteggiPagina ruolo="responsabile">
      <Dipendenti />
    </ProteggiPagina>
  );
}

function Dipendenti() {
  const router = useRouter();
  const { dati: dipendenti, errore } = useDati(elencoDipendenti);
  const [filtro, setFiltro] = useState('tutti');
  const [formAperto, setFormAperto] = useState(false);

  // Dopo la creazione si va alla scheda del nuovo dipendente, dove si aggiungono le indisponibilità.
  function dopoCreazione(dipendente) {
    setFormAperto(false);
    router.push(`/dipendenti/${dipendente.id}`);
  }

  const visibili = dipendenti?.filter(
    (dipendente) => filtro === 'tutti' || dipendente.attivo === (filtro === 'attivi'),
  );

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">Dipendenti</h1>
        <Button onClick={() => setFormAperto(true)}>Nuovo</Button>
      </div>

      {formAperto && <FormDipendente onSalvato={dopoCreazione} onAnnulla={() => setFormAperto(false)} />}

      <div className="w-40">
        <Campo
          etichetta="Mostra"
          opzioni={OPZIONI_FILTRO}
          value={filtro}
          onChange={(evento) => setFiltro(evento.target.value)}
        />
      </div>

      <MessaggioErrore errore={errore} />
      {!dipendenti && !errore && <p className="text-muted-foreground">Caricamento…</p>}
      {visibili?.length === 0 && <p className="text-muted-foreground">Nessun dipendente.</p>}

      {visibili?.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Matricola</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Cognome</TableHead>
              <TableHead>Competenze</TableHead>
              <TableHead>Monte ore</TableHead>
              <TableHead>Stato</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibili.map((dipendente) => (
              <TableRow key={dipendente.id}>
                <TableCell>
                  <Link href={`/dipendenti/${dipendente.id}`} className="underline underline-offset-4">
                    {dipendente.matricola}
                  </Link>
                </TableCell>
                <TableCell>{dipendente.nome}</TableCell>
                <TableCell>{dipendente.cognome}</TableCell>
                <TableCell>{dipendente.competenze.map((competenza) => competenza.nome).join(', ')}</TableCell>
                <TableCell>{dipendente.monte_ore.toLocaleString('it-IT')}</TableCell>
                <TableCell>
                  <StatoDipendente attivo={dipendente.attivo} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </main>
  );
}
