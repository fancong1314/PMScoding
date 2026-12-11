import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ASSESSMENT_AMOUNT_TIP,
  QUALITY_ASSESSMENT_AMOUNT_TIP,
  ISSUE_CREATE_ATTACHMENT_CONFIGS,
  contracts,
  formatPartyDisplay,
  safetyIssueTypes,
  qualityIssueTypes,
  standardsContent,
  type Issue,
  type IssueAssessmentItemRef,
} from '@/mocks/qualitySafetyMocks';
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
import AssessmentSelectModal from '@/pages/project-contract/document/components/AssessmentSelectModal';
import {
  assessmentTypeStyle,
  formatAssessmentAmount,
  type ContractAssessmentAgreement,
} from '@/mocks/assessmentItemMocks';

interface IssueModalProps {
  open: boolean;
  mode: 'create' | 'edit' | 'view';
  issue: Issue | null;
  contractName: string;
  contractNo: string;
  issueCategory: 'quality' | 'safety';
  onClose: () => void;
  onSubmit: (data: Record<string, unknown>) => void;
}

function nowLocalDatetime() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function IssueModal({
  open,
  mode,
  issue,
  contractName,
  contractNo,
  issueCategory,
  onClose,
  onSubmit,
}: IssueModalProps) {
  const isSafety = issueCategory === 'safety';
  const typeOptions = isSafety ? safetyIssueTypes : qualityIssueTypes;
  const attachConfigs = ISSUE_CREATE_ATTACHMENT_CONFIGS as AttachmentConfig[];
  const contractMeta = useMemo(() => {
    const byNo = contracts.find((c) => c.contractNo === contractNo);
    if (byNo) return byNo;
    if (issue?.contractId) return contracts.find((c) => c.id === issue.contractId);
    return undefined;
  }, [contractNo, issue]);
  const supplierDisplay = formatPartyDisplay(
    issue?.constructionUnit || contractMeta?.constructionUnit || '',
    issue?.constructionUnitNo || contractMeta?.constructionUnitNo || '',
  );
  const supervisorDisplay = formatPartyDisplay(
    issue?.supervisorUnit || contractMeta?.supervisorUnit || '',
    issue?.supervisorUnitNo || contractMeta?.supervisorUnitNo || '',
  );
  const attachRef = useRef<HTMLDivElement | null>(null);

  const defaultChecker = issue?.checker || issue?.initiator || '管理员';
  const [issueType, setIssueType] = useState(issue?.issueType || '');
  const [checker, setChecker] = useState(defaultChecker);
  const [checkTime, setCheckTime] = useState(issue?.checkTime || nowLocalDatetime());
  const [discoverDate, setDiscoverDate] = useState(issue?.discoverDate || '');
  const [issueLevel, setIssueLevel] = useState(issue?.issueLevel || '');
  const [description, setDescription] = useState(issue?.description || '');
  const [suggestedMeasures, setSuggestedMeasures] = useState(issue?.suggestedMeasures || '');
  const [deadline, setDeadline] = useState(issue?.deadline || '');
  const [needAssessment, setNeedAssessment] = useState(issue?.needAssessment ?? false);
  const [assessmentItems, setAssessmentItems] = useState<IssueAssessmentItemRef[]>(
    () => issue?.assessmentItems || [],
  );
  const [assessmentAmount, setAssessmentAmount] = useState(
    issue?.assessmentAmount ? String(issue.assessmentAmount) : '',
  );
  const [assessmentReason, setAssessmentReason] = useState(issue?.assessmentReason || '');
  const [assessmentPayDeadline, setAssessmentPayDeadline] = useState(issue?.assessmentPayDeadline || '');
  const [uploads, setUploads] = useState<AttachmentUploadMap>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [standardsOpen, setStandardsOpen] = useState(false);
  const [showAssessmentPick, setShowAssessmentPick] = useState(false);

  useEffect(() => {
    if (!open) return;
    setIssueType(issue?.issueType || '');
    setChecker(issue?.checker || issue?.initiator || '管理员');
    setCheckTime(issue?.checkTime || nowLocalDatetime());
    setDiscoverDate(issue?.discoverDate || '');
    setIssueLevel(issue?.issueLevel || '');
    setDescription(issue?.description || '');
    setSuggestedMeasures(issue?.suggestedMeasures || '');
    setDeadline(issue?.deadline || '');
    setNeedAssessment(issue?.needAssessment ?? false);
    const items = issue?.assessmentItems || [];
    setAssessmentItems(items);
    const sum = items.reduce((s, it) => s + (Number(it.amountYuan) || 0), 0);
    setAssessmentAmount(
      items.length
        ? String(Math.round(sum * 100) / 100)
        : issue?.assessmentAmount
          ? String(issue.assessmentAmount)
          : '',
    );
    setAssessmentReason(issue?.assessmentReason || '');
    setAssessmentPayDeadline(issue?.assessmentPayDeadline || '');
    setUploads({});
    setErrors({});
    setShowAssessmentPick(false);
  }, [open, issue]);

  const applyAssessmentItems = (rows: ContractAssessmentAgreement[]) => {
    const next: IssueAssessmentItemRef[] = rows.map((r) => ({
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

  if (!open) return null;

  const isView = mode === 'view';
  const catLabel = isSafety ? '安全' : '质量';
  const title = mode === 'create' ? `新增${catLabel}问题` : isView ? '问题详情' : '修改问题';

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!issueType.trim()) errs.issueType = '请选择问题类型';
    if (!checker.trim()) errs.checker = '请填写检查人';
    if (!checkTime) errs.checkTime = '请选择检查时间';
    if (!discoverDate) errs.discoverDate = '请选择问题发现时间';
    if (discoverDate && new Date(discoverDate) > new Date()) errs.discoverDate = '问题发现时间不得晚于当前日期';
    if (!issueLevel) errs.issueLevel = '请选择问题等级';
    if (!description.trim()) errs.description = '请输入问题内容';
    if (description.length > 2000) errs.description = '问题内容最多2000字符';
    if (!deadline) errs.deadline = '请选择整改完成期限';
    if (deadline && discoverDate && new Date(deadline) < new Date(discoverDate)) {
      errs.deadline = '整改完成期限不得早于问题发现时间';
    }
    if (needAssessment) {
      if (assessmentItems.length === 0) errs.assessmentItems = '请从考核事项库中选择考核事项';
      if (!assessmentAmount.trim() || Number(assessmentAmount) <= 0) {
        errs.assessmentAmount = '请选择考核事项以自动带入考核金额';
      }
      if (!assessmentReason.trim()) errs.assessmentReason = '请输入考核原因';
      else if (assessmentReason.length > 500) errs.assessmentReason = '考核原因最多500字符';
      if (!assessmentPayDeadline) errs.assessmentPayDeadline = '请选择考核款缴纳截至时间';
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
    const ownerAttachments = Object.values(uploads)
      .flat()
      .map((f) => f.name);
    onSubmit({
      issueType,
      checker: checker.trim(),
      checkTime,
      discoverDate,
      issueLevel,
      description,
      suggestedMeasures: suggestedMeasures.trim(),
      deadline,
      needAssessment,
      assessmentItems: needAssessment ? assessmentItems : [],
      assessmentAmount: needAssessment ? Number(assessmentAmount) : 0,
      assessmentReason: needAssessment ? assessmentReason.trim() : '',
      assessmentPayDeadline: needAssessment ? assessmentPayDeadline : '',
      assessmentPaymentStatus: needAssessment
        ? issue?.assessmentPaymentStatus || '未缴纳'
        : '',
      attachments: ownerAttachments,
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 overflow-y-auto">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-[820px] my-6 overflow-hidden">
        <div className="px-6 py-4 border-b border-steel-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-steel-800">{title}</h3>
            <p className="text-xs text-steel-400 mt-0.5">
              {contractName}（{contractNo}）
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center text-steel-400 hover:text-steel-600 cursor-pointer"
          >
            <i className="ri-close-line" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <FormSection title="基本信息" icon="ri-file-info-line">
            <div className={formRow2Cls}>
              <FormField label="合同名称" fullWidth>
                <input value={contractName} readOnly className={formInputCls(undefined, { readonly: true })} />
              </FormField>
              <FormField label="合同编号">
                <input value={contractNo} readOnly className={formInputCls(undefined, { readonly: true })} />
              </FormField>
              <FormField label="发起人">
                <input value={issue?.initiator || '管理员'} readOnly className={formInputCls(undefined, { readonly: true })} />
              </FormField>
              <FormField label="合同供应商">
                <input value={supplierDisplay} readOnly className={formInputCls(undefined, { readonly: true })} />
              </FormField>
              <FormField label="监理单位">
                <input value={supervisorDisplay} readOnly className={formInputCls(undefined, { readonly: true })} />
              </FormField>
            </div>
          </FormSection>

          <FormSection title="问题信息" icon="ri-error-warning-line" iconColor="text-amber-500">
            <div className={formRow2Cls}>
              <FormField label="问题类型" required error={errors.issueType}>
                <div className="space-y-1">
                  <select
                    disabled={isView}
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value)}
                    className={`${formInputCls(errors.issueType)} cursor-pointer`}
                  >
                    <option value="">请选择</option>
                    {typeOptions.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setStandardsOpen(true)}
                    className="text-xs text-primary-600 hover:text-primary-700 underline cursor-pointer"
                  >
                    查看{catLabel}问题管理规范
                  </button>
                </div>
              </FormField>
              <FormField label="问题发现时间" required error={errors.discoverDate}>
                <input
                  type="date"
                  disabled={isView}
                  value={discoverDate}
                  onChange={(e) => setDiscoverDate(e.target.value)}
                  className={formInputCls(errors.discoverDate)}
                />
              </FormField>
              <FormField label="检查人" required error={errors.checker}>
                <input
                  disabled={isView}
                  value={checker}
                  onChange={(e) => setChecker(e.target.value)}
                  className={formInputCls(errors.checker)}
                  placeholder="默认发起人，可修改"
                />
              </FormField>
              <FormField label="检查时间" required error={errors.checkTime}>
                <input
                  type="datetime-local"
                  disabled={isView}
                  value={checkTime}
                  onChange={(e) => setCheckTime(e.target.value)}
                  className={formInputCls(errors.checkTime)}
                />
              </FormField>
              <FormField label="问题等级" required error={errors.issueLevel}>
                <select
                  disabled={isView}
                  value={issueLevel}
                  onChange={(e) => setIssueLevel(e.target.value)}
                  className={`${formInputCls(errors.issueLevel)} cursor-pointer`}
                >
                  <option value="">请选择</option>
                  <option value="重大">重大</option>
                  <option value="较大">较大</option>
                  <option value="一般">一般</option>
                </select>
              </FormField>
              <FormField label="整改完成期限" required error={errors.deadline}>
                <input
                  type="date"
                  disabled={isView}
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className={formInputCls(errors.deadline)}
                />
              </FormField>
              <FormField label="问题内容" required topAlign fullWidth error={errors.description}>
                <textarea
                  disabled={isView}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  maxLength={2000}
                  className={`${formInputCls(errors.description)} resize-none`}
                  placeholder="请详细描述问题情况..."
                />
                <p className="text-xs text-steel-400 text-right mt-1">{description.length}/2000</p>
              </FormField>
              <FormField label="建议整改措施" topAlign fullWidth>
                <textarea
                  disabled={isView}
                  value={suggestedMeasures}
                  onChange={(e) => setSuggestedMeasures(e.target.value)}
                  rows={3}
                  maxLength={1000}
                  className={`${formInputCls()} resize-none`}
                  placeholder="非必填，可填写建议整改措施"
                />
              </FormField>
            </div>
          </FormSection>

          <FormSection
            title="考核信息"
            icon="ri-money-cny-circle-line"
            subtitle="是否考核为「是」时须从考核事项库选择事项；考核金额按所选事项自动合计"
          >
            <div className={formRow2Cls}>
              <FormField label="是否考核" required>
                <div className="flex items-center gap-6 h-[38px]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      disabled={isView}
                      checked={needAssessment}
                      onChange={() => setNeedAssessment(true)}
                      className="accent-emerald-600 cursor-pointer"
                    />
                    <span className="text-sm text-steel-700">是</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      disabled={isView}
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
                      {!isView && (
                        <button
                          type="button"
                          onClick={() => setShowAssessmentPick(true)}
                          className="px-3 py-1.5 text-sm text-sky-700 border border-sky-200 rounded-md hover:bg-sky-50 cursor-pointer"
                        >
                          <i className="ri-add-line mr-1" />
                          从考核库中选择
                        </button>
                      )}
                      {assessmentItems.length === 0 ? (
                        <p className="text-xs text-steel-400 py-2">尚未选择考核事项</p>
                      ) : (
                        <div className="overflow-x-auto border border-steel-200 rounded-lg">
                          <table className="w-full text-sm min-w-[640px]">
                            <thead className="bg-slate-50">
                              <tr className="border-b border-steel-200">
                                <th className="px-2 py-1.5 text-left text-xs font-semibold text-steel-600">编号</th>
                                <th className="px-2 py-1.5 text-left text-xs font-semibold text-steel-600">考核事项</th>
                                <th className="px-2 py-1.5 text-left text-xs font-semibold text-steel-600">考核类型</th>
                                <th className="px-2 py-1.5 text-right text-xs font-semibold text-steel-600">金额（元）</th>
                                {!isView && (
                                  <th className="px-2 py-1.5 text-center text-xs font-semibold text-steel-600">操作</th>
                                )}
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
                                  {!isView && (
                                    <td className="px-2 py-1.5 text-center">
                                      <button
                                        type="button"
                                        onClick={() => removeAssessmentItem(row.id)}
                                        className="text-sm text-red-600 hover:underline cursor-pointer"
                                      >
                                        删除
                                      </button>
                                    </td>
                                  )}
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
                      value={assessmentAmount ? formatAssessmentAmount(Number(assessmentAmount)) : ''}
                      className={formInputCls(errors.assessmentAmount, { readonly: true })}
                      placeholder="选择考核事项后自动合计"
                    />
                  </FormField>
                  <FormField label="考核款缴纳截至时间" required error={errors.assessmentPayDeadline}>
                    <input
                      type="date"
                      disabled={isView}
                      value={assessmentPayDeadline}
                      onChange={(e) => setAssessmentPayDeadline(e.target.value)}
                      className={formInputCls(errors.assessmentPayDeadline)}
                    />
                  </FormField>
                  <FormField label="考核原因" required error={errors.assessmentReason} topAlign fullWidth>
                    <textarea
                      disabled={isView}
                      value={assessmentReason}
                      onChange={(e) => setAssessmentReason(e.target.value)}
                      rows={3}
                      maxLength={500}
                      className={`${formInputCls(errors.assessmentReason)} resize-none`}
                      placeholder="请输入考核原因"
                    />
                    <p className="text-xs text-steel-400 text-right mt-1">{assessmentReason.length}/500</p>
                  </FormField>
                  <div className="md:col-span-2 flex items-start gap-1.5 px-3 py-2 rounded-md bg-amber-50 border border-amber-100 text-xs text-amber-800 leading-relaxed">
                    <i className="ri-information-line mt-0.5 shrink-0" />
                    <span>{isSafety ? ASSESSMENT_AMOUNT_TIP : QUALITY_ASSESSMENT_AMOUNT_TIP}</span>
                  </div>
                </>
              )}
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
            sourceLabel={`${catLabel}问题新增所需附件`}
            readonly={isView}
          />
        </div>

        <div className="px-6 py-4 border-t border-steel-200 flex justify-end gap-3 bg-slate-50/80">
          {isView ? (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-white cursor-pointer"
            >
              关闭
            </button>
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
                className="px-4 py-2 text-sm text-white rounded-md hover:opacity-90 cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
              >
                <i className="ri-save-line mr-1" />
                保存
              </button>
            </>
          )}
        </div>
      </div>

      {standardsOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setStandardsOpen(false)} />
          <div className="relative bg-white rounded-xl shadow-xl w-[680px] max-h-[80vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-steel-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-steel-800">{catLabel}问题管理规范</h3>
              <button
                type="button"
                onClick={() => setStandardsOpen(false)}
                className="w-6 h-6 flex items-center justify-center text-steel-400 hover:text-steel-600 cursor-pointer"
              >
                <i className="ri-close-line" />
              </button>
            </div>
            <div className="px-6 py-5 text-sm text-steel-700 whitespace-pre-wrap leading-relaxed">
              {standardsContent}
            </div>
            <div className="px-6 py-4 border-t border-steel-200 flex justify-end">
              <button
                type="button"
                onClick={() => setStandardsOpen(false)}
                className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      <AssessmentSelectModal
        open={showAssessmentPick}
        contractType=""
        selected={assessmentItems as ContractAssessmentAgreement[]}
        onClose={() => setShowAssessmentPick(false)}
        onConfirm={applyAssessmentItems}
      />
    </div>
  );
}
