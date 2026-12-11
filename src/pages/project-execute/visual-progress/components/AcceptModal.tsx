import { useEffect, useRef, useState } from 'react';
import {
  FormField,
  FormSection,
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
  upsertVPRecord,
  type VPAssessmentItemRef,
  type VPRecord,
} from '@/mocks/visualProgressMocks';

interface Props {
  open: boolean;
  record: VPRecord | null;
  onClose: () => void;
  onSaved: () => void;
}

function nowStr() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:00`;
}

export default function AcceptModal({ open, record, onClose, onSaved }: Props) {
  const attachConfigs = VP_ACCEPT_ATTACHMENT_CONFIGS as AttachmentConfig[];
  const attachRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    if (!open || !record) return;
    setAcceptors('张工程');
    setAcceptContent('');
    setNeedAssessment(false);
    setAssessmentItems([]);
    setAssessmentAmount('');
    setAssessmentPayDeadline('');
    setAssessmentReason('');
    setUploads({});
    setErrors({});
    setShowAssessmentPick(false);
  }, [open, record]);

  if (!open || !record) return null;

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

  const removeAssessmentItem = (id: string) => {
    const next = assessmentItems.filter((it) => it.id !== id);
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
    const files = Object.entries(uploads).flatMap(([cfgId, list]) =>
      list.map((f) => ({
        id: f.id,
        name: f.name,
        size: `${(f.size / (1024 * 1024)).toFixed(1)}MB`,
        type: f.name.toLowerCase().endsWith('.pdf')
          ? 'pdf'
          : f.name.toLowerCase().match(/\.(jpg|jpeg|png|bmp)$/)
            ? 'image'
            : 'file',
        cfgId,
      })),
    );
    const next: VPRecord = {
      ...record,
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
        attachmentFiles: files.map(({ id, name, size, type }) => ({ id, name, size, type })),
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
        ...(record.opLogs || []),
      ],
      updateTime: time,
    };
    upsertVPRecord(next);
    onSaved();
  };

  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 overflow-y-auto">
        <div className="absolute inset-0 bg-black/40" onClick={onClose} />
        <div className="relative bg-white rounded-xl shadow-xl w-full max-w-[860px] my-6 overflow-hidden">
          <div className="px-6 py-4 border-b border-steel-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-steel-800">形象进度验收</h3>
              <p className="text-xs text-steel-400 mt-0.5">
                {record.applyNumber} · {record.title}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 cursor-pointer"
            >
              <i className="ri-close-line text-lg text-steel-500" />
            </button>
          </div>

          <div className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">
            <FormSection title="申报摘要" icon="ri-file-list-3-line">
              <div className={formRow2Cls}>
                <FormViewItem label="所属周期" value={record.periodLabel} />
                <FormViewItem
                  label="起止日期"
                  value={`${record.periodStart} ~ ${record.periodEnd}`}
                />
                <FormViewItem label="填报人" value={record.applicant} />
                <FormViewItem label="填报时间" value={record.applyTime} />
                <FormViewItem label="内容摘要" value={record.summary || '—'} fullWidth />
              </div>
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
                                    <td className="px-2 py-1.5 font-mono whitespace-nowrap">
                                      {row.code}
                                    </td>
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
                    <FormField
                      label="考核款缴纳截止时间"
                      required
                      error={errors.assessmentPayDeadline}
                    >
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

          <div className="px-6 py-4 border-t border-steel-200 flex justify-end gap-3 bg-slate-50/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-white cursor-pointer"
            >
              取消
            </button>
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
      </div>

      <AssessmentSelectModal
        open={showAssessmentPick}
        contractType=""
        selected={assessmentItems as ContractAssessmentAgreement[]}
        onClose={() => setShowAssessmentPick(false)}
        onConfirm={applyAssessmentItems}
      />
    </>
  );
}
