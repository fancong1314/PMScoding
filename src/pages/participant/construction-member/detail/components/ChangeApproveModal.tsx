import { useMemo, useState } from 'react';
import {
  FormField,
  FormViewBlock,
  FormViewItem,
  formInputCls,
  formRow2Cls,
} from '@/components/feature/FormLayout';
import AttachmentUploadSection, {
  type AttachmentUploadMap,
} from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import { getConstructionMemberChangeAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import type { ConstructionChangeApply } from '@/mocks/constructionMemberMocks';

interface Props {
  apply: ConstructionChangeApply;
  onClose: () => void;
  onSubmit: (result: '通过' | '不通过', reason: string) => void;
}

export default function ChangeApproveModal({ apply, onClose, onSubmit }: Props) {
  const [decision, setDecision] = useState<'通过' | '不通过' | ''>('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const configs = useMemo(() => getConstructionMemberChangeAttachmentConfigs(), []);
  const uploads: AttachmentUploadMap = useMemo(() => {
    const map: AttachmentUploadMap = {};
    apply.attachments.forEach((att) => {
      map[att.configId] = att.files.map((name, i) => ({
        id: `${att.configId}_${i}`,
        name,
        size: 320_000 + i * 12_000,
      }));
    });
    configs.forEach((c) => {
      if (!map[c.id]) map[c.id] = [];
    });
    return map;
  }, [apply, configs]);

  const handleOk = () => {
    const e: Record<string, string> = {};
    if (!decision) e.decision = '请选择审批结果';
    if (!reason.trim()) e.reason = '请填写审批原因';
    setErrors(e);
    if (Object.keys(e).length) return;
    onSubmit(decision as '通过' | '不通过', reason.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-steel-200">
          <h3 className="text-sm font-semibold text-steel-900">变更审批 · 更换{apply.personType}</h3>
          <button type="button" onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-100 text-steel-400 cursor-pointer">
            <i className="ri-close-line" />
          </button>
        </div>

        <div className="px-5 py-4 overflow-y-auto space-y-4">
          <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-amber-50 border border-amber-100 text-xs text-amber-800">
            <i className="ri-information-line mt-0.5" />
            <span>
              乙方已在供应商系统发起关键岗位变更，请甲方审批。当前在岗：{apply.currentName}（{apply.personType}）
            </span>
          </div>

          <FormViewBlock title="当前人员">
            <FormViewItem label="姓名" value={apply.currentName} />
            <FormViewItem label="人员类型" value={apply.personType} />
            <FormViewItem label="手机号" value={apply.currentPhone} />
            <FormViewItem label="身份证号" value={apply.currentIdCard} />
          </FormViewBlock>

          <FormViewBlock title="新任人员">
            <FormViewItem label="姓名" value={apply.newName} />
            <FormViewItem label="手机号" value={apply.newPhone} />
            <FormViewItem label="身份证号" value={apply.newIdCard} />
            <FormViewItem label="入场时间" value={apply.newEntryTime} />
            <FormViewItem label="变更原因" value={apply.changeReason} multiline fullWidth />
          </FormViewBlock>

          <AttachmentUploadSection
            majorType=""
            configs={configs}
            uploads={uploads}
            onChange={() => undefined}
            sectionRef={() => undefined}
            readonly
            sourceLabel="依据项目档案配置 · 施工成员管理 · 关键岗位变更"
          />

          <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
            <div className="flex items-center gap-2.5 px-5 py-3.5" style={{ borderBottom: '1px solid #e8edf3', backgroundColor: '#fafbfd' }}>
              <i className="ri-checkbox-circle-line text-emerald-500" />
              <h3 className="text-sm font-semibold text-steel-800">审批意见</h3>
            </div>
            <div className="p-5 space-y-4">
              <div className={formRow2Cls}>
                <FormField label="审批结果" required error={errors.decision}>
                  <select
                    value={decision}
                    onChange={(e) => {
                      setDecision(e.target.value as '通过' | '不通过' | '');
                      if (errors.decision) setErrors((p) => { const n = { ...p }; delete n.decision; return n; });
                    }}
                    className={formInputCls(errors.decision) + ' cursor-pointer'}
                  >
                    <option value="">请选择</option>
                    <option value="通过">通过</option>
                    <option value="不通过">不通过</option>
                  </select>
                </FormField>
              </div>
              <FormField label="审批原因" required error={errors.reason} topAlign fullWidth>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value);
                    if (errors.reason) setErrors((p) => { const n = { ...p }; delete n.reason; return n; });
                  }}
                  placeholder="请输入审批通过或不通过的原因"
                  className={formInputCls(errors.reason) + ' resize-none'}
                />
              </FormField>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 px-5 py-3 border-t border-steel-200">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer">
            取消
          </button>
          <button
            type="button"
            onClick={handleOk}
            className="px-4 py-2 text-sm text-white rounded-md cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
          >
            提交审批
          </button>
        </div>
      </div>
    </div>
  );
}
