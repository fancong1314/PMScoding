/** 合同执行 — 认价申请 */

export type PricingStatus = "unsubmitted" | "approving" | "approved" | "rejected";

export const PRICING_BRIEF_OPTIONS = [
  "新增工程量认价",
  "材料补差认价",
  "机械台班认价",
  "设计变更认价",
  "赶工措施费认价",
  "其他认价",
] as const;

export interface PricingHistoryItem {
  time: string;
  operator: string;
  operatorRole: string;
  action: string;
  remark?: string;
}

export interface PricingApplication {
  id: string;
  contractId: string;
  applyNumber: string;
  /** 认价内容简述 */
  contentBrief: string;
  /** 本次认价内容预算金额（元） */
  budgetAmount: number;
  /** 预计超出原合同金额比例（%） */
  exceedRatio: string;
  /** 关联变更单 id / 名称 */
  relatedChangeId: string;
  relatedChangeName: string;
  reason: string;
  remark: string;
  attachmentFiles: Record<string, string[]>;
  contractName: string;
  contractNumber: string;
  projectName: string;
  projectLeader: string;
  reportUnit: string;
  adminDept: string;
  signedAmount: number;
  amendedAmount: number;
  initiator: string;
  initiateTime: string;
  status: PricingStatus;
  currentApprover: string;
  updateTime: string;
  history: PricingHistoryItem[];
}

export const pricingStatusMap: Record<PricingStatus, { label: string; color: string; bg: string }> = {
  unsubmitted: { label: "未送审", color: "text-amber-700", bg: "bg-amber-50" },
  approving: { label: "审批中", color: "text-blue-700", bg: "bg-blue-50" },
  approved: { label: "已通过", color: "text-emerald-700", bg: "bg-emerald-50" },
  rejected: { label: "已驳回", color: "text-red-700", bg: "bg-red-50" },
};

function atts(filled: boolean): Record<string, string[]> {
  if (!filled) return {};
  return {
    "AC-PRICING-001": ["认价明细表.xlsx"],
    "AC-PRICING-002": ["认价依据说明.pdf"],
  };
}

const baseC001 = {
  contractId: "c-001",
  contractName: "贵港钢铁2#高炉大修工程土建施工合同",
  contractNumber: "HT-2026-001",
  projectName: "2#高炉大修工程",
  projectLeader: "张工程",
  reportUnit: "项目管理部",
  adminDept: "工程管理部",
  signedAmount: 48500000,
  amendedAmount: 3200000,
};

export const pricingApplications: PricingApplication[] = [
  {
    id: "RJ-001",
    ...baseC001,
    applyNumber: "RJ-2024-001",
    contentBrief: "新增工程量认价",
    budgetAmount: 280000,
    exceedRatio: "0.58",
    relatedChangeId: "BG-001",
    relatedChangeName: "钢结构用量变更申请",
    reason: "对应钢结构用量变更，申请认价28万元。",
    remark: "",
    attachmentFiles: atts(true),
    initiator: "李施工",
    initiateTime: "2024-06-20 10:00",
    status: "approved",
    currentApprover: "",
    updateTime: "2024-06-28T14:00:00Z",
    history: [
      { time: "2024-06-20 10:00", operator: "李施工", operatorRole: "施工方", action: "提交认价申请" },
      { time: "2024-06-28 14:00", operator: "赵监理", operatorRole: "监理", action: "审批通过", remark: "与变更单一致" },
    ],
  },
  {
    id: "RJ-002",
    ...baseC001,
    applyNumber: "RJ-2024-002",
    contentBrief: "设计变更认价",
    budgetAmount: 450000,
    exceedRatio: "0.93",
    relatedChangeId: "BG-002",
    relatedChangeName: "基础加固方案变更",
    reason: "基础加固工程量认价。",
    remark: "",
    attachmentFiles: atts(true),
    initiator: "李施工",
    initiateTime: "2024-07-05 09:30",
    status: "approving",
    currentApprover: "赵监理",
    updateTime: "2024-07-06T08:00:00Z",
    history: [
      { time: "2024-07-05 09:30", operator: "李施工", operatorRole: "施工方", action: "提交认价申请", remark: "待监理审核" },
    ],
  },
  {
    id: "RJ-003",
    ...baseC001,
    applyNumber: "RJ-2024-003",
    contentBrief: "材料补差认价",
    budgetAmount: 120000,
    exceedRatio: "0.25",
    relatedChangeId: "",
    relatedChangeName: "",
    reason: "耐材市场价格上浮，申请补差。",
    remark: "暂未关联变更",
    attachmentFiles: atts(false),
    initiator: "张工程",
    initiateTime: "2024-08-12 15:00",
    status: "unsubmitted",
    currentApprover: "",
    updateTime: "2024-08-12T15:00:00Z",
    history: [
      { time: "2024-08-12 15:00", operator: "张工程", operatorRole: "施工方", action: "保存草稿" },
    ],
  },
  {
    id: "RJ-004",
    ...baseC001,
    applyNumber: "RJ-2024-004",
    contentBrief: "机械台班认价",
    budgetAmount: 86000,
    exceedRatio: "0.18",
    relatedChangeId: "",
    relatedChangeName: "",
    reason: "大型吊车台班增加。",
    remark: "",
    attachmentFiles: atts(true),
    initiator: "李施工",
    initiateTime: "2024-08-28 11:20",
    status: "rejected",
    currentApprover: "",
    updateTime: "2024-09-02T16:30:00Z",
    history: [
      { time: "2024-08-28 11:20", operator: "李施工", operatorRole: "施工方", action: "提交认价申请" },
      { time: "2024-09-02 16:30", operator: "赵监理", operatorRole: "监理", action: "审批驳回", remark: "台班签证不齐，请补充" },
    ],
  },
  {
    id: "RJ-005",
    ...baseC001,
    applyNumber: "RJ-2024-005",
    contentBrief: "赶工措施费认价",
    budgetAmount: 200000,
    exceedRatio: "0.41",
    relatedChangeId: "BG-006",
    relatedChangeName: "使用功能局部调整",
    reason: "节点赶工措施费用认价。",
    remark: "",
    attachmentFiles: atts(true),
    initiator: "王安全",
    initiateTime: "2024-09-22 09:00",
    status: "approving",
    currentApprover: "赵监理",
    updateTime: "2024-09-23T10:00:00Z",
    history: [
      { time: "2024-09-22 09:00", operator: "王安全", operatorRole: "施工方", action: "提交认价申请" },
    ],
  },
  {
    id: "RJ-006",
    ...baseC001,
    applyNumber: "RJ-2024-006",
    contentBrief: "其他认价",
    budgetAmount: 50000,
    exceedRatio: "0.10",
    relatedChangeId: "",
    relatedChangeName: "",
    reason: "临时用电设施增加认价。",
    remark: "",
    attachmentFiles: atts(true),
    initiator: "李施工",
    initiateTime: "2024-10-05 14:00",
    status: "approved",
    currentApprover: "",
    updateTime: "2024-10-12T11:00:00Z",
    history: [
      { time: "2024-10-05 14:00", operator: "李施工", operatorRole: "施工方", action: "提交认价申请" },
      { time: "2024-10-12 11:00", operator: "赵监理", operatorRole: "监理", action: "审批通过" },
    ],
  },
  {
    id: "RJ-007",
    contractId: "c-002",
    contractName: "贵港钢铁原料场环保改造工程合同",
    contractNumber: "HT-2026-002",
    projectName: "原料场环保改造",
    projectLeader: "王项目",
    reportUnit: "环保管理部",
    adminDept: "工程管理部",
    signedAmount: 32800000,
    amendedAmount: 1500000,
    applyNumber: "RJ-2024-007",
    contentBrief: "设计变更认价",
    budgetAmount: 150000,
    exceedRatio: "0.46",
    relatedChangeId: "BG-007",
    relatedChangeName: "封闭大棚密封节点变更",
    reason: "密封节点变更对应认价。",
    remark: "",
    attachmentFiles: atts(true),
    initiator: "张施工",
    initiateTime: "2024-10-15 09:30",
    status: "approving",
    currentApprover: "钱监理",
    updateTime: "2024-10-16T10:00:00Z",
    history: [
      { time: "2024-10-15 09:30", operator: "张施工", operatorRole: "施工方", action: "提交认价申请" },
    ],
  },
];

const DEMO_PAD_MIN = 5;

export function getPricingsByContractId(contractId: string) {
  const matched = pricingApplications.filter((p) => p.contractId === contractId);
  if (matched.length >= DEMO_PAD_MIN) return matched;
  const templates = matched.length > 0 ? matched : pricingApplications;
  const statusCycle: PricingStatus[] = ['approved', 'approving', 'rejected', 'unsubmitted', 'approving'];
  const result = [...matched];
  let i = 0;
  while (result.length < DEMO_PAD_MIN) {
    const t = templates[i % templates.length];
    const n = result.length + 1;
    const status = statusCycle[(n - 1) % statusCycle.length];
    result.push({
      ...t,
      id: `RJ-pad-${contractId}-${n}`,
      contractId,
      applyNumber: `RJ-DEMO-${contractId}-${String(n).padStart(2, '0')}`,
      status,
      currentApprover: status === 'approving' ? '赵监理' : '',
    });
    i += 1;
  }
  return result;
}

export function getPricingApplication(id: string, contractId?: string) {
  const direct = pricingApplications.find((p) => p.id === id);
  if (direct) return direct;
  if (!contractId) return undefined;
  return getPricingsByContractId(contractId).find((p) => p.id === id);
}
