import { useEffect, useRef, useState } from 'react';
import { ISSUE_RECHECK_ATTACHMENT_CONFIGS, type Issue } from '@/mocks/qualitySafetyMocks';
import type { AttachmentConfig } from '@/mocks/archiveConfigMocks';
import {
  FormField,
  FormSection,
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
    remark: string;
  }) => void;
}

export default function ReviewModal({ open, issue, onClose, onSubmit }: ReviewModalProps) {
  const attachConfigs = ISSUE_RECHECK_ATTACHMENT_CONFIGS as AttachmentConfig[];
  const attachRef = useRef<HTMLDivElement | null>(null);

  const [result, setResult] = useState<'通过' | '驳回'>('通过');
  const [reason, setReason] = useState('');
  const [remark, setRemark] = useState('');
  const [uploads, setUploads] = useState<AttachmentUploadMap>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open || !issue) return;
    setResult('通过');
    setReason('');
    setRemark('');
    setUploads({});
    setErrors({});
  }, [open, issue]);

  if (!open || !issue) return null;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!reason.trim()) errs.reason = '请输入复查说明';
    else if (reason.length > 500) errs.reason = '复查说明最多500字符';
    if (remark.length > 500) errs.remark = '备注最多500字符';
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
    onSubmit({
      result,
      reason: reason.trim(),
      remark: remark.trim(),
    });
  };

  const handleClose = () => {
    setResult('通过');
    setReason('');
    setRemark('');
    setUploads({});
    setErrors({});
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 overflow-y-auto">
      <div className="absolute inset-0 bg-black/40" onClick={handleClose} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-[720px] my-6 overflow-hidden">
        <div className="px-6 py-4 border-b border-steel-200">
          <h3 className="text-base font-semibold text-steel-800">复查 - {issue.issueNo}</h3>
          <p className="text-xs text-steel-400 mt-0.5">
            填写复查结论；问题详情请通过「查看详情」查阅
          </p>
        </div>

        <div className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">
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

              <FormField label="复查说明" required topAlign fullWidth error={errors.reason}>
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

              <FormField label="备注" topAlign fullWidth error={errors.remark}>
                <textarea
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  rows={3}
                  maxLength={500}
                  className={`${formInputCls(errors.remark)} resize-none`}
                  placeholder="选填，可补充其他说明"
                />
                <p className="text-xs text-steel-400 text-right mt-1">{remark.length}/500</p>
              </FormField>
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
            sourceLabel={`${issue.issueCategory === 'quality' ? '质量' : '安全'}问题复查 · 所需附件`}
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
