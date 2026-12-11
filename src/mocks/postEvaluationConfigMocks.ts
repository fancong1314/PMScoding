import { PROF_EVAL_ITEM_NAMES } from '@/mocks/postEvaluationMocks';

/** 后评价时间单位 */
export type PostEvalTimeUnit = '天' | '工作日';

export interface PostEvalTimeRule {
  key: 'startAfterComplete' | 'selfAfterStart' | 'profAfterSelf' | 'compAfterProf';
  label: string;
  trigger: string;
  value: number;
  unit: PostEvalTimeUnit;
}

export interface PostEvalProfDeptRow {
  id: string;
  evalItem: string;
  /** 是否需要评价 */
  needEval: '是' | '否';
  evalDept: string;
  notifyPerson: string;
  evaluator: string;
  /** 系统内置专评项：名称只读；自定义项可改名、可删除 */
  builtin?: boolean;
}

export interface PostEvalTypePair {
  major: PostEvalMajorType;
  minor: string;
}

/** 项目大类 → 项目类型 */
export const POST_EVAL_MAJOR_TYPES = ['新建', '技改', '营缮', '零固'] as const;
export type PostEvalMajorType = (typeof POST_EVAL_MAJOR_TYPES)[number];

export const POST_EVAL_MINOR_BY_MAJOR: Record<PostEvalMajorType, string[]> = {
  新建: ['消防安全', '环保工程', '土建工程', '信息化', '智能化'],
  技改: ['安全环保', '装备升级', '节能降耗', '品种质量'],
  营缮: ['设施维修', '设备营缮'],
  零固: ['设备更新', '信息化建设'],
};

/** 评价部门候选 */
export const POST_EVAL_DEPT_OPTIONS = [
  '环保部',
  '安全部',
  '消防保卫部',
  '能源部',
  '信息中心',
  '自动化部',
  '人力资源部',
  '财务部',
  '工程管理部',
  '总师室',
  '投资部',
] as const;

const DEFAULT_DEPT_BY_ITEM: Record<string, string> = {
  环保: '环保部',
  安全: '安全部',
  消防: '消防保卫部',
  节能: '能源部',
  信息化: '信息中心',
  定员增减: '人力资源部',
  财务效益: '财务部',
  工程管理: '工程管理部',
};

const DEFAULT_PERSON_BY_ITEM: Record<string, string> = {
  环保: '李卫东',
  安全: '吴国栋',
  消防: '马建国',
  节能: '黄明达',
  信息化: '赵永刚',
  定员增减: '冯志伟',
  财务效益: '钱志宏',
  工程管理: '郑国梁',
};

/** v4：评价项支持是否需要评价、自定义增删 */
const TIME_STORAGE_KEY = 'pms_post_eval_time_config_v4';
const DEPT_STORAGE_KEY = 'pms_post_eval_prof_dept_config_v4';

export const defaultPostEvalTimeRules: PostEvalTimeRule[] = [
  { key: 'startAfterComplete', label: '后评价开始日期', trigger: '项目竣工后', value: 365, unit: '天' },
  { key: 'selfAfterStart', label: '自评截至日期', trigger: '后评价开始后', value: 25, unit: '天' },
  { key: 'profAfterSelf', label: '专评截至日期', trigger: '自评通过后', value: 15, unit: '工作日' },
  { key: 'compAfterProf', label: '综评截至日期', trigger: '专评通过后', value: 25, unit: '天' },
];

export function typeKey(major: string, minor: string) {
  return `${major}::${minor}`;
}

export function parseTypeKey(key: string): PostEvalTypePair | null {
  const idx = key.indexOf('::');
  if (idx <= 0) return null;
  const major = key.slice(0, idx) as PostEvalMajorType;
  const minor = key.slice(idx + 2);
  if (!POST_EVAL_MAJOR_TYPES.includes(major)) return null;
  if (!POST_EVAL_MINOR_BY_MAJOR[major]?.includes(minor)) return null;
  return { major, minor };
}

export function listAllTypePairs(): PostEvalTypePair[] {
  const list: PostEvalTypePair[] = [];
  for (const major of POST_EVAL_MAJOR_TYPES) {
    for (const minor of POST_EVAL_MINOR_BY_MAJOR[major]) {
      list.push({ major, minor });
    }
  }
  return list;
}

function buildDefaultRows(): PostEvalProfDeptRow[] {
  const builtin = PROF_EVAL_ITEM_NAMES.map((evalItem) => ({
    id: `builtin-${evalItem}`,
    evalItem,
    needEval: '是' as const,
    evalDept: DEFAULT_DEPT_BY_ITEM[evalItem] || '工程管理部',
    notifyPerson: DEFAULT_PERSON_BY_ITEM[evalItem] || '李卫东',
    evaluator: DEFAULT_PERSON_BY_ITEM[evalItem] || '李卫东',
    builtin: true,
  }));
  // 演示：额外自定义评价项（覆盖需要/不需要）
  const extras: PostEvalProfDeptRow[] = [
    {
      id: 'custom-quality',
      evalItem: '质量专项',
      needEval: '是',
      evalDept: '工程管理部',
      notifyPerson: '郑国梁',
      evaluator: '郑国梁',
      builtin: false,
    },
    {
      id: 'custom-temp',
      evalItem: '临时观摩项',
      needEval: '否',
      evalDept: '总师室',
      notifyPerson: '赵明辉',
      evaluator: '赵明辉',
      builtin: false,
    },
  ];
  return [...builtin, ...extras];
}

function normalizeDeptRows(rows: Partial<PostEvalProfDeptRow>[]): PostEvalProfDeptRow[] {
  return rows.map((r, i) => {
    const evalItem = (r.evalItem || `评价项${i + 1}`).trim() || `评价项${i + 1}`;
    const builtin =
      typeof r.builtin === 'boolean'
        ? r.builtin
        : (PROF_EVAL_ITEM_NAMES as readonly string[]).includes(evalItem);
    return {
      id: r.id || `${builtin ? 'builtin' : 'custom'}-${evalItem}-${i}`,
      evalItem,
      needEval: r.needEval === '否' ? '否' : '是',
      evalDept: r.evalDept || '工程管理部',
      notifyPerson: r.notifyPerson || '',
      evaluator: r.evaluator || '',
      builtin,
    };
  });
}

function cloneRules(rules: PostEvalTimeRule[]): PostEvalTimeRule[] {
  return rules.map((r) => ({ ...r }));
}

function cloneRows(rows: PostEvalProfDeptRow[]): PostEvalProfDeptRow[] {
  return normalizeDeptRows(rows);
}

export function createEmptyPostEvalDeptRow(seq = 1): PostEvalProfDeptRow {
  const stamp = Date.now();
  return {
    id: `custom-${stamp}`,
    evalItem: `自定义评价项${seq}`,
    needEval: '是',
    evalDept: '工程管理部',
    notifyPerson: '',
    evaluator: '',
    builtin: false,
  };
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

function tweakRowsForPair(major: PostEvalMajorType, minor: string, rows: PostEvalProfDeptRow[]) {
  if (major === '新建' && minor === '消防安全') {
    rows.forEach((r) => {
      if (r.evalItem === '消防') {
        r.evalDept = '消防保卫部';
        r.notifyPerson = '马建国';
        r.evaluator = '马建国';
      }
      if (r.evalItem === '安全') {
        r.evalDept = '安全部';
        r.notifyPerson = '吴国栋';
        r.evaluator = '吴国栋';
      }
    });
  }
  if (major === '技改' && minor === '安全环保') {
    rows.forEach((r) => {
      if (r.evalItem === '环保') {
        r.evalDept = '环保部';
        r.notifyPerson = '李卫东';
        r.evaluator = '李卫东';
      }
    });
  }
}

function buildDeptSeed(): Record<string, PostEvalProfDeptRow[]> {
  const seed: Record<string, PostEvalProfDeptRow[]> = {};
  for (const { major, minor } of listAllTypePairs()) {
    const rows = buildDefaultRows();
    tweakRowsForPair(major, minor, rows);
    seed[typeKey(major, minor)] = rows;
  }
  return seed;
}

function buildTimeSeed(): Record<string, PostEvalTimeRule[]> {
  const seed: Record<string, PostEvalTimeRule[]> = {};
  for (const { major, minor } of listAllTypePairs()) {
    const rules = cloneRules(defaultPostEvalTimeRules);
    // 演示差异：技改类自评周期略短
    if (major === '技改') {
      const self = rules.find((r) => r.key === 'selfAfterStart');
      if (self) self.value = 20;
    }
    if (major === '新建' && minor === '消防安全') {
      const start = rules.find((r) => r.key === 'startAfterComplete');
      if (start) start.value = 300;
    }
    seed[typeKey(major, minor)] = rules;
  }
  return seed;
}

export function ensurePostEvalConfigSeed() {
  const time = loadJson<Record<string, PostEvalTimeRule[]> | null>(TIME_STORAGE_KEY, null);
  if (!time || Object.keys(time).length === 0) {
    saveJson(TIME_STORAGE_KEY, buildTimeSeed());
  }
  const dept = loadJson<Record<string, PostEvalProfDeptRow[]> | null>(DEPT_STORAGE_KEY, null);
  if (!dept || Object.keys(dept).length === 0) {
    saveJson(DEPT_STORAGE_KEY, buildDeptSeed());
  }
}

export function getPostEvalTimeRules(major: string, minor: string): PostEvalTimeRule[] {
  ensurePostEvalConfigSeed();
  const all = loadJson<Record<string, PostEvalTimeRule[]>>(TIME_STORAGE_KEY, buildTimeSeed());
  const key = typeKey(major, minor);
  if (all[key]?.length) {
    return all[key].map((r, i) => ({
      ...defaultPostEvalTimeRules[i],
      ...r,
      key: defaultPostEvalTimeRules[i].key,
      label: defaultPostEvalTimeRules[i].label,
      trigger: defaultPostEvalTimeRules[i].trigger,
    }));
  }
  return cloneRules(defaultPostEvalTimeRules);
}

/** 批量保存时间配置到多个 大类+类型 */
export function savePostEvalTimeRulesForPairs(pairs: PostEvalTypePair[], rules: PostEvalTimeRule[]) {
  ensurePostEvalConfigSeed();
  const all = loadJson<Record<string, PostEvalTimeRule[]>>(TIME_STORAGE_KEY, buildTimeSeed());
  const cloned = cloneRules(rules);
  for (const { major, minor } of pairs) {
    all[typeKey(major, minor)] = cloneRules(cloned);
  }
  saveJson(TIME_STORAGE_KEY, all);
}

export function getPostEvalProfDeptRows(major: string, minor: string): PostEvalProfDeptRow[] {
  ensurePostEvalConfigSeed();
  const all = loadJson<Record<string, PostEvalProfDeptRow[]>>(DEPT_STORAGE_KEY, buildDeptSeed());
  const key = typeKey(major, minor);
  const defaults = buildDefaultRows();
  const saved = all[key]?.length ? all[key] : defaults;
  return normalizeDeptRows(saved);
}

/** 批量保存专评部门配置到多个 大类+类型 */
export function savePostEvalProfDeptRowsForPairs(pairs: PostEvalTypePair[], rows: PostEvalProfDeptRow[]) {
  ensurePostEvalConfigSeed();
  const all = loadJson<Record<string, PostEvalProfDeptRow[]>>(DEPT_STORAGE_KEY, buildDeptSeed());
  const cloned = cloneRows(rows);
  for (const { major, minor } of pairs) {
    all[typeKey(major, minor)] = cloneRows(cloned);
  }
  saveJson(DEPT_STORAGE_KEY, all);
}
