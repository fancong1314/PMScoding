import { initiationOverviewRecords } from './initiationOverviewMocks';

/** 提前后评价申请状态（挂在项目总览项目上） */
export type EarlyEvalApprovalStatus = '未申请' | '审批中' | '申请通过' | '已驳回';

export interface EarlyEvaluationApplyState {
  overviewId: string;
  approvalStatus: EarlyEvalApprovalStatus;
  isFormalEval: string;
  applyReason: string;
  applySuggestion: string;
  acceptanceFiles: string[];
  applyFiles: string[];
  currentReviewer: string;
  applyDate: string;
  applicant: string;
}

export interface ApprovalNode {
  seq: number;
  nodeName: string;
  reviewer: string;
  status: 'approved' | 'rejected' | 'processing' | 'pending';
  opinion: string;
  time: string;
}

function emptyState(overviewId: string, applicant: string): EarlyEvaluationApplyState {
  return {
    overviewId,
    approvalStatus: '未申请',
    isFormalEval: '',
    applyReason: '',
    applySuggestion: '',
    acceptanceFiles: [],
    applyFiles: [],
    currentReviewer: '',
    applyDate: '',
    applicant,
  };
}

/** 演示：覆盖未申请 / 审批中 / 申请通过 / 已驳回 */
const seedStates: EarlyEvaluationApplyState[] = [
  {
    overviewId: 'ov-01',
    approvalStatus: '审批中',
    isFormalEval: '是',
    applyReason: '项目已按计划完成全部施工内容，抑尘效果达标，具备提前后评价条件。',
    applySuggestion: '建议尽快组织后评价，总结封闭抑尘改造经验。',
    acceptanceFiles: ['抑尘效果验收报告.pdf'],
    applyFiles: ['监理总结报告.pdf'],
    currentReviewer: '事业部-李志明',
    applyDate: '2025-11-15',
    applicant: '小明',
  },
  {
    overviewId: 'ov-02',
    approvalStatus: '申请通过',
    isFormalEval: '是',
    applyReason: '脱硫脱硝提标改造后排放持续达标，已稳定运行，申请提前后评价。',
    applySuggestion: '建议总结环保改造经验并推广。',
    acceptanceFiles: ['环保监测报告.pdf'],
    applyFiles: ['运行数据报告.pdf'],
    currentReviewer: '总师室-赵明辉',
    applyDate: '2025-10-20',
    applicant: '李明',
  },
  {
    overviewId: 'ov-03',
    approvalStatus: '已驳回',
    isFormalEval: '否',
    applyReason: '项目已终止，不具备提前后评价条件。',
    applySuggestion: '终止项目不建议开展后评价。',
    acceptanceFiles: [],
    applyFiles: [],
    currentReviewer: '',
    applyDate: '2025-12-01',
    applicant: '孙丽',
  },
  {
    overviewId: 'ov-04',
    approvalStatus: '审批中',
    isFormalEval: '是',
    applyReason: '热风炉阀门组大修已完成，风温恢复正常，申请提前后评价。',
    applySuggestion: '建议纳入标准化检修规程。',
    acceptanceFiles: ['阀门组验收报告.pdf'],
    applyFiles: [],
    currentReviewer: '总师室论证员-孙文博',
    applyDate: '2025-12-10',
    applicant: '王强',
  },
  {
    overviewId: 'ov-06',
    approvalStatus: '已驳回',
    isFormalEval: '是',
    applyReason: '项目暂停中，节能指标尚未充分验证。',
    applySuggestion: '恢复运行并完成对标后再申请。',
    acceptanceFiles: [],
    applyFiles: [],
    currentReviewer: '',
    applyDate: '2025-11-01',
    applicant: '周涛',
  },
  {
    overviewId: 'ov-08',
    approvalStatus: '申请通过',
    isFormalEval: '是',
    applyReason: '检定标准器更新完成并投用，申请提前后评价。',
    applySuggestion: '建议纳入计量设备标准化更新清单。',
    acceptanceFiles: ['检定报告.pdf'],
    applyFiles: ['采购验收单.pdf'],
    currentReviewer: '总师室-赵明辉',
    applyDate: '2025-11-20',
    applicant: '陈建华',
  },
];

let applyStore: Record<string, EarlyEvaluationApplyState> | null = null;

function buildStore(): Record<string, EarlyEvaluationApplyState> {
  const map: Record<string, EarlyEvaluationApplyState> = {};
  initiationOverviewRecords.forEach((r) => {
    map[r.id] = emptyState(r.id, r.projectManager);
  });
  seedStates.forEach((s) => {
    map[s.overviewId] = { ...s };
  });
  return map;
}

export function getEarlyEvalApplyState(overviewId: string): EarlyEvaluationApplyState {
  if (!applyStore) applyStore = buildStore();
  const ov = initiationOverviewRecords.find((r) => r.id === overviewId);
  return (
    applyStore[overviewId] ||
    emptyState(overviewId, ov?.projectManager || '—')
  );
}

export function upsertEarlyEvalApplyState(next: EarlyEvaluationApplyState) {
  if (!applyStore) applyStore = buildStore();
  applyStore = { ...applyStore, [next.overviewId]: { ...next } };
  return applyStore[next.overviewId];
}

export function earlyEvalStatusLabel(status: string) {
  return status || '未申请';
}

export function earlyEvalStatusStyle(status: string) {
  if (status === '未申请' || !status) return 'bg-slate-100 text-slate-600';
  if (status === '审批中') return 'bg-amber-100 text-amber-700';
  if (status === '申请通过') return 'bg-emerald-100 text-emerald-700';
  if (status === '已驳回') return 'bg-red-100 text-red-600';
  return 'bg-slate-100 text-slate-600';
}

export function getEarlyEvaluationApprovalDetail(
  overviewId: string,
): { approvalNo: string; applicant: string; applyTime: string; nodes: ApprovalNode[] } | null {
  const state = getEarlyEvalApplyState(overviewId);
  const ov = initiationOverviewRecords.find((r) => r.id === overviewId);
  if (!ov || state.approvalStatus === '未申请') return null;

  const allNodes: ApprovalNode[] = [
    {
      seq: 1,
      nodeName: '本单位分管领导',
      reviewer: '刘志刚',
      status: 'approved',
      opinion: '同意申请提前后评价，项目目标达成情况良好。',
      time: state.approvalStatus === '审批中' ? state.applyDate : '2025-12-01',
    },
    {
      seq: 2,
      nodeName: '事业部中层领导',
      reviewer: '李志明',
      status:
        state.approvalStatus === '审批中'
          ? 'processing'
          : state.approvalStatus === '已驳回'
            ? 'rejected'
            : 'approved',
      opinion:
        state.approvalStatus === '已驳回' ? '项目条件不满足，建议驳回。' : '同意，转总师室论证。',
      time:
        state.approvalStatus === '已驳回'
          ? '2025-12-05'
          : state.approvalStatus === '审批中'
            ? ''
            : '2025-12-05',
    },
    {
      seq: 3,
      nodeName: '总师室（论证员）',
      reviewer: '孙文博',
      status:
        state.approvalStatus === '已驳回'
          ? 'pending'
          : state.approvalStatus === '申请通过'
            ? 'approved'
            : 'pending',
      opinion:
        state.approvalStatus === '申请通过'
          ? '经论证确认，项目达到预期效果，同意提前后评价。'
          : '',
      time: state.approvalStatus === '申请通过' ? '2025-12-10' : '',
    },
    {
      seq: 4,
      nodeName: '总师室分管主任工程师',
      reviewer: '赵明辉',
      status: state.approvalStatus === '申请通过' ? 'approved' : 'pending',
      opinion: state.approvalStatus === '申请通过' ? '审核通过，同意提前后评价。' : '',
      time: state.approvalStatus === '申请通过' ? '2025-12-12' : '',
    },
    {
      seq: 5,
      nodeName: '副总工程师',
      reviewer: '钱志伟',
      status: state.approvalStatus === '申请通过' ? 'approved' : 'pending',
      opinion: state.approvalStatus === '申请通过' ? '同意。' : '',
      time: state.approvalStatus === '申请通过' ? '2025-12-15' : '',
    },
    {
      seq: 6,
      nodeName: '总师室领导',
      reviewer: '赵明辉',
      status: state.approvalStatus === '申请通过' ? 'approved' : 'pending',
      opinion: state.approvalStatus === '申请通过' ? '批准提前后评价申请。' : '',
      time: state.approvalStatus === '申请通过' ? '2025-12-18' : '',
    },
  ];

  return {
    approvalNo: `SQ-${ov.approvalNo}`,
    applicant: state.applicant || ov.projectManager,
    applyTime: state.applyDate || '',
    nodes: allNodes,
  };
}

/** @deprecated 兼容旧引用，请使用 getEarlyEvalApplyState */
export type EarlyEvaluationProject = EarlyEvaluationApplyState & {
  id: string;
  approvalNo: string;
  projectName: string;
  projectManager: string;
};
