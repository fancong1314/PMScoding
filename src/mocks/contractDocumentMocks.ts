/** 合同费用概算行（图1） */
export interface ContractFeeLine {
  feeType: string;
  /** 备注：当前费用包含的细项（非必填，≤20字） */
  remark: string;
  /** 项目实际金额 */
  projectActualAmount: number;
  occupiedAmount: number;
  availableAmount: number;
  /** 当前需求占用金额 */
  currentDemandOccupied: number;
  contractAmount: number;
  taxRates: string[];
  amountExclTax: number;
}

/** 签约方信息（图1） */
export interface ContractParty {
  companyName: string;
  /** 税号 */
  taxNo: string;
  bankName: string;
  bankAccount: string;
  address: string;
  legalRep: string;
  phone: string;
  /** 邮箱 */
  email: string;
  /** 合同联系人 */
  contact: string;
  /** 联系人手机号 */
  contactPhone: string;
}

/** 付款条件固定项（不可增删，内容非必填） */
export interface PaymentConditionItem {
  id: string;
  /** 固定名称：预付款 / 进度款 / … */
  title: string;
  /** 条件内容，1000字内，非必填 */
  content: string;
}

/** 合同考核约定（来自考核事项管理的快照） */
export interface ContractAssessmentAgreementRef {
  id: string;
  code: string;
  shortName: string;
  assessmentType: '进度' | '质量' | '安全' | '管理' | '其他';
  amountYuan: number;
  detail: string;
  contractTypes: string[];
}

/** 合同付款条件固定清单（顺序固定） */
export const FIXED_PAYMENT_CONDITION_DEFS = [
  { id: 'pc-prepay', title: '预付款', match: ['预付'] },
  { id: 'pc-progress', title: '进度款', match: ['进度'] },
  { id: 'pc-completion', title: '完工款', match: ['完工'] },
  { id: 'pc-debug', title: '调试款', match: ['调试'] },
  { id: 'pc-acceptance', title: '验收款', match: ['验收'] },
  { id: 'pc-settlement', title: '结算款', match: ['结算'] },
  { id: 'pc-warranty', title: '质保金', match: ['质保'] },
  { id: 'pc-performance', title: '履约保证金', match: ['履约', '保证金'] },
] as const;

/** 合同涉及阶段可选项 */
export const CONTRACT_INVOLVED_STAGES = ['单体调试', '冷态大联调', '热试'] as const;

export function createDefaultPaymentConditions(opts?: {
  prepay?: string;
  progress?: string;
  warranty?: string;
  completion?: string;
  debug?: string;
  acceptance?: string;
  settlement?: string;
  performance?: string;
}): PaymentConditionItem[] {
  const byId: Record<string, string | undefined> = {
    'pc-prepay': opts?.prepay,
    'pc-progress': opts?.progress,
    'pc-completion': opts?.completion,
    'pc-debug': opts?.debug,
    'pc-acceptance': opts?.acceptance,
    'pc-settlement': opts?.settlement,
    'pc-warranty': opts?.warranty,
    'pc-performance': opts?.performance,
  };
  return FIXED_PAYMENT_CONDITION_DEFS.map((d) => ({
    id: d.id,
    title: d.title,
    content: byId[d.id] ?? '',
  }));
}

/** 将已有付款条件对齐到固定八项（编辑/详情/种子数据兼容） */
export function normalizePaymentConditions(
  existing?: PaymentConditionItem[] | null,
  legacy?: { prepay?: string; progress?: string; warranty?: string },
): PaymentConditionItem[] {
  const list = existing || [];
  const findContent = (def: (typeof FIXED_PAYMENT_CONDITION_DEFS)[number]) => {
    const byId = list.find((i) => i.id === def.id);
    if (byId?.content?.trim()) return byId.content;
    const byTitle = list.find((i) => {
      const t = i.title || '';
      return def.match.some((kw) => t.includes(kw)) || t === def.title;
    });
    if (byTitle?.content?.trim()) return byTitle.content;
    if (def.id === 'pc-prepay' && legacy?.prepay) return legacy.prepay;
    if (def.id === 'pc-progress' && legacy?.progress) return legacy.progress;
    if (def.id === 'pc-warranty' && legacy?.warranty) return legacy.warranty;
    return byId?.content || byTitle?.content || '';
  };
  return FIXED_PAYMENT_CONDITION_DEFS.map((d) => ({
    id: d.id,
    title: d.title,
    content: findContent(d),
  }));
}

/** 框架合同 · 用工价格行 */
export interface ContractLaborPriceRow {
  id: string;
  /** 工种 */
  jobType: string;
  /** 计量方式：日 / 小时 / 周 等 */
  measureUnit: string;
  /** 单价 */
  unitPrice: number | '';
  /** 包含内容 */
  includeContent: string;
  /** 技术等级\持证要求 */
  skillRequirement: string;
  /** 备注 */
  remark: string;
}

export const LABOR_MEASURE_UNITS = ['日', '小时', '周', '月', '项'] as const;

export function createEmptyLaborPriceRow(): ContractLaborPriceRow {
  return {
    id: `lp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    jobType: '',
    measureUnit: '日',
    unitPrice: '',
    includeContent: '',
    skillRequirement: '',
    remark: '',
  };
}

export interface ContractDocument {
  id: string;
  approvalNo: string;
  contractNo: string;
  /** 完整合同名称 = 项目名称前缀 + 用户后缀 */
  contractName: string;
  /** 合同名称用户可编辑后缀（30字内） */
  contractNameSuffix: string;
  /** 关联需求 */
  demandId: string;
  demandName: string;
  demandNo: string;
  /** 合同类型，如 工程项目类-安装 */
  businessType: string;
  /** 历史阶段字段，列表不再展示 */
  contractType: string;
  contractorNo: string;
  contractorName: string;
  mainContent: string;
  contractDate: string;
  /** 合同签订金额（中标价 / 实际签署金额） */
  contractAmount: number;
  /** 修正合同金额 = 签约金额 + 累计变更，即现行合同总价 */
  revisedContractAmount: number;
  materialAmount: number;
  contractStatus: string;
  contractAttr: string;
  frameworkContract: string;
  underFramework: string;
  purchaseMethod: string;
  purchaseMethodDesc: string;
  /** 报价方式：综合单价 / 费率 / EMC / 总价承包 */
  quotationMethod: string;
  specialReason: string;
  planStartDate: string;
  planEndDate: string;
  currency: string;
  projectName: string;
  /** 项目提报单位 */
  reportUnit: string;
  /** 实施主管部门 */
  implementUnit: string;
  projectManager: string;
  applicant: string;
  applyDept: string;
  applyTime: string;
  handlerDept: string;
  handlerName: string;
  /** 签约部门 */
  signDept: string;
  /** 使用部门 */
  useDept: string;
  /**
   * 零星工程合同管理分类：
   * - 常规 / 框架：出现在零星工程合同列表对应 TAB
   * - 空：仅项目合同资料管理使用
   */
  sporadicCategory?: '' | '常规' | '框架';
  /** 中标通知书 */
  bidEvaluationDoc: string;
  /** 招标保证金 */
  bidBondAmount: number;
  /** 中标总额 */
  awardAmount: number;
  feeLines: ContractFeeLine[];
  partyA: ContractParty;
  partyB: ContractParty;
  /** 付款比例（图1） */
  designPrepayRatio: number;
  designWarrantyRatio: number;
  jiananPrepayRatio: number;
  jiananWarrantyRatio: number;
  equipmentPrepayRatio: number;
  equipmentWarrantyRatio: number;
  otherPrepayRatio: number;
  otherWarrantyRatio: number;
  /** 各费用项预付款金额（元） */
  designPrepayAmount: number;
  equipmentPrepayAmount: number;
  jiananPrepayAmount: number;
  otherPrepayAmount: number;
  /** 质保金比例：实际结算金额的 X% */
  warrantyDepositRatio: number;
  /** 承兑比例 */
  acceptanceRatio: number;
  /** 电汇比例 */
  wireTransferRatio: number;
  /** 涉及阶段（可多选） */
  involvedStages: string[];
  /** 用工价格（框架合同管理使用，非必填） */
  laborPrices?: ContractLaborPriceRow[];
  /** 付款条件列表（固定八项，内容非必填） */
  paymentConditions: PaymentConditionItem[];
  /** 合同考核约定（引用系统配置·考核事项） */
  assessmentAgreements: ContractAssessmentAgreementRef[];
  /** 预付款付款条件（1000字内，兼容旧字段） */
  prepayCondition: string;
  /** 进度款付款条件（1000字内，兼容旧字段） */
  progressPayCondition: string;
  /** 质保金付款条件（1000字内，兼容旧字段） */
  warrantyPayCondition: string;
  /** 兼容旧字段 */
  jiananDiscountRatio: number;
  jiananPaymentRatio: number;
  equipmentPaymentRatio: number;
  supervisorPaymentRatio: number;
  supervisorWarrantyRatio: number;
  originalAmount: number;
  originalExcludingTax: number;
  originalTax: number;
  originalMaterialAmount: number;
  settlementImportAmount: number;
  settlementImportDate: string;
  settlementExportAmount: number;
  settlementExportDate: string;
  partyBManager: string;
  partyARep: string;
  teamLeader: string;
  controlReleaseNo: string;
  route: string;
  supervisorEngineer: string;
  bidLetterFile: string;
  attachments: string[];
  contractTextFile: string;
  safetyBCert: string;
  safetyBCertNo: string;
  builderCert: string;
  isDeleted: boolean;
}

/** 合同费用概算固定费用项 */
export const CONTRACT_FEE_TYPES = ['设计费', '建安费', '设备费', '其他费'] as const;

/** 旧费用名称 → 新名称（编辑/详情兼容） */
const FEE_TYPE_ALIAS: Record<string, (typeof CONTRACT_FEE_TYPES)[number]> = {
  建筑施工费: '建安费',
  建安费: '建安费',
  设计费: '设计费',
  设备费: '设备费',
  其他费用: '其他费',
  其他费: '其他费',
};

/** 将历史费用行对齐到固定四项 */
export function normalizeContractFeeLines(lines?: ContractFeeLine[] | null): ContractFeeLine[] {
  const source = lines || [];
  const byType = new Map<string, ContractFeeLine>();
  source.forEach((l) => {
    const mapped = FEE_TYPE_ALIAS[l.feeType] || (CONTRACT_FEE_TYPES.includes(l.feeType as (typeof CONTRACT_FEE_TYPES)[number])
      ? (l.feeType as (typeof CONTRACT_FEE_TYPES)[number])
      : null);
    if (!mapped) return;
    const prev = byType.get(mapped);
    if (!prev) {
      byType.set(mapped, {
        ...l,
        feeType: mapped,
        remark: (l.remark || '').slice(0, 20),
        taxRates: [...(l.taxRates || [])],
      });
    }
  });
  if (byType.size === CONTRACT_FEE_TYPES.length) {
    return CONTRACT_FEE_TYPES.map((t) => byType.get(t)!);
  }
  const fallback = generateContractFeeLines(0);
  return CONTRACT_FEE_TYPES.map((t, i) => {
    const hit = byType.get(t);
    return hit || { ...fallback[i], feeType: t, contractAmount: 0, amountExclTax: 0 };
  });
}

/** 付款条件区：各费用项预付款金额字段（两列：设计/建安，设备/其他） */
export const FEE_PREPAY_AMOUNT_FIELDS = [
  { key: 'designPrepayAmount' as const, feeType: '设计费', label: '设计费预付款金额' },
  { key: 'jiananPrepayAmount' as const, feeType: '建安费', label: '建安费预付款金额' },
  { key: 'equipmentPrepayAmount' as const, feeType: '设备费', label: '设备费预付款金额' },
  { key: 'otherPrepayAmount' as const, feeType: '其他费', label: '其他费预付款金额' },
];

/** 付款条件区：各费用项质保金比例（%） */
export const FEE_WARRANTY_RATIO_FIELDS = [
  { key: 'designWarrantyRatio' as const, feeType: '设计费', label: '设计费质保金比例' },
  { key: 'jiananWarrantyRatio' as const, feeType: '建安费', label: '建安费质保金比例' },
  { key: 'equipmentWarrantyRatio' as const, feeType: '设备费', label: '设备费质保金比例' },
  { key: 'otherWarrantyRatio' as const, feeType: '其他费', label: '其他费质保金比例' },
];

/** 合同费用概算 · 其他费备注多选选项 */
export const OTHER_FEE_REMARK_OPTIONS = ['勘察', '监理', '检测'] as const;

export function parseOtherFeeRemarkOptions(remark?: string): string[] {
  if (!remark?.trim()) return [];
  return remark
    .split(/[、,，/|]/)
    .map((s) => s.trim())
    .filter((s) => (OTHER_FEE_REMARK_OPTIONS as readonly string[]).includes(s));
}

export function formatOtherFeeRemarkOptions(selected: string[]): string {
  return OTHER_FEE_REMARK_OPTIONS.filter((o) => selected.includes(o)).join('、');
}

/** 预付款比例 = 预付款金额 / 对应费用合同金额 */
export function calcFeePrepayRatioPercent(prepayAmount: number, feeContractAmount: number): string {
  if (!feeContractAmount || feeContractAmount <= 0) return '—';
  const pct = (Number(prepayAmount) || 0) / feeContractAmount * 100;
  if (!Number.isFinite(pct)) return '—';
  return `${pct.toFixed(2)}%`;
}
export const contractCurrencies = ['人民币', '美元', '欧元'];
export const contractBusinessTypes = [
  '工程项目类-施工',
  '工程项目类-安装',
  '工程项目类-设备',
  '工程项目类-监理',
  '工程项目类-设计',
  '工程项目类-服务',
  '工程项目类-总承包',
  '工程项目类-系统集成',
  '工程项目类-其他',
];
export const feeTaxRateOptions = ['3%', '6%', '9%', '13%', '不可抵扣'];
export const useDepts = ['炼铁事业部', '炼钢事业部', '轧钢事业部', '能源环保部', '信息部', '基建部', '工程管理部'];

export function buildContractFullName(projectName: string, suffix: string): string {
  return `${projectName || ''}${suffix || ''}`;
}

/** 列表金额字段悬浮说明 */
export const CONTRACT_AMOUNT_FIELD_TIPS = {
  signed: '实际签署合同的金额（中标价）',
  revised: '合同签约金额 + 合同累计变更金额，即现行合同总价',
} as const;

export function calcDaysBetween(start: string, end: string): number {
  if (!start || !end) return 0;
  const a = new Date(start).getTime();
  const b = new Date(end).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return 0;
  return Math.round((b - a) / (24 * 3600 * 1000)) + 1;
}

export function calcFeeAmountExclTax(amount: number, taxRates: string[]): number {
  if (!amount) return 0;
  const rates = taxRates
    .map((r) => {
      const m = r.match(/(\d+(?:\.\d+)?)/);
      return m ? Number(m[1]) / 100 : 0;
    })
    .filter((n) => n > 0);
  const rate = rates.length ? rates.reduce((s, n) => s + n, 0) / rates.length : 0;
  return Math.round((amount / (1 + rate)) * 100) / 100;
}

const FEE_REMARK_DEMOS: Record<(typeof CONTRACT_FEE_TYPES)[number], string> = {
  设计费: '初步设计、施工图',
  建安费: '土建、安装施工',
  设备费: '主机及备件',
  其他费: '勘察、监理',
};

export function generateContractFeeLines(contractAmount: number, demandAmount = 0): ContractFeeLine[] {
  /** 设计费、建安费、设备费、其他费 */
  const weights = [0.25, 0.35, 0.3, 0.1];
  const demandWeights = [0.25, 0.3, 0.35, 0.1];
  return CONTRACT_FEE_TYPES.map((feeType, i) => {
    const approved = Math.round((contractAmount || 1000000) * (1.35 + i * 0.08));
    const occupied = Math.round(approved * 0.42);
    const available = Math.max(0, approved - occupied);
    const demandOcc = Math.round((demandAmount || approved * 0.2) * demandWeights[i]);
    const lineAmt = Math.round((contractAmount || 0) * weights[i]);
    const taxRates = feeType === '设备费' ? ['13%'] : feeType === '其他费' ? ['6%'] : ['9%'];
    return {
      feeType,
      remark: FEE_REMARK_DEMOS[feeType] || '',
      projectActualAmount: approved,
      occupiedAmount: occupied,
      availableAmount: available,
      currentDemandOccupied: demandOcc,
      contractAmount: lineAmt,
      taxRates,
      amountExclTax: calcFeeAmountExclTax(lineAmt, taxRates),
    };
  });
}

export function calcContractFeeTotals(lines: ContractFeeLine[]) {
  return lines.reduce(
    (acc, l) => ({
      contractAmount: acc.contractAmount + (l.contractAmount || 0),
      amountExclTax: acc.amountExclTax + (l.amountExclTax || 0),
    }),
    { contractAmount: 0, amountExclTax: 0 }
  );
}

export function defaultPartyA(): ContractParty {
  return {
    companyName: '广西钢铁集团有限公司',
    taxNo: '91450800MA5XXXXXXX',
    bankName: '中国工商银行贵港分行',
    bankAccount: '2102 0123 4567 8901 234',
    address: '广西壮族自治区贵港市港北区',
    legalRep: '李明辉',
    phone: '0775-1234567',
    email: 'contract@gxsteel.com.cn',
    contact: '王小明',
    contactPhone: '13800138001',
  };
}

export function defaultPartyB(name: string, manager: string): ContractParty {
  return {
    companyName: name || '',
    taxNo: '91320000MA1XXXXXXX',
    bankName: '中国建设银行南京分行',
    bankAccount: '3200 1678 9012 3456 789',
    address: '江苏省南京市建邺区',
    legalRep: manager || '',
    phone: '025-87654321',
    email: '',
    contact: manager || '',
    contactPhone: manager ? '13900139001' : '',
  };
}

const projectNameByApproval: Record<string, string> = {
  'LX-2026-001': '高炉大修及配套改造工程',
  'LX-2026-002': '转炉系统升级改造工程',
  'LX-2026-003': '轧机主传动装置更新项目',
  'LX-2026-004': '自动化控制系统升级项目',
  'LX-2026-005': '原料场智能化改造工程',
  'LX-2026-006': '环保除尘设施完善工程',
  'LX-2026-007': '余热发电锅炉安装工程',
  'LX-2026-008': '污水处理厂设备更新项目',
  'LX-2026-009': '配电室高低压设备更新项目',
  'LX-2026-010': '办公楼信息化基础设施工程',
  'LX-2026-011': '厂区道路硬化及管网改造工程',
  'LX-2026-012': '安全防护设施完善升级工程',
  'LX-2026-013': '仓储物流中心建设工程',
  'LX-2026-014': '环保监测站房建设工程',
  'LX-2026-015': '消防系统升级改造工程',
};

const implementUnits = ['炼铁事业部', '炼钢事业部', '轧钢事业部', '能源环保部', '信息部', '基建部'];
const reportUnits = ['高炉分厂', '烧结厂', '第一炼钢厂', '第二炼钢厂', '热轧一厂', '热轧二厂', '冷轧厂', '焦化厂'];

export interface AmountChangeRecord {
  id: string;
  contractId: string;
  budgetApplyNo: string;
  approvalNo: string;
  contractNo: string;
  changeDesc: string;
  changeType: string;
  status: string;
  changeUnit: string;
  changeAmount: number;
  applicant: string;
  applyDate: string;
  approver: string;
  approveDate: string;
  taxDetails: TaxDetail[];
  budgetAllocations: BudgetAllocation[];
}

export interface TaxDetail {
  id: string;
  taxType: string;
  taxItem: string;
  taxRate: string;
  amountWithTax: number;
  selected: boolean;
}

export interface MaterialChangeRecord {
  id: string;
  contractId: string;
  controlRecordNo: string;
  approvalNo: string;
  contractNo: string;
  changeDesc: string;
  changeType: string;
  status: string;
  changeUnit: string;
  changeAmount: number;
  applicant: string;
  applyDate: string;
  approver: string;
  approveDate: string;
  creator: string;
  createDate: string;
  modifier: string;
  modifyDate: string;
  budgetAllocations: BudgetAllocation[];
}

export interface BudgetAllocation {
  id: string;
  estimateName: string;
  estimateAmount: number;
  demandOccupied: number;
  contractOccupied: number;
  currentOccupied: number;
  isBalance: string;
  balanceAmount: number;
}

export interface ApprovalNode {
  id: string;
  name: string;
  type: string;
  approverType: string;
  approvers: string;
  approvalMode: string;
  countersignRule: string;
  passRatio: number;
  timeoutHours: number;
  timeoutUnit: string;
  timeoutAction: string;
  notifyType: string;
  notifyTarget: string;
  notifyMethods: string[];
  notifyTemplate: string;
  conditions: ApprovalCondition[];
  targetNode: string;
  defaultPath: string;
}

export interface ApprovalCondition {
  id: string;
  field: string;
  operator: string;
  value: string;
}

export interface ApprovalFlowConfig {
  id: string;
  name: string;
  type: string;
  urgency: string;
  nodes: ApprovalNode[];
}

export interface ApprovalLog {
  id: string;
  operator: string;
  operateTime: string;
  operateType: string;
  opinion: string;
  result: string;
}

export const contractDocTypes = ['合同开工', '合同交工', '合同竣工', '结算进口', '结算出口'];
export const contractDocStatuses = ['待确认', '已确认', '已结案', '已核销', '已抛送'];
export const contractCategories = ['设备', '施工', '监理', '设计', '服务', '总承包', '系统集成', '其他'];
export const purchaseMethods = ['公开招标', '邀请招标', '竞争性谈判', '竞争性磋商', '询价', '单一来源', '保供大宗长协'];
export const quotationMethods = ['综合单价', '费率', 'EMC', '总价承包'] as const;
export const contractAttrs = ['招标', '非招标'];
export const changeTypes = ['订约', '追加减', '修改条款专用'];
export const materialChangeTypes = ['订约', '追加减'];
export const changeStatuses = ['暂存', '审批中', '已通过', '已退回'];
export const taxTypes = ['A建安', 'B设备', 'C其他(6%)', 'D其他(0%)', 'E其他'];
export const taxItems = ['0不计算印花税', '1计算印花税'];
export const taxRates = ['增值税专用发票(9%)', '增值税专用发票(13%)', '增值税专用发票(6%)', '增值税专用发票(3%)', '增值税专用发票(不可抵税)'];
export const nodeTypes = ['审批节点', '会签节点', '条件分支节点', '通知节点'];
export const approverTypes = ['指定人员', '指定角色', '部门负责人', '部门领导', '发起人上级', '发起人部门领导', '表单字段关联人员'];
export const approvalFlowTypes = ['串行审批', '并行审批', '条件审批', '会签审批'];
export const urgencies = ['普通', '加急', '特急'];
export const conditionFields = ['异动金额', '异动类型', '合同类型', '采购方式', '合同金额'];
export const conditionOperators = ['等于', '不等于', '大于', '小于', '大于等于', '小于等于', '包含', '不包含', '为空', '不为空'];

const contractDocumentSeeds = [
  { id: 'cd-001', approvalNo: 'LX-2026-001', contractNo: 'HT-2026-001', contractName: '高炉本体耐材砌筑施工合同', contractType: '合同开工', contractorNo: 'CS-001', contractorName: '南京钢铁建设集团有限公司', mainContent: '高炉本体耐材砌筑及配套设施安装工程，包括炉壳内衬砌筑、热风管道保温等施工内容', contractDate: '2026-01-15', contractAmount: 2450000, materialAmount: 350000, contractStatus: '已确认', contractAttr: '招标', frameworkContract: '否', underFramework: '否', purchaseMethod: '公开招标', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-02-01', planEndDate: '2026-08-31', jiananDiscountRatio: 0, jiananPaymentRatio: 80, jiananWarrantyRatio: 5, equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 20, otherWarrantyRatio: 0, originalAmount: 2450000, originalExcludingTax: 2259400, originalTax: 190600, originalMaterialAmount: 350000, settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '', partyBManager: '赵建国', partyARep: '李明辉', teamLeader: '王大勇', controlReleaseNo: '', route: '厂区主干道-高炉区域', supervisorEngineer: '', bidLetterFile: '', attachments: ['施工方案.pdf', '安全协议.pdf'], contractTextFile: '高炉耐材合同正本.pdf', safetyBCert: '', safetyBCertNo: '', builderCert: '', isDeleted: false },
  { id: 'cd-002', approvalNo: 'LX-2026-002', contractNo: 'HT-2026-002', contractName: '转炉设备基础施工合同', contractType: '合同交工', contractorNo: 'CS-002', contractorName: '江苏建工集团有限公司', mainContent: '转炉设备基础施工及钢结构安装，包含地基处理、混凝土浇筑、预埋件安装等', contractDate: '2026-02-01', contractAmount: 1850000, materialAmount: 280000, contractStatus: '已确认', contractAttr: '招标', frameworkContract: '否', underFramework: '否', purchaseMethod: '邀请招标', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-02-15', planEndDate: '2026-09-30', jiananDiscountRatio: 5, jiananPaymentRatio: 85, jiananWarrantyRatio: 3, equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 15, otherWarrantyRatio: 0, originalAmount: 1850000, originalExcludingTax: 1697200, originalTax: 152800, originalMaterialAmount: 280000, settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '', partyBManager: '周建华', partyARep: '陈志强', teamLeader: '刘军', controlReleaseNo: '', route: '炼钢区域A区', supervisorEngineer: '张监理', bidLetterFile: '', attachments: ['基础施工图.pdf', '钢结构方案.pdf'], contractTextFile: '转炉基础合同正本.pdf', safetyBCert: 'B证-2026-001.pdf', safetyBCertNo: 'B证-2026-001', builderCert: '建造师-周建华.pdf', isDeleted: false },
  { id: 'cd-003', approvalNo: 'LX-2026-003', contractNo: 'HT-2026-003', contractName: '轧机主传动装置采购安装合同', contractType: '合同开工', contractorNo: 'CS-003', contractorName: '西门子工业自动化有限公司', mainContent: '轧机主传动装置采购、安装及调试，包括电机、变频器、控制系统等', contractDate: '2026-02-20', contractAmount: 3200000, materialAmount: 0, contractStatus: '已确认', contractAttr: '招标', frameworkContract: '否', underFramework: '否', purchaseMethod: '公开招标', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-03-10', planEndDate: '2026-10-31', jiananDiscountRatio: 0, jiananPaymentRatio: 0, jiananWarrantyRatio: 0, equipmentPaymentRatio: 70, equipmentWarrantyRatio: 10, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 30, otherWarrantyRatio: 0, originalAmount: 3200000, originalExcludingTax: 2831900, originalTax: 368100, originalMaterialAmount: 0, settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '', partyBManager: 'Thomas Mueller', partyARep: '赵卫东', teamLeader: '', controlReleaseNo: '', route: '轧钢车间主传动区', supervisorEngineer: '', bidLetterFile: '中标通知书-003.pdf', attachments: ['技术协议.pdf', '交货计划.pdf'], contractTextFile: '轧机传动合同正本.pdf', safetyBCert: '', safetyBCertNo: '', builderCert: '', isDeleted: false },
  { id: 'cd-004', approvalNo: 'LX-2026-004', contractNo: 'HT-2026-004', contractName: '自动化控制系统编程调试合同', contractType: '合同开工', contractorNo: 'CS-004', contractorName: '宝信软件股份有限公司', mainContent: '自动化控制系统编程调试及系统集成，包括PLC编程、HMI开发、SCADA系统搭建', contractDate: '2026-03-01', contractAmount: 850000, materialAmount: 0, contractStatus: '待确认', contractAttr: '非招标', frameworkContract: '否', underFramework: '否', purchaseMethod: '竞争性谈判', purchaseMethodDesc: '经市场调研，宝信软件在钢铁行业自动化领域具有技术优势', specialReason: '', planStartDate: '2026-03-15', planEndDate: '2026-08-31', jiananDiscountRatio: 0, jiananPaymentRatio: 0, jiananWarrantyRatio: 0, equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 25, otherWarrantyRatio: 5, originalAmount: 850000, originalExcludingTax: 801900, originalTax: 48100, originalMaterialAmount: 0, settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '', partyBManager: '钱学民', partyARep: '孙伟', teamLeader: '', controlReleaseNo: '', route: '', supervisorEngineer: '', bidLetterFile: '', attachments: ['技术方案.pdf'], contractTextFile: '自动化合同正本.pdf', safetyBCert: '', safetyBCertNo: '', builderCert: '', isDeleted: false },
  { id: 'cd-005', approvalNo: 'LX-2026-005', contractNo: 'HT-2026-005', contractName: '原料场智能化设备采购合同', contractType: '合同开工', contractorNo: 'CS-005', contractorName: '中冶赛迪工程技术股份有限公司', mainContent: '原料场智能化设备采购安装，包括堆取料机、皮带输送机、自动配料系统等', contractDate: '2026-03-10', contractAmount: 1680000, materialAmount: 420000, contractStatus: '已结案', contractAttr: '招标', frameworkContract: '是', underFramework: '否', purchaseMethod: '公开招标', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-04-01', planEndDate: '2026-12-31', jiananDiscountRatio: 0, jiananPaymentRatio: 80, jiananWarrantyRatio: 5, equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 20, otherWarrantyRatio: 0, originalAmount: 1680000, originalExcludingTax: 1541300, originalTax: 138700, originalMaterialAmount: 420000, settlementImportAmount: 1680000, settlementImportDate: '2027-01-15', settlementExportAmount: 1650000, settlementExportDate: '2027-03-20', partyBManager: '吴志强', partyARep: '周鹏', teamLeader: '郑明', controlReleaseNo: '', route: '原料场区域', supervisorEngineer: '', bidLetterFile: '', attachments: ['设备清单.pdf', '安装方案.pdf'], contractTextFile: '原料场合同正本.pdf', safetyBCert: '', safetyBCertNo: '', builderCert: '', isDeleted: false },
  { id: 'cd-006', approvalNo: 'LX-2026-006', contractNo: 'HT-2026-006', contractName: '环保除尘设施土建施工合同', contractType: '合同竣工', contractorNo: 'CS-006', contractorName: '中冶天工集团有限公司', mainContent: '环保除尘设施土建施工及设备安装，包括除尘器基础、烟囱、管道支架等', contractDate: '2026-03-20', contractAmount: 1200000, materialAmount: 180000, contractStatus: '已确认', contractAttr: '招标', frameworkContract: '否', underFramework: '否', purchaseMethod: '邀请招标', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-04-10', planEndDate: '2026-11-30', jiananDiscountRatio: 3, jiananPaymentRatio: 85, jiananWarrantyRatio: 3, equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 15, otherWarrantyRatio: 0, originalAmount: 1200000, originalExcludingTax: 1100900, originalTax: 99100, originalMaterialAmount: 180000, settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '', partyBManager: '冯志明', partyARep: '吴昊', teamLeader: '钱勇', controlReleaseNo: '', route: '环保区域B区', supervisorEngineer: '李监理', bidLetterFile: '', attachments: ['除尘方案.pdf'], contractTextFile: '除尘合同正本.pdf', safetyBCert: 'B证-2026-002.pdf', safetyBCertNo: 'B证-2026-002', builderCert: '建造师-冯志明.pdf', isDeleted: false },
  { id: 'cd-007', approvalNo: 'LX-2026-007', contractNo: 'HT-2026-007', contractName: '余热发电锅炉安装合同', contractType: '合同开工', contractorNo: 'CS-007', contractorName: '哈尔滨锅炉厂有限公司', mainContent: '余热发电锅炉安装及系统调试，包括锅炉本体安装、汽水管道、电气仪表等', contractDate: '2026-04-01', contractAmount: 2100000, materialAmount: 520000, contractStatus: '已确认', contractAttr: '招标', frameworkContract: '否', underFramework: '否', purchaseMethod: '公开招标', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-04-20', planEndDate: '2027-02-28', jiananDiscountRatio: 0, jiananPaymentRatio: 75, jiananWarrantyRatio: 5, equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 25, otherWarrantyRatio: 0, originalAmount: 2100000, originalExcludingTax: 1858400, originalTax: 241600, originalMaterialAmount: 520000, settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '', partyBManager: '蒋伟', partyARep: '郑明', teamLeader: '韩志勇', controlReleaseNo: '', route: '发电区域', supervisorEngineer: '', bidLetterFile: '中标通知书-007.pdf', attachments: ['锅炉方案.pdf', '调试计划.pdf'], contractTextFile: '锅炉合同正本.pdf', safetyBCert: '', safetyBCertNo: '', builderCert: '建造师-蒋伟.pdf', isDeleted: false },
  { id: 'cd-008', approvalNo: 'LX-2026-008', contractNo: 'HT-2026-008', contractName: '污水处理厂设备采购合同', contractType: '合同开工', contractorNo: 'CS-008', contractorName: '北控水务集团有限公司', mainContent: '污水处理厂设备采购安装调试，包括格栅、曝气系统、污泥脱水机等', contractDate: '2026-04-15', contractAmount: 1350000, materialAmount: 0, contractStatus: '已核销', contractAttr: '招标', frameworkContract: '否', underFramework: '是', purchaseMethod: '公开招标', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-05-01', planEndDate: '2026-12-31', jiananDiscountRatio: 0, jiananPaymentRatio: 0, jiananWarrantyRatio: 0, equipmentPaymentRatio: 80, equipmentWarrantyRatio: 5, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 20, otherWarrantyRatio: 0, originalAmount: 1350000, originalExcludingTax: 1194700, originalTax: 155300, originalMaterialAmount: 0, settlementImportAmount: 1350000, settlementImportDate: '2027-01-20', settlementExportAmount: 1320000, settlementExportDate: '2027-03-10', partyBManager: '沈国栋', partyARep: '刘伟', teamLeader: '', controlReleaseNo: '', route: '污水处理区', supervisorEngineer: '', bidLetterFile: '', attachments: ['设备规格书.pdf'], contractTextFile: '污水合同正本.pdf', safetyBCert: '', safetyBCertNo: '', builderCert: '', isDeleted: false },
  { id: 'cd-009', approvalNo: 'LX-2026-009', contractNo: 'HT-2026-009', contractName: '配电室高低压设备更新合同', contractType: '结算进口', contractorNo: 'CS-009', contractorName: '许继电气股份有限公司', mainContent: '配电室高低压开关柜更新及继电保护装置升级', contractDate: '2026-04-20', contractAmount: 780000, materialAmount: 0, contractStatus: '已抛送', contractAttr: '招标', frameworkContract: '否', underFramework: '否', purchaseMethod: '邀请招标', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-05-10', planEndDate: '2026-09-30', jiananDiscountRatio: 0, jiananPaymentRatio: 0, jiananWarrantyRatio: 0, equipmentPaymentRatio: 70, equipmentWarrantyRatio: 5, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 30, otherWarrantyRatio: 0, originalAmount: 780000, originalExcludingTax: 690300, originalTax: 89700, originalMaterialAmount: 0, settlementImportAmount: 780000, settlementImportDate: '2026-10-15', settlementExportAmount: 0, settlementExportDate: '', partyBManager: '韩磊', partyARep: '陈建华', teamLeader: '', controlReleaseNo: '', route: '配电室区域', supervisorEngineer: '', bidLetterFile: '', attachments: ['设备清单.pdf'], contractTextFile: '配电合同正本.pdf', safetyBCert: '', safetyBCertNo: '', builderCert: '', isDeleted: false },
  { id: 'cd-010', approvalNo: 'LX-2026-010', contractNo: 'HT-2026-010', contractName: '办公楼信息化基础设施建设合同', contractType: '结算出口', contractorNo: 'CS-010', contractorName: '华为技术有限公司', mainContent: '办公楼信息化网络及系统建设，包括综合布线、机房建设、网络设备等', contractDate: '2026-05-01', contractAmount: 950000, materialAmount: 0, contractStatus: '已抛送', contractAttr: '招标', frameworkContract: '否', underFramework: '否', purchaseMethod: '公开招标', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-05-15', planEndDate: '2026-10-31', jiananDiscountRatio: 0, jiananPaymentRatio: 0, jiananWarrantyRatio: 0, equipmentPaymentRatio: 75, equipmentWarrantyRatio: 5, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 25, otherWarrantyRatio: 0, originalAmount: 950000, originalExcludingTax: 840700, originalTax: 109300, originalMaterialAmount: 0, settlementImportAmount: 950000, settlementImportDate: '2026-11-15', settlementExportAmount: 930000, settlementExportDate: '2026-12-20', partyBManager: '杨帆', partyARep: '孙伟', teamLeader: '', controlReleaseNo: '', route: '', supervisorEngineer: '', bidLetterFile: '中标通知书-010.pdf', attachments: ['信息化方案.pdf', '网络拓扑图.pdf'], contractTextFile: '信息化合同正本.pdf', safetyBCert: '', safetyBCertNo: '', builderCert: '', isDeleted: false },
  { id: 'cd-011', approvalNo: 'LX-2026-011', contractNo: 'HT-2026-011', contractName: '厂区道路硬化及管网改造合同', contractType: '合同开工', contractorNo: 'CS-011', contractorName: '中铁十七局集团有限公司', mainContent: '厂区道路硬化及地下管网改造，包括主干道沥青铺设、雨水管网、污水管网等', contractDate: '2026-05-10', contractAmount: 1580000, materialAmount: 380000, contractStatus: '待确认', contractAttr: '招标', frameworkContract: '否', underFramework: '否', purchaseMethod: '公开招标', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-06-01', planEndDate: '2027-01-31', jiananDiscountRatio: 2, jiananPaymentRatio: 85, jiananWarrantyRatio: 3, equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 15, otherWarrantyRatio: 0, originalAmount: 1580000, originalExcludingTax: 1449500, originalTax: 130500, originalMaterialAmount: 380000, settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '', partyBManager: '朱明', partyARep: '周鹏', teamLeader: '秦勇', controlReleaseNo: '', route: '厂区道路全线', supervisorEngineer: '王监理', bidLetterFile: '', attachments: ['道路方案.pdf', '管网图纸.pdf'], contractTextFile: '道路合同正本.pdf', safetyBCert: 'B证-2026-003.pdf', safetyBCertNo: 'B证-2026-003', builderCert: '建造师-朱明.pdf', isDeleted: false },
  { id: 'cd-012', approvalNo: 'LX-2026-012', contractNo: 'HT-2026-012', contractName: '安全防护设施完善升级合同', contractType: '合同开工', contractorNo: 'CS-012', contractorName: '南京安防工程有限公司', mainContent: '安全防护设施完善升级施工，包括护栏、警示标识、监控设备等', contractDate: '2026-05-15', contractAmount: 420000, materialAmount: 85000, contractStatus: '待确认', contractAttr: '非招标', frameworkContract: '否', underFramework: '否', purchaseMethod: '询价', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-06-01', planEndDate: '2026-08-31', jiananDiscountRatio: 0, jiananPaymentRatio: 90, jiananWarrantyRatio: 2, equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 10, otherWarrantyRatio: 0, originalAmount: 420000, originalExcludingTax: 385300, originalTax: 34700, originalMaterialAmount: 85000, settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '', partyBManager: '尤志强', partyARep: '吴昊', teamLeader: '许勇', controlReleaseNo: '', route: '', supervisorEngineer: '', bidLetterFile: '', attachments: ['安防方案.pdf'], contractTextFile: '安防合同正本.pdf', safetyBCert: '', safetyBCertNo: '', builderCert: '', isDeleted: false },
  { id: 'cd-013', approvalNo: 'LX-2026-013', contractNo: 'HT-2026-013', contractName: '仓储物流中心建设工程合同', contractType: '合同开工', contractorNo: 'CS-013', contractorName: '中交第一航务工程局有限公司', mainContent: '仓储物流中心建设工程总承包，包括仓库主体结构、装卸平台、物流通道等', contractDate: '2026-05-20', contractAmount: 2680000, materialAmount: 650000, contractStatus: '待确认', contractAttr: '招标', frameworkContract: '否', underFramework: '否', purchaseMethod: '公开招标', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-06-15', planEndDate: '2027-03-31', jiananDiscountRatio: 0, jiananPaymentRatio: 80, jiananWarrantyRatio: 5, equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 20, otherWarrantyRatio: 0, originalAmount: 2680000, originalExcludingTax: 2458700, originalTax: 221300, originalMaterialAmount: 650000, settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '', partyBManager: '何伟', partyARep: '郑明', teamLeader: '吕志勇', controlReleaseNo: '', route: '物流园区', supervisorEngineer: '', bidLetterFile: '中标通知书-013.pdf', attachments: ['物流方案.pdf', '结构图纸.pdf'], contractTextFile: '物流合同正本.pdf', safetyBCert: '', safetyBCertNo: '', builderCert: '建造师-何伟.pdf', isDeleted: false },
  { id: 'cd-014', approvalNo: 'LX-2026-014', contractNo: 'HT-2026-014', contractName: '环保监测站房建设合同', contractType: '合同开工', contractorNo: 'CS-014', contractorName: '江苏省环境工程有限公司', mainContent: '环保监测站房建设及设备安装，包括监测站房主体、采样平台、供电系统等', contractDate: '2026-05-25', contractAmount: 680000, materialAmount: 120000, contractStatus: '待确认', contractAttr: '非招标', frameworkContract: '否', underFramework: '否', purchaseMethod: '竞争性磋商', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-06-10', planEndDate: '2026-10-31', jiananDiscountRatio: 0, jiananPaymentRatio: 85, jiananWarrantyRatio: 3, equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 15, otherWarrantyRatio: 0, originalAmount: 680000, originalExcludingTax: 623900, originalTax: 56100, originalMaterialAmount: 120000, settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '', partyBManager: '施建华', partyARep: '刘伟', teamLeader: '张勇', controlReleaseNo: '', route: '环保监测区', supervisorEngineer: '陈监理', bidLetterFile: '', attachments: ['监测方案.pdf'], contractTextFile: '监测站合同正本.pdf', safetyBCert: 'B证-2026-004.pdf', safetyBCertNo: 'B证-2026-004', builderCert: '建造师-施建华.pdf', isDeleted: false },
  { id: 'cd-015', approvalNo: 'LX-2026-015', contractNo: 'HT-2026-015', contractName: '消防系统升级改造合同', contractType: '合同开工', contractorNo: 'CS-015', contractorName: '南京消防工程有限公司', mainContent: '消防系统升级改造及验收，包括自动喷淋系统、火灾报警系统、消防联动控制等', contractDate: '2026-06-01', contractAmount: 560000, materialAmount: 95000, contractStatus: '待确认', contractAttr: '招标', frameworkContract: '否', underFramework: '否', purchaseMethod: '邀请招标', purchaseMethodDesc: '', specialReason: '', planStartDate: '2026-06-20', planEndDate: '2026-09-30', jiananDiscountRatio: 0, jiananPaymentRatio: 80, jiananWarrantyRatio: 5, equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 0, supervisorWarrantyRatio: 0, otherPrepayRatio: 20, otherWarrantyRatio: 0, originalAmount: 560000, originalExcludingTax: 513800, originalTax: 46200, originalMaterialAmount: 95000, settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '', partyBManager: '张雷', partyARep: '陈建华', teamLeader: '刘勇', controlReleaseNo: '', route: '', supervisorEngineer: '', bidLetterFile: '', attachments: ['消防方案.pdf'], contractTextFile: '消防合同正本.pdf', safetyBCert: '', safetyBCertNo: '', builderCert: '', isDeleted: false },
];

function enrichContractDocument(seed: (typeof contractDocumentSeeds)[number], index: number): ContractDocument {
  const projectName = projectNameByApproval[seed.approvalNo] || seed.contractName.replace(/合同$/, '');
  const suffix = seed.contractName.startsWith(projectName)
    ? seed.contractName.slice(projectName.length)
    : seed.contractName.replace(projectName, '') || seed.contractName;
  const bizMap: Record<string, string> = {
    合同开工: '工程项目类-施工',
    合同交工: '工程项目类-施工',
    合同竣工: '工程项目类-施工',
    结算进口: '工程项目类-设备',
    结算出口: '工程项目类-服务',
  };
  const businessType =
    seed.equipmentPaymentRatio > 0 && seed.jiananPaymentRatio === 0
      ? '工程项目类-设备'
      : seed.jiananPaymentRatio > 0 && seed.equipmentPaymentRatio === 0
        ? '工程项目类-安装'
        : bizMap[seed.contractType] || '工程项目类-其他';
  const demandNo = `REQ-2026-${String(index + 1).padStart(3, '0')}`;
  const demandName = ['耐材砌筑需求', '基础施工需求', '设备采购需求', '系统集成需求', '智能化改造需求'][index % 5];
  const feeLines = normalizeContractFeeLines(
    generateContractFeeLines(seed.contractAmount, Math.round(seed.contractAmount * 0.22)),
  );
  const feeAmt = (type: string) => feeLines.find((l) => l.feeType === type)?.contractAmount || 0;
  const partyA = {
    ...defaultPartyA(),
    legalRep: seed.partyARep || defaultPartyA().legalRep,
    contact: '王小明',
    contactPhone: '13800138001',
  };
  const partyB = {
    ...defaultPartyB(seed.contractorName, seed.partyBManager),
    contactPhone: '13900139001',
  };
  const changeAmount = index % 3 === 0 ? Math.round(seed.contractAmount * 0.08) : index % 3 === 1 ? Math.round(seed.contractAmount * 0.03) : 0;
  return {
    ...seed,
    contractName: buildContractFullName(projectName, suffix.startsWith(projectName) ? '' : suffix) || seed.contractName,
    contractNameSuffix: suffix.length > 30 ? suffix.slice(0, 30) : suffix,
    demandId: `demand-${String(index + 1).padStart(3, '0')}`,
    demandName,
    demandNo,
    businessType,
    quotationMethod: quotationMethods[index % quotationMethods.length],
    revisedContractAmount: seed.contractAmount + changeAmount,
    currency: '人民币',
    projectName,
    reportUnit: reportUnits[index % reportUnits.length],
    implementUnit: implementUnits[index % implementUnits.length],
    projectManager: seed.partyARep || '张明远',
    applicant: '王小明',
    applyDept: '信息部',
    applyTime: `${seed.contractDate} 09:30:00`,
    handlerDept: implementUnits[index % implementUnits.length],
    handlerName: seed.partyARep || '张明远',
    signDept: implementUnits[index % implementUnits.length],
    useDept: useDepts[index % useDepts.length],
    bidEvaluationDoc: `中标通知书(${10000000 + index * 137})`,
    bidBondAmount: Math.round(seed.contractAmount * 0.002 * 100) / 100,
    awardAmount: seed.contractAmount,
    feeLines,
    partyA,
    partyB,
    designPrepayRatio: 10,
    designWarrantyRatio: 5,
    jiananPrepayRatio: seed.jiananPaymentRatio || 10,
    jiananWarrantyRatio: seed.jiananWarrantyRatio || 5,
    equipmentPrepayRatio: seed.equipmentPaymentRatio || 10,
    equipmentWarrantyRatio: seed.equipmentWarrantyRatio || 5,
    otherPrepayRatio: seed.otherPrepayRatio || 10,
    otherWarrantyRatio: seed.otherWarrantyRatio || 5,
    designPrepayAmount: Math.round(feeAmt('设计费') * 0.1),
    equipmentPrepayAmount: Math.round(feeAmt('设备费') * 0.1),
    jiananPrepayAmount: Math.round(feeAmt('建安费') * 0.1),
    otherPrepayAmount: Math.round(feeAmt('其他费') * 0.1),
    warrantyDepositRatio: seed.jiananWarrantyRatio || 5,
    acceptanceRatio: 20,
    wireTransferRatio: 80,
    involvedStages: index % 3 === 0
      ? ['单体调试', '冷态大联调']
      : index % 3 === 1
        ? ['单体调试', '冷态大联调', '热试']
        : ['热试'],
    laborPrices: buildDemoLaborPrices(index),
    prepayCondition: '合同签订后15日内支付合同金额的10%作为预付款，乙方提交等额预付款保函。',
    progressPayCondition: '按月申报进度，经监理及甲方审核后支付当月已完工程量对应价款的80%。',
    warrantyPayCondition: '竣工验收合格满一年且无质量异议后，支付质保金；质保金比例为合同金额的5%。',
    paymentConditions: createDefaultPaymentConditions({
      prepay: '合同签订后15日内支付合同金额的10%作为预付款，乙方提交等额预付款保函。',
      progress: '按月申报进度，经监理及甲方审核后支付当月已完工程量对应价款的80%。',
      completion: '工程完工并经甲方书面确认后30日内支付至累计已付金额达合同额的90%。',
      debug: '单体调试合格后支付调试款，金额为合同额的3%。',
      acceptance: '竣工验收合格后支付验收款，金额为合同额的2%。',
      settlement: '结算审核定案后支付结算尾款。',
      warranty: '竣工验收合格满一年且无质量异议后，支付质保金；质保金比例为合同金额的5%。',
      performance: '履约保证金在合同履约完毕并办结结算后无息退还。',
    }),
    assessmentAgreements: buildDemoAssessmentAgreements(index),
    contractTextFile: seed.contractTextFile || `${seed.contractNo}-合同正本.pdf`,
  };
}

/** 演示：框架合同用工价格 */
function buildDemoLaborPrices(index: number): ContractLaborPriceRow[] {
  const catalogs: ContractLaborPriceRow[][] = [
    [
      {
        id: `lp-demo-${index}-1`,
        jobType: '电焊工',
        measureUnit: '日',
        unitPrice: 450,
        includeContent: '管道/钢结构焊接，含焊材',
        skillRequirement: '持特种作业操作证；中级及以上',
        remark: '含夜间加班加成另计',
      },
      {
        id: `lp-demo-${index}-2`,
        jobType: '起重工',
        measureUnit: '日',
        unitPrice: 380,
        includeContent: '设备吊装配合、指挥',
        skillRequirement: '持起重指挥证',
        remark: '',
      },
      {
        id: `lp-demo-${index}-3`,
        jobType: '普工',
        measureUnit: '小时',
        unitPrice: 35,
        includeContent: '现场清理、材料搬运',
        skillRequirement: '经安全教育合格',
        remark: '满8小时按日结算',
      },
    ],
    [
      {
        id: `lp-demo-${index}-1`,
        jobType: '架子工',
        measureUnit: '日',
        unitPrice: 420,
        includeContent: '脚手架搭拆',
        skillRequirement: '持架子工特种作业证',
        remark: '',
      },
      {
        id: `lp-demo-${index}-2`,
        jobType: '电工',
        measureUnit: '日',
        unitPrice: 400,
        includeContent: '临时用电、检修配合',
        skillRequirement: '低压电工证',
        remark: '含工具',
      },
    ],
    [
      {
        id: `lp-demo-${index}-1`,
        jobType: '钳工',
        measureUnit: '日',
        unitPrice: 360,
        includeContent: '设备解体、对中找正',
        skillRequirement: '中级钳工',
        remark: '',
      },
      {
        id: `lp-demo-${index}-2`,
        jobType: '技术员',
        measureUnit: '周',
        unitPrice: 2800,
        includeContent: '现场技术交底与过程指导',
        skillRequirement: '相关专业中级职称优先',
        remark: '按自然周计',
      },
      {
        id: `lp-demo-${index}-3`,
        jobType: '安全员',
        measureUnit: '日',
        unitPrice: 320,
        includeContent: '现场安全巡查、旁站',
        skillRequirement: '持安全员C证',
        remark: '',
      },
    ],
  ];
  return catalogs[index % catalogs.length];
}

/** 演示：为部分合同预置考核约定 */
function buildDemoAssessmentAgreements(index: number): ContractAssessmentAgreementRef[] {
  const catalog: ContractAssessmentAgreementRef[] = [
    {
      id: 'ai-001',
      code: 'KHZD-2026-0001',
      shortName: '关键节点延误考核',
      assessmentType: '进度',
      amountYuan: 20000,
      detail: '关键节点延误超过合同约定宽限期的，按次考核；累计延误超7个日历日加重考核。',
      contractTypes: ['工程项目类-施工', '工程项目类-总承包', '工程项目类-安装', '工程项目类-系统集成'],
    },
    {
      id: 'ai-003',
      code: 'KHZD-2026-0003',
      shortName: '检验批不合格考核',
      assessmentType: '质量',
      amountYuan: 15000,
      detail: '检验批抽检不合格且整改超期未闭环的，按批次考核责任单位。',
      contractTypes: ['工程项目类-施工', '工程项目类-总承包', '工程项目类-安装', '工程项目类-设备', '工程项目类-系统集成'],
    },
    {
      id: 'ai-005',
      code: 'KHZD-2026-0005',
      shortName: '高处作业违规考核',
      assessmentType: '安全',
      amountYuan: 12000,
      detail: '高处作业未按规定佩戴防护、临边防护缺失等现场违章，按次考核。',
      contractTypes: ['工程项目类-施工', '工程项目类-总承包', '工程项目类-安装', '工程项目类-设备'],
    },
    {
      id: 'ai-007',
      code: 'KHZD-2026-0007',
      shortName: '项目管理责任制缺失考核',
      assessmentType: '管理',
      amountYuan: 10000,
      detail: '未按合同落实项目管理责任制、现场管理混乱影响履约的，予以考核。',
      contractTypes: [
        '工程项目类-施工',
        '工程项目类-安装',
        '工程项目类-设备',
        '工程项目类-监理',
        '工程项目类-设计',
        '工程项目类-服务',
        '工程项目类-总承包',
        '工程项目类-系统集成',
        '工程项目类-其他',
      ],
    },
    {
      id: 'ai-009',
      code: 'KHZD-2026-0009',
      shortName: '文明施工不达标考核',
      assessmentType: '其他',
      amountYuan: 6000,
      detail: '现场文明施工不达标、扬尘或物料堆放混乱经整改仍不到位的，予以考核。',
      contractTypes: ['工程项目类-施工', '工程项目类-总承包', '工程项目类-安装', '工程项目类-其他'],
    },
  ];
  const count = 2 + (index % 3);
  const start = index % catalog.length;
  const rows: ContractAssessmentAgreementRef[] = [];
  for (let i = 0; i < count; i++) {
    rows.push(catalog[(start + i) % catalog.length]);
  }
  return rows;
}

export function isSupervisorContract(c: Pick<ContractDocument, 'businessType' | 'contractName'>): boolean {
  return (c.businessType || '').includes('监理') || (c.contractName || '').includes('监理');
}

const supervisorContractSeeds: Array<Partial<ContractDocument> & {
  id: string;
  approvalNo: string;
  contractNo: string;
  contractName: string;
  contractType: string;
  contractorNo: string;
  contractorName: string;
  mainContent: string;
  contractDate: string;
  contractAmount: number;
  materialAmount: number;
  contractStatus: ContractStatus;
  contractAttr: string;
  frameworkContract: string;
  underFramework: string;
  purchaseMethod: string;
  purchaseMethodDesc: string;
  specialReason: string;
  planStartDate: string;
  planEndDate: string;
  jiananDiscountRatio: number;
  jiananPaymentRatio: number;
  jiananWarrantyRatio: number;
  equipmentPaymentRatio: number;
  equipmentWarrantyRatio: number;
  supervisorPaymentRatio: number;
  supervisorWarrantyRatio: number;
  otherPrepayRatio: number;
  otherWarrantyRatio: number;
  originalAmount: number;
  originalExcludingTax: number;
  originalTax: number;
  originalMaterialAmount: number;
  settlementImportAmount: number;
  settlementImportDate: string;
  settlementExportAmount: number;
  settlementExportDate: string;
  currency: string;
  exchangeRate: number;
  taxRate: string;
  feeType: string;
  useDept: string;
  demandDept: string;
  handlerName: string;
  handlerPhone: string;
  demandContact: string;
  demandPhone: string;
  projectManager: string;
  supervisorEngineer: string;
  remark: string;
  createTime: string;
  updateTime: string;
}> = [
  {
    id: 'cd-sup-001', approvalNo: 'LX-2026-001', contractNo: 'HT-JL-2026-001', contractName: '高炉大修工程监理合同',
    contractType: '合同开工', contractorNo: 'CS-JL-001', contractorName: '江苏华建工程监理有限公司',
    mainContent: '高炉大修工程全过程监理服务', contractDate: '2026-01-10', contractAmount: 380000, materialAmount: 0,
    contractStatus: '已确认', contractAttr: '招标', frameworkContract: '否', underFramework: '否',
    purchaseMethod: '公开招标', purchaseMethodDesc: '', specialReason: '',
    planStartDate: '2026-01-15', planEndDate: '2026-12-31',
    jiananDiscountRatio: 0, jiananPaymentRatio: 0, jiananWarrantyRatio: 0,
    equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 80, supervisorWarrantyRatio: 5,
    otherPrepayRatio: 15, otherWarrantyRatio: 0,
    originalAmount: 380000, originalExcludingTax: 348600, originalTax: 31400, originalMaterialAmount: 0,
    settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '',
    currency: '人民币', exchangeRate: 1, taxRate: '9%', feeType: '其他费用', useDept: '炼铁事业部', demandDept: '工程管理部',
    handlerName: '周监理', handlerPhone: '13800001101', demandContact: '张工', demandPhone: '13900001101',
    projectManager: '王经理', supervisorEngineer: '周监理', remark: '', createTime: '2026-01-10 09:00:00', updateTime: '2026-01-10 09:00:00',
    businessType: '工程项目类-监理', contractNameSuffix: '监理服务',
  },
  {
    id: 'cd-sup-002', approvalNo: 'LX-2026-002', contractNo: 'HT-JL-2026-002', contractName: '转炉改造工程监理合同',
    contractType: '合同开工', contractorNo: 'CS-JL-002', contractorName: '中冶京诚工程技术有限公司',
    mainContent: '转炉改造工程监理及质量控制', contractDate: '2026-01-25', contractAmount: 420000, materialAmount: 0,
    contractStatus: '已确认', contractAttr: '招标', frameworkContract: '否', underFramework: '否',
    purchaseMethod: '邀请招标', purchaseMethodDesc: '', specialReason: '',
    planStartDate: '2026-02-01', planEndDate: '2026-11-30',
    jiananDiscountRatio: 0, jiananPaymentRatio: 0, jiananWarrantyRatio: 0,
    equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 85, supervisorWarrantyRatio: 3,
    otherPrepayRatio: 12, otherWarrantyRatio: 0,
    originalAmount: 420000, originalExcludingTax: 385300, originalTax: 34700, originalMaterialAmount: 0,
    settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '',
    currency: '人民币', exchangeRate: 1, taxRate: '9%', feeType: '其他费用', useDept: '炼钢事业部', demandDept: '工程管理部',
    handlerName: '李监理', handlerPhone: '13800001102', demandContact: '赵工', demandPhone: '13900001102',
    projectManager: '刘经理', supervisorEngineer: '李监理', remark: '', createTime: '2026-01-25 10:00:00', updateTime: '2026-01-25 10:00:00',
    businessType: '工程项目类-监理', contractNameSuffix: '监理服务',
  },
  {
    id: 'cd-sup-003', approvalNo: 'LX-2026-003', contractNo: 'HT-JL-2026-003', contractName: '轧钢产线升级监理合同',
    contractType: '合同开工', contractorNo: 'CS-JL-001', contractorName: '江苏华建工程监理有限公司',
    mainContent: '轧钢产线升级工程监理', contractDate: '2026-02-15', contractAmount: 350000, materialAmount: 0,
    contractStatus: '已确认', contractAttr: '招标', frameworkContract: '否', underFramework: '否',
    purchaseMethod: '公开招标', purchaseMethodDesc: '', specialReason: '',
    planStartDate: '2026-03-01', planEndDate: '2026-12-31',
    jiananDiscountRatio: 0, jiananPaymentRatio: 0, jiananWarrantyRatio: 0,
    equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 80, supervisorWarrantyRatio: 5,
    otherPrepayRatio: 15, otherWarrantyRatio: 0,
    originalAmount: 350000, originalExcludingTax: 321100, originalTax: 28900, originalMaterialAmount: 0,
    settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '',
    currency: '人民币', exchangeRate: 1, taxRate: '9%', feeType: '其他费用', useDept: '轧钢事业部', demandDept: '工程管理部',
    handlerName: '陈监理', handlerPhone: '13800001103', demandContact: '孙工', demandPhone: '13900001103',
    projectManager: '钱经理', supervisorEngineer: '陈监理', remark: '', createTime: '2026-02-15 11:00:00', updateTime: '2026-02-15 11:00:00',
    businessType: '工程项目类-监理', contractNameSuffix: '监理服务',
  },
  {
    id: 'cd-sup-004', approvalNo: 'LX-2026-005', contractNo: 'HT-JL-2026-004', contractName: '原料场智能化监理合同',
    contractType: '合同开工', contractorNo: 'CS-JL-003', contractorName: '上海宝钢工程监理有限公司',
    mainContent: '原料场智能化改造工程监理', contractDate: '2026-03-05', contractAmount: 280000, materialAmount: 0,
    contractStatus: '已确认', contractAttr: '非招标', frameworkContract: '否', underFramework: '否',
    purchaseMethod: '竞争性谈判', purchaseMethodDesc: '', specialReason: '',
    planStartDate: '2026-03-20', planEndDate: '2026-12-31',
    jiananDiscountRatio: 0, jiananPaymentRatio: 0, jiananWarrantyRatio: 0,
    equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 75, supervisorWarrantyRatio: 5,
    otherPrepayRatio: 20, otherWarrantyRatio: 0,
    originalAmount: 280000, originalExcludingTax: 256900, originalTax: 23100, originalMaterialAmount: 0,
    settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '',
    currency: '人民币', exchangeRate: 1, taxRate: '9%', feeType: '其他费用', useDept: '炼铁事业部', demandDept: '工程管理部',
    handlerName: '吴监理', handlerPhone: '13800001104', demandContact: '郑工', demandPhone: '13900001104',
    projectManager: '冯经理', supervisorEngineer: '吴监理', remark: '', createTime: '2026-03-05 09:30:00', updateTime: '2026-03-05 09:30:00',
    businessType: '工程项目类-监理', contractNameSuffix: '监理服务',
  },
  {
    id: 'cd-sup-005', approvalNo: 'LX-2026-006', contractNo: 'HT-JL-2026-005', contractName: '环保除尘设施监理合同',
    contractType: '合同开工', contractorNo: 'CS-JL-002', contractorName: '中冶京诚工程技术有限公司',
    mainContent: '环保除尘设施建设工程监理', contractDate: '2026-03-18', contractAmount: 260000, materialAmount: 0,
    contractStatus: '已确认', contractAttr: '招标', frameworkContract: '否', underFramework: '否',
    purchaseMethod: '公开招标', purchaseMethodDesc: '', specialReason: '',
    planStartDate: '2026-04-01', planEndDate: '2026-11-30',
    jiananDiscountRatio: 0, jiananPaymentRatio: 0, jiananWarrantyRatio: 0,
    equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 80, supervisorWarrantyRatio: 5,
    otherPrepayRatio: 15, otherWarrantyRatio: 0,
    originalAmount: 260000, originalExcludingTax: 238500, originalTax: 21500, originalMaterialAmount: 0,
    settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '',
    currency: '人民币', exchangeRate: 1, taxRate: '9%', feeType: '其他费用', useDept: '能源环保部', demandDept: '工程管理部',
    handlerName: '徐监理', handlerPhone: '13800001105', demandContact: '何工', demandPhone: '13900001105',
    projectManager: '曹经理', supervisorEngineer: '徐监理', remark: '', createTime: '2026-03-18 14:00:00', updateTime: '2026-03-18 14:00:00',
    businessType: '工程项目类-监理', contractNameSuffix: '监理服务',
  },
  {
    id: 'cd-sup-006', approvalNo: 'LX-2026-007', contractNo: 'HT-JL-2026-006', contractName: '余热发电工程监理合同',
    contractType: '合同开工', contractorNo: 'CS-JL-003', contractorName: '上海宝钢工程监理有限公司',
    mainContent: '余热发电锅炉及配套工程监理', contractDate: '2026-03-28', contractAmount: 310000, materialAmount: 0,
    contractStatus: '已确认', contractAttr: '招标', frameworkContract: '否', underFramework: '否',
    purchaseMethod: '公开招标', purchaseMethodDesc: '', specialReason: '',
    planStartDate: '2026-04-15', planEndDate: '2027-02-28',
    jiananDiscountRatio: 0, jiananPaymentRatio: 0, jiananWarrantyRatio: 0,
    equipmentPaymentRatio: 0, equipmentWarrantyRatio: 0, supervisorPaymentRatio: 80, supervisorWarrantyRatio: 5,
    otherPrepayRatio: 15, otherWarrantyRatio: 0,
    originalAmount: 310000, originalExcludingTax: 284400, originalTax: 25600, originalMaterialAmount: 0,
    settlementImportAmount: 0, settlementImportDate: '', settlementExportAmount: 0, settlementExportDate: '',
    currency: '人民币', exchangeRate: 1, taxRate: '9%', feeType: '其他费用', useDept: '能源环保部', demandDept: '工程管理部',
    handlerName: '韩监理', handlerPhone: '13800001106', demandContact: '唐工', demandPhone: '13900001106',
    projectManager: '邓经理', supervisorEngineer: '韩监理', remark: '', createTime: '2026-03-28 10:00:00', updateTime: '2026-03-28 10:00:00',
    businessType: '工程项目类-监理', contractNameSuffix: '监理服务',
  },
];

/** 零星工程合同 · 常规 / 框架演示种子（覆盖关键状态） */
type SporadicSeedMeta = {
  sporadicCategory: '常规' | '框架';
  signDept: string;
  useDept: string;
  businessType: string;
};

const sporadicContractSeedDefs: Array<
  Partial<(typeof contractDocumentSeeds)[number]> &
    SporadicSeedMeta &
    Pick<
      (typeof contractDocumentSeeds)[number],
      | 'id'
      | 'contractNo'
      | 'contractName'
      | 'contractStatus'
      | 'contractDate'
      | 'contractAmount'
      | 'contractorName'
      | 'contractorNo'
      | 'mainContent'
      | 'planStartDate'
      | 'planEndDate'
    >
> = [
  {
    id: 'cd-sp-r-01', contractNo: 'LXG-2026-001', contractName: '炼铁厂地坪修补零星施工合同',
    contractorNo: 'CS-SP-01', contractorName: '贵港建安工程有限公司',
    mainContent: '炼铁厂出铁场地坪局部修补及附属零星土建', contractDate: '2026-01-20', contractAmount: 48000,
    contractStatus: '已确认', contractAttr: '非招标', frameworkContract: '否', purchaseMethod: '询价',
    planStartDate: '2026-02-01', planEndDate: '2026-02-28', partyBManager: '李强', partyARep: '王磊', teamLeader: '周工',
    sporadicCategory: '常规', signDept: '工程管理部', useDept: '炼铁事业部', businessType: '工程项目类-施工',
  },
  {
    id: 'cd-sp-r-02', contractNo: 'LXG-2026-002', contractName: '炼钢厂栏杆更换零星施工合同',
    contractorNo: 'CS-SP-02', contractorName: '广西精工建设有限公司',
    mainContent: '连铸跨平台护栏及楼梯扶手更换', contractDate: '2026-02-10', contractAmount: 42000,
    contractStatus: '待确认', contractAttr: '非招标', frameworkContract: '否', purchaseMethod: '询价',
    planStartDate: '2026-02-20', planEndDate: '2026-03-15', partyBManager: '陈军', partyARep: '刘洋', teamLeader: '孙工',
    sporadicCategory: '常规', signDept: '工程管理部', useDept: '炼钢事业部', businessType: '工程项目类-施工',
  },
  {
    id: 'cd-sp-r-03', contractNo: 'LXG-2026-003', contractName: '热轧厂管道防腐零星合同',
    contractorNo: 'CS-SP-03', contractorName: '南宁防腐保温工程有限公司',
    mainContent: '热轧液压站区域管道防腐补涂', contractDate: '2026-03-05', contractAmount: 36000,
    contractStatus: '已结案', contractAttr: '非招标', frameworkContract: '否', purchaseMethod: '竞争性谈判',
    planStartDate: '2026-03-12', planEndDate: '2026-03-30', partyBManager: '黄涛', partyARep: '吴敏', teamLeader: '郑工',
    sporadicCategory: '常规', signDept: '设备管理部', useDept: '轧钢事业部', businessType: '工程项目类-其他',
  },
  {
    id: 'cd-sp-r-04', contractNo: 'LXG-2026-004', contractName: '动力厂电气零星整改合同',
    contractorNo: 'CS-SP-04', contractorName: '广西电力安装有限公司',
    mainContent: '配电室接地及照明整改零星施工', contractDate: '2026-03-18', contractAmount: 29500,
    contractStatus: '已核销', contractAttr: '非招标', frameworkContract: '否', purchaseMethod: '询价',
    planStartDate: '2026-03-25', planEndDate: '2026-04-10', partyBManager: '马超', partyARep: '徐亮', teamLeader: '何工',
    jiananPaymentRatio: 0, equipmentPaymentRatio: 80, equipmentWarrantyRatio: 5, otherPrepayRatio: 20,
    sporadicCategory: '常规', signDept: '能源环保部', useDept: '能源环保部', businessType: '工程项目类-设备',
  },
  {
    id: 'cd-sp-r-05', contractNo: 'LXG-2026-005', contractName: '原料厂通廊检修零星合同',
    contractorNo: 'CS-SP-01', contractorName: '贵港建安工程有限公司',
    mainContent: '原料通廊托辊支架检修更换', contractDate: '2026-04-02', contractAmount: 45500,
    contractStatus: '已抛送', contractAttr: '非招标', frameworkContract: '否', purchaseMethod: '询价',
    planStartDate: '2026-04-08', planEndDate: '2026-04-25', partyBManager: '李强', partyARep: '唐伟', teamLeader: '周工',
    sporadicCategory: '常规', signDept: '工程管理部', useDept: '炼铁事业部', businessType: '工程项目类-施工',
  },
  {
    id: 'cd-sp-r-06', contractNo: 'LXG-2026-006', contractName: '冷轧厂地沟盖板更换合同',
    contractorNo: 'CS-SP-02', contractorName: '广西精工建设有限公司',
    mainContent: '酸洗区域地沟盖板更换及周边修补', contractDate: '2026-05-12', contractAmount: 31800,
    contractStatus: '待确认', contractAttr: '非招标', frameworkContract: '否', purchaseMethod: '询价',
    planStartDate: '2026-05-20', planEndDate: '2026-06-05', partyBManager: '陈军', partyARep: '韩雪', teamLeader: '孙工',
    sporadicCategory: '常规', signDept: '工程管理部', useDept: '轧钢事业部', businessType: '工程项目类-施工',
  },
  {
    id: 'cd-sp-f-01', contractNo: 'KJ-2026-101', contractName: '炼铁区域零星土建框架合同',
    contractorNo: 'CS-SP-01', contractorName: '贵港建安工程有限公司',
    mainContent: '炼铁区域零星土建、构筑物修补、地坪修复等框架施工', contractDate: '2026-01-08', contractAmount: 5000000,
    contractStatus: '已确认', contractAttr: '招标', frameworkContract: '是', purchaseMethod: '公开招标',
    planStartDate: '2026-01-15', planEndDate: '2026-12-31', partyBManager: '李强', partyARep: '樊聪', teamLeader: '周工',
    sporadicCategory: '框架', signDept: '工程管理部', useDept: '炼铁事业部', businessType: '工程项目类-施工',
  },
  {
    id: 'cd-sp-f-02', contractNo: 'KJ-2026-102', contractName: '炼钢机电零星维修框架合同',
    contractorNo: 'CS-SP-05', contractorName: '柳州机电安装工程有限公司',
    mainContent: '炼钢区域机电设备零星维修、管路更换框架服务', contractDate: '2026-02-15', contractAmount: 3200000,
    contractStatus: '已确认', contractAttr: '招标', frameworkContract: '是', purchaseMethod: '邀请招标',
    planStartDate: '2026-02-20', planEndDate: '2026-12-31', partyBManager: '罗斌', partyARep: '周涛', teamLeader: '叶工',
    sporadicCategory: '框架', signDept: '设备管理部', useDept: '炼钢事业部', businessType: '工程项目类-安装',
  },
  {
    id: 'cd-sp-f-03', contractNo: 'KJ-2026-103', contractName: '厂区道路零星维修框架合同',
    contractorNo: 'CS-SP-06', contractorName: '贵港市政工程有限公司',
    mainContent: '厂区道路坑槽修补、井盖更换等市政零星框架', contractDate: '2026-03-01', contractAmount: 1800000,
    contractStatus: '待确认', contractAttr: '招标', frameworkContract: '是', purchaseMethod: '公开招标',
    planStartDate: '2026-03-10', planEndDate: '2026-12-31', partyBManager: '韦强', partyARep: '张伟', teamLeader: '蓝工',
    sporadicCategory: '框架', signDept: '工程管理部', useDept: '工程管理部', businessType: '工程项目类-施工',
  },
  {
    id: 'cd-sp-f-04', contractNo: 'KJ-2025-118', contractName: '动力厂电气零星框架合同',
    contractorNo: 'CS-SP-04', contractorName: '广西电力安装有限公司',
    mainContent: '动力厂电气设备零星检修与改造框架', contractDate: '2025-06-20', contractAmount: 2600000,
    contractStatus: '已结案', contractAttr: '招标', frameworkContract: '是', purchaseMethod: '公开招标',
    planStartDate: '2025-07-01', planEndDate: '2025-12-31', partyBManager: '马超', partyARep: '黄伟', teamLeader: '何工',
    jiananPaymentRatio: 0, equipmentPaymentRatio: 80, equipmentWarrantyRatio: 5, otherPrepayRatio: 20,
    sporadicCategory: '框架', signDept: '能源环保部', useDept: '能源环保部', businessType: '工程项目类-设备',
  },
  {
    id: 'cd-sp-f-05', contractNo: 'KJ-2025-122', contractName: '原料厂防腐零星框架合同',
    contractorNo: 'CS-SP-03', contractorName: '南宁防腐保温工程有限公司',
    mainContent: '原料区域钢结构及管道防腐保温零星框架', contractDate: '2025-08-12', contractAmount: 1500000,
    contractStatus: '已核销', contractAttr: '招标', frameworkContract: '是', purchaseMethod: '邀请招标',
    planStartDate: '2025-08-20', planEndDate: '2025-12-31', partyBManager: '黄涛', partyARep: '孙丽', teamLeader: '郑工',
    sporadicCategory: '框架', signDept: '工程管理部', useDept: '炼铁事业部', businessType: '工程项目类-其他',
  },
  {
    id: 'cd-sp-f-06', contractNo: 'KJ-2026-106', contractName: '冷轧水处理零星框架合同',
    contractorNo: 'CS-SP-07', contractorName: '广西水务工程有限公司',
    mainContent: '冷轧水处理设施零星检修与管路更换框架', contractDate: '2026-04-18', contractAmount: 2100000,
    contractStatus: '已抛送', contractAttr: '招标', frameworkContract: '是', purchaseMethod: '公开招标',
    planStartDate: '2026-05-01', planEndDate: '2026-12-31', partyBManager: '覃峰', partyARep: '吴晓燕', teamLeader: '莫工',
    sporadicCategory: '框架', signDept: '工程管理部', useDept: '轧钢事业部', businessType: '工程项目类-施工',
  },
];

function buildSporadicSeed(
  def: (typeof sporadicContractSeedDefs)[number],
): (typeof contractDocumentSeeds)[number] & SporadicSeedMeta {
  const base = contractDocumentSeeds[0];
  const { sporadicCategory, signDept, useDept, businessType, ...patch } = def;
  const amount = patch.contractAmount || 0;
  return {
    ...base,
    ...patch,
    approvalNo: '',
    materialAmount: patch.materialAmount ?? Math.round(amount * 0.2),
    underFramework: '否',
    purchaseMethodDesc: '',
    specialReason: '',
    jiananDiscountRatio: patch.jiananDiscountRatio ?? 0,
    jiananPaymentRatio: patch.jiananPaymentRatio ?? 90,
    jiananWarrantyRatio: patch.jiananWarrantyRatio ?? 3,
    equipmentPaymentRatio: patch.equipmentPaymentRatio ?? 0,
    equipmentWarrantyRatio: patch.equipmentWarrantyRatio ?? 0,
    supervisorPaymentRatio: 0,
    supervisorWarrantyRatio: 0,
    otherPrepayRatio: patch.otherPrepayRatio ?? 10,
    otherWarrantyRatio: 0,
    originalAmount: amount,
    originalExcludingTax: Math.round(amount / 1.09),
    originalTax: Math.round(amount - amount / 1.09),
    originalMaterialAmount: patch.materialAmount ?? 0,
    settlementImportAmount: 0,
    settlementImportDate: '',
    settlementExportAmount: 0,
    settlementExportDate: '',
    controlReleaseNo: '',
    route: '',
    supervisorEngineer: '',
    bidLetterFile: '',
    attachments: ['零星工程合同附件.pdf'],
    contractTextFile: `${patch.contractNo}-合同正本.pdf`,
    safetyBCert: '',
    safetyBCertNo: '',
    builderCert: '',
    isDeleted: false,
    sporadicCategory,
    signDept,
    useDept,
    businessType,
  };
}

const sporadicContractSeeds = sporadicContractSeedDefs.map(buildSporadicSeed);

export type SporadicContractCategory = '常规' | '框架';

export function isSporadicContract(c: Pick<ContractDocument, 'sporadicCategory'>): boolean {
  return c.sporadicCategory === '常规' || c.sporadicCategory === '框架';
}

export function getSporadicContractsByCategory(category: SporadicContractCategory): ContractDocument[] {
  return contractDocuments.filter((c) => c.sporadicCategory === category);
}

export const contractDocuments: ContractDocument[] = [
  ...contractDocumentSeeds.map(enrichContractDocument),
  ...supervisorContractSeeds.map((seed) => {
    const enriched = enrichContractDocument(seed as typeof contractDocumentSeeds[0]);
    return { ...enriched, businessType: '工程项目类-监理' };
  }),
  ...sporadicContractSeeds.map((seed, index) => {
    const { sporadicCategory, signDept, useDept, businessType, ...rest } = seed;
    const enriched = enrichContractDocument(rest as typeof contractDocumentSeeds[0], 100 + index);
    return {
      ...enriched,
      sporadicCategory,
      signDept,
      useDept,
      businessType: businessType || enriched.businessType,
      frameworkContract: sporadicCategory === '框架' ? '是' : '否',
      // 零星工程合同不挂立项/项目，列表展示用合同名称本身
      projectName: '',
      approvalNo: '',
      reportUnit: '',
      implementUnit: '',
      contractName: seed.contractName,
      contractNameSuffix: seed.contractName,
    };
  }),
];

export function createEmptyContractDocument(): ContractDocument {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d = String(today.getDate()).padStart(2, '0');
  const dateStr = `${y}-${m}-${d}`;
  return {
    id: '',
    approvalNo: '',
    contractNo: '',
    contractName: '',
    contractNameSuffix: '',
    demandId: '',
    demandName: '',
    demandNo: '',
    contractType: '合同开工',
    businessType: '工程项目类-安装',
    contractorNo: '',
    contractorName: '',
    mainContent: '',
    contractDate: dateStr,
    contractAmount: 0,
    revisedContractAmount: 0,
    materialAmount: 0,
    contractStatus: '待确认',
    contractAttr: '招标',
    frameworkContract: '否',
    underFramework: '否',
    purchaseMethod: '公开招标',
    purchaseMethodDesc: '',
    quotationMethod: '',
    specialReason: '',
    planStartDate: '',
    planEndDate: '',
    currency: '人民币',
    projectName: '',
    reportUnit: '',
    implementUnit: '',
    projectManager: '',
    applicant: '王小明',
    applyDept: '信息部',
    applyTime: `${dateStr} ${String(today.getHours()).padStart(2, '0')}:${String(today.getMinutes()).padStart(2, '0')}:00`,
    handlerDept: '',
    handlerName: '',
    signDept: '招标委员会',
    useDept: '',
    sporadicCategory: '',
    bidEvaluationDoc: '',
    bidBondAmount: 0,
    awardAmount: 0,
    feeLines: generateContractFeeLines(0).map((l) => ({
      ...l,
      remark: '',
      contractAmount: 0,
      amountExclTax: 0,
    })),
    partyA: defaultPartyA(),
    partyB: defaultPartyB('', ''),
    designPrepayRatio: 0,
    designWarrantyRatio: 0,
    jiananPrepayRatio: 0,
    jiananWarrantyRatio: 0,
    equipmentPrepayRatio: 0,
    equipmentWarrantyRatio: 0,
    otherPrepayRatio: 0,
    otherWarrantyRatio: 0,
    designPrepayAmount: 0,
    equipmentPrepayAmount: 0,
    jiananPrepayAmount: 0,
    otherPrepayAmount: 0,
    warrantyDepositRatio: 0,
    acceptanceRatio: 0,
    wireTransferRatio: 0,
    involvedStages: [],
    laborPrices: [],
    paymentConditions: createDefaultPaymentConditions(),
    assessmentAgreements: [],
    prepayCondition: '',
    progressPayCondition: '',
    warrantyPayCondition: '',
    jiananDiscountRatio: 0,
    jiananPaymentRatio: 0,
    equipmentPaymentRatio: 0,
    supervisorPaymentRatio: 0,
    supervisorWarrantyRatio: 0,
    originalAmount: 0,
    originalExcludingTax: 0,
    originalTax: 0,
    originalMaterialAmount: 0,
    settlementImportAmount: 0,
    settlementImportDate: '',
    settlementExportAmount: 0,
    settlementExportDate: '',
    partyBManager: '',
    partyARep: '',
    teamLeader: '',
    controlReleaseNo: '',
    route: '',
    supervisorEngineer: '',
    bidLetterFile: '',
    attachments: [],
    contractTextFile: '',
    safetyBCert: '',
    safetyBCertNo: '',
    builderCert: '',
    isDeleted: false,
  };
}

// Generate amount change records
export function generateTaxDetails(): TaxDetail[] {
  return [
    { id: 'td-1', taxType: 'A建安', taxItem: '1计算印花税', taxRate: '增值税专用发票(9%)', amountWithTax: 0, selected: true },
    { id: 'td-2', taxType: 'B设备', taxItem: '1计算印花税', taxRate: '增值税专用发票(13%)', amountWithTax: 0, selected: false },
    { id: 'td-3', taxType: 'C其他(6%)', taxItem: '0不计算印花税', taxRate: '增值税专用发票(6%)', amountWithTax: 0, selected: false },
  ];
}

export function generateBudgetAllocations(): BudgetAllocation[] {
  return [
    { id: 'ba-1', estimateName: '设备工器具购置费', estimateAmount: 15000000, demandOccupied: 5000000, contractOccupied: 3000000, currentOccupied: 0, isBalance: '否', balanceAmount: 7000000 },
    { id: 'ba-2', estimateName: '  制氧厂', estimateAmount: 3000000, demandOccupied: 1200000, contractOccupied: 800000, currentOccupied: 0, isBalance: '否', balanceAmount: 1000000 },
    { id: 'ba-3', estimateName: '    空气分离设备', estimateAmount: 1500000, demandOccupied: 600000, contractOccupied: 400000, currentOccupied: 0, isBalance: '否', balanceAmount: 500000 },
    { id: 'ba-4', estimateName: '    氧压机设备', estimateAmount: 1500000, demandOccupied: 600000, contractOccupied: 400000, currentOccupied: 0, isBalance: '否', balanceAmount: 500000 },
    { id: 'ba-5', estimateName: '  炼铁事业部', estimateAmount: 5000000, demandOccupied: 2000000, contractOccupied: 1200000, currentOccupied: 0, isBalance: '否', balanceAmount: 1800000 },
    { id: 'ba-6', estimateName: '    高炉设备', estimateAmount: 3000000, demandOccupied: 1200000, contractOccupied: 800000, currentOccupied: 0, isBalance: '否', balanceAmount: 1000000 },
    { id: 'ba-7', estimateName: '    热风炉设备', estimateAmount: 2000000, demandOccupied: 800000, contractOccupied: 400000, currentOccupied: 0, isBalance: '否', balanceAmount: 800000 },
    { id: 'ba-8', estimateName: '建筑工程费', estimateAmount: 8000000, demandOccupied: 3000000, contractOccupied: 1500000, currentOccupied: 0, isBalance: '否', balanceAmount: 3500000 },
    { id: 'ba-9', estimateName: '  板材事业部', estimateAmount: 3500000, demandOccupied: 1500000, contractOccupied: 800000, currentOccupied: 0, isBalance: '否', balanceAmount: 1200000 },
    { id: 'ba-10', estimateName: '    轧机基础', estimateAmount: 2000000, demandOccupied: 1000000, contractOccupied: 500000, currentOccupied: 0, isBalance: '否', balanceAmount: 500000 },
    { id: 'ba-11', estimateName: '  特钢事业部', estimateAmount: 2500000, demandOccupied: 1000000, contractOccupied: 500000, currentOccupied: 0, isBalance: '否', balanceAmount: 1000000 },
    { id: 'ba-12', estimateName: '安装工程费', estimateAmount: 5000000, demandOccupied: 2000000, contractOccupied: 1000000, currentOccupied: 0, isBalance: '否', balanceAmount: 2000000 },
    { id: 'ba-13', estimateName: '  公司部门', estimateAmount: 3000000, demandOccupied: 1200000, contractOccupied: 600000, currentOccupied: 0, isBalance: '否', balanceAmount: 1200000 },
    { id: 'ba-14', estimateName: '工程建设其他费', estimateAmount: 3000000, demandOccupied: 1000000, contractOccupied: 500000, currentOccupied: 0, isBalance: '否', balanceAmount: 1500000 },
    { id: 'ba-15', estimateName: '  公司部门', estimateAmount: 2000000, demandOccupied: 800000, contractOccupied: 400000, currentOccupied: 0, isBalance: '否', balanceAmount: 800000 },
  ];
}

export const amountChangeRecords: AmountChangeRecord[] = [
  {
    id: 'ac-001', contractId: 'cd-001', budgetApplyNo: 'HT-2026-001-001', approvalNo: 'LX-2026-001', contractNo: 'HT-2026-001',
    changeDesc: '因设计变更，高炉耐材厚度增加，需追加合同金额', changeType: '追加减', status: '已通过',
    changeUnit: '炼铁事业部', changeAmount: 350000,
    applicant: '张明远', applyDate: '2026-03-15', approver: '王志强', approveDate: '2026-03-20',
    taxDetails: [
      { id: 'td-ac1-1', taxType: 'A建安', taxItem: '1计算印花税', taxRate: '增值税专用发票(9%)', amountWithTax: 250000, selected: true },
      { id: 'td-ac1-2', taxType: 'B设备', taxItem: '1计算印花税', taxRate: '增值税专用发票(13%)', amountWithTax: 100000, selected: true },
    ],
    budgetAllocations: generateBudgetAllocations().map(b => ({ ...b, currentOccupied: b.id === 'ba-6' ? 350000 : 0, balanceAmount: b.id === 'ba-6' ? b.balanceAmount - 350000 : b.balanceAmount })),
  },
  {
    id: 'ac-002', contractId: 'cd-001', budgetApplyNo: 'HT-2026-001-002', approvalNo: 'LX-2026-001', contractNo: 'HT-2026-001',
    changeDesc: '材料价格调整，合同金额需修正', changeType: '修改条款专用', status: '审批中',
    changeUnit: '炼铁事业部', changeAmount: -50000,
    applicant: '李建国', applyDate: '2026-05-10', approver: '', approveDate: '',
    taxDetails: generateTaxDetails().map((t, i) => ({ ...t, amountWithTax: i === 0 ? -50000 : 0 })),
    budgetAllocations: generateBudgetAllocations(),
  },
  {
    id: 'ac-003', contractId: 'cd-003', budgetApplyNo: 'HT-2026-003-001', approvalNo: 'LX-2026-003', contractNo: 'HT-2026-003',
    changeDesc: '轧机主传动装置增补备件及调试服务', changeType: '订约', status: '已通过',
    changeUnit: '轧钢事业部', changeAmount: 450000,
    applicant: '赵卫东', applyDate: '2026-04-20', approver: '王志强', approveDate: '2026-04-28',
    taxDetails: [
      { id: 'td-ac3-1', taxType: 'B设备', taxItem: '1计算印花税', taxRate: '增值税专用发票(13%)', amountWithTax: 450000, selected: true },
    ],
    budgetAllocations: generateBudgetAllocations(),
  },
  {
    id: 'ac-004', contractId: 'cd-005', budgetApplyNo: 'HT-2026-005-001', approvalNo: 'LX-2026-005', contractNo: 'HT-2026-005',
    changeDesc: '原料场智能化设备型号升级，追加投资', changeType: '追加减', status: '已通过',
    changeUnit: '能源环保部', changeAmount: 280000,
    applicant: '吴志强', applyDate: '2026-05-01', approver: '王志强', approveDate: '2026-05-10',
    taxDetails: [
      { id: 'td-ac4-1', taxType: 'B设备', taxItem: '1计算印花税', taxRate: '增值税专用发票(13%)', amountWithTax: 200000, selected: true },
      { id: 'td-ac4-2', taxType: 'A建安', taxItem: '1计算印花税', taxRate: '增值税专用发票(9%)', amountWithTax: 80000, selected: true },
    ],
    budgetAllocations: generateBudgetAllocations(),
  },
  {
    id: 'ac-005', contractId: 'cd-007', budgetApplyNo: 'HT-2026-007-001', approvalNo: 'LX-2026-007', contractNo: 'HT-2026-007',
    changeDesc: '余热锅炉增加脱硝装置', changeType: '追加减', status: '暂存',
    changeUnit: '能源环保部', changeAmount: 180000,
    applicant: '蒋伟', applyDate: '2026-05-20', approver: '', approveDate: '',
    taxDetails: generateTaxDetails().map((t, i) => ({ ...t, amountWithTax: i === 0 ? 180000 : 0 })),
    budgetAllocations: generateBudgetAllocations(),
  },
  {
    id: 'ac-006', contractId: 'cd-011', budgetApplyNo: 'HT-2026-011-001', approvalNo: 'LX-2026-011', contractNo: 'HT-2026-011',
    changeDesc: '道路管网改造增加雨水收集系统', changeType: '追加减', status: '已退回',
    changeUnit: '基建部', changeAmount: 220000,
    applicant: '朱明', applyDate: '2026-05-25', approver: '王志强', approveDate: '2026-05-28',
    taxDetails: [
      { id: 'td-ac6-1', taxType: 'A建安', taxItem: '1计算印花税', taxRate: '增值税专用发票(9%)', amountWithTax: 220000, selected: true },
    ],
    budgetAllocations: generateBudgetAllocations(),
  },
];

export const materialChangeRecords: MaterialChangeRecord[] = [
  {
    id: 'mc-001', contractId: 'cd-001', controlRecordNo: 'JG-2026-001', approvalNo: 'LX-2026-001', contractNo: 'HT-2026-001',
    changeDesc: '甲供高炉耐材增加高铝砖用量', changeType: '订约', status: '已通过',
    changeUnit: 'ERP系统-炼铁事业部', changeAmount: 120000,
    applicant: '张明远', applyDate: '2026-03-20', approver: '王志强', approveDate: '2026-03-25',
    creator: '张明远', createDate: '2026-03-20 14:00:00', modifier: '', modifyDate: '',
    budgetAllocations: generateBudgetAllocations(),
  },
  {
    id: 'mc-002', contractId: 'cd-001', controlRecordNo: 'JG-2026-002', approvalNo: 'LX-2026-001', contractNo: 'HT-2026-001',
    changeDesc: '钢材价格波动，调减甲供材金额', changeType: '追加减', status: '审批中',
    changeUnit: 'ERP系统-炼铁事业部', changeAmount: -35000,
    applicant: '李建国', applyDate: '2026-05-15', approver: '', approveDate: '',
    creator: '李建国', createDate: '2026-05-15 09:30:00', modifier: '', modifyDate: '',
    budgetAllocations: generateBudgetAllocations(),
  },
  {
    id: 'mc-003', contractId: 'cd-007', controlRecordNo: 'JG-2026-003', approvalNo: 'LX-2026-007', contractNo: 'HT-2026-007',
    changeDesc: '锅炉安装甲供钢管追加', changeType: '追加减', status: '暂存',
    changeUnit: 'ERP系统-能源环保部', changeAmount: 85000,
    applicant: '蒋伟', applyDate: '2026-05-22', approver: '', approveDate: '',
    creator: '蒋伟', createDate: '2026-05-22 10:15:00', modifier: '', modifyDate: '',
    budgetAllocations: generateBudgetAllocations(),
  },
  {
    id: 'mc-004', contractId: 'cd-011', controlRecordNo: 'JG-2026-004', approvalNo: 'LX-2026-011', contractNo: 'HT-2026-011',
    changeDesc: '甲供沥青材料追加', changeType: '订约', status: '已退回',
    changeUnit: 'ERP系统-基建部', changeAmount: 150000,
    applicant: '朱明', applyDate: '2026-05-28', approver: '王志强', approveDate: '2026-05-30',
    creator: '朱明', createDate: '2026-05-28 08:45:00', modifier: '', modifyDate: '',
    budgetAllocations: generateBudgetAllocations(),
  },
];

export function getContractDocumentById(id: string): ContractDocument | undefined {
  return contractDocuments.find((c) => c.id === id);
}

export function getContractDocumentByNo(contractNo: string): ContractDocument | undefined {
  if (!contractNo) return undefined;
  return contractDocuments.find((c) => c.contractNo === contractNo);
}

/** 列表展示用：合同文本附件文件名（无则回退默认命名） */
export function getContractTextFileName(doc: Pick<ContractDocument, 'contractTextFile' | 'contractNo' | 'contractName'>): string {
  if (doc.contractTextFile?.trim()) return doc.contractTextFile.trim();
  return `${doc.contractNo || '合同'}-合同正本.pdf`;
}

export function getAmountChangesByContract(contractId: string): AmountChangeRecord[] {
  return amountChangeRecords.filter((r) => r.contractId === contractId);
}

export function getAmountChangeById(id: string): AmountChangeRecord | undefined {
  return amountChangeRecords.find((r) => r.id === id);
}

export function getMaterialChangesByContract(contractId: string): MaterialChangeRecord[] {
  return materialChangeRecords.filter((r) => r.contractId === contractId);
}

export function getMaterialChangeById(id: string): MaterialChangeRecord | undefined {
  return materialChangeRecords.find((r) => r.id === id);
}

export function formatCurrency(amount: number): string {
  if (amount === 0) return '0.00';
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatPercent(val: number): string {
  return val.toFixed(2);
}