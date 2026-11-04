export interface OldMaterialRecord {
  id: string;
  name: string;
  unit: string;
  quantity: number;
}

export interface CompletionApplication {
  id: string;
  contractId: string;
  projectName: string;
  contractNumber: string;
  qualityAssessment: "合格" | "不合格" | "";
  isBuiltPerDrawing: "是" | "否" | "";
  isChangeCompleted: "是" | "否" | "";
  acceptanceOpinion: string;
  oldMaterialRecords: OldMaterialRecord[];
  status: CompletionStatus;
  currentApprover: string;
  createTime: string;
  updateTime: string;
  history: CompletionHistoryItem[];
}

export type CompletionStatus = "unsubmitted" | "approving" | "approved" | "rejected";

export interface CompletionHistoryItem {
  time: string;
  operator: string;
  operatorRole: string;
  action: string;
  opinion?: string;
  remark?: string;
}

export const completionStatusMap: Record<CompletionStatus, { label: string; color: string; bg: string }> = {
  unsubmitted: { label: "未送审", color: "text-amber-700", bg: "bg-amber-50" },
  approving: { label: "审批中", color: "text-blue-700", bg: "bg-blue-50" },
  approved: { label: "已通过", color: "text-emerald-700", bg: "bg-emerald-50" },
  rejected: { label: "已驳回", color: "text-red-700", bg: "bg-red-50" },
};

/** C001 合同下覆盖全部状态，含多条审批中便于监理审核演示 */
export const completionApplications: CompletionApplication[] = [
  {
    id: "JG-001",
    contractId: "c-001",
    projectName: "2#高炉大修工程土建竣工验收",
    contractNumber: "HT-2026-001",
    qualityAssessment: "合格",
    isBuiltPerDrawing: "是",
    isChangeCompleted: "是",
    acceptanceOpinion: "工程按图施工，变更已落实，质量评定合格",
    oldMaterialRecords: [
      { id: "OM-001", name: "废旧耐火砖", unit: "吨", quantity: 45 },
      { id: "OM-002", name: "废旧钢材", unit: "吨", quantity: 120 },
    ],
    status: "approved",
    currentApprover: "",
    createTime: "2024-10-20T09:00:00Z",
    updateTime: "2024-10-25T15:00:00Z",
    history: [
      { time: "2024-10-20 09:00", operator: "李施工", operatorRole: "施工方", action: "创建竣工验收申请" },
      { time: "2024-10-21 10:00", operator: "李施工", operatorRole: "施工方", action: "提交审核", remark: "附旧料记录" },
      { time: "2024-10-23 14:00", operator: "陈监理", operatorRole: "监理", action: "审核通过", opinion: "验收合格" },
    ],
  },
  {
    id: "JG-002",
    contractId: "c-001",
    projectName: "2#高炉大修-耐材专业竣工验收",
    contractNumber: "HT-2026-001",
    qualityAssessment: "合格",
    isBuiltPerDrawing: "是",
    isChangeCompleted: "是",
    acceptanceOpinion: "耐材专业质量合格，待监理现场确认",
    oldMaterialRecords: [
      { id: "OM-003", name: "废旧耐火泥", unit: "吨", quantity: 8 },
    ],
    status: "approving",
    currentApprover: "陈监理",
    createTime: "2024-11-25T08:00:00Z",
    updateTime: "2024-11-28T10:00:00Z",
    history: [
      { time: "2024-11-25 08:00", operator: "李施工", operatorRole: "施工方", action: "创建竣工验收申请" },
      { time: "2024-11-26 09:00", operator: "李施工", operatorRole: "施工方", action: "提交审核", remark: "待监理审批" },
    ],
  },
  {
    id: "JG-003",
    contractId: "c-001",
    projectName: "2#高炉大修-钢结构专业竣工验收",
    contractNumber: "HT-2026-001",
    qualityAssessment: "",
    isBuiltPerDrawing: "",
    isChangeCompleted: "",
    acceptanceOpinion: "",
    oldMaterialRecords: [],
    status: "unsubmitted",
    currentApprover: "",
    createTime: "2025-01-15T14:00:00Z",
    updateTime: "2025-01-15T14:00:00Z",
    history: [
      { time: "2025-01-15 14:00", operator: "王安全", operatorRole: "施工方", action: "创建竣工验收申请", remark: "草稿状态" },
    ],
  },
  {
    id: "JG-004",
    contractId: "c-001",
    projectName: "2#高炉大修-出铁场竣工验收",
    contractNumber: "HT-2026-001",
    qualityAssessment: "不合格",
    isBuiltPerDrawing: "是",
    isChangeCompleted: "否",
    acceptanceOpinion: "局部变更未实施完毕，平台栏杆高度不符规范",
    oldMaterialRecords: [
      { id: "OM-004", name: "废旧栏杆", unit: "米", quantity: 60 },
    ],
    status: "rejected",
    currentApprover: "",
    createTime: "2024-09-10T10:00:00Z",
    updateTime: "2024-09-15T11:00:00Z",
    history: [
      { time: "2024-09-10 10:00", operator: "李施工", operatorRole: "施工方", action: "创建竣工验收申请" },
      { time: "2024-09-11 09:00", operator: "李施工", operatorRole: "施工方", action: "提交审核" },
      { time: "2024-09-15 11:00", operator: "陈监理", operatorRole: "监理", action: "审核驳回", opinion: "变更未落实、栏杆高度不符，请整改后重报" },
    ],
  },
  {
    id: "JG-005",
    contractId: "c-001",
    projectName: "2#高炉大修-冷却系统竣工验收",
    contractNumber: "HT-2026-001",
    qualityAssessment: "合格",
    isBuiltPerDrawing: "是",
    isChangeCompleted: "是",
    acceptanceOpinion: "冷却系统试压合格，质量评定合格",
    oldMaterialRecords: [
      { id: "OM-005", name: "废旧冷却水管", unit: "米", quantity: 320 },
    ],
    status: "approved",
    currentApprover: "",
    createTime: "2024-12-20T14:00:00Z",
    updateTime: "2024-12-28T10:00:00Z",
    history: [
      { time: "2024-12-20 14:00", operator: "张工程", operatorRole: "施工方", action: "创建竣工验收申请" },
      { time: "2024-12-22 09:00", operator: "张工程", operatorRole: "施工方", action: "提交审核" },
      { time: "2024-12-24 15:00", operator: "陈监理", operatorRole: "监理", action: "审核通过", opinion: "试压合格，同意竣工" },
    ],
  },
  {
    id: "JG-006",
    contractId: "c-001",
    projectName: "2#高炉大修-除尘系统竣工验收",
    contractNumber: "HT-2026-001",
    qualityAssessment: "合格",
    isBuiltPerDrawing: "是",
    isChangeCompleted: "是",
    acceptanceOpinion: "除尘系统空载试车正常，待监理审批",
    oldMaterialRecords: [
      { id: "OM-006", name: "废旧除尘布袋", unit: "条", quantity: 80 },
    ],
    status: "approving",
    currentApprover: "陈监理",
    createTime: "2025-01-05T08:00:00Z",
    updateTime: "2025-01-06T10:00:00Z",
    history: [
      { time: "2025-01-05 08:00", operator: "李施工", operatorRole: "施工方", action: "创建竣工验收申请" },
      { time: "2025-01-06 09:00", operator: "李施工", operatorRole: "施工方", action: "提交审核", remark: "除尘竣工待监理审批" },
    ],
  },
  {
    id: "JG-007",
    contractId: "c-001",
    projectName: "2#高炉大修-全线综合竣工验收",
    contractNumber: "HT-2026-001",
    qualityAssessment: "合格",
    isBuiltPerDrawing: "是",
    isChangeCompleted: "是",
    acceptanceOpinion: "各专业分部验收完成，申请综合竣工",
    oldMaterialRecords: [
      { id: "OM-007", name: "废旧电缆", unit: "米", quantity: 850 },
      { id: "OM-008", name: "废旧钢材", unit: "吨", quantity: 35 },
    ],
    status: "approving",
    currentApprover: "陈监理",
    createTime: "2025-01-20T09:00:00Z",
    updateTime: "2025-01-21T11:00:00Z",
    history: [
      { time: "2025-01-20 09:00", operator: "张工程", operatorRole: "施工方", action: "创建竣工验收申请" },
      { time: "2025-01-21 10:00", operator: "张工程", operatorRole: "施工方", action: "提交审核", remark: "综合竣工待监理审批" },
    ],
  },
  {
    id: "JG-008",
    contractId: "c-002",
    projectName: "原料场环保改造工程竣工验收",
    contractNumber: "HT-2026-002",
    qualityAssessment: "合格",
    isBuiltPerDrawing: "是",
    isChangeCompleted: "是",
    acceptanceOpinion: "环保改造验收合格，待监理审批",
    oldMaterialRecords: [
      { id: "OM-009", name: "废旧彩钢板", unit: "吨", quantity: 35 },
    ],
    status: "approving",
    currentApprover: "吴监理",
    createTime: "2024-11-25T08:00:00Z",
    updateTime: "2024-11-28T10:00:00Z",
    history: [
      { time: "2024-11-25 08:00", operator: "张施工", operatorRole: "施工方", action: "创建竣工验收申请" },
      { time: "2024-11-26 09:00", operator: "张施工", operatorRole: "施工方", action: "提交审核", remark: "待监理审批" },
    ],
  },
];

const DEMO_PAD_MIN = 5;

export function getCompletionsByContractId(contractId: string) {
  const matched = completionApplications.filter((c) => c.contractId === contractId);
  if (matched.length >= DEMO_PAD_MIN) return matched;
  const templates = matched.length > 0 ? matched : completionApplications;
  const statusCycle: CompletionStatus[] = ['approved', 'approving', 'rejected', 'unsubmitted', 'approving'];
  const result = [...matched];
  let i = 0;
  while (result.length < DEMO_PAD_MIN) {
    const t = templates[i % templates.length];
    const n = result.length + 1;
    const status = statusCycle[(n - 1) % statusCycle.length];
    result.push({
      ...t,
      id: `JG-pad-${contractId}-${n}`,
      contractId,
      projectName: `${t.projectName}（演示${n}）`,
      status,
      currentApprover: status === 'approving' ? '赵监理' : '',
    });
    i += 1;
  }
  return result;
}

export function getCompletionApplication(id: string, contractId?: string) {
  const direct = completionApplications.find((c) => c.id === id);
  if (direct) return direct;
  if (!contractId) return undefined;
  return getCompletionsByContractId(contractId).find((c) => c.id === id);
}
