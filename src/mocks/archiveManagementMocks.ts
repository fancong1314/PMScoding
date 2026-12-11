// 项目档案管理 - Mock数据（含手动上传 / 会议纪要持久化）

export interface ArchiveProject {
  id: string;
  approvalNo: string;
  projectName: string;
  projectType: string;
  contractCount: number;
  attachmentTotal: number;
  archivedCount: number;
  pendingCount: number;
  completeness: number;
  lastUpdated: string;
}

export type ArchiveOrigin = 'business' | 'manual' | 'meeting';

export interface ArchiveAttachment {
  id: string;
  projectId: string;
  contractId: string;
  contractNo: string;
  contractName: string;
  nodePath: string;
  bizCode?: string;
  attachmentName: string;
  docName: string;
  format: string;
  size: string;
  version: string;
  uploader: string;
  uploadTime: string;
  archiveStatus: '已归档' | '未归档';
  required: boolean;
  sourceFunction: string;
  /** 来源：业务自动汇总 / 档案手动新增 / 会议纪要 */
  origin?: ArchiveOrigin;
  /** 关联档案配置文档项 id（手动上传时） */
  configDocId?: string;
}

export interface VersionRecord {
  id: string;
  attachmentId: string;
  versionNo: string;
  fileName: string;
  fileSize: string;
  uploader: string;
  uploadTime: string;
}

export interface MissingDoc {
  nodePath: string;
  docName: string;
}

export interface ArchiveTreeNode {
  key: string;
  label: string;
  type: 'project' | 'contract' | 'node' | 'meeting';
  parentKey: string | null;
  count: number;
  data?: unknown;
}

export const MEETING_CONTRACT_ID = 'meeting';
export const MEETING_SOURCE = '会议纪要';
/** v4：强制重载关键阶段演示附件（修复空缓存覆盖 seed） */
export const ARCHIVE_MGMT_STORAGE_KEY = 'pms_archive_mgmt_v4';

export const archiveProjects: ArchiveProject[] = [
  { id: 'ap-1', approvalNo: 'LX-2024-001', projectName: '炼铁厂高炉营缮工程', projectType: '技改项目', contractCount: 8, attachmentTotal: 186, archivedCount: 152, pendingCount: 34, completeness: 81.7, lastUpdated: '2026-05-28' },
  { id: 'ap-2', approvalNo: 'LX-2024-002', projectName: '转炉炼钢车间升级改造', projectType: '技改项目', contractCount: 12, attachmentTotal: 245, archivedCount: 198, pendingCount: 47, completeness: 80.8, lastUpdated: '2026-06-02' },
  { id: 'ap-3', approvalNo: 'LX-2025-001', projectName: '轧钢生产线智能化改造', projectType: '技改项目', contractCount: 6, attachmentTotal: 132, archivedCount: 110, pendingCount: 22, completeness: 83.3, lastUpdated: '2026-05-15' },
  { id: 'ap-4', approvalNo: 'LX-2025-002', projectName: '原料场环保封闭改造', projectType: '环保项目', contractCount: 5, attachmentTotal: 98, archivedCount: 76, pendingCount: 22, completeness: 77.6, lastUpdated: '2026-06-05' },
  { id: 'ap-5', approvalNo: 'LX-2025-003', projectName: '全厂污水处理系统建设', projectType: '环保项目', contractCount: 4, attachmentTotal: 87, archivedCount: 65, pendingCount: 22, completeness: 74.7, lastUpdated: '2026-05-20' },
  { id: 'ap-6', approvalNo: 'LX-2025-004', projectName: '余热发电及能源综合利用', projectType: '技改项目', contractCount: 7, attachmentTotal: 156, archivedCount: 132, pendingCount: 24, completeness: 84.6, lastUpdated: '2026-06-08' },
  { id: 'ap-7', approvalNo: 'LX-2026-001', projectName: '炼钢精炼炉新建工程', projectType: '基建项目', contractCount: 10, attachmentTotal: 203, archivedCount: 178, pendingCount: 25, completeness: 87.7, lastUpdated: '2026-06-10' },
  { id: 'ap-8', approvalNo: 'LX-2026-002', projectName: '连铸机更新改造项目', projectType: '技改项目', contractCount: 5, attachmentTotal: 115, archivedCount: 92, pendingCount: 23, completeness: 80.0, lastUpdated: '2026-05-25' },
  { id: 'ap-9', approvalNo: 'LX-2026-003', projectName: '安全监控系统全面升级', projectType: '安全项目', contractCount: 3, attachmentTotal: 64, archivedCount: 48, pendingCount: 16, completeness: 75.0, lastUpdated: '2026-06-01' },
  { id: 'ap-10', approvalNo: 'LX-2026-004', projectName: '厂区道路及管网综合改造', projectType: '基建项目', contractCount: 6, attachmentTotal: 142, archivedCount: 118, pendingCount: 24, completeness: 83.1, lastUpdated: '2026-05-30' },
  { id: 'ap-11', approvalNo: 'LX-2026-005', projectName: '信息化管理平台建设', projectType: '信息化项目', contractCount: 4, attachmentTotal: 78, archivedCount: 55, pendingCount: 23, completeness: 70.5, lastUpdated: '2026-06-03' },
  { id: 'ap-12', approvalNo: 'LX-2026-006', projectName: '炼铁除尘系统提标改造', projectType: '环保项目', contractCount: 5, attachmentTotal: 96, archivedCount: 74, pendingCount: 22, completeness: 77.1, lastUpdated: '2026-05-18' },
];

function meetingAtt(
  id: string,
  projectId: string,
  docName: string,
  attachmentName: string,
  format: string,
  size: string,
  uploader: string,
  uploadTime: string,
  archiveStatus: '已归档' | '未归档' = '已归档',
  required = false,
  version = 'V1',
): ArchiveAttachment {
  return {
    id,
    projectId,
    contractId: MEETING_CONTRACT_ID,
    contractNo: '—',
    contractName: '会议纪要',
    nodePath: '项目档案固定节点 > 会议纪要',
    bizCode: 'MEETING_MINUTES',
    attachmentName,
    docName,
    format,
    size,
    version,
    uploader,
    uploadTime,
    archiveStatus,
    required,
    sourceFunction: MEETING_SOURCE,
    origin: 'meeting',
  };
}

function stageAtt(
  id: string,
  projectId: string,
  opts: {
    contractId: string;
    contractNo: string;
    contractName: string;
    nodePath: string;
    bizCode?: string;
    sourceFunction: string;
    attachmentName: string;
    docName: string;
    format: string;
    size: string;
    uploader: string;
    uploadTime: string;
    archiveStatus?: '已归档' | '未归档';
    required?: boolean;
    version?: string;
    origin?: ArchiveOrigin;
  },
): ArchiveAttachment {
  return {
    id,
    projectId,
    contractId: opts.contractId,
    contractNo: opts.contractNo,
    contractName: opts.contractName,
    nodePath: opts.nodePath,
    bizCode: opts.bizCode,
    attachmentName: opts.attachmentName,
    docName: opts.docName,
    format: opts.format,
    size: opts.size,
    version: opts.version || 'V1',
    uploader: opts.uploader,
    uploadTime: opts.uploadTime,
    archiveStatus: opts.archiveStatus || '已归档',
    required: opts.required ?? true,
    sourceFunction: opts.sourceFunction,
    origin: opts.origin || 'business',
  };
}

/** 关键阶段演示附件：年度计划申报 / 立项申请 / 立项审查 / 费用增补 / 合同开工 / 合同完工 / 合同验收 + 会议纪要 */
function buildLifecycleAttachments(
  projectId: string,
  shortName: string,
  uploader: string,
  mainContract: { id: string; no: string; name: string },
): ArchiveAttachment[] {
  const p = projectId;
  const sn = shortName;
  const u = uploader;
  const c = mainContract;
  return [
    // —— 年度计划申报 ——
    stageAtt(`${p}-plan-1`, p, {
      contractId: 'ph-plan', contractNo: '阶段-计划', contractName: '年度计划阶段',
      nodePath: '年度计划管理 > 年度计划申报', bizCode: 'PLAN_DECLARATION', sourceFunction: '年度计划申报',
      attachmentName: `项目建议书_${sn}.pdf`, docName: '项目建议书', format: 'PDF', size: '3.6 MB',
      uploader: u, uploadTime: '2025-11-08 10:20:00',
    }),
    stageAtt(`${p}-plan-2`, p, {
      contractId: 'ph-plan', contractNo: '阶段-计划', contractName: '年度计划阶段',
      nodePath: '年度计划管理 > 年度计划申报', bizCode: 'PLAN_DECLARATION', sourceFunction: '年度计划申报',
      attachmentName: `可行性研究报告_${sn}.pdf`, docName: '可行性研究报告', format: 'PDF', size: '12.8 MB',
      uploader: u, uploadTime: '2025-11-08 10:25:00',
    }),
    stageAtt(`${p}-plan-3`, p, {
      contractId: 'ph-plan', contractNo: '阶段-计划', contractName: '年度计划阶段',
      nodePath: '年度计划管理 > 年度计划申报', bizCode: 'PLAN_DECLARATION', sourceFunction: '年度计划申报',
      attachmentName: `投资匡算表_${sn}.xlsx`, docName: '投资匡算表', format: 'XLSX', size: '0.9 MB',
      uploader: u, uploadTime: '2025-11-08 10:30:00', archiveStatus: '未归档', required: false,
    }),
    // —— 立项申请 ——
    stageAtt(`${p}-init-1`, p, {
      contractId: 'ph-init', contractNo: '阶段-立项', contractName: '立项阶段',
      nodePath: '项目立项管理 > 项目立项申请', bizCode: 'INITIATION_APPLY', sourceFunction: '立项申请',
      attachmentName: `立项论证文件_${sn}.pdf`, docName: '论证文件', format: 'PDF', size: '5.2 MB',
      uploader: u, uploadTime: '2025-12-02 14:10:00',
    }),
    stageAtt(`${p}-init-2`, p, {
      contractId: 'ph-init', contractNo: '阶段-立项', contractName: '立项阶段',
      nodePath: '项目立项管理 > 项目立项申请', bizCode: 'INITIATION_APPLY', sourceFunction: '立项申请',
      attachmentName: `建设工期计划_${sn}.xlsx`, docName: '建设工期附件', format: 'XLSX', size: '0.6 MB',
      uploader: u, uploadTime: '2025-12-02 14:15:00', required: false,
    }),
    stageAtt(`${p}-init-3`, p, {
      contractId: 'ph-init', contractNo: '阶段-立项', contractName: '立项阶段',
      nodePath: '项目立项管理 > 项目立项申请', bizCode: 'INITIATION_APPLY', sourceFunction: '立项申请',
      attachmentName: `立项申报表_${sn}.docx`, docName: '立项申报表', format: 'DOCX', size: '1.1 MB',
      uploader: u, uploadTime: '2025-12-02 14:20:00',
    }),
    // —— 立项审查 ——
    stageAtt(`${p}-review-1`, p, {
      contractId: 'ph-init', contractNo: '阶段-立项', contractName: '立项阶段',
      nodePath: '项目立项管理 > 立项审查', sourceFunction: '立项审查',
      attachmentName: `立项审查意见_${sn}.pdf`, docName: '立项审查意见', format: 'PDF', size: '0.8 MB',
      uploader: '总师室赵明辉', uploadTime: '2025-12-18 16:40:00',
    }),
    stageAtt(`${p}-review-2`, p, {
      contractId: 'ph-init', contractNo: '阶段-立项', contractName: '立项阶段',
      nodePath: '项目立项管理 > 立项审查', sourceFunction: '立项审查',
      attachmentName: `专业会审纪要_${sn}.docx`, docName: '专业会审纪要', format: 'DOCX', size: '0.5 MB',
      uploader: '总师室赵明辉', uploadTime: '2025-12-18 16:45:00',
    }),
    stageAtt(`${p}-review-3`, p, {
      contractId: 'ph-init', contractNo: '阶段-立项', contractName: '立项阶段',
      nodePath: '项目立项管理 > 立项审查', sourceFunction: '立项审查',
      attachmentName: `审查问题整改回复_${sn}.pdf`, docName: '整改回复', format: 'PDF', size: '1.4 MB',
      uploader: u, uploadTime: '2025-12-20 09:30:00', archiveStatus: '未归档', required: false,
    }),
    // —— 费用增补 ——
    stageAtt(`${p}-fee-1`, p, {
      contractId: 'ph-est', contractNo: '阶段-概算', contractName: '费用增补阶段',
      nodePath: '项目准备管理 > 项目概算管理', bizCode: 'AMOUNT_SUPPLEMENT_CREATE', sourceFunction: '费用增补',
      attachmentName: `费用增补申请表_${sn}.pdf`, docName: '费用增补申请表', format: 'PDF', size: '1.3 MB',
      uploader: u, uploadTime: '2026-02-12 11:00:00',
    }),
    stageAtt(`${p}-fee-2`, p, {
      contractId: 'ph-est', contractNo: '阶段-概算', contractName: '费用增补阶段',
      nodePath: '项目准备管理 > 项目概算管理', bizCode: 'AMOUNT_SUPPLEMENT_CREATE', sourceFunction: '费用增补',
      attachmentName: `增补测算依据_${sn}.xlsx`, docName: '增补测算依据', format: 'XLSX', size: '1.0 MB',
      uploader: u, uploadTime: '2026-02-12 11:05:00',
    }),
    stageAtt(`${p}-fee-3`, p, {
      contractId: 'ph-est', contractNo: '阶段-概算', contractName: '费用增补阶段',
      nodePath: '项目准备管理 > 项目概算管理', bizCode: 'AMOUNT_SUPPLEMENT_CREATE', sourceFunction: '费用增补',
      attachmentName: `现场签证照片_${sn}.zip`, docName: '相关证明材料', format: 'ZIP', size: '18.4 MB',
      uploader: u, uploadTime: '2026-02-12 11:10:00', archiveStatus: '未归档', required: false,
    }),
    // —— 合同开工 ——
    stageAtt(`${p}-start-1`, p, {
      contractId: c.id, contractNo: c.no, contractName: c.name,
      nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', sourceFunction: '合同开工',
      attachmentName: `开工报告_${sn}.pdf`, docName: '开工报告', format: 'PDF', size: '1.6 MB',
      uploader: u, uploadTime: '2026-03-05 09:00:00',
    }),
    stageAtt(`${p}-start-2`, p, {
      contractId: c.id, contractNo: c.no, contractName: c.name,
      nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', sourceFunction: '合同开工',
      attachmentName: `安全施工方案_${sn}.pdf`, docName: '安全施工方案', format: 'PDF', size: '4.2 MB',
      uploader: u, uploadTime: '2026-03-05 09:08:00',
    }),
    stageAtt(`${p}-start-3`, p, {
      contractId: c.id, contractNo: c.no, contractName: c.name,
      nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', sourceFunction: '合同开工',
      attachmentName: `施工组织设计_${sn}.pdf`, docName: '施工组织设计', format: 'PDF', size: '26.5 MB',
      uploader: u, uploadTime: '2026-03-05 09:15:00',
    }),
    stageAtt(`${p}-start-4`, p, {
      contractId: c.id, contractNo: c.no, contractName: c.name,
      nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', sourceFunction: '合同开工',
      attachmentName: `单位资质_${sn}.pdf`, docName: '单位资质', format: 'PDF', size: '3.8 MB',
      uploader: u, uploadTime: '2026-03-05 09:20:00', archiveStatus: '未归档',
    }),
    // —— 合同完工 ——
    stageAtt(`${p}-done-1`, p, {
      contractId: c.id, contractNo: c.no, contractName: c.name,
      nodePath: '项目合同管理 > 合同执行管理 > 完工确认 > 完工确认', bizCode: 'EXEC_HANDOVER_CONFIRM', sourceFunction: '合同完工',
      attachmentName: `完工确认单_${sn}.pdf`, docName: '完工确认单扫描件', format: 'PDF', size: '2.1 MB',
      uploader: u, uploadTime: '2026-05-20 15:10:00',
    }),
    stageAtt(`${p}-done-2`, p, {
      contractId: c.id, contractNo: c.no, contractName: c.name,
      nodePath: '项目合同管理 > 合同执行管理 > 完工确认 > 完工确认', bizCode: 'EXEC_HANDOVER_CONFIRM', sourceFunction: '合同完工',
      attachmentName: `现场完工影像_${sn}.zip`, docName: '现场完工影像资料', format: 'ZIP', size: '42.0 MB',
      uploader: u, uploadTime: '2026-05-20 15:20:00', required: false,
    }),
    // —— 合同验收 ——
    stageAtt(`${p}-accept-1`, p, {
      contractId: c.id, contractNo: c.no, contractName: c.name,
      nodePath: '项目合同管理 > 合同执行管理 > 尾项清单 > 尾项验收', bizCode: 'EXEC_PUNCHLIST_ACCEPT', sourceFunction: '合同验收',
      attachmentName: `尾项验收记录_${sn}.pdf`, docName: '尾项验收记录', format: 'PDF', size: '1.7 MB',
      uploader: u, uploadTime: '2026-06-02 10:00:00',
    }),
    stageAtt(`${p}-accept-2`, p, {
      contractId: c.id, contractNo: c.no, contractName: c.name,
      nodePath: '项目合同管理 > 合同执行管理 > 尾项清单 > 尾项验收', bizCode: 'EXEC_PUNCHLIST_ACCEPT', sourceFunction: '合同验收',
      attachmentName: `整改自检记录_${sn}.xlsx`, docName: '整改自检记录', format: 'XLSX', size: '0.7 MB',
      uploader: u, uploadTime: '2026-06-02 10:08:00',
    }),
    stageAtt(`${p}-accept-3`, p, {
      contractId: c.id, contractNo: c.no, contractName: c.name,
      nodePath: '项目执行管理 > 项目交竣工申请 > 项目竣工申请', bizCode: 'PROJECT_COMPLETION_APPLY', sourceFunction: '合同验收',
      attachmentName: `竣工验收报告_${sn}.pdf`, docName: '竣工验收报告', format: 'PDF', size: '3.4 MB',
      uploader: u, uploadTime: '2026-06-08 14:30:00', archiveStatus: '未归档',
    }),
    // —— 会议纪要 ——
    meetingAtt(`${p}-meet-1`, p, '会议纪要文本', `${sn}_开工协调会议纪要.docx`, 'DOCX', '0.4 MB', u, '2026-03-06 17:00:00', '已归档', true),
    meetingAtt(`${p}-meet-2`, p, '会议签到表', `${sn}_开工协调会签到表.pdf`, 'PDF', '0.2 MB', u, '2026-03-06 16:50:00', '已归档', false),
    meetingAtt(`${p}-meet-3`, p, '会议材料/PPT', `${sn}_施工方案汇报.pptx`, 'PPTX', '9.8 MB', u, '2026-03-06 16:30:00', '未归档', false),
  ];
}

const PROJECT_SEED_META: Record<string, { shortName: string; uploader: string; contract: { id: string; no: string; name: string } }> = {
  'ap-1': { shortName: '高炉营缮', uploader: '张明远', contract: { id: 'c-1', no: 'HT-2024-001', name: '高炉本体耐材砌筑施工合同' } },
  'ap-2': { shortName: '转炉改造', uploader: '赵卫东', contract: { id: 'c-5', no: 'HT-2025-001', name: '转炉自动化控制系统合同' } },
  'ap-3': { shortName: '轧线智能化', uploader: '陈磊', contract: { id: 'c-7', no: 'HT-2025-010', name: '轧线智能化改造施工合同' } },
  'ap-4': { shortName: '原料场封闭', uploader: '刘海涛', contract: { id: 'c-ap4', no: 'HT-2025-020', name: '原料场封闭施工合同' } },
  'ap-5': { shortName: '污水处理', uploader: '吴国栋', contract: { id: 'c-ap5', no: 'HT-2025-030', name: '污水处理工程建设合同' } },
  'ap-6': { shortName: '余热发电', uploader: '郑国梁', contract: { id: 'c-ap6', no: 'HT-2025-040', name: '余热发电安装合同' } },
  'ap-7': { shortName: '精炼炉新建', uploader: '王志强', contract: { id: 'c-ap7', no: 'HT-2026-001', name: '精炼炉土建及安装合同' } },
  'ap-8': { shortName: '连铸机改造', uploader: '马建国', contract: { id: 'c-ap8', no: 'HT-2026-010', name: '连铸机更新改造合同' } },
  'ap-9': { shortName: '安全监控', uploader: '黄明达', contract: { id: 'c-ap9', no: 'HT-2026-020', name: '安全监控系统集成合同' } },
  'ap-10': { shortName: '道路管网', uploader: '钱志宏', contract: { id: 'c-ap10', no: 'HT-2026-030', name: '厂区道路管网施工合同' } },
  'ap-11': { shortName: '信息平台', uploader: '赵永刚', contract: { id: 'c-ap11', no: 'HT-2026-040', name: '信息化平台开发合同' } },
  'ap-12': { shortName: '炼铁除尘', uploader: '周建华', contract: { id: 'c-ap12', no: 'HT-2026-050', name: '除尘系统提标改造合同' } },
};

const legacySeedAttachments: Record<string, ArchiveAttachment[]> = {
  'ap-1': [
    { id: 'aa-1', projectId: 'ap-1', contractId: 'c-1', contractNo: 'HT-2024-001', contractName: '高炉本体耐材砌筑施工合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '责任保证书_高炉耐材砌筑_20260315.pdf', docName: '安全环保、治安防范责任保证书', format: 'PDF', size: '2.3 MB', version: 'V3', uploader: '张明远', uploadTime: '2026-03-15 14:22:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    { id: 'aa-2', projectId: 'ap-1', contractId: 'c-1', contractNo: 'HT-2024-001', contractName: '高炉本体耐材砌筑施工合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '单位资质_高炉耐材_20260315.pdf', docName: '单位资质', format: 'PDF', size: '4.8 MB', version: 'V1', uploader: '张明远', uploadTime: '2026-03-15 14:25:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    { id: 'aa-3', projectId: 'ap-1', contractId: 'c-1', contractNo: 'HT-2024-001', contractName: '高炉本体耐材砌筑施工合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '管理人员资格证书_高炉耐材_202603.pdf', docName: '工程管理人员资格证书', format: 'PDF', size: '1.5 MB', version: 'V1', uploader: '张明远', uploadTime: '2026-03-15 14:30:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    { id: 'aa-4', projectId: 'ap-1', contractId: 'c-1', contractNo: 'HT-2024-001', contractName: '高炉本体耐材砌筑施工合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '安全施工方案_高炉耐材_20260320.pdf', docName: '安全施工方案', format: 'PDF', size: '3.2 MB', version: 'V1', uploader: '李建国', uploadTime: '2026-03-20 09:15:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    { id: 'aa-5', projectId: 'ap-1', contractId: 'c-1', contractNo: 'HT-2024-001', contractName: '高炉本体耐材砌筑施工合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '施工组织设计_高炉耐材_202603.pdf', docName: '施工组织设计', format: 'PDF', size: '28.6 MB', version: 'V1', uploader: '张明远', uploadTime: '2026-03-15 15:00:00', archiveStatus: '未归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    { id: 'aa-6', projectId: 'ap-1', contractId: 'c-2', contractNo: 'HT-2024-002', contractName: '转炉设备基础施工合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '开工报告_转炉设备基础.pdf', docName: '开工报告', format: 'PDF', size: '1.8 MB', version: 'V2', uploader: '周建华', uploadTime: '2026-02-01 08:30:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    { id: 'aa-7', projectId: 'ap-1', contractId: 'c-2', contractNo: 'HT-2024-002', contractName: '转炉设备基础施工合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '施工组织设计_转炉基础_202602.pdf', docName: '施工组织设计', format: 'PDF', size: '28.5 MB', version: 'V3', uploader: '周建华', uploadTime: '2026-02-01 08:35:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    { id: 'aa-8', projectId: 'ap-1', contractId: 'c-2', contractNo: 'HT-2024-002', contractName: '转炉设备基础施工合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '安全协议_转炉基础_202602.pdf', docName: '安全协议', format: 'PDF', size: '3.1 MB', version: 'V1', uploader: '周建华', uploadTime: '2026-02-01 08:40:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    { id: 'aa-9', projectId: 'ap-1', contractId: 'c-2', contractNo: 'HT-2024-002', contractName: '转炉设备基础施工合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '资质证书_江苏建工.pdf', docName: '资质证书', format: 'PDF', size: '5.2 MB', version: 'V1', uploader: '周建华', uploadTime: '2026-02-01 08:45:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    { id: 'aa-10', projectId: 'ap-1', contractId: 'c-3', contractNo: 'HT-2024-005', contractName: '环保除尘设施土建施工合同', nodePath: '项目合同管理 > 工程款申报 > 项目部审核 > 新增申报', bizCode: 'PAYMENT_DECLARE_CREATE', attachmentName: '工程款申报表_除尘设施_202604.pdf', docName: '工程款申报表', format: 'PDF', size: '1.2 MB', version: 'V2', uploader: '冯志明', uploadTime: '2026-04-10 10:00:00', archiveStatus: '已归档', required: true, sourceFunction: '新增申报', origin: 'business' },
    { id: 'aa-11', projectId: 'ap-1', contractId: 'c-3', contractNo: 'HT-2024-005', contractName: '环保除尘设施土建施工合同', nodePath: '项目合同管理 > 工程款申报 > 项目部审核 > 新增申报', bizCode: 'PAYMENT_DECLARE_CREATE', attachmentName: '工程量清单_除尘设施_202604.xlsx', docName: '工程量清单', format: 'XLSX', size: '0.8 MB', version: 'V1', uploader: '冯志明', uploadTime: '2026-04-10 10:05:00', archiveStatus: '已归档', required: true, sourceFunction: '新增申报', origin: 'business' },
    { id: 'aa-12', projectId: 'ap-1', contractId: 'c-3', contractNo: 'HT-2024-005', contractName: '环保除尘设施土建施工合同', nodePath: '项目合同管理 > 工程款申报 > 项目部审核 > 新增申报', bizCode: 'PAYMENT_DECLARE_CREATE', attachmentName: '发票扫描件_除尘设施_202604.pdf', docName: '发票扫描件', format: 'PDF', size: '3.5 MB', version: 'V1', uploader: '冯志明', uploadTime: '2026-04-10 10:10:00', archiveStatus: '已归档', required: true, sourceFunction: '新增申报', origin: 'business' },
    { id: 'aa-13', projectId: 'ap-1', contractId: 'c-1', contractNo: 'HT-2024-001', contractName: '高炉本体耐材砌筑施工合同', nodePath: '项目合同管理 > 合同执行管理 > 延期 > 延期申请', bizCode: 'EXEC_DELAY_APPLY', attachmentName: '延期申请表_高炉耐材_202605.pdf', docName: '延期申请表', format: 'PDF', size: '1.1 MB', version: 'V1', uploader: '张明远', uploadTime: '2026-05-10 16:00:00', archiveStatus: '已归档', required: true, sourceFunction: '延期申请', origin: 'business' },
    { id: 'aa-14', projectId: 'ap-1', contractId: 'c-1', contractNo: 'HT-2024-001', contractName: '高炉本体耐材砌筑施工合同', nodePath: '项目合同管理 > 合同执行管理 > 延期 > 延期申请', bizCode: 'EXEC_DELAY_APPLY', attachmentName: '施工进度对比表_高炉耐材_202605.xlsx', docName: '施工进度对比表', format: 'XLSX', size: '0.5 MB', version: 'V1', uploader: '张明远', uploadTime: '2026-05-10 16:05:00', archiveStatus: '已归档', required: true, sourceFunction: '延期申请', origin: 'business' },
    { id: 'aa-15', projectId: 'ap-1', contractId: 'c-1', contractNo: 'HT-2024-001', contractName: '高炉本体耐材砌筑施工合同', nodePath: '项目合同管理 > 合同执行管理 > 延期 > 延期申请', bizCode: 'EXEC_DELAY_APPLY', attachmentName: '监理单位意见书_202605.pdf', docName: '监理单位意见书', format: 'PDF', size: '0.6 MB', version: 'V1', uploader: '张明远', uploadTime: '2026-05-12 09:00:00', archiveStatus: '未归档', required: false, sourceFunction: '延期申请', origin: 'business' },
    { id: 'aa-m1', projectId: 'ap-1', contractId: 'c-1', contractNo: 'HT-2024-001', contractName: '高炉本体耐材砌筑施工合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '补充_项目组织机构图_202604.pdf', docName: '项目组织机构图', format: 'PDF', size: '1.2 MB', version: 'V1', uploader: '档案员王敏', uploadTime: '2026-04-18 11:20:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'manual' },
    meetingAtt('aa-meet-1', 'ap-1', '会议录音', '高炉营缮_开工协调会_20260210.mp3', 'MP3', '86.2 MB', '张明远', '2026-02-10 17:30:00', '已归档', false, 'V1'),
    meetingAtt('aa-meet-2', 'ap-1', '会议纪要文本', '高炉营缮_开工协调会议纪要_20260210.docx', 'DOCX', '0.4 MB', '张明远', '2026-02-10 18:00:00', '已归档', true, 'V2'),
    meetingAtt('aa-meet-3', 'ap-1', '会议签到表', '开工协调会签到表_20260210.pdf', 'PDF', '0.3 MB', '李建国', '2026-02-10 17:00:00', '已归档', false),
    meetingAtt('aa-meet-4', 'ap-1', '会议材料/PPT', '高炉营缮施工方案汇报_20260210.pptx', 'PPTX', '12.5 MB', '周建华', '2026-02-10 16:40:00', '已归档', false),
    meetingAtt('aa-meet-5', 'ap-1', '会议纪要文本', '耐材砌筑质量专题会纪要_20260322.pdf', 'PDF', '0.6 MB', '张明远', '2026-03-22 16:20:00', '已归档', true),
    meetingAtt('aa-meet-6', 'ap-1', '会议录音', '质量专题会录音_20260322.m4a', 'M4A', '54.1 MB', '李建国', '2026-03-22 16:25:00', '未归档', false),
  ],
  'ap-2': [
    { id: 'aa-20', projectId: 'ap-2', contractId: 'c-5', contractNo: 'HT-2025-001', contractName: '转炉自动化控制系统合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '开工报告_转炉自动化.pdf', docName: '开工报告', format: 'PDF', size: '1.5 MB', version: 'V1', uploader: '赵卫东', uploadTime: '2026-03-01 09:00:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    { id: 'aa-21', projectId: 'ap-2', contractId: 'c-5', contractNo: 'HT-2025-001', contractName: '转炉自动化控制系统合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '施工组织设计_转炉自动化_202603.pdf', docName: '施工组织设计', format: 'PDF', size: '32.1 MB', version: 'V2', uploader: '赵卫东', uploadTime: '2026-03-01 09:05:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    { id: 'aa-22', projectId: 'ap-2', contractId: 'c-6', contractNo: 'HT-2025-002', contractName: '转炉烟气净化系统合同', nodePath: '项目合同管理 > 工程款申报 > 项目部审核 > 新增申报', bizCode: 'PAYMENT_DECLARE_CREATE', attachmentName: '工程款申报表_烟气净化_202605.pdf', docName: '工程款申报表', format: 'PDF', size: '1.0 MB', version: 'V1', uploader: '孙伟', uploadTime: '2026-05-15 14:00:00', archiveStatus: '已归档', required: true, sourceFunction: '新增申报', origin: 'business' },
    { id: 'aa-23', projectId: 'ap-2', contractId: 'c-5', contractNo: 'HT-2025-001', contractName: '转炉自动化控制系统合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '安全协议_转炉自动化.pdf', docName: '安全协议', format: 'PDF', size: '2.2 MB', version: 'V1', uploader: '赵卫东', uploadTime: '2026-03-01 09:10:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    { id: 'aa-24', projectId: 'ap-2', contractId: 'c-6', contractNo: 'HT-2025-002', contractName: '转炉烟气净化系统合同', nodePath: '项目合同管理 > 工程款申报 > 项目部审核 > 新增申报', bizCode: 'PAYMENT_DECLARE_CREATE', attachmentName: '工程量清单_烟气净化.xlsx', docName: '工程量清单', format: 'XLSX', size: '0.7 MB', version: 'V1', uploader: '孙伟', uploadTime: '2026-05-15 14:05:00', archiveStatus: '未归档', required: true, sourceFunction: '新增申报', origin: 'business' },
    meetingAtt('aa-meet-20', 'ap-2', '会议纪要文本', '转炉改造启动会纪要_20260305.docx', 'DOCX', '0.5 MB', '赵卫东', '2026-03-05 17:00:00', '已归档', true, 'V1'),
    meetingAtt('aa-meet-21', 'ap-2', '会议录音', '转炉改造启动会录音_20260305.mp3', 'MP3', '72.0 MB', '赵卫东', '2026-03-05 17:10:00', '已归档', false),
    meetingAtt('aa-meet-22', 'ap-2', '会议签到表', '启动会签到表_20260305.pdf', 'PDF', '0.2 MB', '孙伟', '2026-03-05 16:50:00', '已归档', false),
    meetingAtt('aa-meet-23', 'ap-2', '会议材料/PPT', '自动化系统实施方案_20260305.pdf', 'PDF', '8.6 MB', '赵卫东', '2026-03-05 16:30:00', '未归档', false),
    meetingAtt('aa-meet-24', 'ap-2', '会议纪要文本', '烟气净化联调专题纪要_20260520.pdf', 'PDF', '0.4 MB', '孙伟', '2026-05-20 15:40:00', '已归档', true),
  ],
  'ap-3': [
    { id: 'aa-30', projectId: 'ap-3', contractId: 'c-7', contractNo: 'HT-2025-010', contractName: '轧线智能化改造施工合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '开工报告_轧线智能化.pdf', docName: '开工报告', format: 'PDF', size: '1.4 MB', version: 'V1', uploader: '陈磊', uploadTime: '2026-04-02 09:00:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    { id: 'aa-31', projectId: 'ap-3', contractId: 'c-7', contractNo: 'HT-2025-010', contractName: '轧线智能化改造施工合同', nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', bizCode: 'START_ORDER_APPROVE', attachmentName: '安全协议_轧线智能化.pdf', docName: '安全协议', format: 'PDF', size: '2.0 MB', version: 'V1', uploader: '陈磊', uploadTime: '2026-04-02 09:10:00', archiveStatus: '已归档', required: true, sourceFunction: '开工令审批', origin: 'business' },
    meetingAtt('aa-meet-30', 'ap-3', '会议纪要文本', '轧线智能化论证会纪要_20240415.docx', 'DOCX', '0.5 MB', '陈磊', '2026-04-15 16:00:00', '已归档', true),
    meetingAtt('aa-meet-31', 'ap-3', '会议录音', '论证会录音_20240415.wav', 'WAV', '120.0 MB', '陈磊', '2026-04-15 16:10:00', '已归档', false),
    meetingAtt('aa-meet-32', 'ap-3', '会议签到表', '论证会签到_20240415.xlsx', 'XLSX', '0.1 MB', '档案员王敏', '2026-04-15 15:50:00', '未归档', false),
  ],
};

/** 合并：各项目关键阶段演示附件 + 历史合同附件（ap-1~3） */
const seedAttachments: Record<string, ArchiveAttachment[]> = (() => {
  const result: Record<string, ArchiveAttachment[]> = {};
  for (const project of archiveProjects) {
    const meta = PROJECT_SEED_META[project.id];
    if (!meta) continue;
    const lifecycle = buildLifecycleAttachments(project.id, meta.shortName, meta.uploader, meta.contract);
    const legacy = legacySeedAttachments[project.id] || [];
    result[project.id] = [...lifecycle, ...legacy];
  }
  return result;
})();

const seedVersionHistories: Record<string, VersionRecord[]> = {
  'aa-1': [
    { id: 'v-1', attachmentId: 'aa-1', versionNo: 'V3', fileName: '责任保证书_高炉耐材砌筑_20260315.pdf', fileSize: '2.3 MB', uploader: '张明远', uploadTime: '2026-03-15 14:22:00' },
    { id: 'v-2', attachmentId: 'aa-1', versionNo: 'V2', fileName: '责任保证书_高炉耐材砌筑_20260228.pdf', fileSize: '2.1 MB', uploader: '张明远', uploadTime: '2026-02-28 10:15:00' },
    { id: 'v-3', attachmentId: 'aa-1', versionNo: 'V1', fileName: '责任保证书_高炉耐材砌筑_20260201.pdf', fileSize: '1.8 MB', uploader: '李建国', uploadTime: '2026-02-01 16:30:00' },
  ],
  'aa-6': [
    { id: 'v-4', attachmentId: 'aa-6', versionNo: 'V2', fileName: '开工报告_转炉设备基础_20260301.pdf', fileSize: '1.8 MB', uploader: '周建华', uploadTime: '2026-03-01 08:30:00' },
    { id: 'v-5', attachmentId: 'aa-6', versionNo: 'V1', fileName: '开工报告_转炉设备基础_20260215.pdf', fileSize: '1.6 MB', uploader: '周建华', uploadTime: '2026-02-15 14:00:00' },
  ],
  'aa-7': [
    { id: 'v-6', attachmentId: 'aa-7', versionNo: 'V3', fileName: '施工组织设计_转炉基础_202603.pdf', fileSize: '28.5 MB', uploader: '周建华', uploadTime: '2026-03-01 08:35:00' },
    { id: 'v-7', attachmentId: 'aa-7', versionNo: 'V2', fileName: '施工组织设计_转炉基础_202602.pdf', fileSize: '26.8 MB', uploader: '周建华', uploadTime: '2026-02-20 11:00:00' },
    { id: 'v-8', attachmentId: 'aa-7', versionNo: 'V1', fileName: '施工组织设计_转炉基础_202602.pdf', fileSize: '25.1 MB', uploader: '周建华', uploadTime: '2026-02-05 09:30:00' },
  ],
  'aa-10': [
    { id: 'v-9', attachmentId: 'aa-10', versionNo: 'V2', fileName: '工程款申报表_除尘设施_20260410.pdf', fileSize: '1.2 MB', uploader: '冯志明', uploadTime: '2026-04-10 10:00:00' },
    { id: 'v-10', attachmentId: 'aa-10', versionNo: 'V1', fileName: '工程款申报表_除尘设施_20260401.pdf', fileSize: '1.1 MB', uploader: '冯志明', uploadTime: '2026-04-01 15:00:00' },
  ],
  'aa-meet-2': [
    { id: 'v-m1', attachmentId: 'aa-meet-2', versionNo: 'V2', fileName: '高炉营缮_开工协调会议纪要_20260210.docx', fileSize: '0.4 MB', uploader: '张明远', uploadTime: '2026-02-10 18:00:00' },
    { id: 'v-m2', attachmentId: 'aa-meet-2', versionNo: 'V1', fileName: '高炉营缮_开工协调会议纪要草稿_20260210.docx', fileSize: '0.3 MB', uploader: '张明远', uploadTime: '2026-02-10 17:45:00' },
  ],
};

export const missingDocs: Record<string, MissingDoc[]> = {
  'ap-1': [
    { nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', docName: '分部分项工程表' },
    { nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', docName: '开工报告（合同HT-2024-003）' },
    { nodePath: '项目合同管理 > 合同执行管理 > 延期 > 延期申请', docName: '相关证明材料' },
  ],
  'ap-2': [
    { nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', docName: '资质证书（合同HT-2025-003）' },
    { nodePath: '项目合同管理 > 工程款申报 > 项目部审核 > 新增申报', docName: '竣工验收报告' },
  ],
  'ap-3': [
    { nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', docName: '施工计划' },
    { nodePath: '项目合同管理 > 合同执行管理 > 开工 > 开工令审批', docName: '安全协议（合同HT-2025-004）' },
  ],
  'ap-7': [
    { nodePath: '年度计划管理 > 年度计划申报', docName: '环评批复扫描件' },
    { nodePath: '项目立项管理 > 立项审查', docName: '安全预评价报告' },
    { nodePath: '项目合同管理 > 合同执行管理 > 尾项清单 > 尾项验收', docName: '特种设备验收证' },
  ],
};

// 按演示附件回填列表统计，避免详情有数、列表仍为旧汇总
archiveProjects.forEach((project) => {
  const list = seedAttachments[project.id] || [];
  if (list.length === 0) return;
  const archived = list.filter((a) => a.archiveStatus === '已归档').length;
  const pending = list.length - archived;
  const contracts = new Set(list.filter((a) => a.origin !== 'meeting' && a.contractId !== MEETING_CONTRACT_ID).map((a) => a.contractId));
  project.attachmentTotal = list.length;
  project.archivedCount = archived;
  project.pendingCount = pending;
  project.contractCount = Math.max(project.contractCount, contracts.size);
  project.completeness = list.length > 0 ? Number(((archived / list.length) * 100).toFixed(1)) : 0;
});

interface ArchiveMgmtStore {
  attachments: Record<string, ArchiveAttachment[]>;
  versions: Record<string, VersionRecord[]>;
}

function cloneSeed(): ArchiveMgmtStore {
  return {
    attachments: JSON.parse(JSON.stringify(seedAttachments)),
    versions: JSON.parse(JSON.stringify(seedVersionHistories)),
  };
}

let memoryStore: ArchiveMgmtStore | null = null;

/** 对本地缓存中缺失/为空的项目，回填演示 seed，避免详情页空白 */
function mergeSeedAttachments(store: ArchiveMgmtStore): boolean {
  let changed = false;
  for (const [projectId, seedList] of Object.entries(seedAttachments)) {
    const cur = store.attachments[projectId];
    if (!cur || cur.length === 0) {
      store.attachments[projectId] = JSON.parse(JSON.stringify(seedList));
      changed = true;
    }
  }
  if (!store.versions) {
    store.versions = JSON.parse(JSON.stringify(seedVersionHistories));
    changed = true;
  } else {
    for (const [attId, vers] of Object.entries(seedVersionHistories)) {
      if (!store.versions[attId] || store.versions[attId].length === 0) {
        store.versions[attId] = JSON.parse(JSON.stringify(vers));
        changed = true;
      }
    }
  }
  return changed;
}

export function loadArchiveMgmtStore(): ArchiveMgmtStore {
  if (memoryStore) return memoryStore;
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem('pms_archive_mgmt_v1');
      localStorage.removeItem('pms_archive_mgmt_v2');
      localStorage.removeItem('pms_archive_mgmt_v3');
      const raw = localStorage.getItem(ARCHIVE_MGMT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ArchiveMgmtStore;
        if (parsed?.attachments) {
          if (mergeSeedAttachments(parsed)) {
            saveArchiveMgmtStore(parsed);
          } else {
            memoryStore = parsed;
          }
          return memoryStore!;
        }
      }
    } catch {
      /* ignore */
    }
  }
  memoryStore = cloneSeed();
  saveArchiveMgmtStore(memoryStore);
  return memoryStore;
}

export function saveArchiveMgmtStore(store: ArchiveMgmtStore): void {
  memoryStore = store;
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(ARCHIVE_MGMT_STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* ignore */
  }
}

function nowStr() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function formatExt(name: string): string {
  const ext = name.split('.').pop()?.toUpperCase() || '其他';
  if (['DOC', 'DOCX'].includes(ext)) return ext === 'DOC' ? 'DOC' : 'DOCX';
  if (['XLS', 'XLSX'].includes(ext)) return 'XLSX';
  if (['JPG', 'JPEG', 'PNG', 'BMP'].includes(ext)) return ext === 'JPEG' ? 'JPG' : ext;
  if (['MP3', 'WAV', 'M4A', 'AAC'].includes(ext)) return ext;
  if (['MP4', 'AVI'].includes(ext)) return ext;
  if (['ZIP', 'RAR', '7Z'].includes(ext)) return 'ZIP';
  if (ext === 'PDF') return 'PDF';
  if (['PPT', 'PPTX'].includes(ext)) return 'PPTX';
  return ext || '其他';
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getArchiveProjectById(id: string): ArchiveProject | undefined {
  return archiveProjects.find((p) => p.id === id);
}

export function getArchiveAttachments(projectId: string): ArchiveAttachment[] {
  return loadArchiveMgmtStore().attachments[projectId] || [];
}

export function getVersionHistory(attachmentId: string): VersionRecord[] {
  return loadArchiveMgmtStore().versions[attachmentId] || [];
}

export function getMissingDocs(projectId: string): MissingDoc[] {
  return missingDocs[projectId] || [];
}

export function buildArchiveTree(projectId: string): ArchiveTreeNode[] {
  const attachments = getArchiveAttachments(projectId);
  const project = archiveProjects.find((p) => p.id === projectId);
  if (!project) return [];

  const nodes: ArchiveTreeNode[] = [];
  const meetingAtts = attachments.filter((a) => a.origin === 'meeting' || a.contractId === MEETING_CONTRACT_ID);
  const businessAtts = attachments.filter((a) => a.origin !== 'meeting' && a.contractId !== MEETING_CONTRACT_ID);

  nodes.push({
    key: `${projectId}-root`,
    label: project.projectName,
    type: 'project',
    parentKey: null,
    count: attachments.length,
  });

  // 固定节点：会议纪要（始终存在）
  nodes.push({
    key: `${projectId}-meeting`,
    label: '会议纪要',
    type: 'meeting',
    parentKey: `${projectId}-root`,
    count: meetingAtts.length,
  });

  const contractMap = new Map<string, ArchiveAttachment[]>();
  businessAtts.forEach((a) => {
    const existing = contractMap.get(a.contractId) || [];
    existing.push(a);
    contractMap.set(a.contractId, existing);
  });

  contractMap.forEach((contractAtts, contractId) => {
    const first = contractAtts[0];
    const contractKey = `${projectId}-${contractId}`;
    nodes.push({
      key: contractKey,
      label: `${first.contractNo} ${first.contractName}`,
      type: 'contract',
      parentKey: `${projectId}-root`,
      count: contractAtts.length,
    });

    const nodeMap = new Map<string, ArchiveAttachment[]>();
    contractAtts.forEach((a) => {
      const existing = nodeMap.get(a.sourceFunction) || [];
      existing.push(a);
      nodeMap.set(a.sourceFunction, existing);
    });

    nodeMap.forEach((nodeAtts, sourceFunc) => {
      nodes.push({
        key: `${contractKey}-${sourceFunc}`,
        label: sourceFunc,
        type: 'node',
        parentKey: contractKey,
        count: nodeAtts.length,
      });
    });
  });

  return nodes;
}

export function findAttachmentById(attachmentId: string): ArchiveAttachment | undefined {
  const store = loadArchiveMgmtStore();
  for (const list of Object.values(store.attachments)) {
    const found = list.find((a) => a.id === attachmentId);
    if (found) return found;
  }
  return undefined;
}

export function replaceArchiveAttachment(
  attachmentId: string,
  file: { name: string; size: number },
  uploader = '档案员王敏',
): { ok: boolean; message: string; attachment?: ArchiveAttachment } {
  const store = loadArchiveMgmtStore();
  for (const pid of Object.keys(store.attachments)) {
    const list = store.attachments[pid];
    const idx = list.findIndex((a) => a.id === attachmentId);
    if (idx < 0) continue;
    const prev = list[idx];
    const verNum = Number((prev.version || 'V1').replace(/\D/g, '')) || 1;
    const nextVer = `V${verNum + 1}`;
    const next: ArchiveAttachment = {
      ...prev,
      attachmentName: file.name,
      format: formatExt(file.name),
      size: formatSize(file.size),
      version: nextVer,
      uploader,
      uploadTime: nowStr(),
      archiveStatus: '已归档',
    };
    list[idx] = next;
    const hist = store.versions[attachmentId] ? [...store.versions[attachmentId]] : [];
    hist.unshift({
      id: uid('v'),
      attachmentId,
      versionNo: nextVer,
      fileName: file.name,
      fileSize: formatSize(file.size),
      uploader,
      uploadTime: nowStr(),
    });
    if (!hist.some((h) => h.versionNo === prev.version)) {
      hist.push({
        id: uid('v'),
        attachmentId,
        versionNo: prev.version,
        fileName: prev.attachmentName,
        fileSize: prev.size,
        uploader: prev.uploader,
        uploadTime: prev.uploadTime,
      });
    }
    store.versions[attachmentId] = hist;
    saveArchiveMgmtStore(store);
    return { ok: true, message: '附件已替换并归档', attachment: next };
  }
  return { ok: false, message: '未找到附件' };
}

export interface ManualUploadInput {
  projectId: string;
  /** meeting | 业务挂载 */
  mode: 'meeting' | 'manual';
  nodeId?: string;
  nodePath: string;
  bizCode?: string;
  sourceFunction: string;
  contractId?: string;
  contractNo?: string;
  contractName?: string;
  docName: string;
  configDocId?: string;
  required?: boolean;
  file: { name: string; size: number };
  uploader?: string;
}

export function addManualArchiveAttachment(input: ManualUploadInput): { ok: boolean; message: string; attachment?: ArchiveAttachment } {
  const store = loadArchiveMgmtStore();
  if (!store.attachments[input.projectId]) store.attachments[input.projectId] = [];
  const isMeeting = input.mode === 'meeting';
  const att: ArchiveAttachment = {
    id: uid('aa'),
    projectId: input.projectId,
    contractId: isMeeting ? MEETING_CONTRACT_ID : (input.contractId || 'manual'),
    contractNo: isMeeting ? '—' : (input.contractNo || '手动归档'),
    contractName: isMeeting ? '会议纪要' : (input.contractName || '手动新增'),
    nodePath: input.nodePath,
    bizCode: input.bizCode,
    attachmentName: input.file.name,
    docName: input.docName,
    format: formatExt(input.file.name),
    size: formatSize(input.file.size),
    version: 'V1',
    uploader: input.uploader || '档案员王敏',
    uploadTime: nowStr(),
    archiveStatus: '已归档',
    required: !!input.required,
    sourceFunction: input.sourceFunction,
    origin: isMeeting ? 'meeting' : 'manual',
    configDocId: input.configDocId,
  };
  store.attachments[input.projectId].unshift(att);
  store.versions[att.id] = [
    {
      id: uid('v'),
      attachmentId: att.id,
      versionNo: 'V1',
      fileName: att.attachmentName,
      fileSize: att.size,
      uploader: att.uploader,
      uploadTime: att.uploadTime,
    },
  ];
  saveArchiveMgmtStore(store);
  return { ok: true, message: '附件已上传并归档', attachment: att };
}

/** 兼容旧导出名 */
export const archiveAttachments = seedAttachments;
export const versionHistories = seedVersionHistories;

if (typeof localStorage !== 'undefined') {
  loadArchiveMgmtStore();
}
