import { useEffect, useMemo, useRef, useState } from 'react';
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
import { getBreachAssessmentCreateAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import {
  formatAssessmentAmount,
  type ContractAssessmentAgreement,
} from '@/mocks/assessmentItemMocks';
import {
  breachAssessmentTypes,
  upsertBreachAssessment,
  type BreachAssessment,
  type BreachAssessmentItemRef,
  type BreachAssessmentType,
} from '@/mocks/contractBreachMocks';
import {
  buildContractFullName,
  formatCurrency,
  type ContractDocument,
} from '@/mocks/contractDocumentMocks';
import AssessmentItemsTable from './AssessmentItemsTable';

interface Props {
  open: boolean;
  contract: ContractDocument;
  onClose: () => void;
  onSaved: () => void;
}

function todayStr() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function nowStr() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${todayStr()} ${p(d.getHours())}:${p(d.getMinutes())}:00`;
}

function sumAssessmentAmount(items: BreachAssessmentItemRef[]) {
  const sum = items.reduce((s, it) => s + (Number(it.amountYuan) || 0), 0);
  return items.length ? Math.round(sum * 100) / 100 : 0;
}

function deriveAssessmentType(items: BreachAssessmentItemRef[]): BreachAssessmentType {
  const first = items[0]?.assessmentType;
  if (first && (breachAssessmentTypes as string[]).includes(first)) {
    return first as BreachAssessmentType;
  }
  return '管理';
}

export default function BreachAddModal({ open, contract, onClose, onSaved }: Props) {
  const attachConfigs = useMemo(() => getBreachAssessmentCreateAttachmentConfigs(), []);
  const attachRef = useRef<HTMLDivElement | null>(null);

  const [assessDate, setAssessDate] = useState(todayStr());
  const [assessmentType, setAssessmentType] = useState<BreachAssessmentType>('管理');
  const [assessmentItems, setAssessmentItems] = useState<BreachAssessmentItemRef[]>([]);
  const [amount, setAmount] = useState('');
  const [payDeadline, setPayDeadline] = useState('');
  const [reason, setReason] = useState('');
  const [assessor, setAssessor] = useState('张明远');
  const [assessDept, setAssessDept] = useState('工程管理部');
  const [uploads, setUploads] = useState<AttachmentUploadMap>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState('');
  const [showAssessmentPick, setShowAssessmentPick] = useState(false);

  const fullName = buildContractFullName(contract.projectName, contract.contractNameSuffix) || contract.contractName;
  const initiator = '王小明';
  const initiateTime = nowStr();

  useEffect(() => {
    if (!open) return;
    setAssessDate(todayStr());
    setAssessmentType('管理');
    setAssessmentItems([]);
    setAmount('');
    setPayDeadline('');
    setReason('');
    setAssessor('张明远');
    setAssessDept('工程管理部');
    setUploads({});
    setErrors({});
    setShowAssessmentPick(false);
  }, [open, contract.id]);

  if (!open) return null;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const applyAssessmentItems = (rows: ContractAssessmentAgreement[]) => {
    const next: BreachAssessmentItemRef[] = rows.map((r) => ({
      id: r.id,
      code: r.code,
      shortName: r.shortName,
      assessmentType: r.assessmentType,
      amountYuan: Number(r.amountYuan) || 0,
    }));
    const sum = sumAssessmentAmount(next);
    setAssessmentItems(next);
    setAmount(next.length ? String(sum) : '');
    setAssessmentType(deriveAssessmentType(next));
    setShowAssessmentPick(false);
    setErrors((e) => {
      const n = { ...e };
      delete n.assessmentItems;
      delete n.amount;
      delete n.assessmentType;
      return n;
    });
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!assessDate) next.assessDate = '请选择考核日期';
    if (assessmentItems.length === 0) next.assessmentItems = '请从考核库中选择考核事项';
    if (!assessmentType) next.assessmentType = '请选择考核类型';
    if (!amount.trim()) next.amount = '请选择考核事项以自动带入考核金额';
    else if (!/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
      next.amount = '考核金额须为正数';
    }
    if (!payDeadline) next.payDeadline = '请选择考核款缴纳截至时间';
    if (!reason.trim()) next.reason = '请填写考核原因';
    else if (reason.trim().length > 500) next.reason = '考核原因最多500字';
    if (!assessor.trim()) next.assessor = '请填写考核人';
    if (!assessDept.trim()) next.assessDept = '请填写考核部门';
    attachConfigs.forEach((c) => {
      if (c.required && !(uploads[c.id]?.length)) next[c.id] = `请上传「${c.docName}」`;
    });
    setErrors(next);
    if (Object.keys(next).some((k) => attachConfigs.some((c) => c.id === k))) {
      attachRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return Object.keys(next).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      showToast('请完善必填项后再提交');
      return;
    }
    const files = Object.values(uploads).flat();
    const record: BreachAssessment = {
      id: `ba-${Date.now().toString(36)}`,
      contractId: contract.id,
      contractNo: contract.contractNo,
      contractName: fullName,
      assessmentType,
      source: assessmentType,
      assessor: assessor.trim(),
      assessDept: assessDept.trim(),
      assessDate,
      assessTime: `${assessDate} ${new Date().toTimeString().slice(0, 8)}`,
      reason: reason.trim(),
      amountYuan: Number(amount),
      assessmentItems,
      payDeadline,
      paymentStatus: '未缴纳',
      detail: '',
      attachments: files.map((f) => f.name),
      initiator,
      initiateTime,
    };
    upsertBreachAssessment(record);
    showToast('考核已新增');
    setTimeout(() => {
      onSaved();
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-start justify-center p-4 overflow-y-auto">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-4xl my-6 border border-steel-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-steel-200">
          <div>
            <h2 className="text-base font-semibold text-steel-900">新增考核</h2>
            <p className="text-xs text-steel-400 mt-0.5 truncate">{fullName}（{contract.contractNo}）</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100 cursor-pointer text-steel-500"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <FormSection title="合同与项目信息" icon="ri-file-list-3-line">
            <div className={formRow2Cls}>
              <FormViewItem label="合同名称" value={fullName} fullWidth />
              <FormViewItem label="合同号" value={contract.contractNo} />
              <FormViewItem label="立项号" value={contract.approvalNo || '—'} />
              <FormViewItem label="项目名称" value={contract.projectName || '—'} />
              <FormViewItem label="合同类型" value={contract.businessType || '—'} />
              <FormViewItem
                label="合同签订金额"
                value={`${formatCurrency(contract.contractAmount)} 元`}
              />
              <FormViewItem label="发起人" value={initiator} />
              <FormViewItem label="发起时间" value={initiateTime} />
            </div>
          </FormSection>

          <FormSection title="合同供应商信息" icon="ri-building-line">
            <div className={formRow2Cls}>
              <FormViewItem
                label="供应商名称"
                value={`${contract.contractorName || ''}${contract.contractorNo || ''}`.trim() || '—'}
                fullWidth
              />
            </div>
          </FormSection>

          <FormSection
            title="考核信息"
            icon="ri-edit-box-line"
            subtitle="须从考核事项库选择事项；考核金额按所选事项自动合计"
          >
            <div className={formRow2Cls}>
              <FormField label="考核日期" required error={errors.assessDate}>
                <input
                  type="date"
                  value={assessDate}
                  onChange={(e) => setAssessDate(e.target.value)}
                  className={formInputCls(errors.assessDate)}
                />
              </FormField>
              <FormField label="考核类型" required error={errors.assessmentType}>
                <select
                  value={assessmentType}
                  onChange={(e) => setAssessmentType(e.target.value as BreachAssessmentType)}
                  className={formInputCls(errors.assessmentType) + ' cursor-pointer'}
                >
                  {breachAssessmentTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </FormField>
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
                    <AssessmentItemsTable items={assessmentItems} />
                  )}
                </div>
              </FormField>
              <FormField label="考核金额(元)" required error={errors.amount}>
                <input
                  type="text"
                  readOnly
                  value={amount ? formatAssessmentAmount(Number(amount)) : ''}
                  placeholder="选择考核事项后自动合计"
                  className={formInputCls(errors.amount, { readonly: true })}
                />
              </FormField>
              <FormField label="考核款缴纳截至时间" required error={errors.payDeadline}>
                <input
                  type="date"
                  value={payDeadline}
                  onChange={(e) => setPayDeadline(e.target.value)}
                  className={formInputCls(errors.payDeadline)}
                />
              </FormField>
              <FormField label="考核人" required error={errors.assessor}>
                <input
                  value={assessor}
                  onChange={(e) => setAssessor(e.target.value)}
                  className={formInputCls(errors.assessor)}
                  placeholder="请输入考核人"
                />
              </FormField>
              <FormField label="考核部门" required error={errors.assessDept}>
                <input
                  value={assessDept}
                  onChange={(e) => setAssessDept(e.target.value)}
                  className={formInputCls(errors.assessDept)}
                  placeholder="请输入考核部门"
                />
              </FormField>
              <FormField label="考核原因" required topAlign fullWidth error={errors.reason}>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className={`${formInputCls(errors.reason)} resize-none`}
                  placeholder="请输入考核原因"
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
            sourceLabel="依据项目档案配置 · 参建方管理 · 违约考核新增"
          />
        </div>

        <div className="px-5 py-3.5 border-t border-steel-200 flex justify-end gap-2 bg-slate-50/80">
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
            style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
          >
            提交
          </button>
        </div>
      </div>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[120] px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}

      <AssessmentSelectModal
        open={showAssessmentPick}
        contractType={contract.businessType || ''}
        selected={assessmentItems as ContractAssessmentAgreement[]}
        onClose={() => setShowAssessmentPick(false)}
        onConfirm={applyAssessmentItems}
      />
    </div>
  );
}
