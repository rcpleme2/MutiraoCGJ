// Regra de ouro e sugestão de distribuição: o relator NUNCA pode integrar a Turma de origem do processo.
import { S } from '../state.ts';
import { type RecursalProcess, type RecursalVolunteer } from '../types.ts';
import { turmaLabel } from './cnj.ts';

export const loadOf = (volId: string) => S.recursalProcesses.filter((p) => p.assignedVolunteerId === volId).length;
export const hasRoom = (v: RecursalVolunteer, extra = 0) => v.capacity == null || loadOf(v.id) + extra < v.capacity;

/** Motivo de impedimento (null = pode). Não considera capacidade. */
export function blockReason(p: Pick<RecursalProcess, 'turma'>, v: RecursalVolunteer): string | null {
  if (v.status !== 'Aprovado') return 'Voluntário ainda não aprovado.';
  if (v.turmas.includes(p.turma)) return `Atua na ${turmaLabel(p.turma)}, a mesma do processo: designação vedada.`;
  return null;
}
export const canAssign = (p: Pick<RecursalProcess, 'turma'>, v: RecursalVolunteer) => blockReason(p, v) === null;

/** Ano do processo (pelo número CNJ: NNNNNNN-DD.AAAA.J.TR.OOOO) */
export const cnjYear = (cnj: string) => Number(cnj.slice(9, 13)) || 9999;

/**
 * Sorteio da distribuição automática:
 * - os processos mais antigos (pelo ano do número) são distribuídos primeiro; se o limite dos relatores não der para todos, os mais novos ficam de fora;
 * - cada relator recebe, de preferência, processos de uma única Turma (só recebe de outra quando não há relator apto que ainda não tenha Turma diferente);
 * - a carga é igualada em nº de processos; a capacidade informada funciona apenas como limite.
 */
export function suggestDistribution(): { pairs: { processId: string; volunteerId: string }[]; unassignable: { processId: string; reason: string; kind: 'limite' | 'impedimento' }[]; loads: Record<string, number> } {
  const vols = S.recursalVolunteers.filter((v) => v.status === 'Aprovado');
  const extra: Record<string, number> = {};
  const turmasOf: Record<string, Set<number>> = {};
  for (const v of vols) turmasOf[v.id] = new Set(S.recursalProcesses.filter((p) => p.assignedVolunteerId === v.id).map((p) => p.turma));
  const pairs: { processId: string; volunteerId: string }[] = [];
  const unassignable: { processId: string; reason: string; kind: 'limite' | 'impedimento' }[] = [];
  const pending = S.recursalProcesses.filter((p) => p.status === 'Pendente')
    .sort((a, b) => cnjYear(a.cnj) - cnjYear(b.cnj) || a.turma - b.turma || a.cnj.localeCompare(b.cnj));
  for (const p of pending) {
    const apt = vols.filter((v) => canAssign(p, v));
    if (apt.length === 0) { unassignable.push({ processId: p.id, kind: 'impedimento', reason: vols.length ? `Nenhum voluntário aprovado fora da ${turmaLabel(p.turma)}.` : 'Não há voluntários aprovados.' }); continue; }
    const open = apt.filter((v) => hasRoom(v, extra[v.id] ?? 0));
    if (open.length === 0) { unassignable.push({ processId: p.id, kind: 'limite', reason: 'Todos os relatores aptos atingiram o limite de processos (foram priorizados os processos mais antigos).' }); continue; }
    const score = (v: RecursalVolunteer) => loadOf(v.id) + (extra[v.id] ?? 0);
    // 1º: quem ainda não recebeu processo de outra Turma; 2º: menor carga; 3º: nome
    const mixed = (v: RecursalVolunteer) => [...turmasOf[v.id]].some((t) => t !== p.turma) ? 1 : 0;
    open.sort((a, b) => mixed(a) - mixed(b) || score(a) - score(b) || a.name.localeCompare(b.name, 'pt-BR'));
    pairs.push({ processId: p.id, volunteerId: open[0].id });
    extra[open[0].id] = (extra[open[0].id] ?? 0) + 1;
    turmasOf[open[0].id].add(p.turma);
  }
  return { pairs, unassignable, loads: extra };
}

/** Por que um processo pendente não foi (ou não pode ser) distribuído. */
export function explainPending(p: Pick<RecursalProcess, 'turma'>): string {
  const vols = S.recursalVolunteers.filter((v) => v.status === 'Aprovado');
  if (vols.length === 0) return 'Não há voluntários aprovados.';
  const outside = vols.filter((v) => !v.turmas.includes(p.turma));
  if (outside.length === 0) return `Nenhum voluntário aprovado fora da ${turmaLabel(p.turma as number)}.`;
  const apt = outside.filter((v) => canAssign(p, v));
  if (!apt.some((v) => hasRoom(v))) return 'Todos os relatores aptos atingiram o limite de processos.';
  return 'Aguardando distribuição.';
}
