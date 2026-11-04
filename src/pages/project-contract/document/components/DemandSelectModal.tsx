import { useMemo, useState } from 'react';
import {
  engineeringDemands,
  formatCurrency,
  getRequirementProjectById,
  type EngineeringDemand,
  type ProjectForRequirement,
} from '@/mocks/engineeringRequirementMocks';

export interface DemandSelectRow {
  demand: EngineeringDemand;
  project: ProjectForRequirement;
}

interface Props {
  onClose: () => void;
  onSelect: (row: DemandSelectRow) => void;
}

export default function DemandSelectModal({ onClose, onSelect }: Props) {
  const [filters, setFilters] = useState({
    demandName: '',
    projectName: '',
    approvalNo: '',
    demandNo: '',
  });
  const [applied, setApplied] = useState(filters);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [jumpPage, setJumpPage] = useState('1');
  const [toast, setToast] = useState('');

  const allRows = useMemo<DemandSelectRow[]>(() => {
    return engineeringDemands
      .filter((d) => d.status === '已通过' || d.status === '审批中' || d.status === '新建')
      .map((demand) => {
        const project = getRequirementProjectById(demand.projectId);
        return project ? { demand, project } : null;
      })
      .filter((x): x is DemandSelectRow => !!x);
  }, []);

  const matched = useMemo(() => {
    return allRows.filter(({ demand, project }) => {
      if (applied.demandName && !demand.demandName.includes(applied.demandName)) return false;
      if (applied.projectName && !project.name.includes(applied.projectName)) return false;
      if (applied.approvalNo && !demand.approvalNo.includes(applied.approvalNo)) return false;
      if (applied.demandNo && !demand.demandNo.includes(applied.demandNo)) return false;
      return true;
    });
  }, [allRows, applied]);

  const rows = matched.length > 0 ? matched : allRows;
  const fallback = matched.length === 0 && (applied.demandName || applied.projectName || applied.approvalNo || applied.demandNo);

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const pageData = rows.slice((page - 1) * pageSize, page * pageSize);

  const handleSearch = () => {
    setApplied({ ...filters });
    setPage(1);
    if (
      !allRows.some(({ demand, project }) => {
        if (filters.demandName && !demand.demandName.includes(filters.demandName)) return false;
        if (filters.projectName && !project.name.includes(filters.projectName)) return false;
        if (filters.approvalNo && !demand.approvalNo.includes(filters.approvalNo)) return false;
        if (filters.demandNo && !demand.demandNo.includes(filters.demandNo)) return false;
        return true;
      })
    ) {
      setToast('未匹配到需求，已展示全部可选需求');
      setTimeout(() => setToast(''), 2000);
    }
  };

  const handleReset = () => {
    const empty = { demandName: '', projectName: '', approvalNo: '', demandNo: '' };
    setFilters(empty);
    setApplied(empty);
    setPage(1);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl w-[980px] max-w-[96vw] max-h-[90vh] flex flex-col overflow-hidden border border-steel-200">
        <div className="flex items-center justify-between px-5 py-3 bg-sky-50 border-b border-sky-100">
          <h3 className="text-base font-semibold text-steel-800">选择需求</h3>
          <button type="button" onClick={onClose} className="text-sm text-steel-500 hover:text-steel-700 cursor-pointer">
            关闭
          </button>
        </div>

        <div className="px-5 py-4 border-b border-steel-100 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="flex items-center gap-2">
              <label className="text-sm text-steel-600 whitespace-nowrap w-[72px] text-right">需求名称</label>
              <input
                value={filters.demandName}
                onChange={(e) => setFilters((f) => ({ ...f, demandName: e.target.value }))}
                className="flex-1 px-3 py-1.5 text-sm border border-steel-200 rounded-md"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-steel-600 whitespace-nowrap w-[72px] text-right">项目名称</label>
              <input
                value={filters.projectName}
                onChange={(e) => setFilters((f) => ({ ...f, projectName: e.target.value }))}
                className="flex-1 px-3 py-1.5 text-sm border border-steel-200 rounded-md"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-steel-600 whitespace-nowrap w-[72px] text-right">立项号</label>
              <input
                value={filters.approvalNo}
                onChange={(e) => setFilters((f) => ({ ...f, approvalNo: e.target.value }))}
                className="flex-1 px-3 py-1.5 text-sm border border-steel-200 rounded-md"
              />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 flex-1 min-w-[240px]">
              <label className="text-sm text-steel-600 whitespace-nowrap w-[72px] text-right">需求编号</label>
              <input
                value={filters.demandNo}
                onChange={(e) => setFilters((f) => ({ ...f, demandNo: e.target.value }))}
                className="flex-1 px-3 py-1.5 text-sm border border-steel-200 rounded-md max-w-xs"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSearch}
                className="px-4 py-1.5 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 cursor-pointer"
              >
                查询
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-1.5 text-sm text-steel-600 border border-steel-300 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                重置
              </button>
            </div>
          </div>
          {fallback && (
            <p className="text-xs text-amber-600">查询无匹配，已回退展示全部可选需求</p>
          )}
        </div>

        <div className="flex-1 overflow-auto px-5 py-3">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs text-steel-600 border-b border-steel-200">
                <th className="px-3 py-2.5 text-left font-semibold">项目名称</th>
                <th className="px-3 py-2.5 text-left font-semibold">立项号</th>
                <th className="px-3 py-2.5 text-left font-semibold">需求名称</th>
                <th className="px-3 py-2.5 text-left font-semibold">需求编号</th>
                <th className="px-3 py-2.5 text-left font-semibold">申请时间</th>
                <th className="px-3 py-2.5 text-right font-semibold">需求金额</th>
                <th className="px-3 py-2.5 text-center font-semibold w-20">操作</th>
              </tr>
            </thead>
            <tbody>
              {pageData.map(({ demand, project }) => (
                <tr key={demand.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 text-steel-700">{project.name}</td>
                  <td className="px-3 py-2.5 text-steel-700 font-mono text-xs">{demand.approvalNo}</td>
                  <td className="px-3 py-2.5 text-steel-700">{demand.demandName}</td>
                  <td className="px-3 py-2.5 text-steel-700 font-mono text-xs">{demand.demandNo}</td>
                  <td className="px-3 py-2.5 text-steel-600 text-xs">{(demand.applyTime || demand.createTime || '').slice(0, 10)}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-steel-700">{formatCurrency(demand.demandAmount)}</td>
                  <td className="px-3 py-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => onSelect({ demand, project })}
                      className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      选择
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-t border-steel-100 text-xs text-steel-500 gap-3 flex-wrap">
          <span>
            共 {rows.length} 条记录 第 {page} / {totalPages} 页
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-7 h-7 border rounded disabled:opacity-40 cursor-pointer"
            >
              <i className="ri-arrow-left-s-line" />
            </button>
            {Array.from({ length: Math.min(totalPages, 9) }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`min-w-7 h-7 px-1.5 border rounded cursor-pointer ${
                  p === page ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-slate-50'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="w-7 h-7 border rounded disabled:opacity-40 cursor-pointer"
            >
              <i className="ri-arrow-right-s-line" />
            </button>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="ml-2 px-2 py-1 border rounded bg-white"
            >
              {[10, 20, 50].map((n) => (
                <option key={n} value={n}>{n}条/页</option>
              ))}
            </select>
            <span className="ml-1">跳至</span>
            <input
              value={jumpPage}
              onChange={(e) => setJumpPage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const n = Math.min(totalPages, Math.max(1, Number(jumpPage) || 1));
                  setPage(n);
                  setJumpPage(String(n));
                }
              }}
              className="w-12 px-1 py-1 border rounded text-center"
            />
            <span>页</span>
          </div>
        </div>
      </div>
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[130] px-4 py-2 bg-steel-800 text-white text-sm rounded-md">
          {toast}
        </div>
      )}
    </div>
  );
}
