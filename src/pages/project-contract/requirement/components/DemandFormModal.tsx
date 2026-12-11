import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DEMAND_FEE_TYPES,
  buildDemandFullName,
  calcDemandAmountTotal,
  demandDepts,
  demandTypes,
  extractDemandNameKeyword,
  formatCurrency,
  generateDemandFeeLines,
  purchaseCategories,
  purchaseMethods,
  quotationMethods,
  recommendSuppliers,
  urgencyLevels,
  type DemandFeeLine,
  type EngineeringDemand,
  type ProjectForRequirement,
} from '@/mocks/engineeringRequirementMocks';
import { getEngineeringRequirementAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import { FormField, FormSection, formInputCls, formRow2Cls } from '@/components/feature/FormLayout';
import AttachmentUploadSection, {
  type AttachmentUploadMap,
} from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import ApprovalFlowModal from './ApprovalFlowModal';

interface Props {
  mode: 'add' | 'edit';
  /** 项目合同技术协议场景必传；零星工程需求计划可不传 */
  project?: ProjectForRequirement | null;
  /** project：挂立项项目；sporadic：零星工程需求计划（无立项/项目字段） */
  variant?: 'project' | 'sporadic';
  demand?: EngineeringDemand | null;
  onClose: () => void;
  onSaved: (msg: string) => void;
}

function todayStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export default function DemandFormModal({
  mode,
  project = null,
  variant = 'project',
  demand,
  onClose,
  onSaved,
}: Props) {
  const isEdit = mode === 'edit';
  const isSporadic = variant === 'sporadic';
  const projectName = project?.name || '';
  const attachConfigs = useMemo(() => getEngineeringRequirementAttachmentConfigs(), []);
  const attachRef = useRef<HTMLDivElement | null>(null);

  const [demandNameKeyword, setDemandNameKeyword] = useState(() =>
    demand
      ? isSporadic
        ? demand.demandName
        : extractDemandNameKeyword(demand.demandName, projectName)
      : ''
  );
  const [demandDept, setDemandDept] = useState(demand?.demandDept || demandDepts[0]);
  const [purchaseCategory, setPurchaseCategory] = useState(demand?.purchaseCategory || purchaseCategories[0]);
  const [demandType, setDemandType] = useState(demand?.demandType || demandTypes[0]);
  const [urgencyLevel, setUrgencyLevel] = useState(demand?.urgencyLevel || urgencyLevels[0]);
  const [isFrameworkContract, setIsFrameworkContract] = useState(demand?.isFrameworkContract ?? false);
  const [planBidDate, setPlanBidDate] = useState(demand?.planBidDate || '');
  const [purchaseMethod, setPurchaseMethod] = useState(demand?.purchaseMethod || '');
  const [quotationMethod, setQuotationMethod] = useState(demand?.quotationMethod || '');
  const [recommendSupplier, setRecommendSupplier] = useState(demand?.recommendSupplier ?? true);
  const [supplierKey, setSupplierKey] = useState(
    demand?.supplierName
      ? `${demand.supplierName}|${demand.supplierSapNo}`
      : `${recommendSuppliers[0].name}|${recommendSuppliers[0].sapNo}`
  );
  const [situationDesc, setSituationDesc] = useState(demand?.situationDesc || demand?.demandReason || '');
  const [remark, setRemark] = useState(demand?.remark || '');
  const [feeLines, setFeeLines] = useState<DemandFeeLine[]>(
    () => demand?.feeLines?.length ? demand.feeLines.map((l) => ({ ...l })) : generateDemandFeeLines(0).map((l) => ({ ...l, budgetAmount: 0 }))
  );
  const [uploads, setUploads] = useState<AttachmentUploadMap>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState('');
  const [showApproval, setShowApproval] = useState(false);

  const applicant = demand?.applicant || demand?.handler || '小明';
  const applyTime = demand?.applyTime || (isEdit ? demand?.createTime || '' : '');
  const demandNo = demand?.demandNo || '';
  const totalBudget = useMemo(() => calcDemandAmountTotal(feeLines), [feeLines]);

  useEffect(() => {
    if (!recommendSupplier) setErrors((e) => {
      const next = { ...e };
      delete next.supplier;
      return next;
    });
  }, [recommendSupplier]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const patchBudget = (feeType: string, value: string) => {
    const num = value === '' ? 0 : Number(value);
    setFeeLines((prev) =>
      prev.map((l) => {
        if (l.feeType !== feeType) return l;
        return { ...l, budgetAmount: Number.isFinite(num) ? num : 0 };
      })
    );
    setErrors((e) => {
      const next = { ...e };
      delete next[`fee_${feeType}`];
      delete next.budget;
      return next;
    });
  };

  const validate = (forSubmit: boolean) => {
    const e: Record<string, string> = {};
    if (!demandNameKeyword.trim()) {
      e.demandName = isSporadic ? '请填写需求名称' : '请填写需求关键词';
    } else if (!isSporadic && demandNameKeyword.trim().length > 20) {
      e.demandName = '需求关键词不能超过20字';
    } else if (isSporadic && demandNameKeyword.trim().length > 40) {
      e.demandName = '需求名称不能超过40字';
    }
    if (!purchaseCategory) e.purchaseCategory = '请选择采购目录';
    if (!demandType) e.demandType = '请选择需求类型';
    if (!urgencyLevel) e.urgencyLevel = '请选择紧急程度';
    if (recommendSupplier && !supplierKey) e.supplier = '请选择推荐供应商';
    if (!situationDesc.trim()) e.situationDesc = '请填写情况说明';
    else if (situationDesc.trim().length > 200) e.situationDesc = '情况说明不能超过200字';
    if (remark.length > 200) e.remark = '备注不能超过200字';

    feeLines.forEach((l) => {
      if (l.budgetAmount < 0) e[`fee_${l.feeType}`] = '预算金额不能为负';
      else if (l.budgetAmount > l.availableAmount + 1e-9) {
        e[`fee_${l.feeType}`] = '不能大于可用金额';
      }
    });
    if (totalBudget <= 0) e.budget = '需求金额合计须大于 0';

    if (forSubmit) {
      attachConfigs.forEach((cfg) => {
        if (cfg.required && !(uploads[cfg.id] || []).length) {
          e[`attach_${cfg.id}`] = `请上传「${cfg.docName}」`;
        }
      });
    }

    setErrors(e);
    if (Object.keys(e).some((k) => k.startsWith('attach_'))) {
      attachRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return Object.keys(e).length === 0;
  };

  const buildDraftDemand = (): EngineeringDemand => {
    const [name, sap] = supplierKey.split('|');
    const fullName = isSporadic
      ? demandNameKeyword.trim()
      : buildDemandFullName(projectName, demandNameKeyword.trim());
    return {
      id: demand?.id || `${isSporadic ? 'sp-demand' : 'demand'}-draft-${Date.now()}`,
      projectId: project?.id || '',
      demandNo: demandNo || `${isSporadic ? 'LXQ' : 'REQ'}-DRAFT-${Date.now()}`,
      demandName: fullName,
      approvalNo: project?.approvalNo || '',
      department: project?.ownerUnit || '',
      demandType,
      urgencyLevel,
      isFrameworkContract: isSporadic ? isFrameworkContract : demand?.isFrameworkContract,
      purchaseCategory,
      demandDept,
      purchaseMethod,
      quotationMethod,
      planBidDate,
      recommendSupplier,
      supplierName: recommendSupplier ? name : '',
      supplierSapNo: recommendSupplier ? sap || '' : '',
      situationDesc: situationDesc.trim(),
      remark: remark.trim(),
      applicant,
      applyTime: applyTime || `${todayStr()} ${new Date().toTimeString().slice(0, 8)}`,
      feeLines,
      hasMaterial: demand?.hasMaterial ?? false,
      demandAmount: totalBudget,
      planAmount: totalBudget,
      materialAmount: 0,
      demandReason: situationDesc.trim(),
      handler: applicant,
      isMainContract: demand?.isMainContract ?? false,
      status: demand?.status || '新建',
      createTime: demand?.createTime || `${todayStr()} 09:00:00`,
      creator: applicant,
      details: demand?.details || [],
      occupationDetails: demand?.occupationDetails || [],
      approvalFlow: demand?.approvalFlow,
      approvalRecords: demand?.approvalRecords,
      internalAttachments: Object.values(uploads).flat().map((f) => f.name),
      externalAttachments: demand?.externalAttachments || [],
    };
  };

  const handleSave = () => {
    if (!validate(false)) {
      showToast('请完善必填项后再保存');
      return;
    }
    onSaved(isEdit ? '修改已保存' : '草稿已保存');
    onClose();
  };

  const handleSubmit = () => {
    if (!validate(true)) {
      showToast('请完善必填项与附件后再提交');
      return;
    }
    setShowApproval(true);
  };

  const metaItems = isSporadic
    ? [
        { label: '申请人', value: applicant },
        { label: '申请时间', value: applyTime || '—' },
        { label: '需求编号', value: demandNo || '—' },
      ]
    : [
        { label: '项目名称', value: `${projectName}（${project?.approvalNo || '—'}）` },
        { label: '项目负责人', value: project?.projectManager || '—' },
        { label: '项目大类', value: project?.majorType || '—' },
        { label: '项目类型', value: project?.projectType || '—' },
        { label: '立项号', value: project?.approvalNo || '—' },
        { label: '实施主管部门', value: project?.implementUnit || '—' },
        { label: '申请人', value: applicant },
        { label: '申请时间', value: applyTime || '—' },
        { label: '需求编号', value: demandNo || '—' },
      ];

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl w-[1100px] max-w-[96vw] max-h-[92vh] flex flex-col overflow-hidden border border-steel-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-steel-100">
          <h3 className="text-base font-semibold text-steel-900">
            {isEdit ? '编辑需求计划' : '新增需求计划'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-md text-steel-400 hover:bg-slate-100 hover:text-steel-700 cursor-pointer"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          <div className="rounded-lg border border-steel-200 bg-slate-50/80 px-4 py-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5">
              {metaItems.map((item) => (
                <div key={item.label} className="grid grid-cols-[130px_1fr] gap-3 items-center">
                  <span className="text-sm text-steel-500 text-right">{item.label}</span>
                  <span className="text-sm text-steel-800 font-medium truncate" title={String(item.value)}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <FormSection title="需求信息" icon="ri-file-list-3-line">
            <div className={formRow2Cls}>
              <FormField label="需求名称" required error={errors.demandName} fullWidth>
                {isSporadic ? (
                  <>
                    <input
                      value={demandNameKeyword}
                      maxLength={40}
                      onChange={(e) => {
                        setDemandNameKeyword(e.target.value);
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.demandName;
                          return next;
                        });
                      }}
                      placeholder="请输入需求名称"
                      className={formInputCls(errors.demandName)}
                    />
                    <p className="text-xs text-steel-400 mt-1">{demandNameKeyword.length}/40</p>
                  </>
                ) : (
                  <>
                    <div
                      className={`flex gap-0 rounded-md overflow-hidden border focus-within:ring-2 focus-within:ring-primary-500/20 focus-within:border-primary-500 ${
                        errors.demandName ? 'border-red-400' : 'border-steel-200'
                      }`}
                    >
                      <span
                        className="px-3 py-2 text-sm bg-slate-100 text-steel-500 whitespace-nowrap max-w-[45%] truncate border-r border-steel-200"
                        title={projectName}
                      >
                        {projectName || '（项目名称自动带入）'}
                      </span>
                      <input
                        value={demandNameKeyword}
                        maxLength={20}
                        onChange={(e) => {
                          setDemandNameKeyword(e.target.value);
                          setErrors((prev) => {
                            const next = { ...prev };
                            delete next.demandName;
                            return next;
                          });
                        }}
                        placeholder="请输入，20字以内"
                        className="flex-1 px-3 py-2 text-sm border-0 focus:outline-none bg-white"
                      />
                    </div>
                    <p className="text-xs text-steel-400 mt-1">
                      完整名称：{buildDemandFullName(projectName, demandNameKeyword) || '—'}
                      （关键词 {demandNameKeyword.length}/20）
                    </p>
                  </>
                )}
              </FormField>
              <FormField label="需求部门">
                <select
                  value={demandDept}
                  onChange={(e) => setDemandDept(e.target.value)}
                  className={formInputCls() + ' cursor-pointer'}
                >
                  {demandDepts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="采购目录" required error={errors.purchaseCategory}>
                <select
                  value={purchaseCategory}
                  onChange={(e) => setPurchaseCategory(e.target.value)}
                  className={formInputCls(errors.purchaseCategory) + ' cursor-pointer'}
                >
                  {purchaseCategories.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="需求类型" required error={errors.demandType}>
                <select
                  value={demandType}
                  onChange={(e) => setDemandType(e.target.value)}
                  className={formInputCls(errors.demandType) + ' cursor-pointer'}
                >
                  {demandTypes.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="紧急程度" required error={errors.urgencyLevel}>
                <select
                  value={urgencyLevel}
                  onChange={(e) => {
                    setUrgencyLevel(e.target.value);
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.urgencyLevel;
                      return next;
                    });
                  }}
                  className={formInputCls(errors.urgencyLevel) + ' cursor-pointer'}
                >
                  {urgencyLevels.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </FormField>
              {isSporadic && (
                <FormField label="是否框架合同" required>
                  <select
                    value={isFrameworkContract ? '是' : '否'}
                    onChange={(e) => setIsFrameworkContract(e.target.value === '是')}
                    className={formInputCls() + ' cursor-pointer'}
                  >
                    <option value="是">是</option>
                    <option value="否">否</option>
                  </select>
                </FormField>
              )}
              <FormField label="计划招标时间">
                <input
                  type="date"
                  value={planBidDate}
                  onChange={(e) => setPlanBidDate(e.target.value)}
                  className={formInputCls() + ' cursor-pointer'}
                />
              </FormField>
              <FormField label="采购方式">
                <select
                  value={purchaseMethod}
                  onChange={(e) => setPurchaseMethod(e.target.value)}
                  className={formInputCls() + ' cursor-pointer'}
                >
                  <option value="">请选择</option>
                  {purchaseMethods.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="报价方式">
                <select
                  value={quotationMethod}
                  onChange={(e) => setQuotationMethod(e.target.value)}
                  className={formInputCls() + ' cursor-pointer'}
                >
                  <option value="">请选择</option>
                  {quotationMethods.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="是否推荐供应商" required>
                <select
                  value={recommendSupplier ? '是' : '否'}
                  onChange={(e) => setRecommendSupplier(e.target.value === '是')}
                  className={formInputCls() + ' cursor-pointer'}
                >
                  <option value="是">是</option>
                  <option value="否">否</option>
                </select>
              </FormField>
              {recommendSupplier && (
                <FormField label="推荐供应商" required error={errors.supplier}>
                  <select
                    value={supplierKey}
                    onChange={(e) => setSupplierKey(e.target.value)}
                    className={formInputCls(errors.supplier) + ' cursor-pointer'}
                  >
                    {recommendSuppliers.map((s) => (
                      <option key={s.sapNo} value={`${s.name}|${s.sapNo}`}>
                        {s.name}（{s.sapNo}）
                      </option>
                    ))}
                  </select>
                </FormField>
              )}
            </div>
          </FormSection>

          <FormSection
            title="需求金额"
            icon="ri-funds-line"
            subtitle={`需求金额合计（元）：${formatCurrency(totalBudget)}`}
            bodyClassName="p-5 space-y-3"
          >
            {errors.budget && <p className="text-xs text-red-500">{errors.budget}</p>}
            <div className="overflow-x-auto border border-steel-200 rounded-lg">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ backgroundColor: '#f5f7fa' }}>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600">费用类型</th>
                    <th className="px-3 py-2.5 text-right text-xs font-semibold text-steel-600">项目实际金额（元）</th>
                    <th className="px-3 py-2.5 text-right text-xs font-semibold text-steel-600">占用金额（元）</th>
                    <th className="px-3 py-2.5 text-right text-xs font-semibold text-steel-600">可用金额（元）</th>
                    <th className="px-3 py-2.5 text-right text-xs font-semibold text-steel-600">
                      预算金额（元）<span className="text-red-500">*</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {feeLines.map((line) => (
                    <tr key={line.feeType} className="border-t border-steel-100">
                      <td className="px-3 py-2.5 text-steel-700">{line.feeType}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-steel-700">
                        {formatCurrency(line.actualAmount)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-steel-700">
                        {formatCurrency(line.occupiedAmount)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-amber-600">
                        {formatCurrency(line.availableAmount)}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <input
                          type="number"
                          min={0}
                          value={line.budgetAmount || ''}
                          onChange={(e) => patchBudget(line.feeType, e.target.value)}
                          placeholder="请输入，不能大于可用金额"
                          className={`${formInputCls(errors[`fee_${line.feeType}`])} text-right`}
                        />
                        {errors[`fee_${line.feeType}`] && (
                          <p className="text-xs text-red-500 mt-1 text-left">{errors[`fee_${line.feeType}`]}</p>
                        )}
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t border-steel-200 bg-slate-50">
                    <td className="px-3 py-2.5 font-semibold text-steel-800">合计</td>
                    <td className="px-3 py-2.5 text-right font-mono font-semibold text-steel-800">
                      {formatCurrency(feeLines.reduce((s, l) => s + l.actualAmount, 0))}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-semibold text-steel-800">
                      {formatCurrency(feeLines.reduce((s, l) => s + l.occupiedAmount, 0))}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-semibold text-amber-600">
                      {formatCurrency(feeLines.reduce((s, l) => s + l.availableAmount, 0))}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-semibold text-orange-600">
                      {formatCurrency(totalBudget)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-steel-400">
              费用类型：{DEMAND_FEE_TYPES.join('、')}；预算金额不可超过对应可用金额。
            </p>
          </FormSection>

          <FormSection title="说明信息" icon="ri-chat-3-line">
            <FormField label="情况说明" required topAlign error={errors.situationDesc}>
              <textarea
                rows={3}
                maxLength={200}
                value={situationDesc}
                onChange={(e) => setSituationDesc(e.target.value)}
                placeholder="请输入，200字以内"
                className={formInputCls(errors.situationDesc) + ' resize-none'}
              />
              <p className="text-xs text-steel-400 text-right mt-1">{situationDesc.length}/200</p>
            </FormField>
            <FormField label="备注" topAlign error={errors.remark}>
              <textarea
                rows={3}
                maxLength={200}
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="请输入，200字以内"
                className={formInputCls(errors.remark) + ' resize-none'}
              />
              <p className="text-xs text-steel-400 text-right mt-1">{remark.length}/200</p>
            </FormField>
          </FormSection>

          <div ref={attachRef}>
            <AttachmentUploadSection
              majorType={project?.majorType || '营缮'}
              uploads={uploads}
              onChange={(next) => {
                setUploads(next);
                setErrors((prev) => {
                  const n = { ...prev };
                  Object.keys(n).forEach((k) => {
                    if (k.startsWith('attach_')) delete n[k];
                  });
                  return n;
                });
              }}
              errors={errors}
              sectionRef={() => undefined}
              configs={attachConfigs}
              sourceLabel={
                isSporadic
                  ? '零星工程需求申报所需附件'
                  : '依据项目档案配置 · 项目合同管理 · 工程需求管理'
              }
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-6 py-4 border-t border-steel-100 bg-slate-50/50">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm border border-steel-200 rounded-md text-steel-600 hover:bg-white cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 text-sm border border-steel-200 rounded-md text-steel-700 hover:bg-white cursor-pointer"
          >
            保存草稿
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-2 text-sm text-white rounded-md cursor-pointer"
            style={{ background: 'linear-gradient(135deg,#1e3a5f,#2d5a8e)' }}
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

      {showApproval && (
        <ApprovalFlowModal
          demand={buildDraftDemand()}
          onClose={() => setShowApproval(false)}
          onSubmit={() => {
            setShowApproval(false);
            onSaved('审批流程已提交');
            onClose();
          }}
        />
      )}
    </div>
  );
}
