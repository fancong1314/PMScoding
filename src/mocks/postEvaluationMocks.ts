export interface PostEvalProject {
  id: string;
  approvalNo: string;
  planNo: string;
  projectName: string;
  approvalDesc: string;
  projectType: string;
  approvalAmount: number;
  preApprovalAmount: number;
  actualApprovalAmount: number;
  approvalDate: string;
  ownerUnit: string;
  supervisorUnit: string;
  projectManager: string;
  /** 是否提前后评价 */
  isEarlyEval: boolean;
  /** 自评分数（无则空） */
  selfScore: number | null;
  /** 综评分数（无则空） */
  compScore: number | null;
}

export interface PostEvalListExtras {
  isEarlyEval: string;
  hasSelfEval: string;
  /** 专评情况：已完成数\需评总数，如 8\10 */
  profProgress: string;
  hasCompEval: string;
  selfScore: number | null;
  compScore: number | null;
}

/** 总分等级：95–100 优秀；80–94 良好；60–79 合格；≤59 不合格 */
export function getEvalScoreGrade(score: number | null | undefined): { label: string; cls: string } | null {
  if (score == null || Number.isNaN(score)) return null;
  if (score >= 95) return { label: '优秀', cls: 'bg-emerald-50 text-emerald-700' };
  if (score >= 80) return { label: '良好', cls: 'bg-sky-50 text-sky-700' };
  if (score >= 60) return { label: '合格', cls: 'bg-amber-50 text-amber-700' };
  return { label: '不合格', cls: 'bg-red-50 text-red-600' };
}

export interface EvalItem {
  id: string;
  projectId: string;
  seq: number;
  evalFunction: string;
  smsNotify1: string;
  smsNotify2: string;
  designatedPerson: string;
  actualOperator: string;
  needEval: string;
  evalType: string;
  shouldEndDate: string;
  systemSendDate: string;
  actualEndDate: string;
  draftDate: string;
  isDelayed: string;
  delayedTo: string;
  delayReason: string;
  evalStatus: string;
  operationLogs: OperationLog[];
  deferralRecords: DeferralRecord[];
}

export interface OperationLog {
  id: string;
  operationType: string;
  operator: string;
  operationTime: string;
  detail: string;
  beforeValue?: string;
  afterValue?: string;
}

export interface DeferralRecord {
  id: string;
  applicant: string;
  applyTime: string;
  originalEndDate: string;
  delayedTo: string;
  delayReason: string;
  approvalNodes: ApprovalNode[];
}

export interface ApprovalNode {
  seq: number;
  nodeName: string;
  reviewer: string;
  status: string;
  opinion: string;
  time: string;
}

export interface SelfEvalData {
  projectId: string;
  itemId: string;
  planContent: string;
  planAchievement: string;
  planDiff: string;
  planScore: number;
  qualityAccept: string;
  qualityRectify: string;
  qualityRectifyDetail: string;
  qualityEquipAccept: string;
  qualityHotTest: string;
  qualityScore: number;
  techTarget: string;
  techAchievement: string;
  techDiffRate: string;
  techScore: number;
  benefitEffect: string;
  benefitAchievement: string;
  benefitDiffRate: string;
  benefitScore: number;
  otherTarget: string;
  otherAchievement: string;
  otherDiffRate: string;
  otherScore: number;
  budgetCost: number;
  actualCost: number;
  costDiffRate: string;
  costScore: number;
  budgetDuration: string;
  actualDuration: string;
  durationDiffRate: string;
  durationScore: number;
  safetyStatus: string;
  smsNotify: string;
  evaluator: string;
  shouldEndTime: string;
  actualEvalTime: string;
  shouldConfirmTime: string;
  evalStatus: string;
  isDelay: string;
  delayDate: string;
  delayReason: string;
  approvalNodes: ApprovalNode[];
}

export interface ProfEvalData {
  projectId: string;
  itemId: string;
  planContent: string;
  profOpinion: string;
  argumentOpinion: string;
  instructionOpinion: string;
  declareBenefit: string;
  reviewBenefit: string;
  approvalNodes: ApprovalNode[];
}

export interface CompEvalData {
  projectId: string;
  itemId: string;
  planContent: string;
  planAchievement: string;
  planDiff: string;
  planScore: number;
  qualityAccept: string;
  qualityRectify: string;
  qualityRectifyDetail: string;
  qualityEquipAccept: string;
  qualityHotTest: string;
  qualityScore: number;
  techTarget: string;
  techAchievement: string;
  techDiffRate: string;
  techScore: number;
  benefitEffect: string;
  benefitAchievement: string;
  benefitDiffRate: string;
  benefitScore: number;
  otherTarget: string;
  otherAchievement: string;
  otherDiffRate: string;
  otherScore: number;
  budgetCost: number;
  actualCost: number;
  costDiffRate: string;
  costScore: number;
  budgetDuration: string;
  actualDuration: string;
  durationDiffRate: string;
  durationScore: number;
  safetyStatus: string;
  profOpinion: string;
  approvalNodes: ApprovalNode[];
}

// 项目列表数据
export const postEvalProjects: PostEvalProject[] = [
  { id: 'pe-001', approvalNo: 'LX-2023-002', planNo: 'JH-2023-002', projectName: '中厚板卷厂热处理线主厂房钢结构工程', approvalDesc: '新建热处理线主厂房钢结构及围护结构', projectType: '技改项目', approvalAmount: 31200000, preApprovalAmount: 30000000, actualApprovalAmount: 31200000, approvalDate: '2023-03-15', ownerUnit: '中厚板卷厂', supervisorUnit: '工程管理部', projectManager: '王志强', isEarlyEval: true, selfScore: 92, compScore: 88 },
  { id: 'pe-002', approvalNo: 'LX-2023-008', planNo: 'JH-2023-008', projectName: '炼铁厂高炉喷煤系统改造工程', approvalDesc: '喷煤系统制粉、输送、喷吹全流程改造', projectType: '技改项目', approvalAmount: 45600000, preApprovalAmount: 44000000, actualApprovalAmount: 45600000, approvalDate: '2023-05-20', ownerUnit: '炼铁厂', supervisorUnit: '工程管理部', projectManager: '张建国', isEarlyEval: false, selfScore: null, compScore: null },
  { id: 'pe-003', approvalNo: 'LX-2023-015', planNo: 'JH-2023-015', projectName: '宽厚板厂新建3号加热炉工程', approvalDesc: '新建步进梁式加热炉含土建钢结构', projectType: '基建项目', approvalAmount: 89200000, preApprovalAmount: 86000000, actualApprovalAmount: 89200000, approvalDate: '2023-06-10', ownerUnit: '宽厚板厂', supervisorUnit: '工程管理部', projectManager: '赵永刚', isEarlyEval: false, selfScore: 88, compScore: null },
  { id: 'pe-004', approvalNo: 'LX-2023-022', planNo: 'JH-2023-022', projectName: '烧结厂烟气循环利用改造', approvalDesc: '烧结机烟气循环利用系统建设', projectType: '环保项目', approvalAmount: 29800000, preApprovalAmount: 28000000, actualApprovalAmount: 29800000, approvalDate: '2023-08-18', ownerUnit: '烧结厂', supervisorUnit: '工程管理部', projectManager: '李卫东', isEarlyEval: true, selfScore: 85, compScore: null },
  { id: 'pe-005', approvalNo: 'LX-2024-003', planNo: 'JH-2024-003', projectName: '炼钢厂转炉一次除尘系统改造', approvalDesc: '3座转炉一次除尘系统超低排放改造', projectType: '环保项目', approvalAmount: 67500000, preApprovalAmount: 65000000, actualApprovalAmount: 67500000, approvalDate: '2024-01-12', ownerUnit: '炼钢厂', supervisorUnit: '工程管理部', projectManager: '周建华', isEarlyEval: false, selfScore: 96, compScore: 99 },
  { id: 'pe-006', approvalNo: 'LX-2024-007', planNo: 'JH-2024-007', projectName: '大棒厂精整线自动化改造', approvalDesc: '精整线自动探伤、修磨、打捆改造', projectType: '技改项目', approvalAmount: 23400000, preApprovalAmount: 22000000, actualApprovalAmount: 23400000, approvalDate: '2024-03-05', ownerUnit: '大棒厂', supervisorUnit: '工程管理部', projectManager: '吴国栋', isEarlyEval: false, selfScore: null, compScore: null },
  { id: 'pe-007', approvalNo: 'LX-2024-011', planNo: 'JH-2024-011', projectName: '能源中心110kV变电站智能化改造', approvalDesc: '变电所智能化改造含综自系统升级', projectType: '基建项目', approvalAmount: 41200000, preApprovalAmount: 40000000, actualApprovalAmount: 41200000, approvalDate: '2024-04-22', ownerUnit: '能源中心', supervisorUnit: '工程管理部', projectManager: '郑国梁', isEarlyEval: true, selfScore: 90, compScore: 88 },
  { id: 'pe-008', approvalNo: 'LX-2024-016', planNo: 'JH-2024-016', projectName: '全厂工业水循环利用改造', approvalDesc: '工业水循环利用系统含管网改造', projectType: '环保项目', approvalAmount: 19800000, preApprovalAmount: 19000000, actualApprovalAmount: 19800000, approvalDate: '2024-06-08', ownerUnit: '能源中心', supervisorUnit: '工程管理部', projectManager: '黄明达', isEarlyEval: false, selfScore: 72, compScore: null },
  { id: 'pe-009', approvalNo: 'LX-2024-019', planNo: 'JH-2024-019', projectName: '中厚板厂矫直机更新改造', approvalDesc: '矫直机更新含基础改造电气配套', projectType: '技改项目', approvalAmount: 52300000, preApprovalAmount: 50000000, actualApprovalAmount: 52300000, approvalDate: '2024-07-15', ownerUnit: '中厚板卷厂', supervisorUnit: '工程管理部', projectManager: '王志强', isEarlyEval: false, selfScore: 80, compScore: 77 },
  { id: 'pe-010', approvalNo: 'LX-2024-025', planNo: 'JH-2024-025', projectName: '炼铁厂4号高炉炉顶设备更新', approvalDesc: '炉顶装料设备、均压系统、除尘系统更新', projectType: '技改项目', approvalAmount: 38800000, preApprovalAmount: 37000000, actualApprovalAmount: 38800000, approvalDate: '2024-09-01', ownerUnit: '炼铁厂', supervisorUnit: '工程管理部', projectManager: '马建国', isEarlyEval: true, selfScore: 58, compScore: null },
  { id: 'pe-011', approvalNo: 'LX-2024-030', planNo: 'JH-2024-030', projectName: '宽厚板厂热处理炉群控改造', approvalDesc: '5座热处理炉群控系统及自动化改造', projectType: '信息化项目', approvalAmount: 16700000, preApprovalAmount: 16000000, actualApprovalAmount: 16700000, approvalDate: '2024-10-18', ownerUnit: '宽厚板厂', supervisorUnit: '工程管理部', projectManager: '赵永刚', isEarlyEval: false, selfScore: null, compScore: null },
  { id: 'pe-012', approvalNo: 'LX-2024-035', planNo: 'JH-2024-035', projectName: '炼钢厂RH精炼炉真空系统改造', approvalDesc: 'RH炉真空泵系统节能改造', projectType: '技改项目', approvalAmount: 25600000, preApprovalAmount: 24000000, actualApprovalAmount: 25600000, approvalDate: '2024-11-20', ownerUnit: '炼钢厂', supervisorUnit: '工程管理部', projectManager: '钱志宏', isEarlyEval: false, selfScore: null, compScore: null },
];

/** 专评固定评价项（与综评页「专评意见」一致；不含已删除的智能化、环境提升） */
export const PROF_EVAL_ITEM_NAMES = [
  '环保', '安全', '消防', '节能', '信息化', '定员增减', '财务效益', '工程管理',
] as const;

/** 评价目录固定顺序：自评 → 专评项 → 综评 */
export const FIXED_EVAL_CATALOG_DEFS: { name: string; evalType: string }[] = [
  { name: '自评', evalType: '自评价' },
  ...PROF_EVAL_ITEM_NAMES.map((name) => ({ name, evalType: '专业评价' })),
  { name: '综评', evalType: '综合评价' },
];

const PROF_EVALUATORS = ['李卫东', '吴国栋', '马建国', '黄明达', '赵永刚', '冯志伟', '钱志宏', '郑国梁'];

type CatalogScenario = 'all_done' | 'self_doing' | 'prof_doing' | 'benefit_delay' | 'mostly_done';

function buildCatalogItems(
  projectId: string,
  idPrefix: string,
  scenario: CatalogScenario,
  selfPerson: string,
): EvalItem[] {
  return FIXED_EVAL_CATALOG_DEFS.map((def, idx) => {
    const seq = idx + 1;
    const isSelf = def.evalType === '自评价';
    const isComp = def.evalType === '综合评价';
    const isProf = def.evalType === '专业评价';
    const person = isSelf || isComp ? selfPerson : PROF_EVALUATORS[idx - 1] || selfPerson;

    let evalStatus = 'N未参与评价';
    let needEval = '是';
    let actualEndDate = '';
    let shouldEndDate = '';
    let isDelayed = '否';
    let delayedTo = '';
    let delayReason = '';
    let actualOperator = '';

    if (scenario === 'all_done') {
      evalStatus = '已确认';
      actualOperator = person;
      shouldEndDate = isSelf ? '2024-03-15' : isComp ? '2024-04-10' : '2024-03-30';
      actualEndDate = isSelf ? '2024-03-10' : isComp ? '2024-04-05' : `2024-03-${String(15 + (idx % 10)).padStart(2, '0')}`;
    } else if (scenario === 'self_doing') {
      if (isSelf) {
        evalStatus = '自评中';
        actualOperator = person;
        shouldEndDate = '2024-06-20';
        isDelayed = '是';
        delayedTo = '2024-07-20';
        delayReason = '项目部分设备调试未完成';
      } else {
        shouldEndDate = isComp ? '2024-08-15' : '2024-07-25';
      }
    } else if (scenario === 'prof_doing') {
      if (isSelf) {
        evalStatus = '已确认';
        actualOperator = person;
        shouldEndDate = '2024-07-10';
        actualEndDate = '2024-07-05';
      } else if (isProf && def.name === '环保') {
        evalStatus = '已确认';
        actualOperator = person;
        shouldEndDate = '2024-07-25';
        actualEndDate = '2024-07-12';
      } else if (isProf && def.name === '节能') {
        evalStatus = '专评中';
        actualOperator = person;
        shouldEndDate = '2024-07-25';
      } else if (isProf && idx <= 4) {
        evalStatus = '已确认';
        actualOperator = person;
        shouldEndDate = '2024-07-25';
        actualEndDate = '2024-07-18';
      } else {
        shouldEndDate = isComp ? '2024-08-20' : '2024-08-05';
      }
    } else if (scenario === 'benefit_delay') {
      if (isSelf) {
        evalStatus = '已确认';
        actualOperator = person;
        shouldEndDate = '2024-09-18';
        actualEndDate = '2024-09-10';
      } else if (isProf && def.name === '财务效益') {
        evalStatus = '专评中';
        actualOperator = person;
        shouldEndDate = '2024-09-25';
        isDelayed = '是';
        delayedTo = '2024-10-25';
        delayReason = '财务数据尚未完成核算';
      } else if (isProf && idx <= 3) {
        evalStatus = '已确认';
        actualOperator = person;
        shouldEndDate = '2024-09-25';
        actualEndDate = '2024-09-18';
      } else {
        shouldEndDate = isComp ? '2024-10-30' : '2024-10-10';
      }
    } else if (scenario === 'mostly_done') {
      if (isComp) {
        evalStatus = 'N未参与评价';
        shouldEndDate = '2025-03-15';
      } else {
        evalStatus = '已确认';
        actualOperator = person;
        shouldEndDate = isSelf ? '2025-02-12' : '2025-02-28';
        actualEndDate = isSelf ? '2025-02-08' : `2025-02-${String(10 + (idx % 15)).padStart(2, '0')}`;
      }
    }

    if (isProf && def.name === '安全' && scenario === 'self_doing' && projectId === 'pe-006') {
      needEval = '否';
      shouldEndDate = '';
    }

    return {
      id: `${idPrefix}-${seq}`,
      projectId,
      seq,
      evalFunction: def.name,
      smsNotify1: person,
      smsNotify2: '',
      designatedPerson: person,
      actualOperator,
      needEval,
      evalType: def.evalType,
      shouldEndDate,
      systemSendDate: shouldEndDate ? shouldEndDate.slice(0, 8) + '01' : '',
      actualEndDate,
      draftDate: '',
      isDelayed,
      delayedTo,
      delayReason,
      evalStatus,
      operationLogs: [],
      deferralRecords: [],
    };
  });
}

// 评价目录数据（固定：自评 + 10项专评 + 综评）
export const evalItems: Record<string, EvalItem[]> = {
  'pe-001': buildCatalogItems('pe-001', 'ei-001', 'all_done', '王志强'),
  'pe-002': buildCatalogItems('pe-002', 'ei-002', 'self_doing', '张建国'),
  'pe-003': buildCatalogItems('pe-003', 'ei-003', 'prof_doing', '赵永刚'),
  'pe-004': buildCatalogItems('pe-004', 'ei-004', 'benefit_delay', '李卫东'),
  'pe-005': buildCatalogItems('pe-005', 'ei-005', 'mostly_done', '周建华'),
  'pe-006': buildCatalogItems('pe-006', 'ei-006', 'self_doing', '吴国栋'),
};

// 操作日志
function generateOperationLogs(itemId: string): OperationLog[] {
  const logs: Record<string, OperationLog[]> = {
    'ei-001-1': [
      { id: 'ol-1', operationType: '新增评价', operator: '系统管理员', operationTime: '2024-02-01 09:30:00', detail: '创建项目经理自评价任务，指定评价人：王志强' },
      { id: 'ol-2', operationType: '修改通知人', operator: '王志强', operationTime: '2024-02-05 14:20:00', detail: '修改短信通知人2', beforeValue: '无', afterValue: '张建国→李卫东' },
      { id: 'ol-3', operationType: '提交自评', operator: '王志强', operationTime: '2024-03-05 10:15:00', detail: '提交自评结果，总分92分' },
      { id: 'ol-4', operationType: '审批通过', operator: '总师室-赵明辉', operationTime: '2024-03-08 16:30:00', detail: '自评审批通过，进入专评阶段' },
      { id: 'ol-5', operationType: '领导确认', operator: '总师室领导', operationTime: '2024-03-10 09:00:00', detail: '领导确认自评结果，评价状态变更为已确认' },
    ],
    'ei-001-2': [
      { id: 'ol-6', operationType: '新增评价', operator: '系统管理员', operationTime: '2024-02-01 09:30:00', detail: '创建环保评价专业评价任务' },
      { id: 'ol-7', operationType: '修改通知人', operator: '李卫东', operationTime: '2024-02-10 11:00:00', detail: '修改短信通知人2', beforeValue: '无', afterValue: '无→陈明辉' },
      { id: 'ol-8', operationType: '提交专评', operator: '李卫东', operationTime: '2024-03-12 14:30:00', detail: '提交环保专评结果' },
      { id: 'ol-9', operationType: '审批通过', operator: '总师室-赵明辉', operationTime: '2024-03-16 10:00:00', detail: '环保专评审批通过' },
    ],
    'ei-002-1': [
      { id: 'ol-10', operationType: '新增评价', operator: '系统管理员', operationTime: '2024-05-01 09:00:00', detail: '创建项目经理自评价任务' },
      { id: 'ol-11', operationType: '修改截至时间', operator: '张建国', operationTime: '2024-06-05 15:00:00', detail: '申请延期', beforeValue: '应结束时间：2024-06-20', afterValue: '应结束时间：2024-07-20，原因：项目部分设备调试未完成' },
      { id: 'ol-12', operationType: '延期审批通过', operator: '总师室-赵明辉', operationTime: '2024-06-08 10:00:00', detail: '延期申请审批通过，应结束时间调整为2024-07-20' },
      { id: 'ol-13', operationType: '修改指定人', operator: '张建国', operationTime: '2024-06-10 09:30:00', detail: '修改指定人', beforeValue: '张建国', afterValue: '王志强' },
    ],
    'ei-003-1': [
      { id: 'ol-14', operationType: '新增评价', operator: '系统管理员', operationTime: '2024-06-01 10:00:00', detail: '创建项目经理自评价任务' },
      { id: 'ol-15', operationType: '提交自评', operator: '赵永刚', operationTime: '2024-07-01 14:00:00', detail: '提交自评结果，总分88分' },
      { id: 'ol-16', operationType: '审批通过', operator: '总师室-赵明辉', operationTime: '2024-07-05 09:00:00', detail: '自评审批通过' },
    ],
  };
  return logs[itemId] || [
    { id: 'ol-def-1', operationType: '新增评价', operator: '系统管理员', operationTime: '2024-01-01 08:00:00', detail: '创建评价任务' },
  ];
}

// 延期记录
function generateDeferralRecords(itemId: string): DeferralRecord[] {
  const records: Record<string, DeferralRecord[]> = {
    'ei-002-1': [{
      id: 'dr-1', applicant: '张建国', applyTime: '2024-06-05', originalEndDate: '2024-06-20',
      delayedTo: '2024-07-20', delayReason: '项目部分设备调试未完成，需延长调试时间以确保评价数据完整准确。',
      approvalNodes: [
        { seq: 1, nodeName: '本单位分管领导', reviewer: '刘志刚', status: 'approved', opinion: '情况属实，同意延期。', time: '2024-06-06' },
        { seq: 2, nodeName: '事业部中层领导', reviewer: '李志明', status: 'approved', opinion: '同意。', time: '2024-06-07' },
        { seq: 3, nodeName: '总师室领导', reviewer: '赵明辉', status: 'approved', opinion: '批准延期。', time: '2024-06-08' },
      ],
    }],
    'ei-004-9': [{
      id: 'dr-2', applicant: '周建华', applyTime: '2024-09-15', originalEndDate: '2024-09-25',
      delayedTo: '2024-10-25', delayReason: '财务数据尚未完成核算，需要等待年度财务报表出具后才能进行财务效益评价。',
      approvalNodes: [
        { seq: 1, nodeName: '本单位分管领导', reviewer: '刘志刚', status: 'approved', opinion: '同意，财务数据确实需要时间。', time: '2024-09-16' },
        { seq: 2, nodeName: '事业部中层领导', reviewer: '李志明', status: 'approved', opinion: '同意。', time: '2024-09-17' },
        { seq: 3, nodeName: '总师室领导', reviewer: '赵明辉', status: 'approved', opinion: '批准延期一个月。', time: '2024-09-18' },
      ],
    }],
    'ei-006-1': [{
      id: 'dr-3', applicant: '吴国栋', applyTime: '2024-03-28', originalEndDate: '2024-04-05',
      delayedTo: '2024-05-05', delayReason: '精整线自动化设备联调进度滞后，控制系统调试需要额外时间。',
      approvalNodes: [
        { seq: 1, nodeName: '本单位分管领导', reviewer: '刘志刚', status: 'approved', opinion: '设备联调确实复杂，同意延期。', time: '2024-03-29' },
        { seq: 2, nodeName: '事业部中层领导', reviewer: '李志明', status: 'rejected', opinion: '延期时间过长，建议压缩至4月20日。', time: '2024-03-30' },
        { seq: 3, nodeName: '总师室领导', reviewer: '赵明辉', status: 'approved', opinion: '综合考虑，批准延期至5月5日。', time: '2024-04-01' },
      ],
    }],
  };
  return records[itemId] || [];
}

// 初始化操作日志和延期记录
Object.keys(evalItems).forEach(projectId => {
  evalItems[projectId].forEach(item => {
    item.operationLogs = generateOperationLogs(item.id);
    item.deferralRecords = generateDeferralRecords(item.id);
  });
});

/** 列表扩展字段：是否提前后评价 / 是否自评 / 专评情况 / 是否综评 / 综评分数 */
export function getPostEvalListExtras(project: PostEvalProject): PostEvalListExtras {
  const items = evalItems[project.id] || [];
  const self = items.find((i) => i.evalType === '自评价');
  const prof = items.filter((i) => i.evalType === '专业评价' && i.needEval === '是');
  const profDone = prof.filter((i) => i.evalStatus === '已确认').length;
  const comp = items.find((i) => i.evalType === '综合评价');

  const hasSelfEval = self
    ? (self.evalStatus === '已确认' ? '是' : '否')
    : (project.compScore != null ? '是' : '否');
  const hasCompEval = comp
    ? (comp.evalStatus === '已确认' ? '是' : '否')
    : (project.compScore != null ? '是' : '否');
  const profTotal = prof.length > 0 ? prof.length : PROF_EVAL_ITEM_NAMES.length;
  const profProgress = items.length > 0
    ? `${profDone}\\${profTotal}`
    : (project.compScore != null ? `${profTotal}\\${profTotal}` : `0\\${profTotal}`);

  const selfScore =
    project.selfScore != null
      ? project.selfScore
      : (self?.evalStatus === '已确认' ? 90 : null);

  return {
    isEarlyEval: project.isEarlyEval ? '是' : '否',
    hasSelfEval,
    profProgress,
    hasCompEval,
    selfScore,
    compScore: project.compScore,
  };
}

/** 自评填报页附件配置（页面侧，按业务清单） */
export const selfEvalAttachmentConfigs: AttachmentConfigLike[] = [
  {
    id: 'se-att-argument',
    nodeId: 'self-eval',
    docName: '论证意见',
    type: '多选',
    versionManaged: false,
    required: true,
    fileFormats: ['PDF', 'Word(doc/docx)', '图片(jpg/png/bmp)'],
    fileSize: 50,
    fileSizeUnit: 'MB',
    fileCount: 5,
    archived: true,
    remark: '必传',
    templateFile: '',
    enabled: true,
  },
  {
    id: 'se-att-approval',
    nodeId: 'self-eval',
    docName: '立项文件',
    type: '多选',
    versionManaged: false,
    required: true,
    fileFormats: ['PDF', 'Word(doc/docx)', '图片(jpg/png/bmp)'],
    fileSize: 50,
    fileSizeUnit: 'MB',
    fileCount: 10,
    archived: true,
    remark: '必传',
    templateFile: '',
    enabled: true,
  },
  {
    id: 'se-att-handover',
    nodeId: 'self-eval',
    docName: '交工验收表',
    type: '多选',
    versionManaged: false,
    required: true,
    fileFormats: ['PDF', 'Word(doc/docx)', 'Excel(xls/xlsx)', '图片(jpg/png/bmp)'],
    fileSize: 50,
    fileSizeUnit: 'MB',
    fileCount: 5,
    archived: true,
    remark: '必传',
    templateFile: '交工验收表模板.docx',
    enabled: true,
  },
  {
    id: 'se-att-change',
    nodeId: 'self-eval',
    docName: '工程变更通知单',
    type: '多选',
    versionManaged: false,
    required: false,
    fileFormats: ['PDF', 'Word(doc/docx)', '图片(jpg/png/bmp)'],
    fileSize: 50,
    fileSizeUnit: 'MB',
    fileCount: 10,
    archived: true,
    remark: '涉及必传：存在工程变更时须上传',
    templateFile: '',
    enabled: true,
  },
  {
    id: 'se-att-completion',
    nodeId: 'self-eval',
    docName: '项目竣工验收报告',
    type: '多选',
    versionManaged: false,
    required: true,
    fileFormats: ['PDF', 'Word(doc/docx)'],
    fileSize: 50,
    fileSizeUnit: 'MB',
    fileCount: 5,
    archived: true,
    remark: '必传',
    templateFile: '竣工验收报告模板.docx',
    enabled: true,
  },
  {
    id: 'se-att-benefit',
    nodeId: 'self-eval',
    docName: '效益测算过程、依据等',
    type: '多选',
    versionManaged: false,
    required: false,
    fileFormats: ['PDF', 'Word(doc/docx)', 'Excel(xls/xlsx)'],
    fileSize: 50,
    fileSizeUnit: 'MB',
    fileCount: 10,
    archived: true,
    remark: '涉及效益项目必传',
    templateFile: '',
    enabled: true,
  },
  {
    id: 'se-att-cost',
    nodeId: 'self-eval',
    docName: '费用清单',
    type: '多选',
    versionManaged: false,
    required: true,
    fileFormats: ['PDF', 'Excel(xls/xlsx)', 'Word(doc/docx)'],
    fileSize: 50,
    fileSizeUnit: 'MB',
    fileCount: 5,
    archived: true,
    remark: '必传',
    templateFile: '费用清单模板.xlsx',
    enabled: true,
  },
  {
    id: 'se-att-kpi',
    nodeId: 'self-eval',
    docName: '功能和技术经济指标考核表',
    type: '多选',
    versionManaged: false,
    required: false,
    fileFormats: ['PDF', 'Word(doc/docx)', 'Excel(xls/xlsx)'],
    fileSize: 50,
    fileSizeUnit: 'MB',
    fileCount: 5,
    archived: true,
    remark: '涉及必传',
    templateFile: '功能和技术经济指标考核表模板.xlsx',
    enabled: true,
  },
  {
    id: 'se-att-test',
    nodeId: 'self-eval',
    docName: '相关的检测报告及验收记录',
    type: '多选',
    versionManaged: false,
    required: false,
    fileFormats: ['PDF', 'Word(doc/docx)', '图片(jpg/png/bmp)'],
    fileSize: 50,
    fileSizeUnit: 'MB',
    fileCount: 10,
    archived: true,
    remark: '涉及必传',
    templateFile: '',
    enabled: true,
  },
  {
    id: 'se-att-hottest',
    nodeId: 'self-eval',
    docName: '热试车报告',
    type: '多选',
    versionManaged: false,
    required: false,
    fileFormats: ['PDF', 'Word(doc/docx)', '图片(jpg/png/bmp)'],
    fileSize: 50,
    fileSizeUnit: 'MB',
    fileCount: 5,
    archived: true,
    remark: '涉及必传',
    templateFile: '',
    enabled: true,
  },
  {
    id: 'se-att-equip',
    nodeId: 'self-eval',
    docName: '设备验收报告',
    type: '多选',
    versionManaged: false,
    required: false,
    fileFormats: ['PDF', 'Word(doc/docx)', '图片(jpg/png/bmp)'],
    fileSize: 50,
    fileSizeUnit: 'MB',
    fileCount: 5,
    archived: true,
    remark: '涉及必传',
    templateFile: '',
    enabled: true,
  },
  {
    id: 'se-att-report',
    nodeId: 'self-eval',
    docName: '自评价报告（PDF）',
    type: '单选',
    versionManaged: false,
    required: true,
    fileFormats: ['PDF'],
    fileSize: 50,
    fileSizeUnit: 'MB',
    fileCount: 3,
    archived: true,
    remark: '必传：签字盖章后的自评价报告 PDF',
    templateFile: '自评价报告模板.docx',
    enabled: true,
  },
  {
    id: 'se-att-other',
    nodeId: 'self-eval',
    docName: '其它（项目的获奖证书等）',
    type: '多选',
    versionManaged: false,
    required: false,
    fileFormats: ['PDF', 'Word(doc/docx)', '图片(jpg/png/bmp)'],
    fileSize: 50,
    fileSizeUnit: 'MB',
    fileCount: 10,
    archived: false,
    remark: '涉及必传：如有获奖证书等材料时上传',
    templateFile: '',
    enabled: true,
  },
];

/** 与 AttachmentConfig 对齐的轻量类型，避免循环依赖 */
export interface AttachmentConfigLike {
  id: string;
  nodeId: string;
  docName: string;
  type: string;
  versionManaged: boolean;
  required: boolean;
  fileFormats: string[];
  fileSize: number;
  fileSizeUnit: 'MB' | 'GB';
  fileCount: number;
  archived: boolean;
  remark: string;
  templateFile: string;
  enabled: boolean;
}

/** 自评填报表单（按图1栏目） */
export interface SelfEvalFillForm {
  projectId: string;
  itemId: string;
  // 基本信息
  projectName: string;
  approvalNo: string;
  planNo: string;
  projectType: string;
  ownerUnit: string;
  supervisorUnit: string;
  projectManager: string;
  // 立项信息
  approvalDate: string;
  approvalAmount: number;
  actualApprovalAmount: number;
  fundSource: string;
  approvalDesc: string;
  // 建设目标
  goalDesc: string;
  goalStatus: string;
  targetValue: string;
  actualValue: string;
  goalAnalysis: string;
  goalDeviation: string;
  // 进度
  planStart: string;
  actualStart: string;
  planEnd: string;
  actualEnd: string;
  scheduleDeviation: string;
  // 投资
  totalInvest: number;
  approvedBudget: number;
  actualSpend: number;
  fundProgress: string;
  // 招标采购
  procureMethod: string;
  bidResult: string;
  contractAmount: number;
  // 技术 / 管理 / 效益
  techImpl: string;
  managementDesc: string;
  econBenefit: string;
  socialBenefit: string;
  // 问题与经验
  problems: string;
  lessons: string;
  // 结论
  conclusion: string;
  selfScore: number;
  // 元信息
  notifyPerson: string;
  evaluator: string;
  shouldEndTime: string;
  evalStatus: string;
}

export function getSelfEvalFillForm(projectId: string, itemId: string): SelfEvalFillForm | null {
  const project = postEvalProjects.find((p) => p.id === projectId);
  if (!project) return null;
  const item = evalItems[projectId]?.find((ei) => ei.id === itemId);
  const amtWan = Math.round(project.approvalAmount / 10000);
  return {
    projectId,
    itemId,
    projectName: project.projectName,
    approvalNo: project.approvalNo,
    planNo: project.planNo,
    projectType: project.projectType,
    ownerUnit: project.ownerUnit,
    supervisorUnit: project.supervisorUnit,
    projectManager: project.projectManager,
    approvalDate: project.approvalDate,
    approvalAmount: project.approvalAmount,
    actualApprovalAmount: project.actualApprovalAmount,
    fundSource: '企业自筹',
    approvalDesc: project.approvalDesc,
    goalDesc: `${project.approvalDesc}，形成设计产能并稳定达产。`,
    goalStatus: '已完成',
    targetValue: '设计产能100%',
    actualValue: '达产率102%',
    goalAnalysis: '建设内容按立项批复全部完成，主要技术经济指标达到或优于设计值，项目目标总体实现。',
    goalDeviation: '局部辅助设施按现场条件微调，不影响总体目标实现。',
    planStart: '2023-04-01',
    actualStart: '2023-04-08',
    planEnd: '2024-03-31',
    actualEnd: '2024-03-20',
    scheduleDeviation: '提前11天完工',
    totalInvest: project.approvalAmount,
    approvedBudget: project.approvalAmount,
    actualSpend: Math.round(project.actualApprovalAmount * 0.97),
    fundProgress: '97%',
    procureMethod: '公开招标',
    bidResult: '中标',
    contractAmount: Math.round(project.approvalAmount * 0.92),
    techImpl: '采用成熟可靠工艺路线，关键设备选型合理，调试一次成功，运行稳定。',
    managementDesc: '建立项目管理制度与质量、安全、进度控制体系，过程资料齐全，无重大质量安全事故。',
    econBenefit: `预计年增效益约${Math.max(80, Math.round(amtWan * 0.08))}万元，投资回收期约3.5年，内部收益率达18%以上。`,
    socialBenefit: '改善现场作业环境，降低能耗与排放，提升本质安全水平，社会效益明显。',
    problems: '部分甲供材料到货滞后约两周，通过调整工序交叉作业消化影响。',
    lessons: '应提前锁定长周期设备供货计划；设计联络会应充分确认接口条件。',
    conclusion: '项目建设目标基本实现，质量、安全、环保可控，建议按程序转入专评。',
    selfScore: project.selfScore ?? 90,
    notifyPerson: item?.smsNotify1 || project.projectManager,
    evaluator: item?.designatedPerson || project.projectManager,
    shouldEndTime: item?.shouldEndDate || '',
    evalStatus: item?.evalStatus || '自评中',
  };
}

// 自评数据（旧表格式，专评/综评等仍可复用部分逻辑）
export function getSelfEvalData(projectId: string, itemId: string): SelfEvalData | null {
  const project = postEvalProjects.find(p => p.id === projectId);
  if (!project) return null;
  const item = evalItems[projectId]?.find(ei => ei.id === itemId);
  if (!item) return null;

  return {
    projectId, itemId,
    planContent: `${project.approvalDesc}`,
    planAchievement: '已按计划完成全部建设内容，各项指标达到设计要求，设备运行稳定，生产能力满足预期。',
    planDiff: '实际建设过程中新增了部分辅助设施，属于正常设计优化调整。',
    planScore: 25,
    qualityAccept: '是', qualityRectify: '无', qualityRectifyDetail: '', qualityEquipAccept: '是', qualityHotTest: '是',
    qualityScore: 20,
    techTarget: '达到行业领先技术水平，关键工艺指标满足设计要求。',
    techAchievement: '项目技术目标已全面实现，主要技术指标超过设计值，部分指标达到国内先进水平。',
    techDiffRate: '+5.2%', techScore: 15,
    benefitEffect: '项目投资回收期约3.5年，内部收益率达18.6%，经济效益显著。',
    benefitAchievement: '项目投产后产能提升12%，单位产品能耗降低8%，年节约成本约320万元，效益效果超出预期。',
    benefitDiffRate: '+3.1%', benefitScore: 18,
    otherTarget: '环保排放达标，安全生产零事故。',
    otherAchievement: '环保排放指标优于国家标准要求，建设期间及投产后均未发生安全事故。',
    otherDiffRate: '+2.5%', otherScore: 14,
    budgetCost: project.approvalAmount,
    actualCost: Math.round(project.approvalAmount * 0.97),
    costDiffRate: '-3.0%', costScore: 8,
    budgetDuration: '12个月',
    actualDuration: '11.5个月',
    durationDiffRate: '-4.2%', durationScore: 7,
    safetyStatus: '安全施工情况良好，全过程无安全事故发生。',
    smsNotify: item.smsNotify1,
    evaluator: item.designatedPerson,
    shouldEndTime: item.shouldEndDate,
    actualEvalTime: item.actualEndDate || '2024-03-05',
    shouldConfirmTime: '2024-03-15',
    evalStatus: item.evalStatus,
    isDelay: item.isDelayed, delayDate: item.delayedTo, delayReason: item.delayReason,
    approvalNodes: [
      { seq: 1, nodeName: '本单位分管领导', reviewer: '刘志刚', status: 'approved', opinion: '自评内容详实，数据准确，同意。', time: '2024-03-06' },
      { seq: 2, nodeName: '事业部中层领导', reviewer: '李志明', status: 'approved', opinion: '自评客观公正，同意转专评。', time: '2024-03-07' },
      { seq: 3, nodeName: '总师室', reviewer: '赵明辉', status: 'approved', opinion: '审核通过。', time: '2024-03-08' },
    ],
  };
}

// 专评数据
export function getProfEvalData(projectId: string, itemId: string): ProfEvalData | null {
  const project = postEvalProjects.find(p => p.id === projectId);
  if (!project) return null;
  const item = evalItems[projectId]?.find(ei => ei.id === itemId);
  if (!item) return null;

  const isBenefitEval = item.evalFunction === '财务效益';

  return {
    projectId, itemId,
    planContent: project.approvalDesc,
    profOpinion: item.evalStatus === '已确认'
      ? `经专业评审，该项目${project.approvalDesc}的施工质量、技术指标、安全环保等方面均达到设计要求和行业标准，${item.evalFunction}综合评价合格，建议通过专业评价。`
      : '',
    argumentOpinion: `根据项目论证阶段专业部门审批意见，该项目${project.approvalDesc}经${isBenefitEval ? '财务部、总师室' : '相关专业部门'}审核，项目技术方案可行，投资估算合理，效益预测数据真实可靠，同意进入后评价阶段。`,
    instructionOpinion: item.evalStatus === '已确认'
      ? `经审核，${item.evalFunction}专评内容全面、数据详实，专业考评意见客观公正，同意通过专业评价。`
      : '',
    declareBenefit: isBenefitEval ? `${(project.approvalAmount * 0.15 / 10000).toFixed(2)}` : '',
    reviewBenefit: isBenefitEval ? `${(project.approvalAmount * 0.143 / 10000).toFixed(2)}` : '',
    approvalNodes: item.evalStatus === '已确认' ? [
      { seq: 1, nodeName: '本单位分管领导', reviewer: '刘志刚', status: 'approved', opinion: '专评意见客观，同意。', time: '2024-03-14' },
      { seq: 2, nodeName: '事业部中层领导', reviewer: '李志明', status: 'approved', opinion: '同意。', time: '2024-03-15' },
    ] : [],
  };
}

// 综评数据
export function getCompEvalData(projectId: string, itemId: string): CompEvalData | null {
  const project = postEvalProjects.find(p => p.id === projectId);
  if (!project) return null;
  const item = evalItems[projectId]?.find(ei => ei.id === itemId);
  if (!item) return null;

  return {
    projectId, itemId,
    planContent: project.approvalDesc,
    planAchievement: '已按计划完成全部建设内容，经过自评和专评确认，各项指标达到设计要求。',
    planDiff: '经综合评价审核，差异内容属于正常设计优化调整，不影响总体目标实现。',
    planScore: 23,
    qualityAccept: '是', qualityRectify: '无', qualityRectifyDetail: '', qualityEquipAccept: '是', qualityHotTest: '是',
    qualityScore: 18,
    techTarget: '项目技术目标已全面实现。',
    techAchievement: '经综合评价审核，技术目标实现情况良好，关键指标超设计值。',
    techDiffRate: '+5.0%', techScore: 14,
    benefitEffect: '经济效益显著，投资回收期合理。',
    benefitAchievement: '经财务部门核算数据确认，项目经济效益达标。',
    benefitDiffRate: '+3.0%', benefitScore: 17,
    otherTarget: '环保安全达标。',
    otherAchievement: '环保安全指标全面达标。',
    otherDiffRate: '+2.3%', otherScore: 13,
    budgetCost: project.approvalAmount,
    actualCost: Math.round(project.approvalAmount * 0.965),
    costDiffRate: '-3.5%', costScore: 8,
    budgetDuration: '12个月',
    actualDuration: '11.5个月',
    durationDiffRate: '-4.2%', durationScore: 6,
    safetyStatus: '安全施工情况良好。',
    profOpinion: '经专业评审确认，项目施工质量、技术指标、安全环保等方面均达到设计要求和行业标准，综合评价合格。',
    approvalNodes: [
      { seq: 1, nodeName: '本单位分管领导', reviewer: '刘志刚', status: 'approved', opinion: '综评内容全面客观。', time: '2024-03-20' },
      { seq: 2, nodeName: '事业部中层领导', reviewer: '李志明', status: 'approved', opinion: '同意综评结论。', time: '2024-03-21' },
      { seq: 3, nodeName: '总师室', reviewer: '赵明辉', status: 'approved', opinion: '审核通过，项目后评价完成。', time: '2024-03-22' },
    ],
  };
}

/** 综评页自动带入的专评意见（按 PROF_EVAL_ITEM_NAMES） */
export function getCompProfOpinions(projectId: string): { name: string; opinion: string; status: string }[] {
  const items = evalItems[projectId] || [];
  return PROF_EVAL_ITEM_NAMES.map((name) => {
    const hit = items.find((i) => i.evalType === '专业评价' && i.evalFunction === name);
    const done = hit?.evalStatus === '已确认';
    const opinion = done
      ? `【${name}】专业评价已完成：该专项指标符合设计与规范要求，过程可控，同意通过。`
      : hit?.evalStatus
        ? `【${name}】当前状态：${hit.evalStatus}，意见待专评确认后自动带入。`
        : `【${name}】暂无专评任务，系统预留自动带入位。`;
    return { name, opinion, status: hit?.evalStatus || '未评价' };
  });
}

// 获取审批详情
export function getApprovalDetail(bizType: string): { approvalNo: string; applicant: string; applyTime: string; nodes: ApprovalNode[] } {
  return {
    approvalNo: `SP-2024-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
    applicant: '系统用户',
    applyTime: '2024-03-01',
    nodes: [
      { seq: 1, nodeName: '本单位分管领导', reviewer: '刘志刚', status: 'approved', opinion: '同意。', time: '2024-03-02' },
      { seq: 2, nodeName: '事业部中层领导', reviewer: '李志明', status: 'approved', opinion: '同意。', time: '2024-03-03' },
      { seq: 3, nodeName: '总师室', reviewer: '赵明辉', status: 'approved', opinion: '批准。', time: '2024-03-05' },
    ],
  };
}

// 评价详情完整数据（自评+专评+综评汇总）
export function getEvalDetailData(projectId: string, itemId: string) {
  const self = getSelfEvalData(projectId, itemId);
  const prof = getProfEvalData(projectId, itemId);
  const comp = getCompEvalData(projectId, itemId);
  const project = postEvalProjects.find(p => p.id === projectId);
  const item = evalItems[projectId]?.find(ei => ei.id === itemId);
  return { self, prof, comp, project, item };
}

/** 列印报告类型：自评 / 综评 */
export type EvalReportMode = 'self' | 'comp';

export interface EvalReportProfOpinion {
  name: string;
  opinion: string;
}

/** 评价报告单预览/打印演示数据（对齐综合评价报告表结构） */
export interface EvalReportData {
  mode: EvalReportMode;
  title: string;
  approvalNo: string;
  projectName: string;
  approvalDate: string;
  projectType: string;
  ownerUnit: string;
  supervisorUnit: string;
  projectManager: string;
  contactPhone: string;
  planContent: string;
  planAchievement: string;
  planDiff: string;
  planScore: number;
  qualityAccept: string;
  qualityRectify: string;
  qualityEquipAccept: string;
  qualityHotTest: string;
  qualityScore: number;
  techTarget: string;
  techAchievement: string;
  techDiffRate: string;
  techScore: number;
  benefitEffect: string;
  benefitAchievement: string;
  benefitDiffRate: string;
  benefitScore: number;
  otherTarget: string;
  otherAchievement: string;
  otherDiffRate: string;
  otherScore: number;
  budgetCostLabel: string;
  actualCostLabel: string;
  costSaveRate: string;
  costScore: number;
  budgetDuration: string;
  actualDuration: string;
  durationRate: string;
  durationScore: number;
  safetyStatus: string;
  safetyFacility: string;
  safetyScore: number;
  innovateDesc: string;
  innovateScore: number;
  lessonContent: string;
  lessonScore: number;
  suggestContent: string;
  suggestScore: number;
  totalScore: number;
  grade: string;
  /** 综评才有；不含已删除的智能化、环境提升 */
  profOpinions: EvalReportProfOpinion[];
  opinionLabel: string;
  opinion: string;
  evalDept: string;
  evalDate: string;
}

function formatAmtWan(n: number): string {
  return `${(n / 10000).toFixed(2)} 万元`;
}

/** 生成自评/综评报告单演示数据（系统带出字段自动回显） */
export function getEvalReportData(
  projectId: string,
  mode: EvalReportMode,
): EvalReportData | null {
  const project = postEvalProjects.find((p) => p.id === projectId);
  if (!project) return null;

  const items = evalItems[projectId] || [];
  const selfItem = items.find((i) => i.evalType === '自评价');
  const compItem = items.find((i) => i.evalType === '综合评价');
  const self = getSelfEvalData(projectId, selfItem?.id || '');
  const comp = getCompEvalData(projectId, compItem?.id || '');
  const fill = getSelfEvalFillForm(projectId, selfItem?.id || '');
  const base = mode === 'comp' && comp ? comp : self;
  if (!base) return null;

  const totalScore =
    mode === 'comp'
      ? project.compScore ??
        (base.planScore +
          base.qualityScore +
          base.techScore +
          base.benefitScore +
          base.otherScore +
          base.costScore +
          base.durationScore)
      : project.selfScore ??
        (base.planScore +
          base.qualityScore +
          base.techScore +
          base.benefitScore +
          base.otherScore +
          base.costScore +
          base.durationScore);

  const grade = getEvalScoreGrade(totalScore)?.label || '合格';
  const profOpinions: EvalReportProfOpinion[] =
    mode === 'comp'
      ? getCompProfOpinions(projectId).map((p) => ({
          name: p.name,
          opinion: p.opinion,
        }))
      : [];

  const evalDate =
    mode === 'comp'
      ? compItem?.actualEndDate || '2024-04-05'
      : selfItem?.actualEndDate || '2024-03-10';

  return {
    mode,
    title:
      mode === 'comp'
        ? `${project.projectName}综合评价报告`
        : `${project.projectName}自我评价报告`,
    approvalNo: project.approvalNo,
    projectName: project.projectName,
    approvalDate: project.approvalDate,
    projectType: project.projectType,
    ownerUnit: project.ownerUnit,
    supervisorUnit: project.supervisorUnit,
    projectManager: project.projectManager,
    contactPhone: '138****5678',
    planContent: base.planContent || project.approvalDesc,
    planAchievement: base.planAchievement,
    planDiff: base.planDiff,
    planScore: base.planScore,
    qualityAccept: base.qualityAccept === '是' ? '验收合格' : '未验收合格',
    qualityRectify:
      base.qualityRectify === '无' || !base.qualityRectifyDetail
        ? '无重大整改项'
        : base.qualityRectifyDetail,
    qualityEquipAccept: base.qualityEquipAccept === '是' ? '设备验收通过' : '设备未验收',
    qualityHotTest: base.qualityHotTest === '是' ? '热负荷试车完成' : '未开展热负荷试车',
    qualityScore: base.qualityScore,
    techTarget: base.techTarget,
    techAchievement: base.techAchievement,
    techDiffRate: base.techDiffRate,
    techScore: base.techScore,
    benefitEffect: base.benefitEffect,
    benefitAchievement: base.benefitAchievement,
    benefitDiffRate: base.benefitDiffRate,
    benefitScore: base.benefitScore,
    otherTarget: base.otherTarget,
    otherAchievement: base.otherAchievement,
    otherDiffRate: base.otherDiffRate,
    otherScore: base.otherScore,
    budgetCostLabel: formatAmtWan(base.budgetCost),
    actualCostLabel: formatAmtWan(base.actualCost),
    costSaveRate: base.costDiffRate.replace('-', '') || '3.0%',
    costScore: base.costScore,
    budgetDuration: base.budgetDuration,
    actualDuration: base.actualDuration,
    durationRate: base.durationDiffRate,
    durationScore: base.durationScore,
    safetyStatus: base.safetyStatus,
    safetyFacility: '项目安全设施按方案到位，临边防护、消防器材及警示标识齐全。',
    safetyScore: 5,
    innovateDesc:
      fill?.techImpl ||
      '应用成熟工艺优化及局部技术创新，关键设备选型合理，调试一次成功。',
    innovateScore: 1,
    lessonContent:
      fill?.lessons ||
      '应提前锁定长周期设备供货计划；设计联络会应充分确认接口条件。',
    lessonScore: 0,
    suggestContent:
      fill?.conclusion ||
      '建议加强过程资料闭环与效益跟踪复核，持续巩固达产达效成果。',
    suggestScore: 0,
    totalScore: Number(totalScore.toFixed(1)),
    grade,
    profOpinions,
    opinionLabel: mode === 'comp' ? '综评意见' : '自评意见',
    opinion:
      mode === 'comp'
        ? '综合自评与专评结果，项目建设目标基本实现，质量、安全、环保可控，同意通过综合评价。'
        : fill?.conclusion ||
          '项目建设目标基本实现，质量、安全、环保可控，自评结论客观，建议按程序转入专评。',
    evalDept: mode === 'comp' ? '总师室 / 工程管理部' : project.ownerUnit,
    evalDate,
  };
}