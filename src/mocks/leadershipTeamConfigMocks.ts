import { employees } from './projectPrepareMocks';

export type LeadershipGroupStatus = '启用' | '停用';

export type LeadershipRole = '组长' | '副组长' | '组员';

export interface LeadershipMemberSlot {
  id: string;
  employeeId: string;
  name: string;
  department: string;
  role: LeadershipRole;
  duty: string;
}

export interface LeadershipGroupConfig {
  id: string;
  name: string;
  workDuty: string;
  sortOrder: number;
  status: LeadershipGroupStatus;
  members: LeadershipMemberSlot[];
  updater: string;
  updatedAt: string;
}

const STORAGE_KEY = 'pms_leadership_team_config_v2';
const LEGACY_KEYS = ['pms_leadership_team_config_v1'];

function emp(i: number) {
  return employees[i % employees.length];
}

function slot(id: string, empIdx: number, role: LeadershipRole, duty: string): LeadershipMemberSlot {
  const e = emp(empIdx);
  return { id, employeeId: e.id, name: e.name, department: e.department, role, duty };
}

const seed: LeadershipGroupConfig[] = [
  {
    id: 'ltg_001',
    name: '领导小组',
    workDuty: '负责项目重大事项决策、资源协调与总体督导，对项目目标达成负总责',
    sortOrder: 1,
    status: '启用',
    members: [
      slot('m1', 0, '组长', '主持领导小组工作，审定重大方案与关键节点'),
      slot('m2', 1, '副组长', '协助组长协调各部门，督办阶段目标落实'),
      slot('m3', 2, '副组长', '分管安全环保与外部手续办理'),
      slot('m4', 3, '组员', '对接建设单位及政府主管部门'),
      slot('m5', 4, '组员', '跟踪投资计划与资金到位情况'),
    ],
    updater: '管理员',
    updatedAt: '2026-03-10 09:20:00',
  },
  {
    id: 'ltg_002',
    name: '项目综合组',
    workDuty: '负责项目日常统筹、计划编制、会议组织、资料归集与信息报送',
    sortOrder: 2,
    status: '启用',
    members: [
      slot('m6', 5, '组长', '组织综合组日常工作，汇总进度与问题清单'),
      slot('m7', 6, '副组长', '负责会议纪要、公文流转与档案收集'),
      slot('m8', 7, '组员', '编制周报月报，维护项目台账'),
      slot('m9', 8, '组员', '对接各专业组，跟踪待办闭环'),
    ],
    updater: '管理员',
    updatedAt: '2026-03-08 14:15:00',
  },
  {
    id: 'ltg_003',
    name: '工程技术组',
    workDuty: '负责技术方案论证、设计联络、图纸会审、变更审核与现场技术支持',
    sortOrder: 3,
    status: '启用',
    members: [
      slot('m10', 9, '组长', '把关技术方案与设计成果，组织图纸会审'),
      slot('m11', 10, '副组长', '负责专业接口协调与设计变更初审'),
      slot('m12', 11, '组员', '土建专业现场技术对接'),
      slot('m13', 12, '组员', '电气自动化专业现场技术对接'),
    ],
    updater: '管理员',
    updatedAt: '2026-03-05 11:00:00',
  },
  {
    id: 'ltg_004',
    name: '安全环保组',
    workDuty: '负责安全三同时、环保合规、现场安全督查与应急管理',
    sortOrder: 4,
    status: '启用',
    members: [
      slot('m14', 13, '组长', '统筹安全环保手续及现场监督检查'),
      slot('m15', 14, '副组长', '组织隐患排查与应急演练'),
      slot('m16', 15, '组员', '现场安全巡查与记录'),
      slot('m17', 16, '组员', '环保设施同步建设跟踪'),
    ],
    updater: '管理员',
    updatedAt: '2026-03-02 16:40:00',
  },
  {
    id: 'ltg_005',
    name: '质量监督组',
    workDuty: '负责质量目标分解、过程检验、验收组织与质量问题闭环',
    sortOrder: 5,
    status: '启用',
    members: [
      slot('m18', 17, '组长', '组织质量验收与不合格品处置'),
      slot('m19', 18, '副组长', '编制质量检验计划并跟踪执行'),
      slot('m20', 19, '组员', '现场质量旁站与资料核查'),
    ],
    updater: '管理员',
    updatedAt: '2026-02-26 10:05:00',
  },
  {
    id: 'ltg_006',
    name: '招标采购组',
    workDuty: '负责招标文件组织、采购进度、供方对接与合同技术附件',
    sortOrder: 6,
    status: '启用',
    members: [
      slot('m21', 0, '组长', '组织招标采购计划与开评标安排'),
      slot('m22', 4, '组员', '编制技术规格书并参与评标'),
      slot('m23', 8, '组员', '跟踪供货进度与到货验收'),
    ],
    updater: '管理员',
    updatedAt: '2026-02-20 09:30:00',
  },
  {
    id: 'ltg_007',
    name: '投资控制组',
    workDuty: '负责概预算管控、变更费用审核、资金计划与结算配合',
    sortOrder: 7,
    status: '停用',
    members: [
      slot('m24', 2, '组长', '审核重大变更费用，控制投资目标'),
      slot('m25', 6, '副组长', '编制资金使用计划并跟踪支付'),
      slot('m26', 11, '组员', '核算工程量与结算资料整理'),
    ],
    updater: '管理员',
    updatedAt: '2026-02-12 15:18:00',
  },
  {
    id: 'ltg_008',
    name: '竣工验收组',
    workDuty: '负责专项验收组织、竣工资料汇编、遗留问题销项与移交',
    sortOrder: 8,
    status: '停用',
    members: [
      slot('m27', 3, '组长', '组织竣工验收会议并出具验收结论'),
      slot('m28', 7, '组员', '汇编竣工档案并办理移交'),
    ],
    updater: '管理员',
    updatedAt: '2026-01-28 13:50:00',
  },
];

function load(): LeadershipGroupConfig[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LeadershipGroupConfig[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    for (const key of LEGACY_KEYS) {
      const legacy = localStorage.getItem(key);
      if (!legacy) continue;
      const parsed = JSON.parse(legacy) as LeadershipGroupConfig[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        persist(parsed);
        return parsed;
      }
    }
  } catch {
    /* ignore */
  }
  persist(seed);
  return [...seed];
}

export function saveLeadershipMember(
  groupId: string,
  member: LeadershipMemberSlot,
): LeadershipGroupConfig[] {
  const list = load();
  const g = list.find((x) => x.id === groupId);
  if (!g) return getLeadershipGroups();
  const idx = g.members.findIndex((m) => m.id === member.id);
  if (idx >= 0) g.members[idx] = member;
  else g.members.push(member);
  g.updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 19);
  g.updater = '管理员';
  persist(list);
  return getLeadershipGroups();
}

export function deleteLeadershipMember(groupId: string, memberId: string): LeadershipGroupConfig[] {
  const list = load();
  const g = list.find((x) => x.id === groupId);
  if (!g) return getLeadershipGroups();
  g.members = g.members.filter((m) => m.id !== memberId);
  g.updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 19);
  g.updater = '管理员';
  persist(list);
  return getLeadershipGroups();
}

function persist(list: LeadershipGroupConfig[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export function getLeadershipGroups(): LeadershipGroupConfig[] {
  return load().sort((a, b) => a.sortOrder - b.sortOrder);
}

export function saveLeadershipGroup(group: LeadershipGroupConfig): LeadershipGroupConfig[] {
  const list = load();
  const next = { ...group, updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 19), updater: '管理员' };
  const idx = list.findIndex((g) => g.id === group.id);
  if (idx >= 0) list[idx] = next;
  else list.push(next);
  persist(list);
  return getLeadershipGroups();
}

export function deleteLeadershipGroup(id: string): LeadershipGroupConfig[] {
  persist(load().filter((g) => g.id !== id));
  return getLeadershipGroups();
}

export const leadershipStatusStyle: Record<LeadershipGroupStatus, string> = {
  启用: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  停用: 'bg-slate-100 text-slate-500 border-slate-200',
};

export const leadershipRoleStyle: Record<LeadershipRole, string> = {
  组长: 'bg-violet-50 text-violet-700 border-violet-200',
  副组长: 'bg-sky-50 text-sky-700 border-sky-200',
  组员: 'bg-slate-50 text-slate-600 border-slate-200',
};

/** 领导小组导入模板表头（一行对应一名成员，同小组多行） */
export const LEADERSHIP_IMPORT_HEADERS = [
  '小组名称',
  '小组职责',
  '排序',
  '状态',
  '成员姓名',
  '工号',
  '部门',
  '角色',
  '成员职责',
];

export interface ImportedLeadershipRow {
  groupName: string;
  workDuty: string;
  sortOrder: number;
  status: LeadershipGroupStatus;
  name: string;
  employeeNo: string;
  department: string;
  role: LeadershipRole;
  duty: string;
}

function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const escape = (cell: string) => `"${String(cell ?? '').replace(/"/g, '""')}"`;
  const csv = `\uFEFF${headers.map(escape).join(',')}\n${rows.map((r) => r.map(escape).join(',')).join('\n')}`;
  const blob = new Blob([csv], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQ) {
      if (c === '"' && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else if (c === '"') {
        inQ = false;
      } else {
        cur += c;
      }
    } else if (c === '"') {
      inQ = true;
    } else if (c === ',') {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += c;
    }
  }
  out.push(cur.trim());
  return out;
}

/** 下载领导小组导入模板（Excel 兼容 CSV） */
export function exportLeadershipImportTemplate(): void {
  const samples: string[][] = [
    ['领导小组', '负责项目重大事项决策与资源协调', '1', '启用', '王建国', 'NG10001', '工程管理部', '组长', '主持领导小组工作'],
    ['领导小组', '负责项目重大事项决策与资源协调', '1', '启用', '李建国', 'NG10002', '工程管理部', '副组长', '协助组长协调各部门'],
    ['工程技术组', '负责技术方案论证与现场技术支持', '2', '启用', '张伟明', 'NG10003', '技术中心', '组长', '把关技术方案与设计成果'],
  ];
  downloadCsv('领导小组配置导入模板.xls', LEADERSHIP_IMPORT_HEADERS, samples);
}

/** 解析领导小组导入文件 */
export function parseLeadershipImportText(text: string): { rows: ImportedLeadershipRow[]; error?: string } {
  const raw = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = raw.split('\n').filter((l) => l.trim());
  if (lines.length < 2) {
    return { rows: [], error: '导入文件无有效数据，请先下载模板填写后再导入' };
  }
  const header = parseCsvLine(lines[0]);
  const idx = (name: string) => header.findIndex((h) => h.replace(/\s/g, '') === name);
  const col = {
    groupName: idx('小组名称'),
    workDuty: idx('小组职责'),
    sortOrder: idx('排序'),
    status: idx('状态'),
    name: idx('成员姓名'),
    employeeNo: idx('工号'),
    department: idx('部门'),
    role: idx('角色'),
    duty: idx('成员职责'),
  };
  if (col.groupName < 0 || col.name < 0 || col.role < 0) {
    return { rows: [], error: '模板表头不正确，请先下载「模板下载」后按字段填写' };
  }

  const validRoles = new Set<string>(['组长', '副组长', '组员']);
  const rows: ImportedLeadershipRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i]);
    const groupName = (cells[col.groupName] || '').trim();
    const name = (col.name >= 0 ? cells[col.name] : '') || '';
    const employeeNo = (col.employeeNo >= 0 ? cells[col.employeeNo] : '') || '';
    if (!groupName && !name && !employeeNo) continue;
    if (!groupName) {
      return { rows: [], error: `第 ${i + 1} 行缺少小组名称` };
    }
    if (!name.trim() && !employeeNo.trim()) {
      return { rows: [], error: `第 ${i + 1} 行请填写成员姓名或工号` };
    }
    const roleRaw = (col.role >= 0 ? cells[col.role] : '组员') || '组员';
    const role = roleRaw.trim() as LeadershipRole;
    if (!validRoles.has(role)) {
      return { rows: [], error: `第 ${i + 1} 行角色「${roleRaw}」无效，仅支持：组长 / 副组长 / 组员` };
    }
    const statusRaw = (col.status >= 0 ? cells[col.status] : '启用') || '启用';
    const status = (statusRaw.trim() === '停用' ? '停用' : '启用') as LeadershipGroupStatus;
    const sortRaw = col.sortOrder >= 0 ? cells[col.sortOrder] : '';
    const sortOrder = Number(sortRaw) > 0 ? Number(sortRaw) : 0;
    rows.push({
      groupName,
      workDuty: col.workDuty >= 0 ? (cells[col.workDuty] || '').trim() : '',
      sortOrder,
      status,
      name: name.trim(),
      employeeNo: employeeNo.trim(),
      department: col.department >= 0 ? (cells[col.department] || '').trim() : '',
      role,
      duty: col.duty >= 0 ? (cells[col.duty] || '').trim() : '',
    });
  }
  if (rows.length === 0) return { rows: [], error: '未解析到可导入的数据行' };
  return { rows };
}

/**
 * 将导入行合并写入本地配置：
 * - 按小组名称聚合；已存在则更新职责/状态/排序并合并成员
 * - 成员按工号（或姓名）去重更新
 */
export function applyLeadershipImport(rows: ImportedLeadershipRow[]): {
  groups: LeadershipGroupConfig[];
  groupCount: number;
  memberCount: number;
  error?: string;
} {
  const list = load();
  const byGroup = new Map<string, ImportedLeadershipRow[]>();
  rows.forEach((r) => {
    const arr = byGroup.get(r.groupName) || [];
    arr.push(r);
    byGroup.set(r.groupName, arr);
  });

  let groupCount = 0;
  let memberCount = 0;
  let nextSort = list.reduce((m, g) => Math.max(m, g.sortOrder), 0) + 1;
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

  for (const [groupName, gRows] of byGroup) {
    const first = gRows[0];
    let group = list.find((g) => g.name === groupName);
    const isNew = !group;
    if (!group) {
      group = {
        id: `ltg_imp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: groupName,
        workDuty: first.workDuty || `${groupName}工作职责`,
        sortOrder: first.sortOrder > 0 ? first.sortOrder : nextSort++,
        status: first.status,
        members: [],
        updater: '管理员',
        updatedAt: now,
      };
      list.push(group);
      groupCount += 1;
    } else {
      if (first.workDuty) group.workDuty = first.workDuty;
      if (first.sortOrder > 0) group.sortOrder = first.sortOrder;
      group.status = first.status;
      group.updatedAt = now;
      group.updater = '管理员';
      groupCount += 1;
    }

    gRows.forEach((row, i) => {
      const emp =
        employees.find((e) => row.employeeNo && e.employeeNo === row.employeeNo) ||
        employees.find((e) => row.name && e.name === row.name);
      const employeeId = emp?.id || '';
      const name = emp?.name || row.name;
      const department = emp?.department || row.department;
      if (!name) return;

      const existIdx = group!.members.findIndex((m) => {
        if (employeeId && m.employeeId === employeeId) return true;
        if (row.employeeNo && emp && m.employeeId === emp.id) return true;
        return m.name === name && m.role === row.role;
      });
      const slot: LeadershipMemberSlot = {
        id: existIdx >= 0 ? group!.members[existIdx].id : `m_imp_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 5)}`,
        employeeId: employeeId || (existIdx >= 0 ? group!.members[existIdx].employeeId : ''),
        name,
        department: department || '',
        role: row.role,
        duty: row.duty || (existIdx >= 0 ? group!.members[existIdx].duty : `${row.role}职责`),
      };
      if (existIdx >= 0) group!.members[existIdx] = slot;
      else group!.members.push(slot);
      memberCount += 1;
    });

    if (!group.members.some((m) => m.role === '组长')) {
      if (group.members.length > 0) group.members[0] = { ...group.members[0], role: '组长' };
      else {
        return {
          groups: getLeadershipGroups(),
          groupCount: 0,
          memberCount: 0,
          error: `小组「${groupName}」至少需要一名组长，请在模板中补充`,
        };
      }
    }
  }

  persist(list);
  return { groups: getLeadershipGroups(), groupCount, memberCount };
}
