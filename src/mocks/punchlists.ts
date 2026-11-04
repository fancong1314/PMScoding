/** 合同执行 — 尾项清单（甲方 PMS 下发，施工方 SPM 填报，监理审核） */

export type PunchlistStatus =
  | "awaiting_plan"
  | "rectifying"
  | "approving"
  | "approved"
  | "rejected";

export interface PunchlistHistoryItem {
  time: string;
  operator: string;
  operatorRole: string;
  action: string;
  remark?: string;
}

export interface PunchlistItem {
  id: string;
  contractId: string;
  /** 尾项编号 */
  itemNumber: string;
  /** 尾项名称（甲方下发） */
  name: string;
  /** 描述（甲方下发） */
  description: string;
  /** 甲方附件（只读展示） */
  ownerAttachments: string[];
  /** 甲方检查人工号 */
  checkerId: string;
  /** 甲方检查人姓名 */
  checkerName: string;
  /** 甲方下发时间 */
  publishTime: string;
  /** 计划完工时间（施工方填写） */
  planCompleteDate: string;
  /** 实际完工时间（施工方填写） */
  actualCompleteDate: string;
  /** 验收申请说明（施工方提交验收时填写） */
  acceptRemark: string;
  /** 完工证明附件（档案配置） */
  proofFiles: Record<string, string[]>;
  /** 检查结果：空=未到检查；待甲方复查 / 合格 / 不合格 */
  checkResult: string;
  /** 检查结果说明 */
  checkResultRemark: string;
  /** 甲方复查附件（档案配置） */
  recheckFiles: Record<string, string[]>;
  status: PunchlistStatus;
  currentApprover: string;
  updateTime: string;
  history: PunchlistHistoryItem[];
}

export const punchlistStatusMap: Record<
  PunchlistStatus,
  { label: string; color: string; bg: string }
> = {
  awaiting_plan: { label: "待填计划", color: "text-amber-700", bg: "bg-amber-50" },
  rectifying: { label: "整改中", color: "text-sky-700", bg: "bg-sky-50" },
  approving: { label: "待监理审核", color: "text-blue-700", bg: "bg-blue-50" },
  approved: { label: "监理已通过", color: "text-emerald-700", bg: "bg-emerald-50" },
  rejected: { label: "已驳回", color: "text-red-700", bg: "bg-red-50" },
};

function proof(filled: boolean): Record<string, string[]> {
  if (!filled) return {};
  return {
    "AC-PUNCH-001": ["尾项整改完成照片.zip"],
    "AC-PUNCH-002": ["整改自检记录.pdf"],
  };
}

/** c-001 覆盖全部状态；含超期样例 */
export const punchlistItems: PunchlistItem[] = [
  {
    id: "WX-001",
    contractId: "c-001",
    itemNumber: "WX-2024-001",
    name: "高炉本体冷却壁局部渗水整改",
    description: "冷却壁法兰连接处发现渗水，需紧固并补涂密封胶，完成后做试压确认。",
    ownerAttachments: ["尾项现场照片_冷却壁.pdf", "问题定位图.jpg"],
    checkerId: "GG1028",
    checkerName: "刘检查",
    publishTime: "2024-10-08 10:00",
    planCompleteDate: "2024-10-20",
    actualCompleteDate: "2024-10-18",
    acceptRemark: "渗水点已紧固补胶，试压合格。",
    proofFiles: proof(true),
    checkResult: "待甲方复查",
    checkResultRemark: "监理已通过，已推送检查人在 PMS 复查",
    recheckFiles: {},
    status: "approved",
    currentApprover: "",
    updateTime: "2024-10-22T14:00:00Z",
    history: [
      { time: "2024-10-08 10:00", operator: "刘检查", operatorRole: "甲方", action: "下发尾项", remark: "PMS 同步至供应商协同" },
      { time: "2024-10-09 09:00", operator: "李施工", operatorRole: "施工方", action: "填写计划完工时间", remark: "计划 2024-10-20" },
      { time: "2024-10-18 16:30", operator: "李施工", operatorRole: "施工方", action: "提交验收申请" },
      { time: "2024-10-20 11:00", operator: "赵监理", operatorRole: "监理", action: "审批通过", remark: "现场复核合格" },
      { time: "2024-10-20 11:05", operator: "系统", operatorRole: "系统", action: "推送消息", remark: "已通知检查人刘检查（GG1028）在 PMS 复查" },
    ],
  },
  {
    id: "WX-002",
    contractId: "c-001",
    itemNumber: "WX-2024-002",
    name: "出铁场平台栏杆缺口补齐",
    description: "平台东侧栏杆缺 2 档，按设计图补焊并刷漆。",
    ownerAttachments: ["栏杆缺口照片.jpg"],
    checkerId: "GG1035",
    checkerName: "陈安全",
    publishTime: "2024-10-12 14:20",
    planCompleteDate: "2024-10-25",
    actualCompleteDate: "2024-10-24",
    acceptRemark: "栏杆已按图补焊刷漆完成。",
    proofFiles: proof(true),
    checkResult: "",
    checkResultRemark: "",
    recheckFiles: {},
    status: "approving",
    currentApprover: "赵监理",
    updateTime: "2024-10-24T17:00:00Z",
    history: [
      { time: "2024-10-12 14:20", operator: "陈安全", operatorRole: "甲方", action: "下发尾项" },
      { time: "2024-10-13 10:00", operator: "李施工", operatorRole: "施工方", action: "填写计划完工时间" },
      { time: "2024-10-24 17:00", operator: "李施工", operatorRole: "施工方", action: "提交验收申请", remark: "待监理审核" },
    ],
  },
  {
    id: "WX-003",
    contractId: "c-001",
    itemNumber: "WX-2024-003",
    name: "电气临设电缆桥架盖板缺失",
    description: "主电缆桥架局部盖板未盖齐，存在安全隐患，需补齐并固定。",
    ownerAttachments: ["桥架现场.jpg", "安全隐患通知单.pdf"],
    checkerId: "GG1042",
    checkerName: "王电检",
    publishTime: "2024-10-15 09:30",
    planCompleteDate: "2024-10-22",
    actualCompleteDate: "",
    acceptRemark: "",
    proofFiles: {},
    checkResult: "",
    checkResultRemark: "",
    recheckFiles: {},
    status: "rectifying",
    currentApprover: "",
    updateTime: "2024-10-16T08:00:00Z",
    history: [
      { time: "2024-10-15 09:30", operator: "王电检", operatorRole: "甲方", action: "下发尾项" },
      { time: "2024-10-16 08:00", operator: "张工程", operatorRole: "施工方", action: "填写计划完工时间", remark: "计划 2024-10-22" },
    ],
  },
  {
    id: "WX-004",
    contractId: "c-001",
    itemNumber: "WX-2024-004",
    name: "除尘管道保温破损修补",
    description: "出铁场除尘主管保温局部破损，按保温规范修补并恢复铝皮。",
    ownerAttachments: ["保温破损.jpg"],
    checkerId: "GG1028",
    checkerName: "刘检查",
    publishTime: "2024-09-20 11:00",
    planCompleteDate: "2024-09-30",
    actualCompleteDate: "",
    acceptRemark: "",
    proofFiles: {},
    checkResult: "",
    checkResultRemark: "",
    recheckFiles: {},
    status: "rectifying",
    currentApprover: "",
    updateTime: "2024-09-22T10:00:00Z",
    history: [
      { time: "2024-09-20 11:00", operator: "刘检查", operatorRole: "甲方", action: "下发尾项" },
      { time: "2024-09-22 10:00", operator: "李施工", operatorRole: "施工方", action: "填写计划完工时间", remark: "计划 2024-09-30（已超期未完工）" },
    ],
  },
  {
    id: "WX-005",
    contractId: "c-001",
    itemNumber: "WX-2024-005",
    name: "安全通道标识与护栏完善",
    description: "施工区域安全通道标识不全，局部护栏高度不足，需按安标完善。",
    ownerAttachments: ["安全检查记录.pdf"],
    checkerId: "GG1035",
    checkerName: "陈安全",
    publishTime: "2024-10-18 15:00",
    planCompleteDate: "",
    actualCompleteDate: "",
    acceptRemark: "",
    proofFiles: {},
    checkResult: "",
    checkResultRemark: "",
    recheckFiles: {},
    status: "awaiting_plan",
    currentApprover: "",
    updateTime: "2024-10-18T15:00:00Z",
    history: [
      { time: "2024-10-18 15:00", operator: "陈安全", operatorRole: "甲方", action: "下发尾项", remark: "待施工方完善计划完工时间" },
    ],
  },
  {
    id: "WX-006",
    contractId: "c-001",
    itemNumber: "WX-2024-006",
    name: "液压站油渍清理及接油盘补装",
    description: "液压站地面油渍需清理，接油盘缺失处补装。",
    ownerAttachments: ["油渍现场.jpg"],
    checkerId: "GG1050",
    checkerName: "赵设备",
    publishTime: "2024-10-10 09:00",
    planCompleteDate: "2024-10-16",
    actualCompleteDate: "2024-10-15",
    acceptRemark: "油渍已清理，接油盘已补装。",
    proofFiles: proof(true),
    checkResult: "",
    checkResultRemark: "",
    recheckFiles: {},
    status: "rejected",
    currentApprover: "",
    updateTime: "2024-10-17T16:00:00Z",
    history: [
      { time: "2024-10-10 09:00", operator: "赵设备", operatorRole: "甲方", action: "下发尾项" },
      { time: "2024-10-11 09:30", operator: "张工程", operatorRole: "施工方", action: "填写计划完工时间" },
      { time: "2024-10-15 18:00", operator: "张工程", operatorRole: "施工方", action: "提交验收申请" },
      { time: "2024-10-17 16:00", operator: "赵监理", operatorRole: "监理", action: "审批驳回", remark: "接油盘规格不符，请按图更换后重新提交" },
    ],
  },
  {
    id: "WX-007",
    contractId: "c-001",
    itemNumber: "WX-2024-007",
    name: "资料归档目录与实体不一致项",
    description: "竣工资料目录中 3 项与现场实体不一致，需更正目录或补扫件。",
    ownerAttachments: ["资料核查表.xlsx"],
    checkerId: "GG1060",
    checkerName: "孙资料",
    publishTime: "2024-10-20 10:30",
    planCompleteDate: "",
    actualCompleteDate: "",
    acceptRemark: "",
    proofFiles: {},
    checkResult: "",
    checkResultRemark: "",
    recheckFiles: {},
    status: "awaiting_plan",
    currentApprover: "",
    updateTime: "2024-10-20T10:30:00Z",
    history: [
      { time: "2024-10-20 10:30", operator: "孙资料", operatorRole: "甲方", action: "下发尾项" },
    ],
  },
  {
    id: "WX-008",
    contractId: "c-001",
    itemNumber: "WX-2024-008",
    name: "炉顶平台花纹板翘曲矫正",
    description: "炉顶平台局部花纹板翘曲，影响通行，需矫正或更换。",
    ownerAttachments: ["翘曲照片.jpg"],
    checkerId: "GG1028",
    checkerName: "刘检查",
    publishTime: "2024-10-21 08:40",
    planCompleteDate: "2024-11-05",
    actualCompleteDate: "2024-11-03",
    acceptRemark: "花纹板已矫正，通行正常。",
    proofFiles: proof(true),
    checkResult: "",
    checkResultRemark: "",
    recheckFiles: {},
    status: "approving",
    currentApprover: "赵监理",
    updateTime: "2024-11-03T19:00:00Z",
    history: [
      { time: "2024-10-21 08:40", operator: "刘检查", operatorRole: "甲方", action: "下发尾项" },
      { time: "2024-10-22 09:00", operator: "李施工", operatorRole: "施工方", action: "填写计划完工时间" },
      { time: "2024-11-03 19:00", operator: "李施工", operatorRole: "施工方", action: "提交验收申请" },
    ],
  },
  {
    id: "WX-009",
    contractId: "c-002",
    itemNumber: "WX-2024-009",
    name: "封闭大棚侧墙密封条缺失",
    description: "原料场封闭大棚侧墙局部密封条脱落，需更换密封。",
    ownerAttachments: ["密封条照片.jpg"],
    checkerId: "GG2011",
    checkerName: "周环保",
    publishTime: "2024-11-01 11:00",
    planCompleteDate: "2024-11-10",
    actualCompleteDate: "",
    acceptRemark: "",
    proofFiles: {},
    checkResult: "",
    checkResultRemark: "",
    recheckFiles: {},
    status: "rectifying",
    currentApprover: "",
    updateTime: "2024-11-02T09:00:00Z",
    history: [
      { time: "2024-11-01 11:00", operator: "周环保", operatorRole: "甲方", action: "下发尾项" },
      { time: "2024-11-02 09:00", operator: "张施工", operatorRole: "施工方", action: "填写计划完工时间" },
    ],
  },
];

/** 计划完工日已过且尚未监理通过 → 超期 */
export function isPunchlistOverdue(item: PunchlistItem, today = new Date()): boolean {
  if (!item.planCompleteDate) return false;
  if (item.status === "approved") return false;
  const todayStr = today.toISOString().slice(0, 10);
  return item.planCompleteDate < todayStr;
}

const DEMO_PAD_MIN = 5;

export function getPunchlistsByContractId(contractId: string) {
  const matched = punchlistItems.filter((p) => p.contractId === contractId);
  if (matched.length >= DEMO_PAD_MIN) return matched;
  const templates = matched.length > 0 ? matched : punchlistItems;
  const statusCycle: PunchlistStatus[] = [
    'approved',
    'approving',
    'rejected',
    'awaiting_plan',
    'rectifying',
  ];
  const result = [...matched];
  let i = 0;
  while (result.length < DEMO_PAD_MIN) {
    const t = templates[i % templates.length];
    const n = result.length + 1;
    const status = statusCycle[(n - 1) % statusCycle.length];
    result.push({
      ...t,
      id: `WX-pad-${contractId}-${n}`,
      contractId,
      itemNumber: `WX-DEMO-${contractId}-${String(n).padStart(2, '0')}`,
      name: `${t.name}（演示${n}）`,
      status,
      currentApprover: status === 'approving' ? '赵监理' : '',
      checkResult: status === 'approved' ? '待甲方复查' : '',
      recheckFiles: {},
    });
    i += 1;
  }
  return result;
}

export function getPunchlistItem(id: string, contractId?: string) {
  const direct = punchlistItems.find((p) => p.id === id);
  if (direct) return direct;
  if (!contractId) return undefined;
  return getPunchlistsByContractId(contractId).find((p) => p.id === id);
}

/** 监理已通过且待甲方复查 */
export function canRecheckPunchlist(item: PunchlistItem): boolean {
  return item.status === 'approved' && (item.checkResult === '待甲方复查' || item.checkResult === '');
}

export function createPunchlistItem(
  contractId: string,
  data: {
    name: string;
    description: string;
    checkerId: string;
    checkerName: string;
    publishTime: string;
    ownerAttachments: string[];
  },
): PunchlistItem {
  const now = new Date();
  const item: PunchlistItem = {
    id: `WX-${Date.now()}`,
    contractId,
    itemNumber: `WX-${now.getFullYear()}-${String(Date.now()).slice(-4)}`,
    name: data.name,
    description: data.description,
    ownerAttachments: data.ownerAttachments,
    checkerId: data.checkerId,
    checkerName: data.checkerName,
    publishTime: data.publishTime,
    planCompleteDate: '',
    actualCompleteDate: '',
    acceptRemark: '',
    proofFiles: {},
    checkResult: '',
    checkResultRemark: '',
    recheckFiles: {},
    status: 'awaiting_plan',
    currentApprover: '',
    updateTime: now.toISOString(),
    history: [
      {
        time: now.toLocaleString('zh-CN'),
        operator: data.checkerName || '当前用户',
        operatorRole: '甲方',
        action: '下发尾项',
        remark: '新增尾项并同步至供应商协同',
      },
    ],
  };
  punchlistItems.unshift(item);
  return item;
}

export function importPunchlistItems(
  contractId: string,
  rows: { name: string; description: string; checkerId: string; checkerName: string }[],
): PunchlistItem[] {
  const publishTime = new Date().toLocaleString('zh-CN');
  return rows.map((row) =>
    createPunchlistItem(contractId, {
      name: row.name,
      description: row.description,
      checkerId: row.checkerId || 'GG0000',
      checkerName: row.checkerName || '当前用户',
      publishTime,
      ownerAttachments: [],
    }),
  );
}

export function deletePunchlistItems(ids: string[]): number {
  let removed = 0;
  ids.forEach((id) => {
    const idx = punchlistItems.findIndex((p) => p.id === id);
    if (idx >= 0) {
      punchlistItems.splice(idx, 1);
      removed += 1;
    }
  });
  return removed;
}

export function recheckPunchlistItem(
  id: string,
  contractId: string,
  payload: {
    passed: boolean;
    remark: string;
    recheckFiles: Record<string, string[]>;
  },
  operator = '当前用户',
): PunchlistItem | undefined {
  const item = getPunchlistItem(id, contractId);
  if (!item || !canRecheckPunchlist(item)) return undefined;
  const updated: PunchlistItem = {
    ...item,
    checkResult: payload.passed ? '合格' : '不合格',
    checkResultRemark: payload.remark,
    recheckFiles: payload.recheckFiles,
    updateTime: new Date().toISOString(),
    history: [
      ...item.history,
      {
        time: new Date().toLocaleString('zh-CN'),
        operator,
        operatorRole: '甲方',
        action: payload.passed ? '复查通过' : '复查不通过',
        remark: payload.remark,
      },
    ],
  };
  const idx = punchlistItems.findIndex((p) => p.id === id);
  if (idx >= 0) punchlistItems[idx] = updated;
  else punchlistItems.unshift(updated);
  return updated;
}

export function getPunchlistImportTemplateCsv(): string {
  return [
    '尾项名称,描述,检查人工号,检查人姓名',
    '示例-平台栏杆补齐,平台东侧栏杆缺档需补焊刷漆,GG1028,刘检查',
    '示例-标识完善,安全通道标识不全需按安标完善,GG1035,陈安全',
  ].join('\n');
}
