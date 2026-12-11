import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  FormField,
  FormSection,
  FormViewBlock,
  FormViewItem,
  formInputCls,
  formRow2Cls,
} from '@/components/feature/FormLayout';
import AttachmentUploadSection, {
  type AttachmentUploadMap,
} from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import AssessmentSelectModal from '@/pages/project-contract/document/components/AssessmentSelectModal';
import type { AttachmentConfig } from '@/mocks/archiveConfigMocks';
import {
  assessmentTypeStyle,
  formatAssessmentAmount,
  type ContractAssessmentAgreement,
} from '@/mocks/assessmentItemMocks';
import {
  VP_ACCEPT_ATTACHMENT_CONFIGS,
  getVPById,
  getVPStatusLabel,
  upsertVPRecord,
  vpStatusMap,
  type VPAssessmentItemRef,
  type VPPlanItem,
} from '@/mocks/visualProgressMocks';
import PlanItemsTable from '../components/PlanItemsTable';

function nowStr() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:00`;
}

export default function VisualProgressAcceptPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get('id') || '';
  const contractId = params.get('contractId') || '';
  const contractNo = params.get('contractNo') || '';
  const contractName = params.get('contractName') || '';

  const app = useMemo(() => (id ? getVPById(id) : undefined), [id]);
  const attachConfigs = VP_ACCEPT_ATTACHMENT_CONFIGS as AttachmentConfig[];
  const attachRef = useRef<HTMLDivElement | null>(null);

  const [items, setItems] = useState<VPPlanItem[]>([]);
  const [acceptors, setAcceptors] = useState('张工程');
  const [acceptContent, setAcceptContent] = useState('');
  const [needAssessment, setNeedAssessment] = useState(false);
  const [assessmentItems, setAssessmentItems] = useState<VPAssessmentItemRef[]>([]);
  const [assessmentAmount, setAssessmentAmount] = useState('');
  const [assessmentPayDeadline, setAssessmentPayDeadline] = useState('');
  const [assessmentReason, setAssessmentReason] = useState('');
  const [uploads, setUploads] = useState<AttachmentUploadMap>({});
  const [showAssessmentPick, setShowAssessmentPick] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!app) return;
    setItems(
      (app.planItems || []).map((it) => ({
        ...it,
        acceptPhotos: [...(it.acceptPhotos || [])],
      })),
    );
    setAcceptors(
      app.inspectors?.length ? app.inspectors.map((i) => i.name).join('、') : '张工程',
    );
    setAcceptContent('');
    setNeedAssessment(false);
    setAssessmentItems([]);
    setAssessmentAmount('');
    setAssessmentPayDeadline('');
    setAssessmentReason('');
    setUploads({});
    setErrors({});
  }, [app]);

  const listPath = `/project-execute/visual-progress/list?contractId=${encodeURIComponent(
    contractId || app?.contractId || '',
  )}&contractNo=${encodeURIComponent(contractNo || app?.contractNo || '')}&contractName=${encodeURIComponent(
    contractName || app?.contractName || '',
  )}`;

  if (!app) {
    return (
      <Layout>
        <div className="py-20 text-center">
          <p className="text-sm text-steel-400 mb-3">未找到记录</p>
          <button
            type="button"
            onClick={() => navigate(contractId ? listPath : '/project-execute/visual-progress')}
            className="px-4 py-2 text-sm border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
          >
            返回列表
          </button>
        </div>
      </Layout>
    );
  }

  const st = vpStatusMap[app.status];

  const applyAssessmentItems = (rows: ContractAssessmentAgreement[]) => {
    const next: VPAssessmentItemRef[] = rows.map((r) => ({
      id: r.id,
      code: r.code,
      shortName: r.shortName,
      assessmentType: r.assessmentType,
      amountYuan: r.amountYuan,
      detail: r.detail,
      contractTypes: r.contractTypes,
    }));
    const sum = next.reduce((s, it) => s + (Number(it.amountYuan) || 0), 0);
    setAssessmentItems(next);
    setAssessmentAmount(next.length ? String(Math.round(sum * 100) / 100) : '');
    setShowAssessmentPick(false);
    setErrors((e) => {
      const n = { ...e };
      delete n.assessmentItems;
      delete n.assessmentAmount;
      return n;
    });
  };

  const removeAssessmentItem = (aid: string) => {
    const next = assessmentItems.filter((it) => it.id !== aid);
    const sum = next.reduce((s, it) => s + (Number(it.amountYuan) || 0), 0);
    setAssessmentItems(next);
    setAssessmentAmount(next.length ? String(Math.round(sum * 100) / 100) : '');
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!acceptors.trim()) errs.acceptors = '请填写验收人';
    if (acceptContent.length > 1000) errs.acceptContent = '验收说明最多1000字符';
    if (needAssessment) {
      if (assessmentItems.length === 0) errs.assessmentItems = '请从考核事项库中选择考核事项';
      if (!assessmentAmount.trim() || Number(assessmentAmount) <= 0) {
        errs.assessmentAmount = '请选择考核事项以自动带入考核金额';
      }
      if (!assessmentPayDeadline) errs.assessmentPayDeadline = '请选择考核款缴纳截止时间';
      if (!assessmentReason.trim()) errs.assessmentReason = '请输入考核原因';
      else if (assessmentReason.length > 500) errs.assessmentReason = '考核原因最多500字符';
    }
    attachConfigs.forEach((cfg) => {
      if (cfg.required && !(uploads[cfg.id] || []).length) {
        errs[`attach_${cfg.id}`] = `请上传「${cfg.docName}」`;
      }
    });
    setErrors(errs);
    if (Object.keys(errs).some((k) => k.startsWith('attach_'))) {
      attachRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const time = nowStr();
    const files = Object.entries(uploads).flatMap(([, list]) =>
      list.map((f) => ({
        id: f.id,
        name: f.name,
        size: `${(f.size / (1024 * 1024)).toFixed(1)}MB`,
        type: f.name.toLowerCase().endsWith('.pdf')
          ? 'pdf'
          : f.name.toLowerCase().match(/\.(jpg|jpeg|png|bmp)$/)
            ? 'image'
            : 'file',
      })),
    );
    upsertVPRecord({
      ...app,
      planItems: items,
      status: 'confirmed',
      rejectReason: undefined,
      confirmSummary: acceptContent.trim(),
      acceptanceResult: {
        result: '通过',
        acceptors: acceptors
          .split(/[、,，]/)
          .map((s) => s.trim())
          .filter(Boolean),
        acceptTime: time,
        acceptContent: acceptContent.trim(),
        attachmentFiles: files,
        needAssessment,
        assessmentItems: needAssessment ? assessmentItems : [],
        assessmentAmount: needAssessment ? Number(assessmentAmount) : 0,
        assessmentPayDeadline: needAssessment ? assessmentPayDeadline : '',
        assessmentReason: needAssessment ? assessmentReason.trim() : '',
      },
      opLogs: [
        {
          id: `L-${Date.now()}`,
          time,
          operator: acceptors.split(/[、,，]/)[0]?.trim() || '甲方验收人',
          operatorRole: '甲方',
          action: '形象进度验收通过',
          remark: needAssessment
            ? `${acceptContent.trim() || '已完成验收'}；已勾选考核，金额 ${formatAssessmentAmount(Number(assessmentAmount))} 元`
            : acceptContent.trim() || '已完成验收',
        },
        ...(app.opLogs || []),
      ],
      updateTime: time,
    });
    setToast('验收已提交');
    setTimeout(() => navigate(listPath), 900);
  };

  return (
    <Layout>
      <div className="space-y-4 pb-8">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate(listPath)}
              className="h-8 px-3 text-sm border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-arrow-left-line mr-1" />
              返回
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-semibold text-steel-900 truncate">
                形象进度验收 · {app.applyNumber}
              </h1>
              <p className="text-xs text-steel-400 mt-0.5">
                在详情字段基础上填写任务实际完成进度、验收照片与备注，并完成考核与附件
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${st.color}`}>
              {getVPStatusLabel(app.status)}
            </span>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-4 py-2 text-sm text-white rounded-md hover:opacity-90 cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
            >
              <i className="ri-check-line mr-1" />
              提交验收
            </button>
          </div>
        </div>

        <FormViewBlock title="合同与项目信息">
          <FormViewItem label="合同名称" value={app.contractName} fullWidth />
          <FormViewItem label="合同编号" value={app.contractNo} />
          <FormViewItem label="项目名称" value={app.projectName} fullWidth />
          <FormViewItem label="立项号" value={app.projectCode} />
        </FormViewBlock>

        <FormViewBlock title="申报信息">
          <FormViewItem label="单号" value={app.applyNumber} />
          <FormViewItem label="标题" value={app.title} fullWidth />
          <FormViewItem label="所属周期" value={app.periodLabel} />
          <FormViewItem label="起止日期" value={`${app.periodStart} ~ ${app.periodEnd}`} />
          <FormViewItem label="填报人" value={app.applicant} />
          <FormViewItem label="填报时间" value={app.applyTime} />
          <FormViewItem label="内容摘要" value={app.summary} fullWidth multiline />
        </FormViewBlock>

        <FormSection
          title="申报明细"
          icon="ri-list-check-2"
          subtitle="可填写每个任务的实际完成进度、验收照片与验收备注"
        >
          <PlanItemsTable items={items} mode="accept" onChange={setItems} />
        </FormSection>

        <FormSection title="验收填写" icon="ri-checkbox-circle-line">
          <div className={formRow2Cls}>
            <FormField label="验收人" required error={errors.acceptors}>
              <input
                value={acceptors}
                onChange={(e) => setAcceptors(e.target.value)}
                className={formInputCls(errors.acceptors)}
                placeholder="多人可用顿号分隔"
              />
            </FormField>
            <FormField label="验收说明" topAlign fullWidth error={errors.acceptContent}>
              <textarea
                value={acceptContent}
                onChange={(e) => setAcceptContent(e.target.value)}
                rows={4}
                maxLength={1000}
                className={`${formInputCls(errors.acceptContent)} resize-none`}
                placeholder="选填，可填写现场核验情况与说明"
              />
              <p className="text-xs text-steel-400 text-right mt-1">{acceptContent.length}/1000</p>
            </FormField>
          </div>
        </FormSection>

        <FormSection
          title="考核信息"
          icon="ri-money-cny-circle-line"
          subtitle="当是否考核为「是」时须从考核事项库选择事项；考核金额按所选事项自动合计"
        >
          <div className={formRow2Cls}>
            <FormField label="是否考核" required>
              <div className="flex items-center gap-6 h-[38px]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={needAssessment}
                    onChange={() => setNeedAssessment(true)}
                    className="accent-emerald-600 cursor-pointer"
                  />
                  <span className="text-sm text-steel-700">是</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    checked={!needAssessment}
                    onChange={() => {
                      setNeedAssessment(false);
                      setAssessmentItems([]);
                      setAssessmentAmount('');
                      setAssessmentReason('');
                      setAssessmentPayDeadline('');
                    }}
                    className="accent-emerald-600 cursor-pointer"
                  />
                  <span className="text-sm text-steel-700">否</span>
                </label>
              </div>
            </FormField>

            {needAssessment && (
              <>
                <FormField label="考核事项" required fullWidth error={errors.assessmentItems}>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setShowAssessmentPick(true)}
                      className="px-3 py-1.5 text-sm text-sky-700 border border-sky-200 rounded-md hover:bg-sky-50 cursor-pointer"
                    >
                      <i className="ri-add-line mr-1" />
                      从考核库中选择
                    </button>
                    {assessmentItems.length === 0 ? (
                      <p className="text-xs text-steel-400 py-2">尚未选择考核事项</p>
                    ) : (
                      <div className="overflow-x-auto border border-steel-200 rounded-lg">
                        <table className="w-full text-sm min-w-[640px]">
                          <thead className="bg-slate-50">
                            <tr className="border-b border-steel-200">
                              <th className="px-2 py-1.5 text-left text-xs font-semibold text-steel-600">
                                编号
                              </th>
                              <th className="px-2 py-1.5 text-left text-xs font-semibold text-steel-600">
                                考核事项
                              </th>
                              <th className="px-2 py-1.5 text-left text-xs font-semibold text-steel-600">
                                考核类型
                              </th>
                              <th className="px-2 py-1.5 text-right text-xs font-semibold text-steel-600">
                                金额（元）
                              </th>
                              <th className="px-2 py-1.5 text-center text-xs font-semibold text-steel-600">
                                操作
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {assessmentItems.map((row) => (
                              <tr key={row.id} className="border-b border-slate-100">
                                <td className="px-2 py-1.5 font-mono whitespace-nowrap">{row.code}</td>
                                <td className="px-2 py-1.5 font-medium">{row.shortName}</td>
                                <td className="px-2 py-1.5">
                                  <span
                                    className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                                      assessmentTypeStyle[
                                        row.assessmentType as keyof typeof assessmentTypeStyle
                                      ] || 'bg-slate-50 text-slate-600 border border-slate-200'
                                    }`}
                                  >
                                    {row.assessmentType}
                                  </span>
                                </td>
                                <td className="px-2 py-1.5 text-right font-mono whitespace-nowrap">
                                  {formatAssessmentAmount(row.amountYuan)}
                                </td>
                                <td className="px-2 py-1.5 text-center">
                                  <button
                                    type="button"
                                    onClick={() => removeAssessmentItem(row.id)}
                                    className="text-sm text-red-600 hover:underline cursor-pointer"
                                  >
                                    删除
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </FormField>
                <FormField label="考核金额(元)" required error={errors.assessmentAmount}>
                  <input
                    type="text"
                    readOnly
                    value={
                      assessmentAmount ? formatAssessmentAmount(Number(assessmentAmount)) : ''
                    }
                    className={formInputCls(errors.assessmentAmount, { readonly: true })}
                    placeholder="选择考核事项后自动合计"
                  />
                </FormField>
                <FormField label="考核款缴纳截止时间" required error={errors.assessmentPayDeadline}>
                  <input
                    type="date"
                    value={assessmentPayDeadline}
                    onChange={(e) => setAssessmentPayDeadline(e.target.value)}
                    className={formInputCls(errors.assessmentPayDeadline)}
                  />
                </FormField>
                <FormField
                  label="考核原因"
                  required
                  error={errors.assessmentReason}
                  topAlign
                  fullWidth
                >
                  <textarea
                    value={assessmentReason}
                    onChange={(e) => setAssessmentReason(e.target.value)}
                    rows={3}
                    maxLength={500}
                    className={`${formInputCls(errors.assessmentReason)} resize-none`}
                    placeholder="请输入考核原因"
                  />
                  <p className="text-xs text-steel-400 text-right mt-1">
                    {assessmentReason.length}/500
                  </p>
                </FormField>
              </>
            )}
          </div>
        </FormSection>

        <AttachmentUploadSection
          majorType=""
          uploads={uploads}
          onChange={setUploads}
          errors={errors}
          sectionRef={(el) => {
            attachRef.current = el;
          }}
          configs={attachConfigs}
          sourceLabel="形象进度管理 · 验收结果所需附件"
        />
      </div>

      <AssessmentSelectModal
        open={showAssessmentPick}
        contractType=""
        selected={assessmentItems as ContractAssessmentAgreement[]}
        onClose={() => setShowAssessmentPick(false)}
        onConfirm={applyAssessmentItems}
      />

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] px-4 py-2 rounded-md bg-steel-800 text-white text-sm shadow-lg">
          {toast}
        </div>
      )}
    </Layout>
  );
}
