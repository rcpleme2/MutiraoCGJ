// Pergunta a data de referência antes de gerar planilhas/relatórios de designações.
import React, { useState } from 'react';
import { Modal } from '../ui';

const todayBrt = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());

/** `ask(fn)` abre o diálogo; ao confirmar chama `fn(AAAA-MM-DD)`. Renderize `dialog` no componente. */
export function useRefDate() {
  const [pending, setPending] = useState<((date: string) => unknown) | null>(null);
  const [date, setDate] = useState(todayBrt());
  const ask = (fn: (date: string) => unknown) => { setDate(todayBrt()); setPending(() => fn); };
  const dialog = pending && (
    <Modal title="Data de referência do arquivo" onClose={() => setPending(null)}>
      <form className="space-y-4" onSubmit={e => { e.preventDefault(); const fn = pending; setPending(null); fn(date); }}>
        <p className="text-sm text-muted">
          O arquivo mostrará a unidade em que cada magistrado atua <strong className="text-ink">na data informada</strong>: alterações com vigência até essa data já aparecem com a unidade nova,
          e vinculações que ainda não começaram ou que já terminaram ficam de fora.
        </p>
        <label className="block text-sm font-medium text-ink">Data de referência
          <input type="date" className="input mt-1" value={date} onChange={e => setDate(e.target.value)} required />
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary btn-sm" onClick={() => setPending(null)}>Cancelar</button>
          <button type="submit" className="btn-primary btn-sm" disabled={!date}>Gerar arquivo</button>
        </div>
      </form>
    </Modal>
  );
  return { ask, dialog };
}
