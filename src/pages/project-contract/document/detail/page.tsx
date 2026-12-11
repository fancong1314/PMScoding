import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDocumentBasePath, useIsFrameworkContract } from '../useDocumentBasePath';
import Layout from '@/components/feature/Layout';
import { FormSection, FormViewItem, formRow2Cls } from '@/components/feature/FormLayout';
import AttachmentUploadSection, {
  type AttachmentUploadMap,
} from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import { getContractDocumentAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import {
  buildContractFullName,
  calcContractFeeTotals,
  calcDaysBetween,
  calcFeePrepayRatioPercent,
  FEE_PREPAY_AMOUNT_FIELDS,
  FEE_WARRANTY_RATIO_FIELDS,
  formatCurrency,
  getContractDocumentById,
  normalizeContractFeeLines,
  normalizePaymentConditions,
  type ContractParty,
} from '@/mocks/contractDocumentMocks';
import LaborPriceSection from '../components/LaborPriceSection';
import {
  assessmentTypeStyle,
  formatAssessmentAmount,
  formatAssessmentContractTypes,
  hydrateContractAssessmentAgreements,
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

const statusCls: Record<string, string> = {
  已确认: 'bg-emerald-50 text-emerald-700',
  待确认: 'bg-amber-50 text-amber-700',
  已结案: 'bg-blue-50 text-blue-700',
  已核销: 'bg-violet-50 text-violet-700',
  已抛送: 'bg-slate-100 text-slate-600',
};

function PartyReadonly({ title, party }: { title: string; party: ContractParty }) {
  const cols: { key: keyof ContractParty; label: string }[] = [
    { key: 'companyName', label: '企业名称' },
    { key: 'taxNo', label: '税号' },
    { key: 'bankName', label: '开户银行' },
    { key: 'bankAccount', label: '银行账号' },
    { key: 'address', label: '地址' },
    { key: 'legalRep', label: '法定代表人' },
    { key: 'phone', label: '电话' },
    { key: 'email', label: '邮箱' },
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
                <td key={c.key} className="px-2 py-2.5 text-steel-700 whitespace-nowrap">
                  {party?.[c.key] || '—'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ContractDocumentDetailPage() {
  const navigate = useNavigate();
  const basePath = useDocumentBasePath();
  const isFramework = useIsFrameworkContract();
  const [params] = useSearchParams();
  const contractId = params.get('contractId') || '';
  const contract = useMemo(() => getContractDocumentById(contractId), [contractId]);

  const sections = useMemo(() => {
    if (!isFramework) return baseSections;
    const next = [...baseSections];
    const feeIdx = next.findIndex((s) => s.key === 'fee');
    next.splice(feeIdx + 1, 0, { key: 'labor', label: '用工价格' });
    return next;
  }, [isFramework]);

  const attachConfigs = useMemo(() => getContractDocumentAttachmentConfigs(), []);
  const [activeSection, setActiveSection] = useState('context');
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const feeLines = useMemo(
    () => (contract ? normalizeContractFeeLines(contract.feeLines) : []),
    [contract],
  );
  const feeTotals = useMemo(() => calcContractFeeTotals(feeLines), [feeLines]);
  const assessmentRows = useMemo(
    () => (contract ? hydrateContractAssessmentAgreements(contract.assessmentAgreements) : []),
    [contract],
  );
  const planDays = contract ? calcDaysBetween(contract.planStartDate, contract.planEndDate) : 0;
  const fullName = contract
    ? buildContractFullName(contract.projectName, contract.contractNameSuffix) || contract.contractName
    : '';

  const uploads = useMemo<AttachmentUploadMap>(() => {
    if (!contract) return {};
    const map: AttachmentUploadMap = {};
    const demoNames = [
      contract.attachments?.[0] || '技术协议.pdf',
      contract.bidLetterFile || '中标通知书.pdf',
      contract.attachments?.[1] || contract.contractTextFile || '',
    ];
    attachConfigs.forEach((cfg, idx) => {
      const name = demoNames[idx];
      map[cfg.id] = name ? [{ id: `${cfg.id}-demo`, name, size: 180000 + idx * 20000 }] : [];
    });
    return map;
  }, [attachConfigs, contract]);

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
  }, [contract]);

  const scrollToSection = (key: string) => {
    setActiveSection(key);
    sectionRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (!contract) {
    return (
      <Layout>
        <div className="bg-white rounded-lg border border-steel-200 p-10 text-center">
          <p className="text-sm text-steel-500 mb-4">未找到合同资料，请返回列表重试</p>
          <button
            type="button"
            onClick={() => navigate(basePath)}
            className="px-4 py-2 text-sm text-white rounded-md cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
          >
            返回列表
          </button>
        </div>
      </Layout>
    );
  }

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
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg font-semibold text-steel-800">合同详情</h1>
                <span className={`px-2 py-0.5 rounded text-xs ${statusCls[contract.contractStatus] || 'bg-slate-100 text-slate-600'}`}>
                  {contract.contractStatus}
                </span>
                <span className="text-xs text-steel-400 font-mono">{contract.contractNo}</span>
              </div>
              <p className="text-xs text-steel-400 mt-0.5 truncate">{fullName}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => navigate(`${basePath}/form?mode=edit&contractId=${contract.id}`)}
                className="px-3 py-1.5 text-sm text-blue-700 border border-blue-200 rounded-md hover:bg-blue-50 cursor-pointer whitespace-nowrap"
              >
                编辑
              </button>
              <button
                type="button"
                onClick={() => navigate(basePath)}
                className="px-4 py-1.5 text-sm text-steel-600 border border-steel-300 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                返回
              </button>
            </div>
          </div>

          <div
            ref={(el) => { sectionRefs.current.context = el; }}
            data-section="context"
            className="bg-white rounded-lg border border-steel-200 px-5 py-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-x-8 gap-y-3 text-sm">
              {[
                ...(!isFramework
                  ? ([
                      ['项目名称', contract.projectName],
                      ['立项号', contract.approvalNo],
                      ['项目提报单位', contract.reportUnit],
                      ['实施主管部门', contract.implementUnit],
                      ['项目负责人', contract.projectManager],
                    ] as [string, string][])
                  : []),
                ['申请人', contract.applicant],
                ['申请部门', contract.applyDept],
                ['申请时间', contract.applyTime],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-2">
                  <span className="text-steel-400 w-[88px] flex-shrink-0 text-right">{label}</span>
                  <span className="text-steel-800">{value || '—'}</span>
                </div>
              ))}
            </div>
          </div>

          <div ref={(el) => { sectionRefs.current.basic = el; }} data-section="basic">
            <FormSection title="合同基本资料" icon="ri-file-list-3-line">
              <div className={formRow2Cls}>
                <FormViewItem label="需求名称" value={`${contract.demandName || '—'}${contract.demandNo ? `（${contract.demandNo}）` : ''}`} fullWidth />
                <FormViewItem label="合同名称" value={fullName} fullWidth />
                <FormViewItem label="合同编号" value={contract.contractNo} />
                <FormViewItem label="币种" value={contract.currency} />
                <FormViewItem label="合同类型" value={contract.businessType} />
                <FormViewItem label="报价方式" value={contract.quotationMethod || '—'} />
                {!isFramework && (
                  <FormViewItem
                    label="涉及阶段"
                    fullWidth
                    value={
                      (contract.involvedStages || []).length > 0
                        ? (contract.involvedStages || []).join('、')
                        : '—'
                    }
                  />
                )}
                <FormViewItem label="合同计划开工时间" value={contract.planStartDate} />
                <FormViewItem
                  label="合同计划完工时间"
                  value={
                    <span>
                      {contract.planEndDate || '—'}
                      <span className="text-red-600 ml-3 font-normal">合计工期：{planDays || '—'}天</span>
                    </span>
                  }
                />
                <FormViewItem
                  label="合同经办人"
                  value={[contract.handlerDept, contract.handlerName].filter(Boolean).join(' / ') || '—'}
                />
                <FormViewItem label="签订日期" value={contract.contractDate} />
                <FormViewItem label="签约部门" value={contract.signDept} />
                <FormViewItem label="使用部门" value={contract.useDept} />
                <FormViewItem label="中标通知书" value={contract.bidEvaluationDoc} />
                <FormViewItem label="招标保证金" value={formatCurrency(contract.bidBondAmount)} />
              </div>
            </FormSection>
          </div>

          <div ref={(el) => { sectionRefs.current.fee = el; }} data-section="fee">
            <FormSection
              title="合同费用概算"
              icon="ri-money-cny-circle-line"
              subtitle={`中标总额: ${formatCurrency(contract.awardAmount || feeTotals.contractAmount)}`}
              bodyClassName="p-0"
            >
              <div className="overflow-x-auto">
                <table className={`w-full text-sm ${isFramework ? 'min-w-[980px]' : 'min-w-[1240px]'}`}>
                  <thead>
                    <tr className="bg-slate-50 text-xs text-steel-600 border-b border-steel-200">
                      <th className="px-3 py-2.5 text-left font-semibold">费用名称</th>
                      <th className="px-3 py-2.5 text-left font-semibold">备注</th>
                      {!isFramework && (
                        <>
                          <th className="px-3 py-2.5 text-right font-semibold">项目实际金额(元)</th>
                          <th className="px-3 py-2.5 text-right font-semibold">占用金额(元)</th>
                          <th className="px-3 py-2.5 text-right font-semibold">可用金额(元)</th>
                        </>
                      )}
                      <th className="px-3 py-2.5 text-right font-semibold">
                        {isFramework ? '需求金额(元)' : '当前需求占用金额(元)'}
                      </th>
                      <th className="px-3 py-2.5 text-right font-semibold">合同金额(元)</th>
                      <th className="px-3 py-2.5 text-left font-semibold">税率</th>
                      <th className="px-3 py-2.5 text-right font-semibold">不含税金额(元)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feeLines.map((line) => (
                      <tr key={line.feeType} className="border-b border-slate-100">
                        <td className="px-3 py-2.5">{line.feeType}</td>
                        <td className="px-3 py-2.5 text-steel-600 max-w-[180px]">
                          {line.remark || '—'}
                        </td>
                        {!isFramework && (
                          <>
                            <td className="px-3 py-2.5 text-right font-mono">{formatCurrency(line.projectActualAmount)}</td>
                            <td className="px-3 py-2.5 text-right font-mono">{formatCurrency(line.occupiedAmount)}</td>
                            <td className="px-3 py-2.5 text-right font-mono text-emerald-700">{formatCurrency(line.availableAmount)}</td>
                          </>
                        )}
                        <td className="px-3 py-2.5 text-right font-mono">{formatCurrency(line.currentDemandOccupied)}</td>
                        <td className="px-3 py-2.5 text-right font-mono font-medium">{formatCurrency(line.contractAmount)}</td>
                        <td className="px-3 py-2.5">{line.taxRates?.join('、') || '—'}</td>
                        <td className="px-3 py-2.5 text-right font-mono">{formatCurrency(line.amountExclTax)}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-medium">
                      <td className="px-3 py-2.5">合计</td>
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
              rows={contract.laborPrices || []}
              readonly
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
              <div className="space-y-3">
                {normalizePaymentConditions(contract.paymentConditions, {
                  prepay: contract.prepayCondition,
                  progress: contract.progressPayCondition,
                  warranty: contract.warrantyPayCondition,
                }).map((item) => (
                  <div key={item.id} className="space-y-3">
                    {item.id === 'pc-prepay' && (
                      <div className={formRow2Cls}>
                        {FEE_PREPAY_AMOUNT_FIELDS.map((f) => {
                          const feeContractAmt =
                            feeLines.find((l) => l.feeType === f.feeType)?.contractAmount || 0;
                          const amount = Number(contract[f.key]) || 0;
                          const ratioText = calcFeePrepayRatioPercent(amount, feeContractAmt);
                          return (
                            <FormViewItem
                              key={f.key}
                              label={f.label}
                              value={
                                <span className="inline-flex items-center gap-2">
                                  <span className="tabular-nums">{formatCurrency(amount)}</span>
                                  <span className="text-sky-700 font-semibold tabular-nums">{ratioText}</span>
                                </span>
                              }
                            />
                          );
                        })}
                      </div>
                    )}
                    {item.id === 'pc-performance' && (
                      <div className={formRow2Cls}>
                        {FEE_WARRANTY_RATIO_FIELDS.map((f) => (
                          <FormViewItem
                            key={f.key}
                            label={f.label}
                            value={
                              Number(contract[f.key]) > 0 || contract[f.key] === 0
                                ? `${contract[f.key]}%`
                                : '—'
                            }
                          />
                        ))}
                      </div>
                    )}
                    <FormViewItem
                      label={item.title}
                      fullWidth
                      multiline
                      value={item.content || '—'}
                    />
                  </div>
                ))}
                <div className={formRow2Cls}>
                  <FormViewItem label="承兑比例" value={`${contract.acceptanceRatio ?? 0}`} />
                  <FormViewItem label="电汇比例" value={`${contract.wireTransferRatio ?? 0}`} />
                </div>
              </div>
            </FormSection>
          </div>

          <div ref={(el) => { sectionRefs.current.assessment = el; }} data-section="assessment">
            <FormSection
              title="合同考核约定"
              icon="ri-file-warning-line"
              subtitle={`共 ${assessmentRows.length} 项 · 合同类型：${contract.businessType || '—'}`}
            >
              <div className="overflow-x-auto border border-steel-200 rounded-lg">
                <table className="w-full text-sm min-w-[1000px]">
                  <thead className="bg-slate-50">
                    <tr className="border-b border-steel-200">
                      <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600 w-14">序号</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600">编号</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600">考核事项</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600">考核类型</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600">合同类型</th>
                      <th className="px-3 py-2 text-right text-xs font-semibold text-steel-600">考核金额（元）</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600">考核事项详情</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assessmentRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-3 py-8 text-center text-sm text-steel-400">
                          暂无考核约定
                        </td>
                      </tr>
                    ) : (
                      assessmentRows.map((row, idx) => (
                        <tr key={row.id} className="border-b border-slate-100">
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
                              {row.detail || '—'}
                            </span>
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
              <div className="space-y-4">
                <PartyReadonly title="甲方" party={contract.partyA} />
                <PartyReadonly title="乙方" party={contract.partyB} />
              </div>
            </FormSection>
          </div>

          <div ref={(el) => { sectionRefs.current.body = el; }} data-section="body">
            <FormSection title="合同正文" icon="ri-article-line">
              <div className="rounded-md border border-steel-200 bg-slate-50/60 p-5 max-h-[320px] overflow-y-auto">
                <h4 className="text-center text-base font-semibold text-steel-800 mb-4">产品销售合同</h4>
                <div className="space-y-3 text-sm text-steel-600 leading-relaxed">
                  <p>甲方：{contract.partyA?.companyName || '—'}</p>
                  <p>乙方：{contract.partyB?.companyName || '—'}</p>
                  <p>
                    就「{fullName || '本项目'}」达成协议。需求：{contract.demandName || '—'}（{contract.demandNo || '—'}）。
                  </p>
                  <p>
                    含税金额 {formatCurrency(feeTotals.contractAmount)} 元，不含税 {formatCurrency(feeTotals.amountExclTax)} 元；
                    合计工期 {planDays || '—'} 天。
                  </p>
                </div>
              </div>
            </FormSection>
          </div>

          <div ref={(el) => { sectionRefs.current.attach = el; }} data-section="attach">
            <AttachmentUploadSection
              majorType="多选"
              configs={attachConfigs}
              uploads={uploads}
              onChange={() => undefined}
              readonly
              sourceLabel="依据项目档案配置 · 合同资料管理"
            />
          </div>
        </div>
      </div>
    </Layout>
  );
}
