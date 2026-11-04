import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FormField,
  FormSection,
  FormViewItem,
  formInputCls,
  formRow2Cls,
} from '@/components/feature/FormLayout';
import { getSupplementAgreementAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import {
  buildEmptyFeeLines,
  buildPricingTabUrl,
  displayFeeType,
  formatYuan,
  generateSupplementNo,
  getHistoricalSupplementAmount,
  getPaymentConditionHistory,
  PAYMENT_CONDITION_TYPES,
  upsertSupplement,
  type ContractSupplement,
  type PaymentConditionType,
  type RelatedPricingRef,
  type SupplementFeeLine,
} from '@/mocks/contractSupplementMocks';
import type { ContractDocument } from '@/mocks/contractDocumentMocks';
import AttachmentUploadSection, {
  type AttachmentUploadMap,
} from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import PricingSelectModal from './PricingSelectModal';

type Mode = 'add' | 'edit' | 'view';

interface Props {
  open: boolean;
  mode: Mode;
  contract: ContractDocument;
  record?: ContractSupplement | null;
  onClose: () => void;
  onSaved: () => void;
}

function todayStr() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export default function SupplementFormModal({ open, mode, contract, record, onClose, onSaved }: Props) {
  const isView = mode === 'view';
  const isEdit = mode === 'edit';
  const attachRef = useRef<HTMLDivElement | null>(null);
  const attachConfigs = useMemo(() => getSupplementAgreementAttachmentConfigs(), []);

  const [supplementNo, setSupplementNo] = useState('');
  const [feeLines, setFeeLines] = useState<SupplementFeeLine[]>([]);
  const [mainContent, setMainContent] = useState('');
  const [remark, setRemark] = useState('');
  const [affectOriginalDuration, setAffectOriginalDuration] = useState(false);
  const [revisedCompletionDate, setRevisedCompletionDate] = useState('');
  const [supplementStartDate, setSupplementStartDate] = useState('');
  const [supplementEndDate, setSupplementEndDate] = useState('');
  const [paymentConditionType, setPaymentConditionType] = useState<PaymentConditionType | ''>('');
  const [paymentConditionContent, setPaymentConditionContent] = useState('');
  const [relatedPricings, setRelatedPricings] = useState<RelatedPricingRef[]>([]);
  const [showPricingPick, setShowPricingPick] = useState(false);
  const [uploads, setUploads] = useState<AttachmentUploadMap>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState('');

  const historical = useMemo(
    () => getHistoricalSupplementAmount(contract.id, record?.id),
    [contract.id, record?.id],
  );

  const currentTotal = useMemo(
    () => feeLines.reduce((s, l) => s + (Number(l.supplementAmount) || 0), 0),
    [feeLines],
  );

  const paymentHistory = useMemo(
    () => getPaymentConditionHistory(contract.id, paymentConditionType, record?.id),
    [contract.id, paymentConditionType, record?.id],
  );

  useEffect(() => {
    if (!open) return;
    if (record) {
      setSupplementNo(record.supplementNo || generateSupplementNo());
      setFeeLines(record.feeLines.map((l) => ({ ...l })));
      setMainContent(record.mainContent);
      setRemark(record.remark);
      setAffectOriginalDuration(!!record.affectOriginalDuration);
      setRevisedCompletionDate(record.revisedCompletionDate || '');
      setSupplementStartDate(record.supplementStartDate || '');
      setSupplementEndDate(record.supplementEndDate || '');
      setPaymentConditionType(record.paymentConditionType || '');
      setPaymentConditionContent(record.paymentConditionContent || '');
      setRelatedPricings((record.relatedPricings || []).map((r) => ({ ...r })));
      const map: AttachmentUploadMap = {};
      const tech = attachConfigs.find((c) => c.docName === '技术协议');
      const text = attachConfigs.find((c) => c.docName === '补充协议文本');
      if (tech && record.attachments.length) {
        map[tech.id] = record.attachments.map((a) => ({ ...a }));
      } else if (text && record.attachments.length) {
        map[text.id] = record.attachments.map((a) => ({ ...a }));
      }
      setUploads(map);
    } else {
      setSupplementNo(generateSupplementNo());
      setFeeLines(buildEmptyFeeLines(contract.id));
      setMainContent('');
      setRemark('');
      setAffectOriginalDuration(false);
      setRevisedCompletionDate('');
      setSupplementStartDate('');
      setSupplementEndDate('');
      setPaymentConditionType('');
      setPaymentConditionContent('');
      setRelatedPricings([]);
      setUploads({});
    }
    setErrors({});
    setShowPricingPick(false);
  }, [open, record, contract.id, attachConfigs]);

  const openPricingTab = () => {
    const url = buildPricingTabUrl(contract.id, contract.contractNo);
    const base = (typeof __BASE_PATH__ === 'string' ? __BASE_PATH__ : '/').replace(/\/$/, '');
    window.open(`${window.location.origin}${base}${url}`, '_blank', 'noopener,noreferrer');
  };

  const removePricing = (id: string) => {
    if (isView) return;
    setRelatedPricings((prev) => prev.filter((p) => p.id !== id));
  };

  if (!open) return null;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const updateLineAmount = (idx: number, raw: string) => {
    const val = raw === '' ? 0 : Number(raw);
    setFeeLines((prev) =>
      prev.map((l, i) => (i === idx ? { ...l, supplementAmount: Number.isFinite(val) ? val : 0 } : l)),
    );
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (currentTotal <= 0) next.amount = '请填写本次补充金额（费用表合计须大于 0）';
    feeLines.forEach((l, i) => {
      if (l.supplementAmount > l.availableAmount) {
        next[`fee_${i}`] = `不能大于可用金额 ${formatYuan(l.availableAmount)}`;
      }
      if (l.supplementAmount < 0) next[`fee_${i}`] = '不能为负数';
    });
    if (affectOriginalDuration) {
      if (!revisedCompletionDate) next.revisedCompletionDate = '请选择合同修订完工时间';
    } else {
      if (!supplementStartDate) next.supplementStartDate = '请选择补充协议开始时间';
      if (!supplementEndDate) next.supplementEndDate = '请选择补充协议结束时间';
      if (
        supplementStartDate &&
        supplementEndDate &&
        supplementEndDate < supplementStartDate
      ) {
        next.supplementEndDate = '结束时间不能早于开始时间';
      }
    }
    if (!paymentConditionType) next.paymentConditionType = '请选择付款条件类型';
    if (!paymentConditionContent.trim()) next.paymentConditionContent = '请输入本次付款条件';
    else if (paymentConditionContent.trim().length > 1000) {
      next.paymentConditionContent = '本次付款条件不超过 1000 字';
    }
    if (!mainContent.trim()) next.mainContent = '请填写协议主要内容';
    if (mainContent.trim().length > 200) next.mainContent = '协议主要内容不超过 200 字';
    if (remark.length > 200) next.remark = '备注不超过 200 字';
    attachConfigs.forEach((c) => {
      if (c.required && !(uploads[c.id]?.length)) {
        next[c.id] = `请上传「${c.docName}」`;
      }
    });
    setErrors(next);
    if (Object.keys(next).length) {
      const firstAttach = attachConfigs.find((c) => next[c.id]);
      if (firstAttach) attachRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    return true;
  };

  const handleSubmit = () => {
    if (isView) return;
    if (!validate()) {
      showToast('请完善必填项后再提交');
      return;
    }
    const firstFiles = Object.values(uploads).flat();
    const saved: ContractSupplement = {
      id: record?.id || `sup-${Date.now().toString(36)}`,
      contractId: contract.id,
      supplementNo: supplementNo || generateSupplementNo(),
      applicant: record?.applicant || '王小明',
      applyDept: record?.applyDept || '信息部',
      applyTime: record?.applyTime || todayStr(),
      amount: Number(currentTotal.toFixed(2)),
      status: isEdit ? '审核中' : '审核中',
      mainContent: mainContent.trim(),
      remark: remark.trim(),
      affectOriginalDuration,
      revisedCompletionDate: affectOriginalDuration ? revisedCompletionDate : '',
      supplementStartDate: affectOriginalDuration ? '' : supplementStartDate,
      supplementEndDate: affectOriginalDuration ? '' : supplementEndDate,
      paymentConditionType,
      paymentConditionContent: paymentConditionContent.trim(),
      attachmentName: firstFiles[0]?.name || '补充协议附件.pdf',
      feeLines: feeLines.map((l) => ({ ...l })),
      attachments: firstFiles.map((f) => ({ id: f.id, name: f.name, size: f.size })),
      relatedPricings: relatedPricings.map((r) => ({ ...r })),
    };
    upsertSupplement(saved);
    showToast(isEdit ? '修改成功，已重新提交审核' : '新增成功');
    setTimeout(() => {
      onSaved();
      onClose();
    }, 400);
  };

  const title =
    mode === 'add' ? '新增补充协议' : mode === 'edit' ? '修改补充协议' : '补充协议详情';

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-start justify-center overflow-y-auto py-8 px-4" onClick={onClose}>
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-5xl border border-steel-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-steel-200">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-steel-900">{title}</h2>
            <p className="text-xs text-steel-400 mt-0.5 truncate">
              {contract.contractName}（{contract.contractNo}）
            </p>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100 cursor-pointer text-steel-500">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <FormSection title="申请信息" icon="ri-user-line">
            <div className={formRow2Cls}>
              <FormViewItem label="补充协议单号" value={supplementNo || '—'} />
              <FormViewItem label="申请人" value={record?.applicant || '王小明'} />
              <FormViewItem label="申请时间" value={record?.applyTime || todayStr()} />
              <FormViewItem label="申请部门" value={record?.applyDept || '信息部'} />
            </div>
          </FormSection>

          <FormSection title="协议信息" icon="ri-file-text-line">
            <div className={formRow2Cls}>
              <FormViewItem label="合同名称" value={contract.contractName} fullWidth />
              <FormViewItem label="合同号" value={contract.contractNo} />
              <FormViewItem label="合同经办人" value={contract.handlerName || '—'} />
              <FormViewItem label="合同类型" value={contract.businessType || '—'} />
              <FormViewItem label="合同签订金额" value={`${formatYuan(contract.contractAmount)} 元`} />
              <FormViewItem
                label="修正合同金额"
                value={`${formatYuan(contract.revisedContractAmount ?? contract.contractAmount)} 元`}
              />
              <FormViewItem label="历史补充金额" value={`${formatYuan(historical)} 元`} />
              <FormViewItem label="项目负责人" value={contract.projectManager || '—'} />
              <FormViewItem label="实施主管部门" value={contract.implementUnit || '—'} />
              <FormField label="本次补充金额" required error={errors.amount}>
                <input
                  readOnly
                  value={formatYuan(currentTotal)}
                  className={formInputCls(errors.amount, { readonly: true })}
                />
                <p className="text-[11px] text-steel-400 mt-1">由下方费用表「本次补充金额」自动合计</p>
              </FormField>
              <FormField label="是否影响原合同工期" required>
                {isView ? (
                  <input
                    readOnly
                    value={affectOriginalDuration ? '是' : '否'}
                    className={formInputCls('', { readonly: true })}
                  />
                ) : (
                  <select
                    value={affectOriginalDuration ? '是' : '否'}
                    onChange={(e) => {
                      const yes = e.target.value === '是';
                      setAffectOriginalDuration(yes);
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.revisedCompletionDate;
                        delete next.supplementStartDate;
                        delete next.supplementEndDate;
                        return next;
                      });
                    }}
                    className={formInputCls() + ' cursor-pointer'}
                  >
                    <option value="否">否</option>
                    <option value="是">是</option>
                  </select>
                )}
              </FormField>
              {affectOriginalDuration ? (
                <FormField label="合同修订完工时间" required error={errors.revisedCompletionDate}>
                  <input
                    type="date"
                    disabled={isView}
                    value={revisedCompletionDate}
                    onChange={(e) => setRevisedCompletionDate(e.target.value)}
                    className={formInputCls(errors.revisedCompletionDate, { readonly: isView })}
                  />
                </FormField>
              ) : (
                <>
                  <FormField label="补充协议开始时间" required error={errors.supplementStartDate}>
                    <input
                      type="date"
                      disabled={isView}
                      value={supplementStartDate}
                      onChange={(e) => setSupplementStartDate(e.target.value)}
                      className={formInputCls(errors.supplementStartDate, { readonly: isView })}
                    />
                  </FormField>
                  <FormField label="补充协议结束时间" required error={errors.supplementEndDate}>
                    <input
                      type="date"
                      disabled={isView}
                      value={supplementEndDate}
                      onChange={(e) => setSupplementEndDate(e.target.value)}
                      className={formInputCls(errors.supplementEndDate, { readonly: isView })}
                    />
                  </FormField>
                </>
              )}
            </div>
          </FormSection>

          <FormSection
            title="关联认价单"
            icon="ri-links-line"
            subtitle="选择当前合同下的认价申请，详情中可跳转至合同执行·认价"
          >
            <FormField label="认价申请单号" fullWidth>
              <div className="space-y-2">
                {!isView && (
                  <button
                    type="button"
                    onClick={() => setShowPricingPick(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm border border-sky-300 text-sky-700 rounded-md hover:bg-sky-50 cursor-pointer"
                  >
                    <i className="ri-add-line" />
                    选择认价单
                  </button>
                )}
                {relatedPricings.length === 0 ? (
                  <p className="text-sm text-steel-400">{isView ? '—' : '尚未关联认价单'}</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {relatedPricings.map((p) =>
                      isView ? (
                        <button
                          key={p.id}
                          type="button"
                          onClick={openPricingTab}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-sm font-mono text-sky-600 bg-sky-50 border border-sky-200 rounded-md hover:bg-sky-100 hover:underline cursor-pointer"
                          title="打开合同执行管理 · 认价"
                        >
                          {p.applyNumber}
                          <i className="ri-external-link-line text-xs" />
                        </button>
                      ) : (
                        <span
                          key={p.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-mono text-sky-700 bg-sky-50 border border-sky-200 rounded-md"
                        >
                          {p.applyNumber}
                          <button
                            type="button"
                            onClick={() => removePricing(p.id)}
                            className="w-4 h-4 flex items-center justify-center text-steel-400 hover:text-rose-500 cursor-pointer"
                            title="移除"
                          >
                            <i className="ri-close-line text-sm" />
                          </button>
                        </span>
                      ),
                    )}
                  </div>
                )}
              </div>
            </FormField>
          </FormSection>

          <FormSection title="费用拆分" icon="ri-table-line" subtitle="本次补充金额不能大于可用金额" bodyClassName="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-xs min-w-[900px]">
                <thead>
                  <tr className="bg-sky-600 text-white">
                    <th className="px-3 py-2.5 text-left font-medium">费用类型</th>
                    <th className="px-3 py-2.5 text-right font-medium">项目实际金额(元)</th>
                    <th className="px-3 py-2.5 text-right font-medium">占用金额(元)</th>
                    <th className="px-3 py-2.5 text-right font-medium">可用金额(元)</th>
                    <th className="px-3 py-2.5 text-right font-medium">当前合同占用金额(元)</th>
                    <th className="px-3 py-2.5 text-right font-medium">本次补充金额(元)</th>
                  </tr>
                </thead>
                <tbody>
                  {feeLines.map((line, idx) => (
                    <tr key={line.feeType} className="border-t border-steel-100">
                      <td className="px-3 py-2 text-steel-800">{displayFeeType(line.feeType)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{formatYuan(line.projectActualAmount)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{formatYuan(line.occupiedAmount)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{formatYuan(line.availableAmount)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{formatYuan(line.currentContractOccupied)}</td>
                      <td className="px-3 py-2 text-right">
                        {isView ? (
                          <span className="tabular-nums">{formatYuan(line.supplementAmount)}</span>
                        ) : (
                          <div>
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              value={line.supplementAmount || ''}
                              onChange={(e) => updateLineAmount(idx, e.target.value)}
                              placeholder="请输入，不能大于可用金额"
                              className={`w-full px-2 py-1.5 text-sm border rounded-md text-right ${
                                errors[`fee_${idx}`] ? 'border-red-300 bg-red-50/30' : 'border-steel-200'
                              }`}
                            />
                            {errors[`fee_${idx}`] && (
                              <p className="text-[10px] text-red-500 mt-0.5 text-left">{errors[`fee_${idx}`]}</p>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t border-steel-200 bg-slate-50 font-medium">
                    <td className="px-3 py-2.5">合计</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {formatYuan(feeLines.reduce((s, l) => s + l.projectActualAmount, 0))}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {formatYuan(feeLines.reduce((s, l) => s + l.occupiedAmount, 0))}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {formatYuan(feeLines.reduce((s, l) => s + l.availableAmount, 0))}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {formatYuan(feeLines.reduce((s, l) => s + l.currentContractOccupied, 0))}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-rose-600 font-semibold">
                      {formatYuan(currentTotal)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </FormSection>

          <FormSection
            title="修正付款条件"
            icon="ri-file-edit-line"
            subtitle="先选择类型，系统回显原合同及历史补充协议中该类型的付款条件"
          >
            <div className="space-y-4">
              <div className={formRow2Cls}>
                <FormField label="付款条件类型" required error={errors.paymentConditionType}>
                  {isView ? (
                    <input
                      readOnly
                      value={paymentConditionType || '—'}
                      className={formInputCls('', { readonly: true })}
                    />
                  ) : (
                    <select
                      value={paymentConditionType}
                      onChange={(e) => {
                        setPaymentConditionType(e.target.value as PaymentConditionType | '');
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.paymentConditionType;
                          return next;
                        });
                      }}
                      className={formInputCls(errors.paymentConditionType) + ' cursor-pointer'}
                    >
                      <option value="">请选择</option>
                      {PAYMENT_CONDITION_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  )}
                </FormField>
              </div>

              {paymentConditionType && (
                <div className="space-y-3">
                  <p className="text-xs text-steel-500">历史付款条件回显</p>
                  {paymentHistory.length === 0 ? (
                    <div className="rounded-md border border-dashed border-steel-200 bg-slate-50 px-4 py-3 text-sm text-steel-400">
                      暂无该类型的历史付款条件
                    </div>
                  ) : (
                    paymentHistory.map((h, idx) => (
                      <div key={`${h.sourceLabel}-${idx}`} className="rounded-md border border-steel-200 overflow-hidden">
                        <div className="px-3 py-2 bg-slate-50 border-b border-steel-100 text-sm font-medium text-steel-700">
                          {h.sourceLabel}
                        </div>
                        <div className="px-3 py-3 text-sm text-steel-700 leading-relaxed whitespace-pre-wrap bg-white">
                          {h.content}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              <FormField label="本次付款条件" required topAlign fullWidth error={errors.paymentConditionContent}>
                <textarea
                  disabled={isView}
                  value={paymentConditionContent}
                  onChange={(e) => setPaymentConditionContent(e.target.value.slice(0, 1000))}
                  rows={4}
                  maxLength={1000}
                  className={`${formInputCls(errors.paymentConditionContent, { readonly: isView })} resize-none`}
                  placeholder="请输入本次修正的付款条件（1000字以内）"
                />
                <p className="text-xs text-steel-400 text-right mt-1">{paymentConditionContent.length}/1000</p>
              </FormField>
            </div>
          </FormSection>

          <FormSection title="协议说明" icon="ri-edit-2-line">
            <div className="space-y-4">
              <FormField label="协议主要内容" required topAlign fullWidth error={errors.mainContent}>
                <textarea
                  disabled={isView}
                  value={mainContent}
                  onChange={(e) => setMainContent(e.target.value)}
                  rows={3}
                  maxLength={200}
                  className={`${formInputCls(errors.mainContent, { readonly: isView })} resize-none`}
                  placeholder="请输入（200字以内）"
                />
                <p className="text-xs text-steel-400 text-right mt-1">{mainContent.length}/200</p>
              </FormField>
              <FormField label="备注" topAlign fullWidth error={errors.remark}>
                <textarea
                  disabled={isView}
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  rows={3}
                  maxLength={200}
                  className={`${formInputCls(errors.remark, { readonly: isView })} resize-none`}
                  placeholder="请输入（200字以内）"
                />
                <p className="text-xs text-steel-400 text-right mt-1">{remark.length}/200</p>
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
            sourceLabel="依据项目档案配置 · 合同资料管理 · 补充协议新增"
            readonly={isView}
          />
        </div>

        <div className="px-5 py-3.5 border-t border-steel-200 flex justify-end gap-2 bg-slate-50/80">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm border border-steel-200 rounded-md text-steel-600 hover:bg-white cursor-pointer"
          >
            {isView ? '关闭' : '取消'}
          </button>
          {!isView && (
            <button
              type="button"
              onClick={handleSubmit}
              className="px-4 py-2 text-sm text-white rounded-md cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
            >
              提交
            </button>
          )}
        </div>
      </div>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}

      <PricingSelectModal
        open={showPricingPick}
        documentContractId={contract.id}
        contractNo={contract.contractNo}
        selected={relatedPricings}
        onClose={() => setShowPricingPick(false)}
        onConfirm={(rows) => {
          setRelatedPricings(rows);
          setShowPricingPick(false);
        }}
      />
    </div>
  );
}
