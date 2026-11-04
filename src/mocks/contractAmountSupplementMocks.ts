/** 合同金额增补 — 演示数据（逻辑对齐补充协议，面向开口合同） */
import {
  buildContractFullName,
  contractDocuments,
  FIXED_PAYMENT_CONDITION_DEFS,
  generateContractFeeLines,
  getContractDocumentById,
  normalizePaymentConditions,
  quotationMethods,
  type ContractDocument,
  type ContractFeeLine,
} from '@/mocks/contractDocumentMocks';
import {
  buildEmptyFeeLines,
  buildPricingTabUrl,
  canCreateSupplement,
  displayFeeType,
  formatYuan,
  getPricingsForDocumentContract,
  type RelatedPricingRef,
  type SupplementAttachment,
  type SupplementFeeLine,
  type SupplementStatus,
} from '@/mocks/contractSupplementMocks';

export type AmountSupplementStatus = SupplementStatus;
export const AMOUNT_SUPPLEMENT_STATUSES: AmountSupplementStatus[] = ['审核中', '已通过', '已驳回'];

export const AMOUNT_SUPPLEMENT_STORAGE_KEY = 'pms_contract_amount_supplement_v1';

/** 开口合同报价方式：可发起金额增补 */
export const OPEN_QUOTATION_METHODS = ['综合单价', '费率', 'EMC'] as const;

export function isOpenQuotationMethod(method: string): boolean {
  return (OPEN_QUOTATION_METHODS as readonly string[]).includes(method);
}

export function canCreateAmountSupplement(
  contract: Pick<ContractDocument, 'contractStatus' | 'quotationMethod'>,
): boolean {
  return canCreateSupplement(contract.contractStatus) && isOpenQuotationMethod(contract.quotationMethod || '');
}

export const PAYMENT_CONDITION_TYPES = FIXED_PAYMENT_CONDITION_DEFS.map((d) => d.title);
export type PaymentConditionType = (typeof PAYMENT_CONDITION_TYPES)[number];

export interface AmountSupplementFeeLine extends SupplementFeeLine {
  /** 本次增补金额 */
  supplementAmount: number;
}

export interface ContractAmountSupplement {
  id: string;
  contractId: string;
  /** 增补单号（自动生成） */
  supplementNo: string;
  applicant: string;
  applyDept: string;
  applyTime: string;
  amount: number;
  status: AmountSupplementStatus;
  /** 增补内容说明 */
  mainContent: string;
  remark: string;
  affectOriginalDuration: boolean;
  revisedCompletionDate: string;
  /** 增补内容开始时间 */
  contentStartDate: string;
  /** 增补内容结束时间 */
  contentEndDate: string;
  paymentConditionType: PaymentConditionType | '';
  paymentConditionContent: string;
  attachmentName: string;
  feeLines: AmountSupplementFeeLine[];
  attachments: SupplementAttachment[];
  relatedPricings: RelatedPricingRef[];
}

export interface PaymentConditionHistoryItem {
  sourceLabel: string;
  content: string;
  source: 'contract' | 'supplement';
  supplementNo?: string;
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

function feeSnapshot(doc: ContractDocument, amounts: number[]): AmountSupplementFeeLine[] {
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

const openContractIds = contractDocuments
  .filter((c) => isOpenQuotationMethod(c.quotationMethod) && canCreateSupplement(c.contractStatus))
  .map((c) => c.id);

const primaryId = openContractIds[0] || 'cd-001';
const secondId = openContractIds[1] || openContractIds[0] || 'cd-002';
const thirdId = openContractIds[2] || openContractIds[0] || 'cd-003';

type SeedRow = Omit<
  ContractAmountSupplement,
  | 'supplementNo'
  | 'affectOriginalDuration'
  | 'revisedCompletionDate'
  | 'contentStartDate'
  | 'contentEndDate'
  | 'paymentConditionType'
  | 'paymentConditionContent'
> &
  Partial<ContractAmountSupplement>;

const rawSeed: SeedRow[] = [
  {
    id: 'cas-001',
    contractId: primaryId,
    applicant: '王小明',
    applyDept: '信息部',
    applyTime: '2026-03-18',
    amount: 98000,
    status: '审核中',
    mainContent: '综合单价合同开口范围内增补炉壳保温材料工程量。',
    remark: '',
    attachmentName: '金额增补-保温材料.pdf',
    feeLines: feeSnapshot(getContractDocumentById(primaryId)!, [42000, 12000, 32000, 12000]),
    attachments: [{ id: 'cas-f1', name: '金额增补-保温材料.pdf', size: 920_000 }],
    relatedPricings: pricingRefs(primaryId, ['RJ-2024-001']),
  },
  {
    id: 'cas-002',
    contractId: primaryId,
    applicant: '李建国',
    applyDept: '工程管理部',
    applyTime: '2026-02-25',
    amount: 156000,
    status: '已通过',
    mainContent: '现场签证确认后增补隐蔽工程加固费用。',
    remark: '已计入修正合同金额。',
    attachmentName: '金额增补-加固.pdf',
    feeLines: feeSnapshot(getContractDocumentById(primaryId)!, [68000, 18000, 52000, 18000]),
    attachments: [{ id: 'cas-f2', name: '金额增补-加固.pdf', size: 1_100_000 }],
    relatedPricings: pricingRefs(primaryId, ['RJ-2024-002', 'RJ-2024-003']),
  },
  {
    id: 'cas-003',
    contractId: primaryId,
    applicant: '张明远',
    applyDept: '炼铁厂',
    applyTime: '2026-01-30',
    amount: 42000,
    status: '已驳回',
    mainContent: '脚手架租赁天数增补申请。',
    remark: '测算依据不足。',
    attachmentName: '金额增补-脚手架.pdf',
    feeLines: feeSnapshot(getContractDocumentById(primaryId)!, [30000, 0, 0, 12000]),
    attachments: [{ id: 'cas-f3', name: '金额增补-脚手架.pdf', size: 480_000 }],
    relatedPricings: [],
  },
  {
    id: 'cas-004',
    contractId: primaryId,
    applicant: '周建华',
    applyDept: '工程管理部',
    applyTime: '2026-04-08',
    amount: 87500,
    status: '已通过',
    mainContent: '热风管道开口范围内材料价差及工程量增补。',
    remark: '',
    attachmentName: '金额增补-热风管道.pdf',
    feeLines: feeSnapshot(getContractDocumentById(primaryId)!, [40000, 8500, 30000, 9000]),
    attachments: [{ id: 'cas-f4', name: '金额增补-热风管道.pdf', size: 760_000 }],
    relatedPricings: pricingRefs(primaryId, ['RJ-2024-004']),
  },
  {
    id: 'cas-005',
    contractId: primaryId,
    applicant: '王小明',
    applyDept: '信息部',
    applyTime: '2026-04-22',
    amount: 31500,
    status: '审核中',
    mainContent: '夜间施工降效补偿费用增补。',
    remark: '',
    attachmentName: '金额增补-夜间施工.pdf',
    feeLines: feeSnapshot(getContractDocumentById(primaryId)!, [22000, 0, 0, 9500]),
    attachments: [{ id: 'cas-f5', name: '金额增补-夜间施工.pdf', size: 390_000 }],
    relatedPricings: [],
  },
  {
    id: 'cas-006',
    contractId: secondId,
    applicant: '陈志强',
    applyDept: '炼钢厂',
    applyTime: '2026-03-05',
    amount: 112000,
    status: '已通过',
    mainContent: '费率合同范围内预埋件规格变更增补。',
    remark: '',
    attachmentName: '金额增补-预埋件.pdf',
    feeLines: feeSnapshot(getContractDocumentById(secondId)!, [70000, 10000, 22000, 10000]),
    attachments: [{ id: 'cas-f6', name: '金额增补-预埋件.pdf', size: 680_000 }],
    relatedPricings: (() => {
      const list = getPricingsForDocumentContract(secondId);
      return list.slice(0, 2).map((p) => ({ id: p.id, applyNumber: p.applyNumber }));
    })(),
  },
  {
    id: 'cas-007',
    contractId: secondId,
    applicant: '刘军',
    applyDept: '工程管理部',
    applyTime: '2026-03-28',
    amount: 26800,
    status: '审核中',
    mainContent: '地基处理加深段工程量增补。',
    remark: '',
    attachmentName: '金额增补-地基.pdf',
    feeLines: feeSnapshot(getContractDocumentById(secondId)!, [22000, 0, 0, 4800]),
    attachments: [{ id: 'cas-f7', name: '金额增补-地基.pdf', size: 410_000 }],
    relatedPricings: [],
  },
  {
    id: 'cas-008',
    contractId: thirdId,
    applicant: '赵卫东',
    applyDept: '轧钢厂',
    applyTime: '2026-04-12',
    amount: 198000,
    status: '已驳回',
    mainContent: 'EMC 合同开口内变频器升级费用增补。',
    remark: '需补充厂家确认函。',
    attachmentName: '金额增补-变频器.pdf',
    feeLines: feeSnapshot(getContractDocumentById(thirdId)!, [0, 28000, 150000, 20000]),
    attachments: [{ id: 'cas-f8', name: '金额增补-变频器.pdf', size: 1_350_000 }],
    relatedPricings: (() => {
      const list = getPricingsForDocumentContract(thirdId);
      return list.slice(0, 1).map((p) => ({ id: p.id, applyNumber: p.applyNumber }));
    })(),
  },
  {
    id: 'cas-009',
    contractId: thirdId,
    applicant: '孙伟',
    applyDept: '设备部',
    applyTime: '2026-04-26',
    amount: 64500,
    status: '已通过',
    mainContent: '备品备件及随机工具增补。',
    remark: '',
    attachmentName: '金额增补-备件.pdf',
    feeLines: feeSnapshot(getContractDocumentById(thirdId)!, [0, 0, 58000, 6500]),
    attachments: [{ id: 'cas-f9', name: '金额增补-备件.pdf', size: 540_000 }],
    relatedPricings: [],
  },
];

const paymentDemo: Record<string, string> = {
  预付款: '增补约定：预付款按增补后合同金额的10%同步调整。',
  进度款: '增补约定：进度款仍按月申报，审核后支付对应价款的85%。',
  完工款: '增补约定：完工确认后支付至累计已付达合同额（含增补）的90%。',
  调试款: '增补约定：调试款按增补后合同额的3%计取。',
  验收款: '增补约定：验收款按增补后合同额的2%计取。',
  结算款: '增补约定：结算定案后支付尾款。',
  质保金: '增补约定：质保金按增补后合同金额的5%计留。',
  履约保证金: '增补约定：履约保证金在履约完毕后无息退还。',
};

function enrichSeed(row: SeedRow, index: number): ContractAmountSupplement {
  const affect = index % 2 === 0;
  const type = PAYMENT_CONDITION_TYPES[index % PAYMENT_CONDITION_TYPES.length];
  return {
    ...row,
    relatedPricings: Array.isArray(row.relatedPricings) ? row.relatedPricings : [],
    supplementNo: row.supplementNo || `JEZB-2026-${String(index + 1).padStart(4, '0')}`,
    affectOriginalDuration: row.affectOriginalDuration ?? affect,
    revisedCompletionDate: row.revisedCompletionDate ?? (affect ? '2026-12-31' : ''),
    contentStartDate: row.contentStartDate ?? (affect ? '' : '2026-03-01'),
    contentEndDate: row.contentEndDate ?? (affect ? '' : '2026-09-30'),
    paymentConditionType: row.paymentConditionType || type,
    paymentConditionContent:
      row.paymentConditionContent || paymentDemo[type] || `增补约定：调整「${type}」支付条件。`,
  };
}

const seed: ContractAmountSupplement[] = rawSeed.map((r, i) => enrichSeed(r, i));

let memoryStore: ContractAmountSupplement[] | null = null;

function normalize(row: ContractAmountSupplement): ContractAmountSupplement {
  return {
    ...row,
    relatedPricings: Array.isArray(row.relatedPricings) ? row.relatedPricings : [],
    supplementNo: row.supplementNo || '',
    affectOriginalDuration: !!row.affectOriginalDuration,
    revisedCompletionDate: row.revisedCompletionDate || '',
    contentStartDate: row.contentStartDate || '',
    contentEndDate: row.contentEndDate || '',
    paymentConditionType: row.paymentConditionType || '',
    paymentConditionContent: row.paymentConditionContent || '',
  };
}

export function loadAmountSupplementStore(): ContractAmountSupplement[] {
  if (memoryStore) return memoryStore;
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(AMOUNT_SUPPLEMENT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ContractAmountSupplement[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          memoryStore = parsed.map(normalize);
          return memoryStore;
        }
      }
    } catch {
      /* ignore */
    }
  }
  memoryStore = JSON.parse(JSON.stringify(seed)) as ContractAmountSupplement[];
  saveAmountSupplementStore(memoryStore);
  return memoryStore;
}

export function saveAmountSupplementStore(list: ContractAmountSupplement[]): void {
  memoryStore = list;
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(AMOUNT_SUPPLEMENT_STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function generateAmountSupplementNo(list?: ContractAmountSupplement[]): string {
  const year = new Date().getFullYear();
  const source = list || loadAmountSupplementStore();
  let max = 0;
  source.forEach((s) => {
    const m = (s.supplementNo || '').match(/JEZB-(\d{4})-(\d+)/);
    if (m && Number(m[1]) === year) max = Math.max(max, Number(m[2]));
  });
  return `JEZB-${year}-${String(max + 1).padStart(4, '0')}`;
}

export function getAmountSupplementsByContractId(contractId: string): ContractAmountSupplement[] {
  return loadAmountSupplementStore()
    .filter((s) => s.contractId === contractId)
    .sort((a, b) => b.applyTime.localeCompare(a.applyTime) || b.id.localeCompare(a.id));
}

export function getAmountSupplementById(id: string): ContractAmountSupplement | undefined {
  return loadAmountSupplementStore().find((s) => s.id === id);
}

/** 合同累计增补金额：已通过合计（元） */
export function getApprovedAmountSupplementTotal(contractId: string, excludeId?: string): number {
  return getAmountSupplementsByContractId(contractId)
    .filter((s) => s.status === '已通过' && s.id !== excludeId)
    .reduce((sum, s) => sum + s.amount, 0);
}

export function getAmountSupplementListTotal(contractId: string): number {
  return getAmountSupplementsByContractId(contractId).reduce((sum, s) => sum + s.amount, 0);
}

export function upsertAmountSupplement(record: ContractAmountSupplement): void {
  const list = loadAmountSupplementStore();
  const normalized = normalize({
    ...record,
    supplementNo: record.supplementNo || generateAmountSupplementNo(list),
  });
  const idx = list.findIndex((s) => s.id === normalized.id);
  if (idx >= 0) list[idx] = normalized;
  else list.unshift(normalized);
  saveAmountSupplementStore([...list]);
}

export function getPaymentConditionHistoryForAmount(
  contractId: string,
  conditionType: string,
  excludeId?: string,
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
  getAmountSupplementsByContractId(contractId)
    .filter((s) => s.id !== excludeId)
    .filter((s) => s.paymentConditionType === conditionType && (s.paymentConditionContent || '').trim())
    .sort((a, b) => a.applyTime.localeCompare(b.applyTime) || a.supplementNo.localeCompare(b.supplementNo))
    .forEach((s) => {
      items.push({
        sourceLabel: `${conditionType}（${s.supplementNo || s.id}）`,
        content: s.paymentConditionContent.trim(),
        source: 'supplement',
        supplementNo: s.supplementNo,
      });
    });
  return items;
}

export function getContractContext(contractId: string): ContractDocument | undefined {
  return getContractDocumentById(contractId) || contractDocuments.find((c) => c.id === contractId);
}

export function buildEmptyAmountFeeLines(contractId: string): AmountSupplementFeeLine[] {
  return buildEmptyFeeLines(contractId);
}

export {
  displayFeeType,
  formatYuan,
  buildPricingTabUrl,
  getPricingsForDocumentContract,
  quotationMethods,
};

export const amountSupplementStatusStyle: Record<AmountSupplementStatus, string> = {
  审核中: 'bg-sky-500 text-white',
  已通过: 'bg-emerald-500 text-white',
  已驳回: 'bg-rose-500 text-white',
};
