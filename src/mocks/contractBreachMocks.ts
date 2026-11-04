import {
  buildContractFullName,
  contractDocuments,
  getContractDocumentById,
} from '@/mocks/contractDocumentMocks';

/** 考核类型（原「考核来源」） */
export type BreachAssessmentType = '管理' | '进度' | '质量' | '安全';

/** 考核款缴纳状态 */
export type BreachPaymentStatus = '未缴纳' | '已缴纳';

export interface BreachAssessment {
  id: string;
  contractId: string;
  contractNo: string;
  contractName: string;
  /** 考核类型 */
  assessmentType: BreachAssessmentType;
  /** @deprecated 兼容旧字段，等同 assessmentType */
  source?: BreachAssessmentType;
  assessor: string;
  /** 考核部门 */
  assessDept: string;
  assessTime: string;
  /** 考核日期 YYYY-MM-DD */
  assessDate: string;
  reason: string;
  /** 考核金额（元） */
  amountYuan: number;
  /** 考核款缴纳截至时间 */
  payDeadline: string;
  /** 考核款缴纳状态 */
  paymentStatus: BreachPaymentStatus;
  /** 详情补充 */
  detail?: string;
  relatedIssueNo?: string;
  /** 附件文件名 */
  attachments: string[];
  /** 发起人 */
  initiator: string;
  /** 发起时间 */
  initiateTime: string;
}

export const breachAssessmentTypes: BreachAssessmentType[] = ['管理', '进度', '质量', '安全'];
/** @deprecated 使用 breachAssessmentTypes */
export const breachAssessmentSources = breachAssessmentTypes;

export const BREACH_STORAGE_KEY = 'pms_contract_breach_v2';

const assessors = ['张明远', '李建国', '王芳', '赵强', '陈安环', '刘质检', '周进度'];
const assessDepts = ['工程管理部', '安全环保部', '质量部', '项目部', '制造部'];
const reasonByType: Record<BreachAssessmentType, string[]> = {
  管理: [
    '未按合同约定落实项目管理责任制，现场管理混乱',
    '关键管理资料报送滞后，影响过程管控',
    '未按要求配备专职管理人员，履约能力不足',
  ],
  进度: [
    '关键节点滞后超过合同约定宽限期，影响后续工序衔接',
    '周报承诺节点未兑现，累计延误超过7个日历日',
    '形象进度与合同进度计划偏差超阈值，未按期纠偏',
  ],
  质量: [
    '检验批抽检不合格，整改超期未闭环',
    '隐蔽工程验收记录缺失，复验发现问题未及时处理',
    '材料进场复检不合格批次未按规定退场',
  ],
  安全: [
    '高处作业未按规定佩戴防护，现场检查发现违规',
    '临边防护缺失，隐患整改超期',
    '特种作业人员证件过期仍上岗作业',
  ],
};

function buildAssessments(): BreachAssessment[] {
  const list: BreachAssessment[] = [];
  let seq = 1;
  const targets = contractDocuments.length > 0 ? contractDocuments : [];

  targets.forEach((c, ci) => {
    const fullName = buildContractFullName(c.projectName, c.contractNameSuffix) || c.contractName;
    const count = 5 + (ci % 4);
    for (let i = 0; i < count; i++) {
      const assessmentType = breachAssessmentTypes[(ci + i) % breachAssessmentTypes.length];
      const reasons = reasonByType[assessmentType];
      const amount =
        assessmentType === '安全'
          ? [5000, 12000, 20000, 55000][i % 4]
          : assessmentType === '质量'
            ? [8000, 15000, 30000, 60000][i % 4]
            : assessmentType === '管理'
              ? [4000, 9000, 18000, 35000][i % 4]
              : [3000, 10000, 25000, 40000][i % 4];
      const day = String(1 + ((ci + i * 3) % 28)).padStart(2, '0');
      const month = String(1 + ((ci + i) % 9)).padStart(2, '0');
      const assessDate = `2026-${month}-${day}`;
      const paid = (ci + i) % 3 === 0;
      list.push({
        id: `ba-${String(seq).padStart(4, '0')}`,
        contractId: c.id,
        contractNo: c.contractNo,
        contractName: fullName,
        assessmentType,
        source: assessmentType,
        assessor: assessors[(ci + i) % assessors.length],
        assessDept: assessDepts[(ci + i) % assessDepts.length],
        assessTime: `${assessDate} ${String(9 + (i % 8)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}:00`,
        assessDate,
        reason: reasons[i % reasons.length],
        amountYuan: amount,
        payDeadline: `2026-${String(Math.min(12, Number(month) + 1)).padStart(2, '0')}-${day}`,
        paymentStatus: paid ? '已缴纳' : '未缴纳',
        detail: `依据合同违约条款及${assessmentType}管理规定发起考核，要求责任单位限期整改并缴纳考核款。`,
        relatedIssueNo:
          assessmentType === '进度'
            ? `JD-2026-${String(1000 + seq).slice(-4)}`
            : assessmentType === '质量'
              ? `ZL-2026-${String(1000 + seq).slice(-4)}`
              : assessmentType === '安全'
                ? `AQ-2026-${String(1000 + seq).slice(-4)}`
                : `GL-2026-${String(1000 + seq).slice(-4)}`,
        attachments: ['考核通知单.pdf'],
        initiator: assessors[(ci + i + 1) % assessors.length],
        initiateTime: `${assessDate} 08:30:00`,
      });
      seq += 1;
    }
  });

  return list;
}

const seedAssessments = buildAssessments();

function normalizeRow(row: BreachAssessment): BreachAssessment {
  const assessmentType = (row.assessmentType || row.source || '管理') as BreachAssessmentType;
  return {
    ...row,
    assessmentType,
    source: assessmentType,
    assessDept: row.assessDept || '工程管理部',
    assessDate: row.assessDate || (row.assessTime || '').slice(0, 10),
    payDeadline: row.payDeadline || '',
    paymentStatus: row.paymentStatus || '未缴纳',
    attachments: Array.isArray(row.attachments) ? row.attachments : [],
    initiator: row.initiator || row.assessor || '—',
    initiateTime: row.initiateTime || row.assessTime || '',
  };
}

let memoryStore: BreachAssessment[] | null = null;

export function loadBreachStore(): BreachAssessment[] {
  if (memoryStore) return memoryStore;
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(BREACH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as BreachAssessment[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          memoryStore = parsed.map(normalizeRow);
          return memoryStore;
        }
      }
    } catch {
      /* ignore */
    }
  }
  memoryStore = JSON.parse(JSON.stringify(seedAssessments)) as BreachAssessment[];
  saveBreachStore(memoryStore);
  return memoryStore;
}

export function saveBreachStore(list: BreachAssessment[]): void {
  memoryStore = list;
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(BREACH_STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export const breachAssessments = seedAssessments;

export function getBreachAssessmentsByContractId(contractId: string) {
  return loadBreachStore()
    .filter((a) => a.contractId === contractId)
    .sort((a, b) => b.assessTime.localeCompare(a.assessTime));
}

export function getBreachAssessmentById(id: string) {
  return loadBreachStore().find((a) => a.id === id);
}

export function upsertBreachAssessment(record: BreachAssessment): void {
  const list = loadBreachStore();
  const idx = list.findIndex((a) => a.id === record.id);
  const normalized = normalizeRow(record);
  if (idx >= 0) list[idx] = normalized;
  else list.unshift(normalized);
  saveBreachStore([...list]);
}

export function summarizeBreachAssessments(items: BreachAssessment[]) {
  const unpaid = items.filter((i) => i.paymentStatus !== '已缴纳');
  return {
    count: items.length,
    amountYuan: items.reduce((sum, i) => sum + (i.amountYuan || 0), 0),
    unpaidAmountYuan: unpaid.reduce((sum, i) => sum + (i.amountYuan || 0), 0),
  };
}

export function formatBreachYuan(n: number) {
  return n.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export const breachTypeStyle: Record<BreachAssessmentType, string> = {
  管理: 'bg-violet-50 text-violet-700 border border-violet-200',
  进度: 'bg-sky-50 text-sky-700 border border-sky-200',
  质量: 'bg-amber-50 text-amber-700 border border-amber-200',
  安全: 'bg-red-50 text-red-700 border border-red-200',
};

/** @deprecated 使用 breachTypeStyle */
export const breachSourceStyle = breachTypeStyle;

export const breachPaymentStatusStyle: Record<BreachPaymentStatus, string> = {
  未缴纳: 'bg-amber-50 text-amber-700 border border-amber-200',
  已缴纳: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

export function getBreachContractContext(contractId: string) {
  return getContractDocumentById(contractId) || contractDocuments.find((c) => c.id === contractId);
}
