import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  OWNER_SUPPLY_AMOUNT_TIP,
  formatWan,
  ownerSupplyProjectStatusMap,
  ownerSupplyProjects,
  type OwnerSupplyProject,
} from '@/mocks/ownerSupplyMocks';

export default function OwnerSupplyProjectListPage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [toast, setToast] = useState('');
  const [fallback, setFallback] = useState(false);

  const matched = useMemo(() => {
    return ownerSupplyProjects.filter((p) => {
      if (statusFilter && p.status !== statusFilter) return false;
      if (!keyword.trim()) return true;
      const q = keyword.trim();
      return (
        p.projectName.includes(q) ||
        p.approvalNo.includes(q) ||
        p.reportUnit.includes(q) ||
        p.managerName.includes(q)
      );
    });
  }, [keyword, statusFilter]);

  const list = matched.length > 0 ? matched : ownerSupplyProjects;
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const paginated = list.slice((page - 1) * pageSize, page * pageSize);

  const handleSearch = () => {
    setPage(1);
    if (matched.length === 0) {
      setFallback(true);
      setToast('未匹配到数据，已展示全部演示项目');
      setTimeout(() => setToast(''), 2200);
    } else {
      setFallback(false);
    }
  };

  const openDetail = (p: OwnerSupplyProject) => {
    navigate(
      `/project-execute/owner-supply/detail?projectId=${encodeURIComponent(p.id)}&projectName=${encodeURIComponent(p.projectName)}&approvalNo=${encodeURIComponent(p.approvalNo)}`,
    );
  };

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap';
  const tdCls = 'px-3 py-2.5 text-sm text-steel-700';

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 p-5 space-y-4">
        <div>
          <h1 className="text-lg font-semibold text-steel-900">甲供材明细</h1>
          <p className="text-xs text-steel-400 mt-0.5">按项目查看甲供材占用与设备费可用情况</p>
        </div>

        <div className="rounded-lg border border-steel-200 bg-slate-50/60 p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="flex items-center gap-2 md:col-span-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-20 text-right">关键词</label>
              <input
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setFallback(false);
                }}
                placeholder="项目名称 / 立项号 / 提报单位 / 负责人"
                className="w-full px-3 py-2 text-sm border border-steel-200 rounded-md bg-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-20 text-right">项目状态</label>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setFallback(false);
                }}
                className="w-full px-3 py-2 text-sm border border-steel-200 rounded-md bg-white cursor-pointer"
              >
                <option value="">全部</option>
                <option value="正常">正常</option>
                <option value="暂停">暂停</option>
                <option value="终止">终止</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-steel-100">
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
              onClick={() => {
                setKeyword('');
                setStatusFilter('');
                setPage(1);
                setFallback(false);
              }}
              className="px-4 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-white cursor-pointer"
            >
              重置
            </button>
            {fallback && <span className="text-xs text-amber-700">未匹配到数据，已展示全部演示项目</span>}
          </div>
        </div>

        <div className="overflow-x-auto border border-steel-200 rounded-lg">
          <table className="w-full text-sm min-w-[1180px]">
            <thead className="bg-slate-50">
              <tr className="border-b border-steel-200">
                <th className={`${thCls} w-14`}>序号</th>
                <th className={thCls}>项目名称</th>
                <th className={thCls}>立项号</th>
                <th className={thCls}>项目提报单位</th>
                <th className={thCls}>项目类型</th>
                <th className={thCls}>项目负责人</th>
                <th className={`${thCls} text-right`}>项目实际金额 (万元)</th>
                <th className={`${thCls} text-right`}>
                  <span className="inline-flex items-center gap-1 justify-end">
                    甲供材金额 (万元)
                    <i className="ri-information-line text-sky-500 cursor-help" title={OWNER_SUPPLY_AMOUNT_TIP} />
                  </span>
                </th>
                <th className={`${thCls} text-right`}>设备费可用金额 (万元)</th>
                <th className={`${thCls} text-center`}>操作</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((p, idx) => {
                const st = ownerSupplyProjectStatusMap[p.status];
                return (
                  <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className={`${tdCls} text-steel-500`}>{(page - 1) * pageSize + idx + 1}</td>
                    <td className={tdCls}>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-steel-800">{p.projectName}</span>
                        {p.status !== '正常' && (
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] border ${st.bg} ${st.color}`}
                          >
                            {st.label}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className={`${tdCls} font-mono`}>{p.approvalNo}</td>
                    <td className={tdCls}>{p.reportUnit}</td>
                    <td className={tdCls}>{p.projectType}</td>
                    <td className={tdCls}>
                      {p.managerName}
                      <span className="text-steel-400">（{p.managerPhone}）</span>
                    </td>
                    <td className={`${tdCls} text-right font-mono`}>{formatWan(p.actualAmountWan)}</td>
                    <td className={`${tdCls} text-right font-mono`}>{formatWan(p.ownerSupplyAmountWan)}</td>
                    <td
                      className={`${tdCls} text-right font-mono ${
                        p.equipmentAvailableWan < 0 ? 'text-red-600 font-semibold' : ''
                      }`}
                    >
                      {formatWan(p.equipmentAvailableWan)}
                    </td>
                    <td className={`${tdCls} text-center`}>
                      <button
                        type="button"
                        onClick={() => openDetail(p)}
                        className="text-sm text-sky-600 hover:text-sky-700 hover:underline cursor-pointer"
                      >
                        甲供材明细
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between text-sm text-steel-500">
          <span>
            共 {list.length} 条 · 第 {page}/{totalPages} 页
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((v) => Math.max(1, v - 1))}
              className="px-3 py-1 border border-steel-200 rounded-md disabled:opacity-40 cursor-pointer"
            >
              上一页
            </button>
            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((v) => Math.min(totalPages, v + 1))}
              className="px-3 py-1 border border-steel-200 rounded-md disabled:opacity-40 cursor-pointer"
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
