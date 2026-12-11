import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  buildContractFullName,
  contractDocuments,
  formatCurrency,
  getContractDocumentById,
} from '@/mocks/contractDocumentMocks';
import { getVPContractIds, summarizeVPByContract } from '@/mocks/visualProgressMocks';

/** 演示：合同实际开工时间（有形象进度数据的合同默认取计划开工日） */
function demoActualStart(contractId: string, planStart: string): string {
  if (!planStart) return '—';
  // 部分合同模拟尚未实际开工
  if (contractId === 'cd-006') return planStart;
  if (contractId.endsWith('2')) return '';
  return planStart;
}

export default function VisualProgressContractListPage() {
  const navigate = useNavigate();
  const [filterContractNo, setFilterContractNo] = useState('');
  const [filterContractName, setFilterContractName] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  const contracts = useMemo(() => {
    const ids = getVPContractIds();
    const fromSeed = ids
      .map((id) => getContractDocumentById(id) || contractDocuments.find((c) => c.id === id))
      .filter(Boolean);
    const list = fromSeed.length > 0 ? fromSeed : contractDocuments.slice(0, 8);
    return list as typeof contractDocuments;
  }, []);

  const filtered = useMemo(() => {
    return contracts.filter((c) => {
      const fullName = buildContractFullName(c.projectName, c.contractNameSuffix) || c.contractName;
      if (filterContractNo && !c.contractNo.includes(filterContractNo)) return false;
      if (filterContractName && !fullName.includes(filterContractName)) return false;
      return true;
    });
  }, [contracts, filterContractNo, filterContractName]);

  const display = filtered.length > 0 ? filtered : contracts;
  const totalPages = Math.max(1, Math.ceil(display.length / pageSize));
  const paginated = display.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const inputCls =
    'w-full px-3 py-2 text-sm border border-steel-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-slate-50';

  return (
    <Layout>
      <div className="space-y-4">
        <div>
          <h1 className="text-lg font-semibold text-steel-900">形象进度管理</h1>
          <p className="text-xs text-steel-400 mt-0.5">
            查看施工方形象进度申报并对申报内容进行验收
          </p>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 px-4 py-3.5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-3">
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-20 text-right flex-shrink-0">
                合同编号
              </label>
              <input
                value={filterContractNo}
                onChange={(e) => {
                  setFilterContractNo(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="请输入合同编号"
                className={inputCls}
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-20 text-right flex-shrink-0">
                合同名称
              </label>
              <input
                value={filterContractName}
                onChange={(e) => {
                  setFilterContractName(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="请输入合同名称"
                className={inputCls}
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setFilterContractNo('');
                  setFilterContractName('');
                  setCurrentPage(1);
                }}
                className="px-4 py-2 text-sm text-steel-500 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                重置
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(1)}
                className="px-5 py-2 text-sm text-white rounded-md hover:opacity-90 cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
              >
                查询
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[1280px]">
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e8edf3' }}>
                  <th className="px-4 py-3 text-xs font-semibold text-steel-500 w-14">序号</th>
                  <th className="px-4 py-3 text-xs font-semibold text-steel-500">合同编号</th>
                  <th className="px-4 py-3 text-xs font-semibold text-steel-500" style={{ minWidth: 220 }}>
                    合同名称
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-steel-500">合同供应商</th>
                  <th className="px-4 py-3 text-xs font-semibold text-steel-500 text-right">
                    修正合同金额
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-steel-500 text-center whitespace-nowrap">
                    签约日期
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-steel-500 text-center whitespace-nowrap">
                    计划开完工时间
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-steel-500 text-center whitespace-nowrap">
                    合同实际开工时间
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-steel-500 text-center">申报总数</th>
                  <th className="px-4 py-3 text-xs font-semibold text-steel-500 text-center">待验收</th>
                  <th className="px-4 py-3 text-xs font-semibold text-steel-500 text-center sticky right-0 bg-slate-50">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((c, idx) => {
                  const fullName =
                    buildContractFullName(c.projectName, c.contractNameSuffix) || c.contractName;
                  const summary = summarizeVPByContract(c.id);
                  const actualStart = demoActualStart(c.id, c.planStartDate);
                  return (
                    <tr key={c.id} className="border-b border-steel-100 hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm text-steel-500">
                        {(currentPage - 1) * pageSize + idx + 1}
                      </td>
                      <td className="px-4 py-3 text-sm font-mono text-primary-600">{c.contractNo}</td>
                      <td className="px-4 py-3 text-sm text-steel-800 max-w-xs">
                        <span className="line-clamp-2">{fullName}</span>
                      </td>
                      <td className="px-4 py-3 text-sm text-steel-600 whitespace-nowrap">
                        {`${c.contractorName || ''}${c.contractorNo || ''}`.trim() || '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-steel-700 text-right font-mono">
                        {formatCurrency(c.revisedContractAmount ?? c.contractAmount)}
                      </td>
                      <td className="px-4 py-3 text-sm text-steel-600 text-center whitespace-nowrap">
                        {c.contractDate || '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-steel-600 text-center whitespace-nowrap">
                        {c.planStartDate && c.planEndDate
                          ? `${c.planStartDate} 至 ${c.planEndDate}`
                          : '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-steel-600 text-center whitespace-nowrap">
                        {actualStart || '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-center text-steel-700">{summary.total}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                          {summary.pending}
                        </span>
                      </td>
                      <td className="px-4 py-3 sticky right-0 bg-white text-center">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/project-execute/visual-progress/list?contractId=${encodeURIComponent(c.id)}&contractNo=${encodeURIComponent(c.contractNo)}&contractName=${encodeURIComponent(fullName)}`,
                            )
                          }
                          className="px-2.5 py-1.5 text-xs text-white rounded-md hover:opacity-90 cursor-pointer"
                          style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
                        >
                          申报列表
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {display.length > 0 && (
          <div className="flex items-center justify-between bg-white rounded-lg border border-steel-200 px-4 py-3 text-sm text-steel-500">
            <span>
              共 <span className="font-medium text-steel-700">{display.length}</span> 条 · 第{' '}
              {currentPage}/{totalPages} 页
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 border border-steel-200 rounded-md disabled:opacity-40 cursor-pointer"
              >
                上一页
              </button>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 border border-steel-200 rounded-md disabled:opacity-40 cursor-pointer"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
