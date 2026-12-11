import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import Layout from '@/components/feature/Layout';
import {
  OVERVIEW_LIFECYCLE_STAGES,
  PROGRESS_PROJECT_CATEGORIES,
  filterProjectProgressList,
  getDelayTop,
  getHealthDistribution,
  getProgressYearOptions,
  getProjectProgressKpis,
  getProjectProgressList,
  getStageDistribution,
  progressStatusMap,
  sortProjectProgressList,
  type OverviewLifecycleStage,
  type ProgressProjectCategory,
  type ProgressStatus,
} from '@/mocks/projectProgressOverviewMocks';

export default function ProjectProgressListPage() {
  const navigate = useNavigate();
  const [category, setCategory] = useState<ProgressProjectCategory | ''>('');
  const [stage, setStage] = useState<OverviewLifecycleStage | ''>('');
  const [progressStatus, setProgressStatus] = useState<ProgressStatus | ''>('');
  const [year, setYear] = useState('');
  const [keyword, setKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const allRows = useMemo(() => getProjectProgressList(), []);
  const yearOptions = useMemo(() => getProgressYearOptions(allRows), [allRows]);

  const filtered = useMemo(
    () =>
      filterProjectProgressList(allRows, {
        category,
        stage,
        progressStatus,
        year,
        keyword,
      }),
    [allRows, category, stage, progressStatus, year, keyword],
  );

  const hasFilter = !!(category || stage || progressStatus || year || keyword);
  const displayBase = filtered.length > 0 || !hasFilter ? filtered : allRows;
  const usedFallback = filtered.length === 0 && hasFilter && displayBase.length > 0;
  const display = useMemo(() => sortProjectProgressList(displayBase), [displayBase]);

  const kpis = useMemo(() => getProjectProgressKpis(display), [display]);
  const stageDist = useMemo(() => getStageDistribution(display), [display]);
  const healthDist = useMemo(() => getHealthDistribution(display), [display]);
  const delayTop = useMemo(() => getDelayTop(display, 5), [display]);

  const totalPages = Math.max(1, Math.ceil(display.length / pageSize));
  const paginated = display.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const stageChartData = stageDist.map((s) => ({
    name: s.label.replace(/^已/, ''),
    count: s.count,
  }));
  const healthPieData = healthDist.filter((h) => h.count > 0);
  const delayTopChart = delayTop.map((r) => ({
    name:
      r.project.projectName.length > 10
        ? `${r.project.projectName.slice(0, 10)}…`
        : r.project.projectName,
    fullName: r.project.projectName,
    days: r.delayDays,
    id: r.project.id,
  }));

  const inputCls =
    'w-full px-3 py-2 text-sm border border-steel-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white';

  const handleReset = () => {
    setCategory('');
    setStage('');
    setProgressStatus('');
    setYear('');
    setKeyword('');
    setCurrentPage(1);
  };

  const goBoard = (id: string) => {
    navigate(`/project-execute/progress/detail?id=${encodeURIComponent(id)}`);
  };

  return (
    <Layout>
      <div className="space-y-4 pb-8">
        <div>
          <h1 className="text-lg font-semibold text-steel-900">项目进度总览</h1>
          <p className="text-xs text-steel-400 mt-0.5">多项目汇总；点击「查看」进入项目进度看板</p>
        </div>

        {/* 区1 顶部筛选栏 */}
        <div className="bg-white rounded-lg border border-steel-200 px-4 py-3.5">
          <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-x-4 gap-y-3">
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-[4.5rem] text-right flex-shrink-0">
                项目类型
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as ProgressProjectCategory | '');
                  setCurrentPage(1);
                }}
                className={`${inputCls} cursor-pointer`}
              >
                <option value="">全部</option>
                {PROGRESS_PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-[4.5rem] text-right flex-shrink-0">
                当前阶段
              </label>
              <select
                value={stage}
                onChange={(e) => {
                  setStage(e.target.value as OverviewLifecycleStage | '');
                  setCurrentPage(1);
                }}
                className={`${inputCls} cursor-pointer`}
              >
                <option value="">全部</option>
                {OVERVIEW_LIFECYCLE_STAGES.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-[4.5rem] text-right flex-shrink-0">
                进度状态
              </label>
              <select
                value={progressStatus}
                onChange={(e) => {
                  setProgressStatus(e.target.value as ProgressStatus | '');
                  setCurrentPage(1);
                }}
                className={`${inputCls} cursor-pointer`}
              >
                <option value="">全部</option>
                <option value="normal">正常</option>
                <option value="warning">预警</option>
                <option value="delay">延期</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-[4.5rem] text-right flex-shrink-0">
                年度
              </label>
              <select
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  setCurrentPage(1);
                }}
                className={`${inputCls} cursor-pointer`}
              >
                <option value="">全部</option>
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-[4.5rem] text-right flex-shrink-0">
                关键词
              </label>
              <input
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="项目名称/立项号/负责人"
                className={inputCls}
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-steel-100">
            <button
              type="button"
              onClick={handleReset}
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

        {/* 区2 核心 KPI（6 卡，严格按文档） */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {[
            { label: '项目立项总数', value: kpis.total, tone: 'normal' as const },
            { label: '进行中项目', value: kpis.inProgress, tone: 'normal' as const },
            { label: '已开工项目', value: kpis.started, tone: 'normal' as const },
            { label: '已完工项目', value: kpis.finished, tone: 'normal' as const },
            { label: '已竣工项目', value: kpis.completed, tone: 'normal' as const },
            { label: '预警/延期项目', value: kpis.warningOrDelay, tone: 'danger' as const },
          ].map((c) => (
            <div
              key={c.label}
              className={`rounded-lg border px-3 py-3 ${
                c.tone === 'danger'
                  ? 'bg-red-50 border-red-200 shadow-sm'
                  : 'bg-white border-steel-200'
              }`}
            >
              <p className={`text-xs mb-1.5 ${c.tone === 'danger' ? 'text-red-600' : 'text-steel-500'}`}>
                {c.label}
              </p>
              <p
                className={`text-2xl font-semibold tabular-nums ${
                  c.tone === 'danger' ? 'text-red-600' : 'text-steel-800'
                }`}
              >
                {c.value}
              </p>
            </div>
          ))}
        </div>

        {/* 区3 分布概览 */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg border border-steel-200 p-4">
            <h2 className="text-sm font-semibold text-steel-800 mb-1">项目阶段分布</h2>
            <p className="text-[11px] text-steel-400 mb-2">按项目当前阶段分组计数</p>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageChartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                  <Bar dataKey="count" name="项目数" fill="#2563eb" radius={[6, 6, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-steel-200 p-4">
            <h2 className="text-sm font-semibold text-steel-800 mb-1">进度健康度</h2>
            <p className="text-[11px] text-steel-400 mb-2">按进度状态分组计数（正常 / 预警 / 延期）</p>
            <div className="h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={healthPieData}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {healthPieData.map((d) => (
                      <Cell key={d.key} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <p className="text-xl font-semibold text-steel-800 tabular-nums">{display.length}</p>
                  <p className="text-[10px] text-steel-400">项目总数</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-4 mt-1">
              {healthDist
                .filter((h) => h.count > 0)
                .map((h) => (
                  <div key={h.key} className="flex items-center gap-1.5 text-xs text-steel-600">
                    <span className="w-2 h-2 rounded-full" style={{ background: h.color }} />
                    {h.label}
                    <span className="font-semibold tabular-nums text-steel-800">{h.count}</span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* 区4 延期 TOP */}
        {delayTopChart.length > 0 && (
          <div className="bg-white rounded-lg border border-steel-200 p-4">
            <h2 className="text-sm font-semibold text-steel-800 mb-1">延期 TOP 项目</h2>
            <p className="text-[11px] text-steel-400 mb-2">按工期偏差天数降序</p>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={delayTopChart}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 8, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={100}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(v) => [`${v} 天`, '工期偏差']}
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
                    contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
                  />
                  <Bar
                    dataKey="days"
                    name="工期偏差(天)"
                    fill="#ef4444"
                    radius={[0, 6, 6, 0]}
                    barSize={16}
                    cursor="pointer"
                    onClick={(data) => {
                      const id = (data as { id?: string })?.id;
                      if (id) goBoard(id);
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {usedFallback && (
          <p className="text-xs text-amber-600">当前筛选无匹配结果，已展示全部演示数据</p>
        )}

        {/* 区5 项目进度列表 */}
        <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-steel-100">
            <h2 className="text-sm font-semibold text-steel-800">项目进度列表</h2>
            <p className="text-[11px] text-steel-400 mt-0.5">
              默认延期置顶，其次预警；「查看」进入项目进度看板
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[1480px]">
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e8edf3' }}>
                  {[
                    '项目编号',
                    '项目名称',
                    '项目类型',
                    '项目负责人',
                    '当前阶段',
                    '项目立项日期',
                    '计划开工',
                    '计划完工',
                    '实际开工',
                    '修正完工',
                    '实际完工',
                    '竣工时间',
                    '延期次数',
                    '是否逾期',
                    '工期偏差(天)',
                    '进度状态',
                    '操作',
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-3 py-2.5 text-xs font-semibold text-steel-500 whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.map((row) => {
                  const st = progressStatusMap[row.progressStatus];
                  return (
                    <tr key={row.project.id} className="border-b border-steel-100 hover:bg-slate-50">
                      <td className="px-3 py-2.5 text-sm font-mono text-steel-600 whitespace-nowrap">
                        {row.project.approvalNo}
                      </td>
                      <td className="px-3 py-2.5 text-sm text-steel-800 max-w-[200px]">
                        <span className="line-clamp-2" title={row.project.projectName}>
                          {row.project.projectName}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                        {row.category}
                      </td>
                      <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                        {row.project.projectManager}
                      </td>
                      <td className="px-3 py-2.5 text-center whitespace-nowrap">
                        <span className="inline-flex px-2 py-0.5 rounded text-xs bg-sky-50 text-sky-700 border border-sky-100">
                          {row.stageLabel}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                        {row.approvalDate || '—'}
                      </td>
                      <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                        {row.planStartDate || '—'}
                      </td>
                      <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                        {row.planEndDate || '—'}
                      </td>
                      <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                        {row.actualStartDate || '—'}
                      </td>
                      <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                        {row.revisedEndDate || '—'}
                      </td>
                      <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                        {row.actualFinishDate || '—'}
                      </td>
                      <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                        {row.completionDate || '—'}
                      </td>
                      <td className="px-3 py-2.5 text-sm text-center tabular-nums text-steel-700">
                        {row.delayApplyCount}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <span
                          className={`text-sm font-medium ${
                            row.overdue ? 'text-red-600' : 'text-steel-600'
                          }`}
                        >
                          {row.overdue ? '是' : '否'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-sm text-center tabular-nums text-steel-700">
                        {row.delayDays}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${st.cls}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                          {st.label}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => goBoard(row.project.id)}
                          className="px-2.5 py-1.5 text-xs text-white rounded-md hover:opacity-90 cursor-pointer"
                          style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
                        >
                          查看
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {display.length > 0 && (
            <div className="flex items-center justify-between px-4 py-3 text-sm text-steel-500 border-t border-steel-100">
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
      </div>
    </Layout>
  );
}
