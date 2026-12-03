'use client';

// components/FormTurno.jsx · pannello laterale per creare un turno, o modificare ed eliminare quello in `turno` (US-08).
// settimana = risposta di GET /settimane/{data}; data = giorno già impostato per un turno nuovo.
// onSalvato ricarica la timeline, onChiudi chiude il pannello.
import { useState } from 'react';
import { toast } from 'sonner';
import Campo from '@/components/Campo';
import FormSalva from '@/components/FormSalva';
import PulsanteConferma from '@/components/PulsanteConferma';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { aggiungiGiorni, arrotondaOre, durataOre, formattaData, GIORNI, inOraItaliana } from '@/lib/date';
import { creaTurno, eliminaTurno, modificaTurno } from '@/services/turni';

export default function FormTurno({ turno, data, settimana, dipendenti, competenze, onSalvato, onChiudi }) {
  // I valori stanno nello stato (e non solo nei campi) perché durata e ore residue si aggiornano mentre si scrive.
  const [campi, setCampi] = useState(() => valoriIniziali(turno, data));
  const [invio, setInvio] = useState(false);

  function cambia(evento) {
    setCampi({ ...campi, [evento.target.name]: evento.target.value });
  }

  // Fine minore dell'inizio = il turno finisce il giorno dopo (22:00 → 02:00).
  // Fine uguale all'inizio resta nello stesso giorno: il backend la rifiuta e spiega perché.
  const finisceIlGiornoDopo = campi.fine !== '' && campi.fine < campi.inizio;
  const dataFine = finisceIlGiornoDopo ? aggiungiGiorni(campi.data, 1) : campi.data;
  const inizio = `${campi.data}T${campi.inizio}`;
  const fine = `${dataFine}T${campi.fine}`;
  const durata = campi.inizio && campi.fine ? durataOre(inizio, fine) : 0;

  async function salva() {
    const dati = {
      competenza_id: Number(campi.competenza_id),
      dipendente_id: campi.dipendente_id ? Number(campi.dipendente_id) : null, // null = da assegnare
      inizio,
      fine,
    };
    setInvio(true);
    try {
      const { avvisi } = turno
        ? await modificaTurno(turno.id, dati)
        : await creaTurno({ ...dati, settimana_id: settimana.settimana.id });
      await onSalvato();
      onChiudi();
      mostraEsito(avvisi);
    } finally {
      setInvio(false); // anche in caso di errore, che viene mostrato da FormSalva
    }
  }

  // Tasto Esc. Durante il salvataggio si ignora: la richiesta è già partita e, quando finisce, chiude il pannello.
  // Se nel frattempo se ne aprisse un altro, chiuderebbe quello.
  function chiudiPannello() {
    if (!invio) onChiudi();
  }

  async function elimina() {
    await eliminaTurno(turno.id);
    await onSalvato();
    onChiudi();
    toast.success('Turno eliminato');
  }

  return (
    // disablePointerDismissal: un clic fuori dal pannello non fa perdere quello che si è scritto.
    <Sheet open disablePointerDismissal onOpenChange={chiudiPannello}>
      <SheetContent showCloseButton={false} className="overflow-y-auto data-[side=right]:w-full">
        <SheetHeader>
          <SheetTitle>{turno ? 'Modifica turno' : 'Nuovo turno'}</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col items-start gap-4 px-4 pb-4">
          <FormSalva onSalva={salva} onAnnulla={onChiudi}>
            <Campo
              etichetta="Giorno"
              name="data"
              opzioni={opzioniGiorni(settimana.settimana.data_inizio)}
              value={campi.data}
              onChange={cambia}
            />
            <div className="grid grid-cols-2 gap-4">
              <Campo etichetta="Ora inizio" name="inizio" type="time" value={campi.inizio} onChange={cambia} />
              <Campo etichetta="Ora fine" name="fine" type="time" value={campi.fine} onChange={cambia} />
            </div>
            {durata > 0 && (
              <p className="text-muted-foreground">
                Durata {scriviOre(durata)}
                {finisceIlGiornoDopo && `: il turno finisce il giorno dopo (${formattaData(dataFine)})`}
              </p>
            )}
            <Campo
              etichetta="Competenza"
              name="competenza_id"
              required
              opzioni={opzioniCompetenze(competenze)}
              value={campi.competenza_id}
              onChange={cambia}
            />
            <Campo
              etichetta="Dipendente (facoltativo)"
              name="dipendente_id"
              opzioni={opzioniDipendenti(dipendenti, turno)}
              value={campi.dipendente_id}
              onChange={cambia}
            />
            <OreResidue
              ore={settimana.riepilogo_ore.find((ore) => ore.dipendente_id === Number(campi.dipendente_id))}
              turno={turno}
              durata={durata}
            />
          </FormSalva>
          {turno && (
            <PulsanteConferma
              testo="Elimina turno"
              domanda="Eliminare questo turno?"
              descrizione="L'operazione non si può annullare."
              onConferma={elimina}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

// Ore residue del dipendente scelto, evidenziate se il turno le supera.
// È solo un suggerimento: l'avviso ufficiale arriva dal backend dopo il salvataggio.
function OreResidue({ ore, turno, durata }) {
  if (!ore) return null; // turno da assegnare

  // Le ore pianificate comprendono già il turno che si sta modificando: senza restituirle conterebbe due volte.
  const giaContato = turno?.dipendente?.id === ore.dipendente_id;
  const oreDelTurno = giaContato ? durataOre(turno.inizio, turno.fine) : 0;
  const residuo = arrotondaOre(ore.monte_ore - ore.ore_pianificate + oreDelTurno);

  // durata 0 = orari ancora da scrivere: il residuo può essere già negativo, ma non c'è un turno da confrontare.
  if (durata > 0 && durata > residuo) {
    return (
      <p role="status" className="rounded-lg bg-avviso px-3 py-2 text-avviso-foreground">
        {ore.nome_completo} ha {scriviOre(residuo)} residue, questo turno è di {scriviOre(durata)}
      </p>
    );
  }
  return (
    <p role="status" className="text-muted-foreground">
      {ore.nome_completo} ha {scriviOre(residuo)} residue{giaContato && ', senza contare questo turno'}
    </p>
  );
}

// I campi del form lavorano con testi: '' = niente di scelto.
function valoriIniziali(turno, data) {
  if (!turno) return { data, inizio: '', fine: '', competenza_id: '', dipendente_id: '' };

  const inizio = inOraItaliana(turno.inizio);
  return {
    data: inizio.data,
    inizio: inizio.ora,
    fine: inOraItaliana(turno.fine).ora,
    competenza_id: String(turno.competenza.id),
    dipendente_id: String(turno.dipendente?.id ?? ''),
  };
}

function opzioniGiorni(lunedi) {
  return GIORNI.map((nome, numero) => {
    const data = aggiungiGiorni(lunedi, numero);
    return { valore: data, testo: `${nome} ${formattaData(data)}` };
  });
}

function opzioniCompetenze(competenze) {
  return [
    { valore: '', testo: 'Scegli…' },
    ...competenze.map((competenza) => ({ valore: competenza.id, testo: competenza.nome })),
  ];
}

// Solo i dipendenti attivi, più quello già assegnato al turno: se è stato disattivato deve comunque vedersi.
function opzioniDipendenti(dipendenti, turno) {
  const assegnabili = dipendenti.filter(
    (dipendente) => dipendente.attivo || dipendente.id === turno?.dipendente?.id,
  );
  return [
    { valore: '', testo: 'Da assegnare' },
    ...assegnabili.map(({ id, matricola, nome, cognome, attivo }) => ({
      valore: id,
      testo: `${matricola} ${nome} ${cognome}${attivo ? '' : ' (inattivo)'}`,
    })),
  ];
}

// scriviOre(4.5)  →  '4,5 h'
function scriviOre(ore) {
  return `${ore.toLocaleString('it-IT')} h`;
}

function mostraEsito(avvisi) {
  if (avvisi.length === 0) {
    toast.success('Turno salvato');
    return;
  }
  toast.warning('Turno salvato', {
    description: avvisi.map((avviso, indice) => <p key={indice}>{avviso.messaggio}</p>),
    duration: 10000, // 10 secondi: c'è da leggere
  });
}
