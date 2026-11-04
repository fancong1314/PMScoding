/** 合同总览看板 — 演示数据（由合同资料列表「总览」进入） */
import { getApprovedAmountSupplementTotal } from '@/mocks/contractAmountSupplementMocks';
import {
  getBreachAssessmentsByContractId,
  summarizeBreachAssessments,
} from '@/mocks/contractBreachMocks';
import { getContractDocumentById, type ContractDocument } from '@/mocks/contractDocumentMocks';

export type ContractLifecycleStage =
  | 'signed'
  | 'started'
  | 'finished'
  | 'unit_debug'
  | 'cold_commission'
  | 'hot_load'
  | 'func_check'
  | 'acceptance';

export const CONTRACT_LIFECYCLE_STAGES: {
  key: ContractLifecycleStage;
  label: string;
  icon: string;
}[] = [
  { key: 'signed', label: '已签约', icon: 'ri-file-text-line' },
  { key: 'started', label: '已开工', icon: 'ri-hammer-line' },
  { key: 'finished', label: '已完工', icon: 'ri-checkbox-circle-line' },
  { key: 'unit_debug', label: '单体调试', icon: 'ri-tools-line' },
  { key: 'cold_commission', label: '冷态大联调', icon: 'ri-links-line' },
  { key: 'hot_load', label: '热负荷试车', icon: 'ri-fire-line' },
  { key: 'func_check', label: '功能考核', icon: 'ri-medal-line' },
  { key: 'acceptance', label: '竣工验收', icon: 'ri-building-4-line' },
];

export function getContractStageIndex(stage: ContractLifecycleStage): number {
  return CONTRACT_LIFECYCLE_STAGES.findIndex((s) => s.key === stage);
}

/** 费用类型（看板口径：建安费） */
export const CONTRACT_COST_TYPES = ['建安费', '设计费', '设备费', '其他费'] as const;
export type ContractCostType = (typeof CONTRACT_COST_TYPES)[number];

export const COST_TYPE_COLORS: Record<ContractCostType, string> = {
  建安费: '#0284c7',
  设计费: '#0d9488',
  设备费: '#d97706',
  其他费: '#64748b',
};

export type ContractOverviewStatus = 'executing' | 'settling' | 'closed' | 'paused';

export const contractOverviewStatusMap: Record<
  ContractOverviewStatus,
  { label: string; cls: string }
> = {
  executing: { label: '执行中', cls: 'bg-sky-50 text-sky-700 border border-sky-100' },
  settling: { label: '结算中', cls: 'bg-amber-50 text-amber-700 border border-amber-100' },
  closed: { label: '已关闭', cls: 'bg-slate-100 text-steel-600 border border-steel-200' },
  paused: { label: '已暂停', cls: 'bg-rose-50 text-rose-700 border border-rose-100' },
};

/** 合同费用情况（万元） */
export interface ContractCostSummary {
  /** 需求计划金额 */
  demandPlanAmount: number;
  /** 合同签订金额 */
  signedAmount: number;
  /** 修正合同金额 */
  revisedAmount: number;
  /** 累计变更金额 */
  changeAmount: number;
  /** 合同累计申报金额 */
  declaredAmount: number;
  /** 合同累计申报审批金额 */
  approvedDeclaredAmount: number;
  /** 合同累计支付金额 */
  paidAmount: number;
  /** 合同结算金额 */
  settlementAmount: number;
}

/** 单费用类型付款情况（万元） */
export interface CostTypePayment {
  costType: ContractCostType;
  /** 需求计划金额 */
  demandPlanAmount: number;
  /** 合同签订金额 */
  signedAmount: number;
  revisedAmount: number;
  settlementAmount: number;
  /** 认价金额合计 */
  pricingAmount: number;
  /** 补充金额合计（补充协议） */
  supplementAmount: number;
  /** 增补金额合计（金额增补） */
  amountSupplementAmount: number;
  declaredAmount: number;
  approvedDeclaredAmount: number;
  paidAmount: number;
  /** 已开票总额 */
  invoicedAmount: number;
  /** 待支付 = 修正 − 累计支付（演示口径） */
  pendingPayAmount: number;
}

/** 合同考核款统计（万元） */
export interface ContractAssessmentSummary {
  /** 合同累计考核金额 */
  totalAssessmentAmount: number;
  /** 已缴纳考核款 */
  paidAssessmentAmount: number;
  /** 待缴纳考核款 */
  unpaidAssessmentAmount: number;
  /** 考核抵扣金额 */
  deductedAssessmentAmount: number;
}

/** 合同费用列表行顺序（对齐看板案例） */
export const FEE_LIST_ORDER: ContractCostType[] = ['设计费', '建安费', '设备费', '其他费'];

/** 合同执行时间节点 */
export interface ContractExecutionDates {
  planStartDate: string;
  planEndDate: string;
  actualStartDate: string;
  revisedEndDate: string;
  actualEndDate: string;
  acceptanceDate: string;
}

export interface ContractOverviewRecord {
  /** 与合同资料 document.id 对齐 */
  id: string;
  contractNo: string;
  contractName: string;
  projectName: string;
  approvalNo: string;
  contractorName: string;
  businessType: string;
  signDate: string;
  /** 签订金额（万元） */
  contractAmount: number;
  status: ContractOverviewStatus;
  lifecycleStage: ContractLifecycleStage;
  projectManager: string;
  costSummary: ContractCostSummary;
  costTypePayments: CostTypePayment[];
  assessmentSummary: ContractAssessmentSummary;
  executionDates: ContractExecutionDates;
}

function pay(
  costType: ContractCostType,
  revised: number,
  declared: number,
  approved: number,
  paid: number,
  settlement: number,
  invoiced?: number,
): CostTypePayment {
  const invoicedAmount =
    invoiced != null ? invoiced : Number(Math.min(revised, paid * 1.08 + revised * 0.05).toFixed(2));
  return {
    costType,
    demandPlanAmount: 0,
    signedAmount: 0,
    revisedAmount: revised,
    settlementAmount: settlement,
    pricingAmount: 0,
    supplementAmount: 0,
    amountSupplementAmount: 0,
    declaredAmount: declared,
    approvedDeclaredAmount: approved,
    paidAmount: paid,
    invoicedAmount,
    pendingPayAmount: Math.max(0, Number((revised - paid).toFixed(2))),
  };
}

/** 按修正金额权重分摊需求计划/签订金额，并生成认价、补充、增补演示数 */
export function enrichCostTypePayments(
  lines: CostTypePayment[],
  demandPlan: number,
  signed: number,
  amountSupplementTotalWan = 0,
): CostTypePayment[] {
  const totalRev = lines.reduce((s, l) => s + l.revisedAmount, 0);
  const fallbackAmtSup =
    amountSupplementTotalWan > 0
      ? amountSupplementTotalWan
      : Number((totalRev * 0.05).toFixed(2));
  return lines.map((l) => {
    const w = totalRev > 0 ? l.revisedAmount / totalRev : 0;
    const signedAmount = Number((signed * w).toFixed(2));
    const demandPlanAmount = Number((demandPlan * w).toFixed(2));
    const supplementAmount = Number(Math.max(0, l.revisedAmount - signedAmount).toFixed(2));
    const pricingAmount = Number((l.revisedAmount * 0.12).toFixed(2));
    const amountSupplementAmount = Number((fallbackAmtSup * w).toFixed(2));
    const invoicedAmount =
      l.invoicedAmount > 0
        ? l.invoicedAmount
        : Number(Math.min(l.revisedAmount, l.paidAmount * 1.08 + l.revisedAmount * 0.05).toFixed(2));
    return {
      ...l,
      demandPlanAmount,
      signedAmount,
      pricingAmount,
      supplementAmount,
      amountSupplementAmount,
      invoicedAmount,
    };
  });
}

function yuanToWanLocal(yuan: number): number {
  return Number((yuan / 10000).toFixed(2));
}

/** 按合同汇总违约考核款（万元） */
export function buildAssessmentSummary(contractId: string, revisedWan = 0): ContractAssessmentSummary {
  const items = getBreachAssessmentsByContractId(contractId);
  const s = summarizeBreachAssessments(items);
  if (s.count > 0) {
    const paidYuan = Math.max(0, s.amountYuan - s.unpaidAmountYuan);
    const deductedYuan = Math.round(s.amountYuan * 0.28);
    return {
      totalAssessmentAmount: yuanToWanLocal(s.amountYuan),
      paidAssessmentAmount: yuanToWanLocal(paidYuan),
      unpaidAssessmentAmount: yuanToWanLocal(s.unpaidAmountYuan),
      deductedAssessmentAmount: yuanToWanLocal(deductedYuan),
    };
  }
  // 无考核记录时按修正合同金额生成可展示演示数
  const total = Number((Math.max(revisedWan, 1) * 0.018).toFixed(2));
  const paid = Number((total * 0.55).toFixed(2));
  const unpaid = Number((total - paid).toFixed(2));
  const deducted = Number((total * 0.25).toFixed(2));
  return {
    totalAssessmentAmount: total,
    paidAssessmentAmount: paid,
    unpaidAssessmentAmount: unpaid,
    deductedAssessmentAmount: deducted,
  };
}

function resolveAmountSupplementWan(contractId: string, revisedWan: number): number {
  const approvedYuan = getApprovedAmountSupplementTotal(contractId);
  if (approvedYuan > 0) return yuanToWanLocal(approvedYuan);
  return Number((revisedWan * 0.05).toFixed(2));
}

function syncSummary(lines: CostTypePayment[], demandPlan: number, signed: number): ContractCostSummary {
  const revised = lines.reduce((s, l) => s + l.revisedAmount, 0);
  const declared = lines.reduce((s, l) => s + l.declaredAmount, 0);
  const approved = lines.reduce((s, l) => s + l.approvedDeclaredAmount, 0);
  const paid = lines.reduce((s, l) => s + l.paidAmount, 0);
  const settlement = lines.reduce((s, l) => s + l.settlementAmount, 0);
  return {
    demandPlanAmount: demandPlan,
    signedAmount: signed,
    revisedAmount: Number(revised.toFixed(2)),
    changeAmount: Number(Math.max(0, revised - signed).toFixed(2)),
    declaredAmount: Number(declared.toFixed(2)),
    approvedDeclaredAmount: Number(approved.toFixed(2)),
    paidAmount: Number(paid.toFixed(2)),
    settlementAmount: Number(settlement.toFixed(2)),
  };
}

/** 精选看板演示：id 与合同资料 cd-xxx 对齐，覆盖全部阶段/状态 */
const overviewSeedExtras: Array<{
  id: string;
  stage: ContractLifecycleStage;
  status: ContractOverviewStatus;
  lines: CostTypePayment[];
  demandPlan: number;
  signed: number;
  dates: ContractExecutionDates;
}> = [
  {
    id: 'cd-001',
    stage: 'hot_load',
    status: 'executing',
    lines: [
      pay('建安费', 168, 128, 122, 86, 0),
      pay('设计费', 18, 18, 18, 14, 0),
      pay('设备费', 42, 36, 34, 24, 0),
      pay('其他费', 12, 8, 7, 4, 0),
    ],
    demandPlan: 280,
    signed: 245,
    dates: {
      planStartDate: '2026-02-01',
      planEndDate: '2026-08-31',
      actualStartDate: '2026-02-06',
      revisedEndDate: '2026-09-30',
      actualEndDate: '',
      acceptanceDate: '',
    },
  },
  {
    id: 'cd-002',
    stage: 'acceptance',
    status: 'closed',
    lines: [
      pay('建安费', 112, 112, 112, 112, 110),
      pay('设计费', 12, 12, 12, 12, 12),
      pay('设备费', 48, 48, 48, 48, 46),
      pay('其他费', 8, 8, 8, 8, 8),
    ],
    demandPlan: 200,
    signed: 185,
    dates: {
      planStartDate: '2026-02-15',
      planEndDate: '2026-09-30',
      actualStartDate: '2026-02-18',
      revisedEndDate: '2026-10-15',
      actualEndDate: '2026-10-12',
      acceptanceDate: '2026-11-08',
    },
  },
  {
    id: 'cd-003',
    stage: 'finished',
    status: 'executing',
    lines: [
      pay('建安费', 40, 28, 26, 18, 0),
      pay('设计费', 22, 20, 18, 14, 0),
      pay('设备费', 248, 210, 200, 140, 0),
      pay('其他费', 10, 6, 5, 3, 0),
    ],
    demandPlan: 360,
    signed: 320,
    dates: {
      planStartDate: '2026-03-10',
      planEndDate: '2026-10-31',
      actualStartDate: '2026-03-15',
      revisedEndDate: '2026-11-20',
      actualEndDate: '2026-11-18',
      acceptanceDate: '',
    },
  },
  {
    id: 'cd-004',
    stage: 'started',
    status: 'executing',
    lines: [
      pay('建安费', 0, 0, 0, 0, 0),
      pay('设计费', 62, 40, 36, 22, 0),
      pay('设备费', 12, 8, 6, 4, 0),
      pay('其他费', 11, 5, 4, 2, 0),
    ],
    demandPlan: 100,
    signed: 85,
    dates: {
      planStartDate: '2026-03-15',
      planEndDate: '2026-08-31',
      actualStartDate: '2026-03-20',
      revisedEndDate: '',
      actualEndDate: '',
      acceptanceDate: '',
    },
  },
  {
    id: 'cd-005',
    stage: 'unit_debug',
    status: 'paused',
    lines: [
      pay('建安费', 58, 42, 40, 28, 0),
      pay('设计费', 14, 14, 14, 11, 0),
      pay('设备费', 88, 70, 66, 45, 0),
      pay('其他费', 8, 5, 4, 3, 0),
    ],
    demandPlan: 190,
    signed: 168,
    dates: {
      planStartDate: '2026-04-01',
      planEndDate: '2026-12-31',
      actualStartDate: '2026-04-08',
      revisedEndDate: '2027-02-15',
      actualEndDate: '',
      acceptanceDate: '',
    },
  },
  {
    id: 'cd-006',
    stage: 'func_check',
    status: 'settling',
    lines: [
      pay('建安费', 78, 68, 66, 55, 52),
      pay('设计费', 10, 10, 10, 10, 10),
      pay('设备费', 26, 26, 26, 24, 22),
      pay('其他费', 6, 5, 5, 4, 4),
    ],
    demandPlan: 140,
    signed: 120,
    dates: {
      planStartDate: '2026-04-10',
      planEndDate: '2026-11-30',
      actualStartDate: '2026-04-12',
      revisedEndDate: '2026-12-20',
      actualEndDate: '2026-12-18',
      acceptanceDate: '',
    },
  },
  {
    id: 'cd-007',
    stage: 'signed',
    status: 'executing',
    lines: [
      pay('建安费', 96, 0, 0, 0, 0),
      pay('设计费', 18, 0, 0, 0, 0),
      pay('设备费', 86, 0, 0, 0, 0),
      pay('其他费', 10, 0, 0, 0, 0),
    ],
    demandPlan: 240,
    signed: 210,
    dates: {
      planStartDate: '2026-04-20',
      planEndDate: '2027-02-28',
      actualStartDate: '',
      revisedEndDate: '',
      actualEndDate: '',
      acceptanceDate: '',
    },
  },
  {
    id: 'cd-008',
    stage: 'cold_commission',
    status: 'executing',
    lines: [
      pay('建安费', 22, 18, 16, 12, 0),
      pay('设计费', 8, 8, 8, 6, 0),
      pay('设备费', 98, 86, 80, 62, 0),
      pay('其他费', 7, 4, 3, 2, 0),
    ],
    demandPlan: 155,
    signed: 135,
    dates: {
      planStartDate: '2026-05-01',
      planEndDate: '2026-12-31',
      actualStartDate: '2026-05-06',
      revisedEndDate: '2027-01-20',
      actualEndDate: '',
      acceptanceDate: '',
    },
  },
];

function yuanToWan(yuan: number): number {
  return Number((yuan / 10000).toFixed(2));
}

function mapDocStatus(status: string): ContractOverviewStatus {
  if (status === '已结案' || status === '已核销') return 'closed';
  if (status === '已抛送') return 'settling';
  if (status === '待确认') return 'executing';
  return 'executing';
}

function stageByIndex(i: number): ContractLifecycleStage {
  return CONTRACT_LIFECYCLE_STAGES[i % CONTRACT_LIFECYCLE_STAGES.length].key;
}

function buildPaymentsFromDoc(doc: ContractDocument): CostTypePayment[] {
  const mapName = (name: string): ContractCostType => {
    if (name.includes('建安') || name.includes('建筑施工')) return '建安费';
    if (name.includes('设计')) return '设计费';
    if (name.includes('设备')) return '设备费';
    return '其他费';
  };
  const buckets: Record<ContractCostType, number> = {
    建安费: 0,
    设计费: 0,
    设备费: 0,
    其他费: 0,
  };
  (doc.feeLines || []).forEach((line) => {
    buckets[mapName(line.feeType)] += yuanToWan(line.contractAmount || 0);
  });
  const revisedTotal = yuanToWan(doc.revisedContractAmount || doc.contractAmount || 0);
  const sumBuckets = Object.values(buckets).reduce((s, n) => s + n, 0);
  if (sumBuckets <= 0 && revisedTotal > 0) {
    buckets.建安费 = Number((revisedTotal * 0.45).toFixed(2));
    buckets.设备费 = Number((revisedTotal * 0.35).toFixed(2));
    buckets.设计费 = Number((revisedTotal * 0.12).toFixed(2));
    buckets.其他费 = Number((revisedTotal - buckets.建安费 - buckets.设备费 - buckets.设计费).toFixed(2));
  }
  const factor = doc.contractStatus === '已结案' || doc.contractStatus === '已核销' ? 1 : 0.62;
  return CONTRACT_COST_TYPES.map((type) => {
    const revised = Number(buckets[type].toFixed(2));
    const declared = Number((revised * factor * 0.92).toFixed(2));
    const approved = Number((declared * 0.95).toFixed(2));
    const paid = Number((approved * (factor >= 1 ? 1 : 0.72)).toFixed(2));
    const settlement = factor >= 1 ? paid : 0;
    return pay(type, revised, declared, approved, paid, settlement);
  });
}

function buildOverviewFromDocument(doc: ContractDocument, idx = 0): ContractOverviewRecord {
  const signed = yuanToWan(doc.contractAmount);
  const revised = yuanToWan(doc.revisedContractAmount || doc.contractAmount);
  const demandPlan = Number((Math.max(revised, signed) * 1.12).toFixed(2));
  const amtSupWan = resolveAmountSupplementWan(doc.id, revised);
  const lines = enrichCostTypePayments(buildPaymentsFromDoc(doc), demandPlan, signed, amtSupWan);
  return {
    id: doc.id,
    contractNo: doc.contractNo,
    contractName: doc.contractName,
    projectName: doc.projectName,
    approvalNo: doc.approvalNo,
    contractorName: doc.contractorName,
    businessType: doc.businessType,
    signDate: doc.contractDate,
    contractAmount: signed,
    status: mapDocStatus(doc.contractStatus),
    lifecycleStage: stageByIndex(idx),
    projectManager: doc.projectManager || doc.handlerName || '—',
    costTypePayments: lines,
    costSummary: syncSummary(lines, demandPlan, signed),
    assessmentSummary: buildAssessmentSummary(doc.id, revised),
    executionDates: {
      planStartDate: doc.planStartDate || '',
      planEndDate: doc.planEndDate || '',
      actualStartDate: idx % 3 === 0 ? '' : doc.planStartDate,
      revisedEndDate: idx % 2 === 0 ? '' : doc.planEndDate,
      actualEndDate: '',
      acceptanceDate: '',
    },
  };
}

function mergeSeedWithDoc(
  seed: (typeof overviewSeedExtras)[number],
  doc: ContractDocument | undefined,
): ContractOverviewRecord {
  const revised =
    seed.lines.reduce((s, l) => s + l.revisedAmount, 0) || seed.signed;
  const amtSupWan = resolveAmountSupplementWan(seed.id, revised);
  const lines = enrichCostTypePayments(seed.lines, seed.demandPlan, seed.signed, amtSupWan);
  return {
    id: seed.id,
    contractNo: doc?.contractNo || seed.id.toUpperCase(),
    contractName: doc?.contractName || '合同总览演示合同',
    projectName: doc?.projectName || '',
    approvalNo: doc?.approvalNo || '',
    contractorName: doc?.contractorName || '',
    businessType: doc?.businessType || '工程项目类-施工',
    signDate: doc?.contractDate || '',
    contractAmount: seed.signed,
    status: seed.status,
    lifecycleStage: seed.stage,
    projectManager: doc?.projectManager || doc?.handlerName || '张明远',
    costTypePayments: lines,
    costSummary: syncSummary(lines, seed.demandPlan, seed.signed),
    assessmentSummary: buildAssessmentSummary(seed.id, revised),
    executionDates: seed.dates,
  };
}

export const contractOverviewRecords: ContractOverviewRecord[] = overviewSeedExtras.map((seed) =>
  mergeSeedWithDoc(seed, getContractDocumentById(seed.id)),
);

/** 按合同资料 id 解析总览；无精选 seed 时按合同资料自动生成看板数据 */
export function getContractOverviewById(id: string): ContractOverviewRecord | undefined {
  const seeded = contractOverviewRecords.find((r) => r.id === id);
  if (seeded) return seeded;
  const doc = getContractDocumentById(id);
  if (!doc) return undefined;
  const idx = Number(id.replace(/\D/g, '')) || 0;
  return buildOverviewFromDocument(doc, idx);
}

export function formatWan(val: number): string {
  if (val === 0) return '0';
  return val.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function formatWanUnit(val: number): string {
  return `${formatWan(val)} 万元`;
}
