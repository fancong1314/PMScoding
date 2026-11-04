/** 系统配置 · 考核事项（考核制度）管理 */

export type AssessmentItemType = '进度' | '质量' | '安全' | '管理' | '其他';

export interface AssessmentItem {
  id: string;
  /** 制度编号（自动生成） */
  code: string;
  /** 考核制度简称（≤50字） */
  shortName: string;
  assessmentType: AssessmentItemType;
  /** 考核金额（元） */
  amountYuan: number;
  department: string;
  /** 制度详情 */
  detail: string;
  updater: string;
  updatedAt: string;
}

export const assessmentItemTypes: AssessmentItemType[] = ['进度', '质量', '安全', '管理', '其他'];

export const assessmentItemDepartments = [
  '工程管理部',
  '安全环保部',
  '质量部',
  '制造部',
  '炼铁事业部',
  '炼钢事业部',
  '轧钢事业部',
  '能源环保部',
  '基建部',
  '信息部',
];

export const assessmentTypeStyle: Record<AssessmentItemType, string> = {
  进度: 'bg-sky-50 text-sky-700 border border-sky-200',
  质量: 'bg-amber-50 text-amber-700 border border-amber-200',
  安全: 'bg-red-50 text-red-700 border border-red-200',
  管理: 'bg-violet-50 text-violet-700 border border-violet-200',
  其他: 'bg-slate-50 text-slate-600 border border-slate-200',
};

export const ASSESSMENT_ITEM_STORAGE_KEY = 'pms_assessment_item_v1';

const seed: AssessmentItem[] = [
  {
    id: 'ai-001',
    code: 'KHZD-2026-0001',
    shortName: '关键节点延误考核',
    assessmentType: '进度',
    amountYuan: 20000,
    department: '工程管理部',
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
    department: '工程管理部',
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
    department: '质量部',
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
    department: '质量部',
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
    department: '安全环保部',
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
    department: '安全环保部',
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
    department: '工程管理部',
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
    department: '制造部',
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
    department: '基建部',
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
    department: '炼铁事业部',
    detail: '交叉施工配合协调不到位，影响其他标段正常推进的，按次考核。',
    updater: '管理员',
    updatedAt: '2026-03-10 11:00:00',
  },
];

let memoryStore: AssessmentItem[] | null = null;

function nowStr() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:00`;
}

export function loadAssessmentItems(): AssessmentItem[] {
  if (memoryStore) return memoryStore;
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(ASSESSMENT_ITEM_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AssessmentItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          memoryStore = parsed;
          return memoryStore;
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

export function createEmptyAssessmentItem(): AssessmentItem {
  return {
    id: '',
    code: generateAssessmentItemCode(),
    shortName: '',
    assessmentType: '管理',
    amountYuan: 0,
    department: assessmentItemDepartments[0],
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
    department: item.department.trim(),
    amountYuan: Number(item.amountYuan) || 0,
    updater: item.updater || '管理员',
    updatedAt: nowStr(),
  };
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

/** 合同考核约定快照（从制度库多选带入） */
export interface ContractAssessmentAgreement {
  id: string;
  code: string;
  shortName: string;
  assessmentType: AssessmentItemType;
  amountYuan: number;
  department: string;
  detail: string;
}

export function toContractAssessmentAgreement(item: AssessmentItem): ContractAssessmentAgreement {
  return {
    id: item.id,
    code: item.code,
    shortName: item.shortName,
    assessmentType: item.assessmentType,
    amountYuan: item.amountYuan,
    department: item.department,
    detail: item.detail,
  };
}

/** 模糊匹配：简称 / 类型 / 详情 */
export function filterAssessmentItems(
  items: AssessmentItem[],
  keyword: string,
  typeFilter?: AssessmentItemType | '',
): AssessmentItem[] {
  const kw = keyword.trim();
  return items.filter((i) => {
    if (typeFilter && i.assessmentType !== typeFilter) return false;
    if (!kw) return true;
    return (
      i.shortName.includes(kw) ||
      i.assessmentType.includes(kw) ||
      i.detail.includes(kw) ||
      i.code.includes(kw) ||
      i.department.includes(kw)
    );
  });
}
