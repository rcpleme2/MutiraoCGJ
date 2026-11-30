// Navegação da administração: menu lateral agrupado por tarefa, ajuda por tela, busca global e lista "O que fazer agora".
import { useMemo, useState } from 'react';
import { ChevronRight, HelpCircle, Menu, Search, Settings2, X } from 'lucide-react';
import { type Sub } from './shared';

export type RecView = 'panel' | 'distribution' | 'processes' | 'volunteers';
export type LinkViewId = 'panel' | 'link' | 'waiting';

export interface NavItem { key: string; label: string; sub: Sub; subs: Sub[]; child?: boolean; badge?: number; tone?: 'red' | 'warn'; help: string }
export interface NavGroup { label: string; items: NavItem[] }
export interface NavCounts { pendingMags: number; pendingUnits: number; unitsNoMagistrate: number; unitsDismissed: number; waiting: number; recPending: number; recVolunteers: number }

/** Menu enxuto: itens principais e um subitem; o restante virou aba interna de cada tela. */
export function buildNav(c: NavCounts): NavGroup[] {
  return [
    { label: '', items: [
      { key: 'home', label: 'Início', sub: 'overview', subs: ['overview'], help: 'Resumo do mutirão e lista do que está esperando por você.' },
      { key: 'editions', label: 'Janelas de inscrição', sub: 'editions', subs: ['editions'], help: 'Períodos de inscrição do mutirão: datas de abertura e encerramento e a janela vigente no portal.' },
      { key: 'magistrates', label: 'Magistrados', sub: 'magistrates', subs: ['magistrates'], badge: c.pendingMags, tone: 'warn', help: 'Inscrições de magistrados voluntários. Primeiro passo: aprovar ou rejeitar as que aguardam conferência. Há importação de lotações por planilha.' },
      { key: 'mag-waiting', label: 'Aguardando vinculação', sub: 'matches', subs: ['magistrates'], child: true, badge: c.waiting, tone: 'warn', help: 'Magistrados aprovados que ainda não têm unidade e, na outra aba, todas as unidades inscritas para escolher e vincular.' },
      { key: 'units', label: 'Unidades', sub: 'units', subs: ['units', 'matches'], badge: c.unitsNoMagistrate + c.pendingUnits, tone: c.unitsNoMagistrate ? 'red' : 'warn', help: 'Unidades que pediram apoio: triagem, vinculação de magistrados e pendências dispensadas, cada uma em sua aba.' },
      { key: 'matches', label: 'Vinculações vigentes', sub: 'matches', subs: ['matches'], help: 'Quem atua em qual unidade hoje, com alterações, desistentes, histórico de atuação e importação de planilha.' },
      { key: 'titulares', label: 'Magistrados - situação peculiar', sub: 'titulares', subs: ['titulares'], help: 'Magistrados voluntários que também representam uma unidade escolhida e vinculada, separados em ativos e inativos. Há relatório em PDF e XLSX.' },
    ] },
    { label: '', items: [
      { key: 'recursal', label: 'Turma Recursal', sub: 'recursal', subs: ['recursal'], badge: c.recPending + c.recVolunteers, tone: 'warn', help: 'Mutirão da Turma Recursal: prazo, processos enviados, voluntários e distribuição aos relatores. O relator nunca atua na Turma do processo.' },
      { key: 'cadastros', label: 'Cadastros e qualidade', sub: 'catalog', subs: ['catalog', 'standardize'], help: 'Lista oficial de comarcas e unidades e correção de grafias de nomes para evitar duplicidades.' },
      { key: 'faq', label: 'Perguntas frequentes', sub: 'faq', subs: ['faq'], help: 'Perguntas e respostas publicadas no portal.' },
      { key: 'sistema', label: 'Sistema', sub: 'log', subs: ['log', 'backup', 'users'], help: 'Registro de atividades, backup e usuários da administração (backup e usuários, só para administradores).' },
    ] },
  ];
}

/** Abas internas de uma tela */
export function InnerTabs({ tabs, active, onChange, label }: { tabs: { id: string; label: string; badge?: number }[]; active: string; onChange: (id: string) => void; label: string }) {
  return (
    <div className="flex flex-wrap gap-1 border-b border-line" role="tablist" aria-label={label}>
      {tabs.map(t => (
        <button key={t.id} type="button" role="tab" aria-selected={active === t.id} onClick={() => onChange(t.id)}
          className={`px-4 py-2.5 text-sm whitespace-nowrap border-b-2 -mb-px transition-colors ${active === t.id ? 'border-bronze text-ink font-medium' : 'border-transparent text-muted hover:text-ink'}`}>
          {t.label}{!!t.badge && <span className="ml-1.5 text-[11px] tabular-nums rounded-full px-1.5 py-0.5 bg-warn-soft text-warn">{t.badge}</span>}
        </button>
      ))}
    </div>
  );
}

export interface SearchHit { label: string; detail: string; item: string; unitId?: string }

export function AdminSidebar({ groups, activeKey, hidden, onGo, onCustomize, search }: {
  groups: NavGroup[]; activeKey: string; hidden: string[]; onGo: (key: string) => void; onCustomize: () => void; search: (q: string) => SearchHit[];
}) {
  const [open, setOpen] = useState(false); // menu recolhido em telas estreitas
  const [q, setQ] = useState('');
  const hits = useMemo(() => (q.trim().length >= 2 ? search(q.trim()).slice(0, 8) : []), [q, search]);
  const active = groups.flatMap(g => g.items).find(i => i.key === activeKey);
  const go = (k: string) => { onGo(k); setOpen(false); setQ(''); };
  return (
    <aside className="lg:sticky lg:top-20 self-start mb-4 lg:mb-0">
      <button type="button" className="lg:hidden btn-secondary w-full justify-between flex items-center" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="flex items-center gap-2">{open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />} Menu · {active?.label}</span>
      </button>
      <nav aria-label="Menu da administração" className={`${open ? 'block' : 'hidden'} lg:block card p-2 mt-2 lg:mt-0 max-h-[calc(100vh-7rem)] overflow-y-auto`}>
        <div className="relative p-1.5">
          <Search className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input type="search" aria-label="Buscar magistrado, unidade ou processo" placeholder="Buscar em tudo…" className="input !pl-9 !py-1.5 text-sm" value={q} onChange={e => setQ(e.target.value)} />
          {hits.length > 0 && (
            <ul className="absolute z-20 left-1.5 right-1.5 top-full mt-1 bg-surface border border-line rounded-md shadow-lg max-h-72 overflow-auto" role="listbox">
              {hits.map((h, i) => (
                <li key={i}><button type="button" className="w-full text-left px-3 py-2 hover:bg-paper text-sm" onClick={() => { onGo(h.item + (h.unitId ? `|${h.unitId}` : '')); setQ(''); setOpen(false); }}>
                  <div className="font-medium truncate">{h.label}</div><div className="text-[11px] text-muted truncate">{h.detail}</div></button></li>
              ))}
            </ul>
          )}
          {q.trim().length >= 2 && hits.length === 0 && <div className="absolute z-20 left-1.5 right-1.5 top-full mt-1 bg-surface border border-line rounded-md p-3 text-xs text-muted">Nada encontrado.</div>}
        </div>
        {groups.map((g, gi) => {
          const items = g.items.filter(i => !i.subs.every(sb => hidden.includes(sb)));
          if (items.length === 0) return null;
          return (
            <div key={gi} className={gi > 0 ? 'mt-2 pt-2 border-t border-line' : ''}>
              {items.map(i => (
                <button key={i.key} type="button" onClick={() => go(i.key)} aria-current={activeKey === i.key ? 'page' : undefined}
                  className={`w-full flex items-center gap-2 py-2 rounded-md text-sm text-left transition-colors ${i.child ? 'pl-7 pr-3 text-[13px]' : 'px-3'} ${activeKey === i.key ? 'bg-bronze-soft text-navy font-semibold' : i.child ? 'text-muted hover:bg-paper' : 'text-ink hover:bg-paper'}`}>
                  <span className="flex-1 min-w-0 truncate">{i.label}</span>
                  {!!i.badge && <span className={`text-[11px] tabular-nums rounded-full px-2 py-0.5 ${i.tone === 'red' ? 'bg-danger-soft text-danger' : 'bg-warn-soft text-warn'}`} aria-label={`${i.badge} pendente(s)`}>{i.badge}</span>}
                </button>
              ))}
            </div>
          );
        })}
        <div className="border-t border-line mt-2 pt-1">
          <button type="button" className="w-full flex items-center gap-2 px-3 py-2 text-xs text-muted hover:text-ink" onClick={onCustomize}><Settings2 className="w-4 h-4" /> Personalizar menu</button>
        </div>
      </nav>
    </aside>
  );
}

/** Trilha "Grupo › Tela" e linha de ajuda recolhível (a escolha de recolher fica no navegador) */
export function ScreenHeader({ group, item, hiddenHelp, onToggleHelp }: { group: string; item: NavItem; hiddenHelp: boolean; onToggleHelp: () => void }) {
  return (
    <div className="space-y-2">
      <div className="text-xs text-muted flex items-center gap-1">{group && <>{group}<ChevronRight className="w-3 h-3" /></>}<strong className="text-ink font-medium">{item.label}</strong></div>
      {hiddenHelp ? (
        <button type="button" className="text-xs text-bronze hover:underline inline-flex items-center gap-1" onClick={onToggleHelp}><HelpCircle className="w-3.5 h-3.5" /> Para que serve esta tela?</button>
      ) : (
        <div className="bg-bronze-soft rounded-md px-4 py-2.5 text-sm flex items-start gap-3" role="note">
          <HelpCircle className="w-4 h-4 text-bronze mt-0.5 shrink-0" />
          <p className="flex-1"><strong className="text-bronze">Para que serve:</strong> {item.help}</p>
          <button type="button" className="text-xs text-muted hover:text-ink shrink-0" onClick={onToggleHelp}>Ocultar</button>
        </div>
      )}
    </div>
  );
}

export interface Todo { tone: 'red' | 'warn' | 'ok'; title: string; where: string; key: string }
export function TodoList({ todos, onGo }: { todos: Todo[]; onGo: (key: string) => void }) {
  const open = todos.filter(t => t.tone !== 'ok');
  return (
    <section aria-label="O que fazer agora" className="space-y-3">
      <h2 className="text-xl font-serif font-semibold text-navy">{open.length ? `O que fazer agora (${open.length})` : 'Nada pendente no momento'}</h2>
      <div className="grid gap-2">
        {todos.map((t, i) => (
          <button key={i} type="button" onClick={() => onGo(t.key)} className="card p-3.5 flex items-center gap-3 text-left hover:border-navy/40 transition-colors">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${t.tone === 'red' ? 'bg-danger' : t.tone === 'warn' ? 'bg-warn' : 'bg-ok'}`} aria-hidden="true" />
            <span className="flex-1 min-w-0"><span className="block font-medium">{t.title}</span><span className="block text-xs text-muted">{t.where}</span></span>
            <span className="text-xs text-bronze whitespace-nowrap">{t.tone === 'ok' ? 'Ver' : 'Abrir'} →</span>
          </button>
        ))}
      </div>
    </section>
  );
}
