import {
  buildContractFullName,
  contractDocuments,
  getContractDocumentById,
} from '@/mocks/contractDocumentMocks';
import type { AssessmentItemType } from '@/mocks/assessmentItemMocks';
import { loadAssessmentItems } from '@/mocks/assessmentItemMocks';

/** 形象进度申报状态（甲方侧展示口径） */
export type VPStatus = 'draft' | 'submitted' | 'confirmed' | 'rejected';

export const vpStatusMap: Record<VPStatus, { label: string; color: string }> = {
  draft: { label: '草稿', color: 'bg-slate-100 text-slate-600 border border-slate-200' },
  submitted: { label: '待验收', color: 'bg-amber-50 text-amber-700 border border-amber-200' },
  confirmed: { label: '已验收通过', color: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  rejected: { label: '验收不通过', color: 'bg-red-50 text-red-700 border border-red-200' },
};

export function getVPStatusLabel(status: VPStatus): string {
  return vpStatusMap[status].label;
}

export interface VPFileRef {
  id: string;
  name: string;
}

export interface VPPlanItem {
  id: string;
  seq: number;
  /** 分部工程（确认表导出合并单元格） */
  division: string;
  /** 任务名称 / 分项工程 */
  content: string;
  plannedStart: string;
  plannedEnd: string;
  responsible: string;
  remark?: string;
  /** 计划完成比例（%） */
  planRatio: number;
  /** 任务现场照片（列表内简易上传，非附件栏目） */
  photos: VPFileRef[];
  /** 实际完成进度（%） */
  actualProgress: number | null;
  /** 验收照片 */
  acceptPhotos: VPFileRef[];
  /** 验收备注 */
  acceptRemark: string;
}

export interface VPInspector {
  id: string;
  name: string;
  employeeNo: string;
  department?: string;
}

export interface VPOpLog {
  id: string;
  time: string;
  operator: string;
  operatorRole: '施工方' | '甲方' | '系统';
  action: string;
  remark?: string;
}

export interface VPAssessmentItemRef {
  id: string;
  code: string;
  shortName: string;
  assessmentType: AssessmentItemType | string;
  amountYuan: number;
  detail?: string;
  contractTypes?: string[];
}

/** 验收结果（含是否考核） */
export interface VPAcceptanceResult {
  result: '通过' | '不通过';
  acceptors: string[];
  acceptTime: string;
  acceptContent: string;
  attachmentFiles: { id: string; name: string; size: string; type: string }[];
  needAssessment: boolean;
  assessmentItems: VPAssessmentItemRef[];
  assessmentAmount: number;
  assessmentPayDeadline: string;
  assessmentReason: string;
}

export interface VPRecord {
  id: string;
  applyNumber: string;
  contractId: string;
  contractNo: string;
  contractName: string;
  projectName: string;
  projectCode: string;
  status: VPStatus;
  title: string;
  periodLabel: string;
  periodStart: string;
  periodEnd: string;
  applicant: string;
  applyTime: string;
  summary: string;
  planItems: VPPlanItem[];
  attachmentFiles: { id: string; name: string; size: string; type: string }[];
  /** 指定检查人 */
  inspectors: VPInspector[];
  rejectReason?: string;
  confirmSummary?: string;
  acceptanceResult?: VPAcceptanceResult;
  opLogs: VPOpLog[];
  createTime: string;
  updateTime: string;
}

/** 申报附件（详情只读） */
export const VP_DECLARE_ATTACHMENT_CONFIGS = [
  {
    id: 'vp-declare-sealed',
    nodeId: 'vp-declare-local',
    docName: '盖章版形象进度申报',
    type: '多选',
    versionManaged: false,
    required: true,
    fileFormats: ['PDF', 'Word(doc/docx)', '图片(jpg/png/bmp)'],
    fileSize: 50,
    fileSizeUnit: 'MB' as const,
    fileCount: 5,
    archived: true,
    remark: '施工方上传盖章版申报文件',
    templateFile: '形象进度申报模板.docx',
    enabled: true,
  },
  {
    id: 'vp-declare-photo',
    nodeId: 'vp-declare-local',
    docName: '现场影像资料',
    type: '多选',
    versionManaged: false,
    required: true,
    fileFormats: ['图片(jpg/png/bmp)', '压缩包(zip/rar/7z)', '视频(mp4/avi)'],
    fileSize: 100,
    fileSizeUnit: 'MB' as const,
    fileCount: 20,
    archived: true,
    remark: '反映本期形象进度的现场照片或视频',
    templateFile: '',
    enabled: true,
  },
];

/** 验收附件（验收弹窗页面本地配置） */
export const VP_ACCEPT_ATTACHMENT_CONFIGS = [
  {
    id: 'vp-accept-record',
    nodeId: 'vp-accept-local',
    docName: '现场确认记录',
    type: '多选',
    versionManaged: false,
    required: true,
    fileFormats: ['PDF', 'Word(doc/docx)', '图片(jpg/png/bmp)'],
    fileSize: 50,
    fileSizeUnit: 'MB' as const,
    fileCount: 5,
    archived: true,
    remark: '甲方现场确认/验收记录',
    templateFile: '形象进度现场确认记录模板.docx',
    enabled: true,
  },
  {
    id: 'vp-accept-photo',
    nodeId: 'vp-accept-local',
    docName: '验收现场照片',
    type: '多选',
    versionManaged: false,
    required: false,
    fileFormats: ['图片(jpg/png/bmp)', '压缩包(zip/rar/7z)'],
    fileSize: 50,
    fileSizeUnit: 'MB' as const,
    fileCount: 20,
    archived: true,
    remark: '可上传验收巡检影像',
    templateFile: '',
    enabled: true,
  },
];

export const VP_STORAGE_KEY = 'pms_visual_progress_v4';
export const VP_INSPECTOR_LAST_KEY = 'pms_visual_progress_inspectors_last';

function samplePlanItems(week: number): VPPlanItem[] {
  const withPhotos = week % 2 === 0;
  const d1 = `2026-03-${String(10 + (week % 5)).padStart(2, '0')}`;
  const d2 = `2026-03-${String(12 + (week % 5)).padStart(2, '0')}`;
  const d3 = `2026-03-${String(15 + (week % 5)).padStart(2, '0')}`;
  const d4 = `2026-03-${String(16 + (week % 5)).padStart(2, '0')}`;
  return [
    {
      id: `PI-${week}-1`,
      seq: 1,
      division: '配电柜就地箱安装',
      content: '低压柜安装',
      plannedStart: d1,
      plannedEnd: d2,
      responsible: '王工长',
      remark: '需监理到场',
      planRatio: 100,
      photos: withPhotos ? [{ id: `ph-${week}-1a`, name: `低压柜现场-${week}.jpg` }] : [],
      actualProgress: withPhotos ? 100 : 100,
      acceptPhotos: withPhotos ? [{ id: `aph-${week}-1a`, name: `低压柜验收-${week}.jpg` }] : [],
      acceptRemark: withPhotos ? '已完成' : '已完成',
    },
    {
      id: `PI-${week}-2`,
      seq: 2,
      division: '配电柜就地箱安装',
      content: '控制柜安装',
      plannedStart: d1,
      plannedEnd: d2,
      responsible: '王工长',
      planRatio: 100,
      photos: withPhotos ? [{ id: `ph-${week}-2a`, name: `控制柜现场-${week}.jpg` }] : [],
      actualProgress: 100,
      acceptPhotos: [],
      acceptRemark: '已完成',
    },
    {
      id: `PI-${week}-3`,
      seq: 3,
      division: '配电柜就地箱安装',
      content: '就地箱支架制安',
      plannedStart: d1,
      plannedEnd: d3,
      responsible: '孙设备',
      planRatio: 100,
      photos: [],
      actualProgress: 100,
      acceptPhotos: [],
      acceptRemark: '已完成',
    },
    {
      id: `PI-${week}-4`,
      seq: 4,
      division: '配电柜就地箱安装',
      content: '就地箱安装',
      plannedStart: d2,
      plannedEnd: d3,
      responsible: '孙设备',
      planRatio: 100,
      photos: withPhotos
        ? [
            { id: `ph-${week}-4a`, name: `就地箱安装-1.jpg` },
            { id: `ph-${week}-4b`, name: `就地箱安装-2.jpg` },
          ]
        : [],
      actualProgress: 100,
      acceptPhotos: [],
      acceptRemark: '已完成',
    },
    {
      id: `PI-${week}-5`,
      seq: 5,
      division: '线缆敷设',
      content: '电机穿线配管',
      plannedStart: d2,
      plannedEnd: d3,
      responsible: '周电工',
      planRatio: 100,
      photos: [],
      actualProgress: withPhotos ? 100 : 80,
      acceptPhotos: [],
      acceptRemark: withPhotos ? '已完成' : '',
    },
    {
      id: `PI-${week}-6`,
      seq: 6,
      division: '线缆敷设',
      content: '线缆敷设',
      plannedStart: d2,
      plannedEnd: d4,
      responsible: '周电工',
      planRatio: 100,
      photos: [],
      actualProgress: withPhotos ? 100 : 60,
      acceptPhotos: [],
      acceptRemark: withPhotos ? '已完成' : '',
    },
    {
      id: `PI-${week}-7`,
      seq: 7,
      division: '电气接线',
      content: '配电柜接线',
      plannedStart: d3,
      plannedEnd: d4,
      responsible: '周电工',
      planRatio: 100,
      photos: [],
      actualProgress: withPhotos ? 100 : null,
      acceptPhotos: [],
      acceptRemark: withPhotos ? '已完成' : '',
    },
    {
      id: `PI-${week}-8`,
      seq: 8,
      division: '电气接线',
      content: '设备接线',
      plannedStart: d3,
      plannedEnd: d4,
      responsible: '周电工',
      planRatio: 100,
      photos: [],
      actualProgress: withPhotos ? 100 : null,
      acceptPhotos: [],
      acceptRemark: withPhotos ? '已完成' : '',
    },
  ];
}

function pickProgressAssessmentItems(seed: number): VPAssessmentItemRef[] {
  const pool = loadAssessmentItems().filter((i) => i.assessmentType === '进度');
  const list = pool.length > 0 ? pool : loadAssessmentItems();
  if (list.length === 0) return [];
  const a = list[seed % list.length];
  const b = list[(seed + 1) % list.length];
  if (seed % 2 === 0 || a.id === b.id) {
    return [
      {
        id: a.id,
        code: a.code,
        shortName: a.shortName,
        assessmentType: a.assessmentType,
        amountYuan: a.amountYuan,
        detail: a.detail,
        contractTypes: a.contractTypes,
      },
    ];
  }
  return [
    {
      id: a.id,
      code: a.code,
      shortName: a.shortName,
      assessmentType: a.assessmentType,
      amountYuan: a.amountYuan,
      detail: a.detail,
      contractTypes: a.contractTypes,
    },
    {
      id: b.id,
      code: b.code,
      shortName: b.shortName,
      assessmentType: b.assessmentType,
      amountYuan: b.amountYuan,
      detail: b.detail,
      contractTypes: b.contractTypes,
    },
  ];
}

function contractMeta(contractId: string) {
  const c = getContractDocumentById(contractId) || contractDocuments.find((x) => x.id === contractId);
  if (!c) {
    return {
      contractId,
      contractNo: contractId,
      contractName: '—',
      projectName: '—',
      projectCode: '—',
    };
  }
  const fullName = buildContractFullName(c.projectName, c.contractNameSuffix) || c.contractName;
  return {
    contractId: c.id,
    contractNo: c.contractNo,
    contractName: fullName,
    projectName: c.projectName || fullName,
    projectCode: c.approvalNo || '—',
  };
}

function generateRecords(): VPRecord[] {
  const c1 = contractMeta('cd-001');
  const c2 = contractMeta('cd-002');
  const c6 = contractMeta('cd-006');
  const assessItemsPass = pickProgressAssessmentItems(1);
  const assessSumPass = assessItemsPass.reduce((s, i) => s + i.amountYuan, 0);

  const seeds: Array<Partial<VPRecord> & { status: VPStatus; week: number; cid: string }> = [
    {
      cid: 'cd-001',
      status: 'submitted',
      week: 12,
      title: '第12周形象进度申报',
      periodLabel: '2026年第12周',
      periodStart: '2026-03-17',
      periodEnd: '2026-03-23',
      applicant: '王工长',
      applyTime: '2026-03-14 16:20:00',
      summary: '本周重点推进炉基承台隐蔽及出铁场钢结构安装。',
      attachmentFiles: [
        { id: 'a1', name: '第12周形象进度申报盖章版.pdf', size: '1.2MB', type: 'pdf' },
        { id: 'a2', name: '现场照片.zip', size: '8.5MB', type: 'zip' },
      ],
      opLogs: [
        {
          id: 'L1',
          time: '2026-03-14 16:20:00',
          operator: '王工长',
          operatorRole: '施工方',
          action: '提交形象进度申报',
          remark: '已上传盖章版资料，待甲方现场确认',
        },
      ],
    },
    {
      cid: 'cd-001',
      status: 'confirmed',
      week: 11,
      title: '第11周形象进度申报',
      periodLabel: '2026年第11周',
      periodStart: '2026-03-10',
      periodEnd: '2026-03-16',
      applicant: '王工长',
      applyTime: '2026-03-07 15:00:00',
      summary: '完成地坪硬化与电缆沟施工。',
      confirmSummary: '现场核验与申报基本一致，同意确认。',
      attachmentFiles: [
        { id: 'b1', name: '第11周形象进度申报盖章版.pdf', size: '1.1MB', type: 'pdf' },
        { id: 'b2', name: '申报明细表.xlsx', size: '0.4MB', type: 'xlsx' },
      ],
      acceptanceResult: {
        result: '通过',
        acceptors: ['张工程', '陈监理'],
        acceptTime: '2026-03-09 10:30:00',
        acceptContent:
          '现场核验地坪硬化范围、电缆沟标高及申报明细基本一致，影像资料齐全，同意确认本期形象进度。',
        attachmentFiles: [
          { id: 'ba1', name: '第11周现场确认记录.pdf', size: '0.6MB', type: 'pdf' },
          { id: 'ba2', name: '巡检影像.zip', size: '12MB', type: 'zip' },
        ],
        needAssessment: false,
        assessmentItems: [],
        assessmentAmount: 0,
        assessmentPayDeadline: '',
        assessmentReason: '',
      },
      opLogs: [
        {
          id: 'L1',
          time: '2026-03-07 15:00:00',
          operator: '王工长',
          operatorRole: '施工方',
          action: '提交形象进度申报',
        },
        {
          id: 'L2',
          time: '2026-03-09 10:30:00',
          operator: '张工程',
          operatorRole: '甲方',
          action: '形象进度验收通过',
          remark: '巡检照片已留存，申报生效',
        },
      ],
    },
    {
      cid: 'cd-001',
      status: 'rejected',
      week: 10,
      title: '第10周形象进度申报',
      periodLabel: '2026年第10周',
      periodStart: '2026-03-03',
      periodEnd: '2026-03-09',
      applicant: '赵技术员',
      applyTime: '2026-02-28 17:10:00',
      summary: '耐材砌筑与管道试压进度。',
      rejectReason: '申报项与现场实际工序冲突，请调整后重新提报。',
      attachmentFiles: [
        { id: 'c1', name: '第10周形象进度申报盖章版.pdf', size: '1.0MB', type: 'pdf' },
      ],
      acceptanceResult: {
        result: '不通过',
        acceptors: ['张工程'],
        acceptTime: '2026-03-02 09:40:00',
        acceptContent:
          '现场核验发现申报项与实际工序冲突：耐材砌筑尚未达到申报部位，管道试压未完成，确认不通过，请调整后重新提报。',
        attachmentFiles: [
          { id: 'ca1', name: '第10周现场确认不通过说明.pdf', size: '0.3MB', type: 'pdf' },
        ],
        needAssessment: true,
        assessmentItems: assessItemsPass,
        assessmentAmount: assessSumPass,
        assessmentPayDeadline: '2026-03-20',
        assessmentReason: '虚报形象进度，与现场实际不符，按进度考核约定执行。',
      },
      opLogs: [
        {
          id: 'L1',
          time: '2026-02-28 17:10:00',
          operator: '赵技术员',
          operatorRole: '施工方',
          action: '提交形象进度申报',
        },
        {
          id: 'L2',
          time: '2026-03-02 09:40:00',
          operator: '张工程',
          operatorRole: '甲方',
          action: '形象进度验收不通过',
          remark: '申报项与现场实际工序冲突；已勾选考核事项。',
        },
      ],
    },
    {
      cid: 'cd-001',
      status: 'draft',
      week: 13,
      title: '第13周形象进度申报',
      periodLabel: '2026年第13周',
      periodStart: '2026-03-24',
      periodEnd: '2026-03-30',
      applicant: '王工长',
      applyTime: '2026-03-18 09:00:00',
      summary: '草稿：拟安排设备开箱与二次灌浆。',
      attachmentFiles: [],
      opLogs: [
        {
          id: 'L1',
          time: '2026-03-18 09:00:00',
          operator: '王工长',
          operatorRole: '施工方',
          action: '保存草稿',
        },
      ],
    },
    {
      cid: 'cd-002',
      status: 'submitted',
      week: 8,
      title: '第8周形象进度申报',
      periodLabel: '2026年第8周',
      periodStart: '2026-02-17',
      periodEnd: '2026-02-23',
      applicant: '赵技术员',
      applyTime: '2026-02-14 16:45:00',
      summary: '转炉基础施工本期形象进度。',
      attachmentFiles: [
        { id: 'd1', name: '第8周形象进度申报盖章版.pdf', size: '1.3MB', type: 'pdf' },
      ],
      opLogs: [
        {
          id: 'L1',
          time: '2026-02-14 16:45:00',
          operator: '赵技术员',
          operatorRole: '施工方',
          action: '提交形象进度申报',
        },
      ],
    },
    {
      cid: 'cd-002',
      status: 'confirmed',
      week: 7,
      title: '第7周形象进度申报',
      periodLabel: '2026年第7周',
      periodStart: '2026-02-10',
      periodEnd: '2026-02-16',
      applicant: '王工长',
      applyTime: '2026-02-08 11:20:00',
      summary: '基础垫层浇筑完成。',
      attachmentFiles: [
        { id: 'e1', name: '第7周形象进度申报盖章版.pdf', size: '0.9MB', type: 'pdf' },
      ],
      acceptanceResult: {
        result: '通过',
        acceptors: ['李主任'],
        acceptTime: '2026-02-09 15:00:00',
        acceptContent: '垫层浇筑完成，与申报一致，验收通过。',
        attachmentFiles: [
          { id: 'ea1', name: '第7周现场确认记录.pdf', size: '0.5MB', type: 'pdf' },
        ],
        needAssessment: false,
        assessmentItems: [],
        assessmentAmount: 0,
        assessmentPayDeadline: '',
        assessmentReason: '',
      },
      opLogs: [
        {
          id: 'L1',
          time: '2026-02-08 11:20:00',
          operator: '王工长',
          operatorRole: '施工方',
          action: '提交形象进度申报',
        },
        {
          id: 'L2',
          time: '2026-02-09 15:00:00',
          operator: '李主任',
          operatorRole: '甲方',
          action: '形象进度验收通过',
        },
      ],
    },
    {
      cid: 'cd-006',
      status: 'submitted',
      week: 9,
      title: '第9周形象进度申报',
      periodLabel: '2026年第9周',
      periodStart: '2026-02-24',
      periodEnd: '2026-03-02',
      applicant: '孙项目',
      applyTime: '2026-02-21 14:00:00',
      summary: '除尘器基础及烟囱基础施工。',
      attachmentFiles: [
        { id: 'f1', name: '第9周形象进度申报盖章版.pdf', size: '1.4MB', type: 'pdf' },
        { id: 'f2', name: '现场照片.zip', size: '6.2MB', type: 'zip' },
      ],
      opLogs: [
        {
          id: 'L1',
          time: '2026-02-21 14:00:00',
          operator: '孙项目',
          operatorRole: '施工方',
          action: '提交形象进度申报',
        },
      ],
    },
    {
      cid: 'cd-006',
      status: 'rejected',
      week: 6,
      title: '第6周形象进度申报',
      periodLabel: '2026年第6周',
      periodStart: '2026-02-03',
      periodEnd: '2026-02-09',
      applicant: '孙项目',
      applyTime: '2026-02-01 10:00:00',
      summary: '管道支架预制进度。',
      rejectReason: '影像资料不完整，无法核验完成量。',
      attachmentFiles: [
        { id: 'g1', name: '第6周形象进度申报盖章版.pdf', size: '0.8MB', type: 'pdf' },
      ],
      acceptanceResult: {
        result: '不通过',
        acceptors: ['黄工程'],
        acceptTime: '2026-02-02 16:10:00',
        acceptContent: '影像资料不完整，无法核验完成量，验收不通过。',
        attachmentFiles: [
          { id: 'ga1', name: '第6周验收说明.pdf', size: '0.2MB', type: 'pdf' },
        ],
        needAssessment: false,
        assessmentItems: [],
        assessmentAmount: 0,
        assessmentPayDeadline: '',
        assessmentReason: '',
      },
      opLogs: [
        {
          id: 'L1',
          time: '2026-02-01 10:00:00',
          operator: '孙项目',
          operatorRole: '施工方',
          action: '提交形象进度申报',
        },
        {
          id: 'L2',
          time: '2026-02-02 16:10:00',
          operator: '黄工程',
          operatorRole: '甲方',
          action: '形象进度验收不通过',
          remark: '影像资料不完整',
        },
      ],
    },
  ];

  return seeds.map((item, i) => {
    const meta = item.cid === 'cd-002' ? c2 : item.cid === 'cd-006' ? c6 : c1;
    const { week, cid: _cid, ...rest } = item;
    return {
      id: `VP-${String(i + 1).padStart(3, '0')}`,
      applyNumber: `XXJD-${2026001 + i}`,
      ...meta,
      planItems: samplePlanItems(week),
      inspectors: [],
      createTime: rest.applyTime || '2026-03-01 09:00:00',
      updateTime: rest.applyTime || '2026-03-01 09:00:00',
      ...rest,
    } as VPRecord;
  });
}

const seedRecords = generateRecords();

let memoryStore: VPRecord[] | null = null;

function normalizePlanItem(item: VPPlanItem, idx: number): VPPlanItem {
  return {
    id: item.id || `PI-N-${idx + 1}`,
    seq: item.seq || idx + 1,
    division: item.division || '形象进度',
    content: item.content || '',
    plannedStart: item.plannedStart || '',
    plannedEnd: item.plannedEnd || '',
    responsible: item.responsible || '',
    remark: item.remark || '',
    planRatio: Number(item.planRatio) || 0,
    photos: Array.isArray(item.photos) ? item.photos : [],
    actualProgress: (() => {
      if (item.actualProgress === null || item.actualProgress === undefined) return null;
      const n = Number(item.actualProgress);
      if (!Number.isFinite(n)) return null;
      return Math.min(100, Math.max(0, n));
    })(),
    acceptPhotos: Array.isArray(item.acceptPhotos) ? item.acceptPhotos : [],
    acceptRemark: item.acceptRemark || '',
  };
}

function formatConfirmDate(iso: string): string {
  if (!iso) return '—';
  const m = iso.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return `${Number(m[2])}月${Number(m[3])}日`;
  const m2 = iso.match(/(\d{1,2})[./-](\d{1,2})/);
  if (m2) return `${Number(m2[1])}月${Number(m2[2])}日`;
  return iso;
}

function formatTitleDate(iso: string): string {
  if (!iso) {
    const d = new Date();
    return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
  }
  const m = iso.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return `${m[1]}.${Number(m[2])}.${Number(m[3])}`;
  return iso.replace(/-/g, '.');
}

function escapeHtml(s: string): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface VPConfirmSheetRow {
  seq: number;
  division: string;
  /** 分部工程 rowspan；仅分组首行有值 */
  divisionRowSpan?: number;
  /** 非分组首行不渲染分部单元格 */
  skipDivision: boolean;
  content: string;
  ratioText: string;
  finishDate: string;
  statusText: string;
}

export interface VPConfirmSheetModel {
  title: string;
  titleDate: string;
  fileName: string;
  rows: VPConfirmSheetRow[];
  confirmors: { name: string; date: string }[];
  confirmorRowSpan: number;
}

/** 组装形象进度确认表预览/导出数据 */
export function buildVPConfirmationSheetModel(record: VPRecord): VPConfirmSheetModel {
  const items = (record.planItems || []).map(normalizePlanItem);
  if (items.length === 0) {
    throw new Error('暂无申报明细，无法导出确认表');
  }

  const titleDate = formatTitleDate(
    record.acceptanceResult?.acceptTime?.slice(0, 10) ||
      record.periodEnd ||
      record.applyTime?.slice(0, 10) ||
      '',
  );
  const titleBase = (record.projectName || record.contractName || '形象进度').replace(
    /[\\/:*?"<>|]/g,
    '_',
  );
  const title = `${titleBase}形象进度确认表${titleDate}`;

  const confirmors = Array.from(
    new Set(
      [
        ...(record.inspectors || []).map((p) => p.name),
        ...(record.acceptanceResult?.acceptors || []),
      ].filter(Boolean),
    ),
  ).map((name) => ({ name, date: titleDate }));

  const divisionSpans: { start: number; span: number; name: string }[] = [];
  items.forEach((it, i) => {
    const name = it.division || '形象进度';
    const last = divisionSpans[divisionSpans.length - 1];
    if (last && last.name === name) last.span += 1;
    else divisionSpans.push({ start: i, span: 1, name });
  });
  const divisionStartMap = new Map(divisionSpans.map((d) => [d.start, d]));

  const rows: VPConfirmSheetRow[] = items.map((it, i) => {
    const ratio =
      it.actualProgress != null ? it.actualProgress : it.planRatio != null ? it.planRatio : null;
    const finishDate = formatConfirmDate(it.plannedEnd || record.periodEnd);
    const statusText =
      it.acceptRemark?.trim() ||
      (ratio != null && ratio >= 100 ? '已完成' : ratio == null ? '—' : '进行中');
    const div = divisionStartMap.get(i);
    return {
      seq: it.seq || i + 1,
      division: div?.name || it.division || '形象进度',
      divisionRowSpan: div?.span,
      skipDivision: !div,
      content: it.content || '—',
      ratioText: ratio == null ? '—' : `${ratio}%`,
      finishDate,
      statusText,
    };
  });

  return {
    title,
    titleDate,
    fileName: `${title}.xls`,
    rows,
    confirmors,
    confirmorRowSpan: rows.length,
  };
}

/**
 * 导出形象进度确认表（Excel 兼容 HTML，版式对齐样表：
 * 序号 / 分部工程 / 分项工程 / 完成比例% / 完成时间 / 完成情况 / 确认人）
 */
export function exportVPConfirmationSheet(record: VPRecord): void {
  const model = buildVPConfirmationSheetModel(record);
  const th =
    'border:1px solid #000;padding:6px 8px;text-align:center;font-weight:bold;background:#f5f5f5;';
  const td = 'border:1px solid #000;padding:6px 8px;text-align:center;vertical-align:middle;';
  const tdLeft = 'border:1px solid #000;padding:6px 8px;text-align:left;vertical-align:middle;';

  const confirmorText =
    model.confirmors.length > 0
      ? model.confirmors
          .map((c) => `${escapeHtml(c.name)}<br/>${escapeHtml(c.date)}`)
          .join('<br/><br/>')
      : '—';

  const bodyRows = model.rows
    .map((it, i) => {
      const divCell = !it.skipDivision
        ? `<td rowspan="${it.divisionRowSpan}" style="${td}">${escapeHtml(it.division)}</td>`
        : '';
      const confirmCell =
        i === 0
          ? `<td rowspan="${model.confirmorRowSpan}" style="${tdLeft}">${confirmorText}</td>`
          : '';
      return `<tr>
        <td style="${td}">${it.seq}</td>
        ${divCell}
        <td style="${tdLeft}">${escapeHtml(it.content)}</td>
        <td style="${td}">${escapeHtml(it.ratioText)}</td>
        <td style="${td}">${escapeHtml(it.finishDate)}</td>
        <td style="${td}">${escapeHtml(it.statusText)}</td>
        ${confirmCell}
      </tr>`;
    })
    .join('\n');

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
<head>
<meta charset="UTF-8" />
<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>
<x:Name>形象进度确认表</x:Name>
<x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
</x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
<style>
  table { border-collapse: collapse; width: 100%; font-family: SimSun, "宋体", sans-serif; font-size: 12pt; }
</style>
</head>
<body>
<table>
  <tr>
    <td colspan="7" style="border:1px solid #000;text-align:center;font-size:16pt;font-weight:bold;padding:10px 8px;">
      ${escapeHtml(model.title)}
    </td>
  </tr>
  <tr>
    <th style="${th}">序号</th>
    <th style="${th}">分部工程</th>
    <th style="${th}">分项工程</th>
    <th style="${th}">完成比例%</th>
    <th style="${th}">完成时间</th>
    <th style="${th}">完成情况</th>
    <th style="${th}">确认人</th>
  </tr>
  ${bodyRows}
</table>
</body>
</html>`;

  const blob = new Blob([`\uFEFF${html}`], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = model.fileName;
  a.click();
  URL.revokeObjectURL(url);
}

function normalizeRow(row: VPRecord): VPRecord {
  return {
    ...row,
    planItems: (Array.isArray(row.planItems) ? row.planItems : []).map(normalizePlanItem),
    attachmentFiles: Array.isArray(row.attachmentFiles) ? row.attachmentFiles : [],
    inspectors: Array.isArray(row.inspectors) ? row.inspectors : [],
    opLogs: Array.isArray(row.opLogs) ? row.opLogs : [],
    acceptanceResult: row.acceptanceResult
      ? {
          ...row.acceptanceResult,
          acceptors: row.acceptanceResult.acceptors || [],
          attachmentFiles: row.acceptanceResult.attachmentFiles || [],
          assessmentItems: row.acceptanceResult.assessmentItems || [],
          needAssessment: !!row.acceptanceResult.needAssessment,
          assessmentAmount: Number(row.acceptanceResult.assessmentAmount) || 0,
          assessmentPayDeadline: row.acceptanceResult.assessmentPayDeadline || '',
          assessmentReason: row.acceptanceResult.assessmentReason || '',
          result: row.acceptanceResult.result || (row.status === 'rejected' ? '不通过' : '通过'),
        }
      : undefined,
  };
}

export function loadLastVPInspectors(): VPInspector[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(VP_INSPECTOR_LAST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as VPInspector[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLastVPInspectors(list: VPInspector[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(VP_INSPECTOR_LAST_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function loadVPStore(): VPRecord[] {
  if (memoryStore) return memoryStore;
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(VP_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as VPRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          memoryStore = parsed.map(normalizeRow);
          return memoryStore;
        }
      }
    } catch {
      /* ignore */
    }
  }
  memoryStore = JSON.parse(JSON.stringify(seedRecords)) as VPRecord[];
  saveVPStore(memoryStore);
  return memoryStore;
}

export function saveVPStore(list: VPRecord[]): void {
  memoryStore = list;
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(VP_STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function getVPByContract(contractId: string): VPRecord[] {
  return loadVPStore()
    .filter((r) => r.contractId === contractId)
    .sort((a, b) => b.applyTime.localeCompare(a.applyTime));
}

export function getVPById(id: string): VPRecord | undefined {
  return loadVPStore().find((r) => r.id === id);
}

export function upsertVPRecord(record: VPRecord): void {
  const list = loadVPStore();
  const idx = list.findIndex((r) => r.id === record.id);
  const normalized = normalizeRow(record);
  if (idx >= 0) list[idx] = normalized;
  else list.unshift(normalized);
  saveVPStore([...list]);
}

export function summarizeVPByContract(contractId: string) {
  const rows = getVPByContract(contractId);
  return {
    total: rows.length,
    pending: rows.filter((r) => r.status === 'submitted').length,
    passed: rows.filter((r) => r.status === 'confirmed').length,
    rejected: rows.filter((r) => r.status === 'rejected').length,
  };
}

/** 有形象进度申报的合同 ID（演示：至少保证有数据的合同都出现在列表） */
export function getVPContractIds(): string[] {
  const ids = new Set(loadVPStore().map((r) => r.contractId));
  return Array.from(ids);
}
