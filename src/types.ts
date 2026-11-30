export type MagistrateStatus = 'Aguardando Conferência' | 'Aprovado' | 'Lista de Espera' | 'Atribuído' | 'Rejeitado' | 'Desistente' | 'Excluído';

export type SupportNeeded = 'Audiência' | 'Sentença' | 'Audiência e Sentença';
export const SUPPORT_OPTIONS: SupportNeeded[] = ['Audiência', 'Sentença', 'Audiência e Sentença'];

/** Período das audiências, comum a magistrados e unidades ("período do expediente" = tarde) */
export type HearingPeriod = 'Manhã' | 'Tarde' | 'Indiferente';
/** Opções no formulário do magistrado */
export const MAGISTRATE_PERIODS: { value: HearingPeriod; label: string }[] = [
  { value: 'Manhã', label: 'De manhã' },
  { value: 'Tarde', label: 'À tarde (expediente)' },
  { value: 'Indiferente', label: 'Indiferente (manhã ou tarde)' },
];
/** Opções no formulário da unidade (mesmos valores, redação própria) */
export const UNIT_PERIODS: { value: HearingPeriod; label: string }[] = [
  { value: 'Manhã', label: 'Período da manhã' },
  { value: 'Tarde', label: 'Período do expediente (tarde)' },
  { value: 'Indiferente', label: 'Indiferente' },
];
/** Rótulo curto, usado nas listas e na vinculação */
export const hearingPeriodLabel = (p?: string) => (p === 'Manhã' ? 'Manhã' : p === 'Tarde' || p === 'Expediente' ? 'Tarde (expediente)' : p === 'Indiferente' ? 'Indiferente' : '');
/** Magistrado e unidade com períodos que não se encaixam (um só de manhã, outro só à tarde) */
export const periodsClash = (a?: string, b?: string) => {
  const n = (p?: string) => (p === 'Expediente' ? 'Tarde' : p);
  return !!a && !!b && n(a) !== 'Indiferente' && n(b) !== 'Indiferente' && n(a) !== n(b);
};
export const supportIncludesHearings = (s?: string) => s === 'Audiência' || s === 'Audiência e Sentença';

export type UnitSelection = 'Em análise' | 'Escolhida' | 'Rejeitada';
export type WorkType = 'Audiência' | 'Sentença' | 'Audiência e Sentença';
/** Atuação do magistrado na unidade: só para audiências ou só para sentença ('Audiência e Sentença' existe apenas em dados antigos) */
export const WORK_TYPES: WorkType[] = ['Audiência', 'Sentença'];

export interface EditionStats {
  magistrates: number;
  units: number;
  matches: number;
  waiting: number;
  pendingUnits: number;
}

export interface Edition {
  id: string;
  title: string;
  description: string;
  openingDate: string;
  closingDate: string;
  isRegistrationOpen: boolean;
  status: 'Em andamento' | 'Encerrada';
  createdAt: string;
  isActive: boolean;
  isInitial?: boolean;
  /** Início da atuação dos magistrados vinculados nesta edição (AAAA-MM-DD) */
  startDate?: string;
  /** Situação real das inscrições (servidor): chave manual + janela de datas em horário de Brasília */
  registration?: { state: 'open' | 'not_yet' | 'ended' | 'paused' | 'closed'; message: string };
  stats?: EditionStats;
}

export interface Magistrate {
  id: string;
  editionId: string;
  name: string;
  nameAsTyped?: string;
  email: string;
  currentLocation: string;
  locationCatalogId?: string;
  locationComarca?: string;
  firstPreference: string;
  secondPreference: string;
  acceptsHearings: boolean;
  hearingPeriod?: HearingPeriod;
  registeredIp?: string;
  declaration?: boolean;
  rejectionReason?: string;
  rejectedAt?: string;
  exclusionReason?: string;
  exclusionSei?: string;
  excludedAt?: string;
  excludedBy?: string;
  createdAt: string;
  status: MagistrateStatus;
  /** Já desistiu antes (mesmo nome): indicação para análise do pedido de nova inscrição */
  priorWithdrawal?: { sei: string; requestDate?: string };
  /** Consulta de status: inscrição feita depois de uma desistência ainda em vigor, aguardando análise */
  afterWithdrawal?: { requestDate: string };
  /** Inscrições com o mesmo nome nesta edição (mesma pessoa) */
  duplicateCount?: number;
  /** Mesma pessoa já vinculada e ativa em outra edição (painel de vinculações) */
  linkedElsewhere?: { editionTitle: string; unit: string; area: string }[];
  editionTitle?: string;
  match?: (Match & { unit?: Unit | null; previous?: { unit: string; area: string; workType: string; until: string; from?: string } }) | null;
}

export interface Unit {
  id: string;
  editionId: string;
  unitName: string;
  judgeName: string;
  email: string;
  comarca: string;
  /** Liga o nome da unidade à comarca (padrão "de") */
  separator?: string;
  /** Unidade do catálogo oficial; ausente = "a padronizar" */
  catalogId?: string;
  /** Inscrições da mesma unidade oficial nesta edição */
  duplicateCount?: number;
  areas: string[];
  supportNeeded: SupportNeeded;
  hearingPeriod?: HearingPeriod;
  description: string;
  registeredIp?: string;
  createdAt: string;
  status: string;
  selection: UnitSelection;
  slots: number;
  rejectionReason?: string;
  rejectedAt?: string;
  carryOver?: boolean;
  pendingDismissed?: { at: string; by?: string; reason?: string };
  carriedToEditionId?: string;
  carriedFromEditionId?: string;
  editionTitle?: string;
  /** Consulta pública: designações vigentes da mesma unidade em outras edições (quando o pedido desta foi rejeitado) */
  linksElsewhere?: { editionTitle: string; area: string; startDate?: string }[];
}

export interface Match {
  id: string;
  editionId: string;
  magistrateId: string;
  unitId: string;
  assignedArea: string;
  workType: WorkType;
  exceptionReason?: string;
  status: string;
  createdAt: string;
}

export interface LogEntry {
  id: string;
  editionId: string | null;
  timestamp: string;
  actor: 'Administração' | 'Público' | 'Sistema';
  category: string;
  description: string;
  ip?: string;
  by?: string;
}

export const PREFERENCE_AREAS = [
  'Cível e Fazenda Pública',
  'Crime',
  'Família e Infância',
  'Juizado Cível, Crime e Fazenda Pública',
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  order?: number;
  published?: boolean;
  updatedAt?: string;
}

export interface PanelRow { /** linha da vigência anterior de uma alteração agendada (só leitura) */ readOnly?: boolean; /** para onde a vinculação foi alterada e a partir de quando */ changeTo?: { unit: string; from: string }; leavingUntil?: string; /** alteração com vigência futura: até a véspera, o magistrado ainda atua na unidade anterior */ previous?: { unit: string; area: string; workType: string; until: string }; id: string; editionId: string; editionTitle: string; magistrateId: string; unitId: string; startDate?: string; /** início efetivo (o da vinculação ou o da edição) */ since?: string; note?: string; postit?: string; postitUpdatedAt?: string; name: string; area: string; unit: string; comarca?: string; separator?: string; workType?: string; firstPreference?: string; secondPreference?: string; preference?: 0 | 1 | 2; /** outras designações vigentes da mesma pessoa */ duplicates?: { editionTitle: string; unit: string; area: string }[] }
export interface Withdrawal { id: string; editionId: string; name: string; area: string; unit: string; sei: string; requestDate?: string; /** última data de atuação */ endDate?: string; /** vinculado até endDate */ scheduled?: boolean; endedAt?: string; createdAt: string }
/** Período de atuação de um magistrado numa unidade (sem fim = em curso) */
export interface ActingPeriod { id: string; name: string; editionId: string; editionTitle: string; area: string; unit: string; workType: string; start?: string; end?: string; endReason: '' | 'Alteração de vinculação' | 'Desistência' | 'Exclusão' | 'Migração para a Turma Recursal'; sei?: string }
export interface Transfer { id: string; editionId: string; magistrateId: string; name: string; /** 'sucessao': mudança para a unidade de uma nova janela, a partir do início da atuação dessa janela */ kind?: 'sucessao'; area: string; toArea?: string; sei?: string; fromUnit: string; toUnit: string; fromWorkType: string; toWorkType: string; effectiveDate: string; createdAt: string }

/* ---------- Mutirão da Turma Recursal ---------- */
export interface RecursalRowCheck { line: number; input: string; turmaInput: string; cnj: string; formatted: string; turma: number | null; state: 'valida' | 'invalida' | 'duplicada'; error?: string; warning?: string }
export interface RecursalCheck { summary: { total: number; valid: number; invalid: number; duplicates: number }; rows: RecursalRowCheck[] }
export interface RecursalProcessView { id: string; cnj: string; formatted: string; turma: number; status: 'Pendente' | 'Distribuído'; submitterName: string; submitterEmail: string; createdAt: string; assignedVolunteerId?: string; assignedAt?: string; volunteerName: string | null; volunteerTurmas: number[] }
export interface RecursalVolunteerView { id: string; name: string; email: string; turmas: number[]; capacity?: number; startDate?: string; migratedFrom?: { endDate: string; units: string; at: string }; status: 'Aguardando' | 'Aprovado' | 'Inativo'; note?: string; createdAt: string; load: number }
export interface RecursalWindowInfo { state: 'not_set' | 'not_yet' | 'open' | 'ended'; message: string; openingDate: string | null; closingDate: string | null }
export interface RecursalOverview {
  window: RecursalWindowInfo;
  counts: { processes: number; pending: number; distributed: number; volunteers: number; approved: number };
  matrix: { turma: number; pending: number; distributed: number; apt: number }[];
  volunteers: RecursalVolunteerView[]; processes: RecursalProcessView[];
  batches: { id: string; source: string; fileName?: string; submitterName: string; submitterEmail: string; total: number; accepted: number; rejected: number; duplicates: number; createdAt: string }[];
}
