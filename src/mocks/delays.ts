/** 合同执行 — 延期申请 */

export type DelayStatus = "unsubmitted" | "approving" | "approved" | "rejected";

export interface DelayHistoryItem {
  time: string;
  operator: string;
  operatorRole: string;
  action: string;
  remark?: string;
}

export interface DelayApplication {
  id: string;
  contractId: string;
  /** 申请单号 */
  applyNumber: string;
  /** 合同编号 */
  contractNumber: string;
  /** 工程/合同名称 */
  projectName: string;
  /** 合同约定完工时间 */
  originalEndDate: string;
  /** 延期后计划完工时间 */
  plannedEndDate: string;
  /** 延期天数 */
  delayDays: number;
  /** 延期原因 */
  reason: string;
  /** 档案配置附件 */
  attachmentFiles: Record<string, string[]>;
  status: DelayStatus;
  currentApprover: string;
  applicant: string;
  applyTime: string;
  createTime: string;
  updateTime: string;
  history: DelayHistoryItem[];
}

export const delayStatusMap: Record<DelayStatus, { label: string; color: string; bg: string }> = {
  unsubmitted: { label: "未送审", color: "text-amber-700", bg: "bg-amber-50" },
  approving: { label: "审批中", color: "text-blue-700", bg: "bg-blue-50" },
  approved: { label: "已通过", color: "text-emerald-700", bg: "bg-emerald-50" },
  rejected: { label: "已驳回", color: "text-red-700", bg: "bg-red-50" },
};

function demoAttachments(filled: boolean): Record<string, string[]> {
  if (!filled) return {};
  return {
    "AC-DELAY-001": ["延期申请说明函.pdf"],
    "AC-DELAY-002": ["工期对比分析表.xlsx"],
  };
}

/** C001 覆盖全部状态；含完工确认单关联的 OD-001 / OD-008 */
export const delayApplications: DelayApplication[] = [
  {
    id: "OD-001",
    contractId: "c-001",
    applyNumber: "YQ-2024-001",
    contractNumber: "HT-2026-001",
    projectName: "贵港钢铁2#高炉大修工程土建施工合同",
    originalEndDate: "2024-09-20",
    plannedEndDate: "2024-09-30",
    delayDays: 10,
    reason: "基础加固增加工作量，工期顺延约10天。",
    attachmentFiles: demoAttachments(true),
    status: "approved",
    currentApprover: "",
    applicant: "李施工",
    applyTime: "2024-09-05 09:00",
    createTime: "2024-09-05T09:00:00Z",
    updateTime: "2024-09-12T14:00:00Z",
    history: [
      { time: "2024-09-05 09:00", operator: "李施工", operatorRole: "施工方", action: "提交延期申请" },
      { time: "2024-09-08 10:30", operator: "赵监理", operatorRole: "监理", action: "审批通过", remark: "现场核实属实，同意延期" },
    ],
  },
  {
    id: "OD-002",
    contractId: "c-001",
    applyNumber: "YQ-2024-002",
    contractNumber: "HT-2026-001",
    projectName: "贵港钢铁2#高炉大修工程土建施工合同（耐材）",
    originalEndDate: "2024-11-30",
    plannedEndDate: "2024-12-15",
    delayDays: 15,
    reason: "耐材到货滞后，砌筑工期顺延。",
    attachmentFiles: demoAttachments(true),
    status: "approving",
    currentApprover: "赵监理",
    applicant: "李施工",
    applyTime: "2024-11-18 08:30",
    createTime: "2024-11-18T08:30:00Z",
    updateTime: "2024-11-19T10:00:00Z",
    history: [
      { time: "2024-11-18 08:30", operator: "李施工", operatorRole: "施工方", action: "提交延期申请", remark: "待监理审批" },
    ],
  },
  {
    id: "OD-003",
    contractId: "c-001",
    applyNumber: "YQ-2024-003",
    contractNumber: "HT-2026-001",
    projectName: "贵港钢铁2#高炉大修工程土建施工合同（冷却壁）",
    originalEndDate: "2024-10-10",
    plannedEndDate: "2024-10-20",
    delayDays: 10,
    reason: "冷却壁试压发现问题需返修。",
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
    id: "OD-008",
    contractId: "c-001",
    applyNumber: "YQ-2024-008",
    contractNumber: "HT-2026-001",
    projectName: "出铁场平台钢结构",
    originalEndDate: "2024-08-10",
    plannedEndDate: "2024-08-15",
    delayDays: 5,
    reason: "焊缝返修导致完工延后。",
    attachmentFiles: demoAttachments(true),
    status: "approved",
    currentApprover: "",
    applicant: "李施工",
    applyTime: "2024-08-05 10:00",
    createTime: "2024-08-05T10:00:00Z",
    updateTime: "2024-08-10T16:00:00Z",
    history: [
      { time: "2024-08-05 10:00", operator: "李施工", operatorRole: "施工方", action: "提交延期申请" },
      { time: "2024-08-08 11:00", operator: "赵监理", operatorRole: "监理", action: "审批通过", remark: "同意顺延5天" },
    ],
  },
  {
    id: "OD-004",
    contractId: "c-001",
    applyNumber: "YQ-2024-004",
    contractNumber: "HT-2026-001",
    projectName: "贵港钢铁2#高炉大修工程土建施工合同（除尘）",
    originalEndDate: "2024-12-01",
    plannedEndDate: "2024-12-20",
    delayDays: 19,
    reason: "现场交叉作业影响除尘管道安装进度。",
    attachmentFiles: demoAttachments(true),
    status: "rejected",
    currentApprover: "",
    applicant: "张工程",
    applyTime: "2024-11-20 09:00",
    createTime: "2024-11-20T09:00:00Z",
    updateTime: "2024-11-25T15:00:00Z",
    history: [
      { time: "2024-11-20 09:00", operator: "张工程", operatorRole: "施工方", action: "提交延期申请" },
      {
        time: "2024-11-25 15:00",
        operator: "赵监理",
        operatorRole: "监理",
        action: "审批驳回",
        remark: "交叉作业安排不当，请优化施工组织后重新申报",
      },
    ],
  },
  {
    id: "OD-005",
    contractId: "c-001",
    applyNumber: "YQ-2024-005",
    contractNumber: "HT-2026-001",
    projectName: "贵港钢铁2#高炉大修工程土建施工合同（炉壳）",
    originalEndDate: "2024-10-25",
    plannedEndDate: "2024-11-05",
    delayDays: 11,
    reason: "吊装窗口受限，炉壳分段安装延后。",
    attachmentFiles: demoAttachments(true),
    status: "approving",
    currentApprover: "赵监理",
    applicant: "李施工",
    applyTime: "2024-10-22 09:00",
    createTime: "2024-10-22T09:00:00Z",
    updateTime: "2024-10-23T11:00:00Z",
    history: [
      { time: "2024-10-22 09:00", operator: "李施工", operatorRole: "施工方", action: "提交延期申请" },
    ],
  },
  {
    id: "OD-006",
    contractId: "c-001",
    applyNumber: "YQ-2024-006",
    contractNumber: "HT-2026-001",
    projectName: "贵港钢铁2#高炉大修工程土建施工合同（大临）",
    originalEndDate: "2024-12-15",
    plannedEndDate: "2024-12-28",
    delayDays: 13,
    reason: "大临设施拆除移交受后续工序影响。",
    attachmentFiles: demoAttachments(true),
    status: "approving",
    currentApprover: "赵监理",
    applicant: "王安全",
    applyTime: "2024-12-10 08:00",
    createTime: "2024-12-10T08:00:00Z",
    updateTime: "2024-12-11T09:30:00Z",
    history: [
      { time: "2024-12-10 08:00", operator: "王安全", operatorRole: "施工方", action: "提交延期申请" },
    ],
  },
  {
    id: "OD-007",
    contractId: "c-002",
    applyNumber: "YQ-2024-007",
    contractNumber: "HT-2026-002",
    projectName: "贵港钢铁原料场环保改造工程合同",
    originalEndDate: "2024-11-20",
    plannedEndDate: "2024-12-10",
    delayDays: 20,
    reason: "封闭大棚钢结构供货延迟。",
    attachmentFiles: demoAttachments(true),
    status: "approving",
    currentApprover: "钱监理",
    applicant: "张施工",
    applyTime: "2024-11-15 10:00",
    createTime: "2024-11-15T10:00:00Z",
    updateTime: "2024-11-16T14:00:00Z",
    history: [
      { time: "2024-11-15 10:00", operator: "张施工", operatorRole: "施工方", action: "提交延期申请" },
    ],
  },
];

const DEMO_PAD_MIN = 5;

export function getDelaysByContractId(contractId: string) {
  const matched = delayApplications.filter((d) => d.contractId === contractId);
  if (matched.length >= DEMO_PAD_MIN) return matched;
  const templates = matched.length > 0 ? matched : delayApplications;
  const statusCycle: DelayStatus[] = ['approved', 'approving', 'rejected', 'unsubmitted', 'approving'];
  const result = [...matched];
  let i = 0;
  while (result.length < DEMO_PAD_MIN) {
    const t = templates[i % templates.length];
    const n = result.length + 1;
    result.push({
      ...t,
      id: `OD-pad-${contractId}-${n}`,
      contractId,
      applyNumber: `YQ-DEMO-${contractId}-${String(n).padStart(2, '0')}`,
      status: statusCycle[(n - 1) % statusCycle.length],
      currentApprover: statusCycle[(n - 1) % statusCycle.length] === 'approving' ? '赵监理' : '',
      reason: t.reason || `演示延期原因（合同 ${contractId}）`,
    });
    i += 1;
  }
  return result;
}

export function getDelayApplication(id: string, contractId?: string) {
  const direct = delayApplications.find((d) => d.id === id);
  if (direct) return direct;
  if (!contractId) return undefined;
  return getDelaysByContractId(contractId).find((d) => d.id === id);
}

/** 合同是否已发起过延期申请（含草稿/审批中/已通过/已驳回） */
export function hasDelayApplication(contractId: string) {
  return delayApplications.some((d) => d.contractId === contractId);
}

/** 取合同下最近一次已通过延期的计划完工日 */
export function getLatestApprovedRevisedEndDate(contractId: string): string {
  const approved = delayApplications
    .filter((d) => d.contractId === contractId && d.status === "approved" && d.plannedEndDate)
    .sort((a, b) => b.plannedEndDate.localeCompare(a.plannedEndDate));
  return approved[0]?.plannedEndDate || "";
}

/** 审批通过后回写合同修订完工时间 */
export function applyApprovedDelayToContract(
  contractId: string,
  plannedEndDate: string,
  contracts: { id: string; revisedEndDate: string }[]
) {
  const c = contracts.find((x) => x.id === contractId);
  if (c && plannedEndDate) {
    c.revisedEndDate = plannedEndDate;
  }
}

/** 供完工确认单弹窗等场景的精简视图 */
export function toDelayPreview(app: DelayApplication) {
  return {
    id: app.id,
    applyNumber: app.applyNumber,
    contractNumber: app.contractNumber,
    projectName: app.projectName,
    reason: app.reason,
    plannedEndDate: app.plannedEndDate,
    status: delayStatusMap[app.status].label,
  };
}
