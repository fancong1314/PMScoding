import { useEffect, useMemo, useRef, useState } from 'react';
import {
  assessmentPaymentMethods,
  type AssessmentPaymentMethod,
  type Issue,
} from '@/mocks/qualitySafetyMocks';
import {
  getSafetyIssueRecheckAttachmentConfigs,
  getQualityIssueRecheckAttachmentConfigs,
} from '@/mocks/archiveConfigMocks';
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

interface ReviewModalProps {
  open: boolean;
  issue: Issue | null;
  onClose: () => void;
  onSubmit: (data: {
    result: '通过' | '驳回';
    reason: string;
    needAssessment: boolean;
    assessmentAmount: number;
    assessmentReason: string;
    paymentMethod: AssessmentPaymentMethod;
    financeReceiptReceived: boolean | null;
  }) => void;
}

export default function ReviewModal({ open, issue, onClose, onSubmit }: ReviewModalProps) {
  const isSafety = issue?.issueCategory !== 'quality';
  const attachConfigs = useMemo(
    () => (isSafety ? getSafetyIssueRecheckAttachmentConfigs() : getQualityIssueRecheckAttachmentConfigs()),
    [isSafety],
  );
  const attachRef = useRef<HTMLDivElement | null>(null);

  const [result, setResult] = useState<'通过' | '驳回'>('通过');
  const [reason, setReason] = useState('');
  const [needAssessment, setNeedAssessment] = useState(false);
  const [assessmentAmount, setAssessmentAmount] = useState('');
  const [assessmentReason, setAssessmentReason] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<AssessmentPaymentMethod>('');
  const [financeReceiptReceived, setFinanceReceiptReceived] = useState<boolean | null>(null);
  const [uploads, setUploads] = useState<AttachmentUploadMap>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open || !issue) return;
    setResult('通过');
    setReason('');
    setNeedAssessment(issue.needAssessment);
    setAssessmentAmount(issue.needAssessment && issue.assessmentAmount ? String(issue.assessmentAmount) : '');
    setAssessmentReason(issue.needAssessment ? issue.assessmentReason || '' : '');
    setPaymentMethod(issue.paymentMethod || '');
    setFinanceReceiptReceived(issue.financeReceiptReceived);
    setUploads({});
    setErrors({});
  }, [open, issue]);

  if (!open || !issue) return null;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!reason.trim()) errs.reason = '请输入复查原因或说明';
    if (reason.length > 500) errs.reason = '原因说明最多500字符';
    if (needAssessment) {
      if (!assessmentAmount.trim()) errs.assessmentAmount = '请输入考核金额';
      else if (!/^\d+(\.\d{1,2})?$/.test(assessmentAmount) || Number(assessmentAmount) <= 0) {
        errs.assessmentAmount = '考核金额须为正数，最多两位小数';
      }
      if (!assessmentReason.trim()) errs.assessmentReason = '请输入考核原因';
      else if (assessmentReason.length > 500) errs.assessmentReason = '考核原因最多500字符';
      if (!paymentMethod) errs.paymentMethod = '请选择考核款缴纳方式';
      if (financeReceiptReceived === null) errs.financeReceiptReceived = '请选择财务回执是否收到';
    }
    attachConfigs.forEach((cfg) => {
      if (cfg.required && !(uploads[cfg.id] || []).length) {
        errs[`attach_${cfg.id}`] = `请上传「${cfg.docName}」`;
      }
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      result,
      reason,
      needAssessment,
      assessmentAmount: needAssessment ? Number(assessmentAmount) : 0,
      assessmentReason: needAssessment ? assessmentReason.trim() : '',
      paymentMethod: needAssessment ? paymentMethod : '',
      financeReceiptReceived: needAssessment ? financeReceiptReceived : null,
    });
  };

  const handleClose = () => {
    setResult('通过');
    setReason('');
    setNeedAssessment(false);
    setAssessmentAmount('');
    setAssessmentReason('');
    setPaymentMethod('');
    setFinanceReceiptReceived(null);
    setErrors({});
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 overflow-y-auto">
      <div className="absolute inset-0 bg-black/40" onClick={handleClose} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-[720px] my-6 overflow-hidden">
        <div className="px-6 py-4 border-b border-steel-200">
          <h3 className="text-base font-semibold text-steel-800">复查 - {issue.issueNo}</h3>
          <p className="text-xs text-steel-400 mt-0.5">回显问题信息并对整改结果进行复查验收</p>
        </div>

        <div className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <FormViewBlock title="问题信息">
            <FormViewItem label="问题编号" value={issue.issueNo} />
            <FormViewItem label="问题类型" value={issue.issueType} />
            <FormViewItem label="检查人" value={issue.checker || issue.initiator} />
            <FormViewItem label="检查时间" value={issue.checkTime?.replace('T', ' ') || '—'} />
            <FormViewItem label="问题等级" value={issue.issueLevel} />
            <FormViewItem label="整改期限" value={issue.deadline} />
            <FormViewItem label="问题内容" value={issue.description} fullWidth />
            <FormViewItem label="建议整改措施" value={issue.suggestedMeasures || '—'} fullWidth />
          </FormViewBlock>

          {issue.reviewRecords.length > 0 && (
            <FormSection title="历史复查记录" icon="ri-history-line">
              <div className="space-y-2">
                {issue.reviewRecords.map((record) => (
                  <div key={record.id} className="bg-slate-50 rounded-lg p-3 border border-steel-100">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          record.result === '通过'
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {record.result}
                      </span>
                      <span className="text-xs text-steel-500">{record.reviewTime}</span>
                      <span className="text-xs text-steel-600">{record.reviewer}</span>
                      {record.paymentMethod && (
                        <span className="text-xs text-steel-500">缴纳方式：{record.paymentMethod}</span>
                      )}
                      {record.financeReceiptReceived != null && (
                        <span className="text-xs text-steel-500">
                          财务回执：{record.financeReceiptReceived ? '已收到' : '未收到'}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-steel-700">{record.reason}</p>
                  </div>
                ))}
              </div>
            </FormSection>
          )}

          <FormSection title="复查填写" icon="ri-edit-line">
            <div className={formRow2Cls}>
              <FormField label="复查结果" required fullWidth>
                <div className="flex items-center gap-6 h-[38px]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={result === '通过'}
                      onChange={() => setResult('通过')}
                      className="accent-primary-500 cursor-pointer"
                    />
                    <span className="text-sm text-steel-700">通过</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={result === '驳回'}
                      onChange={() => setResult('驳回')}
                      className="accent-red-500 cursor-pointer"
                    />
                    <span className="text-sm text-steel-700">驳回</span>
                  </label>
                </div>
              </FormField>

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
                        setAssessmentAmount('');
                        setAssessmentReason('');
                        setPaymentMethod('');
                        setFinanceReceiptReceived(null);
                        setPaymentMethod('');
                        setFinanceReceiptReceived(null);
                      }}
                      className="accent-emerald-600 cursor-pointer"
                    />
                    <span className="text-sm text-steel-700">否</span>
                  </label>
                </div>
              </FormField>

              {needAssessment && (
                <>
                  <FormField label="考核金额(元)" required error={errors.assessmentAmount} fullWidth>
                    <div className="space-y-2">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={assessmentAmount}
                        onChange={(e) => setAssessmentAmount(e.target.value)}
                        className={formInputCls(errors.assessmentAmount)}
                        placeholder="请输入考核金额"
                      />
                      <div className="flex items-start gap-1.5 px-3 py-2 rounded-md bg-amber-50 border border-amber-100 text-xs text-amber-800 leading-relaxed">
                        <i className="ri-information-line mt-0.5 shrink-0" />
                        <span>{isSafety ? '考核需要安环部审批。' : '考核需要主管部门审批。'}</span>
                      </div>
                    </div>
                  </FormField>
                  <FormField label="考核原因" required error={errors.assessmentReason} topAlign fullWidth>
                    <textarea
                      value={assessmentReason}
                      onChange={(e) => setAssessmentReason(e.target.value)}
                      rows={3}
                      maxLength={500}
                      className={`${formInputCls(errors.assessmentReason)} resize-none`}
                      placeholder="请输入考核原因"
                    />
                    <p className="text-xs text-steel-400 text-right mt-1">{assessmentReason.length}/500</p>
                  </FormField>
                  <FormField label="考核款缴纳方式" required error={errors.paymentMethod}>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as AssessmentPaymentMethod)}
                      className={`${formInputCls(errors.paymentMethod)} cursor-pointer`}
                    >
                      <option value="">请选择</option>
                      {assessmentPaymentMethods.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </FormField>
                  <FormField label="财务回执是否收到" required error={errors.financeReceiptReceived}>
                    <div className="flex items-center gap-6 h-[38px]">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={financeReceiptReceived === true}
                          onChange={() => setFinanceReceiptReceived(true)}
                          className="accent-emerald-600 cursor-pointer"
                        />
                        <span className="text-sm text-steel-700">是</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={financeReceiptReceived === false}
                          onChange={() => setFinanceReceiptReceived(false)}
                          className="accent-emerald-600 cursor-pointer"
                        />
                        <span className="text-sm text-steel-700">否</span>
                      </label>
                    </div>
                    {errors.financeReceiptReceived && (
                      <p className="text-xs text-red-500 mt-1">{errors.financeReceiptReceived}</p>
                    )}
                  </FormField>
                </>
              )}

              <FormField label="原因说明" required topAlign fullWidth error={errors.reason}>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                  maxLength={500}
                  className={`${formInputCls(errors.reason)} resize-none`}
                  placeholder={result === '通过' ? '请输入复查通过说明...' : '请输入驳回原因...'}
                />
                <p className="text-xs text-steel-400 text-right mt-1">{reason.length}/500</p>
              </FormField>
            </div>
          </FormSection>

          <AttachmentUploadSection
            majorType="施工"
            uploads={uploads}
            onChange={setUploads}
            errors={errors}
            sectionRef={(el) => {
              attachRef.current = el;
            }}
            configs={attachConfigs}
            sourceLabel={`依据项目档案配置 · 项目合同管理 · ${isSafety ? '安全' : '质量'}问题复查`}
          />
        </div>

        <div className="px-6 py-4 border-t border-steel-200 flex justify-end gap-3 bg-slate-50/80">
          <button
            type="button"
            onClick={handleClose}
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
            提交复查
          </button>
        </div>
      </div>
    </div>
  );
}
