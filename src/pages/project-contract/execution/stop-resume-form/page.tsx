import { useEffect, useMemo, useRef, useState } from 'react';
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
import { getStopResumeApplyAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import {
  getContractById,
  getStopResumeById,
  getStopResumeApplies,
} from '@/mocks/contractExecutionMocks';

const sections = [
  { key: 'basic', label: '基础信息' },
  { key: 'attach', label: '附件上传' },
];

function resolveApply(id: string | null, contractId: string) {
  if (!id) return null;
  const direct = getStopResumeById(id);
  if (direct) return direct;
  return getStopResumeApplies(contractId).find((a) => a.id === id) || null;
}

export default function StopResumeFormPage() {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();
  const contractId = urlParams.get('contractId') || '';
  const id = urlParams.get('id');

  const contract = getContractById(contractId);
  const existingApply = resolveApply(id, contractId);
  const isEdit = !!existingApply;

  const attachConfigs = useMemo(() => getStopResumeApplyAttachmentConfigs(), []);
  const attachRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [activeSection, setActiveSection] = useState('basic');

  const [formData, setFormData] = useState({
    applyNo: existingApply?.applyNo || '',
    type: existingApply?.type || '合同停工',
    status: existingApply?.status || '暂存',
    applicant: existingApply?.applicant || '当前用户',
    createDate: existingApply?.createDate || new Date().toISOString().slice(0, 10),
    createTime: existingApply?.createTime || new Date().toTimeString().slice(0, 8),
    reason: existingApply?.reason || '',
    description: existingApply?.description || '',
  });

  const [uploads, setUploads] = useState<AttachmentUploadMap>(() => {
    const map: AttachmentUploadMap = {};
    attachConfigs.forEach((cfg, idx) => {
      const names = existingApply?.attachments?.[cfg.id] || [];
      map[cfg.id] = names.map((name, i) => ({
        id: `${cfg.id}-${i}`,
        name,
        size: 160000 + idx * 10000 + i * 5000,
      }));
    });
    return map;
  });

  const [attachErrors, setAttachErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const scrollToSection = (key: string) => {
    setActiveSection(key);
    const el = sectionRefs.current[key];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.getAttribute('data-section') || '');
          }
        });
      },
      { rootMargin: '-80px 0px -70% 0px', threshold: 0 }
    );
    sections.forEach((s) => {
      const el = sectionRefs.current[s.key];
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const validateAttachments = () => {
    const errors: Record<string, string> = {};
    attachConfigs.forEach((cfg) => {
      if (cfg.required && !(uploads[cfg.id] || []).length) {
        errors[`attach_${cfg.id}`] = `请上传「${cfg.docName}」`;
      }
    });
    setAttachErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = (submit: boolean) => {
    if (!formData.type) {
      showToast('请选择申请类型');
      return;
    }
    if (!formData.reason.trim()) {
      showToast('请输入申请原因');
      return;
    }
    if (!formData.description.trim()) {
      showToast('请输入说明');
      return;
    }
    if (submit && !validateAttachments()) {
      showToast('请完善必填附件');
      scrollToSection('attach');
      return;
    }
    showToast(submit ? '已提交审核' : isEdit ? '修改保存成功' : '暂存成功');
  };

  const backPath = `/project-contract/execution/list?contractId=${contractId}`;
  const inputCls = formInputCls();
  const readOnlyCls = formInputCls(undefined, { readonly: true });
  const applyTimeDisplay = `${formData.createDate} ${formData.createTime.slice(0, 5)}`;

  return (
    <Layout>
      <div className="flex gap-5 pb-8">
        <div className="w-44 flex-shrink-0">
          <div className="sticky top-20 bg-white rounded-lg border border-steel-200 p-3">
            <div className="text-xs font-semibold text-steel-500 mb-2 tracking-wider">页面导航</div>
            <nav className="space-y-1">
              {sections.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => scrollToSection(s.key)}
                  className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors cursor-pointer ${
                    activeSection === s.key
                      ? 'bg-emerald-50 text-emerald-700 font-medium'
                      : 'text-steel-600 hover:bg-slate-50'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="flex-1 min-w-0 bg-white rounded-lg border border-steel-200 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-steel-100">
            <h1 className="text-base font-semibold text-steel-900">
              {isEdit ? '修改停复工申请' : '新增停复工申请'}
            </h1>
            <button
              type="button"
              onClick={() => navigate(backPath)}
              className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
            >
              <i className="ri-arrow-left-line" />
              返回列表
            </button>
          </div>

          <div className="p-5 space-y-5">
            <div
              ref={(el) => {
                sectionRefs.current.basic = el;
              }}
              data-section="basic"
            >
              <FormSection title="基础信息" icon="ri-file-edit-line">
                <div className={formRow2Cls}>
                  <FormField label="申请单号">
                    <input
                      type="text"
                      value={formData.applyNo || '保存后自动生成'}
                      disabled
                      className={readOnlyCls}
                    />
                  </FormField>
                  <FormField label="立项号">
                    <input
                      type="text"
                      value={contract?.approvalNo || existingApply?.approvalNo || ''}
                      disabled
                      className={readOnlyCls}
                    />
                  </FormField>
                  <FormField label="合同编号">
                    <input
                      type="text"
                      value={contract?.contractNo || existingApply?.contractNo || ''}
                      disabled
                      className={readOnlyCls}
                    />
                  </FormField>
                  <FormField label="合同名称" fullWidth>
                    <input
                      type="text"
                      value={contract?.contractName || existingApply?.contractName || ''}
                      disabled
                      className={readOnlyCls}
                    />
                  </FormField>
                  <FormField label="申请类型" required>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className={inputCls}
                    >
                      <option value="合同停工">合同停工</option>
                      <option value="合同复工">合同复工</option>
                    </select>
                  </FormField>
                  <FormField label="申请人">
                    <input type="text" value={formData.applicant} disabled className={readOnlyCls} />
                  </FormField>
                  <FormField label="申请时间">
                    <input type="text" value={applyTimeDisplay} disabled className={readOnlyCls} />
                  </FormField>
                  <FormField label="审核状态">
                    <input type="text" value={formData.status} disabled className={readOnlyCls} />
                  </FormField>
                  <FormField label="申请原因" required topAlign fullWidth>
                    <textarea
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      rows={3}
                      className={inputCls}
                      placeholder="请输入申请原因"
                      maxLength={500}
                    />
                  </FormField>
                  <FormField label="说明" required topAlign fullWidth>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                      className={inputCls}
                      placeholder="请输入说明"
                      maxLength={500}
                    />
                  </FormField>
                </div>
              </FormSection>
            </div>

            <div
              ref={(el) => {
                sectionRefs.current.attach = el;
              }}
              data-section="attach"
            >
              <AttachmentUploadSection
                majorType="施工"
                uploads={uploads}
                onChange={setUploads}
                errors={attachErrors}
                sectionRef={(el) => {
                  attachRef.current = el;
                }}
                configs={attachConfigs}
                sourceLabel="依据项目档案配置 · 合同执行管理 · 停复工申请"
              />
            </div>

            <div className="flex items-center justify-center gap-3 pt-2 border-t border-steel-100">
              <button
                type="button"
                onClick={() => handleSave(false)}
                className="px-6 py-2 text-sm text-white rounded-md cursor-pointer inline-flex items-center gap-1 whitespace-nowrap bg-emerald-600 hover:bg-emerald-700"
              >
                <i className="ri-save-line" />
                保存
              </button>
              <button
                type="button"
                onClick={() => handleSave(true)}
                className="px-6 py-2 text-sm text-white rounded-md cursor-pointer inline-flex items-center gap-1 whitespace-nowrap bg-blue-600 hover:bg-blue-700"
              >
                <i className="ri-send-plane-line" />
                提交审核
              </button>
              <button
                type="button"
                onClick={() => navigate(backPath)}
                className="px-6 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
              >
                <i className="ri-close-line" />
                取消
              </button>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </Layout>
  );
}
