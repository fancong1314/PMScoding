export interface ConstructionProject {
  id: number;
  projectName: string;
  projectNumber: string;
  projectType: string;
  ownerUnit: string;
  contractCount: number;
  memberCount: number;
  pendingCount: number;
  lastUpdated: string;
}

export interface ConstructionContract {
  id: number;
  projectId: number;
  contractNo: string;
  contractName: string;
}

export interface ConstructionMember {
  id: number;
  contractId: number;
  contractName: string;
  contractNo: string;
  companyName: string;
  name: string;
  idCard: string;
  phone: string;
  personType: string;
  attachmentName: string;
  entryTime: string;
  exitTime: string;
  status: 'pending' | 'approved' | 'rejected';
  submitTime: string;
  approveTime: string;
  approver: string;
  approveComment: string;
}

export const mockConstructionProjects: ConstructionProject[] = [
  { id: 1, projectName: '高炉营缮及环保升级改造项目', projectNumber: 'NG-GC-2025-001', projectType: '技改', ownerUnit: '炼铁事业部', contractCount: 8, memberCount: 156, pendingCount: 12, lastUpdated: '2026-06-30' },
  { id: 2, projectName: '热轧1580产线智能化升级', projectNumber: 'NG-GC-2025-002', projectType: '技改', ownerUnit: '板材事业部', contractCount: 5, memberCount: 89, pendingCount: 5, lastUpdated: '2026-06-29' },
  { id: 3, projectName: '炼钢连铸机大修工程', projectNumber: 'NG-GC-2025-003', projectType: '大中修', ownerUnit: '炼钢事业部', contractCount: 4, memberCount: 72, pendingCount: 0, lastUpdated: '2026-06-28' },
  { id: 4, projectName: '厂区道路及排水系统改造', projectNumber: 'NG-GC-2025-004', projectType: '零星施工', ownerUnit: '公辅事业部', contractCount: 3, memberCount: 45, pendingCount: 3, lastUpdated: '2026-06-27' },
  { id: 5, projectName: '智能化仓储物流中心建设', projectNumber: 'NG-GC-2025-005', projectType: '零固', ownerUnit: '物流中心', contractCount: 7, memberCount: 134, pendingCount: 8, lastUpdated: '2026-06-30' },
  { id: 6, projectName: '棒材生产线技术改造', projectNumber: 'NG-GC-2025-006', projectType: '技改', ownerUnit: '特钢事业部', contractCount: 3, memberCount: 58, pendingCount: 0, lastUpdated: '2026-06-26' },
  { id: 7, projectName: '焦化脱硫脱硝环保工程', projectNumber: 'NG-GC-2025-007', projectType: '技改', ownerUnit: '炼铁事业部', contractCount: 6, memberCount: 98, pendingCount: 7, lastUpdated: '2026-06-29' },
  { id: 8, projectName: '综合管廊及电缆隧道工程', projectNumber: 'NG-GC-2025-008', projectType: '零星施工', ownerUnit: '公辅事业部', contractCount: 2, memberCount: 36, pendingCount: 2, lastUpdated: '2026-06-25' },
  { id: 9, projectName: '中厚板热处理炉建设', projectNumber: 'NG-GC-2025-009', projectType: '大中修', ownerUnit: '板材事业部', contractCount: 4, memberCount: 67, pendingCount: 4, lastUpdated: '2026-06-28' },
  { id: 10, projectName: '轧钢厂酸洗线改造项目', projectNumber: 'NG-GC-2025-010', projectType: '技改', ownerUnit: '特钢事业部', contractCount: 3, memberCount: 51, pendingCount: 0, lastUpdated: '2026-06-24' },
];

export const mockConstructionContracts: ConstructionContract[] = [
  { id: 1, projectId: 1, contractNo: 'NG-HT-2025-001', contractName: '高炉本体设备安装施工合同' },
  { id: 2, projectId: 1, contractNo: 'NG-HT-2025-002', contractName: '环保除尘系统EPC总承包合同' },
  { id: 3, projectId: 1, contractNo: 'NG-HT-2025-003', contractName: '热风炉系统改造施工合同' },
  { id: 4, projectId: 1, contractNo: 'NG-HT-2025-004', contractName: '电气自动化系统安装合同' },
  { id: 5, projectId: 1, contractNo: 'NG-HT-2025-005', contractName: '土建基础加固施工合同' },
  { id: 6, projectId: 1, contractNo: 'NG-HT-2025-006', contractName: '循环水系统管道安装合同' },
  { id: 7, projectId: 1, contractNo: 'NG-HT-2025-007', contractName: '耐火材料砌筑施工合同' },
  { id: 8, projectId: 1, contractNo: 'NG-HT-2025-008', contractName: '设备调试技术服务合同' },

  { id: 9, projectId: 2, contractNo: 'NG-HT-2025-009', contractName: '1580热连轧主体设备安装合同' },
  { id: 10, projectId: 2, contractNo: 'NG-HT-2025-010', contractName: '智能化控制系统集成合同' },
  { id: 11, projectId: 2, contractNo: 'NG-HT-2025-011', contractName: '液压润滑系统安装合同' },
  { id: 12, projectId: 2, contractNo: 'NG-HT-2025-012', contractName: '轧线辊道改造施工合同' },
  { id: 13, projectId: 2, contractNo: 'NG-HT-2025-013', contractName: '卷取区设备安装调试合同' },

  { id: 14, projectId: 3, contractNo: 'NG-HT-2025-014', contractName: '1号连铸机本体大修合同' },
  { id: 15, projectId: 3, contractNo: 'NG-HT-2025-015', contractName: '结晶器振动装置改造合同' },
  { id: 16, projectId: 3, contractNo: 'NG-HT-2025-016', contractName: '扇形段更换施工合同' },
  { id: 17, projectId: 3, contractNo: 'NG-HT-2025-017', contractName: '切割区设备升级合同' },

  { id: 18, projectId: 4, contractNo: 'NG-HT-2025-018', contractName: '厂区主干道翻新施工合同' },
  { id: 19, projectId: 4, contractNo: 'NG-HT-2025-019', contractName: '雨水收集排放系统合同' },
  { id: 20, projectId: 4, contractNo: 'NG-HT-2025-020', contractName: '道路照明及监控安装合同' },

  { id: 21, projectId: 5, contractNo: 'NG-HT-2025-021', contractName: '自动化立体仓库设备采购合同' },
  { id: 22, projectId: 5, contractNo: 'NG-HT-2025-022', contractName: 'AGV运输系统采购安装合同' },
  { id: 23, projectId: 5, contractNo: 'NG-HT-2025-023', contractName: 'WMS系统开发实施合同' },
  { id: 24, projectId: 5, contractNo: 'NG-HT-2025-024', contractName: '自动包装线设备安装合同' },
  { id: 25, projectId: 5, contractNo: 'NG-HT-2025-025', contractName: '输送线系统集成合同' },
  { id: 26, projectId: 5, contractNo: 'NG-HT-2025-026', contractName: '厂房钢结构施工合同' },
  { id: 27, projectId: 5, contractNo: 'NG-HT-2025-027', contractName: '消防系统工程合同' },

  { id: 28, projectId: 6, contractNo: 'NG-HT-2025-028', contractName: '棒材轧机主体安装合同' },
  { id: 29, projectId: 6, contractNo: 'NG-HT-2025-029', contractName: '冷床设备改造合同' },
  { id: 30, projectId: 6, contractNo: 'NG-HT-2025-030', contractName: '精整线设备安装合同' },

  { id: 31, projectId: 7, contractNo: 'NG-HT-2025-031', contractName: '脱硫脱硝装置EPC总承包合同' },
  { id: 32, projectId: 7, contractNo: 'NG-HT-2025-032', contractName: '烟气管道系统安装合同' },
  { id: 33, projectId: 7, contractNo: 'NG-HT-2025-033', contractName: '废水处理系统施工合同' },
  { id: 34, projectId: 7, contractNo: 'NG-HT-2025-034', contractName: '在线监测系统安装合同' },
  { id: 35, projectId: 7, contractNo: 'NG-HT-2025-035', contractName: '电气及自控系统安装合同' },
  { id: 36, projectId: 7, contractNo: 'NG-HT-2025-036', contractName: '土建基础施工合同' },

  { id: 37, projectId: 8, contractNo: 'NG-HT-2025-037', contractName: '综合管廊主体施工合同' },
  { id: 38, projectId: 8, contractNo: 'NG-HT-2025-038', contractName: '电缆隧道及支架安装合同' },

  { id: 39, projectId: 9, contractNo: 'NG-HT-2025-039', contractName: '热处理炉设备安装合同' },
  { id: 40, projectId: 9, contractNo: 'NG-HT-2025-040', contractName: '燃烧系统调试服务合同' },
  { id: 41, projectId: 9, contractNo: 'NG-HT-2025-041', contractName: '耐材施工专项合同' },
  { id: 42, projectId: 9, contractNo: 'NG-HT-2025-042', contractName: '自动化控制系统合同' },

  { id: 43, projectId: 10, contractNo: 'NG-HT-2025-043', contractName: '酸洗机组主体安装合同' },
  { id: 44, projectId: 10, contractNo: 'NG-HT-2025-044', contractName: '酸再生系统安装合同' },
  { id: 45, projectId: 10, contractNo: 'NG-HT-2025-045', contractName: '废酸处理系统施工合同' },
];

/** 仅「项目经理」「项目负责人」可发起/审批关键岗位变更与请假 */
export const KEY_PERSON_TYPES = ['项目经理', '项目负责人'] as const;
export type KeyPersonType = (typeof KEY_PERSON_TYPES)[number];

export function isKeyPersonType(personType: string): boolean {
  return (KEY_PERSON_TYPES as readonly string[]).includes(personType);
}

const personTypes = ['项目负责人', '项目经理', '技术负责人', '安全员', '质量员', '施工员', '电焊工', '钳工', '电工', '起重工', '架子工', '钢筋工', '混凝土工', '管道工', '仪表工'];
const companyNames = ['中冶建工集团有限公司', '中国二十冶集团有限公司', '上海宝冶工程技术有限公司', '中钢设备有限公司', '江苏南通二建集团有限公司', '中国五冶集团有限公司', '中建三局第一建设工程有限公司'];
const approvers = ['张建国', '李明辉', '王德发', '赵志强', '陈文斌'];

let memberId = 1;

const memberNames = [
  '张伟', '刘强', '王磊', '李鹏', '赵军', '陈明', '周涛', '吴刚', '钱峰', '孙亮',
  '朱勇', '何平', '林杰', '杨波', '黄鑫', '韩文', '马超', '郑龙', '沈浩', '曹毅',
  '冯志', '蒋斌', '蔡辉', '潘峰', '董凯', '魏松', '苏杰', '叶翔', '姚磊', '罗明',
];
const attachmentTypes = ['施工人员资质证书', '特种作业操作证', '安全管理资格证', '技能等级证书', '职业健康体检报告'];
const rejectReasons = [
  '资质证书已过期，请更新后重新提交',
  '人员信息与实际不符，请核实',
  '体检报告缺少必要项目，需重新体检',
  '安全培训记录不完整',
];

/** 确定性生成：每个合同至少覆盖待审批 / 已通过 / 已驳回三类状态 */
function generateMembers(
  contractId: number,
  _projectId: number,
  contractName: string,
  contractNo: string,
  count: number,
): ConstructionMember[] {
  const members: ConstructionMember[] = [];
  const safeCount = Math.max(count, 6);
  for (let i = 0; i < safeCount; i++) {
    // 前 2 条待审批、中间多条已通过、末尾至少 1 条已驳回
    let status: 'pending' | 'approved' | 'rejected';
    if (i < 2) status = 'pending';
    else if (i >= safeCount - Math.max(1, Math.floor(safeCount * 0.15))) status = 'rejected';
    else status = 'approved';

    const day = 5 + (i % 25);
    const entryDay = 1 + (i % 15);
    const exitDay = 1 + (i % 28);
    const hour = 8 + (i % 10);
    const minute = (i * 7) % 60;

    // 前两名固定为关键岗位：项目负责人、项目经理（入场审批默认已通过）
    const personType = i === 0 ? '项目负责人' : i === 1 ? '项目经理' : personTypes[i % personTypes.length];
    const roleStatus: ConstructionMember['status'] = i < 2 ? 'approved' : status;

    members.push({
      id: memberId++,
      contractId,
      contractName,
      contractNo,
      companyName: companyNames[i % companyNames.length],
      name: i === 0 ? '李卫东' : i === 1 ? '王建国' : memberNames[i % memberNames.length],
      idCard: `3201${1985 + (i % 15)}${String((i % 12) + 1).padStart(2, '0')}${String((i % 28) + 1).padStart(2, '0')}${String(1000 + ((contractId * 17 + i) % 9000))}`,
      phone: i === 0 ? '13805169876' : i === 1 ? '13905161234' : `138${String(10000000 + contractId * 1000 + i).padStart(8, '0')}`,
      personType,
      attachmentName: `${attachmentTypes[i % attachmentTypes.length]}${memberId}.pdf`,
      entryTime: `2026-06-${String(entryDay).padStart(2, '0')}`,
      exitTime: `2026-12-${String(exitDay).padStart(2, '0')}`,
      status: roleStatus,
      submitTime: `2026-06-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
      approveTime:
        roleStatus === 'approved' || roleStatus === 'rejected'
          ? `2026-06-${String(Math.min(day + 2, 28)).padStart(2, '0')} ${String(9 + (i % 5)).padStart(2, '0')}:${String((i * 11) % 60).padStart(2, '0')}`
          : '',
      approver: roleStatus === 'approved' || roleStatus === 'rejected' ? approvers[i % approvers.length] : '',
      approveComment:
        roleStatus === 'approved'
          ? '资质齐全，同意入场'
          : roleStatus === 'rejected'
            ? rejectReasons[i % rejectReasons.length]
            : '',
    });
  }
  return members;
}

export const mockConstructionMembers: ConstructionMember[] = [
  ...generateMembers(1, 1, '高炉本体设备安装施工合同', 'NG-HT-2025-001', 28),
  ...generateMembers(2, 1, '环保除尘系统EPC总承包合同', 'NG-HT-2025-002', 22),
  ...generateMembers(3, 1, '热风炉系统改造施工合同', 'NG-HT-2025-003', 18),
  ...generateMembers(4, 1, '电气自动化系统安装合同', 'NG-HT-2025-004', 20),
  ...generateMembers(5, 1, '土建基础加固施工合同', 'NG-HT-2025-005', 24),
  ...generateMembers(6, 1, '循环水系统管道安装合同', 'NG-HT-2025-006', 16),
  ...generateMembers(7, 1, '耐火材料砌筑施工合同', 'NG-HT-2025-007', 14),
  ...generateMembers(8, 1, '设备调试技术服务合同', 'NG-HT-2025-008', 14),

  ...generateMembers(9, 2, '1580热连轧主体设备安装合同', 'NG-HT-2025-009', 22),
  ...generateMembers(10, 2, '智能化控制系统集成合同', 'NG-HT-2025-010', 16),
  ...generateMembers(11, 2, '液压润滑系统安装合同', 'NG-HT-2025-011', 15),
  ...generateMembers(12, 2, '轧线辊道改造施工合同', 'NG-HT-2025-012', 20),
  ...generateMembers(13, 2, '卷取区设备安装调试合同', 'NG-HT-2025-013', 16),

  ...generateMembers(14, 3, '1号连铸机本体大修合同', 'NG-HT-2025-014', 22),
  ...generateMembers(15, 3, '结晶器振动装置改造合同', 'NG-HT-2025-015', 16),
  ...generateMembers(16, 3, '扇形段更换施工合同', 'NG-HT-2025-016', 18),
  ...generateMembers(17, 3, '切割区设备升级合同', 'NG-HT-2025-017', 16),

  ...generateMembers(18, 4, '厂区主干道翻新施工合同', 'NG-HT-2025-018', 18),
  ...generateMembers(19, 4, '雨水收集排放系统合同', 'NG-HT-2025-019', 13),
  ...generateMembers(20, 4, '道路照明及监控安装合同', 'NG-HT-2025-020', 14),

  ...generateMembers(21, 5, '自动化立体仓库设备采购合同', 'NG-HT-2025-021', 20),
  ...generateMembers(22, 5, 'AGV运输系统采购安装合同', 'NG-HT-2025-022', 18),
  ...generateMembers(23, 5, 'WMS系统开发实施合同', 'NG-HT-2025-023', 16),
  ...generateMembers(24, 5, '自动包装线设备安装合同', 'NG-HT-2025-024', 26),
  ...generateMembers(25, 5, '输送线系统集成合同', 'NG-HT-2025-025', 20),
  ...generateMembers(26, 5, '厂房钢结构施工合同', 'NG-HT-2025-026', 18),
  ...generateMembers(27, 5, '消防系统工程合同', 'NG-HT-2025-027', 16),

  ...generateMembers(28, 6, '棒材轧机主体安装合同', 'NG-HT-2025-028', 22),
  ...generateMembers(29, 6, '冷床设备改造合同', 'NG-HT-2025-029', 18),
  ...generateMembers(30, 6, '精整线设备安装合同', 'NG-HT-2025-030', 18),

  ...generateMembers(31, 7, '脱硫脱硝装置EPC总承包合同', 'NG-HT-2025-031', 24),
  ...generateMembers(32, 7, '烟气管道系统安装合同', 'NG-HT-2025-032', 16),
  ...generateMembers(33, 7, '废水处理系统施工合同', 'NG-HT-2025-033', 14),
  ...generateMembers(34, 7, '在线监测系统安装合同', 'NG-HT-2025-034', 16),
  ...generateMembers(35, 7, '电气及自控系统安装合同', 'NG-HT-2025-035', 14),
  ...generateMembers(36, 7, '土建基础施工合同', 'NG-HT-2025-036', 14),

  ...generateMembers(37, 8, '综合管廊主体施工合同', 'NG-HT-2025-037', 20),
  ...generateMembers(38, 8, '电缆隧道及支架安装合同', 'NG-HT-2025-038', 16),

  ...generateMembers(39, 9, '热处理炉设备安装合同', 'NG-HT-2025-039', 18),
  ...generateMembers(40, 9, '燃烧系统调试服务合同', 'NG-HT-2025-040', 15),
  ...generateMembers(41, 9, '耐材施工专项合同', 'NG-HT-2025-041', 16),
  ...generateMembers(42, 9, '自动化控制系统合同', 'NG-HT-2025-042', 18),

  ...generateMembers(43, 10, '酸洗机组主体安装合同', 'NG-HT-2025-043', 20),
  ...generateMembers(44, 10, '酸再生系统安装合同', 'NG-HT-2025-044', 16),
  ...generateMembers(45, 10, '废酸处理系统施工合同', 'NG-HT-2025-045', 15),
];

export type MemberApplyStatus = 'pending' | 'approved' | 'rejected';

export interface ConstructionChangeApply {
  id: string;
  projectId: number;
  contractId: number;
  memberId: number;
  /** 变更岗位类型 */
  personType: KeyPersonType;
  currentName: string;
  currentPhone: string;
  currentIdCard: string;
  newName: string;
  newPhone: string;
  newIdCard: string;
  newEntryTime: string;
  /** 变更原因（乙方填写） */
  changeReason: string;
  /** 已上传附件名（演示） */
  attachments: { configId: string; docName: string; files: string[] }[];
  applicant: string;
  applyTime: string;
  status: MemberApplyStatus;
  approver: string;
  approveTime: string;
  approveResult: '' | '通过' | '不通过';
  approveReason: string;
}

export interface ConstructionLeaveApply {
  id: string;
  projectId: number;
  contractId: number;
  memberId: number;
  personType: KeyPersonType;
  name: string;
  phone: string;
  entryTime: string;
  planLeaveTime: string;
  planReturnTime: string;
  leaveReason: string;
  attachments: { configId: string; docName: string; files: string[] }[];
  applicant: string;
  applyTime: string;
  status: MemberApplyStatus;
  approver: string;
  approveTime: string;
  approveResult: '' | '通过' | '不通过';
  approveReason: string;
}

function findKeyMember(contractId: number, personType: KeyPersonType): ConstructionMember | undefined {
  return mockConstructionMembers.find((m) => m.contractId === contractId && m.personType === personType);
}

function buildChangeApplies(): ConstructionChangeApply[] {
  const list: ConstructionChangeApply[] = [];
  let seq = 1;
  const seedContracts = [
    { contractId: 1, projectId: 1, role: '项目负责人' as KeyPersonType, status: 'pending' as MemberApplyStatus },
    { contractId: 1, projectId: 1, role: '项目经理' as KeyPersonType, status: 'approved' as MemberApplyStatus },
    { contractId: 2, projectId: 1, role: '项目负责人' as KeyPersonType, status: 'rejected' as MemberApplyStatus },
    { contractId: 9, projectId: 2, role: '项目负责人' as KeyPersonType, status: 'pending' as MemberApplyStatus },
    { contractId: 9, projectId: 2, role: '项目经理' as KeyPersonType, status: 'pending' as MemberApplyStatus },
    { contractId: 14, projectId: 3, role: '项目负责人' as KeyPersonType, status: 'approved' as MemberApplyStatus },
    { contractId: 18, projectId: 4, role: '项目经理' as KeyPersonType, status: 'rejected' as MemberApplyStatus },
    { contractId: 21, projectId: 5, role: '项目负责人' as KeyPersonType, status: 'pending' as MemberApplyStatus },
  ];
  seedContracts.forEach((s, idx) => {
    const m = findKeyMember(s.contractId, s.role);
    if (!m) return;
    const approved = s.status === 'approved';
    const rejected = s.status === 'rejected';
    list.push({
      id: `chg-${String(seq++).padStart(3, '0')}`,
      projectId: s.projectId,
      contractId: s.contractId,
      memberId: m.id,
      personType: s.role,
      currentName: m.name,
      currentPhone: m.phone,
      currentIdCard: m.idCard,
      newName: ['陈志远', '周海峰', '刘文斌', '孙启明', '赵宏伟'][idx % 5],
      newPhone: `139${String(20000000 + idx * 1111).padStart(8, '0')}`,
      newIdCard: `320106198${idx}0512${String(1000 + idx).slice(-4)}`,
      newEntryTime: `2026-07-${String(10 + (idx % 15)).padStart(2, '0')}`,
      changeReason: s.role === '项目负责人'
        ? '原项目负责人因岗位调整需更换，新任人员已具备相应执业资格'
        : '原项目经理因身体原因长期休假，申请更换项目经理',
      attachments: [
        { configId: 'ac-cm-chg-1', docName: '新任人员资格证书', files: ['建造师证书.pdf', '安全生产考核合格证.pdf'] },
        { configId: 'ac-cm-chg-2', docName: '变更说明函', files: idx % 2 === 0 ? ['变更说明函.pdf'] : [] },
      ],
      applicant: '乙方经办人-供应商系统',
      applyTime: `2026-06-${String(18 + (idx % 10)).padStart(2, '0')} ${String(9 + (idx % 6)).padStart(2, '0')}:30:00`,
      status: s.status,
      approver: approved || rejected ? approvers[idx % approvers.length] : '',
      approveTime: approved || rejected ? `2026-06-${String(20 + (idx % 8)).padStart(2, '0')} 14:20:00` : '',
      approveResult: approved ? '通过' : rejected ? '不通过' : '',
      approveReason: approved
        ? '资质材料齐全，同意更换'
        : rejected
          ? '新任人员资格证书有效期不足，请补充后重新提交'
          : '',
    });
  });
  return list;
}

function buildLeaveApplies(): ConstructionLeaveApply[] {
  const list: ConstructionLeaveApply[] = [];
  let seq = 1;
  const seedContracts = [
    { contractId: 1, projectId: 1, role: '项目经理' as KeyPersonType, status: 'pending' as MemberApplyStatus },
    { contractId: 1, projectId: 1, role: '项目负责人' as KeyPersonType, status: 'approved' as MemberApplyStatus },
    { contractId: 2, projectId: 1, role: '项目经理' as KeyPersonType, status: 'rejected' as MemberApplyStatus },
    { contractId: 9, projectId: 2, role: '项目经理' as KeyPersonType, status: 'pending' as MemberApplyStatus },
    { contractId: 14, projectId: 3, role: '项目负责人' as KeyPersonType, status: 'pending' as MemberApplyStatus },
    { contractId: 21, projectId: 5, role: '项目经理' as KeyPersonType, status: 'approved' as MemberApplyStatus },
    { contractId: 28, projectId: 6, role: '项目负责人' as KeyPersonType, status: 'rejected' as MemberApplyStatus },
  ];
  seedContracts.forEach((s, idx) => {
    const m = findKeyMember(s.contractId, s.role);
    if (!m) return;
    const approved = s.status === 'approved';
    const rejected = s.status === 'rejected';
    list.push({
      id: `leave-${String(seq++).padStart(3, '0')}`,
      projectId: s.projectId,
      contractId: s.contractId,
      memberId: m.id,
      personType: s.role,
      name: m.name,
      phone: m.phone,
      entryTime: m.entryTime,
      planLeaveTime: `2026-07-${String(5 + (idx % 20)).padStart(2, '0')}`,
      planReturnTime: `2026-07-${String(12 + (idx % 15)).padStart(2, '0')}`,
      leaveReason: idx % 2 === 0
        ? '因家中有事需短期离场处理，期间由副职代行现场管理职责'
        : '就医复查需请假，已安排临时负责人在岗',
      attachments: [
        { configId: 'ac-cm-leave-1', docName: '请假申请表', files: ['请假申请表（盖章）.pdf'] },
        { configId: 'ac-cm-leave-2', docName: '其他证明材料', files: idx % 3 === 0 ? ['医院证明.jpg'] : [] },
      ],
      applicant: '乙方经办人-供应商系统',
      applyTime: `2026-06-${String(15 + (idx % 12)).padStart(2, '0')} ${String(10 + (idx % 5)).padStart(2, '0')}:15:00`,
      status: s.status,
      approver: approved || rejected ? approvers[idx % approvers.length] : '',
      approveTime: approved || rejected ? `2026-06-${String(17 + (idx % 10)).padStart(2, '0')} 16:00:00` : '',
      approveResult: approved ? '通过' : rejected ? '不通过' : '',
      approveReason: approved
        ? '请假事由合理，同意离场'
        : rejected
          ? '现场正处于关键节点，暂不同意请假，请另行安排'
          : '',
    });
  });
  return list;
}

export const mockConstructionChangeApplies: ConstructionChangeApply[] = buildChangeApplies();
export const mockConstructionLeaveApplies: ConstructionLeaveApply[] = buildLeaveApplies();

export function getChangeAppliesByContract(contractId: number): ConstructionChangeApply[] {
  return mockConstructionChangeApplies.filter((a) => a.contractId === contractId);
}

export function getLeaveAppliesByContract(contractId: number): ConstructionLeaveApply[] {
  return mockConstructionLeaveApplies.filter((a) => a.contractId === contractId);
}

export function getPendingChangeByMember(memberId: number): ConstructionChangeApply | undefined {
  return mockConstructionChangeApplies.find((a) => a.memberId === memberId && a.status === 'pending');
}

export function getPendingLeaveByMember(memberId: number): ConstructionLeaveApply | undefined {
  return mockConstructionLeaveApplies.find((a) => a.memberId === memberId && a.status === 'pending');
}

export function getOperationRecordsByContract(contractId: number): {
  type: '变更' | '请假';
  record: ConstructionChangeApply | ConstructionLeaveApply;
}[] {
  const changes = getChangeAppliesByContract(contractId).map((r) => ({ type: '变更' as const, record: r }));
  const leaves = getLeaveAppliesByContract(contractId).map((r) => ({ type: '请假' as const, record: r }));
  return [...changes, ...leaves].sort((a, b) => b.record.applyTime.localeCompare(a.record.applyTime));
}