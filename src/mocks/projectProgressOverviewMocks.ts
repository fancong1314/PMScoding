/**
 * 项目进度总览看板 — 严格按《贵港钢铁工程项目管理系统（PMS）项目进度总览看板设计方案》
 * 页面1：多项目汇总；页面2：单项目进度看板。未在文档出现的指标不纳入。
 */

import {
  CONTRACT_LIFECYCLE_STAGES,
  getContractOverviewById,
  getContractStageIndex,
  type ContractLifecycleStage,
  type ContractOverviewRecord,
} from '@/mocks/contractOverviewMocks';
import {
  OVERVIEW_LIFECYCLE_STAGES,
  getLifecycleStageIndex,
  initiationOverviewRecords,
  type InitiationOverviewRecord,
  type OverviewLifecycleStage,
} from '@/mocks/initiationOverviewMocks';

/** 进度状态（文档口径） */
export type ProgressStatus = 'normal' | 'warning' | 'delay';

export const progressStatusMap: Record<
  ProgressStatus,
  { label: string; cls: string; dot: string }
> = {
  normal: { label: '正常', cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200', dot: 'bg-emerald-500' },
  warning: { label: '预警', cls: 'bg-amber-50 text-amber-700 border border-amber-200', dot: 'bg-amber-500' },
  delay: { label: '延期', cls: 'bg-red-50 text-red-700 border border-red-200', dot: 'bg-red-500' },
};

/** 文档筛选：新建/技改/大中修/零星/零固 */
export const PROGRESS_PROJECT_CATEGORIES = ['新建', '技改', '大中修', '零星', '零固'] as const;
export type ProgressProjectCategory = (typeof PROGRESS_PROJECT_CATEGORIES)[number];

/** 文档区2合同阶段对齐柱状图阶段 */
export const CONTRACT_ALIGN_STAGES: { key: ContractLifecycleStage; label: string }[] = [
  { key: 'started', label: '开工' },
  { key: 'unit_debug', label: '单体调试' },
  { key: 'cold_commission', label: '冷态大联调' },
  { key: 'hot_load', label: '热试' },
  { key: 'finished', label: '完工' },
  { key: 'func_check', label: '功能考核' },
  { key: 'acceptance', label: '验收' },
];

/** 进行中：开工~完工（含两端） */
const IN_PROGRESS_STAGES: OverviewLifecycleStage[] = [
  'started',
  'unit_debug',
  'cold_commission',
  'hot_test',
  'finished',
];

const PROJECT_CONTRACT_MAP: Record<string, string[]> = {
  'ov-01': ['cd-001', 'cd-005'],
  'ov-02': ['cd-002', 'cd-006'],
  'ov-03': ['cd-004'],
  'ov-04': ['cd-001', 'cd-007'],
  'ov-05': ['cd-010'],
  'ov-06': ['cd-003', 'cd-009'],
  'ov-07': ['cd-011', 'cd-012'],
  'ov-08': ['cd-009'],
  'ov-09': ['cd-005', 'cd-013'],
  'ov-10': ['cd-001', 'cd-006', 'cd-007'],
};

/** 文档所需项目扩展字段（演示） */
interface ProjectProgressSeed {
  category: ProgressProjectCategory;
  actualStartDate: string;
  revisedEndDate: string;
  actualFinishDate: string;
  delayApplyCount: number;
  /** 末份合同是否已达完工（文档：最后一个合同为完工则代表项目完工） */
  lastContractFinished: boolean;
  stageDates: Partial<Record<OverviewLifecycleStage, string>>;
}

const PROJECT_PROGRESS_SEED: Record<string, ProjectProgressSeed> = {
  'ov-01': {
    category: '技改',
    actualStartDate: '2020-12-20',
    revisedEndDate: '2021-12-20',
    actualFinishDate: '2021-12-25',
    delayApplyCount: 1,
    lastContractFinished: true,
    stageDates: {
      approved: '2021-11-22',
      started: '2020-12-20',
      unit_debug: '2021-06-01',
      cold_commission: '2021-08-15',
      hot_test: '2021-10-10',
      finished: '2021-12-25',
      completed: '2021-12-28',
    },
  },
  'ov-02': {
    category: '技改',
    actualStartDate: '2022-04-10',
    revisedEndDate: '2023-05-31',
    actualFinishDate: '',
    delayApplyCount: 2,
    lastContractFinished: false,
    stageDates: {
      approved: '2022-03-15',
      started: '2022-04-10',
      unit_debug: '2023-01-20',
    },
  },
  'ov-03': {
    category: '新建',
    actualStartDate: '',
    revisedEndDate: '',
    actualFinishDate: '',
    delayApplyCount: 0,
    lastContractFinished: false,
    stageDates: { approved: '2023-06-08' },
  },
  'ov-04': {
    category: '大中修',
    actualStartDate: '2024-02-20',
    revisedEndDate: '2024-09-30',
    actualFinishDate: '',
    delayApplyCount: 1,
    lastContractFinished: false,
    stageDates: { approved: '2024-01-20', started: '2024-02-20' },
  },
  'ov-05': {
    category: '零固',
    actualStartDate: '2024-06-05',
    revisedEndDate: '2024-12-15',
    actualFinishDate: '',
    delayApplyCount: 1,
    lastContractFinished: false,
    stageDates: {
      approved: '2024-05-12',
      started: '2024-06-05',
      unit_debug: '2024-09-01',
      cold_commission: '2024-11-10',
    },
  },
  'ov-06': {
    category: '技改',
    actualStartDate: '2025-03-08',
    revisedEndDate: '2026-02-28',
    actualFinishDate: '',
    delayApplyCount: 2,
    lastContractFinished: false,
    stageDates: {
      approved: '2025-02-18',
      started: '2025-03-08',
      unit_debug: '2025-07-01',
      cold_commission: '2025-09-20',
      hot_test: '2025-11-15',
    },
  },
  'ov-07': {
    category: '新建',
    actualStartDate: '',
    revisedEndDate: '',
    actualFinishDate: '',
    delayApplyCount: 0,
    lastContractFinished: false,
    stageDates: { approved: '2025-08-05' },
  },
  'ov-08': {
    category: '零固',
    actualStartDate: '2025-12-05',
    revisedEndDate: '2026-04-15',
    actualFinishDate: '2026-04-08',
    delayApplyCount: 1,
    lastContractFinished: true,
    stageDates: {
      approved: '2025-11-11',
      started: '2025-12-05',
      unit_debug: '2026-01-20',
      cold_commission: '2026-02-15',
      hot_test: '2026-03-01',
      finished: '2026-04-08',
      completed: '2026-04-12',
      post_eval: '2026-05-01',
    },
  },
  'ov-09': {
    category: '零星',
    actualStartDate: '2026-02-10',
    revisedEndDate: '2027-01-31',
    actualFinishDate: '2026-11-20',
    delayApplyCount: 0,
    lastContractFinished: true,
    stageDates: {
      approved: '2026-01-09',
      started: '2026-02-10',
      unit_debug: '2026-06-01',
      cold_commission: '2026-08-01',
      hot_test: '2026-09-15',
      finished: '2026-11-20',
    },
  },
  'ov-10': {
    category: '新建',
    actualStartDate: '2026-04-08',
    revisedEndDate: '',
    actualFinishDate: '',
    delayApplyCount: 0,
    lastContractFinished: false,
    stageDates: { approved: '2026-03-01', started: '2026-04-08' },
  },
};

/** 合同展开统计演示 */
interface ContractExpandSeed {
  delayApplyCount: number;
  changeCount: number;
  pricingCount: number;
  taskTotal: number;
  taskDone: number;
  aheadCount: number;
  deductNetCount: number;
  delay3DaysCount: number;
  delayCount: number;
  overdueTasks: { id: string; name: string; owner: string; overdueDays: number }[];
}

const CONTRACT_EXPAND_SEED: Record<string, ContractExpandSeed> = {
  'cd-001': {
    delayApplyCount: 1,
    changeCount: 2,
    pricingCount: 3,
    taskTotal: 48,
    taskDone: 36,
    aheadCount: 5,
    deductNetCount: 2,
    delay3DaysCount: 4,
    delayCount: 6,
    overdueTasks: [
      { id: 't1', name: '炉壳内衬砌筑收尾', owner: '南京钢铁建设', overdueDays: 12 },
      { id: 't2', name: '热风管道保温验收', owner: '监理组', overdueDays: 5 },
    ],
  },
  'cd-002': {
    delayApplyCount: 2,
    changeCount: 1,
    pricingCount: 2,
    taskTotal: 36,
    taskDone: 22,
    aheadCount: 2,
    deductNetCount: 1,
    delay3DaysCount: 3,
    delayCount: 5,
    overdueTasks: [
      { id: 't3', name: '基础混凝土强度复检', owner: '江苏建工', overdueDays: 8 },
    ],
  },
  'cd-003': {
    delayApplyCount: 0,
    changeCount: 1,
    pricingCount: 1,
    taskTotal: 28,
    taskDone: 18,
    aheadCount: 3,
    deductNetCount: 0,
    delay3DaysCount: 2,
    delayCount: 3,
    overdueTasks: [],
  },
  'cd-004': {
    delayApplyCount: 0,
    changeCount: 0,
    pricingCount: 1,
    taskTotal: 20,
    taskDone: 4,
    aheadCount: 0,
    deductNetCount: 0,
    delay3DaysCount: 1,
    delayCount: 2,
    overdueTasks: [{ id: 't4', name: 'PLC 程序联调', owner: '宝信软件', overdueDays: 3 }],
  },
  'cd-005': {
    delayApplyCount: 0,
    changeCount: 0,
    pricingCount: 2,
    taskTotal: 32,
    taskDone: 30,
    aheadCount: 4,
    deductNetCount: 1,
    delay3DaysCount: 0,
    delayCount: 1,
    overdueTasks: [],
  },
  'cd-006': {
    delayApplyCount: 1,
    changeCount: 2,
    pricingCount: 1,
    taskTotal: 40,
    taskDone: 25,
    aheadCount: 1,
    deductNetCount: 2,
    delay3DaysCount: 3,
    delayCount: 4,
    overdueTasks: [
      { id: 't5', name: '除尘器基础浇筑', owner: '中冶天工', overdueDays: 15 },
    ],
  },
  'cd-007': {
    delayApplyCount: 1,
    changeCount: 3,
    pricingCount: 2,
    taskTotal: 52,
    taskDone: 20,
    aheadCount: 2,
    deductNetCount: 1,
    delay3DaysCount: 5,
    delayCount: 7,
    overdueTasks: [
      { id: 't6', name: '锅炉本体安装', owner: '哈锅', overdueDays: 20 },
      { id: 't7', name: '汽水管道焊接', owner: '哈锅', overdueDays: 9 },
    ],
  },
  'cd-009': {
    delayApplyCount: 0,
    changeCount: 1,
    pricingCount: 0,
    taskTotal: 16,
    taskDone: 12,
    aheadCount: 1,
    deductNetCount: 0,
    delay3DaysCount: 1,
    delayCount: 1,
    overdueTasks: [],
  },
  'cd-010': {
    delayApplyCount: 0,
    changeCount: 0,
    pricingCount: 1,
    taskTotal: 18,
    taskDone: 10,
    aheadCount: 0,
    deductNetCount: 0,
    delay3DaysCount: 2,
    delayCount: 2,
    overdueTasks: [{ id: 't8', name: '机房综合布线', owner: '华为', overdueDays: 4 }],
  },
  'cd-011': {
    delayApplyCount: 0,
    changeCount: 1,
    pricingCount: 1,
    taskTotal: 30,
    taskDone: 8,
    aheadCount: 0,
    deductNetCount: 0,
    delay3DaysCount: 2,
    delayCount: 3,
    overdueTasks: [],
  },
  'cd-012': {
    delayApplyCount: 0,
    changeCount: 0,
    pricingCount: 0,
    taskTotal: 14,
    taskDone: 3,
    aheadCount: 0,
    deductNetCount: 0,
    delay3DaysCount: 1,
    delayCount: 1,
    overdueTasks: [],
  },
  'cd-013': {
    delayApplyCount: 1,
    changeCount: 2,
    pricingCount: 2,
    taskTotal: 44,
    taskDone: 28,
    aheadCount: 3,
    deductNetCount: 1,
    delay3DaysCount: 2,
    delayCount: 4,
    overdueTasks: [{ id: 't9', name: '装卸平台钢结构', owner: '中交一航局', overdueDays: 6 }],
  },
};

function parseDay(d: string): number | null {
  if (!d) return null;
  const t = new Date(d).getTime();
  return Number.isNaN(t) ? null : t;
}

function daysBetween(a: string, b: string): number | null {
  const t1 = parseDay(a);
  const t2 = parseDay(b);
  if (t1 == null || t2 == null) return null;
  return Math.round((t2 - t1) / (24 * 3600 * 1000));
}

function todayIso(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function getSeed(projectId: string): ProjectProgressSeed {
  return (
    PROJECT_PROGRESS_SEED[projectId] || {
      category: '技改',
      actualStartDate: '',
      revisedEndDate: '',
      actualFinishDate: '',
      delayApplyCount: 0,
      lastContractFinished: false,
      stageDates: {},
    }
  );
}

function getContractsForProject(projectId: string): ContractOverviewRecord[] {
  return (PROJECT_CONTRACT_MAP[projectId] || [])
    .map((id) => getContractOverviewById(id))
    .filter((c): c is ContractOverviewRecord => !!c);
}

/**
 * 是否逾期：项目修正完工日期对比项目实际完工日期
 * - 有实际完工：实际 > 修正(或计划) → 逾期
 * - 无实际完工：今天 > 修正(或计划) → 逾期
 */
export function calcProjectOverdue(
  revisedEndDate: string,
  planEndDate: string,
  actualFinishDate: string,
): { overdue: boolean; delayDays: number } {
  const baseline = revisedEndDate || planEndDate;
  if (!baseline) return { overdue: false, delayDays: 0 };
  if (actualFinishDate) {
    const d = daysBetween(baseline, actualFinishDate) ?? 0;
    return d > 0 ? { overdue: true, delayDays: d } : { overdue: false, delayDays: 0 };
  }
  const d = daysBetween(baseline, todayIso()) ?? 0;
  return d > 0 ? { overdue: true, delayDays: d } : { overdue: false, delayDays: 0 };
}

/** 进度状态：延期 / 预警(临近30天) / 正常 */
export function calcProgressStatus(
  overdue: boolean,
  delayDays: number,
  revisedEndDate: string,
  planEndDate: string,
  actualFinishDate: string,
): ProgressStatus {
  if (overdue || delayDays > 0) return 'delay';
  if (actualFinishDate) return 'normal';
  const baseline = revisedEndDate || planEndDate;
  const remain = daysBetween(todayIso(), baseline);
  if (remain != null && remain >= 0 && remain <= 30) return 'warning';
  return 'normal';
}

export interface ProjectProgressListItem {
  project: InitiationOverviewRecord;
  category: ProgressProjectCategory;
  stageLabel: string;
  year: string;
  approvalDate: string;
  planStartDate: string;
  planEndDate: string;
  actualStartDate: string;
  revisedEndDate: string;
  actualFinishDate: string;
  completionDate: string;
  delayApplyCount: number;
  overdue: boolean;
  delayDays: number;
  progressStatus: ProgressStatus;
  stageDates: Partial<Record<OverviewLifecycleStage, string>>;
  contractCount: number;
}

export interface ContractLagItem {
  contractId: string;
  contractName: string;
  stageLabel: string;
  delayDays: number;
}

export interface ContractProgressRow {
  contract: ContractOverviewRecord;
  category: ProgressProjectCategory;
  stageLabel: string;
  planStartDate: string;
  planEndDate: string;
  actualStartDate: string;
  revisedEndDate: string;
  actualEndDate: string;
  acceptanceDate: string;
  delayApplyCount: number;
  changeCount: number;
  pricingCount: number;
  taskTotal: number;
  overdue: boolean;
  startDelayed: boolean;
  delayDays: number;
  progressStatus: ProgressStatus;
  expand: {
    aheadCount: number;
    deductNetCount: number;
    delay3DaysCount: number;
    delayCount: number;
    taskDone: number;
    taskCompletionRate: number;
    overdueTasks: { id: string; name: string; owner: string; overdueDays: number }[];
  };
}

export interface ProjectProgressBoard {
  listItem: ProjectProgressListItem;
  lagContracts: ContractLagItem[];
  stageAlign: { key: string; label: string; count: number }[];
  contracts: ContractProgressRow[];
}

function buildListItem(project: InitiationOverviewRecord): ProjectProgressListItem {
  const seed = getSeed(project.id);
  const contracts = getContractsForProject(project.id);
  const { overdue, delayDays } = calcProjectOverdue(
    seed.revisedEndDate,
    project.endDate,
    seed.actualFinishDate,
  );
  const progressStatus = calcProgressStatus(
    overdue,
    delayDays,
    seed.revisedEndDate,
    project.endDate,
    seed.actualFinishDate,
  );
  const stageIdx = Math.max(0, getLifecycleStageIndex(project.lifecycleStage));
  return {
    project,
    category: seed.category,
    stageLabel: OVERVIEW_LIFECYCLE_STAGES[stageIdx]?.label || '已立项',
    year: (project.approvalDate || project.startDate || '').slice(0, 4),
    approvalDate: project.approvalDate,
    planStartDate: project.startDate,
    planEndDate: project.endDate,
    actualStartDate: seed.actualStartDate,
    revisedEndDate: seed.revisedEndDate,
    actualFinishDate: seed.actualFinishDate,
    completionDate: project.completionDate,
    delayApplyCount: seed.delayApplyCount,
    overdue,
    delayDays,
    progressStatus,
    stageDates: seed.stageDates,
    contractCount: contracts.length,
  };
}

export function getProjectProgressList(): ProjectProgressListItem[] {
  return initiationOverviewRecords.map(buildListItem);
}

export interface ProgressFilter {
  category?: ProgressProjectCategory | '';
  stage?: OverviewLifecycleStage | '';
  progressStatus?: ProgressStatus | '';
  year?: string;
  keyword?: string;
}

export function filterProjectProgressList(
  list: ProjectProgressListItem[],
  f: ProgressFilter,
): ProjectProgressListItem[] {
  return list.filter((r) => {
    if (f.category && r.category !== f.category) return false;
    if (f.stage && r.project.lifecycleStage !== f.stage) return false;
    if (f.progressStatus && r.progressStatus !== f.progressStatus) return false;
    if (f.year && r.year !== f.year) return false;
    if (f.keyword) {
      const k = f.keyword.trim();
      if (
        k &&
        !r.project.projectName.includes(k) &&
        !r.project.approvalNo.includes(k) &&
        !r.project.projectManager.includes(k)
      ) {
        return false;
      }
    }
    return true;
  });
}

/** 默认排序：延期置顶，其次预警 */
export function sortProjectProgressList(list: ProjectProgressListItem[]): ProjectProgressListItem[] {
  const rank = (s: ProgressStatus) => (s === 'delay' ? 0 : s === 'warning' ? 1 : 2);
  return [...list].sort((a, b) => {
    const rd = rank(a.progressStatus) - rank(b.progressStatus);
    if (rd !== 0) return rd;
    return b.delayDays - a.delayDays;
  });
}

export function getProjectProgressKpis(list: ProjectProgressListItem[]) {
  /** 已完工：项目阶段≥完工，或已有实际完工日，或末份合同已完工（演示 seed） */
  const isFinished = (r: ProjectProgressListItem) => {
    const stage = r.project.lifecycleStage;
    if (stage === 'finished' || stage === 'completed' || stage === 'post_eval') return true;
    if (r.actualFinishDate) return true;
    return getSeed(r.project.id).lastContractFinished;
  };
  return {
    /** 项目立项总数 */
    total: list.length,
    /** 进行中：开工~完工 */
    inProgress: list.filter((r) => IN_PROGRESS_STAGES.includes(r.project.lifecycleStage)).length,
    /** 已开工 */
    started: list.filter((r) => r.project.lifecycleStage === 'started').length,
    /** 已完工 */
    finished: list.filter((r) => isFinished(r)).length,
    /** 已竣工 */
    completed: list.filter((r) => r.project.lifecycleStage === 'completed').length,
    /** 预警/延期 */
    warningOrDelay: list.filter(
      (r) => r.progressStatus === 'warning' || r.progressStatus === 'delay',
    ).length,
  };
}

export function getStageDistribution(list: ProjectProgressListItem[]) {
  return OVERVIEW_LIFECYCLE_STAGES.map((s) => ({
    key: s.key,
    label: s.label,
    count: list.filter((r) => r.project.lifecycleStage === s.key).length,
  }));
}

/** 健康度：正常 / 延期（文档环形图口径）；预警单独计入预警计数供图例可选展示为延期侧 */
export function getHealthDistribution(list: ProjectProgressListItem[]) {
  const normal = list.filter((r) => r.progressStatus === 'normal').length;
  const warning = list.filter((r) => r.progressStatus === 'warning').length;
  const delay = list.filter((r) => r.progressStatus === 'delay').length;
  return [
    { key: 'normal' as const, label: '正常', count: normal, color: '#10b981' },
    { key: 'warning' as const, label: '预警', count: warning, color: '#f59e0b' },
    { key: 'delay' as const, label: '延期', count: delay, color: '#ef4444' },
  ];
}

/** 延期 TOP N：按工期偏差天数降序 */
export function getDelayTop(list: ProjectProgressListItem[], n = 5): ProjectProgressListItem[] {
  return [...list]
    .filter((r) => r.delayDays > 0 || r.progressStatus === 'delay')
    .sort((a, b) => b.delayDays - a.delayDays)
    .slice(0, n);
}

function defaultExpand(contractId: string): ContractExpandSeed {
  return (
    CONTRACT_EXPAND_SEED[contractId] || {
      delayApplyCount: 0,
      changeCount: 0,
      pricingCount: 0,
      taskTotal: 12,
      taskDone: 6,
      aheadCount: 1,
      deductNetCount: 0,
      delay3DaysCount: 1,
      delayCount: 1,
      overdueTasks: [],
    }
  );
}

function buildContractRow(
  c: ContractOverviewRecord,
  category: ProgressProjectCategory,
): ContractProgressRow {
  const d = c.executionDates;
  const expand = defaultExpand(c.id);
  const baseline = d.revisedEndDate || d.planEndDate;
  const actualEnd = d.actualEndDate || d.acceptanceDate;
  let delayDays = 0;
  let overdue = false;
  if (baseline) {
    if (actualEnd) {
      const gap = daysBetween(baseline, actualEnd) ?? 0;
      if (gap > 0) {
        overdue = true;
        delayDays = gap;
      }
    } else {
      const gap = daysBetween(baseline, todayIso()) ?? 0;
      if (gap > 0) {
        overdue = true;
        delayDays = gap;
      }
    }
  }
  const startDelayed =
    !!d.planStartDate &&
    !!d.actualStartDate &&
    (daysBetween(d.planStartDate, d.actualStartDate) ?? 0) > 0;
  const progressStatus = calcProgressStatus(
    overdue,
    delayDays,
    d.revisedEndDate,
    d.planEndDate,
    actualEnd,
  );
  const idx = Math.max(0, getContractStageIndex(c.lifecycleStage));
  return {
    contract: c,
    category,
    stageLabel: CONTRACT_LIFECYCLE_STAGES[idx]?.label || '已签约',
    planStartDate: d.planStartDate || '',
    planEndDate: d.planEndDate || '',
    actualStartDate: d.actualStartDate || '',
    revisedEndDate: d.revisedEndDate || '',
    actualEndDate: d.actualEndDate || '',
    acceptanceDate: d.acceptanceDate || '',
    delayApplyCount: expand.delayApplyCount,
    changeCount: expand.changeCount,
    pricingCount: expand.pricingCount,
    taskTotal: expand.taskTotal,
    overdue,
    startDelayed,
    delayDays,
    progressStatus,
    expand: {
      aheadCount: expand.aheadCount,
      deductNetCount: expand.deductNetCount,
      delay3DaysCount: expand.delay3DaysCount,
      delayCount: expand.delayCount,
      taskDone: expand.taskDone,
      taskCompletionRate:
        expand.taskTotal > 0 ? Math.round((expand.taskDone / expand.taskTotal) * 100) : 0,
      overdueTasks: expand.overdueTasks,
    },
  };
}

export function getProjectProgressBoard(projectId: string): ProjectProgressBoard | undefined {
  const project = initiationOverviewRecords.find((p) => p.id === projectId);
  if (!project) return undefined;
  const listItem = buildListItem(project);
  const contractsRaw = getContractsForProject(projectId);
  const contracts = contractsRaw.map((c) => buildContractRow(c, listItem.category));

  const lagContracts: ContractLagItem[] = contracts
    .filter((c) => c.delayDays > 0 || c.progressStatus === 'delay')
    .sort((a, b) => b.delayDays - a.delayDays)
    .map((c) => ({
      contractId: c.contract.id,
      contractName: c.contract.contractName,
      stageLabel: c.stageLabel,
      delayDays: c.delayDays,
    }));

  const stageAlign = CONTRACT_ALIGN_STAGES.map((s) => ({
    key: s.key,
    label: s.label,
    count: contracts.filter((c) => c.contract.lifecycleStage === s.key).length,
  }));

  return { listItem, lagContracts, stageAlign, contracts };
}

export function getProgressYearOptions(list?: ProjectProgressListItem[]): string[] {
  const rows = list || getProjectProgressList();
  return [...new Set(rows.map((r) => r.year).filter(Boolean))].sort();
}

export {
  OVERVIEW_LIFECYCLE_STAGES,
  type OverviewLifecycleStage,
  CONTRACT_LIFECYCLE_STAGES,
  type ContractLifecycleStage,
};
