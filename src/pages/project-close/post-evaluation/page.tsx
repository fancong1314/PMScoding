import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  getEvalScoreGrade,
  getPostEvalListExtras,
  postEvalProjects,
  type PostEvalProject,
} from '@/mocks/postEvaluationMocks';

const thCls = 'px-3 py-2.5 text-xs font-semibold text-slate-600 whitespace-nowrap text-center';
const tdCls = 'px-3 py-2 text-xs whitespace-nowrap text-center';

const typeCls = (t: string) => {
  if (t === '技改项目') return 'bg-sky-50 text-sky-600';
  if (t === '环保项目') return 'bg-emerald-50 text-emerald-600';
  if (t === '基建项目') return 'bg-amber-50 text-amber-600';
  if (t === '信息化项目') return 'bg-violet-50 text-violet-600';
  return 'bg-red-50 text-red-600';
};

export default function PostEvaluationListPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    approvalNo: '',
    projectName: '',
    projectType: '',
    ownerUnit: '',
    isSpotCheck: '',
    planDateStart: '',
    planDateEnd: '',
    evalDone: '',
    evalFunc: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const filteredData = useMemo(() => {
    const list = postEvalProjects.filter((p) => {
      if (filters.approvalNo && !p.approvalNo.includes(filters.approvalNo)) return false;
      if (filters.projectName && !p.projectName.includes(filters.projectName)) return false;
      if (filters.projectType && p.projectType !== filters.projectType) return false;
      if (filters.ownerUnit && p.ownerUnit !== filters.ownerUnit) return false;
      if (filters.planDateStart && p.approvalDate < filters.planDateStart) return false;
      if (filters.planDateEnd && p.approvalDate > filters.planDateEnd) return false;
      if (filters.isSpotCheck) {
        const extras = getPostEvalListExtras(p);
        if (filters.isSpotCheck === '是' && extras.isEarlyEval !== '是') return false;
        if (filters.isSpotCheck === '否' && extras.isEarlyEval === '是') return false;
      }
      if (filters.evalDone) {
        const extras = getPostEvalListExtras(p);
        const done = extras.hasCompEval === '是';
        if (filters.evalDone === '是' && !done) return false;
        if (filters.evalDone === '否' && done) return false;
      }
      return true;
    });
    return list.length > 0 ? list : postEvalProjects;
  }, [filters]);

  const showFallbackTip = useMemo(() => {
    const raw = postEvalProjects.filter((p) => {
      if (filters.approvalNo && !p.approvalNo.includes(filters.approvalNo)) return false;
      if (filters.projectName && !p.projectName.includes(filters.projectName)) return false;
      if (filters.projectType && p.projectType !== filters.projectType) return false;
      if (filters.ownerUnit && p.ownerUnit !== filters.ownerUnit) return false;
      if (filters.planDateStart && p.approvalDate < filters.planDateStart) return false;
      if (filters.planDateEnd && p.approvalDate > filters.planDateEnd) return false;
      return true;
    });
    return raw.length === 0;
  }, [filters]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const paginatedData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const projectTypes = [...new Set(postEvalProjects.map((p) => p.projectType))];
  const ownerUnits = [...new Set(postEvalProjects.map((p) => p.ownerUnit))];

  const fmtCurrency = (n: number) => {
    if (n >= 100000000) return `${(n / 100000000).toFixed(2)}亿`;
    if (n >= 10000) return `${(n / 10000).toFixed(2)}万`;
    return n.toLocaleString('zh-CN', { minimumFractionDigits: 2 });
  };

  const handleEnterCatalog = (p: PostEvalProject) => {
    navigate(`/project-close/post-evaluation/catalog?id=${p.id}`);
  };

  const resetFilters = () => {
    setFilters({
      approvalNo: '',
      projectName: '',
      projectType: '',
      ownerUnit: '',
      isSpotCheck: '',
      planDateStart: '',
      planDateEnd: '',
      evalDone: '',
      evalFunc: '',
    });
    setCurrentPage(1);
  };

  const patchFilter = (key: keyof typeof filters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-slate-200">
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
          <h1 className="text-base font-semibold text-slate-800">项目后评价</h1>
          <span className="text-sm text-slate-400">共{filteredData.length}条</span>
        </div>

        <div className="px-5 py-4 bg-slate-50/80 border-b border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-3">
            <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
              <label className="text-sm text-steel-600 text-right whitespace-nowrap">立项号</label>
              <input
                type="text"
                value={filters.approvalNo}
                onChange={(e) => patchFilter('approvalNo', e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                placeholder="请输入立项号"
              />
            </div>
            <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
              <label className="text-sm text-steel-600 text-right whitespace-nowrap">项目名称</label>
              <input
                type="text"
                value={filters.projectName}
                onChange={(e) => patchFilter('projectName', e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                placeholder="请输入项目名称"
              />
            </div>
            <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
              <label className="text-sm text-steel-600 text-right whitespace-nowrap">项目类型</label>
              <select
                value={filters.projectType}
                onChange={(e) => patchFilter('projectType', e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
              >
                <option value="">全部</option>
                {projectTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
              <label className="text-sm text-steel-600 text-right whitespace-nowrap">业主单位</label>
              <select
                value={filters.ownerUnit}
                onChange={(e) => patchFilter('ownerUnit', e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
              >
                <option value="">全部</option>
                {ownerUnits.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
              <label className="text-sm text-steel-600 text-right whitespace-nowrap">是否抽查</label>
              <select
                value={filters.isSpotCheck}
                onChange={(e) => patchFilter('isSpotCheck', e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
              >
                <option value="">全部</option>
                <option value="是">是</option>
                <option value="否">否</option>
              </select>
            </div>
            <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
              <label className="text-sm text-steel-600 text-right whitespace-nowrap">后评价计划段</label>
              <div className="flex items-center gap-1.5 min-w-0">
                <input
                  type="date"
                  value={filters.planDateStart}
                  onChange={(e) => patchFilter('planDateStart', e.target.value)}
                  className="w-full min-w-0 px-2 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
                <span className="text-slate-400 text-xs shrink-0">至</span>
                <input
                  type="date"
                  value={filters.planDateEnd}
                  onChange={(e) => patchFilter('planDateEnd', e.target.value)}
                  className="w-full min-w-0 px-2 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>
            <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
              <label className="text-sm text-steel-600 text-right whitespace-nowrap">评价完成</label>
              <select
                value={filters.evalDone}
                onChange={(e) => patchFilter('evalDone', e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
              >
                <option value="">全部</option>
                <option value="是">是</option>
                <option value="否">否</option>
              </select>
            </div>
            <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
              <label className="text-sm text-steel-600 text-right whitespace-nowrap">评价项</label>
              <select
                value={filters.evalFunc}
                onChange={(e) => patchFilter('evalFunc', e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
              >
                <option value="">全部</option>
                <option value="自评">自评</option>
                <option value="环保">环保</option>
                <option value="安全">安全</option>
                <option value="消防">消防</option>
                <option value="节能">节能</option>
                <option value="信息化">信息化</option>
                <option value="定员增减">定员增减</option>
                <option value="财务效益">财务效益</option>
                <option value="工程管理">工程管理</option>
                <option value="综评">综评</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setCurrentPage(1)}
              className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer flex items-center gap-1 whitespace-nowrap"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
            >
              <i className="ri-search-line" />查询
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer whitespace-nowrap flex items-center gap-1"
            >
              <i className="ri-refresh-line" />重置
            </button>
          </div>
        </div>

        {showFallbackTip && (
          <div className="mx-5 mt-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-700">
            未匹配到查询结果，已回退展示全部演示数据。
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[1680px]">
            <thead className="bg-slate-50">
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <th className={`sticky left-0 bg-slate-50 z-20 ${thCls} min-w-[120px] shadow-[2px_0_4px_-2px_rgba(0,0,0,0.06)]`}>立项号</th>
                <th className={`${thCls} min-w-[110px]`}>年度计划号</th>
                <th className={`${thCls} min-w-[180px] text-left`}>项目名称</th>
                <th className={`${thCls} min-w-[140px] text-left`}>立项说明</th>
                <th className={`${thCls} min-w-[96px]`}>项目类型</th>
                <th className={`${thCls} min-w-[120px]`}>立项批复金额(元)</th>
                <th className={`${thCls} min-w-[120px]`}>项目实际金额(元)</th>
                <th className={`${thCls} min-w-[100px]`}>立项日期</th>
                <th className={`${thCls} min-w-[100px]`}>提报单位</th>
                <th className={`${thCls} min-w-[110px]`}>实施主管部门</th>
                <th className={`${thCls} min-w-[90px]`}>项目负责人</th>
                <th className={`${thCls} min-w-[110px]`}>是否提前后评价</th>
                <th className={`${thCls} min-w-[80px]`}>是否自评</th>
                <th className={`${thCls} min-w-[90px]`}>专评情况</th>
                <th className={`${thCls} min-w-[80px]`}>是否综评</th>
                <th className={`${thCls} min-w-[80px]`}>自评分数</th>
                <th className={`${thCls} min-w-[110px]`}>综评分数</th>
                <th className={`sticky right-0 bg-slate-50 z-20 ${thCls} min-w-[120px] shadow-[-2px_0_4px_-2px_rgba(0,0,0,0.06)]`}>操作</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((p) => {
                const extras = getPostEvalListExtras(p);
                const compGrade = getEvalScoreGrade(extras.compScore);
                return (
                  <tr
                    key={p.id}
                    className="hover:bg-slate-50 transition-colors group"
                    style={{ borderBottom: '1px solid #f1f5f9' }}
                  >
                    <td className={`sticky left-0 bg-white group-hover:bg-slate-50 z-10 ${tdCls} font-medium text-slate-700 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.06)]`}>
                      {p.approvalNo}
                    </td>
                    <td className={`${tdCls} text-slate-700`}>{p.planNo}</td>
                    <td className={`${tdCls} text-left text-slate-700 max-w-[200px] truncate`} title={p.projectName}>
                      {p.projectName}
                    </td>
                    <td className={`${tdCls} text-left text-slate-500 max-w-[160px] truncate`} title={p.approvalDesc}>
                      {p.approvalDesc}
                    </td>
                    <td className={tdCls}>
                      <span className={`px-1.5 py-0.5 rounded ${typeCls(p.projectType)}`}>{p.projectType}</span>
                    </td>
                    <td className={`${tdCls} text-right font-mono text-slate-600`}>{fmtCurrency(p.approvalAmount)}</td>
                    <td className={`${tdCls} text-right font-mono text-slate-600`}>{fmtCurrency(p.actualApprovalAmount)}</td>
                    <td className={`${tdCls} text-slate-500`}>{p.approvalDate}</td>
                    <td className={`${tdCls} text-slate-700`}>{p.ownerUnit}</td>
                    <td className={`${tdCls} text-slate-700`}>{p.supervisorUnit}</td>
                    <td className={`${tdCls} text-slate-700`}>{p.projectManager}</td>
                    <td className={tdCls}>
                      <span className={`px-1.5 py-0.5 rounded ${extras.isEarlyEval === '是' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                        {extras.isEarlyEval}
                      </span>
                    </td>
                    <td className={tdCls}>
                      <span className={`px-1.5 py-0.5 rounded ${extras.hasSelfEval === '是' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                        {extras.hasSelfEval}
                      </span>
                    </td>
                    <td className={`${tdCls} font-mono text-slate-700`}>{extras.profProgress}</td>
                    <td className={tdCls}>
                      <span className={`px-1.5 py-0.5 rounded ${extras.hasCompEval === '是' ? 'bg-violet-50 text-violet-600' : 'bg-slate-100 text-slate-500'}`}>
                        {extras.hasCompEval}
                      </span>
                    </td>
                    <td className={`${tdCls} tabular-nums font-medium text-slate-700`}>
                      {extras.selfScore != null ? extras.selfScore : '—'}
                    </td>
                    <td className={tdCls}>
                      {extras.compScore != null ? (
                        <span className="inline-flex items-center justify-center gap-1.5">
                          <span className="tabular-nums font-medium text-slate-700">{extras.compScore}</span>
                          {compGrade && (
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${compGrade.cls}`}>{compGrade.label}</span>
                          )}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className={`sticky right-0 bg-white group-hover:bg-slate-50 z-10 ${tdCls} shadow-[-2px_0_4px_-2px_rgba(0,0,0,0.06)]`}>
                      <button
                        type="button"
                        onClick={() => handleEnterCatalog(p)}
                        className="px-2.5 py-1 text-xs text-white rounded cursor-pointer whitespace-nowrap"
                        style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
                      >
                        进入评价目录
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-slate-200">
            <span className="text-xs text-slate-500">每页{pageSize}条，共{filteredData.length}条</span>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="w-7 h-7 flex items-center justify-center text-xs border border-slate-300 rounded hover:bg-slate-100 cursor-pointer disabled:opacity-40">
                <i className="ri-arrow-left-double-line" />
              </button>
              <button type="button" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="w-7 h-7 flex items-center justify-center text-xs border border-slate-300 rounded hover:bg-slate-100 cursor-pointer disabled:opacity-40">
                <i className="ri-arrow-left-s-line" />
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
                const pg = start + i;
                if (pg > totalPages) return null;
                return (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => setCurrentPage(pg)}
                    className={`w-7 h-7 flex items-center justify-center text-xs border rounded cursor-pointer ${
                      pg === currentPage ? 'bg-emerald-50 text-emerald-700 border-emerald-300 font-medium' : 'border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {pg}
                  </button>
                );
              })}
              <button type="button" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="w-7 h-7 flex items-center justify-center text-xs border border-slate-300 rounded hover:bg-slate-100 cursor-pointer disabled:opacity-40">
                <i className="ri-arrow-right-s-line" />
              </button>
              <button type="button" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} className="w-7 h-7 flex items-center justify-center text-xs border border-slate-300 rounded hover:bg-slate-100 cursor-pointer disabled:opacity-40">
                <i className="ri-arrow-right-double-line" />
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
