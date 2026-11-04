import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  requirementProjects,
  type ProjectForRequirement,
} from '@/mocks/engineeringRequirementMocks';
import { estimateMajorTypes } from '@/mocks/estimateManagementMocks';

const majorTypeStyle: Record<string, { bg: string; color: string }> = {
  新建: { bg: '#dbeafe', color: '#1d4ed8' },
  技改: { bg: '#dcfce7', color: '#15803d' },
  营缮: { bg: '#fef3c7', color: '#b45309' },
  零固: { bg: '#ede9fe', color: '#6d28d9' },
};

const projectTypeOptions = Array.from(new Set(requirementProjects.map((p) => p.projectType)));
const ownerUnitOptions = Array.from(new Set(requirementProjects.map((p) => p.ownerUnit)));

function toWan(amountYuan: number): string {
  return (amountYuan / 10000).toFixed(2);
}

function InfoTip({ text }: { text: string }) {
  return (
    <span className="relative inline-flex group/tip ml-0.5 align-middle">
      <i className="ri-information-line text-sky-500 text-xs cursor-help" />
      <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 z-50 hidden group-hover/tip:block px-2.5 py-1.5 text-[11px] leading-snug text-white bg-steel-800 rounded-md shadow-lg whitespace-nowrap">
        {text}
      </span>
    </span>
  );
}

export default function RequirementListPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    approvalNo: '',
    name: '',
    planNo: '',
    majorType: '',
    projectType: '',
    ownerUnit: '',
    startDate: '',
    endDate: '',
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const hasFilter = Object.values(filters).some((v) => v.trim());

  const matched = useMemo(() => {
    return requirementProjects.filter((p) => {
      if (filters.approvalNo && !p.approvalNo.includes(filters.approvalNo)) return false;
      if (filters.name && !p.name.includes(filters.name)) return false;
      if (filters.planNo && !p.planNo.includes(filters.planNo)) return false;
      if (filters.majorType && p.majorType !== filters.majorType) return false;
      if (filters.projectType && p.projectType !== filters.projectType) return false;
      if (filters.ownerUnit && p.ownerUnit !== filters.ownerUnit) return false;
      if (filters.startDate && p.approvalDate < filters.startDate) return false;
      if (filters.endDate && p.approvalDate > filters.endDate) return false;
      return true;
    });
  }, [filters]);

  const usedFallback = hasFilter && matched.length === 0;
  const displayList = usedFallback ? [...requirementProjects] : matched;
  const totalPages = Math.ceil(displayList.length / pageSize) || 1;
  const pageOffset = (page - 1) * pageSize;
  const paginated = displayList.slice(pageOffset, pageOffset + pageSize);

  const handleReset = () => {
    setFilters({
      approvalNo: '',
      name: '',
      planNo: '',
      majorType: '',
      projectType: '',
      ownerUnit: '',
      startDate: '',
      endDate: '',
    });
    setPage(1);
  };

  const openDetail = (row: ProjectForRequirement) => {
    navigate(`/project-initiation/overview/detail?id=${row.overviewId}`);
  };

  const openDemandList = (row: ProjectForRequirement) => {
    navigate(`/project-contract/requirement/demand-list?projectId=${row.id}`);
  };

  const inputCls =
    'w-full px-3 py-2 text-sm border border-steel-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-slate-50';
  const thCls =
    'border-b border-steel-200 px-3 py-3 text-left text-xs font-semibold text-steel-600 whitespace-nowrap';
  const tdCls = 'px-3 py-3 text-sm border-b border-steel-100 whitespace-nowrap';
  const hBg = '#f5f7fa';

  return (
    <Layout>
      <div className="space-y-4">
        <div>
          <h1 className="text-lg font-semibold text-steel-900">技术协议申报</h1>
          <p className="text-xs text-steel-400 mt-0.5">
            选择已立项项目进入技术协议申报；点击项目名称可查看项目详情
          </p>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 px-4 py-3.5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-3">
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                立项号
              </label>
              <input
                value={filters.approvalNo}
                onChange={(e) => setFilters({ ...filters, approvalNo: e.target.value })}
                placeholder="根据立项号搜索"
                className={inputCls}
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                项目名称
              </label>
              <input
                value={filters.name}
                onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                placeholder="根据项目名称模糊搜索"
                className={inputCls}
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                年度计划号
              </label>
              <input
                value={filters.planNo}
                onChange={(e) => setFilters({ ...filters, planNo: e.target.value })}
                placeholder="根据年度计划号搜索"
                className={inputCls}
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                项目大类
              </label>
              <select
                value={filters.majorType}
                onChange={(e) => setFilters({ ...filters, majorType: e.target.value })}
                className={inputCls + ' cursor-pointer'}
              >
                <option value="">全部大类</option>
                {estimateMajorTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                项目类型
              </label>
              <select
                value={filters.projectType}
                onChange={(e) => setFilters({ ...filters, projectType: e.target.value })}
                className={inputCls + ' cursor-pointer'}
              >
                <option value="">全部类型</option>
                {projectTypeOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                项目提报单位
              </label>
              <select
                value={filters.ownerUnit}
                onChange={(e) => setFilters({ ...filters, ownerUnit: e.target.value })}
                className={inputCls + ' cursor-pointer'}
              >
                <option value="">全部单位</option>
                {ownerUnitOptions.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 md:col-span-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                立项日期
              </label>
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                  className={inputCls + ' cursor-pointer'}
                  title="起始日期"
                />
                <span className="text-xs text-steel-400 flex-shrink-0">至</span>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                  className={inputCls + ' cursor-pointer'}
                  title="结束日期"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-steel-100">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 px-4 py-2 text-sm text-steel-500 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-refresh-line" />
              重置
            </button>
            <button
              type="button"
              onClick={() => setPage(1)}
              className="flex items-center gap-1.5 px-5 py-2 text-sm text-white rounded-md cursor-pointer whitespace-nowrap"
              style={{ background: 'linear-gradient(135deg,#1e3a5f,#2d5a8e)' }}
            >
              <i className="ri-search-line" />
              查询
            </button>
          </div>
        </div>

        {usedFallback && (
          <p className="text-xs text-amber-600 -mt-2">
            当前筛选无匹配结果，已展示全部演示数据
          </p>
        )}

        <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full" style={{ minWidth: 1280, borderCollapse: 'separate', borderSpacing: 0 }}>
              <thead>
                <tr>
                  <th className={`${thCls} text-center px-2 w-14`} style={{ backgroundColor: hBg }}>
                    序号
                  </th>
                  <th className={thCls} style={{ backgroundColor: hBg, minWidth: 220 }}>
                    项目名称
                  </th>
                  <th className={thCls} style={{ backgroundColor: hBg }}>
                    立项号
                  </th>
                  <th className={thCls} style={{ backgroundColor: hBg }}>
                    年度计划号
                  </th>
                  <th className={thCls} style={{ backgroundColor: hBg }}>
                    项目提报单位
                  </th>
                  <th className={thCls} style={{ backgroundColor: hBg }}>
                    项目大类
                  </th>
                  <th className={thCls} style={{ backgroundColor: hBg }}>
                    项目类型
                  </th>
                  <th className={thCls} style={{ backgroundColor: hBg }}>
                    立项日期
                  </th>
                  <th className={`${thCls} text-right`} style={{ backgroundColor: hBg }}>
                    立项申报金额（万元）
                    <InfoTip text="项目立项申报时填报的计划投资额" />
                  </th>
                  <th className={`${thCls} text-right`} style={{ backgroundColor: hBg }}>
                    项目实际金额（万元）
                    <InfoTip text="已签订合同总额" />
                  </th>
                  <th className={thCls} style={{ backgroundColor: hBg }}>
                    项目负责人
                  </th>
                  <th className={thCls} style={{ backgroundColor: hBg }}>
                    计划开/完工时间
                    <InfoTip text="项目计划开工日期至计划完工日期" />
                  </th>
                  <th
                    className={`${thCls} text-center`}
                    style={{ backgroundColor: hBg, position: 'sticky', right: 0, zIndex: 21, boxShadow: '-2px 0 6px -2px rgba(0,0,0,0.08)' }}
                  >
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={13} className="px-3 py-16 text-center text-sm text-steel-400">
                      暂无符合条件的项目
                    </td>
                  </tr>
                ) : (
                  paginated.map((row, idx) => {
                    const mt = majorTypeStyle[row.majorType] ?? { bg: '#f1f5f9', color: '#475569' };
                    const rowBg = idx % 2 === 0 ? '#ffffff' : '#fafbfd';
                    return (
                      <tr key={row.id} style={{ backgroundColor: rowBg }}>
                        <td className={`${tdCls} text-center text-steel-500 px-2`}>
                          {pageOffset + idx + 1}
                        </td>
                        <td className={tdCls} style={{ maxWidth: 260 }}>
                          <button
                            type="button"
                            onClick={() => openDetail(row)}
                            className="text-left truncate leading-5 hover:underline cursor-pointer text-sky-600 max-w-full"
                            title={row.name}
                          >
                            {row.name}
                          </button>
                        </td>
                        <td className={`${tdCls} font-mono text-xs text-steel-700`}>
                          {row.approvalNo}
                        </td>
                        <td className={`${tdCls} font-mono text-xs text-steel-700`}>
                          {row.planNo || '—'}
                        </td>
                        <td className={`${tdCls} text-steel-600`}>{row.ownerUnit}</td>
                        <td className={tdCls}>
                          <span
                            className="px-2 py-0.5 text-xs rounded-full font-medium"
                            style={{ backgroundColor: mt.bg, color: mt.color }}
                          >
                            {row.majorType}
                          </span>
                        </td>
                        <td className={`${tdCls} text-steel-600`}>{row.projectType}</td>
                        <td className={`${tdCls} text-steel-500`}>{row.approvalDate}</td>
                        <td className={`${tdCls} text-steel-800 font-medium text-right tabular-nums`}>
                          {toWan(row.budgetAmount)}
                        </td>
                        <td className={`${tdCls} text-steel-800 font-medium text-right tabular-nums`}>
                          {toWan(row.originalContractAmount)}
                        </td>
                        <td className={`${tdCls} text-steel-600`}>
                          {row.projectManager}
                          {row.projectManagerPhone ? ` (${row.projectManagerPhone})` : ''}
                        </td>
                        <td className={`${tdCls} text-steel-500`}>
                          {row.startDate} 至 {row.endDate}
                        </td>
                        <td
                          className={`${tdCls} text-center px-2`}
                          style={{
                            position: 'sticky',
                            right: 0,
                            zIndex: 10,
                            backgroundColor: rowBg,
                            boxShadow: '-2px 0 6px -2px rgba(0,0,0,0.06)',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => openDemandList(row)}
                            className="px-2 py-1 text-xs rounded cursor-pointer whitespace-nowrap text-sky-600 hover:bg-sky-50"
                          >
                            需求清单
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-steel-500">
            <span>共 {displayList.length} 条</span>
            <span>每页</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 text-sm border border-steel-200 rounded-md focus:outline-none cursor-pointer bg-white"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <span>条</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-3 py-1 text-sm border border-steel-200 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              上一页
            </button>
            <span className="px-3 py-1 text-sm text-steel-700">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1 text-sm border border-steel-200 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              下一页
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
