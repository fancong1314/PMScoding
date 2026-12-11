import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  FormField,
  FormSection,
  formInputCls,
  formRow2Cls,
} from '@/components/feature/FormLayout';
import AttachmentUploadSection, {
  type AttachmentUploadMap,
} from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import {
  evalItems,
  getApprovalDetail,
  getCompProfOpinions,
  getEvalScoreGrade,
  getSelfEvalFillForm,
  postEvalProjects,
  selfEvalAttachmentConfigs,
  type SelfEvalFillForm,
} from '@/mocks/postEvaluationMocks';
import type { AttachmentConfig } from '@/mocks/archiveConfigMocks';
import { initiationOverviewRecords } from '@/mocks/initiationOverviewMocks';
import { getApprovedAnnualPlans } from '@/mocks/projectPlans';

const SECTIONS = [
  { key: 'meta', label: '后评价基本信息' },
  { key: 'basic', label: '项目基本信息' },
  { key: 'main', label: '项目主要内容' },
  { key: 'quality', label: '质量情况' },
  { key: 'benefit', label: '效益效果/目标' },
  { key: 'cost', label: '费用控制' },
  { key: 'duration', label: '工期控制' },
  { key: 'safety', label: '安全' },
  { key: 'innovate', label: '创新' },
  { key: 'lesson', label: '经验教训' },
  { key: 'suggest', label: '项目建议' },
  { key: 'total', label: '自评总分' },
  { key: 'env', label: '环保/消防/能源' },
  { key: 'overall', label: '项目自评' },
  { key: 'comp', label: '综评结论' },
  { key: 'attach', label: '附件上传' },
];

const COMP_DEPT_OPTIONS = ['审计部', '总师室', '工程管理部', '发展规划部'];

type Yn = '是' | '否' | '';

interface ScoreForm {
  // 后评价基本信息
  evaluator: string;
  evalType: string;
  evalTime: string;
  evalDept: string;
  shouldEndTime: string;
  actualEndTime: string;
  // 项目主要内容
  followOriginal: Yn;
  judgeBasis: string;
  hasMissing: Yn;
  missingCount: string;
  missingContent: string;
  missingEffective: Yn;
  hasChange: Yn;
  changeCount: string;
  changeContent: string;
  changeApproved: Yn;
  planContent: string;
  achieveContent: string;
  diffContent: string;
  mainScore: number;
  // 质量
  qualityAccept: Yn;
  hasMajorRectify: Yn;
  rectifyCount: string;
  rectifyContent: string;
  hasEquipAccept: Yn;
  hasHotTest: Yn;
  qualityScore: number;
  // 效益目标
  techNotApplicable: boolean;
  techTarget: string;
  techAchieve: string;
  techDiffRate: string;
  benefitNotApplicable: boolean;
  benefitEffect: string;
  benefitAchieve: string;
  benefitDiffRate: string;
  otherNotApplicable: boolean;
  otherTarget: string;
  otherAchieve: string;
  otherDiffRate: string;
  benefitRemark: string;
  benefitScore: number;
  // 费用
  originCost: number;
  supplementCost: number;
  actualCost: number;
  costValueRemark: string;
  overItem: Yn;
  overItemAmount: string;
  costRemark: string;
  costScore: number;
  // 工期
  planDays: number;
  actualDays: number;
  durationRemark: string;
  durationScore: number;
  // 安全
  safetyNormal: Yn;
  safetyFacility: Yn;
  hasSeriousAccident: Yn;
  safetyRemark: string;
  safetyScore: number;
  // 创新
  innovateItem: string;
  innovateReached: Yn;
  innovateRemark: string;
  innovateAward: string;
  innovateAwardRemark: string;
  innovateScore: number;
  // 经验/建议
  lessonContent: string;
  lessonScore: number;
  suggestContent: string;
  suggestScore: number;
  // 总分可改
  totalScoreOverride: number | null;
  // 环保消防能源
  envRequire: string;
  envActual: string;
  fireRequire: string;
  fireActual: string;
  energyRequire: string;
  energyActual: string;
  // 总评
  overallComment: string;
}

const DEMO_TEXT =
  '按原计划执行：是；按期完成：数据不足，未判定；费用受控：是。';

function SubmitModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: () => void }) {
  const [steps, setSteps] = useState([
    { id: 's1', name: '本单位分管领导', approver: '刘志刚', order: 1 },
    { id: 's2', name: '事业部中层领导', approver: '李志明', order: 2 },
    { id: 's3', name: '总师室领导', approver: '陈总师', order: 3 },
  ]);
  const [opinion, setOpinion] = useState('');

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[8vh]" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl border border-slate-200 w-[640px] max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-800">提交 - 自定义审批流配置</h2>
          <button type="button" onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-100 cursor-pointer">
            <i className="ri-close-line text-slate-500" />
          </button>
        </div>
        <div className="px-5 py-4">
          <div className="space-y-2">
            {steps.map((step) => (
              <div key={step.id} className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-md border border-slate-200">
                <div className="w-6 h-6 rounded-full bg-violet-500 text-white text-xs flex items-center justify-center flex-shrink-0 font-medium">{step.order}</div>
                <div className="flex-1 space-y-1">
                  <input type="text" value={step.name} onChange={(e) => setSteps((prev) => prev.map((s) => (s.id === step.id ? { ...s, name: e.target.value } : s)))} className="w-full px-2 py-1 text-xs border border-slate-300 rounded-md bg-white" />
                  <input type="text" value={step.approver} onChange={(e) => setSteps((prev) => prev.map((s) => (s.id === step.id ? { ...s, approver: e.target.value } : s)))} className="w-full px-2 py-1 text-xs border border-slate-300 rounded-md bg-white" />
                </div>
              </div>
            ))}
            <button type="button" onClick={() => setSteps((prev) => [...prev, { id: `s${Date.now()}`, name: '', approver: '', order: prev.length + 1 }])} className="w-full py-2 text-xs text-violet-600 border border-dashed border-violet-300 rounded-md hover:bg-violet-50 cursor-pointer">
              <i className="ri-add-line" />添加审批节点
            </button>
          </div>
          <div className="mt-4">
            <label className="text-xs text-slate-600 block mb-1">提交说明（可选）</label>
            <textarea value={opinion} onChange={(e) => setOpinion(e.target.value)} rows={3} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md resize-none" />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-200">
          <button type="button" onClick={onClose} className="px-4 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer">取消</button>
          <button type="button" onClick={onSubmit} className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer" style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}>确认提交</button>
        </div>
      </div>
    </div>
  );
}

function CharBox({ value, max, onChange, required, error, placeholder, rows = 3 }: {
  value: string; max: number; onChange: (v: string) => void; required?: boolean; error?: string; placeholder?: string; rows?: number;
}) {
  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, max))}
        rows={rows}
        placeholder={placeholder}
        className={`${formInputCls(error)} resize-none`}
      />
      <div className="flex items-center justify-between mt-1">
        {error ? <p className="text-xs text-red-500">{error}</p> : <span />}
        <p className="text-[10px] text-steel-400">{value.length} / {max}</p>
      </div>
      {required ? null : null}
    </div>
  );
}

function RadioYn({ value, onChange, name }: { value: Yn; onChange: (v: Yn) => void; name: string }) {
  return (
    <div className="flex items-center gap-4 h-9">
      {(['是', '否'] as const).map((opt) => (
        <label key={opt} className="inline-flex items-center gap-1.5 text-sm text-steel-700 cursor-pointer">
          <input
            type="radio"
            name={name}
            checked={value === opt}
            onChange={() => onChange(opt)}
            className="accent-sky-500 cursor-pointer"
          />
          {opt}
        </label>
      ))}
    </div>
  );
}

function buildScoreForm(base: SelfEvalFillForm): ScoreForm {
  return {
    evaluator: base.evaluator,
    evalType: '综评',
    evalTime: base.actualEnd || new Date().toISOString().slice(0, 10),
    evalDept: '审计部',
    shouldEndTime: base.shouldEndTime || '2026-12-05',
    actualEndTime: base.actualEnd || '',
    followOriginal: '是',
    judgeBasis: '建设内容相对原始立项说明未见调整；无生效/核准计划变更；无增补立项',
    hasMissing: '否',
    missingCount: '',
    missingContent: '',
    missingEffective: '',
    hasChange: '否',
    changeCount: '',
    changeContent: '',
    changeApproved: '',
    planContent: base.goalDesc || DEMO_TEXT,
    achieveContent: base.goalAnalysis || DEMO_TEXT,
    diffContent: base.goalDeviation || DEMO_TEXT,
    mainScore: 10,
    qualityAccept: '是',
    hasMajorRectify: '否',
    rectifyCount: '',
    rectifyContent: '',
    hasEquipAccept: '是',
    hasHotTest: '否',
    qualityScore: 4,
    techNotApplicable: false,
    techTarget: base.goalDesc.slice(0, 80) || '技术目标',
    techAchieve: '主要技术指标达到设计要求',
    techDiffRate: '12',
    benefitNotApplicable: false,
    benefitEffect: base.econBenefit.slice(0, 80) || '效益效果',
    benefitAchieve: '效益基本达成',
    benefitDiffRate: '12',
    otherNotApplicable: false,
    otherTarget: '环保达标、安全可控',
    otherAchieve: '其它目标基本实现',
    otherDiffRate: '12',
    benefitRemark: '综合效益说明',
    benefitScore: 44,
    originCost: base.approvalAmount,
    supplementCost: 0,
    actualCost: base.actualSpend || 0,
    costValueRemark: '合同末节应汇总（2份：合同金额2份）',
    overItem: '否',
    overItemAmount: '',
    costRemark: '',
    costScore: 25,
    planDays: 92,
    actualDays: 100,
    durationRemark: '',
    durationScore: 1.3,
    safetyNormal: '是',
    safetyFacility: '否',
    hasSeriousAccident: '是',
    safetyRemark: '',
    safetyScore: -30,
    innovateItem: '工艺优化创新点',
    innovateReached: '是',
    innovateRemark: '',
    innovateAward: '无',
    innovateAwardRemark: '',
    innovateScore: 1,
    lessonContent: DEMO_TEXT.repeat(8).slice(0, 493),
    lessonScore: -2,
    suggestContent: DEMO_TEXT.repeat(8).slice(0, 493),
    suggestScore: -2,
    totalScoreOverride: null,
    envRequire: '系统出',
    envActual: DEMO_TEXT.repeat(8).slice(0, 493),
    fireRequire: '系统出',
    fireActual: DEMO_TEXT.repeat(8).slice(0, 493),
    energyRequire: '统一123',
    energyActual: DEMO_TEXT.repeat(8).slice(0, 493),
    overallComment: DEMO_TEXT.repeat(8).slice(0, 493),
  };
}

export default function CompEvalPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId') || '';
  const itemId = searchParams.get('itemId') || '';

  const project = postEvalProjects.find((p) => p.id === projectId);
  const seed = getSelfEvalFillForm(projectId, itemId);
  const profOpinions = useMemo(() => getCompProfOpinions(projectId), [projectId]);

  const [activeSection, setActiveSection] = useState('meta');
  const [base, setBase] = useState<SelfEvalFillForm | null>(null);
  const [score, setScore] = useState<ScoreForm | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [compOpinion, setCompOpinion] = useState(
    '综合自评与专评结果，项目建设目标基本实现，质量、安全、环保可控，同意通过综合评价。',
  );
  const [uploads, setUploads] = useState<AttachmentUploadMap>({
    'se-att-argument': [{ id: 'f1', name: '论证意见-签字版.pdf', size: 1_020_000 }],
    'se-att-approval': [{ id: 'f2', name: '立项批复文件.pdf', size: 1_560_000 }],
    'se-att-handover': [{ id: 'f3', name: '交工验收表.pdf', size: 980_000 }],
    'se-att-change': [],
    'se-att-completion': [{ id: 'f4', name: '项目竣工验收报告.pdf', size: 2_100_000 }],
    'se-att-benefit': [{ id: 'f5', name: '效益测算表.xlsx', size: 860_000 }],
    'se-att-cost': [{ id: 'f6', name: '费用清单.xlsx', size: 720_000 }],
    'se-att-kpi': [],
    'se-att-test': [],
    'se-att-hottest': [],
    'se-att-equip': [],
    'se-att-report': [{ id: 'f7', name: '自评价报告-签字版.pdf', size: 2_450_000 }],
    'se-att-other': [],
  });
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const selfItemId = useMemo(
    () => evalItems[projectId]?.find((i) => i.evalType === '自评价')?.id || '',
    [projectId],
  );

  useEffect(() => {
    if (!seed) return;
    setBase({ ...seed });
    setScore(buildScoreForm(seed));
  }, [projectId, itemId]);

  const calcTotal = useMemo(() => {
    if (!score) return 0;
    return Number((
      score.mainScore +
      score.qualityScore +
      score.benefitScore +
      score.costScore +
      score.durationScore +
      score.safetyScore +
      score.innovateScore +
      score.lessonScore +
      score.suggestScore
    ).toFixed(2));
  }, [score]);

  const displayTotal = score?.totalScoreOverride ?? calcTotal;
  const grade = getEvalScoreGrade(displayTotal);

  const totalCost = (score?.originCost || 0) + (score?.supplementCost || 0);
  const costDiffRate = totalCost > 0 ? Number((((score?.actualCost || 0) - totalCost) / totalCost * 100).toFixed(1)) : 0;
  const costDiffAmt = (score?.actualCost || 0) - totalCost;
  const durationDiffRate = score && score.planDays > 0
    ? Number((((score.actualDays - score.planDays) / score.planDays) * 100).toFixed(1))
    : 0;
  const overdueDays = score ? Math.max(0, Number((score.actualDays - score.planDays).toFixed(2))) : 0;

  if (!project || !base || !score) {
    return <Layout><div className="flex items-center justify-center py-20 text-slate-400">未找到评价数据</div></Layout>;
  }

  const approvalDetail = getApprovalDetail('综评');
  const patchScore = <K extends keyof ScoreForm>(k: K, v: ScoreForm[K]) =>
    setScore((p) => (p ? { ...p, [k]: v } : p));

  const fmtCurrency = (n: number) => n.toLocaleString('zh-CN');

  const scrollTo = (key: string) => {
    setActiveSection(key);
    document.getElementById(`ce-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openInNewTab = (path: string) => {
    window.open(`${window.location.origin}${path}`, '_blank', 'noopener,noreferrer');
  };

  const openInitiationDetail = () => {
    const plans = getApprovedAnnualPlans();
    const hit =
      plans.find((p) => p.planNo === project.planNo) ||
      plans.find((p) => p.projectName === project.projectName) ||
      plans[0];
    openInNewTab(
      hit?.id
        ? `/project-initiation/declaration/form?id=${hit.id}`
        : '/project-initiation/declaration/form',
    );
  };

  const openOverviewDetail = () => {
    const hit =
      initiationOverviewRecords.find((r) => r.approvalNo === project.approvalNo) ||
      initiationOverviewRecords.find((r) => r.projectName === project.projectName) ||
      initiationOverviewRecords[0];
    openInNewTab(`/project-initiation/overview/detail?id=${hit?.id || 'ov-01'}`);
  };

  const handleSave = () => {
    setSuccessMsg('暂存成功');
    setTimeout(() => setSuccessMsg(''), 2000);
  };

  const handleSubmitConfirm = () => {
    setShowSubmitModal(false);
    if (!compOpinion.trim()) {
      scrollTo('comp');
      setSuccessMsg('请先填写综评意见');
      setTimeout(() => setSuccessMsg(''), 2500);
      return;
    }
    setSuccessMsg('提交成功，审批已发起');
    setTimeout(() => setSuccessMsg(''), 2500);
  };

  const openSelfEvalPage = () => {
    const sid = selfItemId || itemId;
    openInNewTab(`/project-close/post-evaluation/self-eval?projectId=${projectId}&itemId=${sid}`);
  };

  return (
    <Layout>
      <div className="flex gap-4 pb-8">
        <div className="w-44 flex-shrink-0">
          <div className="bg-white rounded-lg border border-slate-200 sticky top-20">
            <div className="px-3 py-2.5 border-b border-slate-200 text-xs font-semibold text-slate-700">导航目录</div>
            <nav className="py-1 max-h-[70vh] overflow-auto">
              {SECTIONS.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => scrollTo(s.key)}
                  className={`w-full text-left px-3 py-1.5 text-xs cursor-pointer transition-colors ${
                    activeSection === s.key
                      ? 'text-violet-600 bg-violet-50 font-medium border-r-2 border-violet-500'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="flex-1 min-w-0 space-y-4">
          <div className="bg-white rounded-lg border border-slate-200 px-5 py-3 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              <button type="button" onClick={() => navigate(`/project-close/post-evaluation/catalog?id=${projectId}`)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-100 cursor-pointer shrink-0">
                <i className="ri-arrow-left-line text-slate-500" />
              </button>
              <button
                type="button"
                onClick={openInitiationDetail}
                className="min-w-0 text-left cursor-pointer group rounded-md px-1 -mx-1 hover:bg-sky-50/80 transition-colors"
                title="点击查看项目立项详情"
              >
                <h1 className="text-base font-semibold text-slate-800 truncate group-hover:text-sky-700">
                  （{project.projectName}）综合评价报告
                  <i className="ri-external-link-line ml-1.5 text-sm text-sky-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h1>
                <p className="text-[11px] text-steel-400 mt-0.5 group-hover:text-sky-600">立项号 {project.approvalNo} · 点击查看立项详情</p>
              </button>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={openOverviewDetail}
                className="px-3 py-1.5 text-xs text-sky-700 border border-sky-200 rounded-md hover:bg-sky-50 cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
              >
                <i className="ri-dashboard-3-line" />
                项目总览
              </button>
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-violet-100 text-violet-700">综合评价</span>
            </div>
          </div>

          {successMsg && (
            <div className="px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-md text-xs text-emerald-700 flex items-center gap-1">
              <i className="ri-check-line" />{successMsg}
            </div>
          )}

          <FormSection id="ce-meta" title="后评价基本信息" icon="ri-user-star-line" subtitle="可修改">
            <div className={formRow2Cls}>
              <FormField label="评价人">
                <input value={score.evaluator || ''} onChange={(e) => patchScore('evaluator', e.target.value)} className={formInputCls()} />
              </FormField>
              <FormField label="评价类型">
                <input value={score.evalType || '综评'} onChange={(e) => patchScore('evalType', e.target.value)} className={formInputCls()} />
              </FormField>
              <FormField label="评价时间">
                <input type="date" value={score.evalTime || ''} onChange={(e) => patchScore('evalTime', e.target.value)} className={`${formInputCls()} cursor-pointer`} />
              </FormField>
              <FormField label="评价部门">
                <input value={score.evalDept || ''} onChange={(e) => patchScore('evalDept', e.target.value)} className={formInputCls()} />
              </FormField>
              <FormField label="应结束评价时间">
                <input value={score.shouldEndTime || ''} onChange={(e) => patchScore('shouldEndTime', e.target.value)} className={formInputCls()} />
              </FormField>
              <FormField label="实际结束时间">
                <input value={score.actualEndTime || ''} onChange={(e) => patchScore('actualEndTime', e.target.value)} className={formInputCls()} />
              </FormField>
            </div>
          </FormSection>

          <FormSection id="ce-basic" title="项目基本信息" icon="ri-building-line">
            <div className={formRow2Cls}>
              <FormField label="项目名称" fullWidth>
                <input value={base.projectName} readOnly className={formInputCls(undefined, { readonly: true })} />
              </FormField>
              <FormField label="立项号">
                <input value={base.approvalNo} readOnly className={formInputCls(undefined, { readonly: true })} />
              </FormField>
              <FormField label="年度计划号">
                <input value={base.planNo} readOnly className={formInputCls(undefined, { readonly: true })} />
              </FormField>
              <FormField label="项目类型">
                <input value={base.projectType} readOnly className={formInputCls(undefined, { readonly: true })} />
              </FormField>
              <FormField label="提报单位">
                <input value={base.ownerUnit} readOnly className={formInputCls(undefined, { readonly: true })} />
              </FormField>
              <FormField label="实施主管部门">
                <input value={base.supervisorUnit} readOnly className={formInputCls(undefined, { readonly: true })} />
              </FormField>
              <FormField label="项目负责人">
                <input value={base.projectManager} readOnly className={formInputCls(undefined, { readonly: true })} />
              </FormField>
            </div>
          </FormSection>

          <FormSection
            id="ce-main"
            title="项目主要内容"
            icon="ri-file-text-line"
            subtitle="系统出可改 / 填写"
          >
            <div className="space-y-4">
              <FormField label="是否按原方案执行" required error={errors.followOriginal}>
                <RadioYn
                  name="followOriginal"
                  value={score.followOriginal}
                  onChange={(v) => {
                    patchScore('followOriginal', v);
                    if (v === '是') {
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.hasMissing;
                        delete next.missingCount;
                        delete next.missingContent;
                        delete next.missingEffective;
                        delete next.hasChange;
                        delete next.changeCount;
                        delete next.changeContent;
                        delete next.changeApproved;
                        return next;
                      });
                    }
                  }}
                />
              </FormField>
              <FormField label="判断依据" fullWidth>
                <input value={score.judgeBasis} onChange={(e) => patchScore('judgeBasis', e.target.value)} className={formInputCls()} />
              </FormField>

              {score.followOriginal === '否' && (
                <>
                  <div className={formRow2Cls}>
                    <FormField label="是否有漏项" required error={errors.hasMissing}>
                      <RadioYn name="hasMissing" value={score.hasMissing} onChange={(v) => patchScore('hasMissing', v)} />
                    </FormField>
                    <FormField label="漏项数量" required={score.hasMissing === '是'} error={errors.missingCount}>
                      <input value={score.missingCount} onChange={(e) => patchScore('missingCount', e.target.value)} className={formInputCls(errors.missingCount)} placeholder="请输入漏项数量" />
                    </FormField>
                  </div>
                  <FormField label="漏项内容" fullWidth topAlign required={score.hasMissing === '是'} error={errors.missingContent}>
                    <CharBox value={score.missingContent} max={2000} onChange={(v) => patchScore('missingContent', v)} error={errors.missingContent} />
                  </FormField>
                  <div className={formRow2Cls}>
                    <FormField label="漏项是否达到效果" required={score.hasMissing === '是'} error={errors.missingEffective}>
                      <RadioYn name="missingEffective" value={score.missingEffective} onChange={(v) => patchScore('missingEffective', v)} />
                    </FormField>
                    <FormField label="是否有变更" required error={errors.hasChange}>
                      <RadioYn name="hasChange" value={score.hasChange} onChange={(v) => patchScore('hasChange', v)} />
                    </FormField>
                  </div>
                  <FormField label="变更数量" required={score.hasChange === '是'} error={errors.changeCount}>
                    <input value={score.changeCount} onChange={(e) => patchScore('changeCount', e.target.value)} className={formInputCls(errors.changeCount)} placeholder="请输入变更项目数量" />
                  </FormField>
                  <FormField label="变更内容" fullWidth topAlign required={score.hasChange === '是'} error={errors.changeContent}>
                    <CharBox value={score.changeContent} max={2000} onChange={(v) => patchScore('changeContent', v)} error={errors.changeContent} />
                  </FormField>
                  <FormField label="变更是否有公司批示" required={score.hasChange === '是'} error={errors.changeApproved}>
                    <RadioYn name="changeApproved" value={score.changeApproved} onChange={(v) => patchScore('changeApproved', v)} />
                  </FormField>
                </>
              )}

              <FormField label="计划建设内容" fullWidth topAlign>
                <CharBox value={score.planContent} max={2000} onChange={(v) => patchScore('planContent', v)} />
              </FormField>
              <FormField label="实现情况" fullWidth topAlign required error={errors.achieveContent}>
                <CharBox value={score.achieveContent} max={2000} onChange={(v) => patchScore('achieveContent', v)} error={errors.achieveContent} />
              </FormField>
              <FormField label="差异内容" fullWidth topAlign required error={errors.diffContent}>
                <CharBox value={score.diffContent} max={2000} onChange={(v) => patchScore('diffContent', v)} error={errors.diffContent} />
              </FormField>
              <FormField label="得分（满分10）" required>
                <input type="number" step="0.01" value={score.mainScore} onChange={(e) => patchScore('mainScore', Number(e.target.value) || 0)} className={`${formInputCls()} max-w-[160px]`} />
              </FormField>
            </div>
          </FormSection>

          <FormSection id="ce-quality" title="质量情况" icon="ri-shield-check-line" subtitle="满分5，可改">
            <div className="space-y-4">
              <FormField label="是否验收合格、达产达效" required>
                <RadioYn name="qualityAccept" value={score.qualityAccept} onChange={(v) => patchScore('qualityAccept', v)} />
              </FormField>
              <div className="grid grid-cols-[130px_1fr] gap-3 items-start">
                <label className="flex justify-end items-start text-sm text-steel-600 pt-2 text-right leading-snug whitespace-normal">
                  是否有重大整改项目\不合格项\未及时达产达效\降低配置及标准
                  <span className="text-red-500 ml-0.5">*</span>
                </label>
                <div className="min-w-0">
                  <RadioYn
                    name="hasMajorRectify"
                    value={score.hasMajorRectify}
                    onChange={(v) => {
                      patchScore('hasMajorRectify', v);
                      if (v === '否') {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.rectifyCount;
                          delete next.rectifyContent;
                          return next;
                        });
                      }
                    }}
                  />
                </div>
              </div>
              {score.hasMajorRectify === '是' && (
                <>
                  <FormField label="整改/不合格项数量" required error={errors.rectifyCount}>
                    <input
                      value={score.rectifyCount}
                      onChange={(e) => patchScore('rectifyCount', e.target.value.replace(/\D/g, ''))}
                      className={`${formInputCls(errors.rectifyCount)} max-w-[220px]`}
                      placeholder="请输入正整数"
                    />
                  </FormField>
                  <FormField label="整改/不合格项内容" fullWidth topAlign required error={errors.rectifyContent}>
                    <CharBox
                      value={score.rectifyContent}
                      max={2000}
                      onChange={(v) => patchScore('rectifyContent', v)}
                      error={errors.rectifyContent}
                      placeholder="选是时填写内容"
                    />
                  </FormField>
                </>
              )}
              <div className={formRow2Cls}>
                <FormField label="是否有设备验收">
                  <RadioYn name="hasEquipAccept" value={score.hasEquipAccept} onChange={(v) => patchScore('hasEquipAccept', v)} />
                </FormField>
                <FormField label="是否有热负荷试车证明">
                  <RadioYn name="hasHotTest" value={score.hasHotTest} onChange={(v) => patchScore('hasHotTest', v)} />
                </FormField>
              </div>
              <FormField label="得分（满分5）" required>
                <input type="number" step="0.01" value={score.qualityScore} onChange={(e) => patchScore('qualityScore', Number(e.target.value) || 0)} className={`${formInputCls()} max-w-[160px]`} />
              </FormField>
            </div>
          </FormSection>

          <FormSection id="ce-benefit" title="效益效果/目标" icon="ri-line-chart-line" subtitle="系统出可改 / 填写">
            <div className="space-y-4">
              {/* 项目技术目标 */}
              <div className={`rounded-lg border border-slate-200 p-4 space-y-3 transition-opacity ${score.techNotApplicable ? 'bg-slate-50 opacity-60' : 'bg-white'}`}>
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-sky-500" />
                    项目技术目标
                  </h3>
                  <label className="inline-flex items-center gap-1.5 text-sm text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={score.techNotApplicable}
                      onChange={(e) => patchScore('techNotApplicable', e.target.checked)}
                      className="accent-sky-500 cursor-pointer"
                    />
                    不涉及
                  </label>
                </div>
                <fieldset disabled={score.techNotApplicable} className="space-y-3 min-w-0 disabled:pointer-events-none">
                  <FormField label="项目技术目标" fullWidth topAlign>
                    <CharBox value={score.techTarget} max={2000} onChange={(v) => patchScore('techTarget', v)} rows={2} />
                  </FormField>
                  <FormField label="技术目标实现情况" fullWidth topAlign required={!score.techNotApplicable} error={errors.techAchieve}>
                    <CharBox value={score.techAchieve} max={2000} onChange={(v) => patchScore('techAchieve', v)} rows={2} error={errors.techAchieve} />
                  </FormField>
                  <FormField label="技术目标差异率%">
                    <input value={score.techDiffRate} onChange={(e) => patchScore('techDiffRate', e.target.value)} className={`${formInputCls()} max-w-[200px]`} />
                  </FormField>
                </fieldset>
              </div>

              {/* 效益效果 */}
              <div className={`rounded-lg border border-slate-200 p-4 space-y-3 transition-opacity ${score.benefitNotApplicable ? 'bg-slate-50 opacity-60' : 'bg-white'}`}>
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-emerald-500" />
                    效益效果
                  </h3>
                  <label className="inline-flex items-center gap-1.5 text-sm text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={score.benefitNotApplicable}
                      onChange={(e) => patchScore('benefitNotApplicable', e.target.checked)}
                      className="accent-sky-500 cursor-pointer"
                    />
                    不涉及
                  </label>
                </div>
                <fieldset disabled={score.benefitNotApplicable} className="space-y-3 min-w-0 disabled:pointer-events-none">
                  <FormField label="效益效果" fullWidth topAlign>
                    <CharBox value={score.benefitEffect} max={2000} onChange={(v) => patchScore('benefitEffect', v)} rows={2} />
                  </FormField>
                  <FormField label="效益效果实现情况" fullWidth topAlign required={!score.benefitNotApplicable} error={errors.benefitAchieve}>
                    <CharBox value={score.benefitAchieve} max={2000} onChange={(v) => patchScore('benefitAchieve', v)} rows={2} error={errors.benefitAchieve} />
                  </FormField>
                  <FormField label="效益效果差异率%">
                    <input value={score.benefitDiffRate} onChange={(e) => patchScore('benefitDiffRate', e.target.value)} className={`${formInputCls()} max-w-[200px]`} />
                  </FormField>
                </fieldset>
              </div>

              {/* 其他目标 */}
              <div className={`rounded-lg border border-slate-200 p-4 space-y-3 transition-opacity ${score.otherNotApplicable ? 'bg-slate-50 opacity-60' : 'bg-white'}`}>
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full bg-violet-500" />
                    其他目标
                  </h3>
                  <label className="inline-flex items-center gap-1.5 text-sm text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={score.otherNotApplicable}
                      onChange={(e) => patchScore('otherNotApplicable', e.target.checked)}
                      className="accent-sky-500 cursor-pointer"
                    />
                    不涉及
                  </label>
                </div>
                <fieldset disabled={score.otherNotApplicable} className="space-y-3 min-w-0 disabled:pointer-events-none">
                  <FormField label="其他目标" fullWidth topAlign>
                    <CharBox value={score.otherTarget} max={2000} onChange={(v) => patchScore('otherTarget', v)} rows={2} />
                  </FormField>
                  <FormField label="其他目标实现情况" fullWidth topAlign required={!score.otherNotApplicable} error={errors.otherAchieve}>
                    <CharBox value={score.otherAchieve} max={2000} onChange={(v) => patchScore('otherAchieve', v)} rows={2} error={errors.otherAchieve} />
                  </FormField>
                  <FormField label="其他目标差异率%">
                    <input value={score.otherDiffRate} onChange={(e) => patchScore('otherDiffRate', e.target.value)} className={`${formInputCls()} max-w-[200px]`} />
                  </FormField>
                </fieldset>
              </div>

              <div className={formRow2Cls}>
                <FormField label="效益说明" fullWidth topAlign>
                  <CharBox value={score.benefitRemark} max={2000} onChange={(v) => patchScore('benefitRemark', v)} rows={2} />
                </FormField>
                <FormField label="得分（满分50）" required>
                  <input type="number" step="0.01" value={score.benefitScore} onChange={(e) => patchScore('benefitScore', Number(e.target.value) || 0)} className={`${formInputCls()} max-w-[160px]`} />
                </FormField>
              </div>
            </div>
          </FormSection>

          <FormSection id="ce-cost" title="费用控制" icon="ri-money-cny-circle-line" subtitle="满分25，可改">
            <div className="space-y-4">
              <div className={formRow2Cls}>
                <FormField label="立项申报金额">
                  <input value={fmtCurrency(score.originCost)} readOnly className={formInputCls(undefined, { readonly: true })} />
                </FormField>
                <FormField label="增补费用合计">
                  <input value={fmtCurrency(score.supplementCost)} readOnly className={formInputCls(undefined, { readonly: true })} />
                </FormField>
                <FormField label="立项批复金额">
                  <input value={fmtCurrency(totalCost)} readOnly className={formInputCls(undefined, { readonly: true })} />
                </FormField>
                <FormField label="项目实际金额" required>
                  <input type="number" value={score.actualCost} onChange={(e) => patchScore('actualCost', Number(e.target.value) || 0)} className={formInputCls()} />
                </FormField>
              </div>
              <FormField label="费用取值说明" fullWidth>
                <input value={score.costValueRemark} readOnly className={formInputCls(undefined, { readonly: true })} />
              </FormField>
              <div className={formRow2Cls}>
                <FormField label="节超率%">
                  <input value={String(costDiffRate)} readOnly className={formInputCls(undefined, { readonly: true })} />
                </FormField>
                <FormField label="节超额/超支额(元)">
                  <input value={fmtCurrency(costDiffAmt)} readOnly className={formInputCls(undefined, { readonly: true })} />
                </FormField>
                <FormField label="是否超项">
                  <RadioYn name="overItem" value={score.overItem} onChange={(v) => patchScore('overItem', v)} />
                </FormField>
                <FormField label="超项金额(元)">
                  <input value={score.overItemAmount} onChange={(e) => patchScore('overItemAmount', e.target.value)} className={formInputCls()} placeholder="请输入超项金额(元)" />
                </FormField>
              </div>
              <FormField label="费用说明" fullWidth topAlign>
                <CharBox value={score.costRemark} max={2000} onChange={(v) => patchScore('costRemark', v)} placeholder="选填" />
              </FormField>
              <FormField label="得分（满分25）" required>
                <input type="number" step="0.01" value={score.costScore} onChange={(e) => patchScore('costScore', Number(e.target.value) || 0)} className={`${formInputCls()} max-w-[160px]`} />
              </FormField>
            </div>
          </FormSection>

          <FormSection id="ce-duration" title="工期控制" icon="ri-timer-line" subtitle="满分10，可改">
            <div className="space-y-4">
              <div className={formRow2Cls}>
                <FormField label="立项工期(天)">
                  <input type="number" value={score.planDays} readOnly className={formInputCls(undefined, { readonly: true })} />
                </FormField>
                <FormField label="实际工期(天)" required>
                  <input type="number" step="0.01" value={score.actualDays} onChange={(e) => patchScore('actualDays', Number(e.target.value) || 0)} className={formInputCls()} />
                </FormField>
                <FormField label="节超率%">
                  <input value={String(durationDiffRate)} readOnly className={formInputCls(undefined, { readonly: true })} />
                </FormField>
                <FormField label="超期天数">
                  <input value={String(overdueDays)} readOnly className={formInputCls(undefined, { readonly: true })} />
                </FormField>
              </div>
              <FormField label="工期说明" fullWidth topAlign>
                <CharBox value={score.durationRemark} max={2000} onChange={(v) => patchScore('durationRemark', v)} placeholder="选填" />
              </FormField>
              <FormField label="得分（满分10）" required>
                <input type="number" step="0.01" value={score.durationScore} onChange={(e) => patchScore('durationScore', Number(e.target.value) || 0)} className={`${formInputCls()} max-w-[160px]`} />
              </FormField>
            </div>
          </FormSection>

          <FormSection id="ce-safety" title="安全" icon="ri-alarm-warning-line" subtitle="-30~0，可改">
            <div className="space-y-4">
              <div className={formRow2Cls}>
                <FormField label="安全施工情况是否正常">
                  <RadioYn name="safetyNormal" value={score.safetyNormal} onChange={(v) => patchScore('safetyNormal', v)} />
                </FormField>
                <FormField label="项目安全设施是否到位">
                  <RadioYn name="safetyFacility" value={score.safetyFacility} onChange={(v) => patchScore('safetyFacility', v)} />
                </FormField>
                <FormField label="有无重伤及以上事故">
                  <RadioYn name="hasSeriousAccident" value={score.hasSeriousAccident} onChange={(v) => patchScore('hasSeriousAccident', v)} />
                </FormField>
              </div>
              <FormField label="安全说明" fullWidth topAlign>
                <CharBox value={score.safetyRemark} max={2000} onChange={(v) => patchScore('safetyRemark', v)} placeholder="选填" />
              </FormField>
              <FormField label="得分（-30~0）" required>
                <input type="number" step="0.01" value={score.safetyScore} onChange={(e) => patchScore('safetyScore', Number(e.target.value) || 0)} className={`${formInputCls()} max-w-[160px]`} />
              </FormField>
            </div>
          </FormSection>

          <FormSection id="ce-innovate" title="创新" icon="ri-lightbulb-flash-line" subtitle="-1~3，可改">
            <div className="space-y-4">
              <FormField label="创新点名称" fullWidth>
                <input value={score.innovateItem} onChange={(e) => patchScore('innovateItem', e.target.value)} className={formInputCls()} />
              </FormField>
              <FormField label="是否达到原方案创新点">
                <RadioYn name="innovateReached" value={score.innovateReached} onChange={(v) => patchScore('innovateReached', v)} />
              </FormField>
              <FormField label="创新点说明" fullWidth topAlign>
                <CharBox value={score.innovateRemark} max={2000} onChange={(v) => patchScore('innovateRemark', v)} placeholder="选填" />
              </FormField>
              <FormField label="创新奖项">
                <input value={score.innovateAward} onChange={(e) => patchScore('innovateAward', e.target.value)} className={formInputCls()} />
              </FormField>
              <FormField label="创新奖励说明" fullWidth topAlign>
                <CharBox value={score.innovateAwardRemark} max={2000} onChange={(v) => patchScore('innovateAwardRemark', v)} placeholder="选填" />
              </FormField>
              <FormField label="得分（-1~3）" required>
                <input type="number" step="0.01" value={score.innovateScore} onChange={(e) => patchScore('innovateScore', Number(e.target.value) || 0)} className={`${formInputCls()} max-w-[160px]`} />
              </FormField>
            </div>
          </FormSection>

          <FormSection id="ce-lesson" title="经验教训" icon="ri-book-open-line" subtitle="-2~0，选填">
            <div className="space-y-4">
              <FormField label="主要经验教训" fullWidth topAlign>
                <CharBox value={score.lessonContent} max={2000} onChange={(v) => patchScore('lessonContent', v)} placeholder="选填" />
              </FormField>
              <FormField label="得分（-2~0）">
                <input
                  type="number"
                  step="0.01"
                  value={score.lessonScore}
                  readOnly
                  className={`${formInputCls(undefined, { readonly: true })} max-w-[160px]`}
                />
                <p className="text-[10px] text-steel-400 mt-1">系统带出，不可修改</p>
              </FormField>
            </div>
          </FormSection>

          <FormSection id="ce-suggest" title="项目建议" icon="ri-chat-quote-line" subtitle="-2~0，选填">
            <div className="space-y-4">
              <FormField label="项目建议" fullWidth topAlign>
                <CharBox value={score.suggestContent} max={2000} onChange={(v) => patchScore('suggestContent', v)} placeholder="选填" />
              </FormField>
              <FormField label="得分（-2~0）">
                <input
                  type="number"
                  step="0.01"
                  value={score.suggestScore}
                  readOnly
                  className={`${formInputCls(undefined, { readonly: true })} max-w-[160px]`}
                />
                <p className="text-[10px] text-steel-400 mt-1">系统带出，不可修改</p>
              </FormField>
            </div>
          </FormSection>

          <FormSection id="ce-total" title="自评总分" icon="ri-calculator-line" subtitle="自评带出，不可修改">
            <fieldset disabled className="min-w-0 border-0 p-0 m-0">
              <div className={formRow2Cls}>
                <FormField label="自评总分">
                  <input
                    type="number"
                    step="0.01"
                    value={displayTotal}
                    readOnly
                    className={`${formInputCls(undefined, { readonly: true })} max-w-[180px]`}
                  />
                  <p className="text-[10px] text-steel-400 mt-1">系统合计 {calcTotal}，自动回显</p>
                </FormField>
                <FormField label="等级">
                  <div className="flex items-center gap-2 h-9">
                    <input value={grade?.label || '—'} readOnly className={`${formInputCls(undefined, { readonly: true })} max-w-[160px]`} />
                    {grade && <span className={`px-2 py-0.5 rounded text-xs font-medium ${grade.cls}`}>{grade.label}</span>}
                  </div>
                </FormField>
              </div>
            </fieldset>
          </FormSection>

          <FormSection id="ce-env" title="环保 / 消防 / 能源" icon="ri-leaf-line" subtitle="系统出可改 / 填写">
            <div className="space-y-4">
              <FormField label="环保立项要求" fullWidth topAlign>
                <CharBox value={score.envRequire} max={500} onChange={(v) => patchScore('envRequire', v)} rows={2} />
              </FormField>
              <FormField label="环保实际情况" fullWidth topAlign required>
                <CharBox value={score.envActual} max={2000} onChange={(v) => patchScore('envActual', v)} />
              </FormField>
              <FormField label="消防立项要求" fullWidth topAlign>
                <CharBox value={score.fireRequire} max={500} onChange={(v) => patchScore('fireRequire', v)} rows={2} />
              </FormField>
              <FormField label="消防实际情况" fullWidth topAlign required>
                <CharBox value={score.fireActual} max={2000} onChange={(v) => patchScore('fireActual', v)} />
              </FormField>
              <FormField label="能源立项要求" fullWidth topAlign>
                <CharBox value={score.energyRequire} max={500} onChange={(v) => patchScore('energyRequire', v)} rows={2} />
              </FormField>
              <FormField label="能源实际情况" fullWidth topAlign required>
                <CharBox value={score.energyActual} max={2000} onChange={(v) => patchScore('energyActual', v)} />
              </FormField>
            </div>
          </FormSection>

          <FormSection id="ce-overall" title="项目自评" icon="ri-file-list-2-line" subtitle="自评带出，不可修改">
            <fieldset disabled className="min-w-0 border-0 p-0 m-0">
              <FormField label="项目自评" fullWidth topAlign>
                <CharBox value={score.overallComment} max={2000} onChange={() => undefined} />
              </FormField>
            </fieldset>
          </FormSection>

          <FormSection id="ce-comp" title="综评结论" icon="ri-auction-line" subtitle="总分/等级/专评意见自动回显；综评意见与评价信息可填">
            <div className="space-y-4">
              <div className={formRow2Cls}>
                <FormField label="总分">
                  <input
                    type="number"
                    step="0.01"
                    value={displayTotal}
                    readOnly
                    className={`${formInputCls(undefined, { readonly: true })} max-w-[180px]`}
                  />
                  <p className="text-[10px] text-steel-400 mt-1">自动回显</p>
                </FormField>
                <FormField label="等级">
                  <div className="flex items-center gap-2 h-9">
                    <input value={grade?.label || '—'} readOnly className={`${formInputCls(undefined, { readonly: true })} max-w-[160px]`} />
                    {grade && <span className={`px-2 py-0.5 rounded text-xs font-medium ${grade.cls}`}>{grade.label}</span>}
                  </div>
                </FormField>
              </div>

              <FormField label="专评意见" fullWidth topAlign>
                <div className="space-y-2 rounded-md border border-amber-200 bg-amber-50/50 p-3">
                  {profOpinions.map((row) => (
                    <div key={row.name} className="flex items-start gap-2">
                      <span className="text-xs font-medium text-slate-700 w-16 shrink-0 pt-0.5 text-right">{row.name}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">{row.opinion}</p>
                        <p className="text-[10px] text-steel-400 mt-0.5">状态：{row.status} · 系统自动带入</p>
                      </div>
                    </div>
                  ))}
                </div>
              </FormField>

              <FormField label="综评意见" fullWidth topAlign required>
                <CharBox value={compOpinion} max={2000} onChange={setCompOpinion} placeholder="请输入综评意见" />
              </FormField>

              <div className={formRow2Cls}>
                <FormField label="评价部门" required>
                  <select
                    value={score.evalDept}
                    onChange={(e) => patchScore('evalDept', e.target.value)}
                    className={`${formInputCls()} cursor-pointer`}
                  >
                    {COMP_DEPT_OPTIONS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="评价时间" required>
                  <input
                    type="date"
                    value={score.evalTime}
                    onChange={(e) => patchScore('evalTime', e.target.value)}
                    className={`${formInputCls()} cursor-pointer`}
                  />
                </FormField>
              </div>
            </div>
          </FormSection>

          <div id="ce-attach">
            <AttachmentUploadSection
              majorType={project.projectType}
              uploads={uploads}
              onChange={setUploads}
              errors={{}}
              sectionRef={() => undefined}
              configs={selfEvalAttachmentConfigs as AttachmentConfig[]}
              sourceLabel="项目后评价 · 综评所需附件（同自评）"
            />
          </div>

          <div className="bg-white rounded-lg border border-slate-200 px-5 py-3 flex items-center justify-between gap-2 flex-wrap sticky bottom-0 z-10 shadow-sm">
            <button type="button" onClick={() => navigate(`/project-close/post-evaluation/catalog?id=${projectId}`)} className="px-4 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer whitespace-nowrap">取消</button>
            <div className="flex items-center gap-2 flex-wrap">
              <button type="button" onClick={handleSave} className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer whitespace-nowrap" style={{ background: 'linear-gradient(135deg, #64748b, #475569)' }}>暂存</button>
              <button type="button" onClick={() => setShowSubmitModal(true)} className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer whitespace-nowrap" style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}>提交</button>
              <button type="button" onClick={() => setShowApprovalModal(true)} className="px-4 py-1.5 text-sm text-violet-600 border border-violet-200 rounded-md hover:bg-violet-50 cursor-pointer whitespace-nowrap">审批详情</button>
              <button type="button" onClick={openSelfEvalPage} className="px-4 py-1.5 text-sm text-sky-700 border border-sky-200 rounded-md hover:bg-sky-50 cursor-pointer whitespace-nowrap inline-flex items-center gap-1">
                <i className="ri-external-link-line" />查看自评
              </button>
              <button type="button" onClick={() => window.print()} className="px-4 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer whitespace-nowrap flex items-center gap-1">
                <i className="ri-printer-line" />列印
              </button>
            </div>
          </div>
        </div>
      </div>

      {showSubmitModal && <SubmitModal onClose={() => setShowSubmitModal(false)} onSubmit={handleSubmitConfirm} />}

      {showApprovalModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh]" onClick={() => setShowApprovalModal(false)}>
          <div className="bg-white rounded-lg shadow-xl border border-slate-200 w-[580px] max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-800">审批详情 - 综评</h2>
              <button type="button" onClick={() => setShowApprovalModal(false)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-100 cursor-pointer">
                <i className="ri-close-line text-slate-500" />
              </button>
            </div>
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 grid grid-cols-2 gap-2 text-xs">
              <div><span className="text-slate-500">审批单号：</span><span className="text-slate-800 font-medium">{approvalDetail.approvalNo}</span></div>
              <div><span className="text-slate-500">业务类型：</span><span className="text-slate-800">综评</span></div>
              <div><span className="text-slate-500">发起人：</span><span className="text-slate-800">{approvalDetail.applicant}</span></div>
              <div><span className="text-slate-500">发起时间：</span><span className="text-slate-800">{approvalDetail.applyTime}</span></div>
            </div>
            <div className="px-5 py-4">
              <div className="relative pl-8">
                <div className="absolute left-3 top-1 bottom-1 w-0.5 bg-slate-200" />
                {approvalDetail.nodes.map((node, idx) => {
                  const ok = node.status === 'approved';
                  return (
                    <div key={idx} className="relative mb-3 last:mb-0 p-3 rounded-md border border-slate-100">
                      <div className={`absolute -left-[22px] top-3 w-3 h-3 rounded-full border-2 border-white ${ok ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-slate-800">{node.seq}. {node.nodeName}</span>
                        <span className={`text-xs font-medium ${ok ? 'text-emerald-600' : 'text-slate-400'}`}>{ok ? '已通过' : '待审批'}</span>
                      </div>
                      <p className="text-xs text-slate-600">审批人：{node.reviewer}</p>
                      {node.opinion && <p className="text-xs text-slate-500 mt-1">意见：{node.opinion}</p>}
                      {node.time && <p className="text-xs text-slate-400 mt-1">时间：{node.time}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="px-5 py-3 border-t border-slate-200 flex justify-end">
              <button type="button" onClick={() => setShowApprovalModal(false)} className="px-4 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer">关闭</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
