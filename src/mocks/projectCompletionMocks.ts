/** 项目竣工确认 — 项目列表与竣工确认演示数据 */

export type ProjectRunStatus = '正常' | '暂停' | '终止';
export type ProjectCompletionStatus = '' | '已竣工';

export interface ProjectCompletionItem {
  id: string;
  projectName: string;
  approvalNo: string;
  projectType: string;
  approvalDate: string;
  reportDept: string;
  managerName: string;
  managerPhone: string;
  implementDept: string;
  /** 项目竣工时间（列表展示，未竣工可为空） */
  projectCompleteDate: string;
  /** 已竣工合同数 */
  completedContractCount: number;
  /** 合同总数 */
  totalContractCount: number;
  runStatus: ProjectRunStatus;
  completionStatus: ProjectCompletionStatus;
  /** 项目实际金额（元） */
  actualAmountYuan: number;
}

export interface ProjectCompletionApplication {
  id: string;
  projectId: string;
  projectName: string;
  approvalNo: string;
  actualAmountYuan: number;
  projectType: string;
  implementDept: string;
  applicant: string;
  applyTime: string;
  completeDate: string;
  completeDesc: string;
  remark: string;
  /** 附件：configId -> 文件名列表 */
  attachments: Record<string, string[]>;
  status: '草稿' | '已提交' | '已竣工';
}

/** 每次竣工确认/修改的历史快照 */
export interface ProjectCompletionHistoryRecord {
  id: string;
  projectId: string;
  /** 操作人 */
  operator: string;
  /** 操作时间 */
  operateTime: string;
  /** 操作类型 */
  action: '提交' | '修改';
  /** 竣工详情单快照 */
  snapshot: ProjectCompletionApplication;
}

export const projectRunStatusMap: Record<
  ProjectRunStatus,
  { label: string; color: string; bg: string }
> = {
  正常: { label: '正常', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
  暂停: { label: '暂停', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
  终止: { label: '终止', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
};

export let projectCompletionList: ProjectCompletionItem[] = [
  {
    id: 'pcp-001',
    projectName: '道路改造',
    approvalNo: '2341234',
    projectType: '技改-基础设施',
    approvalDate: '2022-12-12',
    reportDept: '信息部',
    managerName: '小明',
    managerPhone: '15691993333',
    implementDept: '信息部',
    projectCompleteDate: '2021-11-22',
    completedContractCount: 0,
    totalContractCount: 0,
    runStatus: '暂停',
    completionStatus: '',
    actualAmountYuan: 2333300,
  },
  {
    id: 'pcp-002',
    projectName: '项目管理系统',
    approvalNo: '1234123',
    projectType: '技改-基础设施',
    approvalDate: '2022-12-12',
    reportDept: '信息部',
    managerName: '小明',
    managerPhone: '15691993333',
    implementDept: '信息部',
    projectCompleteDate: '2021-11-22',
    completedContractCount: 0,
    totalContractCount: 0,
    runStatus: '终止',
    completionStatus: '',
    actualAmountYuan: 1850000,
  },
  {
    id: 'pcp-003',
    projectName: '项目管理系统建设',
    approvalNo: '1234123',
    projectType: '技改-基础设施',
    approvalDate: '2022-12-12',
    reportDept: '信息部',
    managerName: '小明',
    managerPhone: '15691993333',
    implementDept: '信息部',
    projectCompleteDate: '2021-11-22',
    completedContractCount: 2,
    totalContractCount: 10,
    runStatus: '正常',
    completionStatus: '已竣工',
    actualAmountYuan: 12343,
  },
  {
    id: 'pcp-004',
    projectName: '项目管理系统建设',
    approvalNo: '1234123',
    projectType: '技改-基础设施',
    approvalDate: '2022-12-12',
    reportDept: '信息部',
    managerName: '小明',
    managerPhone: '15691993333',
    implementDept: '信息部',
    projectCompleteDate: '2021-11-22',
    completedContractCount: 10,
    totalContractCount: 10,
    runStatus: '正常',
    completionStatus: '已竣工',
    actualAmountYuan: 9800000,
  },
  {
    id: 'pcp-005',
    projectName: '高炉本体耐材砌筑工程',
    approvalNo: 'LX-2026-1001',
    projectType: '技改-工艺改造',
    approvalDate: '2025-06-18',
    reportDept: '炼铁事业部',
    managerName: '张明远',
    managerPhone: '13800138001',
    implementDept: '炼铁事业部',
    projectCompleteDate: '',
    completedContractCount: 3,
    totalContractCount: 8,
    runStatus: '正常',
    completionStatus: '',
    actualAmountYuan: 26460000,
  },
  {
    id: 'pcp-006',
    projectName: '转炉除尘系统改造',
    approvalNo: 'LX-2026-1008',
    projectType: '技改-环保改造',
    approvalDate: '2025-08-02',
    reportDept: '炼钢事业部',
    managerName: '李建国',
    managerPhone: '13900139008',
    implementDept: '炼钢事业部',
    projectCompleteDate: '',
    completedContractCount: 1,
    totalContractCount: 5,
    runStatus: '暂停',
    completionStatus: '',
    actualAmountYuan: 18205000,
  },
  {
    id: 'pcp-007',
    projectName: '热轧产线智能化升级',
    approvalNo: 'LX-2026-1015',
    projectType: '技改-智能化改造',
    approvalDate: '2025-09-15',
    reportDept: '轧钢事业部',
    managerName: '王芳',
    managerPhone: '13700137015',
    implementDept: '轧钢事业部',
    projectCompleteDate: '2026-03-20',
    completedContractCount: 6,
    totalContractCount: 6,
    runStatus: '正常',
    completionStatus: '已竣工',
    actualAmountYuan: 35600000,
  },
  {
    id: 'pcp-008',
    projectName: '余热发电配套工程',
    approvalNo: 'LX-2025-0888',
    projectType: '技改-节能改造',
    approvalDate: '2025-04-10',
    reportDept: '能源事业部',
    managerName: '赵强',
    managerPhone: '13600136088',
    implementDept: '能源事业部',
    projectCompleteDate: '',
    completedContractCount: 0,
    totalContractCount: 4,
    runStatus: '终止',
    completionStatus: '',
    actualAmountYuan: 12886000,
  },
];

/** 运行时可变的申请数据（演示） */
export let projectCompletionApplications: ProjectCompletionApplication[] = [
  {
    id: 'pca-003',
    projectId: 'pcp-003',
    projectName: '项目管理系统建设',
    approvalNo: '1234123',
    actualAmountYuan: 12343,
    projectType: '技改-基础设施',
    implementDept: '信息部',
    applicant: '小明',
    applyTime: '2021-11-20 14:30:00',
    completeDate: '2021-11-22',
    completeDesc: '项目建设内容已全部完成，功能验收通过，资料齐全，申请项目竣工。',
    remark: '请按档案要求归档竣工资料。',
    attachments: {
      'AC-PC-COMP-001': ['项目竣工报告_建设.pdf'],
      'AC-PC-COMP-002': ['设计咨询报告.docx'],
      'AC-PC-COMP-003': ['监理咨询报告.pdf'],
      'AC-PC-COMP-004': ['勘察咨询报告.pdf'],
      'AC-PC-COMP-005': ['补充说明.xlsx'],
      'AC-PC-COMP-006': [],
    },
    status: '已竣工',
  },
  {
    id: 'pca-004',
    projectId: 'pcp-004',
    projectName: '项目管理系统建设',
    approvalNo: '1234123',
    actualAmountYuan: 9800000,
    projectType: '技改-基础设施',
    implementDept: '信息部',
    applicant: '小明',
    applyTime: '2021-11-18 09:20:00',
    completeDate: '2021-11-22',
    completeDesc: '各合同均已交竣工，系统已上线运行，申请项目竣工闭环。',
    remark: '',
    attachments: {
      'AC-PC-COMP-001': ['项目竣工报告.pdf'],
      'AC-PC-COMP-002': ['设计咨询报告.pdf'],
      'AC-PC-COMP-003': ['监理咨询报告.pdf'],
      'AC-PC-COMP-004': ['勘察咨询报告.docx'],
      'AC-PC-COMP-005': [],
      'AC-PC-COMP-006': ['其他证明材料.zip'],
    },
    status: '已竣工',
  },
  {
    id: 'pca-007',
    projectId: 'pcp-007',
    projectName: '热轧产线智能化升级',
    approvalNo: 'LX-2026-1015',
    actualAmountYuan: 35600000,
    projectType: '技改-智能化改造',
    implementDept: '轧钢事业部',
    applicant: '王芳',
    applyTime: '2026-03-18 16:05:00',
    completeDate: '2026-03-20',
    completeDesc: '智能化改造已完成热负荷试车，性能指标达标，申请竣工。',
    remark: '附热试报告。',
    attachments: {
      'AC-PC-COMP-001': ['热轧智能化竣工报告.pdf'],
      'AC-PC-COMP-002': ['设计咨询报告.pdf'],
      'AC-PC-COMP-003': ['监理咨询报告.pdf'],
      'AC-PC-COMP-004': ['勘察咨询报告.pdf'],
      'AC-PC-COMP-005': ['热试报告.pdf'],
      'AC-PC-COMP-006': [],
    },
    status: '已竣工',
  },
];

/** 竣工确认操作历史（演示，按项目归档） */
export let projectCompletionHistories: ProjectCompletionHistoryRecord[] = [
  {
    id: 'pch-003-1',
    projectId: 'pcp-003',
    operator: '小明',
    operateTime: '2021-11-20 14:30:00',
    action: '提交',
    snapshot: { ...projectCompletionApplications[0] },
  },
  {
    id: 'pch-003-2',
    projectId: 'pcp-003',
    operator: '小明',
    operateTime: '2021-11-21 10:15:00',
    action: '修改',
    snapshot: {
      ...projectCompletionApplications[0],
      completeDesc: '项目建设内容已全部完成，功能验收通过，资料齐全，申请项目竣工。（已补充验收纪要）',
      remark: '请按档案要求归档竣工资料；补充验收纪要已上传。',
      applyTime: '2021-11-21 10:15:00',
    },
  },
  {
    id: 'pch-004-1',
    projectId: 'pcp-004',
    operator: '小明',
    operateTime: '2021-11-18 09:20:00',
    action: '提交',
    snapshot: { ...projectCompletionApplications[1] },
  },
  {
    id: 'pch-007-1',
    projectId: 'pcp-007',
    operator: '王芳',
    operateTime: '2026-03-18 16:05:00',
    action: '提交',
    snapshot: { ...projectCompletionApplications[2] },
  },
  {
    id: 'pch-007-2',
    projectId: 'pcp-007',
    operator: '王芳',
    operateTime: '2026-03-19 11:40:00',
    action: '修改',
    snapshot: {
      ...projectCompletionApplications[2],
      completeDesc: '智能化改造已完成热负荷试车，性能指标达标，申请竣工；热试报告已更新。',
      applyTime: '2026-03-19 11:40:00',
      remark: '附热试报告（修订版）。',
    },
  },
];

export function getProjectCompletionById(id: string) {
  return projectCompletionList.find((p) => p.id === id);
}

export function getCompletionApplicationByProjectId(projectId: string) {
  return projectCompletionApplications.find((a) => a.projectId === projectId);
}

export function getCompletionHistoriesByProjectId(projectId: string) {
  return projectCompletionHistories
    .filter((h) => h.projectId === projectId)
    .sort((a, b) => b.operateTime.localeCompare(a.operateTime));
}

/** 未竣工且未终止：可发起竣工确认 */
export function canApplyCompletion(p: ProjectCompletionItem) {
  if (p.runStatus === '终止') return false;
  if (p.completionStatus === '已竣工') return false;
  return true;
}

/** 已竣工且未终止：可修改竣工确认单 */
export function canModifyCompletion(p: ProjectCompletionItem) {
  if (p.runStatus === '终止') return false;
  return p.completionStatus === '已竣工';
}

export function formatContractCompleteRatio(completed: number, total: number) {
  return `${completed}\\${total}`;
}

export function formatAmountYuan(n: number) {
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function upsertCompletionApplication(
  app: ProjectCompletionApplication,
  opts?: { operator?: string; action?: '提交' | '修改' },
) {
  const idx = projectCompletionApplications.findIndex((a) => a.projectId === app.projectId);
  const isUpdate = idx >= 0;
  if (isUpdate) {
    projectCompletionApplications = [
      ...projectCompletionApplications.slice(0, idx),
      app,
      ...projectCompletionApplications.slice(idx + 1),
    ];
  } else {
    projectCompletionApplications = [...projectCompletionApplications, app];
  }
  const pIdx = projectCompletionList.findIndex((p) => p.id === app.projectId);
  if (pIdx >= 0) {
    projectCompletionList[pIdx] = {
      ...projectCompletionList[pIdx],
      completionStatus: '已竣工',
      projectCompleteDate: app.completeDate,
    };
  }

  const action = opts?.action || (isUpdate ? '修改' : '提交');
  const history: ProjectCompletionHistoryRecord = {
    id: `pch-${app.projectId}-${Date.now().toString(36)}`,
    projectId: app.projectId,
    operator: opts?.operator || app.applicant || '—',
    operateTime: app.applyTime || nowApplyTime(),
    action,
    snapshot: JSON.parse(JSON.stringify(app)) as ProjectCompletionApplication,
  };
  projectCompletionHistories = [history, ...projectCompletionHistories];
  return app;
}

export function nowApplyTime() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
