import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { CONTRACT_AMOUNT_FIELD_TIPS } from '@/mocks/contractDocumentMocks';
import {
  contractStatuses,
  contracts,
  formatCurrency,
  getContractDurationDays,
} from '@/mocks/contractExecutionMocks';

const businessTypeOptions = Array.from(new Set(contracts.map((c) => c.businessType).filter(Boolean)));

function AmountTipHeader({ label, tip }: { label: string; tip: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      {label}
      <i className="ri-question-line text-slate-400 text-xs cursor-help" title={tip} />
    </span>
  );
}

export default function ContractExecutionListPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    contractName: '',
    approvalNo: '',
    contractNo: '',
    projectName: '',
    contractor: '',
    businessType: '',
    contractStatus: '',
    amountMin: '',
    amountMax: '',
    signDateStart: '',
    signDateEnd: '',
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [toast, setToast] = useState('');
  const [filterFallback, setFilterFallback] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleFilterChange = (field: string, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPage(1);
    setFilterFallback(false);
  };

  const handleReset = () => {
    setFilters({
      contractName: '',
      approvalNo: '',
      contractNo: '',
      projectName: '',
      contractor: '',
      businessType: '',
      contractStatus: '',
      amountMin: '',
      amountMax: '',
      signDateStart: '',
      signDateEnd: '',
    });
    setPage(1);
    setFilterFallback(false);
  };

  const matched = useMemo(() => {
    return contracts
      .filter((c) => {
        const supplierText = `${c.contractorName || ''}${c.contractorNo || ''}`;
        if (filters.contractName && !c.contractName.includes(filters.contractName)) return false;
        if (filters.approvalNo && !c.approvalNo.includes(filters.approvalNo)) return false;
        if (filters.contractNo && !c.contractNo.includes(filters.contractNo)) return false;
        if (filters.projectName && !(c.projectName || '').includes(filters.projectName)) return false;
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
  }, [filters]);

  const filtered = useMemo(() => {
    if (matched.length > 0) return matched;
    return [...contracts].sort((a, b) => b.contractDate.localeCompare(a.contractDate));
  }, [matched]);

  const handleSearch = () => {
    setPage(1);
    if (matched.length === 0) {
      setFilterFallback(true);
      showToast('未匹配到数据，已展示全部演示合同');
    } else {
      setFilterFallback(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleRowClick = useCallback((contractId: string) => {
    navigate(`/project-contract/execution/list?contractId=${contractId}`);
  }, [navigate]);

  const statusBg: Record<string, string> = {
    执行中: 'bg-emerald-50 text-emerald-700',
    已完工: 'bg-blue-50 text-blue-700',
    已结算: 'bg-slate-100 text-slate-700',
    已暂停: 'bg-amber-50 text-amber-700',
    已终止: 'bg-red-50 text-red-700',
    草稿: 'bg-gray-50 text-gray-600',
  };

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap';
  const tdCls = 'px-3 py-2 text-steel-700 whitespace-nowrap text-xs';

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-steel-200">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-base font-semibold text-steel-900">合同执行管理</h1>
            <span className="text-sm text-steel-400">共 {filtered.length} 笔</span>
            {filterFallback && (
              <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded">查询无匹配，已回退全部演示数据</span>
            )}
          </div>
        </div>

        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              ['contractName', '合同名称'],
              ['approvalNo', '立项号'],
              ['contractNo', '合同编号'],
              ['projectName', '项目名称'],
              ['contractor', '合同供应商'],
            ].map(([key, label]) => (
              <div key={key} className="flex items-center gap-2">
                <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">{label}</label>
                <input
                  type="text"
                  value={filters[key as keyof typeof filters]}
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
                {businessTypeOptions.map((t) => (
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
                {contractStatuses.map((s) => (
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
          <table className="w-full text-sm min-w-[1440px]">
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
                <th className={`${thCls} min-w-[90px]`}>经办人</th>
                <th className={`${thCls} min-w-[85px]`}>合同状态</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((c) => {
                const days = getContractDurationDays(c);
                return (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50 transition-colors cursor-pointer group"
                    style={{ borderBottom: '1px solid #f1f5f9' }}
                    onClick={() => handleRowClick(c.id)}
                  >
                    <td className={`sticky left-0 bg-white group-hover:bg-slate-50 z-10 ${tdCls} max-w-[240px] overflow-hidden text-ellipsis font-medium`} title={c.contractName}>
                      {c.contractName}
                    </td>
                    <td className={tdCls}>{c.approvalNo}</td>
                    <td className={`${tdCls} font-medium`}>{c.contractNo}</td>
                    <td className={`${tdCls} max-w-[160px] overflow-hidden text-ellipsis`} title={c.projectName}>{c.projectName || '—'}</td>
                    <td className={tdCls}>{c.reportUnit || '—'}</td>
                    <td className={tdCls}>{c.implementUnit || '—'}</td>
                    <td className={tdCls}>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-slate-800">{c.contractorName || '—'}</span>
                        <span className="text-[11px] text-slate-400">{c.contractorNo || '—'}</span>
                      </div>
                    </td>
                    <td className={tdCls}>{c.businessType || c.contractType || '—'}</td>
                    <td className={tdCls}>{c.contractDate}</td>
                    <td className={`${tdCls} text-right`}>{days || '—'}</td>
                    <td className={`${tdCls} text-right font-mono`} title={CONTRACT_AMOUNT_FIELD_TIPS.signed}>
                      {formatCurrency(c.contractAmount)}
                    </td>
                    <td className={`${tdCls} text-right font-mono`} title={CONTRACT_AMOUNT_FIELD_TIPS.revised}>
                      {formatCurrency(c.revisedAmount)}
                    </td>
                    <td className={`${tdCls} text-slate-600`}>{c.handlerName || '—'}</td>
                    <td className={tdCls}>
                      <span className={`px-1.5 py-0.5 rounded text-xs ${statusBg[c.contractStatus] || 'bg-slate-50 text-slate-600'}`}>
                        {c.contractStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-t border-steel-200">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>共 {filtered.length} 条</span>
            <span>每页</span>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="px-2 py-1 text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <span>条</span>
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setPage(1)} disabled={page === 1} className="w-7 h-7 flex items-center justify-center text-xs border rounded disabled:opacity-40 cursor-pointer">
              <i className="ri-arrow-left-double-line" />
            </button>
            <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="w-7 h-7 flex items-center justify-center text-xs border rounded disabled:opacity-40 cursor-pointer">
              <i className="ri-arrow-left-s-line" />
            </button>
            <span className="px-2 text-xs text-slate-600">{page} / {totalPages}</span>
            <button type="button" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="w-7 h-7 flex items-center justify-center text-xs border rounded disabled:opacity-40 cursor-pointer">
              <i className="ri-arrow-right-s-line" />
            </button>
            <button type="button" onClick={() => setPage(totalPages)} disabled={page === totalPages} className="w-7 h-7 flex items-center justify-center text-xs border rounded disabled:opacity-40 cursor-pointer">
              <i className="ri-arrow-right-double-line" />
            </button>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">{toast}</div>
      )}
    </Layout>
  );
}
