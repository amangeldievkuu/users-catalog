import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Filters } from '../types';

const schema = z.object({
  name: z.string().optional(),
  email: z.string().optional(),
  country: z.array(z.string()).optional(),
  registeredFrom: z.string().optional(),
  registeredTo: z.string().optional(),
});

const COUNTRIES = ['USA','Canada','UK','Germany','France','Spain','Italy','Poland','Brazil','Mexico','Australia','Japan'];

type Props = {
  initial: Filters;
  onChange: (f: Filters) => void;
  onReset: () => void;
};

export function Filters({ initial, onChange, onReset }: Props) {
  const { register, handleSubmit, reset } = useForm<Filters>({
    resolver: zodResolver(schema),
    defaultValues: initial,
  });

  const submit = handleSubmit((f) => onChange(cleanDates(f)));

  function cleanDates(f: Filters): Filters {
    const from = f.registeredFrom ? new Date(f.registeredFrom) : undefined;
    const to = f.registeredTo ? new Date(f.registeredTo) : undefined;
    return {
      ...f,
      registeredFrom: from ? from.toISOString() : undefined,
      registeredTo: to ? to.toISOString() : undefined,
    };
  }

  return (
    <form onChange={() => submit()} className="filters" style={{ display:'grid', gap:12, marginBottom: 16 }}>
      <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
        <input placeholder="Name (substring)" {...register('name')} />
        <input placeholder="Email (substring)" {...register('email')} />
        <div>
          <label style={{ display:'block', fontWeight:600 }}>Countries:</label>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap', maxWidth: 520 }}>
            {COUNTRIES.map(c => (
              <label key={c} style={{ display:'flex', gap:6, alignItems:'center' }}>
                <input type="checkbox" value={c} {...register('country')} />
                {c}
              </label>
            ))}
          </div>
        </div>
        <div>
          <label>Registered from</label>
          <input type="date" {...register('registeredFrom')} />
        </div>
        <div>
          <label>Registered to</label>
          <input type="date" {...register('registeredTo')} />
        </div>
      </div>

      <div style={{ display:'flex', gap:8 }}>
        <button type="button" onClick={() => { reset({}); onReset(); }}>
          Reset
        </button>
      </div>
    </form>
  );
}
