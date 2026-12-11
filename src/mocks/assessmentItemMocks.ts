/** 系统配置 · 考核事项管理 */

export type AssessmentItemType = '进度' | '质量' | '安全' | '管理' | '其他';

export interface AssessmentItem {
  id: string;
  /** 编号（自动生成） */
  code: string;
  /** 考核事项（≤50字） */
  shortName: string;
  assessmentType: AssessmentItemType;
  /** 考核金额（元） */
  amountYuan: number;
  /** 适用合同类型（多选） */
  contractTypes: string[];
  /** 考核事项详情 */
  detail: string;
  updater: string;
  updatedAt: string;
}

export const assessmentItemTypes: AssessmentItemType[] = ['进度', '质量', '安全', '管理', '其他'];

/** 合同类型列表（零星工程置顶；其余与合同资料字典一致） */
export const assessmentContractTypeOptions = [
  '零星工程',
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

export const assessmentTypeStyle: Record<AssessmentItemType, string> = {
  进度: 'bg-sky-50 text-sky-700 border border-sky-200',
  质量: 'bg-amber-50 text-amber-700 border border-amber-200',
  安全: 'bg-red-50 text-red-700 border border-red-200',
  管理: 'bg-violet-50 text-violet-700 border border-violet-200',
  其他: 'bg-slate-50 text-slate-600 border border-slate-200',
};

export const ASSESSMENT_ITEM_STORAGE_KEY = 'pms_assessment_item_v3';

/** ALL 不含「零星工程」，避免工程项目类事项被误绑到零星分区 */
const ALL = assessmentContractTypeOptions.filter((t) => t !== '零星工程');
const 施工系 = ['工程项目类-施工', '工程项目类-总承包', '工程项目类-安装'];
const 设备系 = ['工程项目类-设备', '工程项目类-系统集成'];
const 服务系 = ['工程项目类-监理', '工程项目类-设计', '工程项目类-服务', '工程项目类-其他'];
const 零星 = ['零星工程'];

const seed: AssessmentItem[] = [
  {
    id: 'ai-lx-001',
    code: 'KHZD-2026-0101',
    shortName: '零星作业超期未完工考核',
    assessmentType: '进度',
    amountYuan: 3000,
    contractTypes: [...零星],
    detail: '零星协议单约定工期届满仍未完工，经核实属承包方原因的，按次考核。',
    updater: '管理员',
    updatedAt: '2026-03-15 09:00:00',
  },
  {
    id: 'ai-lx-002',
    code: 'KHZD-2026-0102',
    shortName: '零星工程质量返工考核',
    assessmentType: '质量',
    amountYuan: 5000,
    contractTypes: [...零星],
    detail: '零星施工质量不合格需返工，且影响生产区域正常运行的，按次考核。',
    updater: '管理员',
    updatedAt: '2026-03-15 09:20:00',
  },
  {
    id: 'ai-lx-003',
    code: 'KHZD-2026-0103',
    shortName: '零星作业违章考核',
    assessmentType: '安全',
    amountYuan: 4000,
    contractTypes: [...零星],
    detail: '零星作业未办理手续、无监护或违章动火等，按次考核责任单位。',
    updater: '管理员',
    updatedAt: '2026-03-15 09:40:00',
  },
  {
    id: 'ai-lx-004',
    code: 'KHZD-2026-0104',
    shortName: '零星用工台账缺失考核',
    assessmentType: '管理',
    amountYuan: 2000,
    contractTypes: [...零星],
    detail: '零星用工未按要求登记工种、工时或结算台账缺失，影响核销的，予以考核。',
    updater: '管理员',
    updatedAt: '2026-03-15 10:00:00',
  },
  {
    id: 'ai-lx-005',
    code: 'KHZD-2026-0105',
    shortName: '零星现场清理不到位考核',
    assessmentType: '其他',
    amountYuan: 1500,
    contractTypes: [...零星],
    detail: '零星作业结束后现场未清理、物料未清退影响生产通道的，按次考核。',
    updater: '管理员',
    updatedAt: '2026-03-15 10:20:00',
  },
  {
    id: 'ai-lx-006',
    code: 'KHZD-2026-0106',
    shortName: '零星协议单超范围施工考核',
    assessmentType: '管理',
    amountYuan: 3500,
    contractTypes: [...零星],
    detail: '未经批准超出协议单约定范围或作业地点施工的，按次考核。',
    updater: '管理员',
    updatedAt: '2026-03-15 10:40:00',
  },
  {
    id: 'ai-001',
    code: 'KHZD-2026-0001',
    shortName: '关键节点延误考核',
    assessmentType: '进度',
    amountYuan: 20000,
    contractTypes: [...施工系, '工程项目类-系统集成'],
    detail: '关键节点延误超过合同约定宽限期的，按次考核；累计延误超7个日历日加重考核。',
    updater: '管理员',
    updatedAt: '2026-03-01 09:00:00',
  },
  {
    id: 'ai-002',
    code: 'KHZD-2026-0002',
    shortName: '周报节点未兑现考核',
    assessmentType: '进度',
    amountYuan: 8000,
    contractTypes: [...施工系, ...服务系],
    detail: '周报承诺节点未兑现，经核实属实的，按次予以考核。',
    updater: '管理员',
    updatedAt: '2026-03-02 10:20:00',
  },
  {
    id: 'ai-003',
    code: 'KHZD-2026-0003',
    shortName: '检验批不合格考核',
    assessmentType: '质量',
    amountYuan: 15000,
    contractTypes: [...施工系, ...设备系],
    detail: '检验批抽检不合格且整改超期未闭环的，按批次考核责任单位。',
    updater: '管理员',
    updatedAt: '2026-03-03 11:10:00',
  },
  {
    id: 'ai-004',
    code: 'KHZD-2026-0004',
    shortName: '隐蔽工程验收缺失考核',
    assessmentType: '质量',
    amountYuan: 30000,
    contractTypes: ['工程项目类-施工', '工程项目类-总承包', '工程项目类-安装'],
    detail: '隐蔽工程未按规定组织验收或记录缺失，复验发现问题的，予以考核。',
    updater: '管理员',
    updatedAt: '2026-03-04 14:00:00',
  },
  {
    id: 'ai-005',
    code: 'KHZD-2026-0005',
    shortName: '高处作业违规考核',
    assessmentType: '安全',
    amountYuan: 12000,
    contractTypes: [...施工系, '工程项目类-设备'],
    detail: '高处作业未按规定佩戴防护、临边防护缺失等现场违章，按次考核。',
    updater: '管理员',
    updatedAt: '2026-03-05 15:30:00',
  },
  {
    id: 'ai-006',
    code: 'KHZD-2026-0006',
    shortName: '特种作业证件过期考核',
    assessmentType: '安全',
    amountYuan: 25000,
    contractTypes: [...施工系, ...设备系, '工程项目类-其他'],
    detail: '特种作业人员证件过期仍上岗作业的，立即清退并考核责任单位。',
    updater: '管理员',
    updatedAt: '2026-03-06 09:40:00',
  },
  {
    id: 'ai-007',
    code: 'KHZD-2026-0007',
    shortName: '项目管理责任制缺失考核',
    assessmentType: '管理',
    amountYuan: 10000,
    contractTypes: [...ALL],
    detail: '未按合同落实项目管理责任制、现场管理混乱影响履约的，予以考核。',
    updater: '管理员',
    updatedAt: '2026-03-07 16:00:00',
  },
  {
    id: 'ai-008',
    code: 'KHZD-2026-0008',
    shortName: '资料报送滞后考核',
    assessmentType: '管理',
    amountYuan: 5000,
    contractTypes: [...服务系, '工程项目类-施工', '工程项目类-总承包'],
    detail: '关键管理资料报送滞后影响过程管控的，按次考核。',
    updater: '管理员',
    updatedAt: '2026-03-08 10:00:00',
  },
  {
    id: 'ai-009',
    code: 'KHZD-2026-0009',
    shortName: '文明施工不达标考核',
    assessmentType: '其他',
    amountYuan: 6000,
    contractTypes: [...施工系, '工程项目类-其他'],
    detail: '现场文明施工不达标、扬尘或物料堆放混乱经整改仍不到位的，予以考核。',
    updater: '管理员',
    updatedAt: '2026-03-09 13:20:00',
  },
  {
    id: 'ai-010',
    code: 'KHZD-2026-0010',
    shortName: '配合协调不到位考核',
    assessmentType: '其他',
    amountYuan: 8000,
    contractTypes: [...ALL],
    detail: '交叉施工配合协调不到位，影响其他标段正常推进的，按次考核。',
    updater: '管理员',
    updatedAt: '2026-03-10 11:00:00',
  },
  {
    id: 'ai-011',
    code: 'KHZD-2026-0011',
    shortName: '设计成果滞后考核',
    assessmentType: '进度',
    amountYuan: 18000,
    contractTypes: ['工程项目类-设计', '工程项目类-总承包', '工程项目类-服务'],
    detail: '设计图纸或变更文件滞后交付，影响现场施工组织的，按次考核。',
    updater: '管理员',
    updatedAt: '2026-03-11 09:30:00',
  },
  {
    id: 'ai-012',
    code: 'KHZD-2026-0012',
    shortName: '监理旁站缺失考核',
    assessmentType: '管理',
    amountYuan: 9000,
    contractTypes: ['工程项目类-监理', '工程项目类-服务'],
    detail: '关键工序未按规定旁站或监理日志缺失，按次予以考核。',
    updater: '管理员',
    updatedAt: '2026-03-12 10:00:00',
  },
];

let memoryStore: AssessmentItem[] | null = null;

function nowStr() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:00`;
}

function normalizeItem(raw: Partial<AssessmentItem> & { department?: string }): AssessmentItem | null {
  if (!raw || !raw.id) return null;
  const contractTypes = Array.isArray(raw.contractTypes)
    ? raw.contractTypes.filter(Boolean)
    : assessmentContractTypeOptions.slice(0, 1);
  return {
    id: raw.id,
    code: raw.code || '',
    shortName: raw.shortName || '',
    assessmentType: (raw.assessmentType as AssessmentItemType) || '管理',
    amountYuan: Number(raw.amountYuan) || 0,
    contractTypes: contractTypes.length > 0 ? contractTypes : assessmentContractTypeOptions.slice(0, 1),
    detail: raw.detail || '',
    updater: raw.updater || '管理员',
    updatedAt: raw.updatedAt || '',
  };
}

export function loadAssessmentItems(): AssessmentItem[] {
  if (memoryStore) return memoryStore;
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(ASSESSMENT_ITEM_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const normalized = parsed
            .map((p) => normalizeItem(p as Partial<AssessmentItem>))
            .filter(Boolean) as AssessmentItem[];
          if (normalized.length > 0) {
            memoryStore = normalized;
            return memoryStore;
          }
        }
      }
    } catch {
      /* ignore */
    }
  }
  memoryStore = JSON.parse(JSON.stringify(seed)) as AssessmentItem[];
  saveAssessmentItems(memoryStore);
  return memoryStore;
}

export function saveAssessmentItems(list: AssessmentItem[]): void {
  memoryStore = list;
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(ASSESSMENT_ITEM_STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function getAssessmentItems(): AssessmentItem[] {
  return [...loadAssessmentItems()].sort((a, b) => b.code.localeCompare(a.code));
}

export function getAssessmentItemsByContractType(contractType: string): AssessmentItem[] {
  if (!contractType) return getAssessmentItems();
  return getAssessmentItems().filter((i) => i.contractTypes.includes(contractType));
}

export function countAssessmentItemsByContractType(): Record<string, number> {
  const map: Record<string, number> = {};
  assessmentContractTypeOptions.forEach((t) => {
    map[t] = 0;
  });
  loadAssessmentItems().forEach((i) => {
    i.contractTypes.forEach((t) => {
      map[t] = (map[t] || 0) + 1;
    });
  });
  return map;
}

export function getAssessmentItemById(id: string): AssessmentItem | undefined {
  return loadAssessmentItems().find((i) => i.id === id);
}

export function generateAssessmentItemCode(list?: AssessmentItem[]): string {
  const year = new Date().getFullYear();
  const source = list || loadAssessmentItems();
  let max = 0;
  source.forEach((i) => {
    const m = i.code.match(/KHZD-(\d{4})-(\d+)/);
    if (m && Number(m[1]) === year) max = Math.max(max, Number(m[2]));
  });
  return `KHZD-${year}-${String(max + 1).padStart(4, '0')}`;
}

export function createEmptyAssessmentItem(defaultContractType?: string): AssessmentItem {
  return {
    id: '',
    code: generateAssessmentItemCode(),
    shortName: '',
    assessmentType: '管理',
    amountYuan: 0,
    contractTypes: defaultContractType
      ? [defaultContractType]
      : assessmentContractTypeOptions.slice(0, 1),
    detail: '',
    updater: '管理员',
    updatedAt: '',
  };
}

export function upsertAssessmentItem(item: AssessmentItem): AssessmentItem {
  const list = loadAssessmentItems();
  const normalized: AssessmentItem = {
    ...item,
    shortName: item.shortName.trim().slice(0, 50),
    detail: item.detail.trim(),
    contractTypes: [...new Set((item.contractTypes || []).filter(Boolean))],
    amountYuan: Number(item.amountYuan) || 0,
    updater: item.updater || '管理员',
    updatedAt: nowStr(),
  };
  if (normalized.contractTypes.length === 0) {
    normalized.contractTypes = assessmentContractTypeOptions.slice(0, 1);
  }
  if (!normalized.id) {
    normalized.id = `ai-${Date.now().toString(36)}`;
    if (!normalized.code) normalized.code = generateAssessmentItemCode(list);
    list.unshift(normalized);
  } else {
    const idx = list.findIndex((i) => i.id === normalized.id);
    if (idx >= 0) list[idx] = normalized;
    else list.unshift(normalized);
  }
  saveAssessmentItems([...list]);
  return normalized;
}

export function deleteAssessmentItem(id: string): void {
  const list = loadAssessmentItems().filter((i) => i.id !== id);
  saveAssessmentItems(list);
}

export function formatAssessmentAmount(n: number) {
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** 合同考核约定快照（从考核事项库带入） */
export interface ContractAssessmentAgreement {
  id: string;
  code: string;
  shortName: string;
  assessmentType: AssessmentItemType;
  amountYuan: number;
  detail: string;
  /** 适用合同类型（快照） */
  contractTypes: string[];
}

export function formatAssessmentContractTypes(types?: string[]) {
  if (!types || types.length === 0) return '—';
  return types.map((t) => t.replace(/^工程项目类-/, '')).join('、');
}

export function toContractAssessmentAgreement(item: AssessmentItem): ContractAssessmentAgreement {
  return {
    id: item.id,
    code: item.code,
    shortName: item.shortName,
    assessmentType: item.assessmentType,
    amountYuan: item.amountYuan,
    detail: item.detail,
    contractTypes: [...(item.contractTypes || [])],
  };
}

export function agreementsForContractType(contractType: string): ContractAssessmentAgreement[] {
  return getAssessmentItemsByContractType(contractType).map(toContractAssessmentAgreement);
}

/** 详情/编辑回显：补齐合同类型等快照字段 */
export function hydrateContractAssessmentAgreements(
  rows?: Array<Partial<ContractAssessmentAgreement> & { id: string }> | null,
): ContractAssessmentAgreement[] {
  return (rows || []).map((r) => {
    const fromLib = getAssessmentItemById(r.id);
    return {
      id: r.id,
      code: r.code || fromLib?.code || '',
      shortName: r.shortName || fromLib?.shortName || '',
      assessmentType: (r.assessmentType as AssessmentItemType) || fromLib?.assessmentType || '管理',
      amountYuan: Number(r.amountYuan ?? fromLib?.amountYuan) || 0,
      detail: r.detail || fromLib?.detail || '',
      contractTypes:
        Array.isArray(r.contractTypes) && r.contractTypes.length > 0
          ? [...r.contractTypes]
          : [...(fromLib?.contractTypes || [])],
    };
  });
}

/** 模糊匹配：事项 / 类型 / 详情 / 编号；可按合同类型过滤 */
export function filterAssessmentItems(
  items: AssessmentItem[],
  keyword: string,
  typeFilter?: AssessmentItemType | '',
  contractType?: string,
): AssessmentItem[] {
  const kw = keyword.trim();
  return items.filter((i) => {
    if (contractType && !i.contractTypes.includes(contractType)) return false;
    if (typeFilter && i.assessmentType !== typeFilter) return false;
    if (!kw) return true;
    return (
      i.shortName.includes(kw) ||
      i.assessmentType.includes(kw) ||
      i.detail.includes(kw) ||
      i.code.includes(kw) ||
      i.contractTypes.some((t) => t.includes(kw))
    );
  });
}
