/**
 * 零星工程看板演示数据
 * 严格按《贵钢PMS-零星工程看板设计方案》：看板一总览 / 看板二单框架合同
 */

import {
  frameworkContractRecords,
  type FrameworkContractRecord,
  type FrameworkContractStatus,
} from '@/mocks/sporadicProjectMocks';

export type AgreementType = 'normal' | 'urgent';
export type AgreementExecStatus =
  | 'pending_approve'
  | 'executing'
  | 'stopped'
  | 'resumed'
  | 'finished'
  | 'settled'
  | 'delayed';

export type ContractBoardStatus = 'executing' | 'expired' | 'settled';
export type OccupancyLevel = 'normal' | 'warning' | 'over';
export type HealthLight = 'normal' | 'warning' | 'delay';

/** G零星工程 · 工程分类（与贵钢分类口径一致） */
export type SporadicEngineeringCategory =
  | '土建市政类'
  | '钢结构类'
  | '防腐保温'
  | '安全环保整改'
  | '工程检测'
  | '地质勘探';

export const SPORADIC_ENGINEERING_CATEGORIES: SporadicEngineeringCategory[] = [
  '土建市政类',
  '钢结构类',
  '防腐保温',
  '安全环保整改',
  '工程检测',
  '地质勘探',
];

export const agreementTypeMap: Record<AgreementType, string> = {
  normal: '普通零星',
  urgent: '紧急抢修',
};

export const agreementExecStatusMap: Record<
  AgreementExecStatus,
  { label: string; cls: string }
> = {
  pending_approve: { label: '待审批', cls: 'bg-amber-50 text-amber-700 border border-amber-200' },
  executing: { label: '执行中', cls: 'bg-sky-50 text-sky-700 border border-sky-200' },
  stopped: { label: '停工', cls: 'bg-orange-50 text-orange-700 border border-orange-200' },
  resumed: { label: '复工', cls: 'bg-cyan-50 text-cyan-700 border border-cyan-200' },
  finished: { label: '已完工', cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  settled: { label: '已结算', cls: 'bg-slate-100 text-steel-600 border border-steel-200' },
  delayed: { label: '延期', cls: 'bg-red-50 text-red-600 border border-red-200' },
};

export const contractBoardStatusMap: Record<
  ContractBoardStatus,
  { label: string; cls: string }
> = {
  executing: { label: '执行中', cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  expired: { label: '已到期', cls: 'bg-slate-100 text-steel-500 border border-steel-200' },
  settled: { label: '已结算', cls: 'bg-sky-50 text-sky-700 border border-sky-200' },
};

export const healthLightMap: Record<HealthLight, { label: string; cls: string; color: string }> = {
  normal: { label: '正常', cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200', color: '#52C41A' },
  warning: { label: '预警', cls: 'bg-amber-50 text-amber-700 border border-amber-200', color: '#FAAD14' },
  delay: { label: '延期', cls: 'bg-red-50 text-red-600 border border-red-200', color: '#EA6668' },
};

export const DEPARTMENTS = [
  '炼铁厂',
  '炼钢厂',
  '热轧厂',
  '冷轧厂',
  '动力厂',
  '原料厂',
  '工程管理部',
  '设备管理部',
];

export const LABOR_TRADES = ['普工', '架子工', '电工', '焊工', '特殊工种'] as const;

/** 框架合同看板金额（万元） */
export interface FrameworkCostFields {
  demandPlanAmount: number;
  signedAmount: number;
  revisedAmount: number;
  prepayAmount: number;
  declaredAmount: number;
  approvedDeclaredAmount: number;
  requestAmount: number;
  paidAmount: number;
  settlementAmount: number | null;
}

export interface FrameworkBoardContract {
  id: string;
  contractNo: string;
  contractName: string;
  supplierName: string;
  year: string;
  contractType: '单价框架' | '额度框架';
  status: ContractBoardStatus;
  manager: string;
  contactA: string;
  contactB: string;
  department: string;
  costs: FrameworkCostFields;
  base: FrameworkContractRecord;
}

export interface AgreementBoardRecord {
  id: string;
  frameworkContractId: string;
  agreementNo: string;
  type: AgreementType;
  /** G零星工程分类 */
  category: SporadicEngineeringCategory;
  department: string;
  content: string;
  declareAmount: number;
  approvedAmount: number;
  revisedAmount: number;
  settlementAmount: number | null;
  cumulativeDeclareAmount: number;
  requestAmount: number;
  paidAmount: number;
  status: AgreementExecStatus;
  planStart: string;
  planEnd: string;
  actualStart: string;
  actualEnd: string;
  laborDays: number;
  laborCost: number;
  hasOpenQuality: boolean;
  priced: boolean;
  owner: string;
  /** 抢修：审批时长(小时)、开工响应时长(小时) */
  approveHours?: number;
  responseHours?: number;
}

export interface LaborTradeRow {
  trade: string;
  dayPrice: number;
  days: number;
  workers: number;
  cost: number;
}

export interface LaborDailyRecord {
  id: string;
  date: string;
  trade: string;
  workers: number;
  days: number;
  cost: number;
  applyNo: string;
  agreementId: string;
}

export interface QualityIssue {
  id: string;
  desc: string;
  level: '一般' | '严重';
  agreementId: string;
  agreementNo: string;
  owner: string;
  deadline: string;
  closed: boolean;
  overdue: boolean;
  contractId: string;
}

export interface WbsTask {
  id: string;
  name: string;
  planStart: string;
  planEnd: string;
  actualStart: string;
  actualEnd: string;
  status: '未开始' | '进行中' | '已完成' | '延期';
  delayDays: number;
  owner: string;
}

export interface PaymentRecord {
  id: string;
  stage: '申报' | '审批' | '请款' | '实际付款';
  amount: number;
  date: string;
  remark: string;
}

export interface ChangePriceRecord {
  id: string;
  type: '变更' | '现场签证' | '认价';
  amount: number;
  declareDiff: number;
  date: string;
  status: string;
}

function mapFcStatus(s: FrameworkContractStatus): ContractBoardStatus {
  if (s === 'expired' || s === 'terminated') return 'expired';
  if (s === 'pending_sign') return 'executing';
  return 'executing';
}

const COST_SEEDS: Record<string, FrameworkCostFields & { settled?: boolean }> = {
  'fc-01': {
    demandPlanAmount: 520, signedAmount: 500, revisedAmount: 520, prepayAmount: 50,
    declaredAmount: 310, approvedDeclaredAmount: 280, requestAmount: 250, paidAmount: 220, settlementAmount: null,
  },
  'fc-02': {
    demandPlanAmount: 500, signedAmount: 480, revisedAmount: 490, prepayAmount: 48,
    declaredAmount: 360, approvedDeclaredAmount: 340, requestAmount: 300, paidAmount: 280, settlementAmount: null,
  },
  'fc-03': {
    demandPlanAmount: 320, signedAmount: 300, revisedAmount: 300, prepayAmount: 0,
    declaredAmount: 40, approvedDeclaredAmount: 30, requestAmount: 0, paidAmount: 0, settlementAmount: null,
  },
  'fc-04': {
    demandPlanAmount: 460, signedAmount: 450, revisedAmount: 455, prepayAmount: 45,
    declaredAmount: 450, approvedDeclaredAmount: 445, requestAmount: 440, paidAmount: 438, settlementAmount: 450,
  },
  'fc-05': {
    demandPlanAmount: 290, signedAmount: 280, revisedAmount: 280, prepayAmount: 28,
    declaredAmount: 200, approvedDeclaredAmount: 180, requestAmount: 160, paidAmount: 150, settlementAmount: null,
  },
  'fc-06': {
    demandPlanAmount: 360, signedAmount: 350, revisedAmount: 360, prepayAmount: 35,
    declaredAmount: 200, approvedDeclaredAmount: 180, requestAmount: 160, paidAmount: 140, settlementAmount: null,
  },
  'fc-07': {
    demandPlanAmount: 210, signedAmount: 200, revisedAmount: 210, prepayAmount: 20,
    declaredAmount: 150, approvedDeclaredAmount: 140, requestAmount: 120, paidAmount: 110, settlementAmount: null,
  },
  'fc-08': {
    demandPlanAmount: 420, signedAmount: 400, revisedAmount: 410, prepayAmount: 40,
    declaredAmount: 400, approvedDeclaredAmount: 395, requestAmount: 390, paidAmount: 388, settlementAmount: 405,
  },
  'fc-09': {
    demandPlanAmount: 330, signedAmount: 320, revisedAmount: 320, prepayAmount: 0,
    declaredAmount: 20, approvedDeclaredAmount: 10, requestAmount: 0, paidAmount: 0, settlementAmount: null,
  },
  'fc-10': {
    demandPlanAmount: 270, signedAmount: 260, revisedAmount: 265, prepayAmount: 26,
    declaredAmount: 250, approvedDeclaredAmount: 240, requestAmount: 230, paidAmount: 220, settlementAmount: null,
  },
};

const DEPT_BY_FC: Record<string, string> = {
  'fc-01': '炼铁厂',
  'fc-02': '炼钢厂',
  'fc-03': '热轧厂',
  'fc-04': '动力厂',
  'fc-05': '原料厂',
  'fc-06': '冷轧厂',
  'fc-07': '工程管理部',
  'fc-08': '设备管理部',
  'fc-09': '原料厂',
  'fc-10': '炼钢厂',
};

export const frameworkBoardContracts: FrameworkBoardContract[] = frameworkContractRecords.map((fc) => {
  const cost = COST_SEEDS[fc.id] || {
    demandPlanAmount: fc.amountLimit,
    signedAmount: fc.amountLimit,
    revisedAmount: fc.amountLimit,
    prepayAmount: 0,
    declaredAmount: 0,
    approvedDeclaredAmount: 0,
    requestAmount: 0,
    paidAmount: 0,
    settlementAmount: null,
  };
  let status = mapFcStatus(fc.status);
  if (cost.settlementAmount != null) status = 'settled';
  return {
    id: fc.id,
    contractNo: fc.contractNo,
    contractName: fc.contractName,
    supplierName: fc.supplierName,
    year: (fc.signDate || '').slice(0, 4),
    contractType: fc.id === 'fc-02' || fc.id === 'fc-07' ? '单价框架' : '额度框架',
    status,
    manager: fc.contractorContact,
    contactA: fc.contractorContact,
    contactB: '张工',
    department: DEPT_BY_FC[fc.id] || '工程管理部',
    costs: {
      demandPlanAmount: cost.demandPlanAmount,
      signedAmount: cost.signedAmount,
      revisedAmount: cost.revisedAmount,
      prepayAmount: cost.prepayAmount,
      declaredAmount: cost.declaredAmount,
      approvedDeclaredAmount: cost.approvedDeclaredAmount,
      requestAmount: cost.requestAmount,
      paidAmount: cost.paidAmount,
      settlementAmount: cost.settlementAmount,
    },
    base: fc,
  };
});

/** 协议单演示：覆盖类型、状态与 G零星工程六大分类 */
export const agreementBoardRecords: AgreementBoardRecord[] = [
  {
    id: 'agb-01', frameworkContractId: 'fc-01', agreementNo: 'XY-2026-001', type: 'normal', category: '土建市政类',
    department: '炼铁厂', content: '高炉出铁场地坪修补', declareAmount: 28, approvedAmount: 26, revisedAmount: 27,
    settlementAmount: null, cumulativeDeclareAmount: 26, requestAmount: 20, paidAmount: 18,
    status: 'executing', planStart: '2026-03-01', planEnd: '2026-03-20', actualStart: '2026-03-02', actualEnd: '',
    laborDays: 45, laborCost: 6.8, hasOpenQuality: true, priced: false, owner: '王强',
  },
  {
    id: 'agb-02', frameworkContractId: 'fc-01', agreementNo: 'XY-2026-002', type: 'urgent', category: '安全环保整改',
    department: '动力厂', content: '热风支管紧急泄漏抢修', declareAmount: 15, approvedAmount: 15, revisedAmount: 16,
    settlementAmount: 16, cumulativeDeclareAmount: 15, requestAmount: 16, paidAmount: 16,
    status: 'settled', planStart: '2026-02-10', planEnd: '2026-02-12', actualStart: '2026-02-10', actualEnd: '2026-02-12',
    laborDays: 12, laborCost: 2.1, hasOpenQuality: false, priced: true, owner: '李明',
    approveHours: 4, responseHours: 2,
  },
  {
    id: 'agb-03', frameworkContractId: 'fc-01', agreementNo: 'XY-2026-003', type: 'normal', category: '地质勘探',
    department: '原料厂', content: '料场地基勘探补点', declareAmount: 22, approvedAmount: 20, revisedAmount: 21,
    settlementAmount: null, cumulativeDeclareAmount: 20, requestAmount: 10, paidAmount: 8,
    status: 'delayed', planStart: '2026-01-15', planEnd: '2026-02-05', actualStart: '2026-01-18', actualEnd: '',
    laborDays: 30, laborCost: 4.5, hasOpenQuality: true, priced: false, owner: '赵芳',
  },
  {
    id: 'agb-04', frameworkContractId: 'fc-02', agreementNo: 'XY-2026-011', type: 'normal', category: '钢结构类',
    department: '炼钢厂', content: '转炉跨钢结构加固', declareAmount: 48, approvedAmount: 45, revisedAmount: 46,
    settlementAmount: null, cumulativeDeclareAmount: 45, requestAmount: 30, paidAmount: 28,
    status: 'executing', planStart: '2026-04-01', planEnd: '2026-04-25', actualStart: '2026-04-03', actualEnd: '',
    laborDays: 60, laborCost: 9.2, hasOpenQuality: false, priced: true, owner: '周涛',
  },
  {
    id: 'agb-05', frameworkContractId: 'fc-02', agreementNo: 'XY-2026-012', type: 'urgent', category: '工程检测',
    department: '工程管理部', content: 'LF 精炼炉钢结构焊缝无损检测', declareAmount: 18, approvedAmount: 18, revisedAmount: 19,
    settlementAmount: null, cumulativeDeclareAmount: 18, requestAmount: 12, paidAmount: 10,
    status: 'executing', planStart: '2026-05-01', planEnd: '2026-05-03', actualStart: '2026-05-01', actualEnd: '',
    laborDays: 8, laborCost: 1.6, hasOpenQuality: false, priced: false, owner: '孙丽',
    approveHours: 3, responseHours: 1,
  },
  {
    id: 'agb-06', frameworkContractId: 'fc-02', agreementNo: 'XY-2026-013', type: 'normal', category: '钢结构类',
    department: '炼钢厂', content: '钢包回转台平台钢结构加固', declareAmount: 35, approvedAmount: 33, revisedAmount: 34,
    settlementAmount: 34, cumulativeDeclareAmount: 33, requestAmount: 34, paidAmount: 34,
    status: 'settled', planStart: '2026-01-05', planEnd: '2026-01-28', actualStart: '2026-01-06', actualEnd: '2026-01-27',
    laborDays: 40, laborCost: 5.8, hasOpenQuality: false, priced: true, owner: '陈建华',
  },
  {
    id: 'agb-07', frameworkContractId: 'fc-06', agreementNo: 'XY-2026-021', type: 'normal', category: '防腐保温',
    department: '冷轧厂', content: '酸再生管道防腐补涂', declareAmount: 26, approvedAmount: 24, revisedAmount: 25,
    settlementAmount: null, cumulativeDeclareAmount: 24, requestAmount: 15, paidAmount: 12,
    status: 'stopped', planStart: '2026-03-10', planEnd: '2026-03-30', actualStart: '2026-03-12', actualEnd: '',
    laborDays: 18, laborCost: 2.9, hasOpenQuality: true, priced: false, owner: '吴晓燕',
  },
  {
    id: 'agb-08', frameworkContractId: 'fc-06', agreementNo: 'XY-2026-022', type: 'normal', category: '地质勘探',
    department: '冷轧厂', content: '新建地沟地质补勘', declareAmount: 12, approvedAmount: 11, revisedAmount: 11,
    settlementAmount: null, cumulativeDeclareAmount: 11, requestAmount: 0, paidAmount: 0,
    status: 'pending_approve', planStart: '2026-06-01', planEnd: '2026-06-10', actualStart: '', actualEnd: '',
    laborDays: 0, laborCost: 0, hasOpenQuality: false, priced: false, owner: '小明',
  },
  {
    id: 'agb-09', frameworkContractId: 'fc-07', agreementNo: 'XY-2026-031', type: 'normal', category: '土建市政类',
    department: '工程管理部', content: '主干道坑槽修补', declareAmount: 40, approvedAmount: 38, revisedAmount: 39,
    settlementAmount: null, cumulativeDeclareAmount: 38, requestAmount: 25, paidAmount: 22,
    status: 'finished', planStart: '2026-02-01', planEnd: '2026-02-20', actualStart: '2026-02-02', actualEnd: '2026-02-19',
    laborDays: 55, laborCost: 7.5, hasOpenQuality: false, priced: false, owner: '张伟',
  },
  {
    id: 'agb-10', frameworkContractId: 'fc-07', agreementNo: 'XY-2026-032', type: 'urgent', category: '安全环保整改',
    department: '工程管理部', content: '雨水井盖塌陷抢修', declareAmount: 8, approvedAmount: 8, revisedAmount: 8.5,
    settlementAmount: null, cumulativeDeclareAmount: 8, requestAmount: 5, paidAmount: 5,
    status: 'resumed', planStart: '2026-04-10', planEnd: '2026-04-11', actualStart: '2026-04-10', actualEnd: '',
    laborDays: 4, laborCost: 0.8, hasOpenQuality: false, priced: true, owner: '李明',
    approveHours: 2, responseHours: 1,
  },
  {
    id: 'agb-11', frameworkContractId: 'fc-04', agreementNo: 'XY-2025-041', type: 'normal', category: '工程检测',
    department: '动力厂', content: '配电柜接地系统检测', declareAmount: 55, approvedAmount: 52, revisedAmount: 53,
    settlementAmount: 53, cumulativeDeclareAmount: 52, requestAmount: 53, paidAmount: 53,
    status: 'settled', planStart: '2025-06-01', planEnd: '2025-06-25', actualStart: '2025-06-02', actualEnd: '2025-06-24',
    laborDays: 70, laborCost: 10.5, hasOpenQuality: false, priced: true, owner: '黄伟',
  },
  {
    id: 'agb-12', frameworkContractId: 'fc-03', agreementNo: 'XY-2026-051', type: 'normal', category: '防腐保温',
    department: '热轧厂', content: '液压阀台及管路保温修复', declareAmount: 20, approvedAmount: 18, revisedAmount: 19,
    settlementAmount: null, cumulativeDeclareAmount: 18, requestAmount: 0, paidAmount: 0,
    status: 'pending_approve', planStart: '2026-05-15', planEnd: '2026-05-28', actualStart: '', actualEnd: '',
    laborDays: 0, laborCost: 0, hasOpenQuality: false, priced: false, owner: '赵明',
  },
];

const TRADE_PRICE: Record<string, number> = {
  普工: 280, 架子工: 360, 电工: 400, 焊工: 420, 特殊工种: 480,
};

export function getAgreementsByContract(contractId: string): AgreementBoardRecord[] {
  return agreementBoardRecords.filter((a) => a.frameworkContractId === contractId);
}

export function getAgreementById(id: string): AgreementBoardRecord | undefined {
  return agreementBoardRecords.find((a) => a.id === id);
}

export function getFrameworkById(id: string): FrameworkBoardContract | undefined {
  return frameworkBoardContracts.find((c) => c.id === id);
}

export function calcOccupancy(revised: number, occupied: number): { ratio: number; level: OccupancyLevel } {
  if (revised <= 0) return { ratio: 0, level: 'normal' };
  const ratio = occupied / revised;
  if (ratio > 1) return { ratio, level: 'over' };
  if (ratio >= 0.8) return { ratio, level: 'warning' };
  return { ratio, level: 'normal' };
}

export function occupiedAmount(contractId: string): number {
  return getAgreementsByContract(contractId).reduce((s, a) => s + a.revisedAmount, 0);
}

export function delayDaysOf(a: AgreementBoardRecord, today = '2026-11-21'): number {
  if (a.actualEnd || a.status === 'settled' || a.status === 'finished') {
    if (!a.planEnd || !a.actualEnd) return 0;
    const d = Math.round(
      (new Date(a.actualEnd).getTime() - new Date(a.planEnd).getTime()) / 86400000,
    );
    return d > 0 ? d : 0;
  }
  if (!a.planEnd) return 0;
  const d = Math.round((new Date(today).getTime() - new Date(a.planEnd).getTime()) / 86400000);
  return d > 0 ? d : 0;
}

export function buildLaborByContract(contractId: string): LaborTradeRow[] {
  const list = getAgreementsByContract(contractId);
  const totalDays = list.reduce((s, a) => s + a.laborDays, 0) || 1;
  const weights = [0.35, 0.2, 0.15, 0.18, 0.12];
  return LABOR_TRADES.map((trade, i) => {
    const days = Math.round(totalDays * weights[i]);
    const dayPrice = TRADE_PRICE[trade];
    const workers = Math.max(2, Math.round(days / 8));
    const cost = Number(((days * dayPrice) / 10000).toFixed(2));
    return { trade, dayPrice, days, workers, cost };
  });
}

export function buildLaborDaily(contractId: string): LaborDailyRecord[] {
  const list = getAgreementsByContract(contractId).filter((a) => a.laborDays > 0);
  const rows: LaborDailyRecord[] = [];
  list.forEach((a, idx) => {
    const trades = ['普工', '焊工', '电工'] as const;
    trades.forEach((trade, ti) => {
      rows.push({
        id: `ld-${a.id}-${ti}`,
        date: a.actualStart || a.planStart || '2026-03-01',
        trade,
        workers: 4 + ((idx + ti) % 5),
        days: 1,
        cost: Number((((4 + ((idx + ti) % 5)) * TRADE_PRICE[trade]) / 10000).toFixed(2)),
        applyNo: `YG-2026-${100 + idx * 3 + ti}`,
        agreementId: a.id,
      });
    });
  });
  return rows;
}

export function buildMonthLaborTrend(contractId: string) {
  const trades = buildLaborByContract(contractId);
  const totalDays = trades.reduce((s, t) => s + t.days, 0);
  const totalCost = trades.reduce((s, t) => s + t.cost, 0);
  const months = ['01', '02', '03', '04', '05', '06'];
  return months.map((m, i) => {
    const f = 0.08 + (i % 4) * 0.05;
    return {
      month: `2026-${m}`,
      days: Math.round(totalDays * f),
      cost: Number((totalCost * f).toFixed(2)),
    };
  });
}

export const qualityIssues: QualityIssue[] = [
  {
    id: 'qi-01', desc: '地坪修补厚度不足，局部空鼓', level: '一般',
    agreementId: 'agb-01', agreementNo: 'XY-2026-001', owner: '王强', deadline: '2026-04-01',
    closed: false, overdue: true, contractId: 'fc-01',
  },
  {
    id: 'qi-02', desc: '栏杆焊缝未打磨，存在毛刺', level: '一般',
    agreementId: 'agb-03', agreementNo: 'XY-2026-003', owner: '赵芳', deadline: '2026-03-15',
    closed: false, overdue: true, contractId: 'fc-01',
  },
  {
    id: 'qi-03', desc: '泵座地脚螺栓未按图紧固', level: '严重',
    agreementId: 'agb-07', agreementNo: 'XY-2026-021', owner: '吴晓燕', deadline: '2026-04-20',
    closed: false, overdue: false, contractId: 'fc-06',
  },
  {
    id: 'qi-04', desc: '临边防护缺失已整改闭环', level: '严重',
    agreementId: 'agb-04', agreementNo: 'XY-2026-011', owner: '周涛', deadline: '2026-04-10',
    closed: true, overdue: false, contractId: 'fc-02',
  },
  {
    id: 'qi-05', desc: '作业区物料堆放不规范', level: '一般',
    agreementId: 'agb-05', agreementNo: 'XY-2026-012', owner: '孙丽', deadline: '2026-05-10',
    closed: true, overdue: false, contractId: 'fc-02',
  },
];

export function getQualityByContract(contractId: string) {
  return qualityIssues.filter((q) => q.contractId === contractId);
}

export function getWbsByAgreement(agreementId: string): WbsTask[] {
  const seeds: Record<string, WbsTask[]> = {
    'agb-01': [
      { id: 'w1', name: '破除旧地坪', planStart: '2026-03-01', planEnd: '2026-03-05', actualStart: '2026-03-02', actualEnd: '2026-03-06', status: '已完成', delayDays: 1, owner: '施工一班' },
      { id: 'w2', name: '基层处理', planStart: '2026-03-06', planEnd: '2026-03-10', actualStart: '2026-03-07', actualEnd: '', status: '进行中', delayDays: 0, owner: '施工一班' },
      { id: 'w3', name: '浇筑找平', planStart: '2026-03-11', planEnd: '2026-03-18', actualStart: '', actualEnd: '', status: '未开始', delayDays: 0, owner: '施工二班' },
    ],
    'agb-03': [
      { id: 'w4', name: '旧栏杆拆除', planStart: '2026-01-15', planEnd: '2026-01-20', actualStart: '2026-01-18', actualEnd: '2026-01-25', status: '延期', delayDays: 5, owner: '安装班' },
      { id: 'w5', name: '新栏杆安装', planStart: '2026-01-21', planEnd: '2026-02-01', actualStart: '2026-01-28', actualEnd: '', status: '延期', delayDays: 20, owner: '安装班' },
    ],
  };
  return (
    seeds[agreementId] || [
      {
        id: `w-${agreementId}-1`,
        name: '现场准备',
        planStart: '2026-03-01',
        planEnd: '2026-03-03',
        actualStart: '2026-03-01',
        actualEnd: '2026-03-03',
        status: '已完成',
        delayDays: 0,
        owner: '项目组',
      },
      {
        id: `w-${agreementId}-2`,
        name: '主体施工',
        planStart: '2026-03-04',
        planEnd: '2026-03-15',
        actualStart: '2026-03-05',
        actualEnd: '',
        status: '进行中',
        delayDays: 0,
        owner: '项目组',
      },
    ]
  );
}

export function getPaymentsByAgreement(agreementId: string): PaymentRecord[] {
  const a = getAgreementById(agreementId);
  if (!a) return [];
  return [
    { id: 'p1', stage: '申报', amount: a.declareAmount, date: a.planStart, remark: '协议单申报' },
    { id: 'p2', stage: '审批', amount: a.approvedAmount, date: a.planStart, remark: '审批通过' },
    { id: 'p3', stage: '请款', amount: a.requestAmount, date: a.actualStart || a.planStart, remark: '付款申请' },
    { id: 'p4', stage: '实际付款', amount: a.paidAmount, date: a.actualStart || a.planStart, remark: '到账' },
  ];
}

export function getChangePriceByAgreement(agreementId: string): ChangePriceRecord[] {
  const a = getAgreementById(agreementId);
  if (!a) return [];
  if (!a.priced && a.revisedAmount === a.approvedAmount) return [];
  return [
    {
      id: 'cp1',
      type: a.priced ? '认价' : '变更',
      amount: a.revisedAmount,
      declareDiff: Number((a.revisedAmount - a.declareAmount).toFixed(2)),
      date: a.actualStart || a.planStart,
      status: a.priced ? '已认价' : '变更审批中',
    },
  ];
}

export interface OverviewFilter {
  year?: string;
  /** 统计区间起（含），YYYY-MM-DD */
  dateFrom?: string;
  /** 统计区间止（含），YYYY-MM-DD */
  dateTo?: string;
}

function inDateRange(date: string | undefined, from?: string, to?: string): boolean {
  if (!from && !to) return true;
  if (!date) return false;
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
}

/** 看板一：按年度 + 签订/计划开工时间区间筛选框架合同 */
export function filterFrameworkContracts(f: OverviewFilter): FrameworkBoardContract[] {
  return frameworkBoardContracts.filter((c) => {
    if (f.year && c.year !== f.year) return false;
    const signDate = c.base.signDate || '';
    if (!inDateRange(signDate, f.dateFrom, f.dateTo)) return false;
    return true;
  });
}

/** 看板一：在已筛合同范围内，再按协议单计划开工日落入统计区间 */
export function filterAgreements(contracts: FrameworkBoardContract[], f: OverviewFilter): AgreementBoardRecord[] {
  const ids = new Set(contracts.map((c) => c.id));
  return agreementBoardRecords.filter((a) => {
    if (!ids.has(a.frameworkContractId)) return false;
    const ref = a.planStart || a.actualStart || '';
    if (!inDateRange(ref, f.dateFrom, f.dateTo)) return false;
    return true;
  });
}

export function getOverviewKpis(contracts: FrameworkBoardContract[], agreements: AgreementBoardRecord[]) {
  const year = String(new Date().getFullYear());
  const newSign = contracts.filter((c) => c.year === year).length;
  const executingFc = contracts.filter((c) => c.status === 'executing').length;
  const normal = agreements.filter((a) => a.type === 'normal').length;
  const urgent = agreements.filter((a) => a.type === 'urgent').length;
  const executingAg = agreements.filter((a) => a.status === 'executing' || a.status === 'resumed').length;
  const stopped = agreements.filter((a) => a.status === 'stopped').length;
  const delayed = agreements.filter((a) => a.status === 'delayed' || delayDaysOf(a) > 0 && a.status !== 'finished' && a.status !== 'settled').length;
  const finished = agreements.filter((a) => a.status === 'finished' || a.status === 'settled').length;
  const settled = agreements.filter((a) => a.status === 'settled').length;

  const revised = contracts.reduce((s, c) => s + c.costs.revisedAmount, 0);
  const approved = contracts.reduce((s, c) => s + c.costs.approvedDeclaredAmount, 0);
  const request = contracts.reduce((s, c) => s + c.costs.requestAmount, 0);
  const paid = contracts.reduce((s, c) => s + c.costs.paidAmount, 0);
  const settlement = contracts.reduce((s, c) => s + (c.costs.settlementAmount || 0), 0);
  const payRatio = revised > 0 ? paid / revised : 0;

  const laborDays = agreements.reduce((s, a) => s + a.laborDays, 0);
  const laborCost = agreements.reduce((s, a) => s + a.laborCost, 0);
  const openQi = qualityIssues.filter((q) => !q.closed && contracts.some((c) => c.id === q.contractId)).length;

  return {
    frameworkCount: contracts.length,
    newSign,
    executingFc,
    agreementTotal: agreements.length,
    normal,
    urgent,
    executingAg,
    stopped,
    delayed,
    finished,
    settled,
    revised,
    approved,
    request,
    paid,
    settlement,
    payRatio,
    laborDays,
    laborCost,
    openQi,
  };
}

export function getTypeDistribution(agreements: AgreementBoardRecord[]) {
  const normal = agreements.filter((a) => a.type === 'normal').length;
  const urgent = agreements.filter((a) => a.type === 'urgent').length;
  return [
    { key: 'normal', label: '普通零星', count: normal, color: '#8BC8EA' },
    { key: 'urgent', label: '紧急抢修', count: urgent, color: '#EA6668' },
  ];
}

export function getStatusDistribution(agreements: AgreementBoardRecord[]) {
  const keys: AgreementExecStatus[] = [
    'pending_approve', 'executing', 'stopped', 'finished', 'settled', 'delayed',
  ];
  return keys.map((k) => ({
    key: k,
    label: agreementExecStatusMap[k].label,
    count: agreements.filter((a) => a.status === k).length,
  }));
}

export function getDeptCountRank(agreements: AgreementBoardRecord[]) {
  const map: Record<string, number> = {};
  agreements.forEach((a) => {
    map[a.department] = (map[a.department] || 0) + 1;
  });
  return Object.entries(map)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function getDeptCostRank(agreements: AgreementBoardRecord[]) {
  const map: Record<string, number> = {};
  agreements.forEach((a) => {
    map[a.department] = (map[a.department] || 0) + a.revisedAmount;
  });
  return Object.entries(map)
    .map(([name, amount]) => ({ name, amount: Number(amount.toFixed(2)) }))
    .sort((a, b) => b.amount - a.amount);
}

export function getCostCompare(contracts: FrameworkBoardContract[]) {
  return [
    { name: '签订额', value: Number(contracts.reduce((s, c) => s + c.costs.signedAmount, 0).toFixed(2)) },
    { name: '修正额', value: Number(contracts.reduce((s, c) => s + c.costs.revisedAmount, 0).toFixed(2)) },
    { name: '累计申报审批', value: Number(contracts.reduce((s, c) => s + c.costs.approvedDeclaredAmount, 0).toFixed(2)) },
    { name: '累计请款', value: Number(contracts.reduce((s, c) => s + c.costs.requestAmount, 0).toFixed(2)) },
    { name: '实际付款', value: Number(contracts.reduce((s, c) => s + c.costs.paidAmount, 0).toFixed(2)) },
    { name: '结算', value: Number(contracts.reduce((s, c) => s + (c.costs.settlementAmount || 0), 0).toFixed(2)) },
  ];
}

export function getPaymentStructure(contracts: FrameworkBoardContract[]) {
  const prepay = contracts.reduce((s, c) => s + c.costs.prepayAmount, 0);
  const paid = contracts.reduce((s, c) => s + c.costs.paidAmount, 0);
  const progress = Math.max(0, paid - prepay) * 0.7;
  const settle = Math.max(0, paid - prepay - progress);
  return [
    { name: '预付款', value: Number(prepay.toFixed(2)), color: '#8BC8EA' },
    { name: '进度款', value: Number(progress.toFixed(2)), color: '#52C41A' },
    { name: '结算款', value: Number(settle.toFixed(2)), color: '#FAAD14' },
  ];
}

const CATEGORY_COLORS: Record<SporadicEngineeringCategory, string> = {
  土建市政类: '#8BC8EA',
  钢结构类: '#52C41A',
  防腐保温: '#FAAD14',
  安全环保整改: '#EA6668',
  工程检测: '#64748b',
  地质勘探: '#7C6AF2',
};

/** 看板一：按 G零星工程分类统计协议单数量与修正总金额（万元） */
export function getCategoryStats(agreements: AgreementBoardRecord[]) {
  return SPORADIC_ENGINEERING_CATEGORIES.map((category) => {
    const rows = agreements.filter((a) => a.category === category);
    const amount = rows.reduce((s, a) => s + a.revisedAmount, 0);
    return {
      category,
      count: rows.length,
      amount: Number(amount.toFixed(2)),
      color: CATEGORY_COLORS[category],
    };
  });
}

export function getTradeCostShare(agreements: AgreementBoardRecord[]) {
  const totalDays = agreements.reduce((s, a) => s + a.laborDays, 0) || 1;
  const weights = [0.35, 0.2, 0.15, 0.18, 0.12];
  const rows = LABOR_TRADES.map((trade, i) => {
    const days = Math.round(totalDays * weights[i]);
    const cost = Number(((days * TRADE_PRICE[trade]) / 10000).toFixed(2));
    return { trade, dayPrice: TRADE_PRICE[trade], days, workers: Math.max(2, Math.round(days / 8)), cost };
  });
  const totalCost = rows.reduce((s, r) => s + r.cost, 0) || 1;
  return rows.map((r) => ({ ...r, ratio: r.cost / totalCost }));
}

export function getMonthLaborGlobal(agreements: AgreementBoardRecord[]) {
  const totalDays = agreements.reduce((s, a) => s + a.laborDays, 0);
  const totalCost = agreements.reduce((s, a) => s + a.laborCost, 0);
  return ['01', '02', '03', '04', '05', '06'].map((m, i) => {
    const f = 0.1 + (i % 3) * 0.06;
    return { month: `2026-${m}`, days: Math.round(totalDays * f), cost: Number((totalCost * f).toFixed(2)) };
  });
}

export function getContractListRows(contracts: FrameworkBoardContract[]) {
  return contracts
    .map((c) => {
      const ags = getAgreementsByContract(c.id);
      const urgent = ags.filter((a) => a.type === 'urgent').length;
      const finished = ags.filter((a) => a.status === 'finished' || a.status === 'settled').length;
      const executing = ags.filter((a) => a.status === 'executing' || a.status === 'resumed').length;
      const delayed = ags.filter((a) => a.status === 'delayed').length;
      const laborDays = ags.reduce((s, a) => s + a.laborDays, 0);
      const laborCost = ags.reduce((s, a) => s + a.laborCost, 0);
      const openQi = qualityIssues.filter((q) => q.contractId === c.id && !q.closed).length;
      const occupied = occupiedAmount(c.id);
      const payRatio = c.costs.revisedAmount > 0 ? c.costs.paidAmount / c.costs.revisedAmount : 0;
      const occ = calcOccupancy(c.costs.revisedAmount, occupied);
      return {
        contract: c,
        agreementTotal: ags.length,
        urgent,
        finished,
        executing,
        delayed,
        revised: c.costs.revisedAmount,
        paid: c.costs.paidAmount,
        payRatio,
        laborDays,
        laborCost,
        openQi,
        occupancy: occ,
      };
    })
    .sort((a, b) => {
      if (b.delayed !== a.delayed) return b.delayed - a.delayed;
      if ((b.occupancy.level === 'over' ? 1 : 0) !== (a.occupancy.level === 'over' ? 1 : 0)) {
        return (b.occupancy.level === 'over' ? 1 : 0) - (a.occupancy.level === 'over' ? 1 : 0);
      }
      return b.occupancy.ratio - a.occupancy.ratio;
    });
}

export function getRiskPanels(contracts: FrameworkBoardContract[], agreements: AgreementBoardRecord[]) {
  const delayedList = agreements
    .filter((a) => a.status === 'delayed' || (delayDaysOf(a) > 0 && a.status !== 'finished' && a.status !== 'settled'))
    .map((a) => ({
      ...a,
      delayDays: delayDaysOf(a),
    }));

  const overQuota = contracts
    .map((c) => {
      const occ = calcOccupancy(c.costs.revisedAmount, occupiedAmount(c.id));
      return { contract: c, ...occ, occupied: occupiedAmount(c.id) };
    })
    .filter((x) => x.level !== 'normal');

  const openQi = qualityIssues.filter(
    (q) => !q.closed && contracts.some((c) => c.id === q.contractId),
  );

  const unsettle = agreements.filter(
    (a) => (a.status === 'finished' || a.status === 'settled') && (!a.priced || a.settlementAmount == null),
  );

  return { delayedList, overQuota, openQi, unsettle };
}

export function formatWan(v: number | null | undefined): string {
  if (v == null) return '—';
  return v.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
}

export function pct(v: number): string {
  return `${(v * 100).toFixed(1)}%`;
}
