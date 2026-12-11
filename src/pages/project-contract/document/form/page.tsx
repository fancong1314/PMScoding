import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDocumentBasePath, useIsFrameworkContract } from '../useDocumentBasePath';
import Layout from '@/components/feature/Layout';
import { FormField, FormSection, formInputCls, formRow2Cls } from '@/components/feature/FormLayout';
import AttachmentUploadSection, {
  type AttachmentUploadMap,
} from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import { getContractDocumentAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import {
  buildContractFullName,
  calcContractFeeTotals,
  calcDaysBetween,
  calcFeeAmountExclTax,
  CONTRACT_INVOLVED_STAGES,
  contractBusinessTypes,
  contractCurrencies,
  normalizePaymentConditions,
  normalizeContractFeeLines,
  createEmptyContractDocument,
  calcFeePrepayRatioPercent,
  FEE_PREPAY_AMOUNT_FIELDS,
  FEE_WARRANTY_RATIO_FIELDS,
  feeTaxRateOptions,
  formatCurrency,
  formatOtherFeeRemarkOptions,
  generateContractFeeLines,
  getContractDocumentById,
  OTHER_FEE_REMARK_OPTIONS,
  parseOtherFeeRemarkOptions,
  quotationMethods,
  useDepts,
  type ContractDocument,
  type ContractFeeLine,
  type ContractLaborPriceRow,
  type ContractParty,
  type PaymentConditionItem,
} from '@/mocks/contractDocumentMocks';
import DemandSelectModal, { type DemandSelectRow } from '../components/DemandSelectModal';
import AssessmentSelectModal from '../components/AssessmentSelectModal';
import LaborPriceSection from '../components/LaborPriceSection';
import {
  agreementsForContractType,
  assessmentTypeStyle,
  formatAssessmentAmount,
  formatAssessmentContractTypes,
  hydrateContractAssessmentAgreements,
  type ContractAssessmentAgreement,
} from '@/mocks/assessmentItemMocks';

const baseSections = [
  { key: 'context', label: '项目信息' },
  { key: 'basic', label: '合同基本资料' },
  { key: 'fee', label: '合同费用概算' },
  { key: 'payment', label: '付款条件' },
  { key: 'assessment', label: '合同考核约定' },
  { key: 'party', label: '签约信息' },
  { key: 'body', label: '合同正文' },
  { key: 'attach', label: '附件上传' },
];

const handlerDepts = ['炼铁事业部', '炼钢事业部', '轧钢事业部', '能源环保部', '信息部', '基建部', '工程管理部'];
const signDepts = ['招标委员会', ...handlerDepts];
const handlerNames = ['张明远', '李建国', '王志强', '赵卫东', '陈建华', '刘伟', '孙伟', '周鹏', '吴昊', '郑明'];

function PartyTable({
  title,
  party,
  onChange,
}: {
  title: string;
  party: ContractParty;
  onChange: (next: ContractParty) => void;
}) {
  const cols: { key: keyof ContractParty; label: string; wide?: boolean }[] = [
    { key: 'companyName', label: '企业名称', wide: true },
    { key: 'taxNo', label: '税号', wide: true },
    { key: 'bankName', label: '开户银行', wide: true },
    { key: 'bankAccount', label: '银行账号', wide: true },
    { key: 'address', label: '地址', wide: true },
    { key: 'legalRep', label: '法定代表人' },
    { key: 'phone', label: '电话' },
    { key: 'email', label: '邮箱', wide: true },
    { key: 'contact', label: '合同联系人' },
    { key: 'contactPhone', label: '联系人手机号' },
  ];
  return (
    <div className="rounded-md border border-steel-200 overflow-hidden">
      <div className="px-3 py-2 bg-slate-50 text-sm font-medium text-steel-700 border-b border-steel-200">{title}</div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[1080px]">
          <thead>
            <tr className="bg-slate-50/80 text-xs text-steel-500">
              {cols.map((c) => (
                <th key={c.key} className="px-2 py-2 text-left font-medium whitespace-nowrap">{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {cols.map((c) => (
                <td key={c.key} className="px-2 py-2">
                  <input
                    type="text"
                    value={party[c.key] || ''}
                    onChange={(e) => onChange({ ...party, [c.key]: e.target.value })}
                    className={`${formInputCls()} ${c.wide ? 'min-w-[140px]' : 'min-w-[90px]'}`}
                  />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ContractDocumentFormPage() {
  const navigate = useNavigate();
  const basePath = useDocumentBasePath();
  const isFramework = useIsFrameworkContract();
  const [urlParams] = useSearchParams();
  const mode = urlParams.get('mode') || 'add';
  const contractId = urlParams.get('contractId') || '';
  const isEdit = mode === 'edit';
  const existingData = isEdit ? getContractDocumentById(contractId) : null;

  const sections = useMemo(() => {
    if (!isFramework) return baseSections;
    const next = [...baseSections];
    const feeIdx = next.findIndex((s) => s.key === 'fee');
    next.splice(feeIdx + 1, 0, { key: 'labor', label: '用工价格' });
    return next;
  }, [isFramework]);

  const [formData, setFormData] = useState<ContractDocument>(() => {
    const base = existingData || createEmptyContractDocument();
    const paymentConditions = normalizePaymentConditions(base.paymentConditions, {
      prepay: base.prepayCondition,
      progress: base.progressPayCondition,
      warranty: base.warrantyPayCondition,
    });
    const assessmentAgreements = existingData
      ? hydrateContractAssessmentAgreements(base.assessmentAgreements)
      : agreementsForContractType(base.businessType);
    return {
      ...base,
      partyA: { ...base.partyA, contactPhone: base.partyA?.contactPhone || '' },
      partyB: { ...base.partyB, contactPhone: base.partyB?.contactPhone || '' },
      involvedStages: [...(base.involvedStages || [])],
      laborPrices: [...(base.laborPrices || [])],
      paymentConditions,
      assessmentAgreements,
    };
  });
  const [feeLines, setFeeLines] = useState<ContractFeeLine[]>(
    () =>
      existingData?.feeLines?.length
        ? normalizeContractFeeLines(existingData.feeLines)
        : generateContractFeeLines(0).map((l) => ({ ...l, contractAmount: 0, amountExclTax: 0 }))
  );
  const [uploads, setUploads] = useState<AttachmentUploadMap>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState('');
  const [activeSection, setActiveSection] = useState('context');
  const [showDemandPick, setShowDemandPick] = useState(false);
  const [showAssessmentPick, setShowAssessmentPick] = useState(false);
  const [assessmentCheckedIds, setAssessmentCheckedIds] = useState<string[]>([]);
  const [taxOpenRow, setTaxOpenRow] = useState<string | null>(null);
  const [otherRemarkOpen, setOtherRemarkOpen] = useState(false);

  const attachConfigs = useMemo(() => getContractDocumentAttachmentConfigs(), []);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const attachRef = useRef<HTMLDivElement | null>(null);

  const buildDemoUploads = (doc: ContractDocument): AttachmentUploadMap => {
    const map: AttachmentUploadMap = {};
    const demoNames = [
      doc.attachments?.[0] || '技术协议.pdf',
      doc.bidLetterFile || '中标通知书.pdf',
      doc.attachments?.[1] || doc.contractTextFile || '',
    ];
    attachConfigs.forEach((cfg, idx) => {
      const name = demoNames[idx];
      map[cfg.id] = name ? [{ id: `${cfg.id}-demo`, name, size: 180000 + idx * 20000 }] : [];
    });
    return map;
  };

  const planDays = useMemo(
    () => calcDaysBetween(formData.planStartDate, formData.planEndDate),
    [formData.planStartDate, formData.planEndDate]
  );
  const feeTotals = useMemo(() => calcContractFeeTotals(feeLines), [feeLines]);

  useEffect(() => {
    if (existingData) {
      const paymentConditions = normalizePaymentConditions(existingData.paymentConditions, {
        prepay: existingData.prepayCondition,
        progress: existingData.progressPayCondition,
        warranty: existingData.warrantyPayCondition,
      });
      setFormData({
        ...existingData,
        partyA: { ...existingData.partyA, contactPhone: existingData.partyA?.contactPhone || '' },
        partyB: { ...existingData.partyB, contactPhone: existingData.partyB?.contactPhone || '' },
        involvedStages: [...(existingData.involvedStages || [])],
        laborPrices: [...(existingData.laborPrices || [])],
        paymentConditions,
        assessmentAgreements: hydrateContractAssessmentAgreements(existingData.assessmentAgreements),
      });
      setFeeLines(
        existingData.feeLines?.length
          ? normalizeContractFeeLines(existingData.feeLines)
          : generateContractFeeLines(existingData.contractAmount)
      );
      setAssessmentCheckedIds([]);
      setUploads(buildDemoUploads(existingData));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingData?.id]);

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

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const patch = <K extends keyof ContractDocument>(field: K, value: ContractDocument[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((e) => {
      const next = { ...e };
      delete next[String(field)];
      return next;
    });
  };

  const toggleInvolvedStage = (stage: string) => {
    setFormData((prev) => {
      const cur = prev.involvedStages || [];
      const next = cur.includes(stage) ? cur.filter((s) => s !== stage) : [...cur, stage];
      return { ...prev, involvedStages: next };
    });
  };

  const syncLegacyPaymentFields = (items: PaymentConditionItem[]) => {
    const findContent = (keyword: string) =>
      items.find((i) => i.title.includes(keyword))?.content || '';
    return {
      prepayCondition: findContent('预付'),
      progressPayCondition: findContent('进度'),
      warrantyPayCondition: findContent('质保'),
    };
  };

  const updatePaymentConditionContent = (id: string, value: string) => {
    setFormData((prev) => {
      const items = (prev.paymentConditions || []).map((item) =>
        item.id === id ? { ...item, content: value.slice(0, 1000) } : item,
      );
      return { ...prev, paymentConditions: items, ...syncLegacyPaymentFields(items) };
    });
  };

  const applyBusinessType = (businessType: string) => {
    const rows = agreementsForContractType(businessType);
    setFormData((prev) => ({ ...prev, businessType, assessmentAgreements: rows }));
    setAssessmentCheckedIds([]);
    showToast(`已按合同类型带入 ${rows.length} 项考核事项`);
  };

  const applyAssessmentAgreements = (rows: ContractAssessmentAgreement[]) => {
    setFormData((prev) => ({ ...prev, assessmentAgreements: rows }));
    setAssessmentCheckedIds([]);
    setShowAssessmentPick(false);
    showToast(rows.length > 0 ? `已选择 ${rows.length} 项考核事项` : '已清空考核约定');
  };

  const removeAssessmentAgreement = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      assessmentAgreements: (prev.assessmentAgreements || []).filter((a) => a.id !== id),
    }));
    setAssessmentCheckedIds((prev) => prev.filter((x) => x !== id));
  };

  const assessmentRows = formData.assessmentAgreements || [];
  const allAssessmentChecked =
    assessmentRows.length > 0 && assessmentRows.every((r) => assessmentCheckedIds.includes(r.id));

  const toggleAssessmentCheck = (id: string) => {
    setAssessmentCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleAllAssessmentCheck = () => {
    if (allAssessmentChecked) {
      setAssessmentCheckedIds([]);
      return;
    }
    setAssessmentCheckedIds(assessmentRows.map((r) => r.id));
  };

  const batchRemoveAssessmentAgreements = () => {
    if (assessmentCheckedIds.length === 0) {
      showToast('请先勾选要删除的考核事项');
      return;
    }
    const ok = window.confirm(`确认批量删除已选的 ${assessmentCheckedIds.length} 项考核事项？`);
    if (!ok) return;
    const idSet = new Set(assessmentCheckedIds);
    setFormData((prev) => ({
      ...prev,
      assessmentAgreements: (prev.assessmentAgreements || []).filter((a) => !idSet.has(a.id)),
    }));
    setAssessmentCheckedIds([]);
    showToast(`已批量删除 ${idSet.size} 项`);
  };

  const patchSuffix = (suffix: string) => {
    const next = suffix.slice(0, 30);
    setFormData((prev) => ({
      ...prev,
      contractNameSuffix: next,
      contractName: buildContractFullName(prev.projectName, next),
    }));
    setErrors((e) => {
      const nextErr = { ...e };
      delete nextErr.contractNameSuffix;
      return nextErr;
    });
  };

  const patchFee = (feeType: string, field: keyof ContractFeeLine, value: string | string[] | number) => {
    setFeeLines((prev) =>
      prev.map((l) => {
        if (l.feeType !== feeType) return l;
        const next = { ...l, [field]: value } as ContractFeeLine;
        if (field === 'contractAmount' || field === 'taxRates') {
          const amt = field === 'contractAmount' ? Number(value) || 0 : next.contractAmount;
          const rates = field === 'taxRates' ? (value as string[]) : next.taxRates;
          next.contractAmount = amt;
          next.taxRates = rates;
          next.amountExclTax = calcFeeAmountExclTax(amt, rates);
        }
        return next;
      })
    );
  };

  const toggleTaxRate = (feeType: string, rate: string) => {
    const line = feeLines.find((l) => l.feeType === feeType);
    if (!line) return;
    const has = line.taxRates.includes(rate);
    patchFee(feeType, 'taxRates', has ? line.taxRates.filter((r) => r !== rate) : [...line.taxRates, rate]);
  };

  const toggleOtherFeeRemark = (option: string) => {
    const line = feeLines.find((l) => l.feeType === '其他费');
    if (!line) return;
    const selected = parseOtherFeeRemarkOptions(line.remark);
    const next = selected.includes(option)
      ? selected.filter((s) => s !== option)
      : [...selected, option];
    patchFee('其他费', 'remark', formatOtherFeeRemarkOptions(next));
  };

  const applyDemand = ({ demand, project }: DemandSelectRow) => {
    const suffix = formData.contractNameSuffix || '';
    const lines = generateContractFeeLines(0, demand.demandAmount).map((l) => ({
      ...l,
      contractAmount: 0,
      amountExclTax: 0,
    }));
    setFormData((prev) => ({
      ...prev,
      demandId: demand.id,
      demandName: demand.demandName,
      demandNo: demand.demandNo,
      approvalNo: demand.approvalNo || project.approvalNo,
      projectName: project.name,
      implementUnit: project.implementUnit,
      projectManager: project.projectManager,
      applicant: demand.applicant || prev.applicant || '王小明',
      applyDept: demand.demandDept || prev.applyDept,
      applyTime: demand.applyTime || prev.applyTime,
      contractName: buildContractFullName(project.name, suffix),
      bidEvaluationDoc: `中标通知书(${demand.demandNo.replace(/\D/g, '') || '12341231'})`,
      bidBondAmount: Math.round(demand.demandAmount * 0.025 * 100) / 100,
      awardAmount: 0,
      quotationMethod: demand.quotationMethod || prev.quotationMethod || '',
      planStartDate: prev.planStartDate || project.startDate || '',
      planEndDate: prev.planEndDate || project.endDate || '',
    }));
    setFeeLines(lines);
    setShowDemandPick(false);
    setErrors((e) => {
      const next = { ...e };
      delete next.demandName;
      return next;
    });
    showToast('已带入需求及项目信息');
  };

  const validate = (forSubmit: boolean) => {
    const e: Record<string, string> = {};
    if (!formData.demandName.trim()) e.demandName = '请选择需求名称';
    if (!formData.projectName.trim()) e.projectName = '请先选择需求以带入项目信息';
    if (!formData.contractNameSuffix.trim()) e.contractNameSuffix = '请填写合同名称';
    else if (formData.contractNameSuffix.length > 30) e.contractNameSuffix = '合同名称后缀最多30字';
    if (!formData.currency) e.currency = '请选择币种';
    if (!formData.planStartDate) e.planStartDate = '请选择合同计划开工时间';
    if (!formData.planEndDate) e.planEndDate = '请选择合同计划完工时间';
    if (formData.planStartDate && formData.planEndDate && formData.planEndDate < formData.planStartDate) {
      e.planEndDate = '完工时间不能早于开工时间';
    }
    if (!formData.handlerDept || !formData.handlerName) e.handler = '请选择合同经办人';
    if (!formData.contractDate) e.contractDate = '请选择签订日期';
    if (!formData.signDept) e.signDept = '请选择签约部门';
    if (!formData.useDept) e.useDept = '请选择使用部门';
    if (feeTotals.contractAmount <= 0) e.fee = '合同金额合计须大于0';
    feeLines.forEach((l) => {
      if (l.contractAmount < 0) e[`fee_${l.feeType}`] = '合同金额不能为负';
      else if (!isFramework && l.contractAmount > l.availableAmount + 1e-9) {
        e[`fee_${l.feeType}`] = '不能大于可用金额';
      }
    });
    if (!formData.partyA.companyName.trim()) e.partyA = '请完善甲方企业名称';
    if (!formData.partyB.companyName.trim()) e.partyB = '请完善乙方企业名称';
    if (forSubmit) {
      attachConfigs
        .filter((c) => c.required)
        .forEach((c) => {
          if (!(uploads[c.id]?.length)) e[`attach_${c.id}`] = `请上传「${c.docName}」`;
        });
    }
    setErrors(e);
    return e;
  };

  const handleSave = () => {
    const e = validate(false);
    if (Object.keys(e).length) {
      showToast(Object.values(e)[0]);
      return;
    }
    showToast(isEdit ? '保存成功' : '保存成功，合同状态为暂存');
  };

  const handleSubmit = () => {
    const e = validate(true);
    if (Object.keys(e).length) {
      showToast(Object.values(e)[0]);
      if (Object.keys(e).some((k) => k.startsWith('attach_'))) {
        attachRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    showToast(isEdit ? '提交成功，已更新合同资料' : '提交成功，已推送至法务系统审核');
    setTimeout(() => {
      if (isEdit && contractId) navigate(`${basePath}/detail?contractId=${contractId}`);
      else navigate(basePath);
    }, 1200);
  };

  const scrollToSection = (key: string) => {
    setActiveSection(key);
    sectionRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <Layout>
      <div className="flex gap-5 pb-8">
        <div className="w-40 flex-shrink-0">
          <div className="sticky top-20 bg-white rounded-lg border border-steel-200 p-3">
            <div className="text-xs font-semibold text-steel-500 mb-2 tracking-wider">页面导航</div>
            <nav className="space-y-1">
              {sections.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => scrollToSection(s.key)}
                  className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors cursor-pointer whitespace-nowrap ${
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

        <div className="flex-1 space-y-4 min-w-0">
          <div className="flex items-center justify-between bg-white rounded-lg border border-steel-200 px-5 py-3">
            <div>
              <h1 className="text-lg font-semibold text-steel-800">{isEdit ? '合同编辑' : '合同新增'}</h1>
              <p className="text-xs text-steel-400 mt-0.5">先选择需求计划，系统自动带入项目信息后再完善合同资料</p>
            </div>
            <div className="flex items-center gap-2">
              {isEdit && contractId && (
                <button
                  type="button"
                  onClick={() => navigate(`${basePath}/detail?contractId=${contractId}`)}
                  className="px-3 py-1.5 text-sm text-slate-600 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  查看详情
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate(basePath)}
                className="px-4 py-1.5 text-sm text-steel-600 border border-steel-300 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-1.5 text-sm text-emerald-700 border border-emerald-300 rounded-md hover:bg-emerald-50 cursor-pointer"
              >
                保存
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
              >
                提交
              </button>
            </div>
          </div>

          {/* 项目信息（选择需求后自动带入） */}
          <div
            ref={(el) => { sectionRefs.current.context = el; }}
            data-section="context"
            className="bg-white rounded-lg border border-steel-200 px-5 py-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-x-8 gap-y-3 text-sm">
              {[
                ...(!isFramework
                  ? ([
                      ['项目名称', formData.projectName],
                      ['立项号', formData.approvalNo],
                      ['项目提报单位', formData.reportUnit],
                      ['实施主管部门', formData.implementUnit],
                      ['项目负责人', formData.projectManager],
                    ] as [string, string][])
                  : []),
                ['申请人', formData.applicant],
                ['申请部门', formData.applyDept],
                ['申请时间', formData.applyTime],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-2">
                  <span className="text-steel-400 w-[88px] flex-shrink-0 text-right">{label}</span>
                  <span className="text-steel-800">{value || '—'}</span>
                </div>
              ))}
            </div>
            {errors.projectName && <p className="text-xs text-red-500 mt-2">{errors.projectName}</p>}
          </div>

          <div ref={(el) => { sectionRefs.current.basic = el; }} data-section="basic">
            <FormSection title="合同基本资料" icon="ri-file-list-3-line" subtitle="带 * 为必填项">
              <div className={formRow2Cls}>
                <FormField label="需求名称" required fullWidth error={errors.demandName}>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.demandName}
                      readOnly
                      placeholder="请点击选择需求计划"
                      className={formInputCls(errors.demandName, { readonly: true })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowDemandPick(true)}
                      className="px-3 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 cursor-pointer whitespace-nowrap flex-shrink-0"
                    >
                      选择
                    </button>
                  </div>
                </FormField>

                <FormField label="合同名称" required fullWidth error={errors.contractNameSuffix}>
                  <div className="flex gap-0 rounded-md overflow-hidden border border-steel-200 focus-within:ring-2 focus-within:ring-primary-500/20 focus-within:border-primary-500">
                    <span className="px-3 py-2 text-sm bg-slate-100 text-steel-500 whitespace-nowrap max-w-[45%] truncate border-r border-steel-200">
                      {formData.projectName || '（项目名称自动带入）'}
                    </span>
                    <input
                      type="text"
                      value={formData.contractNameSuffix}
                      maxLength={30}
                      onChange={(e) => patchSuffix(e.target.value)}
                      placeholder="请输入，30字以内"
                      className="flex-1 px-3 py-2 text-sm border-0 focus:outline-none bg-white"
                    />
                  </div>
                  <p className="text-xs text-steel-400 mt-1">
                    完整名称：{buildContractFullName(formData.projectName, formData.contractNameSuffix) || '—'}
                    （后缀 {formData.contractNameSuffix.length}/30）
                  </p>
                </FormField>

                <FormField label="合同编号" required>
                  <input
                    type="text"
                    value={formData.contractNo || (isEdit ? '' : '（保存后自动生成）')}
                    readOnly
                    className={formInputCls(undefined, { readonly: true })}
                  />
                </FormField>
                <FormField label="币种" required error={errors.currency}>
                  <select
                    value={formData.currency}
                    onChange={(e) => patch('currency', e.target.value)}
                    className={formInputCls(errors.currency)}
                  >
                    {contractCurrencies.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="合同类型">
                  <select
                    value={formData.businessType}
                    onChange={(e) => applyBusinessType(e.target.value)}
                    className={formInputCls() + ' cursor-pointer'}
                  >
                    {contractBusinessTypes.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="报价方式">
                  <select
                    value={formData.quotationMethod || ''}
                    onChange={(e) => patch('quotationMethod', e.target.value)}
                    className={formInputCls() + ' cursor-pointer'}
                  >
                    <option value="">请选择</option>
                    {quotationMethods.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </FormField>
                {!isFramework && (
                  <FormField label="涉及阶段" fullWidth>
                    <div className="flex flex-wrap items-center gap-5 py-1.5">
                      {CONTRACT_INVOLVED_STAGES.map((stage) => {
                        const checked = (formData.involvedStages || []).includes(stage);
                        return (
                          <label
                            key={stage}
                            className="inline-flex items-center gap-2 text-sm text-steel-700 cursor-pointer select-none"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleInvolvedStage(stage)}
                              className="w-4 h-4 rounded border-steel-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                            />
                            {stage}
                          </label>
                        );
                      })}
                    </div>
                  </FormField>
                )}
                <FormField label="合同计划开工时间" required error={errors.planStartDate}>
                  <input
                    type="date"
                    value={formData.planStartDate}
                    onChange={(e) => patch('planStartDate', e.target.value)}
                    className={formInputCls(errors.planStartDate)}
                  />
                </FormField>
                <FormField label="合同计划完工时间" required error={errors.planEndDate}>
                  <div className="flex items-center gap-3">
                    <input
                      type="date"
                      value={formData.planEndDate}
                      onChange={(e) => patch('planEndDate', e.target.value)}
                      className={formInputCls(errors.planEndDate)}
                    />
                    <span className="text-sm text-red-600 whitespace-nowrap">合计工期：{planDays || '—'}天</span>
                  </div>
                </FormField>
                <FormField label="合同经办人" required error={errors.handler}>
                  <div className="flex gap-2">
                    <select
                      value={formData.handlerDept}
                      onChange={(e) => patch('handlerDept', e.target.value)}
                      className={formInputCls(errors.handler)}
                    >
                      <option value="">选择部门</option>
                      {handlerDepts.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                    <select
                      value={formData.handlerName}
                      onChange={(e) => patch('handlerName', e.target.value)}
                      className={formInputCls(errors.handler)}
                    >
                      <option value="">选择人员</option>
                      {handlerNames.map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                </FormField>
                <FormField label="签订日期" required error={errors.contractDate}>
                  <input
                    type="date"
                    value={formData.contractDate}
                    onChange={(e) => patch('contractDate', e.target.value)}
                    className={formInputCls(errors.contractDate)}
                  />
                </FormField>
                <FormField label="签约部门" required error={errors.signDept}>
                  <select
                    value={formData.signDept}
                    onChange={(e) => patch('signDept', e.target.value)}
                    className={formInputCls(errors.signDept)}
                  >
                    <option value="">请选择</option>
                    {signDepts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="使用部门" required error={errors.useDept}>
                  <select
                    value={formData.useDept}
                    onChange={(e) => patch('useDept', e.target.value)}
                    className={formInputCls(errors.useDept)}
                  >
                    <option value="">请选择</option>
                    {useDepts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="中标通知书">
                  <input
                    type="text"
                    value={formData.bidEvaluationDoc || '—'}
                    readOnly
                    className={formInputCls(undefined, { readonly: true })}
                  />
                </FormField>
                <FormField label="招标保证金">
                  <input
                    type="text"
                    value={formData.bidBondAmount ? formatCurrency(formData.bidBondAmount) : '—'}
                    readOnly
                    className={formInputCls(undefined, { readonly: true })}
                  />
                </FormField>
              </div>
            </FormSection>
          </div>

          <div ref={(el) => { sectionRefs.current.fee = el; }} data-section="fee">
            <FormSection
              title="合同费用概算"
              icon="ri-money-cny-circle-line"
              subtitle={`中标总额: ${formatCurrency(formData.awardAmount || feeTotals.contractAmount)}`}
              bodyClassName="p-0"
            >
              {errors.fee && <p className="px-5 pt-3 text-xs text-red-500">{errors.fee}</p>}
              <div className="overflow-x-auto">
                <table className={`w-full text-sm ${isFramework ? 'min-w-[980px]' : 'min-w-[1240px]'}`}>
                  <thead>
                    <tr className="bg-slate-50 text-xs text-steel-600 border-b border-steel-200">
                      <th className="px-3 py-2.5 text-left font-semibold whitespace-nowrap">费用名称</th>
                      <th className="px-3 py-2.5 text-left font-semibold whitespace-nowrap min-w-[160px]">备注</th>
                      {!isFramework && (
                        <>
                          <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">项目实际金额(元)</th>
                          <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">占用金额(元)</th>
                          <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">可用金额(元)</th>
                        </>
                      )}
                      <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">
                        {isFramework ? '需求金额(元)' : '当前需求占用金额(元)'}
                      </th>
                      <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">合同金额(元)</th>
                      <th className="px-3 py-2.5 text-left font-semibold whitespace-nowrap">税率(多选)</th>
                      <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">不含税金额(元)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feeLines.map((line) => (
                      <tr key={line.feeType} className="border-b border-slate-100">
                        <td className="px-3 py-2 text-steel-700 whitespace-nowrap">{line.feeType}</td>
                        <td className="px-3 py-2 relative">
                          {line.feeType === '其他费' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => setOtherRemarkOpen((v) => !v)}
                                className="w-full min-w-[160px] px-2 py-1.5 text-left text-sm border border-steel-200 rounded-md bg-white hover:bg-slate-50 cursor-pointer"
                              >
                                {parseOtherFeeRemarkOptions(line.remark).length
                                  ? parseOtherFeeRemarkOptions(line.remark).join('、')
                                  : '请选择（可多选）'}
                              </button>
                              {otherRemarkOpen && (
                                <div className="absolute z-20 mt-1 w-44 bg-white border border-steel-200 rounded-md shadow-lg p-2 space-y-1">
                                  {OTHER_FEE_REMARK_OPTIONS.map((opt) => {
                                    const checked = parseOtherFeeRemarkOptions(line.remark).includes(opt);
                                    return (
                                      <label
                                        key={opt}
                                        className="flex items-center gap-2 text-sm text-steel-700 cursor-pointer px-1 py-0.5 hover:bg-slate-50 rounded"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={checked}
                                          onChange={() => toggleOtherFeeRemark(opt)}
                                        />
                                        {opt}
                                      </label>
                                    );
                                  })}
                                </div>
                              )}
                            </>
                          ) : (
                            <input
                              type="text"
                              value={line.remark || ''}
                              maxLength={20}
                              onChange={(e) =>
                                patchFee(line.feeType, 'remark', e.target.value.slice(0, 20))
                              }
                              className={formInputCls()}
                              placeholder="请输入当前费用包含的细项"
                            />
                          )}
                        </td>
                        {!isFramework && (
                          <>
                            <td className="px-3 py-2 text-right font-mono text-steel-600">{formatCurrency(line.projectActualAmount)}</td>
                            <td className="px-3 py-2 text-right font-mono text-steel-600">{formatCurrency(line.occupiedAmount)}</td>
                            <td className="px-3 py-2 text-right font-mono text-emerald-700">{formatCurrency(line.availableAmount)}</td>
                          </>
                        )}
                        <td className="px-3 py-2 text-right font-mono text-steel-600">{formatCurrency(line.currentDemandOccupied)}</td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            step="0.01"
                            value={line.contractAmount || ''}
                            onChange={(e) =>
                              patchFee(line.feeType, 'contractAmount', e.target.value === '' ? 0 : Number(e.target.value))
                            }
                            className={`${formInputCls(errors[`fee_${line.feeType}`])} text-right font-mono`}
                          />
                        </td>
                        <td className="px-3 py-2 relative">
                          <button
                            type="button"
                            onClick={() => setTaxOpenRow(taxOpenRow === line.feeType ? null : line.feeType)}
                            className="w-full px-2 py-1.5 text-left text-sm border border-steel-200 rounded-md bg-white hover:bg-slate-50 cursor-pointer"
                          >
                            {line.taxRates.length ? line.taxRates.join('、') : '请选择'}
                          </button>
                          {taxOpenRow === line.feeType && (
                            <div className="absolute z-20 mt-1 w-40 bg-white border border-steel-200 rounded-md shadow-lg p-2 space-y-1">
                              {feeTaxRateOptions.map((rate) => (
                                <label key={rate} className="flex items-center gap-2 text-sm text-steel-700 cursor-pointer px-1 py-0.5 hover:bg-slate-50 rounded">
                                  <input
                                    type="checkbox"
                                    checked={line.taxRates.includes(rate)}
                                    onChange={() => toggleTaxRate(line.feeType, rate)}
                                  />
                                  {rate}
                                </label>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-steel-700">{formatCurrency(line.amountExclTax)}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-medium">
                      <td className="px-3 py-2.5 text-steel-800">合计</td>
                      <td colSpan={isFramework ? 2 : 5} />
                      <td className="px-3 py-2.5 text-right font-mono text-red-600">{formatCurrency(feeTotals.contractAmount)}</td>
                      <td />
                      <td className="px-3 py-2.5 text-right font-mono text-red-600">{formatCurrency(feeTotals.amountExclTax)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </FormSection>
          </div>

          {isFramework && (
            <LaborPriceSection
              rows={formData.laborPrices || []}
              onChange={(next: ContractLaborPriceRow[]) =>
                setFormData((prev) => ({ ...prev, laborPrices: next }))
              }
              sectionRef={(el) => {
                sectionRefs.current.labor = el;
              }}
            />
          )}

          <div ref={(el) => { sectionRefs.current.payment = el; }} data-section="payment">
            <FormSection
              title="付款条件"
              icon="ri-file-text-line"
              subtitle="未涉及的付款项无需输入付款条件，涉及到的付款项写明详细付款条件。"
            >
              <div className="space-y-4">
                {(formData.paymentConditions || []).map((item) => (
                  <div key={item.id} className="space-y-4">
                    {item.id === 'pc-prepay' && (
                      <div className={formRow2Cls}>
                        {FEE_PREPAY_AMOUNT_FIELDS.map((f) => {
                          const feeContractAmt =
                            feeLines.find((l) => l.feeType === f.feeType)?.contractAmount || 0;
                          const amount = Number(formData[f.key]) || 0;
                          const ratioText = calcFeePrepayRatioPercent(amount, feeContractAmt);
                          return (
                            <FormField key={f.key} label={f.label}>
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  min={0}
                                  step="0.01"
                                  value={formData[f.key] || ''}
                                  onChange={(e) =>
                                    patch(f.key, e.target.value === '' ? 0 : Number(e.target.value) || 0)
                                  }
                                  placeholder="请输入"
                                  className={`${formInputCls()} flex-1 min-w-0`}
                                />
                                <span className="text-sm text-sky-700 tabular-nums font-semibold whitespace-nowrap w-16 text-right">
                                  {ratioText}
                                </span>
                              </div>
                            </FormField>
                          );
                        })}
                      </div>
                    )}
                    {item.id === 'pc-performance' && (
                      <div className={formRow2Cls}>
                        {FEE_WARRANTY_RATIO_FIELDS.map((f) => (
                          <FormField key={f.key} label={f.label}>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                step="0.01"
                                value={formData[f.key] || ''}
                                onChange={(e) =>
                                  patch(
                                    f.key,
                                    e.target.value === '' ? 0 : Number(e.target.value) || 0,
                                  )
                                }
                                placeholder="请输入"
                                className={`${formInputCls()} flex-1 min-w-0`}
                              />
                              <span className="text-sm text-steel-500 shrink-0">%</span>
                            </div>
                          </FormField>
                        ))}
                      </div>
                    )}
                    <FormField label={item.title} fullWidth topAlign>
                      <textarea
                        rows={3}
                        maxLength={1000}
                        value={item.content}
                        onChange={(e) => updatePaymentConditionContent(item.id, e.target.value)}
                        placeholder="涉及本项时请写明详细付款条件（比例、申报与支付要求等），限制1000字"
                        className={formInputCls() + ' resize-y min-h-[72px]'}
                      />
                      <p className="text-xs text-steel-400 mt-1 text-right">{item.content.length}/1000</p>
                    </FormField>
                  </div>
                ))}
                <div className={formRow2Cls}>
                  <FormField label="承兑比例">
                    <input
                      type="number"
                      step="0.01"
                      value={formData.acceptanceRatio || ''}
                      onChange={(e) => patch('acceptanceRatio', Number(e.target.value) || 0)}
                      className={formInputCls()}
                    />
                  </FormField>
                  <FormField label="电汇比例">
                    <input
                      type="number"
                      step="0.01"
                      value={formData.wireTransferRatio || ''}
                      onChange={(e) => patch('wireTransferRatio', Number(e.target.value) || 0)}
                      className={formInputCls()}
                    />
                  </FormField>
                </div>
              </div>
            </FormSection>
          </div>

          <div ref={(el) => { sectionRefs.current.assessment = el; }} data-section="assessment">
            <FormSection
              title="合同考核约定"
              icon="ri-file-warning-line"
              subtitle="按当前合同类型自动带入考核事项；可勾选批量删除，或从考核库中选择"
            >
              <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                <p className="text-xs text-steel-400">
                  已绑定 {assessmentRows.length} 项 · 合同类型：
                  {formData.businessType || '—'}
                  {assessmentCheckedIds.length > 0 && (
                    <span className="ml-2 text-sky-600">已勾选 {assessmentCheckedIds.length} 项</span>
                  )}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={batchRemoveAssessmentAgreements}
                    disabled={assessmentCheckedIds.length === 0}
                    className="px-3 py-1.5 text-sm text-red-600 border border-red-200 rounded-md hover:bg-red-50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <i className="ri-delete-bin-line mr-1" />
                    批量删除
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAssessmentPick(true)}
                    className="px-3 py-1.5 text-sm text-sky-700 border border-sky-200 rounded-md hover:bg-sky-50 cursor-pointer"
                  >
                    <i className="ri-add-line mr-1" />
                    从考核库中选择
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto border border-steel-200 rounded-lg">
                <table className="w-full text-sm min-w-[1000px]">
                  <thead className="bg-slate-50">
                    <tr className="border-b border-steel-200">
                      <th className="px-3 py-2 text-center w-10">
                        <input
                          type="checkbox"
                          checked={allAssessmentChecked}
                          onChange={toggleAllAssessmentCheck}
                          className="cursor-pointer"
                          disabled={assessmentRows.length === 0}
                        />
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600 w-14">序号</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600">编号</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600">考核事项</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600">考核类型</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600">合同类型</th>
                      <th className="px-3 py-2 text-right text-xs font-semibold text-steel-600">考核金额（元）</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600">考核事项详情</th>
                      <th className="px-3 py-2 text-center text-xs font-semibold text-steel-600">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assessmentRows.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="px-3 py-8 text-center text-sm text-steel-400">
                          暂无考核约定，可切换合同类型自动带入，或点击「从考核库中选择」
                        </td>
                      </tr>
                    ) : (
                      assessmentRows.map((row, idx) => (
                        <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="px-3 py-2 text-center">
                            <input
                              type="checkbox"
                              checked={assessmentCheckedIds.includes(row.id)}
                              onChange={() => toggleAssessmentCheck(row.id)}
                              className="cursor-pointer"
                            />
                          </td>
                          <td className="px-3 py-2 text-steel-500">{idx + 1}</td>
                          <td className="px-3 py-2 font-mono whitespace-nowrap">{row.code}</td>
                          <td className="px-3 py-2 font-medium">{row.shortName}</td>
                          <td className="px-3 py-2">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                                assessmentTypeStyle[row.assessmentType]
                              }`}
                            >
                              {row.assessmentType}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-steel-600 max-w-[160px]">
                            <span
                              className="line-clamp-2"
                              title={(row.contractTypes || []).join('、')}
                            >
                              {formatAssessmentContractTypes(row.contractTypes)}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-right font-mono whitespace-nowrap">
                            {formatAssessmentAmount(row.amountYuan)}
                          </td>
                          <td className="px-3 py-2 max-w-[220px]">
                            <span className="line-clamp-2" title={row.detail}>
                              {row.detail}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-center">
                            <button
                              type="button"
                              onClick={() => removeAssessmentAgreement(row.id)}
                              className="text-sm text-red-600 hover:underline cursor-pointer"
                            >
                              删除
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </FormSection>
          </div>

          <div ref={(el) => { sectionRefs.current.party = el; }} data-section="party">
            <FormSection title="签约信息" icon="ri-building-4-line">
              {(errors.partyA || errors.partyB) && (
                <p className="text-xs text-red-500">{errors.partyA || errors.partyB}</p>
              )}
              <div className="space-y-4">
                <PartyTable title="甲方" party={formData.partyA} onChange={(p) => patch('partyA', p)} />
                <PartyTable
                  title="乙方"
                  party={formData.partyB}
                  onChange={(p) => {
                    patch('partyB', p);
                    patch('contractorName', p.companyName);
                    patch('partyBManager', p.contact || p.legalRep);
                  }}
                />
              </div>
            </FormSection>
          </div>

          <div ref={(el) => { sectionRefs.current.body = el; }} data-section="body">
            <FormSection title="合同正文" icon="ri-article-line" subtitle="演示预览">
              <div className="rounded-md border border-steel-200 bg-slate-50/60 p-5 max-h-[320px] overflow-y-auto">
                <h4 className="text-center text-base font-semibold text-steel-800 mb-4">产品销售合同</h4>
                <div className="space-y-3 text-sm text-steel-600 leading-relaxed">
                  <p>甲方：{formData.partyA.companyName || '—'}</p>
                  <p>乙方：{formData.partyB.companyName || '—'}</p>
                  <p>
                    就「{buildContractFullName(formData.projectName, formData.contractNameSuffix) || '本项目'}」达成如下协议。
                    需求：{formData.demandName || '—'}（{formData.demandNo || '—'}）。
                  </p>
                  <p>
                    合同含税金额 {formatCurrency(feeTotals.contractAmount)} 元，不含税金额 {formatCurrency(feeTotals.amountExclTax)} 元；
                    计划工期 {planDays || '—'} 天。
                  </p>
                </div>
              </div>
            </FormSection>
          </div>

          <div
            ref={(el) => {
              sectionRefs.current.attach = el;
              attachRef.current = el;
            }}
            data-section="attach"
          >
            <AttachmentUploadSection
              majorType="多选"
              configs={attachConfigs}
              uploads={uploads}
              onChange={setUploads}
              errors={errors}
              sourceLabel="依据项目档案配置 · 合同资料管理"
            />
          </div>
        </div>
      </div>

      {showDemandPick && (
        <DemandSelectModal onClose={() => setShowDemandPick(false)} onSelect={applyDemand} />
      )}

      <AssessmentSelectModal
        open={showAssessmentPick}
        contractType={formData.businessType}
        selected={(formData.assessmentAgreements || []) as ContractAssessmentAgreement[]}
        onClose={() => setShowAssessmentPick(false)}
        onConfirm={applyAssessmentAgreements}
      />

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 bg-steel-800 text-white text-sm rounded-md shadow-lg">
          {toast}
        </div>
      )}
    </Layout>
  );
}
