/**
 * 技术协议审查演示数据：会审 / 意见签署 / 终审
 * 主体为需求计划（EngineeringDemand），逻辑对齐立项会审链
 */

import {
  engineeringDemands,
  requirementProjects,
  demandTypes,
  demandDepts,
} from './engineeringRequirementMocks';
import type {
  PlanReviewStatus,
  ReturnRestartNode,
  JointReviewMeetingInfo,
} from './planReviewMocks';
import {
  defaultJointMeeting,
  normalizePlanReviewStatus,
  planReviewStatusMap,
  INIT_RETURN_RESTART_NODE_OPTIONS,
} from './planReviewMocks';
import {
  isOpinionDeadlineExpired,
  type JointOpinionPassResult,
  type JointOpinionAttachmentFile,
  type JointOpinionSignTab,
} from './initJointOpinionSignMocks';
import type { LeaderReviewStatus } from './planLeaderReviewMocks';
import { leaderReviewStatusMap as baseLeaderStatusMap } from './planLeaderReviewMocks';

export type {
  PlanReviewStatus,
  ReturnRestartNode,
  JointReviewMeetingInfo,
  JointOpinionPassResult,
  JointOpinionAttachmentFile,
  JointOpinionSignTab,
  LeaderReviewStatus,
};

export {
  defaultJointMeeting,
  normalizePlanReviewStatus,
  planReviewStatusMap,
  isOpinionDeadlineExpired,
  INIT_RETURN_RESTART_NODE_OPTIONS,
};

/** 技术协议会审 · 退回起始节点 */
export const TECH_RETURN_RESTART_NODE_OPTIONS: { value: ReturnRestartNode; label: string }[] = [
  { value: 'dept_review', label: '部门内审' },
  { value: 're_joint', label: '重新组织会审' },
  { value: 'joint_approve', label: '会审审批' },
];

export const TECH_AGREEMENT_JOINT_STORAGE_KEY = 'ng_tech_agreement_joint_v1';
export const TECH_AGREEMENT_OPINION_SIGN_STORAGE_KEY = 'ng_tech_agreement_opinion_sign_v1';
export const TECH_AGREEMENT_FINAL_STORAGE_KEY = 'ng_tech_agreement_final_v1';

export interface TechAgreementJointReviewRecord {
  id: string;
  /** 关联需求 id */
  demandId: string;
  projectId: string;
  demandName: string;
  demandNo: string;
  approvalNo: string;
  projectName: string;
  projectMajorCategory: string;
  demandType: string;
  demandDept: string;
  /** 需求金额（万元） */
  demandAmount: number;
  applicant: string;
  applyTime: string;
  planBidDate: string;
  /** 兼容会审弹窗：等同 demandName */
  planName: string;
  /** 兼容会审弹窗：等同 demandDept */
  businessUnit: string;
  zsSortNo: number;
  projectStatus: PlanReviewStatus;
  latestStage: string;
  cancelReason: string;
  isCancelled: boolean;
  returnRestartNode?: ReturnRestartNode;
  jointMeeting?: JointReviewMeetingInfo;
}

export interface TechAgreementOpinionSignRecord {
  id: string;
  demandId: string;
  projectId: string;
  demandName: string;
  demandNo: string;
  approvalNo: string;
  projectName: string;
  projectMajorType: '新建' | '技改' | '营缮' | '零固';
  demandType: string;
  demandDept: string;
  demandAmount: number;
  applicant: string;
  applyTime: string;
  planBidDate: string;
  opinionDeadline: string;
  status: JointOpinionSignTab;
  passResult: JointOpinionPassResult;
  signTime: string;
  signer: string;
  reviewTime: string;
  reviewers: string;
  opinion: string;
  attachments: JointOpinionAttachmentFile[];
  /** 兼容签署弹窗展示 */
  planName: string;
}

export interface TechAgreementFinalReviewRecord {
  id: string;
  demandId: string;
  projectId: string;
  demandName: string;
  demandNo: string;
  approvalNo: string;
  projectName: string;
  projectMajorCategory: string;
  demandType: string;
  demandDept: string;
  demandAmount: number;
  applicant: string;
  applyTime: string;
  planBidDate: string;
  status: LeaderReviewStatus;
  cancelReason?: string;
  /** 兼容表格：等同 demandName */
  planName: string;
  businessUnit: string;
  budget: number;
}

/** 终审 TAB：已通过 → 已终审 */
export const TECH_FINAL_REVIEW_TABS: { key: LeaderReviewStatus; label: string }[] = [
  { key: 'pending_present', label: '待呈核' },
  { key: 'leader_reviewing', label: '审核中' },
  { key: 'leader_passed', label: '已终审' },
  { key: 'leader_returned', label: '已驳回' },
  { key: 'returned', label: '已退回' },
];

export const techFinalReviewStatusMap: Record<LeaderReviewStatus, { label: string; color: string }> = {
  ...baseLeaderStatusMap,
  leader_passed: { label: '已终审', color: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
};

export const techAgreementMajorCategories = ['新建', '技改', '零固', '营缮'];
export const techAgreementDemandTypes = [...demandTypes];
export const techAgreementDemandDepts = [...demandDepts];

function yuanToWan(yuan: number): number {
  return Math.round((yuan / 10000) * 100) / 100;
}

function demandProject(demandId: string) {
  const d = engineeringDemands.find((x) => x.id === demandId) || engineeringDemands[0];
  const p = requirementProjects.find((x) => x.id === d.projectId) || requirementProjects[0];
  return { d, p };
}

function buildJointSeed(): TechAgreementJointReviewRecord[] {
  const statuses: PlanReviewStatus[] = [
    'pending_joint', 'pending_joint', 'pending_joint', 'pending_joint', 'pending_joint', 'pending_joint',
    'reviewing', 'reviewing', 'reviewing', 'reviewing', 'reviewing', 'reviewing',
    'approved', 'rejected', 'returned',
  ];
  return engineeringDemands.slice(0, 15).map((d, i) => {
    const p = requirementProjects.find((x) => x.id === d.projectId) || requirementProjects[i % requirementProjects.length];
    const status = statuses[i % statuses.length];
    const amount = yuanToWan(d.demandAmount);
    return {
      id: `ta-jr-${String(i + 1).padStart(2, '0')}`,
      demandId: d.id,
      projectId: d.projectId,
      demandName: d.demandName,
      demandNo: d.demandNo,
      approvalNo: d.approvalNo || p.approvalNo,
      projectName: p.name,
      projectMajorCategory: p.majorType || '技改',
      demandType: d.demandType,
      demandDept: d.demandDept,
      demandAmount: amount,
      applicant: d.applicant,
      applyTime: d.applyTime,
      planBidDate: d.planBidDate,
      planName: d.demandName,
      businessUnit: d.demandDept,
      zsSortNo: i + 1,
      projectStatus: status,
      latestStage:
        status === 'pending_joint' ? '待会审'
          : status === 'reviewing' ? '会审中'
            : status === 'approved' ? '会审通过'
              : status === 'rejected' ? '已驳回'
                : '已退回（重新组织会审）',
      cancelReason:
        status === 'rejected' ? '技术协议条款与需求范围不一致，驳回修订'
          : status === 'returned' ? '会审材料不全，退回补充后重新组织会审'
            : '',
      isCancelled: status === 'rejected',
      returnRestartNode: status === 'returned' ? 're_joint' : undefined,
      jointMeeting:
        status === 'reviewing' || status === 'approved' ? defaultJointMeeting(i + 1) : undefined,
    };
  });
}

function buildOpinionSignSeed(): TechAgreementOpinionSignRecord[] {
  const pendingDeadlines = [
    '2026-12-31 18:00',
    '2026-11-15 17:30',
    '2026-10-20 12:00',
    '2026-09-01 14:11',
    '2026-08-20 09:00',
    '2026-12-10 16:00',
    '2026-07-15 11:00',
  ];
  const signedMeta: Array<{
    pass: JointOpinionPassResult;
    opinion: string;
    deadline: string;
    attachments: JointOpinionAttachmentFile[];
  }> = [
    {
      pass: '通过',
      opinion: '技术协议条款清晰，与需求范围匹配，同意签署通过。',
      deadline: '2026-06-30 17:00',
      attachments: [{ id: 'ta-af1', name: '技术协议会审意见.pdf', size: 1024 * 820 }],
    },
    {
      pass: '通过',
      opinion: '设备接口与供货范围已明确，建议按协议推进招标。',
      deadline: '2026-05-20 18:00',
      attachments: [{ id: 'ta-af2', name: '会审纪要.docx', size: 1024 * 256 }],
    },
    {
      pass: '不通过',
      opinion: '验收标准偏笼统，需补充量化指标后再签。',
      deadline: '2026-08-10 12:00',
      attachments: [],
    },
    {
      pass: '通过',
      opinion: '服务内容与工期安排合理，同意通过。',
      deadline: '2026-09-05 17:00',
      attachments: [{ id: 'ta-af3', name: '专业意见表.xlsx', size: 1024 * 120 }],
    },
    {
      pass: '不通过',
      opinion: '付款节点与合同模板冲突，请修订后重签。',
      deadline: '2026-07-01 18:00',
      attachments: [],
    },
    {
      pass: '通过',
      opinion: '与概算占用口径一致，同意签署。',
      deadline: '2026-10-01 18:00',
      attachments: [{ id: 'ta-af4', name: '协议论证说明.pdf', size: 1024 * 1500 }],
    },
  ];

  const records: TechAgreementOpinionSignRecord[] = [];
  // 待签署 7 条
  for (let i = 0; i < 7; i++) {
    const { d, p } = demandProject(engineeringDemands[i].id);
    const major = (p.majorType || '技改') as '新建' | '技改' | '营缮' | '零固';
    records.push({
      id: `ta-os-p${i + 1}`,
      demandId: d.id,
      projectId: d.projectId,
      demandName: d.demandName,
      demandNo: d.demandNo,
      approvalNo: d.approvalNo || p.approvalNo,
      projectName: p.name,
      projectMajorType: major,
      demandType: d.demandType,
      demandDept: d.demandDept,
      demandAmount: yuanToWan(d.demandAmount),
      applicant: d.applicant,
      applyTime: d.applyTime,
      planBidDate: d.planBidDate,
      opinionDeadline: pendingDeadlines[i],
      status: 'pending',
      passResult: '',
      signTime: '',
      signer: '',
      reviewTime: '',
      reviewers: '',
      opinion: '',
      attachments: [],
      planName: d.demandName,
    });
  }
  // 已签署 6 条
  for (let i = 0; i < 6; i++) {
    const { d, p } = demandProject(engineeringDemands[7 + i].id);
    const major = (p.majorType || '技改') as '新建' | '技改' | '营缮' | '零固';
    const meta = signedMeta[i];
    records.push({
      id: `ta-os-s${i + 1}`,
      demandId: d.id,
      projectId: d.projectId,
      demandName: d.demandName,
      demandNo: d.demandNo,
      approvalNo: d.approvalNo || p.approvalNo,
      projectName: p.name,
      projectMajorType: major,
      demandType: d.demandType,
      demandDept: d.demandDept,
      demandAmount: yuanToWan(d.demandAmount),
      applicant: d.applicant,
      applyTime: d.applyTime,
      planBidDate: d.planBidDate,
      opinionDeadline: meta.deadline,
      status: 'signed',
      passResult: meta.pass,
      signTime: `2026-0${3 + (i % 6)}-${String(10 + i).padStart(2, '0')} 10:20`,
      signer: '超级管理员',
      reviewTime: `2026-0${3 + (i % 6)}-${String(8 + i).padStart(2, '0')} 14:00`,
      reviewers: '设备部、工程管理部、信息部',
      opinion: meta.opinion,
      attachments: meta.attachments,
      planName: d.demandName,
    });
  }
  return records;
}

function buildFinalSeed(): TechAgreementFinalReviewRecord[] {
  const tabStatuses: LeaderReviewStatus[] = [
    'pending_present', 'pending_present', 'pending_present', 'pending_present', 'pending_present', 'pending_present',
    'leader_reviewing', 'leader_reviewing', 'leader_reviewing', 'leader_reviewing', 'leader_reviewing', 'leader_reviewing',
    'leader_passed', 'leader_passed', 'leader_passed', 'leader_passed', 'leader_passed', 'leader_passed',
    'leader_returned', 'leader_returned', 'leader_returned', 'leader_returned', 'leader_returned', 'leader_returned',
    'returned', 'returned', 'returned', 'returned', 'returned', 'returned',
  ];
  // 15 条需求循环覆盖 5 个 TAB，每个 TAB 至少 6 条
  return tabStatuses.map((status, i) => {
    const d = engineeringDemands[i % engineeringDemands.length];
    const p = requirementProjects.find((x) => x.id === d.projectId) || requirementProjects[i % requirementProjects.length];
    const amount = yuanToWan(d.demandAmount);
    const reason =
      status === 'leader_returned' ? '领导退回：技术协议关键条款需补充风险分担说明'
        : status === 'returned' ? '退回需求部门补充材料后重新呈核'
          : undefined;
    return {
      id: `ta-fr-${String(i + 1).padStart(2, '0')}`,
      demandId: d.id,
      projectId: d.projectId,
      demandName: d.demandName,
      demandNo: `${d.demandNo}-R${(i % 5) + 1}`,
      approvalNo: d.approvalNo || p.approvalNo,
      projectName: p.name,
      projectMajorCategory: p.majorType || '技改',
      demandType: d.demandType,
      demandDept: d.demandDept,
      demandAmount: amount,
      applicant: d.applicant,
      applyTime: d.applyTime,
      planBidDate: d.planBidDate,
      status,
      cancelReason: reason,
      planName: d.demandName,
      businessUnit: d.demandDept,
      budget: amount,
    };
  });
}

export const techAgreementJointReviewRecords: TechAgreementJointReviewRecord[] = buildJointSeed();
export const techAgreementOpinionSignRecords: TechAgreementOpinionSignRecord[] = buildOpinionSignSeed();
export const techAgreementFinalReviewRecords: TechAgreementFinalReviewRecord[] = buildFinalSeed();

export function demandDetailPath(projectId: string, demandId: string) {
  return `/project-contract/requirement/demand-list?projectId=${encodeURIComponent(projectId)}&mode=view&id=${encodeURIComponent(demandId)}`;
}
