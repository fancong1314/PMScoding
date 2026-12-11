import { useMemo, useRef, useState } from 'react';
import {
  FormSection,
  FormField,
  formRow2Cls,
  formInputCls,
} from '@/components/feature/FormLayout';
import AttachmentUploadSection, {
  type AttachmentUploadMap,
} from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import type { AttachmentConfig } from '@/mocks/archiveConfigMocks';
import {
  addProgressReport,
  updateProgressReport,
  progressStatusMap,
  type ProgressStatus,
  type ReportRecord,
  type WBSTask,
} from '@/mocks/contractProgressMocks';

const REPORT_ATTACHMENT_CONFIGS: AttachmentConfig[] = [
  {
    id: 'cp-progress-photo',
    nodeId: 'contract-progress-report',
    docName: '现场检查照片',
    type: '图片',
    versionManaged: false,
    required: true,
    fileFormats: ['图片(jpg/png/bmp)'],
    fileSize: 20,
    fileSizeUnit: 'MB',
    fileCount: 5,
    archived: true,
    remark: '请上传现场检查实景照片，便于双方核对进度。',
    templateFile: '',
    enabled: true,
  },
  {
    id: 'cp-progress-record',
    nodeId: 'contract-progress-report',
    docName: '检查记录表',
    type: '文档',
    versionManaged: false,
    required: false,
    fileFormats: ['PDF', 'Word(doc/docx)', 'Excel(xls/xlsx)'],
    fileSize: 20,
    fileSizeUnit: 'MB',
    fileCount: 3,
    archived: true,
    remark: '可选上传检查记录、签字确认单等。',
    templateFile: '检查记录表模板.docx',
    enabled: true,
  },
];

interface ProgressReportModalProps {
  contractId: string;
  task: WBSTask;
  /** 传入则为修改模式 */
  editRecord?: ReportRecord;
  onClose: () => void;
  onSubmitted: () => void;
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function buildInitialUploads(record?: ReportRecord): AttachmentUploadMap {
  if (!record || record.attachments.length === 0) return {};
  const photos = record.attachments.filter((n) => /\.(png|jpe?g|gif|webp|bmp)$/i.test(n));
  const docs = record.attachments.filter((n) => !/\.(png|jpe?g|gif|webp|bmp)$/i.test(n));
  const map: AttachmentUploadMap = {};
  if (photos.length > 0) {
    map['cp-progress-photo'] = photos.map((name, i) => ({
      id: `exist-photo-${i}`,
      name,
      size: 1024 * 200,
    }));
  }
  if (docs.length > 0) {
    map['cp-progress-record'] = docs.map((name, i) => ({
      id: `exist-doc-${i}`,
      name,
      size: 1024 * 300,
    }));
  } else if (photos.length === 0 && record.attachments.length > 0) {
    map['cp-progress-photo'] = record.attachments.map((name, i) => ({
      id: `exist-att-${i}`,
      name,
      size: 1024 * 200,
    }));
  }
  return map;
}

export default function ProgressReportModal({
  contractId,
  task,
  editRecord,
  onClose,
  onSubmitted,
}: ProgressReportModalProps) {
  const isEdit = !!editRecord;
  const attachRef = useRef<HTMLDivElement | null>(null);
  const [reporter, setReporter] = useState(editRecord?.reporter || '王主管');
  const [reportTime, setReportTime] = useState(
    editRecord?.reportTime?.slice(0, 10) || todayStr(),
  );
  const [actualStart, setActualStart] = useState(
    editRecord?.actualStart || task.actualStartDate || task.planStartDate,
  );
  const [actualEnd, setActualEnd] = useState(
    editRecord?.actualEnd || task.actualEndDate || '',
  );
  const [progressStatus, setProgressStatus] = useState<ProgressStatus>(
    editRecord?.progressStatus || 'normal',
  );
  const [actualManpower, setActualManpower] = useState(
    String(editRecord?.actualManpower ?? (task.planManpower || 8)),
  );
  const [afterProgress, setAfterProgress] = useState(
    String(
      editRecord?.afterProgress ?? Math.min(100, task.actualProgress + 10),
    ),
  );
  const [progressDesc, setProgressDesc] = useState(editRecord?.progressDesc || '');
  const [uploads, setUploads] = useState<AttachmentUploadMap>(() =>
    buildInitialUploads(editRecord),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const attachConfigs = useMemo(() => REPORT_ATTACHMENT_CONFIGS, []);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!reporter.trim()) next.reporter = '请输入检查人';
    if (!reportTime) next.reportTime = '请选择检查时间';
    if (!actualStart) next.actualStart = '请选择实际开始时间';
    if (!progressStatus) next.progressStatus = '请选择进度状态';
    const manpower = Number(actualManpower);
    if (!actualManpower || Number.isNaN(manpower) || manpower < 0) {
      next.actualManpower = '请输入实际投入人数';
    }
    const ratio = Number(afterProgress);
    if (afterProgress === '' || Number.isNaN(ratio) || ratio < 0 || ratio > 100) {
      next.afterProgress = '请输入 0～100 的进度比例';
    }
    if (!progressDesc.trim()) next.progressDesc = '请输入进度说明';

    for (const cfg of attachConfigs) {
      if (cfg.required && (uploads[cfg.id]?.length ?? 0) === 0) {
        next[cfg.id] = `请上传「${cfg.docName}」`;
      }
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const attachErr = Object.keys(next).some((k) => attachConfigs.some((c) => c.id === k));
      if (attachErr) {
        attachRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return false;
    }
    return true;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const attachmentNames = attachConfigs.flatMap((cfg) =>
      (uploads[cfg.id] || []).map((f) => f.name),
    );
    const payload = {
      taskId: task.id,
      contractId,
      reporter: reporter.trim(),
      reportTime,
      actualStart,
      actualEnd: actualEnd || null,
      progressStatus,
      actualManpower: Number(actualManpower),
      afterProgress: Number(afterProgress),
      progressDesc: progressDesc.trim(),
      attachments: attachmentNames,
    };

    const record = isEdit && editRecord
      ? updateProgressReport({ ...payload, recordId: editRecord.id })
      : addProgressReport(payload);

    if (!record) {
      alert(isEdit ? '修改失败：仅实施主管部门可修改汇报记录' : '汇报失败，请稍后重试');
      return;
    }
    onSubmitted();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="bg-white rounded-lg shadow-lg w-[820px] max-w-[95vw] max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-5 py-3.5 flex-shrink-0"
          style={{ borderBottom: '1px solid #e8edf3' }}
        >
          <div>
            <h3 className="text-sm font-semibold text-steel-800">
              {isEdit ? '修改进度汇报' : '进度汇报'}
            </h3>
            <p className="text-xs text-steel-400 mt-0.5">任务：{task.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center text-steel-400 hover:text-steel-600 cursor-pointer"
          >
            <i className="ri-close-line" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <FormSection
            title="汇报信息"
            icon="ri-clipboard-line"
            subtitle={isEdit ? '实施主管部门修改检查人汇报内容' : '检查人填写抽查结果'}
          >
            <div className={formRow2Cls}>
              <FormField label="检查人" required error={errors.reporter}>
                <input
                  value={reporter}
                  onChange={(e) => setReporter(e.target.value)}
                  className={formInputCls(errors.reporter)}
                  placeholder="请输入检查人"
                />
              </FormField>
              <FormField label="检查时间" required error={errors.reportTime}>
                <input
                  type="date"
                  value={reportTime}
                  onChange={(e) => setReportTime(e.target.value)}
                  className={formInputCls(errors.reportTime)}
                />
              </FormField>
              <FormField label="实际开始时间" required error={errors.actualStart}>
                <input
                  type="date"
                  value={actualStart}
                  onChange={(e) => setActualStart(e.target.value)}
                  className={formInputCls(errors.actualStart)}
                />
              </FormField>
              <FormField label="实际结束时间" error={errors.actualEnd}>
                <input
                  type="date"
                  value={actualEnd}
                  onChange={(e) => setActualEnd(e.target.value)}
                  className={formInputCls(errors.actualEnd)}
                />
              </FormField>
              <FormField label="进度状态" required error={errors.progressStatus}>
                <select
                  value={progressStatus}
                  onChange={(e) => setProgressStatus(e.target.value as ProgressStatus)}
                  className={formInputCls(errors.progressStatus)}
                >
                  {(Object.keys(progressStatusMap) as ProgressStatus[]).map((k) => (
                    <option key={k} value={k}>
                      {progressStatusMap[k].label}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="实际投入人数" required error={errors.actualManpower}>
                <input
                  type="number"
                  min={0}
                  value={actualManpower}
                  onChange={(e) => setActualManpower(e.target.value)}
                  className={formInputCls(errors.actualManpower)}
                  placeholder="请输入人数"
                />
              </FormField>
              <FormField label="进度比例" required error={errors.afterProgress}>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={afterProgress}
                    onChange={(e) => setAfterProgress(e.target.value)}
                    className={formInputCls(errors.afterProgress)}
                    placeholder="0～100"
                  />
                  <span className="text-sm text-steel-500">%</span>
                </div>
              </FormField>
            </div>
            <FormField label="进度说明" required error={errors.progressDesc} fullWidth topAlign>
              <textarea
                value={progressDesc}
                onChange={(e) => setProgressDesc(e.target.value)}
                rows={3}
                className={`${formInputCls(errors.progressDesc)} resize-none`}
                placeholder="请描述现场进度情况"
              />
              <p className="text-xs text-steel-400 mt-1">进度状态、进度比例均由检查人手动填写</p>
            </FormField>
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
            sourceLabel="合同进度管理 · 进度汇报所需附件"
          />
        </div>

        <div
          className="px-5 py-3.5 flex justify-end gap-2 flex-shrink-0 bg-slate-50/80"
          style={{ borderTop: '1px solid #e8edf3' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm border border-steel-200 rounded-md text-steel-600 hover:bg-white cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2 text-sm text-white rounded-md cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
          >
            {isEdit ? '保存修改' : '提交汇报'}
          </button>
        </div>
      </div>
    </div>
  );
}
