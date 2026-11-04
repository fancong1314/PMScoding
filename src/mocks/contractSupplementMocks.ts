/** 合同补充协议 — 演示数据 */
import {
  buildContractFullName,
  contractDocuments,
  FIXED_PAYMENT_CONDITION_DEFS,
  generateContractFeeLines,
  getContractDocumentById,
  normalizePaymentConditions,
  type ContractDocument,
  type ContractFeeLine,
} from '@/mocks/contractDocumentMocks';
import { contracts } from '@/mocks/contractExecutionMocks';
import { getPricingsByContractId } from '@/mocks/pricings';

export type SupplementStatus = '审核中' | '已通过' | '已驳回';

export const SUPPLEMENT_STATUSES: SupplementStatus[] = ['审核中', '已通过', '已驳回'];

export const SUPPLEMENT_STORAGE_KEY = 'pms_contract_supplement_v3';

/** 修正付款条件可选类型（与合同付款条件八项一致） */
export const PAYMENT_CONDITION_TYPES = FIXED_PAYMENT_CONDITION_DEFS.map((d) => d.title);

export type PaymentConditionType = (typeof PAYMENT_CONDITION_TYPES)[number];

export interface PaymentConditionHistoryItem {
  /** 如：完工款（合同名称-合同号） / 完工款（补充协议单号） */
  sourceLabel: string;
  content: string;
  source: 'contract' | 'supplement';
  supplementNo?: string;
}

/** 关联认价单（展示申请单号，可跳转合同执行·认价 TAB） */
export interface RelatedPricingRef {
  id: string;
  applyNumber: string;
}

/** 合同资料 id / 合同号 → 合同执行管理合同 id */
export function resolveExecutionContractId(documentOrContractId: string, contractNo?: string): string {
  if (documentOrContractId.startsWith('c-')) return documentOrContractId;
  if (contractNo) {
    const byNo = contracts.find((c) => c.contractNo === contractNo);
    if (byNo) return byNo.id;
  }
  const doc = getContractDocumentById(documentOrContractId);
  if (doc) {
    const byNo = contracts.find((c) => c.contractNo === doc.contractNo);
    if (byNo) return byNo.id;
  }
  const m = documentOrContractId.match(/^cd-(\d+)$/i);
  if (m) return `c-${m[1]}`;
  return documentOrContractId;
}

export function getPricingsForDocumentContract(documentId: string, contractNo?: string) {
  const execId = resolveExecutionContractId(documentId, contractNo);
  return getPricingsByContractId(execId);
}

export function buildPricingTabUrl(documentId: string, contractNo?: string): string {
  const execId = resolveExecutionContractId(documentId, contractNo);
  return `/project-contract/execution/list?contractId=${encodeURIComponent(execId)}&tab=pricing`;
}

/** 已签订（可发起补充协议）状态：系统内「已确认」对应业务「已签订」 */
export const SIGNED_CONTRACT_STATUSES = ['已确认'] as const;

export function canCreateSupplement(status: string): boolean {
  return (SIGNED_CONTRACT_STATUSES as readonly string[]).includes(status);
}

/** 费用表展示名（对齐合同费用：设计费/建安费/设备费/其他费） */
export function displayFeeType(feeType: string): string {
  if (feeType === '建筑施工费') return '建安费';
  if (feeType === '其他费用') return '其他费';
  return feeType;
}

export interface SupplementFeeLine {
  feeType: string;
  projectActualAmount: number;
  occupiedAmount: number;
  availableAmount: number;
  /** 当前合同占用金额 */
  currentContractOccupied: number;
  /** 本次补充金额 */
  supplementAmount: number;
}

export interface SupplementAttachment {
  id: string;
  name: string;
  size: number;
}

export interface ContractSupplement {
  id: string;
  contractId: string;
  /** 补充协议单号（自动生成） */
  supplementNo: string;
  applicant: string;
  applyDept: string;
  applyTime: string;
  amount: number;
  status: SupplementStatus;
  mainContent: string;
  remark: string;
  /** 是否影响原合同工期 */
  affectOriginalDuration: boolean;
  /** 合同修订完工时间（影响工期=是） */
  revisedCompletionDate: string;
  /** 补充协议开始时间（影响工期=否） */
  supplementStartDate: string;
  /** 补充协议结束时间（影响工期=否） */
  supplementEndDate: string;
  /** 本次修正的付款条件类型 */
  paymentConditionType: PaymentConditionType | '';
  /** 本次付款条件内容 */
  paymentConditionContent: string;
  /** 列表附件展示名 */
  attachmentName: string;
  feeLines: SupplementFeeLine[];
  attachments: SupplementAttachment[];
  /** 关联认价单 */
  relatedPricings: RelatedPricingRef[];
}

function pricingRefs(documentId: string, applyNumbers: string[]): RelatedPricingRef[] {
  const list = getPricingsForDocumentContract(documentId);
  return applyNumbers
    .map((no) => {
      const hit = list.find((p) => p.applyNumber === no || p.id === no);
      return hit ? { id: hit.id, applyNumber: hit.applyNumber } : null;
    })
    .filter((x): x is RelatedPricingRef => !!x);
}

function feeSnapshot(doc: ContractDocument, amounts: number[]): SupplementFeeLine[] {
  const lines = doc.feeLines?.length
    ? doc.feeLines
    : generateContractFeeLines(doc.contractAmount, Math.round(doc.contractAmount * 0.2));
  return lines.map((l: ContractFeeLine, i) => ({
    feeType: l.feeType,
    projectActualAmount: l.projectActualAmount,
    occupiedAmount: l.occupiedAmount,
    availableAmount: l.availableAmount,
    currentContractOccupied: l.contractAmount,
    supplementAmount: amounts[i] ?? 0,
  }));
}

type SupplementSeed = Omit<
  ContractSupplement,
  | 'supplementNo'
  | 'affectOriginalDuration'
  | 'revisedCompletionDate'
  | 'supplementStartDate'
  | 'supplementEndDate'
  | 'paymentConditionType'
  | 'paymentConditionContent'
> &
  Partial<
    Pick<
      ContractSupplement,
      | 'supplementNo'
      | 'affectOriginalDuration'
      | 'revisedCompletionDate'
      | 'supplementStartDate'
      | 'supplementEndDate'
      | 'paymentConditionType'
      | 'paymentConditionContent'
    >
  >;

const seed: SupplementSeed[] = [
  // cd-001 已确认 — 覆盖三态
  {
    id: 'sup-001',
    contractId: 'cd-001',
    applicant: '王小明',
    applyDept: '信息部',
    applyTime: '2026-03-12',
    amount: 128500,
    status: '审核中',
    mainContent: '高炉耐材砌筑增加局部加固及隐蔽工程验收补充条款。',
    remark: '按现场签证同步补充。',
    attachmentName: '补充协议-耐材加固.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-001')!, [45000, 18500, 52000, 13000]),
    attachments: [{ id: 'f1', name: '补充协议-耐材加固.pdf', size: 1_024_000 }],
    relatedPricings: pricingRefs('cd-001', ['RJ-2024-001', 'RJ-2024-002']),
  },
  {
    id: 'sup-002',
    contractId: 'cd-001',
    applicant: '李建国',
    applyDept: '工程管理部',
    applyTime: '2026-02-20',
    amount: 86000,
    status: '已通过',
    mainContent: '增加炉壳保温材料用量及施工措施费。',
    remark: '',
    attachmentName: '补充协议-保温材料.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-001')!, [52000, 8000, 20000, 6000]),
    attachments: [{ id: 'f2', name: '补充协议-保温材料.pdf', size: 860_000 }],
    relatedPricings: pricingRefs('cd-001', ['RJ-2024-003']),
  },
  {
    id: 'sup-003',
    contractId: 'cd-001',
    applicant: '张明远',
    applyDept: '炼铁厂',
    applyTime: '2026-01-28',
    amount: 42300,
    status: '已驳回',
    mainContent: '增加脚手架租赁天数费用。',
    remark: '测算依据不足，退回补件。',
    attachmentName: '补充协议-脚手架.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-001')!, [30000, 0, 0, 12300]),
    attachments: [{ id: 'f3', name: '补充协议-脚手架.pdf', size: 512_000 }],
    relatedPricings: [],
  },
  {
    id: 'sup-004',
    contractId: 'cd-001',
    applicant: '周建华',
    applyDept: '工程管理部',
    applyTime: '2026-04-05',
    amount: 156800,
    status: '已通过',
    mainContent: '热风管道保温范围扩大及材料价差调整。',
    remark: '已纳入修正合同金额。',
    attachmentName: '补充协议-热风管道.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-001')!, [68000, 12000, 62000, 14800]),
    attachments: [{ id: 'f4', name: '补充协议-热风管道.pdf', size: 1_200_000 }],
    relatedPricings: pricingRefs('cd-001', ['RJ-2024-001', 'RJ-2024-004']),
  },
  {
    id: 'sup-005',
    contractId: 'cd-001',
    applicant: '王小明',
    applyDept: '信息部',
    applyTime: '2026-04-18',
    amount: 27500,
    status: '审核中',
    mainContent: '增加夜间施工降效补偿费用。',
    remark: '',
    attachmentName: '补充协议-夜间施工.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-001')!, [20000, 0, 0, 7500]),
    attachments: [{ id: 'f5', name: '补充协议-夜间施工.pdf', size: 420_000 }],
    relatedPricings: pricingRefs('cd-001', ['RJ-2024-005']),
  },
  // cd-002
  {
    id: 'sup-006',
    contractId: 'cd-002',
    applicant: '陈志强',
    applyDept: '炼钢厂',
    applyTime: '2026-03-01',
    amount: 98000,
    status: '已通过',
    mainContent: '转炉基础预埋件规格变更引起的费用增加。',
    remark: '',
    attachmentName: '补充协议-预埋件.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-002')!, [70000, 8000, 12000, 8000]),
    attachments: [{ id: 'f6', name: '补充协议-预埋件.pdf', size: 700_000 }],
    relatedPricings: (() => {
      const list = getPricingsForDocumentContract('cd-002');
      return list.slice(0, 2).map((p) => ({ id: p.id, applyNumber: p.applyNumber }));
    })(),
  },
  {
    id: 'sup-007',
    contractId: 'cd-002',
    applicant: '刘军',
    applyDept: '工程管理部',
    applyTime: '2026-03-22',
    amount: 33500,
    status: '审核中',
    mainContent: '地基处理加深段工程量增补。',
    remark: '',
    attachmentName: '补充协议-地基处理.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-002')!, [28000, 0, 0, 5500]),
    attachments: [{ id: 'f7', name: '补充协议-地基处理.pdf', size: 390_000 }],
    relatedPricings: (() => {
      const list = getPricingsForDocumentContract('cd-002');
      return list.slice(1, 2).map((p) => ({ id: p.id, applyNumber: p.applyNumber }));
    })(),
  },
  {
    id: 'sup-008',
    contractId: 'cd-002',
    applicant: '周建华',
    applyDept: '工程管理部',
    applyTime: '2026-02-10',
    amount: 15200,
    status: '已驳回',
    mainContent: '临建场地租赁费用增补。',
    remark: '不属于本合同范围。',
    attachmentName: '补充协议-临建.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-002')!, [0, 0, 0, 15200]),
    attachments: [{ id: 'f8', name: '补充协议-临建.pdf', size: 280_000 }],
    relatedPricings: [],
  },
  // cd-003
  {
    id: 'sup-009',
    contractId: 'cd-003',
    applicant: '赵卫东',
    applyDept: '轧钢厂',
    applyTime: '2026-04-02',
    amount: 210000,
    status: '审核中',
    mainContent: '主传动变频器型号升级及调试周期延长费用。',
    remark: '',
    attachmentName: '补充协议-变频器升级.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-003')!, [0, 25000, 170000, 15000]),
    attachments: [{ id: 'f9', name: '补充协议-变频器升级.pdf', size: 1_500_000 }],
    relatedPricings: (() => {
      const list = getPricingsForDocumentContract('cd-003');
      return list.slice(0, 1).map((p) => ({ id: p.id, applyNumber: p.applyNumber }));
    })(),
  },
  {
    id: 'sup-010',
    contractId: 'cd-003',
    applicant: '孙伟',
    applyDept: '设备部',
    applyTime: '2026-03-15',
    amount: 68000,
    status: '已通过',
    mainContent: '增加备品备件清单及随机工具。',
    remark: '',
    attachmentName: '补充协议-备件.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-003')!, [0, 0, 62000, 6000]),
    attachments: [{ id: 'f10', name: '补充协议-备件.pdf', size: 640_000 }],
    relatedPricings: (() => {
      const list = getPricingsForDocumentContract('cd-003');
      return list.slice(0, 2).map((p) => ({ id: p.id, applyNumber: p.applyNumber }));
    })(),
  },
  // cd-006
  {
    id: 'sup-011',
    contractId: 'cd-006',
    applicant: '吴昊',
    applyDept: '环保部',
    applyTime: '2026-05-08',
    amount: 45200,
    status: '已通过',
    mainContent: '烟囱防腐涂料等级提升增补。',
    remark: '',
    attachmentName: '补充协议-防腐.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-006')!, [32000, 5000, 0, 8200]),
    attachments: [{ id: 'f11', name: '补充协议-防腐.pdf', size: 510_000 }],
    relatedPricings: (() => {
      const list = getPricingsForDocumentContract('cd-006');
      return list.slice(0, 1).map((p) => ({ id: p.id, applyNumber: p.applyNumber }));
    })(),
  },
  {
    id: 'sup-012',
    contractId: 'cd-006',
    applicant: '冯志明',
    applyDept: '工程管理部',
    applyTime: '2026-05-20',
    amount: 18800,
    status: '审核中',
    mainContent: '管道支架节点加强措施费。',
    remark: '',
    attachmentName: '补充协议-支架.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-006')!, [15000, 0, 0, 3800]),
    attachments: [{ id: 'f12', name: '补充协议-支架.pdf', size: 360_000 }],
    relatedPricings: [],
  },
  // cd-007
  {
    id: 'sup-013',
    contractId: 'cd-007',
    applicant: '郑明',
    applyDept: '动力厂',
    applyTime: '2026-05-01',
    amount: 125600,
    status: '已驳回',
    mainContent: '锅炉受热面材质变更费用。',
    remark: '需补充厂家确认函后重提。',
    attachmentName: '补充协议-受热面.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-007')!, [20000, 15600, 80000, 10000]),
    attachments: [{ id: 'f13', name: '补充协议-受热面.pdf', size: 880_000 }],
    relatedPricings: [],
  },
  {
    id: 'sup-014',
    contractId: 'cd-007',
    applicant: '蒋伟',
    applyDept: '工程管理部',
    applyTime: '2026-05-28',
    amount: 73600,
    status: '审核中',
    mainContent: '汽水管道保温厚度调整增补。',
    remark: '',
    attachmentName: '补充协议-保温.pdf',
    feeLines: feeSnapshot(getContractDocumentById('cd-007')!, [48000, 0, 18000, 7600]),
    attachments: [{ id: 'f14', name: '补充协议-保温.pdf', size: 470_000 }],
    relatedPricings: (() => {
      const list = getPricingsForDocumentContract('cd-007');
      return list.slice(0, 2).map((p) => ({ id: p.id, applyNumber: p.applyNumber }));
    })(),
  },
];

const paymentDemoContents: Record<string, string> = {
  预付款: '补充约定：预付款支付比例调整为合同金额的12%，乙方须在收款后10日内提交等额预付款保函。',
  进度款: '补充约定：进度款按月申报，审核通过后支付当月已完工程量对应价款的85%。',
  完工款: '补充约定：工程完工并经甲方书面确认后30日内支付至累计已付金额达合同额的90%。',
  调试款: '补充约定：单体调试合格后支付调试款，金额为合同额的3%。',
  验收款: '补充约定：竣工验收合格后支付验收款，金额为合同额的2%。',
  结算款: '补充约定：结算审核定案后支付结算尾款。',
  质保金: '补充约定：质保金比例调整为合同金额的3%，质保期满无质量异议后支付。',
  履约保证金: '补充约定：履约保证金在合同履约完毕并办结结算后无息退还。',
};

function enrichSeedRow(row: SupplementSeed, index: number): ContractSupplement {
  const affect = index % 2 === 0;
  const type = PAYMENT_CONDITION_TYPES[index % PAYMENT_CONDITION_TYPES.length];
  return {
    ...row,
    relatedPricings: Array.isArray(row.relatedPricings) ? row.relatedPricings : [],
    supplementNo: row.supplementNo || `BCXY-2026-${String(index + 1).padStart(4, '0')}`,
    affectOriginalDuration: row.affectOriginalDuration ?? affect,
    revisedCompletionDate: row.revisedCompletionDate ?? (affect ? '2026-12-31' : ''),
    supplementStartDate: row.supplementStartDate ?? (affect ? '' : '2026-03-01'),
    supplementEndDate: row.supplementEndDate ?? (affect ? '' : '2026-08-31'),
    paymentConditionType: row.paymentConditionType || type,
    paymentConditionContent:
      row.paymentConditionContent || paymentDemoContents[type] || `补充约定：调整「${type}」支付条件。`,
  };
}

const enrichedSeed: ContractSupplement[] = seed.map((row, i) => enrichSeedRow(row, i));

function cloneSeed(): ContractSupplement[] {
  return JSON.parse(JSON.stringify(enrichedSeed)) as ContractSupplement[];
}

let memoryStore: ContractSupplement[] | null = null;

function normalizeSupplement(row: ContractSupplement): ContractSupplement {
  return {
    ...row,
    relatedPricings: Array.isArray(row.relatedPricings) ? row.relatedPricings : [],
    supplementNo: row.supplementNo || '',
    affectOriginalDuration: !!row.affectOriginalDuration,
    revisedCompletionDate: row.revisedCompletionDate || '',
    supplementStartDate: row.supplementStartDate || '',
    supplementEndDate: row.supplementEndDate || '',
    paymentConditionType: row.paymentConditionType || '',
    paymentConditionContent: row.paymentConditionContent || '',
  };
}

export function generateSupplementNo(list?: ContractSupplement[]): string {
  const year = new Date().getFullYear();
  const source = list || loadSupplementStore();
  let max = 0;
  source.forEach((s) => {
    const m = (s.supplementNo || '').match(/BCXY-(\d{4})-(\d+)/);
    if (m && Number(m[1]) === year) max = Math.max(max, Number(m[2]));
  });
  return `BCXY-${year}-${String(max + 1).padStart(4, '0')}`;
}

/** 回显所选付款条件类型在原合同及历史补充协议中的内容 */
export function getPaymentConditionHistory(
  contractId: string,
  conditionType: string,
  excludeSupplementId?: string,
): PaymentConditionHistoryItem[] {
  if (!conditionType) return [];
  const items: PaymentConditionHistoryItem[] = [];
  const doc = getContractDocumentById(contractId);
  if (doc) {
    const conditions = normalizePaymentConditions(doc.paymentConditions, {
      prepay: doc.prepayCondition,
      progress: doc.progressPayCondition,
      warranty: doc.warrantyPayCondition,
    });
    const hit = conditions.find((c) => c.title === conditionType);
    const fullName =
      buildContractFullName(doc.projectName, doc.contractNameSuffix) || doc.contractName || '合同';
    const content = (hit?.content || '').trim();
    if (content) {
      items.push({
        sourceLabel: `${conditionType}（${fullName}-${doc.contractNo}）`,
        content,
        source: 'contract',
      });
    }
  }
  const supplements = getSupplementsByContractId(contractId)
    .filter((s) => s.id !== excludeSupplementId)
    .filter((s) => s.paymentConditionType === conditionType && (s.paymentConditionContent || '').trim())
    .sort((a, b) => a.applyTime.localeCompare(b.applyTime) || a.supplementNo.localeCompare(b.supplementNo));
  supplements.forEach((s) => {
    items.push({
      sourceLabel: `${conditionType}（${s.supplementNo || s.id}）`,
      content: s.paymentConditionContent.trim(),
      source: 'supplement',
      supplementNo: s.supplementNo,
    });
  });
  return items;
}

export function loadSupplementStore(): ContractSupplement[] {
  if (memoryStore) return memoryStore;
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(SUPPLEMENT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ContractSupplement[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          memoryStore = parsed.map(normalizeSupplement);
          return memoryStore;
        }
      }
    } catch {
      /* ignore */
    }
  }
  memoryStore = cloneSeed();
  saveSupplementStore(memoryStore);
  return memoryStore;
}

export function saveSupplementStore(list: ContractSupplement[]): void {
  memoryStore = list;
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SUPPLEMENT_STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function getSupplementsByContractId(contractId: string): ContractSupplement[] {
  return loadSupplementStore()
    .filter((s) => s.contractId === contractId)
    .sort((a, b) => b.applyTime.localeCompare(a.applyTime) || b.id.localeCompare(a.id));
}

export function getSupplementById(id: string): ContractSupplement | undefined {
  return loadSupplementStore().find((s) => s.id === id);
}

/** 历史补充金额：已通过合计（元） */
export function getHistoricalSupplementAmount(contractId: string, excludeId?: string): number {
  return getSupplementsByContractId(contractId)
    .filter((s) => s.status === '已通过' && s.id !== excludeId)
    .reduce((sum, s) => sum + s.amount, 0);
}

/** 列表页合计：全部记录金额合计（元） */
export function getSupplementTotalAmount(contractId: string): number {
  return getSupplementsByContractId(contractId).reduce((sum, s) => sum + s.amount, 0);
}

export function upsertSupplement(record: ContractSupplement): void {
  const list = loadSupplementStore();
  const normalized = normalizeSupplement({
    ...record,
    supplementNo: record.supplementNo || generateSupplementNo(list),
  });
  const idx = list.findIndex((s) => s.id === normalized.id);
  if (idx >= 0) list[idx] = normalized;
  else list.unshift(normalized);
  saveSupplementStore([...list]);
}

export function buildEmptyFeeLines(contractId: string): SupplementFeeLine[] {
  const doc = getContractDocumentById(contractId);
  if (!doc) {
    return generateContractFeeLines(1_000_000).map((l) => ({
      feeType: l.feeType,
      projectActualAmount: l.projectActualAmount,
      occupiedAmount: l.occupiedAmount,
      availableAmount: l.availableAmount,
      currentContractOccupied: l.contractAmount,
      supplementAmount: 0,
    }));
  }
  return feeSnapshot(doc, [0, 0, 0, 0]);
}

export function formatYuan(n: number): string {
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function getContractContext(contractId: string): ContractDocument | undefined {
  return getContractDocumentById(contractId) || contractDocuments.find((c) => c.id === contractId);
}

export const supplementStatusStyle: Record<SupplementStatus, string> = {
  审核中: 'bg-sky-500 text-white',
  已通过: 'bg-emerald-500 text-white',
  已驳回: 'bg-rose-500 text-white',
};
