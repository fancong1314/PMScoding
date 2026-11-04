/** 合同执行 — 变更申请 */

export type ChangeStatus = "unsubmitted" | "approving" | "approved" | "rejected";

export type ChangeTypeOption = "无" | "认价" | "费用增补";

export const CHANGE_REASON_OPTIONS = [
  "工艺技术修改",
  "设备技术修改",
  "工程内容变化",
  "设计修改",
  "设计优化",
  "使用功能改变",
  "提出合理化建议",
  "地勘资料变化",
  "材料代用",
  "其他",
] as const;

export interface ChangeHistoryItem {
  time: string;
  operator: string;
  operatorRole: string;
  action: string;
  remark?: string;
}

export interface ChangeApplication {
  id: string;
  contractId: string;
  applyNumber: string;
  /** 变更名称 */
  changeName: string;
  changeType: ChangeTypeOption;
  /** 变更原因（多选） */
  changeReasons: string[];
  reasonDescription: string;
  schemeDescription: string;
  remark: string;
  attachmentFiles: Record<string, string[]>;
  /** 表头带出 */
  contractName: string;
  contractNumber: string;
  projectName: string;
  projectLeader: string;
  reportUnit: string;
  supplierName: string;
  supervisorUnit: string;
  initiator: string;
  initiateTime: string;
  status: ChangeStatus;
  currentApprover: string;
  updateTime: string;
  history: ChangeHistoryItem[];
}

export const changeStatusMap: Record<ChangeStatus, { label: string; color: string; bg: string }> = {
  unsubmitted: { label: "未送审", color: "text-amber-700", bg: "bg-amber-50" },
  approving: { label: "审批中", color: "text-blue-700", bg: "bg-blue-50" },
  approved: { label: "已通过", color: "text-emerald-700", bg: "bg-emerald-50" },
  rejected: { label: "已驳回", color: "text-red-700", bg: "bg-red-50" },
};

function atts(filled: boolean): Record<string, string[]> {
  if (!filled) return {};
  return {
    "AC-CHANGE-001": ["变更申请说明.pdf"],
    "AC-CHANGE-002": ["变更方案附图.jpg"],
  };
}

const baseC001 = {
  contractId: "c-001",
  contractName: "贵港钢铁2#高炉大修工程土建施工合同",
  contractNumber: "HT-2026-001",
  projectName: "2#高炉大修工程",
  projectLeader: "张工程",
  reportUnit: "项目管理部",
  supplierName: "江苏建工集团有限公司",
  supervisorUnit: "贵港钢铁2#高炉大修工程监理合同",
};

export const changeApplications: ChangeApplication[] = [
  {
    id: "BG-001",
    ...baseC001,
    applyNumber: "BG-2024-001",
    changeName: "钢结构用量变更申请",
    changeType: "费用增补",
    changeReasons: ["工程内容变化", "设计修改"],
    reasonDescription: "炉壳安装阶段设计变更，钢结构用量增加约12吨。",
    schemeDescription: "按设计变更通知单增补钢结构安装，预估投资约28万元。",
    remark: "",
    attachmentFiles: atts(true),
    initiator: "李施工",
    initiateTime: "2024-06-10 09:30",
    status: "approved",
    currentApprover: "",
    updateTime: "2024-06-18T14:00:00Z",
    history: [
      { time: "2024-06-10 09:30", operator: "李施工", operatorRole: "施工方", action: "提交变更申请" },
      { time: "2024-06-15 11:00", operator: "赵监理", operatorRole: "监理", action: "审批通过", remark: "变更依据充分" },
    ],
  },
  {
    id: "BG-002",
    ...baseC001,
    applyNumber: "BG-2024-002",
    changeName: "基础加固方案变更",
    changeType: "认价",
    changeReasons: ["地勘资料变化"],
    reasonDescription: "基础开挖后地质与地勘不符，需加固。",
    schemeDescription: "增加桩基及底板加厚，预估投资约45万元。",
    remark: "需同步认价",
    attachmentFiles: atts(true),
    initiator: "李施工",
    initiateTime: "2024-07-02 10:00",
    status: "approving",
    currentApprover: "赵监理",
    updateTime: "2024-07-03T09:00:00Z",
    history: [
      { time: "2024-07-02 10:00", operator: "李施工", operatorRole: "施工方", action: "提交变更申请", remark: "待监理审核" },
    ],
  },
  {
    id: "BG-003",
    ...baseC001,
    applyNumber: "BG-2024-003",
    changeName: "材料品牌替换变更",
    changeType: "无",
    changeReasons: ["材料代用", "提出合理化建议"],
    reasonDescription: "原指定品牌供货周期无法满足工期，申请等强替代。",
    schemeDescription: "采用同等级替代材料，投资不变。",
    remark: "",
    attachmentFiles: atts(false),
    initiator: "张工程",
    initiateTime: "2024-08-05 14:20",
    status: "unsubmitted",
    currentApprover: "",
    updateTime: "2024-08-05T14:20:00Z",
    history: [
      { time: "2024-08-05 14:20", operator: "张工程", operatorRole: "施工方", action: "保存草稿" },
    ],
  },
  {
    id: "BG-004",
    ...baseC001,
    applyNumber: "BG-2024-004",
    changeName: "施工组织设计调整",
    changeType: "无",
    changeReasons: ["设计优化"],
    reasonDescription: "优化吊装顺序，减少交叉作业。",
    schemeDescription: "调整施工组织设计章节3.2，无投资增加。",
    remark: "",
    attachmentFiles: atts(true),
    initiator: "李施工",
    initiateTime: "2024-08-20 09:00",
    status: "rejected",
    currentApprover: "",
    updateTime: "2024-08-25T16:00:00Z",
    history: [
      { time: "2024-08-20 09:00", operator: "李施工", operatorRole: "施工方", action: "提交变更申请" },
      { time: "2024-08-25 16:00", operator: "赵监理", operatorRole: "监理", action: "审批驳回", remark: "请补充安全专项方案后再报" },
    ],
  },
  {
    id: "BG-005",
    ...baseC001,
    applyNumber: "BG-2024-005",
    changeName: "设备规格变更申请",
    changeType: "费用增补",
    changeReasons: ["设备技术修改"],
    reasonDescription: "业主要求提升除尘风机功率。",
    schemeDescription: "更换大功率风机及配套电缆，预估投资约60万元。",
    remark: "",
    attachmentFiles: atts(true),
    initiator: "王安全",
    initiateTime: "2024-09-01 11:00",
    status: "approving",
    currentApprover: "赵监理",
    updateTime: "2024-09-02T10:00:00Z",
    history: [
      { time: "2024-09-01 11:00", operator: "王安全", operatorRole: "施工方", action: "提交变更申请" },
    ],
  },
  {
    id: "BG-006",
    ...baseC001,
    applyNumber: "BG-2024-006",
    changeName: "使用功能局部调整",
    changeType: "认价",
    changeReasons: ["使用功能改变"],
    reasonDescription: "操作室增加监控机柜位。",
    schemeDescription: "增加机柜基础及桥架，预估投资约8万元。",
    remark: "",
    attachmentFiles: atts(true),
    initiator: "李施工",
    initiateTime: "2024-09-15 08:40",
    status: "approved",
    currentApprover: "",
    updateTime: "2024-09-20T15:00:00Z",
    history: [
      { time: "2024-09-15 08:40", operator: "李施工", operatorRole: "施工方", action: "提交变更申请" },
      { time: "2024-09-20 15:00", operator: "赵监理", operatorRole: "监理", action: "审批通过" },
    ],
  },
  {
    id: "BG-007",
    contractId: "c-002",
    contractName: "贵港钢铁原料场环保改造工程合同",
    contractNumber: "HT-2026-002",
    projectName: "原料场环保改造",
    projectLeader: "王项目",
    reportUnit: "环保管理部",
    supplierName: "南京城建集团有限公司",
    supervisorUnit: "贵港钢铁原料场环保改造工程监理合同",
    applyNumber: "BG-2024-007",
    changeName: "封闭大棚密封节点变更",
    changeType: "费用增补",
    changeReasons: ["设计修改", "其他"],
    reasonDescription: "侧墙密封节点按现场实测调整。",
    schemeDescription: "增补密封胶条及压板，预估投资约15万元。",
    remark: "",
    attachmentFiles: atts(true),
    initiator: "张施工",
    initiateTime: "2024-10-08 09:00",
    status: "approving",
    currentApprover: "钱监理",
    updateTime: "2024-10-09T11:00:00Z",
    history: [
      { time: "2024-10-08 09:00", operator: "张施工", operatorRole: "施工方", action: "提交变更申请" },
    ],
  },
];

const DEMO_PAD_MIN = 5;

export function getChangesByContractId(contractId: string) {
  const matched = changeApplications.filter((c) => c.contractId === contractId);
  if (matched.length >= DEMO_PAD_MIN) return matched;
  const templates = matched.length > 0 ? matched : changeApplications;
  const statusCycle: ChangeStatus[] = ['approved', 'approving', 'rejected', 'unsubmitted', 'approving'];
  const result = [...matched];
  let i = 0;
  while (result.length < DEMO_PAD_MIN) {
    const t = templates[i % templates.length];
    const n = result.length + 1;
    const status = statusCycle[(n - 1) % statusCycle.length];
    result.push({
      ...t,
      id: `BG-pad-${contractId}-${n}`,
      contractId,
      applyNumber: `BG-DEMO-${contractId}-${String(n).padStart(2, '0')}`,
      changeName: `${t.changeName}（演示${n}）`,
      status,
      currentApprover: status === 'approving' ? '赵监理' : '',
    });
    i += 1;
  }
  return result;
}

export function getApprovedChangesByContract(contractId: string) {
  return getChangesByContractId(contractId).filter((c) => c.status === 'approved');
}

export function getChangeApplication(id: string, contractId?: string) {
  const direct = changeApplications.find((c) => c.id === id);
  if (direct) return direct;
  if (!contractId) return undefined;
  return getChangesByContractId(contractId).find((c) => c.id === id);
}
