/** 完工确认单 / 完工申请 */

export type HandoverStatus = "unsubmitted" | "approving" | "approved" | "rejected";

export interface HandoverHistoryItem {
  time: string;
  operator: string;
  operatorRole: string;
  action: string;
  remark?: string;
}

export interface HandoverApplication {
  id: string;
  contractId: string;
  /** 申请单号 */
  applyNumber: string;
  /** 合同名称 */
  projectContractName: string;
  /** 合同编号 */
  contractNumber: string;
  /** 供应商全称 */
  contractorFullName: string;
  /** 合同实际开工时间 */
  constructionStartDate: string;
  /** 合同实际完工时间 */
  completionDate: string;
  /** 合同工期要求：合同条款摘要 */
  contractPeriodSummary: string;
  /** 合同计划开工时间 */
  contractPeriodStartDate: string;
  /** 合同计划完工时间 */
  contractAgreedCompletionDate: string;
  /** 合同修订完工时间（延期申请通过后） */
  revisedEndDate: string;
  /** 合同约定工程内容或工程范围 */
  contractScopeSummary: string;
  /** 施工单位工程完工情况说明 */
  completionDescription: string;
  /** 是否延期（由合同是否发起过延期申请自动判定） */
  isDelayed: boolean;
  /** 关联延期申请单号（演示/兼容） */
  delayApplyNumber: string;
  /** 关联延期申请 id（演示/兼容） */
  delayApplicationId: string;
  /** 档案配置附件 */
  attachmentFiles: Record<string, string[]>;
  status: HandoverStatus;
  currentApprover: string;
  applicant: string;
  applyTime: string;
  createTime: string;
  updateTime: string;
  history: HandoverHistoryItem[];
}

export const handoverStatusMap: Record<HandoverStatus, { label: string; color: string; bg: string }> = {
  unsubmitted: { label: "未送审", color: "text-amber-700", bg: "bg-amber-50" },
  approving: { label: "审批中", color: "text-blue-700", bg: "bg-blue-50" },
  approved: { label: "已通过", color: "text-emerald-700", bg: "bg-emerald-50" },
  rejected: { label: "已驳回", color: "text-red-700", bg: "bg-red-50" },
};

function demoAttachments(filled: boolean): Record<string, string[]> {
  if (!filled) return {};
  return {
    "AC-HANDOVER-001": ["完工确认单扫描件.pdf"],
    "AC-HANDOVER-002": ["现场完工照片.zip"],
  };
}

const SCOPE_DEMO =
  "设备供货、安装、调试及竣工验收；含工艺系统、电气自控、配套管道及技术服务，详见技术协议及附件清单。";

const PERIOD_DEMO =
  "3.1 合同工期为60个日历天，自中标通知书发出之日起算；工期包含安装、调试及初步验收时间。";

const DESC_DEMO =
  "材料、设备已按合同供货并完成安装调试；因现场供电条件滞后，部分联动调试延后完成，现主体工程已具备完工条件。";

/** C001 覆盖全部状态；含延期样例 */
export const handoverApplications: HandoverApplication[] = [
  {
    id: "WG-001",
    contractId: "c-001",
    applyNumber: "WG-2024-001",
    projectContractName: "贵港钢铁2#高炉大修工程土建施工合同",
    contractNumber: "HT-2026-001",
    contractorFullName: "江苏建工集团有限公司",
    constructionStartDate: "2024-03-28",
    completionDate: "2024-09-30",
    contractPeriodSummary: PERIOD_DEMO,
    contractPeriodStartDate: "2024-03-25",
    contractAgreedCompletionDate: "2025-03-25",
    revisedEndDate: "2025-04-10",
    contractScopeSummary: SCOPE_DEMO,
    completionDescription: DESC_DEMO,
    isDelayed: true,
    delayApplyNumber: "YQ-2024-001",
    delayApplicationId: "OD-001",
    attachmentFiles: demoAttachments(true),
    status: "approved",
    currentApprover: "",
    applicant: "李施工",
    applyTime: "2024-10-12 09:00",
    createTime: "2024-10-12T09:00:00Z",
    updateTime: "2024-10-18T14:00:00Z",
    history: [
      { time: "2024-10-12 09:00", operator: "李施工", operatorRole: "施工方", action: "上传完工确认单" },
      { time: "2024-10-13 10:30", operator: "李施工", operatorRole: "施工方", action: "提交审核" },
      { time: "2024-10-15 15:00", operator: "王主管", operatorRole: "实施主管部门", action: "审批通过", remark: "线下已确认，同意完工" },
    ],
  },
  {
    id: "WG-002",
    contractId: "c-001",
    applyNumber: "WG-2024-002",
    projectContractName: "贵港钢铁2#高炉大修工程土建施工合同（耐材砌筑）",
    contractNumber: "HT-2026-001",
    contractorFullName: "江苏建工集团有限公司",
    constructionStartDate: "2024-08-01",
    completionDate: "2024-11-20",
    contractPeriodSummary: PERIOD_DEMO,
    contractPeriodStartDate: "2024-08-01",
    contractAgreedCompletionDate: "2024-11-30",
    revisedEndDate: "",
    contractScopeSummary: "炉缸、炉腹、炉腰耐材砌筑及烘炉配合。",
    completionDescription: "耐材砌筑达到设计厚度与密实度要求，资料齐全。",
    isDelayed: false,
    delayApplyNumber: "",
    delayApplicationId: "",
    attachmentFiles: demoAttachments(true),
    status: "approving",
    currentApprover: "王主管",
    applicant: "李施工",
    applyTime: "2024-11-22 08:00",
    createTime: "2024-11-22T08:00:00Z",
    updateTime: "2024-11-23T10:00:00Z",
    history: [
      { time: "2024-11-22 08:00", operator: "李施工", operatorRole: "施工方", action: "上传完工确认单" },
      { time: "2024-11-23 09:00", operator: "李施工", operatorRole: "施工方", action: "提交审核", remark: "待实施主管部门审批" },
    ],
  },
  {
    id: "WG-003",
    contractId: "c-001",
    applyNumber: "WG-2024-003",
    projectContractName: "贵港钢铁2#高炉大修工程土建施工合同（冷却壁）",
    contractNumber: "HT-2026-001",
    contractorFullName: "江苏建工集团有限公司",
    constructionStartDate: "2024-06-10",
    completionDate: "2024-10-05",
    contractPeriodSummary: PERIOD_DEMO,
    contractPeriodStartDate: "2024-06-10",
    contractAgreedCompletionDate: "2024-10-10",
    revisedEndDate: "",
    contractScopeSummary: "冷却壁安装及试压。",
    completionDescription: "冷却壁安装及试压完成，资料整理中。",
    isDelayed: false,
    delayApplyNumber: "",
    delayApplicationId: "",
    attachmentFiles: demoAttachments(false),
    status: "unsubmitted",
    currentApprover: "",
    applicant: "王安全",
    applyTime: "2024-10-08 14:00",
    createTime: "2024-10-08T14:00:00Z",
    updateTime: "2024-10-08T14:00:00Z",
    history: [
      { time: "2024-10-08 14:00", operator: "王安全", operatorRole: "施工方", action: "保存草稿" },
    ],
  },
  {
    id: "WG-004",
    contractId: "c-001",
    applyNumber: "WG-2024-004",
    projectContractName: "贵港钢铁2#高炉大修工程土建施工合同（出铁场平台）",
    contractNumber: "HT-2026-001",
    contractorFullName: "江苏建工集团有限公司",
    constructionStartDate: "2024-04-01",
    completionDate: "2024-08-15",
    contractPeriodSummary: PERIOD_DEMO,
    contractPeriodStartDate: "2024-04-01",
    contractAgreedCompletionDate: "2024-08-10",
    revisedEndDate: "2024-08-15",
    contractScopeSummary: "出铁场平台钢结构安装。",
    completionDescription: "平台钢结构基本完成，局部焊缝需返修。",
    isDelayed: true,
    delayApplyNumber: "YQ-2024-008",
    delayApplicationId: "OD-008",
    attachmentFiles: demoAttachments(true),
    status: "rejected",
    currentApprover: "",
    applicant: "李施工",
    applyTime: "2024-08-18 10:00",
    createTime: "2024-08-18T10:00:00Z",
    updateTime: "2024-08-22T16:00:00Z",
    history: [
      { time: "2024-08-18 10:00", operator: "李施工", operatorRole: "施工方", action: "上传完工确认单" },
      { time: "2024-08-19 09:00", operator: "李施工", operatorRole: "施工方", action: "提交审核" },
      { time: "2024-08-22 16:00", operator: "王主管", operatorRole: "实施主管部门", action: "审批驳回", remark: "焊缝抽检不合格，请整改后重新提交" },
    ],
  },
  {
    id: "WG-005",
    contractId: "c-001",
    applyNumber: "WG-2024-005",
    projectContractName: "贵港钢铁2#高炉大修工程土建施工合同（除尘管道）",
    contractNumber: "HT-2026-001",
    contractorFullName: "江苏建工集团有限公司",
    constructionStartDate: "2024-07-01",
    completionDate: "2024-11-30",
    contractPeriodSummary: PERIOD_DEMO,
    contractPeriodStartDate: "2024-07-01",
    contractAgreedCompletionDate: "2024-12-01",
    revisedEndDate: "",
    contractScopeSummary: "出铁场及炉顶除尘管道安装。",
    completionDescription: "除尘管道安装及严密性试验合格。",
    isDelayed: false,
    delayApplyNumber: "",
    delayApplicationId: "",
    attachmentFiles: demoAttachments(true),
    status: "approved",
    currentApprover: "",
    applicant: "张工程",
    applyTime: "2024-12-02 08:00",
    createTime: "2024-12-02T08:00:00Z",
    updateTime: "2024-12-06T11:00:00Z",
    history: [
      { time: "2024-12-02 08:00", operator: "张工程", operatorRole: "施工方", action: "上传完工确认单" },
      { time: "2024-12-03 09:00", operator: "张工程", operatorRole: "施工方", action: "提交审核" },
      { time: "2024-12-05 10:00", operator: "王主管", operatorRole: "实施主管部门", action: "审批通过", remark: "试验合格，同意完工" },
    ],
  },
  {
    id: "WG-006",
    contractId: "c-001",
    applyNumber: "WG-2024-006",
    projectContractName: "贵港钢铁2#高炉大修工程土建施工合同（炉壳安装）",
    contractNumber: "HT-2026-001",
    contractorFullName: "江苏建工集团有限公司",
    constructionStartDate: "2024-05-15",
    completionDate: "2024-10-20",
    contractPeriodSummary: PERIOD_DEMO,
    contractPeriodStartDate: "2024-05-15",
    contractAgreedCompletionDate: "2024-10-25",
    revisedEndDate: "",
    contractScopeSummary: "炉壳分段吊装焊接。",
    completionDescription: "炉壳安装几何尺寸符合规范，待主管部门审批。",
    isDelayed: false,
    delayApplyNumber: "",
    delayApplicationId: "",
    attachmentFiles: demoAttachments(true),
    status: "approving",
    currentApprover: "王主管",
    applicant: "李施工",
    applyTime: "2024-10-25 09:00",
    createTime: "2024-10-25T09:00:00Z",
    updateTime: "2024-10-26T14:00:00Z",
    history: [
      { time: "2024-10-25 09:00", operator: "李施工", operatorRole: "施工方", action: "上传完工确认单" },
      { time: "2024-10-26 10:00", operator: "李施工", operatorRole: "施工方", action: "提交审核", remark: "待实施主管部门审批" },
    ],
  },
  {
    id: "WG-007",
    contractId: "c-001",
    applyNumber: "WG-2024-007",
    projectContractName: "贵港钢铁2#高炉大修工程土建施工合同（临时设施）",
    contractNumber: "HT-2026-001",
    contractorFullName: "江苏建工集团有限公司",
    constructionStartDate: "2024-03-20",
    completionDate: "2024-12-10",
    contractPeriodSummary: PERIOD_DEMO,
    contractPeriodStartDate: "2024-03-20",
    contractAgreedCompletionDate: "2024-12-15",
    revisedEndDate: "",
    contractScopeSummary: "大临设施拆除移交。",
    completionDescription: "大临设施拆除移交清单已编制完成。",
    isDelayed: false,
    delayApplyNumber: "",
    delayApplicationId: "",
    attachmentFiles: demoAttachments(true),
    status: "approving",
    currentApprover: "王主管",
    applicant: "王安全",
    applyTime: "2024-12-12 08:00",
    createTime: "2024-12-12T08:00:00Z",
    updateTime: "2024-12-13T09:00:00Z",
    history: [
      { time: "2024-12-12 08:00", operator: "王安全", operatorRole: "施工方", action: "上传完工确认单" },
      { time: "2024-12-13 09:00", operator: "王安全", operatorRole: "施工方", action: "提交审核" },
    ],
  },
  {
    id: "WG-008",
    contractId: "c-002",
    applyNumber: "WG-2024-008",
    projectContractName: "贵港钢铁原料场环保改造工程合同",
    contractNumber: "HT-2026-002",
    contractorFullName: "南京城建集团有限公司",
    constructionStartDate: "2024-04-01",
    completionDate: "2024-11-15",
    contractPeriodSummary: PERIOD_DEMO,
    contractPeriodStartDate: "2024-04-01",
    contractAgreedCompletionDate: "2024-11-20",
    revisedEndDate: "",
    contractScopeSummary: "封闭大棚及除尘系统。",
    completionDescription: "环保改造达到设计要求。",
    isDelayed: false,
    delayApplyNumber: "",
    delayApplicationId: "",
    attachmentFiles: demoAttachments(true),
    status: "approving",
    currentApprover: "李主管",
    applicant: "张施工",
    applyTime: "2024-11-18 08:00",
    createTime: "2024-11-18T08:00:00Z",
    updateTime: "2024-11-22T10:00:00Z",
    history: [
      { time: "2024-11-18 08:00", operator: "张施工", operatorRole: "施工方", action: "上传完工确认单" },
      { time: "2024-11-20 09:00", operator: "张施工", operatorRole: "施工方", action: "提交审核" },
    ],
  },
];

/** 延期申请单：与延期 TAB 共用数据源 */
export {
  getDelayApplication,
  delayApplications as delayApplicationPreviews,
  toDelayPreview,
} from "./delays";

const DEMO_PAD_MIN = 5;

export function getHandoversByContractId(contractId: string) {
  const matched = handoverApplications.filter((h) => h.contractId === contractId);
  if (matched.length >= DEMO_PAD_MIN) return matched;
  const templates = matched.length > 0 ? matched : handoverApplications;
  const statusCycle: HandoverStatus[] = ['approved', 'approving', 'rejected', 'unsubmitted', 'approving'];
  const result = [...matched];
  let i = 0;
  while (result.length < DEMO_PAD_MIN) {
    const t = templates[i % templates.length];
    const n = result.length + 1;
    const status = statusCycle[(n - 1) % statusCycle.length];
    result.push({
      ...t,
      id: `WG-pad-${contractId}-${n}`,
      contractId,
      applyNumber: `WG-DEMO-${contractId}-${String(n).padStart(2, '0')}`,
      status,
      currentApprover: status === 'approving' ? '主管部门审核人' : '',
    });
    i += 1;
  }
  return result;
}

export function getHandoverApplication(id: string, contractId?: string) {
  const direct = handoverApplications.find((h) => h.id === id);
  if (direct) return direct;
  if (!contractId) return undefined;
  return getHandoversByContractId(contractId).find((h) => h.id === id);
}

/** 甲方对「审批中」完工申请进行审核（通过 / 不通过） */
export function reviewHandoverApplication(
  id: string,
  contractId: string,
  result: 'pass' | 'reject',
  remark: string,
  operator = '当前用户',
): HandoverApplication | undefined {
  const app = getHandoverApplication(id, contractId);
  if (!app || app.status !== 'approving') return undefined;

  const updated: HandoverApplication = {
    ...app,
    status: result === 'pass' ? 'approved' : 'rejected',
    currentApprover: '',
    updateTime: new Date().toISOString(),
    history: [
      ...app.history,
      {
        time: new Date().toLocaleString('zh-CN'),
        operator,
        operatorRole: '实施主管部门',
        action: result === 'pass' ? '审批通过' : '审批不通过',
        remark,
      },
    ],
  };

  const idx = handoverApplications.findIndex((h) => h.id === id);
  if (idx >= 0) handoverApplications[idx] = updated;
  else handoverApplications.unshift(updated);

  return updated;
}
