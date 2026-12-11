import { contractBusinessTypes } from './contractDocumentMocks';

export interface CommencementCheckConfigItem {
  id: string;
  content: string;
  /** 是否必须上传附件 */
  attachmentRequired: boolean;
  enabled: boolean;
  sortOrder: number;
}

export interface CommencementCheckTypeConfig {
  contractType: string;
  items: CommencementCheckConfigItem[];
  updater: string;
  updatedAt: string;
}

/** 开工检查配置 · 合同类型列表（零星工程置顶） */
export const commencementContractTypes = ['零星工程', ...contractBusinessTypes];

const STORAGE_KEY = 'pms_commencement_check_config_v2';

/** 图1 当前默认开工检查项 */
export const BASE_COMMENCEMENT_CHECK_ITEMS: Omit<CommencementCheckConfigItem, 'id' | 'sortOrder'>[] = [
  { content: '项目已立项', attachmentRequired: true, enabled: true },
  { content: '初步设计批复（含概算批复）', attachmentRequired: false, enabled: true },
  { content: '分包备案完成', attachmentRequired: false, enabled: true },
  { content: '施工合同签订', attachmentRequired: true, enabled: true },
  { content: '施工大临完成', attachmentRequired: false, enabled: true },
  { content: '临时用水用电方案完成', attachmentRequired: false, enabled: true },
  { content: '工程施工组织设计（方案）完成', attachmentRequired: true, enabled: true },
  { content: '标准化工地建设方案完成', attachmentRequired: false, enabled: true },
  { content: '规划许可证办理', attachmentRequired: false, enabled: true },
  { content: '施工许可证办理', attachmentRequired: false, enabled: true },
  { content: '工程质量报监', attachmentRequired: false, enabled: true },
  { content: '工程安全报监', attachmentRequired: true, enabled: true },
];

/** 各合同类型差异化演示子集（保证每个类型都有数据） */
const TYPE_ITEM_OVERRIDES: Record<string, { contents: string[]; requireAttach?: string[] }> = {
  零星工程: {
    contents: [
      '零星协议单已签发',
      '框架合同有效期内',
      '作业地点与协议单一致',
      '安全交底完成',
      '特种作业人员持证上岗',
      '临时用电方案确认',
      '施工机具进场验收',
      '现场隔离与警示到位',
    ],
    requireAttach: ['零星协议单已签发', '安全交底完成', '特种作业人员持证上岗'],
  },
  '工程项目类-施工': {
    contents: BASE_COMMENCEMENT_CHECK_ITEMS.map((i) => i.content),
    requireAttach: ['项目已立项', '施工合同签订', '工程施工组织设计（方案）完成', '工程安全报监'],
  },
  '工程项目类-安装': {
    contents: [
      '项目已立项',
      '施工合同签订',
      '设备到货验收完成',
      '临时用水用电方案完成',
      '工程施工组织设计（方案）完成',
      '安装专项方案审批',
      '安全技术交底完成',
      '工程质量报监',
      '工程安全报监',
    ],
    requireAttach: ['施工合同签订', '设备到货验收完成', '安装专项方案审批'],
  },
  '工程项目类-设备': {
    contents: [
      '项目已立项',
      '采购合同签订',
      '设备技术协议确认',
      '出厂验收完成',
      '到货验收完成',
      '开箱检查记录完整',
      '安装调试方案完成',
      '安全交底完成',
    ],
    requireAttach: ['采购合同签订', '出厂验收完成', '到货验收完成'],
  },
  '工程项目类-监理': {
    contents: [
      '项目已立项',
      '监理合同签订',
      '监理规划编制完成',
      '监理细则审批',
      '项目监理机构组建',
      '旁站方案确认',
      '安全监理交底完成',
    ],
    requireAttach: ['监理合同签订', '监理规划编制完成'],
  },
  '工程项目类-设计': {
    contents: [
      '项目已立项',
      '设计合同签订',
      '设计输入资料齐全',
      '初步设计完成',
      '施工图设计完成',
      '设计交底完成',
      '设计变更流程确认',
    ],
    requireAttach: ['设计合同签订', '施工图设计完成'],
  },
  '工程项目类-服务': {
    contents: [
      '项目已立项',
      '服务合同签订',
      '服务范围确认',
      '人员进场备案',
      '服务方案审批',
      '安全协议签署',
      '保密协议签署',
    ],
    requireAttach: ['服务合同签订', '安全协议签署'],
  },
  '工程项目类-总承包': {
    contents: [
      '项目已立项',
      '初步设计批复（含概算批复）',
      '总承包合同签订',
      '分包备案完成',
      '施工大临完成',
      '临时用水用电方案完成',
      '工程施工组织设计（方案）完成',
      '规划许可证办理',
      '施工许可证办理',
      '工程质量报监',
      '工程安全报监',
    ],
    requireAttach: ['总承包合同签订', '工程施工组织设计（方案）完成', '施工许可证办理'],
  },
  '工程项目类-系统集成': {
    contents: [
      '项目已立项',
      '集成合同签订',
      '接口规范确认',
      '软硬件到货验收',
      '联调方案完成',
      '网络安全方案审批',
      '上线切换方案确认',
      '安全交底完成',
    ],
    requireAttach: ['集成合同签订', '联调方案完成', '网络安全方案审批'],
  },
  '工程项目类-其他': {
    contents: [
      '项目已立项',
      '合同签订',
      '实施方案确认',
      '人员进场备案',
      '安全协议签署',
      '开工条件自查完成',
    ],
    requireAttach: ['合同签订', '安全协议签署'],
  },
};

function buildItemsForType(contractType: string, typeIdx = 0): CommencementCheckConfigItem[] {
  const override = TYPE_ITEM_OVERRIDES[contractType];
  const contents = override?.contents || BASE_COMMENCEMENT_CHECK_ITEMS.map((i) => i.content);
  const requireSet = new Set(
    override?.requireAttach ||
      BASE_COMMENCEMENT_CHECK_ITEMS.filter((i) => i.attachmentRequired).map((i) => i.content),
  );
  return contents.map((content, idx) => ({
    id: `cci-t${typeIdx}-${String(idx + 1).padStart(3, '0')}`,
    content,
    attachmentRequired: requireSet.has(content),
    enabled: true,
    sortOrder: idx + 1,
  }));
}

function buildSeedConfigs(): CommencementCheckTypeConfig[] {
  const now = '2026-03-20 10:00:00';
  return commencementContractTypes.map((contractType, i) => ({
    contractType,
    items: buildItemsForType(contractType, i),
    updater: '系统管理员',
    updatedAt:
      i === 0
        ? now
        : `2026-03-${String(10 + (i % 18)).padStart(2, '0')} ${String(9 + (i % 8)).padStart(2, '0')}:30:00`,
  }));
}

function loadConfigs(): CommencementCheckTypeConfig[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CommencementCheckTypeConfig[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        // 补齐缺失的合同类型，保证每个分区有数据
        const map = new Map(parsed.map((c) => [c.contractType, c]));
        commencementContractTypes.forEach((t, idx) => {
          if (!map.has(t)) {
            map.set(t, {
              contractType: t,
              items: buildItemsForType(t, idx),
              updater: '系统管理员',
              updatedAt: '2026-03-20 10:00:00',
            });
          }
        });
        return commencementContractTypes.map((t) => map.get(t)!);
      }
    }
  } catch {
    /* ignore */
  }
  const seed = buildSeedConfigs();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

function saveAll(configs: CommencementCheckTypeConfig[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
}

export function getCommencementCheckConfigs(): CommencementCheckTypeConfig[] {
  return loadConfigs();
}

export function getCheckItemsByContractType(contractType: string): CommencementCheckConfigItem[] {
  const cfg = loadConfigs().find((c) => c.contractType === contractType);
  return (cfg?.items || []).filter((i) => i.enabled).sort((a, b) => a.sortOrder - b.sortOrder);
}

export function saveCommencementCheckTypeConfig(
  next: CommencementCheckTypeConfig,
): CommencementCheckTypeConfig[] {
  return saveCommencementCheckForTypes([next.contractType], next.items, next.updater || '管理员');
}

/** 一次将同一套检查项保存到多个合同类型 */
export function saveCommencementCheckForTypes(
  contractTypes: string[],
  items: CommencementCheckConfigItem[],
  updater = '管理员',
): CommencementCheckTypeConfig[] {
  const list = loadConfigs();
  const updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const normalized = items
    .map((item, i) => ({
      ...item,
      content: item.content.trim(),
      sortOrder: i + 1,
    }))
    .filter((item) => item.content);

  const stamp = Date.now().toString(36).slice(-4);
  contractTypes.forEach((contractType, typeIdx) => {
    const stamped: CommencementCheckTypeConfig = {
      contractType,
      items: normalized.map((item, i) => ({
        ...item,
        id: `cci-t${typeIdx}-${String(i + 1).padStart(3, '0')}-${stamp}`,
        sortOrder: i + 1,
      })),
      updater,
      updatedAt,
    };
    const idx = list.findIndex((c) => c.contractType === contractType);
    if (idx >= 0) list[idx] = stamped;
    else list.push(stamped);
  });
  saveAll(list);
  return list;
}

export function createEmptyCheckItem(sortOrder: number): CommencementCheckConfigItem {
  return {
    id: `cci-new-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    content: '',
    attachmentRequired: false,
    enabled: true,
    sortOrder,
  };
}

export function getContractTypeStats(configs: CommencementCheckTypeConfig[]) {
  return configs.map((c) => ({
    contractType: c.contractType,
    total: c.items.length,
    enabled: c.items.filter((i) => i.enabled).length,
    requireAttach: c.items.filter((i) => i.enabled && i.attachmentRequired).length,
  }));
}
