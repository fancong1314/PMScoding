import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  buildContractFullName,
  calcDaysBetween,
  CONTRACT_AMOUNT_FIELD_TIPS,
  contractBusinessTypes,
  contractDocuments,
  formatCurrency,
  getContractTextFileName,
  type ContractDocument,
} from '@/mocks/contractDocumentMocks';
import {
  breachPaymentStatusStyle,
  formatBreachYuan,
  getBreachAssessmentsByContractId,
  summarizeBreachAssessments,
  type BreachPaymentStatus,
} from '@/mocks/contractBreachMocks';

function contractPaymentStatusLabel(
  count: number,
  unpaidAmountYuan: number,
): { text: string; status: BreachPaymentStatus | null } {
  if (count === 0) return { text: '—', status: null };
  if (unpaidAmountYuan <= 0) return { text: '已缴纳', status: '已缴纳' };
  return { text: '未缴纳', status: '未缴纳' };
}

function AmountTipHeader({ label, tip }: { label: string; tip: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      {label}
      <i className="ri-question-line text-slate-400 text-xs cursor-help" title={tip} />
    </span>
  );
}

export default function ContractBreachContractListPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    approvalNo: '',
    projectName: '',
    contractName: '',
    contractNo: '',
    contractor: '',
    businessType: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(20);
  const [toast, setToast] = useState('');
  const [filterFallback, setFilterFallback] = useState(false);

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
    });
    setCurrentPage(1);
    setFilterFallback(false);
  };

  const matchedData = useMemo(() => {
    return contractDocuments
      .filter((c) => {
        const fullName = buildContractFullName(c.projectName, c.contractNameSuffix) || c.contractName;
        const supplierText = `${c.contractorName || ''}${c.contractorNo || ''}`;
        if (filters.approvalNo && !c.approvalNo.includes(filters.approvalNo)) return false;
        if (filters.projectName && !(c.projectName || '').includes(filters.projectName)) return false;
        if (filters.contractName && !fullName.includes(filters.contractName)) return false;
        if (filters.contractNo && !c.contractNo.includes(filters.contractNo)) return false;
        if (filters.contractor && !supplierText.includes(filters.contractor)) return false;
        if (filters.businessType && c.businessType !== filters.businessType) return false;
        return true;
      })
      .sort((a, b) => b.contractDate.localeCompare(a.contractDate));
  }, [filters]);

  const filteredData = useMemo(() => {
    if (matchedData.length > 0) return matchedData;
    return [...contractDocuments].sort((a, b) => b.contractDate.localeCompare(a.contractDate));
  }, [matchedData]);

  const handleSearch = () => {
    setCurrentPage(1);
    if (matchedData.length === 0) {
      setFilterFallback(true);
      showToast('未匹配到数据，已展示全部演示合同');
    } else {
      setFilterFallback(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const paginatedData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const openChecklist = (c: ContractDocument) => {
    const fullName = buildContractFullName(c.projectName, c.contractNameSuffix) || c.contractName;
    navigate(
      `/participant/contract-breach/checklist?contractId=${encodeURIComponent(c.id)}&contractNo=${encodeURIComponent(c.contractNo)}&contractName=${encodeURIComponent(fullName)}`,
    );
  };

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-slate-600 whitespace-nowrap';
  const tdCls = 'px-3 py-2.5 text-sm text-slate-700 whitespace-nowrap';

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 p-5 space-y-4">
        <div>
          <h1 className="text-lg font-semibold text-steel-900">违约考核管理</h1>
          <p className="text-xs text-steel-400 mt-0.5">选择合同后进入考核清单</p>
        </div>

        <div className="rounded-lg border border-steel-200 bg-slate-50/60 p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">立项号</label>
              <input
                value={filters.approvalNo}
                onChange={(e) => handleFilterChange('approvalNo', e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white"
                placeholder="请输入"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">项目名称</label>
              <input
                value={filters.projectName}
                onChange={(e) => handleFilterChange('projectName', e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white"
                placeholder="请输入"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">合同名称</label>
              <input
                value={filters.contractName}
                onChange={(e) => handleFilterChange('contractName', e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white"
                placeholder="请输入"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">合同编号</label>
              <input
                value={filters.contractNo}
                onChange={(e) => handleFilterChange('contractNo', e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white"
                placeholder="请输入"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">合同供应商</label>
              <input
                value={filters.contractor}
                onChange={(e) => handleFilterChange('contractor', e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white"
                placeholder="名称或编号"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">合同类型</label>
              <select
                value={filters.businessType}
                onChange={(e) => handleFilterChange('businessType', e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white cursor-pointer"
              >
                <option value="">全部</option>
                {contractBusinessTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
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
            {filterFallback && (
              <span className="text-xs text-amber-700">未匹配到数据，已展示全部演示合同</span>
            )}
          </div>
        </div>

        <div className="overflow-x-auto border border-steel-200 rounded-lg">
          <table className="w-full text-sm min-w-[1480px]">
            <thead className="bg-slate-50">
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <th className={`sticky left-0 bg-slate-50 z-10 ${thCls} min-w-[220px]`}>合同名称</th>
                <th className={`${thCls} min-w-[110px]`}>立项号</th>
                <th className={`${thCls} min-w-[120px]`}>合同编号</th>
                <th className={`${thCls} min-w-[150px]`}>项目名称</th>
                <th className={`${thCls} min-w-[120px]`}>项目提报单位</th>
                <th className={`${thCls} min-w-[120px]`}>实施主管部门</th>
                <th className={`${thCls} min-w-[200px]`}>合同供应商</th>
                <th className={`${thCls} min-w-[130px]`}>合同类型</th>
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
                <th className={`${thCls} text-right min-w-[90px]`}>考核次数</th>
                <th className={`${thCls} text-right min-w-[130px]`}>考核总金额（元）</th>
                <th className={`${thCls} text-right min-w-[140px]`}>待缴纳考核款（元）</th>
                <th className={`${thCls} min-w-[120px]`}>考核款缴纳状态</th>
                <th className={`sticky right-0 bg-slate-50 z-10 ${thCls} min-w-[120px]`}>操作</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((c) => {
                const fullName = buildContractFullName(c.projectName, c.contractNameSuffix) || c.contractName;
                const days = calcDaysBetween(c.planStartDate, c.planEndDate);
                const summary = summarizeBreachAssessments(getBreachAssessmentsByContractId(c.id));
                const payLabel = contractPaymentStatusLabel(summary.count, summary.unpaidAmountYuan);
                return (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50 transition-colors cursor-pointer group"
                    style={{ borderBottom: '1px solid #f1f5f9' }}
                    onClick={() => openChecklist(c)}
                  >
                    <td
                      className={`sticky left-0 bg-white group-hover:bg-slate-50 z-10 ${tdCls} max-w-[240px] overflow-hidden text-ellipsis font-medium`}
                      title={fullName}
                    >
                      {fullName}
                    </td>
                    <td className={tdCls}>{c.approvalNo}</td>
                    <td className={`${tdCls} font-medium`}>{c.contractNo}</td>
                    <td className={`${tdCls} max-w-[160px] overflow-hidden text-ellipsis`} title={c.projectName}>
                      {c.projectName || '—'}
                    </td>
                    <td className={tdCls}>{c.reportUnit || '—'}</td>
                    <td className={tdCls}>{c.implementUnit || '—'}</td>
                    <td className={tdCls}>
                      <span className="text-slate-800">
                        {`${c.contractorName || ''}${c.contractorNo || ''}` || '—'}
                      </span>
                    </td>
                    <td className={tdCls}>{c.businessType || '—'}</td>
                    <td className={tdCls}>{c.contractDate}</td>
                    <td className={`${tdCls} text-right`}>{days || '—'}</td>
                    <td className={`${tdCls} text-right font-mono`}>{formatCurrency(c.contractAmount)}</td>
                    <td className={`${tdCls} text-right font-mono`}>
                      {formatCurrency(c.revisedContractAmount ?? c.contractAmount)}
                    </td>
                    <td className={tdCls}>{getContractTextFileName(c) || '—'}</td>
                    <td className={tdCls}>{c.handlerName || '—'}</td>
                    <td className={`${tdCls} text-right font-medium`}>{summary.count}</td>
                    <td className={`${tdCls} text-right font-mono ${summary.amountYuan > 0 ? 'text-red-600 font-semibold' : ''}`}>
                      {formatBreachYuan(summary.amountYuan)}
                    </td>
                    <td
                      className={`${tdCls} text-right font-mono ${
                        summary.unpaidAmountYuan > 0 ? 'text-amber-700 font-semibold' : ''
                      }`}
                    >
                      {summary.count > 0 ? formatBreachYuan(summary.unpaidAmountYuan) : '—'}
                    </td>
                    <td className={tdCls}>
                      {payLabel.status ? (
                        <span
                          className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                            breachPaymentStatusStyle[payLabel.status]
                          }`}
                        >
                          {payLabel.text}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td
                      className={`sticky right-0 bg-white group-hover:bg-slate-50 z-10 ${tdCls}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => openChecklist(c)}
                        className="px-2 py-1 text-xs text-sky-700 border border-sky-200 rounded hover:bg-sky-50 cursor-pointer"
                      >
                        考核清单
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between text-sm text-slate-500">
          <span>
            共 {filteredData.length} 条 · 第 {currentPage}/{totalPages} 页
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 border border-slate-300 rounded-md disabled:opacity-40 cursor-pointer"
            >
              上一页
            </button>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 border border-slate-300 rounded-md disabled:opacity-40 cursor-pointer"
            >
              下一页
            </button>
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
