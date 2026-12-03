// components/Campo.jsx · etichetta + campo di un form. Con `opzioni` diventa un menu a tendina.
// Uso: <Campo etichetta="Nome" name="nome" defaultValue="Mario" />
//      <Campo etichetta="Giorno" name="giorno" opzioni={[{ valore: 0, testo: 'Lunedì' }]} />
import { useId } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';

export default function Campo({ etichetta, opzioni, ...proprieta }) {
  const id = useId(); // id unico che collega l'etichetta al suo campo

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{etichetta}</Label>
      {opzioni ? (
        <NativeSelect id={id} className="w-full" {...proprieta}>
          {opzioni.map((opzione) => (
            <NativeSelectOption key={opzione.valore} value={opzione.valore}>
              {opzione.testo}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      ) : (
        <Input id={id} required {...proprieta} />
      )}
    </div>
  );
}
