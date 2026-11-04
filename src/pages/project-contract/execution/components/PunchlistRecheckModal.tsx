import { useMemo, useRef, useState } from 'react';
import type { PunchlistItem } from '@/mocks/punchlists';
import {
  FormField,
  FormSection,
  formInputCls,
  formRow2Cls,
} from '@/components/feature/FormLayout';
import AttachmentUploadSection, {
  type AttachmentUploadMap,
} from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import { getPunchlistRecheckAttachmentConfigs } from '@/mocks/archiveConfigMocks';

export type RecheckResult = 'pass' | 'reject';

interface Props {
  item: PunchlistItem;
  onClose: () => void;
  onConfirm: (payload: {
    passed: boolean;
    remark: string;
    recheckFiles: Record<string, string[]>;
  }) => void;
}

export default function PunchlistRecheckModal({ item, onClose, onConfirm }: Props) {
  const configs = useMemo(() => getPunchlistRecheckAttachmentConfigs(), []);
  const attachRef = useRef<HTMLDivElement | null>(null);
  const [result, setResult] = useState<RecheckResult | ''>('');
  const [remark, setRemark] = useState('');
  const [uploads, setUploads] = useState<AttachmentUploadMap>({});
  const [attachErrors, setAttachErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const remarkLabel = result === 'reject' ? '结果说明（不通过）' : result === 'pass' ? '结果说明（通过）' : '结果说明';

  const handleSubmit = () => {
    if (!result) {
      setError('请选择检查结果：通过或不通过');
      return;
    }
    if (!remark.trim()) {
      setError('请填写结果说明');
      return;
    }
    const errors: Record<string, string> = {};
    configs.forEach((cfg) => {
      if (cfg.required && !(uploads[cfg.id] || []).length) {
        errors[`attach_${cfg.id}`] = `请上传「${cfg.docName}」`;
      }
    });
    setAttachErrors(errors);
    if (Object.keys(errors).length) {
      setError('请完善必填附件');
      return;
    }
    const recheckFiles: Record<string, string[]> = {};
    Object.entries(uploads).forEach(([k, list]) => {
      recheckFiles[k] = list.map((f) => f.name);
    });
    onConfirm({
      passed: result === 'pass',
      remark: remark.trim(),
      recheckFiles,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 p-4 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-[720px] my-6 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-steel-200">
          <div>
            <h3 className="text-base font-semibold text-steel-900">尾项复查</h3>
            <p className="text-xs text-steel-500 mt-0.5">
              {item.itemNumber} · {item.name}
            </p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 flex items-center justify-center text-steel-400 hover:bg-slate-100 rounded cursor-pointer">
            <i className="ri-close-line text-lg" />
          </button>
        </div>
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <FormSection title="整改结果摘要" icon="ri-file-info-line">
            <div className={formRow2Cls}>
              <FormField label="计划完工时间">
                <div className={formInputCls(undefined, { readonly: true })}>{item.planCompleteDate || '—'}</div>
              </FormField>
              <FormField label="实际完工时间">
                <div className={formInputCls(undefined, { readonly: true })}>{item.actualCompleteDate || '—'}</div>
              </FormField>
              <FormField label="验收说明" fullWidth topAlign>
                <div className={`${formInputCls(undefined, { readonly: true })} whitespace-pre-wrap min-h-[60px]`}>
                  {item.acceptRemark || '—'}
                </div>
              </FormField>
            </div>
          </FormSection>

          <FormSection title="复查结论" icon="ri-audit-line">
            <div className="space-y-4">
              <div>
                <label className="text-sm text-steel-600 mb-2 block">
                  <span className="text-red-500 mr-0.5">*</span>检查结果
                </label>
                <div className="flex items-center gap-6">
                  <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                    <input type="radio" name="punch-recheck" checked={result === 'pass'} onChange={() => { setResult('pass'); setError(''); }} className="accent-emerald-600 cursor-pointer" />
                    <span className="text-emerald-700 font-medium">通过</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                    <input type="radio" name="punch-recheck" checked={result === 'reject'} onChange={() => { setResult('reject'); setError(''); }} className="accent-red-600 cursor-pointer" />
                    <span className="text-red-600 font-medium">不通过</span>
                  </label>
                </div>
              </div>
              <FormField label={remarkLabel} required topAlign fullWidth>
                <textarea
                  value={remark}
                  onChange={(e) => { setRemark(e.target.value); setError(''); }}
                  rows={4}
                  maxLength={500}
                  placeholder="请填写复查结果说明"
                  className={formInputCls()}
                />
              </FormField>
            </div>
          </FormSection>

          <AttachmentUploadSection
            majorType="施工"
            uploads={uploads}
            onChange={setUploads}
            errors={attachErrors}
            sectionRef={(el) => { attachRef.current = el; }}
            configs={configs}
            sourceLabel="依据项目档案配置 · 合同执行管理 · 尾项复查"
          />

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2">
              <i className="ri-error-warning-line mr-1" />
              {error}
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 px-5 py-3 border-t border-steel-100 bg-slate-50/80">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-white cursor-pointer">取消</button>
          <button type="button" onClick={handleSubmit} className="px-4 py-2 text-sm text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer inline-flex items-center gap-1">
            <i className="ri-check-line" />
            提交复查
          </button>
        </div>
      </div>
    </div>
  );
}
