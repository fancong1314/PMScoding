import { estimateProjects } from './estimateManagementMocks';
import { initiationOverviewRecords } from './initiationOverviewMocks';

export interface ProjectForRequirement {
  id: string;
  approvalNo: string;
  planNo: string;
  name: string;
  description: string;
  /** 项目大类：新建/技改/营缮/零固 */
  majorType: string;
  projectType: string;
  budgetAmount: number;
  preBudgetAmount: number;
  actualBudgetAmount: number;
  originalContractAmount: number;
  revisedContractAmount: number;
  completedAmount: number;
  settledAmount: number;
  accountedAmount: number;
  fixedAmount: number;
  approvalDate: string;
  ownerUnit: string;
  implementUnit: string;
  projectManager: string;
  projectManagerPhone: string;
  startDate: string;
  endDate: string;
  /** 关联项目总览详情 id，用于名称跳转 */
  overviewId: string;
  isEnvAssessment: boolean;
}

export interface DemandDetail {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  durationDays: number;
  contractMethod: string;
  estimatedAmount: number;
  remark: string;
  usageUnit: string;
  selected: boolean;
}

export interface OccupationDetail {
  estimateId: string;
  estimateName: string;
  estimateAmount: number;
  occupiedAmount: number;
  remainingAmount: number;
  materialOccupiedAmount: number;
  demandOccupiedAmount: number;
  isLastDemand: boolean;
  level: number;
  parentId: string | null;
}

/** 需求金额分项（图1费用表） */
export interface DemandFeeLine {
  feeType: string;
  actualAmount: number;
  occupiedAmount: number;
  availableAmount: number;
  budgetAmount: number;
}

export interface EngineeringDemand {
  id: string;
  projectId: string;
  demandNo: string;
  demandName: string;
  approvalNo: string;
  department: string;
  demandType: string;
  demandTypeLevel2?: string;
  /** 紧急程度：常规 / 特急件 / 急件 */
  urgencyLevel: string;
  /** 是否框架合同（零星工程需求申报使用） */
  isFrameworkContract?: boolean;
  purchaseCategory: string;
  demandDept: string;
  purchaseMethod: string;
  /** 报价方式 */
  quotationMethod: string;
  /** 计划招标时间 */
  planBidDate: string;
  /** 是否推荐供应商 */
  recommendSupplier: boolean;
  /** 推荐供应商名称 */
  supplierName: string;
  /** 推荐供应商 SAP 编号 */
  supplierSapNo: string;
  /** 情况说明 */
  situationDesc: string;
  remark: string;
  /** 申请人 */
  applicant: string;
  /** 申请时间 */
  applyTime: string;
  /** 需求金额分项 */
  feeLines: DemandFeeLine[];
  hasMaterial: boolean;
  demandAmount: number;
  planAmount: number;
  materialAmount: number;
  /** @deprecated 使用 situationDesc */
  demandReason: string;
  /** @deprecated 使用 applicant */
  handler: string;
  isMainContract: boolean;
  status: '新建' | '审批中' | '已通过' | '已驳回' | '已撤回' | '已撤销';
  createTime: string;
  creator: string;
  details: DemandDetail[];
  occupationDetails: OccupationDetail[];
  approvalFlow?: ApprovalFlowConfig;
  approvalRecords?: ApprovalRecord[];
  internalAttachments: string[];
  externalAttachments: string[];
}

export interface ApprovalFlowNode {
  id: string;
  nodeNo: number;
  nodeName: string;
  approverType: '指定人员' | '指定角色' | '部门负责人' | '部门领导';
  approver?: string;
  approverRole?: string;
  approvalMethod: '单人审批' | '会签审批';
  countersignRule?: '全部通过' | '一人通过即可';
  hasCondition: boolean;
  conditionField?: string;
  conditionOperator?: string;
  conditionValue?: string;
}

export interface ApprovalFlowConfig {
  flowName: string;
  nodes: ApprovalFlowNode[];
}

export interface ApprovalRecord {
  id: string;
  nodeName: string;
  approver: string;
  action: '发起流程' | '查看' | '核准' | '驳回' | '转办' | '撤销';
  opinion: string;
  time: string;
  status: '已通过' | '已驳回' | '待审批' | '已撤销';
}

export const demandTypes = ['建筑', '安装', '设备', '信息化', '技术服务', '环境提升'];
export const demandTypeLevel2Map: Record<string, string[]> = {
  工程建设: ['A建筑', 'B安装', 'E总承包(EPC)', 'F勘察', 'L设计', 'LEP', 'X技术集成', 'Y绿化'],
};
/** 需求紧急程度 */
export const urgencyLevels = ['常规', '特急件', '急件'] as const;
export const purchaseCategories = ['工程', '设备', '材料', '服务', '其他'];
export const demandDepts = ['信息部', '工程管理部', '设备管理部', '安全环保部', '基建部', '技术中心', '能源环保部', '采购部'];
export const purchaseMethods = ['公开招标', '邀请招标', '竞争性谈判', '竞争性磋商', '询价', '单一来源'];
export const quotationMethods = ['综合单价', '费率', 'EMC', '总价承包'] as const;
export const recommendSuppliers = [
  { name: '江苏金恒', sapNo: 'SAP10001' },
  { name: '中国五冶', sapNo: 'SAP10002' },
  { name: '中冶京诚', sapNo: 'SAP10003' },
  { name: '中冶南方', sapNo: 'SAP10004' },
  { name: '中冶武汉冶建', sapNo: 'SAP10005' },
];
export const DEMAND_FEE_TYPES = ['建筑施工费', '设计费', '设备费', '其他费用'] as const;
export const contractMethods = ['总包', '分包', '单项承包', '联合体承包', 'EPC总承包', '设计施工总承包'];
export const units = ['吨', '立方米', '米', '平方米', '台', '套', '个', '项', '公里', '公斤'];
export const usageUnits = ['炼铁事业部', '炼钢事业部', '轧钢事业部', '能源环保部', '设备部', '安全能环部', '技术中心', '基建部'];
export const handlers = ['张明远', '李建国', '王志强', '赵卫东', '陈建华', '刘伟', '孙伟', '周洋'];

export function generateDemandFeeLines(seed = 0): DemandFeeLine[] {
  return DEMAND_FEE_TYPES.map((feeType, i) => {
    const actual = [860000, 520000, 1240000, 180000][i] + seed * 1000;
    const occupied = Math.floor(actual * (0.35 + (i % 3) * 0.1));
    const available = Math.max(0, actual - occupied);
    const budget = i === 0 ? Math.floor(available * 0.6) : i === 3 ? 0 : Math.floor(available * 0.45);
    return { feeType, actualAmount: actual, occupiedAmount: occupied, availableAmount: available, budgetAmount: budget };
  });
}

export function calcDemandAmountTotal(lines: DemandFeeLine[]): number {
  return lines.reduce((s, l) => s + (Number(l.budgetAmount) || 0), 0);
}

function generateDemandDetails(): DemandDetail[] {
  const descs = [
    '高炉本体耐材砌筑', '热风炉设备基础施工', '煤气净化系统管道安装', '转炉设备基础及钢结构', '轧机主传动装置安装',
    '自动化控制系统编程调试', '原料场智能化设备采购', '环保除尘设施土建施工', '余热发电锅炉安装',
    '污水处理厂设备采购及安装',
  ];
  const units = ['吨', '立方米', '套', '米', '台', '项', '平方米'];
  const contractMethods = ['总包', '分包', '单项承包', 'EPC总承包'];
  const usageUnits = ['炼铁事业部', '炼钢事业部', '轧钢事业部', '能源环保部'];
  const details: DemandDetail[] = [];
  for (let i = 0; i < 4; i++) {
    details.push({
      id: `detail-${i + 1}`,
      description: descs[i % descs.length],
      quantity: Math.floor(Math.random() * 1000) + 10,
      unit: units[i % units.length],
      durationDays: Math.floor(Math.random() * 180) + 30,
      contractMethod: contractMethods[i % contractMethods.length],
      estimatedAmount: Math.floor(Math.random() * 500000) + 50000,
      remark: i % 2 === 0 ? '需考虑施工季节性因素' : '',
      usageUnit: usageUnits[i % usageUnits.length],
      selected: false,
    });
  }
  return details;
}

export function generateOccupationDetails(): OccupationDetail[] {
  const items: OccupationDetail[] = [
    { estimateId: 'est1-1', estimateName: '工程费用', estimateAmount: 2436000, occupiedAmount: 2100000, remainingAmount: 336000, materialOccupiedAmount: 0, demandOccupiedAmount: 0, isLastDemand: false, level: 1, parentId: null },
    { estimateId: 'est1-1-1', estimateName: '制氧厂配套管线', estimateAmount: 2436000, occupiedAmount: 2100000, remainingAmount: 336000, materialOccupiedAmount: 0, demandOccupiedAmount: 0, isLastDemand: false, level: 2, parentId: 'est1-1' },
    { estimateId: 'est1-1-2', estimateName: '建筑工程费', estimateAmount: 1020000, occupiedAmount: 950000, remainingAmount: 70000, materialOccupiedAmount: 0, demandOccupiedAmount: 0, isLastDemand: false, level: 2, parentId: 'est1-1' },
    { estimateId: 'est1-1-2-1', estimateName: '土建及基础费用', estimateAmount: 1020000, occupiedAmount: 950000, remainingAmount: 70000, materialOccupiedAmount: 0, demandOccupiedAmount: 50000, isLastDemand: false, level: 3, parentId: 'est1-1-2' },
    { estimateId: 'est1-1-3', estimateName: '安装工程费', estimateAmount: 595000, occupiedAmount: 480000, remainingAmount: 115000, materialOccupiedAmount: 0, demandOccupiedAmount: 0, isLastDemand: false, level: 2, parentId: 'est1-1' },
    { estimateId: 'est1-1-3-1', estimateName: '施工安装费', estimateAmount: 595000, occupiedAmount: 480000, remainingAmount: 115000, materialOccupiedAmount: 0, demandOccupiedAmount: 80000, isLastDemand: false, level: 3, parentId: 'est1-1-3' },
    { estimateId: 'est1-1-4', estimateName: '设备工器具购置费', estimateAmount: 821000, occupiedAmount: 670000, remainingAmount: 151000, materialOccupiedAmount: 0, demandOccupiedAmount: 0, isLastDemand: false, level: 2, parentId: 'est1-1' },
    { estimateId: 'est1-1-4-1', estimateName: '材料费用', estimateAmount: 591000, occupiedAmount: 470000, remainingAmount: 121000, materialOccupiedAmount: 0, demandOccupiedAmount: 0, isLastDemand: false, level: 3, parentId: 'est1-1-4' },
    { estimateId: 'est1-1-4-2', estimateName: '备件费用', estimateAmount: 230000, occupiedAmount: 200000, remainingAmount: 30000, materialOccupiedAmount: 0, demandOccupiedAmount: 0, isLastDemand: false, level: 3, parentId: 'est1-1-4' },
    { estimateId: 'est1-2', estimateName: '工程建设其他费', estimateAmount: 164000, occupiedAmount: 200000, remainingAmount: 79000, materialOccupiedAmount: 0, demandOccupiedAmount: 0, isLastDemand: false, level: 1, parentId: null },
    { estimateId: 'est1-2-1', estimateName: '设计费', estimateAmount: 115000, occupiedAmount: 150000, remainingAmount: 44000, materialOccupiedAmount: 0, demandOccupiedAmount: 30000, isLastDemand: false, level: 2, parentId: 'est1-2' },
    { estimateId: 'est1-2-2', estimateName: '监理费', estimateAmount: 49000, occupiedAmount: 50000, remainingAmount: 35000, materialOccupiedAmount: 0, demandOccupiedAmount: 0, isLastDemand: false, level: 2, parentId: 'est1-2' },
    { estimateId: 'est1-3', estimateName: '预备费', estimateAmount: 0, occupiedAmount: 0, remainingAmount: 0, materialOccupiedAmount: 0, demandOccupiedAmount: 0, isLastDemand: false, level: 1, parentId: null },
    { estimateId: 'est1-4', estimateName: '结余费', estimateAmount: 0, occupiedAmount: 0, remainingAmount: 0, materialOccupiedAmount: 0, demandOccupiedAmount: 0, isLastDemand: false, level: 1, parentId: null },
  ];
  return items;
}

function generateApprovalFlow(): ApprovalFlowConfig {
  return {
    flowName: '工程需求审批-REQ-001-20260601',
    nodes: [
      {
        id: 'node-1',
        nodeNo: 1,
        nodeName: '部门负责人审批',
        approverType: '指定人员',
        approver: '李建国',
        approvalMethod: '单人审批',
        hasCondition: false,
      },
      {
        id: 'node-2',
        nodeNo: 2,
        nodeName: '分管领导审批',
        approverType: '指定人员',
        approver: '王志强',
        approvalMethod: '单人审批',
        hasCondition: false,
      },
      {
        id: 'node-3',
        nodeNo: 3,
        nodeName: '工程管理部审批',
        approverType: '指定角色',
        approverRole: '工程管理员',
        approvalMethod: '会签审批',
        countersignRule: '全部通过',
        hasCondition: false,
      },
    ],
  };
}

function generateApprovalRecords(): ApprovalRecord[] {
  return [
    { id: 'rec-1', nodeName: '发起人', approver: '张明远', action: '发起流程', opinion: '提交工程需求审批', time: '2026-05-15 10:00:00', status: '已通过' },
    { id: 'rec-2', nodeName: '部门负责人审批', approver: '李建国', action: '核准', opinion: '需求合理，同意审批', time: '2026-05-15 14:00:00', status: '已通过' },
    { id: 'rec-3', nodeName: '分管领导审批', approver: '王志强', action: '核准', opinion: '金额在预算范围内，同意', time: '2026-05-16 09:00:00', status: '已通过' },
    { id: 'rec-4', nodeName: '工程管理部审批', approver: '赵卫东', action: '核准', opinion: '符合工程规范要求', time: '2026-05-16 16:00:00', status: '已通过' },
  ];
}

function generateApprovalRecordsRejected(): ApprovalRecord[] {
  return [
    { id: 'rec-1', nodeName: '发起人', approver: '张明远', action: '发起流程', opinion: '提交工程需求审批', time: '2026-05-20 10:00:00', status: '已通过' },
    { id: 'rec-2', nodeName: '部门负责人审批', approver: '李建国', action: '驳回', opinion: '需求金额超出预算范围，请重新调整', time: '2026-05-20 14:00:00', status: '已驳回' },
  ];
}

function generateApprovalRecordsPending(): ApprovalRecord[] {
  return [
    { id: 'rec-1', nodeName: '发起人', approver: '张明远', action: '发起流程', opinion: '提交工程需求审批', time: '2026-05-25 10:00:00', status: '已通过' },
    { id: 'rec-2', nodeName: '部门负责人审批', approver: '李建国', action: '核准', opinion: '需求合理', time: '2026-05-25 14:00:00', status: '已通过' },
    { id: 'rec-3', nodeName: '分管领导审批', approver: '王志强', action: '查看', opinion: '', time: '', status: '待审批' },
  ];
}

const statusPool: Array<'新建' | '审批中' | '已通过' | '已驳回' | '已撤回' | '已撤销'> = ['新建', '审批中', '已通过', '已驳回', '已撤回', '新建', '已通过', '新建', '审批中', '已通过', '新建', '已驳回', '已通过', '新建', '审批中'];

/** 需求名称关键词（用户填写部分，≤20 字）；完整名称 = 项目名称 + 关键词 */
const demandNameKeywords = [
  '高炉本体耐材砌筑施工', '转炉设备基础及钢结构', '轧机主传动装置安装', '自动化控制系统编程调试', '原料场智能化设备采购',
  '环保除尘设施土建施工', '余热发电锅炉安装', '污水处理厂设备采购及安装', '配电室高低压设备更新', '办公楼信息化基础设施建设',
  '厂区道路硬化及管网改造', '安全防护设施完善升级', '仓储物流中心建设工程', '环保监测站房建设', '消防系统升级改造',
];

export function buildDemandFullName(projectName: string, keyword: string): string {
  return `${projectName || ''}${keyword || ''}`;
}

/** 从完整需求名称中剥离项目名前缀，得到用户填写的关键词 */
export function extractDemandNameKeyword(fullName: string, projectName: string): string {
  if (!fullName) return '';
  if (projectName && fullName.startsWith(projectName)) {
    return fullName.slice(projectName.length);
  }
  return fullName;
}

/** 列表展示对齐项目总览字段；id 仍用概算项目 id，保证需求清单关联不断 */
export const requirementProjects: ProjectForRequirement[] = estimateProjects.map((p, i) => {
  const ov = initiationOverviewRecords[i % initiationOverviewRecords.length];
  const typeLabel = ov.projectType.includes('-')
    ? ov.projectType.split('-').slice(1).join('-')
    : ov.projectType;
  return {
    id: p.id,
    approvalNo: ov.approvalNo,
    planNo: ov.annualPlanNo || p.planNo,
    name: ov.projectName,
    description: p.description,
    majorType: ov.projectMajorType || p.majorType,
    projectType: typeLabel || p.projectType.replace(/^[A-F]/, ''),
    budgetAmount: Math.round(ov.budgetAmount * 10000),
    preBudgetAmount: p.preBudgetAmount,
    actualBudgetAmount: Math.round(ov.actualAmount * 10000),
    originalContractAmount: Math.round(ov.actualAmount * 10000),
    revisedContractAmount: p.revisedContractAmount,
    completedAmount: p.completedAmount,
    settledAmount: p.settledAmount,
    accountedAmount: p.accountedAmount,
    fixedAmount: p.fixedAmount,
    approvalDate: ov.approvalDate,
    ownerUnit: ov.businessUnit,
    implementUnit: p.implementUnit,
    projectManager: ov.projectManager,
    projectManagerPhone: ov.projectManagerPhone,
    startDate: ov.startDate,
    endDate: ov.endDate,
    overviewId: ov.id,
    isEnvAssessment: p.isEnvAssessment,
  };
});

export const engineeringDemands: EngineeringDemand[] = Array.from({ length: 15 }, (_, i) => {
  const status = statusPool[i % statusPool.length];
  const project = requirementProjects[i % requirementProjects.length];
  const demandType = demandTypes[i % demandTypes.length];
  const feeLines = generateDemandFeeLines(i);
  const demandAmount = calcDemandAmountTotal(feeLines);
  const recommend = i % 4 !== 3;
  const supplier = recommendSuppliers[i % recommendSuppliers.length];
  const applicant = handlers[i % handlers.length];
  const applyTime = `2026-${String(1 + (i % 5)).padStart(2, '0')}-${String(10 + (i % 20)).padStart(2, '0')} 09:00:00`;
  const nameKeyword = demandNameKeywords[i % demandNameKeywords.length];
  const demandFullName = buildDemandFullName(project.name, nameKeyword);
  const situationDesc = `因${project.name}需要，${['施工进度要求', '设备更新需求', '环保标准升级', '技术改造需要'][i % 4]}，需采购${nameKeyword}，预计工期${3 + (i % 6)}个月。`;
  let approvalFlow: ApprovalFlowConfig | undefined;
  let approvalRecords: ApprovalRecord[] | undefined;
  if (status !== '新建' && status !== '已撤回') {
    approvalFlow = generateApprovalFlow();
    if (status === '已通过') {
      approvalRecords = generateApprovalRecords();
    } else if (status === '已驳回') {
      approvalRecords = generateApprovalRecordsRejected();
    } else if (status === '审批中') {
      approvalRecords = generateApprovalRecordsPending();
    }
  }
  return {
    id: `demand-${String(i + 1).padStart(3, '0')}`,
    projectId: project.id,
    demandNo: `REQ-2026-${String(i + 1).padStart(3, '0')}`,
    demandName: demandFullName,
    approvalNo: project.approvalNo,
    department: project.ownerUnit,
    demandType,
    urgencyLevel: urgencyLevels[i % urgencyLevels.length],
    purchaseCategory: purchaseCategories[i % purchaseCategories.length],
    demandDept: demandDepts[i % demandDepts.length],
    purchaseMethod: purchaseMethods[i % purchaseMethods.length],
    quotationMethod: quotationMethods[i % quotationMethods.length],
    planBidDate: `2026-${String(3 + (i % 8)).padStart(2, '0')}-${String(5 + (i % 20)).padStart(2, '0')}`,
    recommendSupplier: recommend,
    supplierName: recommend ? supplier.name : '',
    supplierSapNo: recommend ? supplier.sapNo : '',
    situationDesc,
    remark: i % 2 === 0 ? '需结合现场施工窗口安排招标节点' : '',
    applicant,
    applyTime,
    feeLines,
    hasMaterial: i % 3 === 0,
    demandAmount,
    planAmount: demandAmount,
    materialAmount: 0,
    demandReason: situationDesc,
    handler: applicant,
    isMainContract: i % 5 === 0,
    status,
    createTime: applyTime,
    creator: applicant,
    details: generateDemandDetails(),
    occupationDetails: generateOccupationDetails(),
    approvalFlow,
    approvalRecords,
    internalAttachments: ['技术附件.pdf', '需求支撑材料.pdf'],
    externalAttachments: ['招标公告.pdf'],
  };
});

export function getProjectDemands(projectId: string): EngineeringDemand[] {
  return engineeringDemands.filter((d) => d.projectId === projectId);
}

export function getDemandById(demandId: string): EngineeringDemand | undefined {
  return engineeringDemands.find((d) => d.id === demandId);
}

export function getRequirementProjectById(projectId: string): ProjectForRequirement | undefined {
  return requirementProjects.find((p) => p.id === projectId);
}

/** 零星工程需求计划演示名称（不挂立项/项目） */
const sporadicDemandNames = [
  '炼铁厂出铁场地坪修补零星施工',
  '炼钢厂平台护栏更换零星施工',
  '热轧液压站管道防腐补涂',
  '动力厂配电室接地照明整改',
  '原料通廊托辊支架检修',
  '冷轧酸洗区域地沟盖板更换',
  '焦化区管道防腐刷漆零星施工',
  '烧结风机基础局部加固',
];

/**
 * 零星工程需求计划清单演示数据：
 * 字段与技术协议申报「需求计划清单」一致，不关联立项号/项目名称等项目信息。
 * 覆盖：新建/审批中/已通过/已驳回/已撤回/已撤销
 */
export const sporadicEngineeringDemands: EngineeringDemand[] = sporadicDemandNames.map((name, i) => {
  const status = (['新建', '审批中', '已通过', '已驳回', '已撤回', '已撤销', '已通过', '审批中'] as const)[i];
  const feeLines = generateDemandFeeLines(20 + i).map((l, fi) => ({
    ...l,
    // 零星金额控制在较小范围，便于演示
    actualAmount: Math.round(l.actualAmount * 0.08),
    occupiedAmount: Math.round(l.occupiedAmount * 0.08),
    availableAmount: Math.round(l.availableAmount * 0.08),
    budgetAmount: fi === 3 ? 0 : Math.round(l.budgetAmount * 0.08),
  }));
  const demandAmount = calcDemandAmountTotal(feeLines);
  const recommend = i % 4 !== 3;
  const supplier = recommendSuppliers[i % recommendSuppliers.length];
  const applicant = handlers[i % handlers.length];
  const applyTime = `2026-${String(1 + (i % 5)).padStart(2, '0')}-${String(8 + (i % 18)).padStart(2, '0')} 09:30:00`;
  const situationDesc = `因现场零星检修需要，${['地坪破损', '护栏锈蚀', '防腐脱落', '电气整改', '设备检修'][i % 5]}，拟组织${name}，工期约${5 + (i % 10)}天。`;
  let approvalFlow: ApprovalFlowConfig | undefined;
  let approvalRecords: ApprovalRecord[] | undefined;
  if (status !== '新建' && status !== '已撤回') {
    approvalFlow = generateApprovalFlow();
    if (status === '已通过') approvalRecords = generateApprovalRecords();
    else if (status === '已驳回') approvalRecords = generateApprovalRecordsRejected();
    else if (status === '审批中' || status === '已撤销') approvalRecords = generateApprovalRecordsPending();
  }
  return {
    id: `sp-demand-${String(i + 1).padStart(3, '0')}`,
    projectId: '',
    demandNo: `LXQ-2026-${String(i + 1).padStart(3, '0')}`,
    demandName: name,
    approvalNo: '',
    department: '',
    demandType: demandTypes[i % demandTypes.length],
    urgencyLevel: urgencyLevels[i % urgencyLevels.length],
    isFrameworkContract: i % 3 === 0,
    purchaseCategory: purchaseCategories[i % purchaseCategories.length],
    demandDept: demandDepts[i % demandDepts.length],
    purchaseMethod: purchaseMethods[i % purchaseMethods.length],
    quotationMethod: quotationMethods[i % quotationMethods.length],
    planBidDate: `2026-${String(3 + (i % 8)).padStart(2, '0')}-${String(5 + (i % 20)).padStart(2, '0')}`,
    recommendSupplier: recommend,
    supplierName: recommend ? supplier.name : '',
    supplierSapNo: recommend ? supplier.sapNo : '',
    situationDesc,
    remark: i % 2 === 0 ? '请结合现场窗口期安排施工' : '',
    applicant,
    applyTime,
    feeLines,
    hasMaterial: false,
    demandAmount,
    planAmount: demandAmount,
    materialAmount: 0,
    demandReason: situationDesc,
    handler: applicant,
    isMainContract: false,
    status,
    createTime: applyTime,
    creator: applicant,
    details: [],
    occupationDetails: [],
    approvalFlow,
    approvalRecords,
    internalAttachments: ['零星需求技术附件.pdf', '现场勘查说明.pdf'],
    externalAttachments: [],
  };
});

export function getSporadicEngineeringDemands(): EngineeringDemand[] {
  return sporadicEngineeringDemands;
}

export function getSporadicDemandById(demandId: string): EngineeringDemand | undefined {
  return sporadicEngineeringDemands.find((d) => d.id === demandId);
}

export function formatCurrency(amount: number): string {
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}
