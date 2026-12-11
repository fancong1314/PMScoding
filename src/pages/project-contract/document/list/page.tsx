import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  buildContractFullName,
  calcDaysBetween,
  CONTRACT_AMOUNT_FIELD_TIPS,
  contractBusinessTypes,
  contractDocuments,
  contractDocStatuses,
  formatCurrency,
  getContractTextFileName,
  getSporadicContractsByCategory,
  type ContractDocument,
  type SporadicContractCategory,
} from '@/mocks/contractDocumentMocks';
import { canCreateSupplement } from '@/mocks/contractSupplementMocks';
import { canCreateAmountSupplement } from '@/mocks/contractAmountSupplementMocks';
import ContractTextPreviewModal, {
  buildPreviewFromDocument,
} from '../components/ContractTextPreviewModal';
import {
  useDocumentBasePath,
  useDocumentModuleTitle,
  useIsFrameworkContract,
} from '../useDocumentBasePath';

function AmountTipHeader({ label, tip }: { label: string; tip: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      {label}
      <i className="ri-question-line text-slate-400 text-xs cursor-help" title={tip} />
    </span>
  );
}

export default function ContractDocumentListPage() {
  const basePath = useDocumentBasePath();
  const moduleTitle = useDocumentModuleTitle();
  const isFrameworkContract = useIsFrameworkContract();

  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    approvalNo: '',
    projectName: '',
    contractName: '',
    contractNo: '',
    contractor: '',
    businessType: '',
    contractStatus: '',
    amountMin: '',
    amountMax: '',
    signDateStart: '',
    signDateEnd: '',
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(20);
  const [toast, setToast] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState('');
  const [filterFallback, setFilterFallback] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<ContractDocument | null>(null);
  const [sporadicTab, setSporadicTab] = useState<SporadicContractCategory>('常规');

  const sourceDocuments = useMemo(() => {
    if (!isFrameworkContract) {
      // 项目合同资料管理：排除零星工程合同（常规/框架）
      return contractDocuments.filter((c) => !c.sporadicCategory);
    }
    return getSporadicContractsByCategory(sporadicTab);
  }, [isFrameworkContract, sporadicTab]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleFilterChange = (field: string, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
    setFilterFallback(false);
  };

  const handleReset = () => {
    setFilters({
      approvalNo: '',
      projectName: '',
      contractName: '',
      contractNo: '',
      contractor: '',
      businessType: '',
      contractStatus: '',
      amountMin: '',
      amountMax: '',
      signDateStart: '',
      signDateEnd: '',
    });
    setCurrentPage(1);
    setFilterFallback(false);
  };

  const matchedData = useMemo(() => {
    return sourceDocuments
      .filter((c) => {
        const fullName = buildContractFullName(c.projectName, c.contractNameSuffix) || c.contractName;
        const supplierText = `${c.contractorName || ''}${c.contractorNo || ''}`;
        if (!isFrameworkContract) {
          if (filters.approvalNo && !c.approvalNo.includes(filters.approvalNo)) return false;
          if (filters.projectName && !(c.projectName || '').includes(filters.projectName)) return false;
        }
        if (filters.contractName && !fullName.includes(filters.contractName)) return false;
        if (filters.contractNo && !c.contractNo.includes(filters.contractNo)) return false;
        if (filters.contractor && !supplierText.includes(filters.contractor)) return false;
        if (filters.businessType && c.businessType !== filters.businessType) return false;
        if (filters.contractStatus && c.contractStatus !== filters.contractStatus) return false;
        if (filters.amountMin && c.contractAmount < Number(filters.amountMin)) return false;
        if (filters.amountMax && c.contractAmount > Number(filters.amountMax)) return false;
        if (filters.signDateStart && c.contractDate < filters.signDateStart) return false;
        if (filters.signDateEnd && c.contractDate > filters.signDateEnd) return false;
        return true;
      })
      .sort((a, b) => b.contractDate.localeCompare(a.contractDate));
  }, [filters, sourceDocuments, isFrameworkContract]);

  const filteredData = useMemo(() => {
    if (matchedData.length > 0) return matchedData;
    return [...sourceDocuments].sort((a, b) => b.contractDate.localeCompare(a.contractDate));
  }, [matchedData, sourceDocuments]);

  const handleSearch = () => {
    setCurrentPage(1);
    if (matchedData.length === 0) {
      setFilterFallback(true);
      showToast(
        isFrameworkContract
          ? `未匹配到数据，已回退展示本 TAB（${sporadicTab}合同）全部演示数据`
          : '未匹配到数据，已展示全部演示合同',
      );
    } else {
      setFilterFallback(false);
    }
  };

  const handleSporadicTabChange = (tab: SporadicContractCategory) => {
    setSporadicTab(tab);
    setCurrentPage(1);
    setFilterFallback(false);
  };

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const paginatedData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case '已确认': return 'bg-emerald-50 text-emerald-700';
      case '待确认': return 'bg-amber-50 text-amber-700';
      case '已结案': return 'bg-blue-50 text-blue-700';
      case '已核销': return 'bg-violet-50 text-violet-700';
      case '已抛送': return 'bg-slate-100 text-slate-600';
      default: return 'bg-slate-50 text-slate-600';
    }
  };

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-slate-600 whitespace-nowrap';
  const tdCls = 'px-3 py-2 text-slate-700 whitespace-nowrap text-xs';

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-base font-semibold text-slate-800">{moduleTitle}</h1>
            <span className="text-sm text-slate-400">共 {filteredData.length} 笔</span>
            {filterFallback && (
              <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                {isFrameworkContract
                  ? `查询无匹配，已回退「${sporadicTab}合同」演示数据`
                  : '查询无匹配，已回退全部演示数据'}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => navigate(`${basePath}/form?mode=add`)}
            className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer flex items-center gap-1 whitespace-nowrap"
            style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)' }}
          >
            <i className="ri-add-line" />
            新增
          </button>
        </div>

        {isFrameworkContract && (
          <div className="px-5 border-b border-slate-200 bg-white">
            <div className="flex items-center gap-0">
              {([
                { key: '常规' as const, label: '常规合同' },
                { key: '框架' as const, label: '框架合同' },
              ]).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleSporadicTabChange(tab.key)}
                  className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors relative ${
                    sporadicTab === tab.key ? 'text-emerald-600' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                  <span className="ml-1 text-xs text-slate-400">
                    ({getSporadicContractsByCategory(tab.key).length})
                  </span>
                  {sporadicTab === tab.key && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {(isFrameworkContract
              ? ([
                  ['contractName', '合同名称'],
                  ['contractNo', '合同编号'],
                  ['contractor', '合同供应商'],
                ] as const)
              : ([
                  ['contractName', '合同名称'],
                  ['approvalNo', '立项号'],
                  ['contractNo', '合同编号'],
                  ['projectName', '项目名称'],
                  ['contractor', '合同供应商'],
                ] as const)
            ).map(([key, label]) => (
              <div key={key} className="flex items-center gap-2">
                <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">{label}</label>
                <input
                  type="text"
                  value={filters[key]}
                  onChange={(e) => handleFilterChange(key, e.target.value)}
                  placeholder="请输入"
                  className="flex-1 px-2 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
                />
              </div>
            ))}
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">合同类型</label>
              <select
                value={filters.businessType}
                onChange={(e) => handleFilterChange('businessType', e.target.value)}
                className="flex-1 px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                <option value="">请选择</option>
                {contractBusinessTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">合同状态</label>
              <select
                value={filters.contractStatus}
                onChange={(e) => handleFilterChange('contractStatus', e.target.value)}
                className="flex-1 px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                <option value="">请选择</option>
                {contractDocStatuses.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">签订金额</label>
              <div className="flex items-center gap-1 flex-1">
                <input
                  type="number"
                  value={filters.amountMin}
                  onChange={(e) => handleFilterChange('amountMin', e.target.value)}
                  placeholder="起"
                  className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white"
                />
                <span className="text-slate-400">-</span>
                <input
                  type="number"
                  value={filters.amountMax}
                  onChange={(e) => handleFilterChange('amountMax', e.target.value)}
                  placeholder="止"
                  className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 md:col-span-2">
              <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">签订日期</label>
              <div className="flex items-center gap-1 flex-1">
                <input
                  type="date"
                  value={filters.signDateStart}
                  onChange={(e) => handleFilterChange('signDateStart', e.target.value)}
                  className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white"
                />
                <span className="text-slate-400">-</span>
                <input
                  type="date"
                  value={filters.signDateEnd}
                  onChange={(e) => handleFilterChange('signDateEnd', e.target.value)}
                  className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={handleSearch}
              className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
            >
              查询
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
            >
              重置
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className={`w-full text-sm ${isFrameworkContract ? 'min-w-[1320px]' : 'min-w-[1480px]'}`}>
            <thead className="bg-slate-50">
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <th className={`sticky left-0 bg-slate-50 z-10 ${thCls} min-w-[220px]`}>合同名称</th>
                {!isFrameworkContract && (
                  <>
                    <th className={`${thCls} min-w-[110px]`}>立项号</th>
                    <th className={`${thCls} min-w-[120px]`}>合同编号</th>
                    <th className={`${thCls} min-w-[150px]`}>项目名称</th>
                    <th className={`${thCls} min-w-[120px]`}>项目提报单位</th>
                    <th className={`${thCls} min-w-[120px]`}>实施主管部门</th>
                  </>
                )}
                {isFrameworkContract && (
                  <>
                    <th className={`${thCls} min-w-[120px]`}>合同编号</th>
                    <th className={`${thCls} min-w-[120px]`}>签约部门</th>
                    <th className={`${thCls} min-w-[120px]`}>使用部门</th>
                  </>
                )}
                <th className={`${thCls} min-w-[200px]`}>合同供应商</th>
                <th className={`${thCls} min-w-[130px]`}>合同类型</th>
                <th className={`${thCls} min-w-[100px]`}>报价方式</th>
                <th className={`${thCls} min-w-[100px]`}>签订日期</th>
                <th className={`${thCls} text-right min-w-[80px]`}>工期(天)</th>
                <th className={`${thCls} text-right min-w-[140px]`}>
                  <AmountTipHeader label="合同签订金额(元)" tip={CONTRACT_AMOUNT_FIELD_TIPS.signed} />
                </th>
                <th className={`${thCls} text-right min-w-[140px]`}>
                  <AmountTipHeader label="修正合同金额(元)" tip={CONTRACT_AMOUNT_FIELD_TIPS.revised} />
                </th>
                <th className={`${thCls} min-w-[160px]`}>合同文本附件</th>
                <th className={`${thCls} min-w-[90px]`}>经办人</th>
                <th className={`${thCls} min-w-[85px]`}>合同状态</th>
                <th className={`sticky right-0 bg-slate-50 z-10 ${thCls} min-w-[240px]`}>操作</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((c) => {
                const fullName = buildContractFullName(c.projectName, c.contractNameSuffix) || c.contractName;
                const days = calcDaysBetween(c.planStartDate, c.planEndDate);
                return (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50 transition-colors cursor-pointer group"
                    style={{ borderBottom: '1px solid #f1f5f9' }}
                    onClick={() => navigate(`${basePath}/detail?contractId=${c.id}`)}
                  >
                    <td className={`sticky left-0 bg-white group-hover:bg-slate-50 z-10 ${tdCls} max-w-[240px] overflow-hidden text-ellipsis font-medium`} title={fullName}>
                      {fullName}
                    </td>
                    {!isFrameworkContract && (
                      <>
                        <td className={tdCls}>{c.approvalNo}</td>
                        <td className={`${tdCls} font-medium`}>{c.contractNo}</td>
                        <td className={`${tdCls} max-w-[160px] overflow-hidden text-ellipsis`} title={c.projectName}>{c.projectName || '—'}</td>
                        <td className={tdCls}>{c.reportUnit || '—'}</td>
                        <td className={tdCls}>{c.implementUnit || '—'}</td>
                      </>
                    )}
                    {isFrameworkContract && (
                      <>
                        <td className={`${tdCls} font-medium`}>{c.contractNo}</td>
                        <td className={tdCls}>{c.signDept || '—'}</td>
                        <td className={tdCls}>{c.useDept || '—'}</td>
                      </>
                    )}
                    <td className={tdCls}>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-slate-800">{c.contractorName || '—'}</span>
                        <span className="text-[11px] text-slate-400">{c.contractorNo || '—'}</span>
                      </div>
                    </td>
                    <td className={tdCls}>{c.businessType || '—'}</td>
                    <td className={tdCls}>{c.quotationMethod || '—'}</td>
                    <td className={tdCls}>{c.contractDate}</td>
                    <td className={`${tdCls} text-right`}>{days || '—'}</td>
                    <td className={`${tdCls} text-right font-mono`} title={CONTRACT_AMOUNT_FIELD_TIPS.signed}>
                      {formatCurrency(c.contractAmount)}
                    </td>
                    <td className={`${tdCls} text-right font-mono`} title={CONTRACT_AMOUNT_FIELD_TIPS.revised}>
                      {formatCurrency(c.revisedContractAmount ?? c.contractAmount)}
                    </td>
                    <td className={tdCls} onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(c)}
                        className="inline-flex items-center gap-1 max-w-[180px] text-sky-600 hover:text-sky-700 hover:underline cursor-pointer"
                        title="点击预览合同文本"
                      >
                        <i className="ri-file-text-line shrink-0" />
                        <span className="truncate">{getContractTextFileName(c)}</span>
                      </button>
                    </td>
                    <td className={`${tdCls} text-slate-600`}>{c.handlerName || '—'}</td>
                    <td className={`${tdCls}`}>
                      <span className={`px-1.5 py-0.5 rounded text-xs ${getStatusStyle(c.contractStatus)}`}>{c.contractStatus}</span>
                    </td>
                    <td className={`sticky right-0 bg-white group-hover:bg-slate-50 z-10 ${tdCls}`} onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1 flex-wrap">
                        {!isFrameworkContract && (
                          <button
                            type="button"
                            onClick={() => navigate(`${basePath}/overview?contractId=${c.id}`)}
                            className="px-2 py-1 text-xs text-emerald-700 border border-emerald-200 rounded hover:bg-emerald-50 cursor-pointer"
                          >
                            总览
                          </button>
                        )}
                        {canCreateSupplement(c.contractStatus) && (
                          <button
                            type="button"
                            onClick={() => navigate(`${basePath}/supplement?contractId=${c.id}`)}
                            className="px-2 py-1 text-xs text-violet-700 border border-violet-200 rounded hover:bg-violet-50 cursor-pointer"
                          >
                            补充协议
                          </button>
                        )}
                        {!isFrameworkContract && canCreateAmountSupplement(c) && (
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`${basePath}/amount-supplement?contractId=${c.id}`)
                            }
                            className="px-2 py-1 text-xs text-amber-700 border border-amber-200 rounded hover:bg-amber-50 cursor-pointer"
                          >
                            金额增补
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => navigate(`${basePath}/detail?contractId=${c.id}`)}
                          className="px-2 py-1 text-xs text-slate-600 border border-slate-200 rounded hover:bg-slate-50 cursor-pointer"
                        >
                          详情
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`${basePath}/form?mode=edit&contractId=${c.id}`)}
                          className="px-2 py-1 text-xs text-blue-600 border border-blue-200 rounded hover:bg-blue-50 cursor-pointer"
                        >
                          编辑
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(c.id)}
                          className="px-2 py-1 text-xs text-red-600 border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-200">
          <span className="text-xs text-slate-500">每页 {pageSize} 条，共 {filteredData.length} 条</span>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="w-7 h-7 flex items-center justify-center text-xs border rounded disabled:opacity-40 cursor-pointer">
              <i className="ri-arrow-left-double-line" />
            </button>
            <button type="button" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="w-7 h-7 flex items-center justify-center text-xs border rounded disabled:opacity-40 cursor-pointer">
              <i className="ri-arrow-left-s-line" />
            </button>
            <span className="px-2 text-xs text-slate-600">{currentPage} / {totalPages}</span>
            <button type="button" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="w-7 h-7 flex items-center justify-center text-xs border rounded disabled:opacity-40 cursor-pointer">
              <i className="ri-arrow-right-s-line" />
            </button>
            <button type="button" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} className="w-7 h-7 flex items-center justify-center text-xs border rounded disabled:opacity-40 cursor-pointer">
              <i className="ri-arrow-right-double-line" />
            </button>
          </div>
        </div>
      </div>

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setDeleteConfirmId('')}>
          <div className="bg-white rounded-lg shadow-lg w-[400px] max-w-[90vw] p-5" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-semibold text-slate-800 mb-2">确认删除</h3>
            <p className="text-sm text-slate-500 mb-4">确定删除该合同资料？删除后不可恢复。</p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteConfirmId('')} className="px-4 py-2 text-sm border rounded-md cursor-pointer">取消</button>
              <button
                type="button"
                onClick={() => { showToast('删除成功'); setDeleteConfirmId(''); }}
                className="px-4 py-2 text-sm text-white rounded-md cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}

      {previewDoc && (
        <ContractTextPreviewModal
          open
          {...buildPreviewFromDocument(previewDoc)}
          onClose={() => setPreviewDoc(null)}
        />
      )}

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">{toast}</div>
      )}
    </Layout>
  );
}
