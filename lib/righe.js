// lib/righe.js · le righe dei dipendenti, uguali per la timeline del giorno e per la tabella della settimana.

/**
 * Una riga per dipendente: le sue ore, i suoi dati e quali dei `turni` ricevuti sono suoi.
 * riepilogo_ore contiene i dipendenti attivi più i disattivati che hanno ancora turni nella settimana.
 */
export function creaRighe(riepilogo_ore, dipendenti, turni) {
  return riepilogo_ore.map((ore) => ({
    ore,
    dipendente: dipendenti.find((dipendente) => dipendente.id === ore.dipendente_id),
    turni: turni.filter((turno) => turno.dipendente?.id === ore.dipendente_id),
  }));
}

// Filtro per competenza: chi la possiede, più chi ha comunque un turno in quella competenza. null = nessun filtro.
export function rispettaFiltro(riga, competenzaId) {
  return (
    competenzaId === null ||
    riga.dipendente?.competenze.some((competenza) => competenza.id === competenzaId) ||
    riga.turni.some((turno) => turno.competenza.id === competenzaId)
  );
}
