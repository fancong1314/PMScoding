import { useEffect, useMemo, useRef, useState } from 'react';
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
import { getProjectCompletionApplyAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import {
  formatAmountYuan,
  nowApplyTime,
  type ProjectCompletionApplication,
  type ProjectCompletionItem,
} from '@/mocks/projectCompletionMocks';

export type CompletionModalMode = 'create' | 'edit' | 'view';

interface Props {
  open: boolean;
  mode: CompletionModalMode;
  project: ProjectCompletionItem | null;
  application: ProjectCompletionApplication | null;
  onClose: () => void;
  onSubmit: (data: {
    completeDate: string;
    completeDesc: string;
    remark: string;
    attachments: Record<string, string[]>;
    applicant: string;
    applyTime: string;
  }) => void;
  onEdit?: () => void;
}

function namesToUploads(map: Record<string, string[]> | undefined): AttachmentUploadMap {
  const next: AttachmentUploadMap = {};
  if (!map) return next;
  Object.entries(map).forEach(([cfgId, names]) => {
    next[cfgId] = (names || []).map((name, i) => ({
      id: `${cfgId}-${i}-${name}`,
      name,
      size: 1024 * 200,
    }));
  });
  return next;
}

export default function CompletionApplyModal({
  open,
  mode,
  project,
  application,
  onClose,
  onSubmit,
  onEdit,
}: Props) {
  const attachConfigs = useMemo(() => getProjectCompletionApplyAttachmentConfigs(), []);
  const attachRef = useRef<HTMLDivElement | null>(null);

  const [completeDate, setCompleteDate] = useState('');
  const [completeDesc, setCompleteDesc] = useState('');
  const [remark, setRemark] = useState('');
  const [applicant, setApplicant] = useState('小明');
  const [applyTime, setApplyTime] = useState('');
  const [uploads, setUploads] = useState<AttachmentUploadMap>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open || !project) return;
    const isCreate = mode === 'create';
    setCompleteDate(isCreate ? '' : application?.completeDate || project.projectCompleteDate || '');
    setCompleteDesc(isCreate ? '' : application?.completeDesc || '');
    setRemark(isCreate ? '' : application?.remark || '');
    setApplicant(application?.applicant || project.managerName || '小明');
    setApplyTime(isCreate ? nowApplyTime() : application?.applyTime || nowApplyTime());
    setUploads(isCreate ? {} : namesToUploads(application?.attachments));
    setErrors({});
  }, [open, mode, project, application]);

  if (!open || !project) return null;

  const isView = mode === 'view';
  const title = mode === 'create' ? '竣工申请' : mode === 'edit' ? '修改竣工申请' : '竣工申请详情';

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!completeDate) errs.completeDate = '请选择竣工时间';
    if (!completeDesc.trim()) errs.completeDesc = '请输入竣工说明';
    else if (completeDesc.length > 200) errs.completeDesc = '竣工说明最多200字';
    if (remark.length > 200) errs.remark = '备注最多200字';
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
    const attachments: Record<string, string[]> = {};
    attachConfigs.forEach((cfg) => {
      attachments[cfg.id] = (uploads[cfg.id] || []).map((f) => f.name);
    });
    onSubmit({
      completeDate,
      completeDesc: completeDesc.trim(),
      remark: remark.trim(),
      attachments,
      applicant,
      applyTime: applyTime || nowApplyTime(),
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 overflow-y-auto">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-[920px] my-6 overflow-hidden">
        <div className="px-6 py-4 border-b border-steel-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-steel-800">{title}</h3>
            <p className="text-xs text-steel-400 mt-0.5">项目交竣工申请信息填报与附件上传</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 cursor-pointer"
          >
            <i className="ri-close-line text-lg text-steel-500" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4 max-h-[78vh] overflow-y-auto">
          <FormViewBlock title="基本信息">
            <FormViewItem label="项目名称" value={project.projectName} />
            <FormViewItem label="立项号" value={project.approvalNo} />
            <FormViewItem label="项目实际金额" value={`${formatAmountYuan(project.actualAmountYuan)} 元`} />
            <FormViewItem label="项目类型" value={project.projectType} />
            <FormViewItem label="实施主管部门" value={project.implementDept} />
            <FormViewItem label="申请人" value={applicant} />
            <FormViewItem label="申请时间" value={applyTime || '—'} />
          </FormViewBlock>

          <FormSection title="竣工信息" subtitle="请填写竣工时间与说明">
            <div className={formRow2Cls}>
              <FormField label="竣工时间" required error={errors.completeDate}>
                <input
                  type="date"
                  disabled={isView}
                  value={completeDate}
                  onChange={(e) => setCompleteDate(e.target.value)}
                  className={formInputCls(errors.completeDate)}
                />
              </FormField>
              <div />
              <FormField label="竣工说明" required error={errors.completeDesc} topAlign fullWidth>
                <textarea
                  disabled={isView}
                  value={completeDesc}
                  onChange={(e) => setCompleteDesc(e.target.value)}
                  rows={3}
                  maxLength={200}
                  className={`${formInputCls(errors.completeDesc)} resize-none`}
                  placeholder="请输入，200字以内"
                />
                <p className="text-xs text-steel-400 text-right mt-1">{completeDesc.length}/200</p>
              </FormField>
              <FormField label="备注" error={errors.remark} topAlign fullWidth>
                <textarea
                  disabled={isView}
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  rows={3}
                  maxLength={200}
                  className={`${formInputCls(errors.remark)} resize-none`}
                  placeholder="请输入，200字以内"
                />
                <p className="text-xs text-steel-400 text-right mt-1">{remark.length}/200</p>
              </FormField>
            </div>
          </FormSection>

          <AttachmentUploadSection
            majorType="技改"
            uploads={uploads}
            onChange={setUploads}
            errors={errors}
            sectionRef={(el) => {
              attachRef.current = el;
            }}
            configs={attachConfigs}
            sourceLabel="依据项目档案配置 · 项目执行管理 · 项目竣工申请"
            readonly={isView}
          />
        </div>

        <div className="px-6 py-4 border-t border-steel-200 flex justify-end gap-3 bg-slate-50/80">
          {isView ? (
            <>
              {onEdit && (
                <button
                  type="button"
                  onClick={onEdit}
                  className="px-4 py-2 text-sm text-white rounded-md cursor-pointer"
                  style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
                >
                  修改
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-white cursor-pointer"
              >
                关闭
              </button>
            </>
          ) : (
            <>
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
                className="px-4 py-2 text-sm text-white rounded-md cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
              >
                提交
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
